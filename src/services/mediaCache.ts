/**
 * IndexedDB Direct-Upload Asset Store & Auto-Cache Cleaner
 *
 * Keeps heavy PDF / JPEG / MP3 / MP4 / QR / Ad Poster uploads OUT of localStorage
 * so low-RAM Android phones never hang or crash. Supports automatic pruning when
 * temporary cache exceeds maxCacheMb, plus one-tap manual "Clear Cache".
 */

const DB_NAME = 'noormsq_media_cache_v1';
const DB_VERSION = 1;
const STORE_NAME = 'assets';

export interface CachedAssetRecord {
  key: string;
  name: string;
  mimeType: string;
  size: number;
  blob: Blob;
  temporary: boolean;
  createdAt: number;
  lastAccessed: number;
}

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

export async function saveUploadedFile(
  file: File,
  prefix = 'upload',
  temporary = false,
  maxCacheMb = 100
): Promise<{ key: string; name: string; size: number; mimeType: string }> {
  const db = await openDb();
  const key = `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const record: CachedAssetRecord = {
    key,
    name: file.name,
    mimeType: file.type || 'application/octet-stream',
    size: file.size,
    blob: file,
    temporary,
    createdAt: Date.now(),
    lastAccessed: Date.now(),
  };

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

  if (temporary) {
    await enforceAutoCacheLimit(maxCacheMb);
  }
  return { key, name: record.name, size: record.size, mimeType: record.mimeType };
}

export async function getAssetObjectUrl(key?: string): Promise<string | null> {
  if (!key) return null;
  try {
    const db = await openDb();
    const record = await new Promise<CachedAssetRecord | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result as CachedAssetRecord | undefined);
      req.onerror = () => reject(req.error);
    });
    if (!record) return null;
    // Touch lastAccessed asynchronously
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put({ ...record, lastAccessed: Date.now() });
    } catch {
      // Ignore touch error
    }
    return URL.createObjectURL(record.blob);
  } catch {
    return null;
  }
}

export async function deleteAsset(key?: string): Promise<void> {
  if (!key) return;
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Safe no-op
  }
}

export async function getCacheStats(): Promise<{ totalBytes: number; tempBytes: number; count: number; tempCount: number }> {
  try {
    const db = await openDb();
    const all = await new Promise<CachedAssetRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve((req.result || []) as CachedAssetRecord[]);
      req.onerror = () => reject(req.error);
    });
    let totalBytes = 0;
    let tempBytes = 0;
    let tempCount = 0;
    for (const item of all) {
      totalBytes += item.size || 0;
      if (item.temporary) {
        tempBytes += item.size || 0;
        tempCount += 1;
      }
    }
    return { totalBytes, tempBytes, count: all.length, tempCount };
  } catch {
    return { totalBytes: 0, tempBytes: 0, count: 0, tempCount: 0 };
  }
}

export async function enforceAutoCacheLimit(maxCacheMb = 100): Promise<number> {
  try {
    const maxBytes = Math.max(10, maxCacheMb) * 1024 * 1024;
    const db = await openDb();
    const all = await new Promise<CachedAssetRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve((req.result || []) as CachedAssetRecord[]);
      req.onerror = () => reject(req.error);
    });
    const temps = all.filter((r) => r.temporary).sort((a, b) => a.lastAccessed - b.lastAccessed);
    let tempSize = temps.reduce((acc, r) => acc + (r.size || 0), 0);
    let removed = 0;
    while (tempSize > maxBytes && temps.length > 0) {
      const oldest = temps.shift()!;
      await deleteAsset(oldest.key);
      tempSize -= oldest.size || 0;
      removed += 1;
    }
    return removed;
  } catch {
    return 0;
  }
}

export async function clearTemporaryCache(): Promise<{ freedBytes: number }> {
  let freedBytes = 0;
  try {
    const db = await openDb();
    const all = await new Promise<CachedAssetRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve((req.result || []) as CachedAssetRecord[]);
      req.onerror = () => reject(req.error);
    });
    for (const r of all) {
      if (r.temporary) {
        freedBytes += r.size || 0;
        await deleteAsset(r.key);
      }
    }
  } catch {
    // Ignore
  }
  // Clear transient browser caches API if available
  try {
    if (typeof caches !== 'undefined') {
      const names = await caches.keys();
      await Promise.all(names.map((n) => caches.delete(n)));
    }
  } catch {
    // Ignore
  }
  return { freedBytes };
}

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
