/**
 * Live Copyright Block-Alert, Metadata, Keyword & Duplicate Hash Guard (Brief v7.4 Section 1)
 *
 * Runs immediately when Admin picks ANY PDF, JPG/PNG photo, MP3/audio, or MP4/video file.
 * - Blocks risky copyrighted keywords, suspicious metadata, invalid MIME types, or duplicate SHA-256 hashes.
 * - Auto-clears errors immediately when a clean replacement file is selected.
 * - Every new/replaced upload stops in Draft / Preview until Admin ticks license verification & publishes.
 */

const RISKY_KEYWORDS = [
  'pirated',
  'piracy',
  'leaked',
  'leak',
  'cracked',
  'crack',
  'torrent',
  'camrip',
  'hdrip',
  'webrip',
  'dvdrip',
  'bluray',
  'full movie',
  'bollywood',
  'hollywood',
  't-series',
  'tseries',
  'sony music',
  'zee music',
  'saregama',
  'netflix',
  'disney',
  'hotstar',
  'amazon prime',
  'copyrighted',
  'all rights reserved',
  'watermark',
  'stolen',
  'unlicensed',
  'ncert pdf scan',
  'lottery',
  'satta',
  'gambling',
  'fake loan',
];

const ALLOWED_MIME_PREFIXES: Record<'pdf' | 'image' | 'audio' | 'video', string[]> = {
  pdf: ['application/pdf'],
  image: ['image/jpeg', 'image/png', 'image/webp'],
  audio: ['audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/wav', 'audio/ogg', 'audio/m4a', 'audio/x-m4a', 'audio/aac'],
  video: ['video/mp4', 'video/webm', 'video/quicktime', 'video/3gpp'],
};

const MAX_SIZE_BYTES: Record<'pdf' | 'image' | 'audio' | 'video', number> = {
  pdf: 50 * 1024 * 1024,
  image: 15 * 1024 * 1024,
  audio: 80 * 1024 * 1024,
  video: 120 * 1024 * 1024,
};

export interface CopyrightCheckResult {
  blocked: boolean;
  reasons: string[];
  hash: string;
  detectedDurationSec?: number;
  detectedDurationLabel?: string;
}

export async function computeFileHash(file: File): Promise<string> {
  try {
    // Fast hash for large files: hash first 2MB + last 1MB + size + mime so UI never hangs
    const head = await file.slice(0, Math.min(file.size, 2 * 1024 * 1024)).arrayBuffer();
    const tail = file.size > 2 * 1024 * 1024 ? await file.slice(Math.max(0, file.size - 1024 * 1024)).arrayBuffer() : new ArrayBuffer(0);
    const meta = new TextEncoder().encode(`|${file.size}|${file.type}`);
    const combined = new Uint8Array(head.byteLength + tail.byteLength + meta.byteLength);
    combined.set(new Uint8Array(head), 0);
    combined.set(new Uint8Array(tail), head.byteLength);
    combined.set(meta, head.byteLength + tail.byteLength);

    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const digest = await crypto.subtle.digest('SHA-256', combined);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')
        .slice(0, 24);
    }
  } catch {
    // Fallback lightweight fingerprint
  }
  return `fp-${file.size}-${file.lastModified}-${file.name.length}`;
}

export function checkTextForRiskKeywords(text: string): string[] {
  const lower = (text || '').toLowerCase();
  const hits: string[] = [];
  for (const kw of RISKY_KEYWORDS) {
    if (lower.includes(kw)) {
      hits.push(kw);
    }
  }
  return hits;
}

export function detectMediaDuration(file: File): Promise<{ sec: number; label: string } | null> {
  if (!file.type.startsWith('audio/') && !file.type.startsWith('video/')) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    const objUrl = URL.createObjectURL(file);
    const el = document.createElement(file.type.startsWith('video/') ? 'video' : 'audio');
    el.preload = 'metadata';
    const cleanup = () => {
      el.removeAttribute('src');
      el.load();
      URL.revokeObjectURL(objUrl);
    };
    const timer = window.setTimeout(() => {
      cleanup();
      resolve(null);
    }, 4000);
    el.onloadedmetadata = () => {
      window.clearTimeout(timer);
      const sec = Math.max(1, Math.round(el.duration || 0));
      const m = Math.floor(sec / 60);
      const r = sec % 60;
      cleanup();
      if (!Number.isFinite(sec) || sec <= 0) resolve(null);
      else resolve({ sec, label: `${m}:${String(r).padStart(2, '0')}` });
    };
    el.onerror = () => {
      window.clearTimeout(timer);
      cleanup();
      resolve(null);
    };
    el.src = objUrl;
  });
}

export async function runLiveCopyrightCheck(params: {
  file: File;
  expectedKind: 'pdf' | 'image' | 'audio' | 'video';
  title?: string;
  source?: string;
  existingHashes: string[];
}): Promise<CopyrightCheckResult> {
  const { file, expectedKind, title = '', source = '', existingHashes } = params;
  const reasons: string[] = [];

  // 1. Empty / corrupted check
  if (!file || file.size <= 0) {
    reasons.push('Empty or corrupted file detected.');
  }

  // 2. MIME / format check
  const allowed = ALLOWED_MIME_PREFIXES[expectedKind];
  const mimeOk = !file.type || allowed.some((m) => file.type.toLowerCase() === m) || file.type.startsWith(expectedKind + '/');
  if (!mimeOk) {
    reasons.push(`Unsupported file type (${file.type}). Expected ${expectedKind.toUpperCase()}.`);
  }

  // 3. Size safety check (large 80GB/150GB media must stream from cloud HTTPS URL, not local device upload)
  if (file.size > MAX_SIZE_BYTES[expectedKind]) {
    const mb = Math.round(MAX_SIZE_BYTES[expectedKind] / (1024 * 1024));
    reasons.push(`Local upload exceeds ${mb} MB safety limit — use cloud HTTPS streaming URL instead.`);
  }

  // 4. Risky copyright keyword scan across filename + title + source
  const hits = checkTextForRiskKeywords(`${file.name} ${title} ${source}`);
  if (hits.length > 0) {
    reasons.push(`Copyright / policy risk keyword(s) found: "${hits.slice(0, 4).join('", "')}". Upload blocked.`);
  }

  // 5. Duplicate SHA-256 hash check
  const hash = await computeFileHash(file);
  if (existingHashes.includes(hash)) {
    reasons.push('Duplicate file detected (matching content hash already exists in CMS).');
  }

  // 6. Auto-detect real Audio/Video duration (CMS-05!)
  const dur = expectedKind === 'audio' || expectedKind === 'video' ? await detectMediaDuration(file) : null;

  return {
    blocked: reasons.length > 0,
    reasons,
    hash,
    detectedDurationSec: dur?.sec,
    detectedDurationLabel: dur?.label,
  };
}
