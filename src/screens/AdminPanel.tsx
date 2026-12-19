import React, { useEffect, useState } from 'react';
import {
  Lock,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  XCircle,
  Download,
  Upload,
  ShieldCheck,
  HardDrive,
} from 'lucide-react';
import { ScreenHeader } from '../components/ScreenHeader';
import { useApp } from '../context/AppContext';
import {
  BookFormat,
  BookItem,
  BookShelf,
  MediaItem,
  MediaKind,
  MediaTab,
  PrayerCategory,
  PrayerItem,
  QuizCategory,
  QuizQuestion,
  SponsoredSlot,
  UsefulLinkItem,
} from '../types';
import { APP_INFO } from '../constants/theme';
import { clearTemporaryCache, formatBytes, getCacheStats, saveUploadedFile } from '../services/mediaCache';

type AdminTab =
  | 'payouts'
  | 'slots'
  | 'quizzes'
  | 'links'
  | 'books'
  | 'media'
  | 'namaz'
  | 'ads_support'
  | 'rules_backup';

const SHELVES: BookShelf[] = [
  'Quran Shareef',
  'Hadees Shareef',
  'Fazail-e-Amaal',
  'Fazail-e-Sadaqat',
  'Bahishti Zewar',
  'Manzil',
];

interface AdminPanelProps {
  onBack: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ onBack }) => {
  const {
    state,
    toggleTheme,
    showToast,
    adminAddOrUpdatePrayer,
    adminDeletePrayer,
    adminAddOrUpdateBook,
    adminDeleteBook,
    adminAddOrUpdateMedia,
    adminDeleteMedia,
    adminAddOrUpdateQuizSet,
    adminDeleteQuizSet,
    adminUpdateSponsoredSlot,
    adminAddOrUpdateLink,
    adminDeleteLink,
    adminUpdateSettings,
    adminProcessClaim,
    adminClearTestData,
    adminExportBackup,
    adminImportBackup,
  } = useApp();

  const [unlocked, setUnlocked] = useState(false);
  const [passInput, setPassInput] = useState('');
  const [authErr, setAuthErr] = useState('');
  const [tab, setTab] = useState<AdminTab>('payouts');
  const [cacheStats, setCacheStats] = useState({ totalBytes: 0, tempBytes: 0, count: 0, tempCount: 0 });

  const refreshCache = () => getCacheStats().then(setCacheStats).catch(() => {});
  useEffect(() => {
    if (unlocked) refreshCache();
  }, [unlocked, tab]);

  // Prayer editor
  const [pId, setPId] = useState('');
  const [pName, setPName] = useState('');
  const [pUrdu, setPUrdu] = useState('');
  const [pCat, setPCat] = useState<PrayerCategory>('nafil_special');
  const [pRakats, setPRakats] = useState('2 Nafl');
  const [pTime, setPTime] = useState('Any permissible time');
  const [pFaydeEn, setPFaydeEn] = useState('');
  const [pFaydeHi, setPFaydeHi] = useState('');
  const [pFaydeUr, setPFaydeUr] = useState('');
  const [pNuksanEn, setPNuksanEn] = useState('');
  const [pNuksanHi, setPNuksanHi] = useState('');
  const [pNuksanUr, setPNuksanUr] = useState('');
  const [pRef, setPRef] = useState('');
  const [pArabic, setPArabic] = useState('');
  const [pVerseUr, setPVerseUr] = useState('');
  const [pVerseEn, setPVerseEn] = useState('');
  const [pVerseHi, setPVerseHi] = useState('');
  const [pPts, setPPts] = useState('35');

  // Book editor (with Direct Upload: D-16!)
  const [bTitle, setBTitle] = useState('');
  const [bAuthor, setBAuthor] = useState('');
  const [bShelf, setBShelf] = useState<BookShelf>('Quran Shareef');
  const [bFormat, setBFormat] = useState<BookFormat>('PDF');
  const [bDesc, setBDesc] = useState('');
  const [bPdfUrl, setBPdfUrl] = useState('');
  const [bPdfAssetKey, setBPdfAssetKey] = useState<string | undefined>();
  const [bPdfLabel, setBPdfLabel] = useState('');
  const [bJpegUrls, setBJpegUrls] = useState('');
  const [bJpegAssetKeys, setBJpegAssetKeys] = useState<string[]>([]);

  // Media editor (with Direct Upload: D-16!)
  const [mTitle, setMTitle] = useState('');
  const [mSpeaker, setMSpeaker] = useState('');
  const [mTab, setMTab] = useState<MediaTab>('bayanaat');
  const [mKind, setMKind] = useState<MediaKind>('audio');
  const [mDuration, setMDuration] = useState('4:00');
  const [mStreamUrl, setMStreamUrl] = useState('');
  const [mAssetKey, setMAssetKey] = useState<string | undefined>();
  const [mAssetLabel, setMAssetLabel] = useState('');
  const [mDesc, setMDesc] = useState('');

  // Sponsored Slot editor (1 to 5)
  const [editSlotNum, setEditSlotNum] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [slotDraft, setSlotDraft] = useState<SponsoredSlot>(state.sponsoredSlots[0]);

  useEffect(() => {
    const found = state.sponsoredSlots.find((s) => s.slotNumber === editSlotNum) || state.sponsoredSlots[0];
    setSlotDraft(found);
  }, [editSlotNum, state.sponsoredSlots]);

  // Useful Link editor
  const [lTitle, setLTitle] = useState('');
  const [lCat, setLCat] = useState('Citizen Services');
  const [lUrl, setLUrl] = useState('');
  const [lBadge, setLBadge] = useState('Official');
  const [lDesc, setLDesc] = useState('');

  // Quiz editor
  const [qTitle, setQTitle] = useState('');
  const [qCat, setQCat] = useState<QuizCategory>('GK');
  const [qDesc, setQDesc] = useState('');
  const [qJson, setQJson] = useState('');

  // Ads, Ticker & Support drafts
  const [adsDraft, setAdsDraft] = useState(state.settings.ads);
  const [tickerDraft, setTickerDraft] = useState(state.settings.ticker);
  const [supportDraft, setSupportDraft] = useState(state.settings.support);
  const [rulesDraft, setRulesDraft] = useState(state.settings.pointRules);
  const [maxCacheDraft, setMaxCacheDraft] = useState(String(state.settings.maxCacheMb));
  const [newAdminPass, setNewAdminPass] = useState('');

  // Payout Txn Ref inputs
  const [txnMap, setTxnMap] = useState<Record<string, string>>({});
  const [backupText, setBackupText] = useState('');

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (passInput === state.settings.adminPassword) {
      setUnlocked(true);
      setAuthErr('');
      setPassInput('');
      setAdsDraft(state.settings.ads);
      setTickerDraft(state.settings.ticker);
      setSupportDraft(state.settings.support);
      setRulesDraft(state.settings.pointRules);
      setMaxCacheDraft(String(state.settings.maxCacheMb));
    } else {
      setAuthErr('Incorrect Admin Password / PIN.');
    }
  };

  // D-14 fix: NO visible default password or PIN hint on login screen!
  if (!unlocked) {
    return (
      <div className="app-shell">
        <ScreenHeader
          title="Owner Admin CMS"
          subtitle="Protected self-service management"
          theme={state.theme}
          onBack={onBack}
          onToggleTheme={toggleTheme}
        />
        <div className="screen-body" style={{ justifyContent: 'center' }}>
          <form className="card card-gold stack" onSubmit={handleUnlock}>
            <div className="row" style={{ gap: 8 }}>
              <Lock size={22} color="#C89B3C" />
              <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Owner Verification</h2>
            </div>
            <p className="muted" style={{ margin: 0 }}>
              Enter your secure Owner Admin Password / PIN to manage content, direct uploads, 5-slot business ads, quizzes, portal links, AdMob IDs, and payouts.
            </p>
            {authErr && (
              <div style={{ color: 'var(--danger)', fontSize: '0.82rem', fontWeight: 600 }}>{authErr}</div>
            )}
            <div className="field">
              <label>Admin Password / PIN</label>
              <input
                className="input"
                type="password"
                placeholder="Enter Admin Password"
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-emerald btn-block">
              Unlock Admin CMS
            </button>
            <div className="muted" style={{ fontSize: '0.73rem', textAlign: 'center' }}>
              Owner: {APP_INFO.ownerName}
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Upload handlers (IndexedDB Direct Upload — D-16!)
  const handleBookPdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const saved = await saveUploadedFile(file, 'book-pdf', false, state.settings.maxCacheMb);
      setBPdfAssetKey(saved.key);
      setBPdfLabel(`${saved.name} (${formatBytes(saved.size)})`);
      setBFormat((f) => (f === 'JPEG' ? 'BOTH' : 'PDF'));
      showToast('PDF uploaded to device storage!');
      refreshCache();
    } catch {
      showToast('PDF upload failed.');
    }
  };

  const handleBookJpegUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    try {
      const keys: string[] = [];
      for (const f of files) {
        const saved = await saveUploadedFile(f, 'book-img', false, state.settings.maxCacheMb);
        keys.push(saved.key);
      }
      setBJpegAssetKeys((prev) => [...prev, ...keys]);
      setBFormat((f) => (f === 'PDF' ? 'BOTH' : 'JPEG'));
      showToast(`${keys.length} JPEG page(s) uploaded!`);
      refreshCache();
    } catch {
      showToast('Image upload failed.');
    }
  };

  const handleMediaFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const saved = await saveUploadedFile(file, 'media', false, state.settings.maxCacheMb);
      setMAssetKey(saved.key);
      setMAssetLabel(`${saved.name} (${formatBytes(saved.size)})`);
      if (file.type.startsWith('video/')) setMKind('video');
      else if (file.type.startsWith('audio/')) setMKind('audio');
      showToast('Media file uploaded!');
      refreshCache();
    } catch {
      showToast('Media upload failed.');
    }
  };

  const handleSlotUpload = async (e: React.ChangeEvent<HTMLInputElement>, target: 'poster' | 'brochure' | 'promo') => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const saved = await saveUploadedFile(file, `slot${slotDraft.slotNumber}-${target}`, false, state.settings.maxCacheMb);
      if (target === 'poster') {
        setSlotDraft((prev) => ({ ...prev, posterAssetKey: saved.key }));
      } else if (target === 'brochure') {
        setSlotDraft((prev) => ({ ...prev, brochureAssetKey: saved.key }));
      } else {
        setSlotDraft((prev) => ({
          ...prev,
          mediaPromoAssetKey: saved.key,
          mediaPromoKind: file.type.startsWith('audio/') ? 'audio' : 'video',
        }));
      }
      showToast(`Uploaded ${saved.name} to Slot ${slotDraft.slotNumber}!`);
      refreshCache();
    } catch {
      showToast('Upload failed.');
    }
  };

  const handleQrUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const saved = await saveUploadedFile(file, 'support-qr', false, state.settings.maxCacheMb);
      setSupportDraft((prev) => ({ ...prev, qrAssetKey: saved.key }));
      showToast('Support QR image uploaded!');
      refreshCache();
    } catch {
      showToast('QR upload failed.');
    }
  };

  const handleSaveBook = (e: React.FormEvent) => {
    e.preventDefault();
    const jpegList = bJpegUrls.split('\n').map((s) => s.trim()).filter(Boolean);
    const actualCount = Math.max(bJpegAssetKeys.length, jpegList.length, 1);
    const book: BookItem = {
      id: `book-${Date.now()}`,
      title: bTitle.trim(),
      author: bAuthor.trim() || bShelf,
      shelf: bShelf,
      format: bFormat,
      description: bDesc.trim() || 'Added via Owner Admin CMS.',
      totalPages: actualCount,
      pdfUrl: bPdfUrl.trim() || undefined,
      pdfAssetKey: bPdfAssetKey,
      jpegPages: jpegList.length ? jpegList : undefined,
      jpegAssetKeys: bJpegAssetKeys.length ? bJpegAssetKeys : undefined,
      samplePages: bPdfAssetKey || bPdfUrl.trim() || bJpegAssetKeys.length || jpegList.length
        ? []
        : [{ pageNumber: 1, title: bTitle.trim(), english: bDesc.trim() || 'Added via Owner Admin CMS.' }],
      pointsPerRead: state.settings.pointRules.readingPerRukuOrHadees,
      isNew: true,
    };
    adminAddOrUpdateBook(book);
    setBTitle(''); setBAuthor(''); setBDesc(''); setBPdfUrl(''); setBPdfAssetKey(undefined); setBPdfLabel('');
    setBJpegUrls(''); setBJpegAssetKeys([]);
  };

  const handleSaveMedia = (e: React.FormEvent) => {
    e.preventDefault();
    const item: MediaItem = {
      id: `media-${Date.now()}`,
      title: mTitle.trim(),
      speaker: mSpeaker.trim() || 'Noormsq Channel',
      tab: mTab,
      kind: mKind,
      durationSec: 240,
      durationLabel: mDuration.trim() || '4:00',
      description: mDesc.trim() || 'Published via Owner Admin CMS.',
      streamUrl: mStreamUrl.trim() || undefined,
      mediaAssetKey: mAssetKey,
      thumbnailLabel: mTab === 'quran_videos' ? 'Quran Video' : mTab === 'bayanaat' ? 'Bayan' : 'Tafseer',
      pointsPerComplete: mKind === 'audio' ? state.settings.pointRules.audioBayanListen : state.settings.pointRules.videoWatch,
    };
    adminAddOrUpdateMedia(item);
    setMTitle(''); setMSpeaker(''); setMStreamUrl(''); setMAssetKey(undefined); setMAssetLabel(''); setMDesc('');
  };

  const handleSaveLink = (e: React.FormEvent) => {
    e.preventDefault();
    const item: UsefulLinkItem = {
      id: `link-${Date.now()}`,
      title: lTitle.trim(),
      category: lCat.trim() || 'Citizen Services',
      url: lUrl.trim(),
      badge: lBadge.trim() || undefined,
      description: lDesc.trim() || 'Direct official external portal shortcut.',
    };
    adminAddOrUpdateLink(item);
    setLTitle(''); setLUrl(''); setLDesc('');
  };

  const handleSaveQuizSet = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const parsed = JSON.parse(qJson) as QuizQuestion[];
      if (!Array.isArray(parsed) || parsed.length === 0) {
        showToast('Provide a valid JSON array of questions.');
        return;
      }
      adminAddOrUpdateQuizSet({
        id: `quiz-${Date.now()}`,
        title: qTitle.trim(),
        category: qCat,
        description: qDesc.trim() || `${parsed.length}-question practice set added via Admin CMS.`,
        questions: parsed,
        pointsOnComplete: state.settings.pointRules.quizComplete50,
      });
      setQTitle(''); setQDesc(''); setQJson('');
    } catch {
      showToast('Invalid JSON question format.');
    }
  };

  const editPrayer = (p: PrayerItem) => {
    setPId(p.id); setPName(p.name); setPUrdu(p.urduName); setPCat(p.category);
    setPRakats(p.rakats); setPTime(p.timeWindow);
    setPFaydeEn(p.fayde.en); setPFaydeHi(p.fayde.hi); setPFaydeUr(p.fayde.ur);
    setPNuksanEn(p.nuksan.en); setPNuksanHi(p.nuksan.hi); setPNuksanUr(p.nuksan.ur);
    setPRef(p.verseRef); setPArabic(p.verseArabic);
    setPVerseUr(p.verseTranslation.ur); setPVerseEn(p.verseTranslation.en); setPVerseHi(p.verseTranslation.hi);
    setPPts(String(p.points));
  };

  const handleSavePrayer = (e: React.FormEvent) => {
    e.preventDefault();
    adminAddOrUpdatePrayer({
      id: pId || `prayer-${Date.now()}`,
      name: pName.trim(),
      urduName: pUrdu.trim() || pName.trim(),
      category: pCat,
      rakats: pRakats.trim(),
      timeWindow: pTime.trim(),
      fayde: { en: pFaydeEn, hi: pFaydeHi, ur: pFaydeUr },
      nuksan: { en: pNuksanEn, hi: pNuksanHi, ur: pNuksanUr },
      verseRef: pRef.trim(),
      verseArabic: pArabic.trim(),
      verseTranslation: { ur: pVerseUr, en: pVerseEn, hi: pVerseHi },
      points: Number(pPts) || 35,
    });
    setPId(''); setPName(''); setPUrdu(''); setPFaydeEn(''); setPFaydeHi(''); setPFaydeUr('');
    setPNuksanEn(''); setPNuksanHi(''); setPNuksanUr(''); setPRef(''); setPArabic('');
    setPVerseUr(''); setPVerseEn(''); setPVerseHi('');
  };

  const handleExport = () => {
    const json = adminExportBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'noormsq-cms-backup-v2.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON downloaded.');
  };

  return (
    <div className="app-shell">
      <ScreenHeader
        title="Owner Admin CMS"
        subtitle="Direct uploads, 5-slot ads, quizzes & payouts"
        theme={state.theme}
        onBack={onBack}
        onToggleTheme={toggleTheme}
        rightSlot={
          <button className="icon-btn" onClick={() => setUnlocked(false)} title="Lock Admin CMS" aria-label="Lock Admin CMS">
            <Lock size={16} />
          </button>
        }
      />

      <div className="screen-body" style={{ paddingBottom: 28 }}>
        {/* Clean Non-Clipped Admin Tabs (D-15 fix) */}
        <div className="tabs">
          {([
            ['payouts', 'Users & ₹5 Claims'],
            ['slots', '5-Slot Business Ads'],
            ['quizzes', 'Quiz CMS'],
            ['links', 'Portal Links'],
            ['books', 'Books & PDF Upload'],
            ['media', 'Audio & Video Upload'],
            ['namaz', 'Tracker CMS'],
            ['ads_support', 'AdMob, Ticker & QR'],
            ['rules_backup', 'Rules, Cache & PIN'],
          ] as [AdminTab, string][]).map(([id, label]) => (
            <button key={id} className={`tab-btn ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>
              {label}
            </button>
          ))}
        </div>

        {/* PAYOUTS & USERS */}
        {tab === 'payouts' && (
          <div className="stack">
            <div className="card stack">
              <strong style={{ fontSize: '0.92rem' }}>₹{state.settings.pointRules.payoutAmountInr} Reward Claims ({state.claims.length})</strong>
              {state.claims.length === 0 ? (
                <div className="empty-state">No claims pending yet.</div>
              ) : (
                state.claims.map((c) => (
                  <div key={c.id} className="card" style={{ background: 'var(--surface-alt)', padding: 12 }}>
                    <div className="row-between">
                      <strong>{c.userName} • ₹{c.amountInr}</strong>
                      <span className={`badge badge-${c.status.toLowerCase()}`}>{c.status}</span>
                    </div>
                    <div className="muted" style={{ fontSize: '0.75rem', marginTop: 4 }}>
                      UPI/Mobile: <strong>{c.upiOrMobile}</strong> • Deducted: {c.pointsDeducted.toLocaleString()} pts
                    </div>
                    {c.transactionRef && (
                      <div style={{ fontSize: '0.78rem', color: 'var(--success)', marginTop: 4, fontWeight: 600 }}>
                        Paid Txn Ref: {c.transactionRef}
                      </div>
                    )}
                    {c.status === 'Pending' && (
                      <div className="stack" style={{ marginTop: 8 }}>
                        <input
                          className="input"
                          placeholder="Enter UPI Transaction Reference"
                          value={txnMap[c.id] || ''}
                          onChange={(e) => setTxnMap((prev) => ({ ...prev, [c.id]: e.target.value }))}
                        />
                        <div className="row">
                          <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => adminProcessClaim(c.id, 'Paid', txnMap[c.id])}>
                            <CheckCircle2 size={14} /> Mark Paid
                          </button>
                          <button className="btn btn-danger btn-sm" onClick={() => adminProcessClaim(c.id, 'Rejected', '', 'Rejected by admin')}>
                            <XCircle size={14} /> Refund
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="card stack">
              <strong style={{ fontSize: '0.92rem' }}>Users ({state.users.length})</strong>
              {state.users.map((u) => (
                <div key={u.id} className="row-between" style={{ borderBottom: '1px solid var(--border)', paddingBottom: 6 }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{u.name}</div>
                    <div className="muted" style={{ fontSize: '0.73rem' }}>{u.loginId} • {u.mobile}</div>
                  </div>
                  <span className="badge badge-gold">{u.points.toLocaleString()} pts</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5-SLOT BUSINESS ADS CMS */}
        {tab === 'slots' && (
          <div className="stack">
            <div className="tabs">
              {([1, 2, 3, 4, 5] as const).map((n) => (
                <button key={n} className={`tab-btn ${editSlotNum === n ? 'active' : ''}`} onClick={() => setEditSlotNum(n)}>
                  Slot {n}
                </button>
              ))}
            </div>
            <div className="card stack">
              <div className="row-between">
                <strong style={{ fontSize: '0.92rem' }}>Edit Sponsored Slot {slotDraft.slotNumber}</strong>
                <label className="row" style={{ fontSize: '0.82rem' }}>
                  <input type="checkbox" checked={slotDraft.active} onChange={(e) => setSlotDraft({ ...slotDraft, active: e.target.checked })} />
                  Active
                </label>
              </div>
              <input className="input" placeholder="Business / Client Name" value={slotDraft.businessName} onChange={(e) => setSlotDraft({ ...slotDraft, businessName: e.target.value })} />
              <input className="input" placeholder="Category (School, Shop, Hostel, Tiffin, YouTube...)" value={slotDraft.categoryLabel} onChange={(e) => setSlotDraft({ ...slotDraft, categoryLabel: e.target.value })} />
              <textarea className="textarea" placeholder="Business Description" value={slotDraft.description} onChange={(e) => setSlotDraft({ ...slotDraft, description: e.target.value })} />
              <input className="input" placeholder="Full Address" value={slotDraft.address} onChange={(e) => setSlotDraft({ ...slotDraft, address: e.target.value })} />
              <div className="grid-2">
                <input className="input" placeholder="Contact Person" value={slotDraft.contactPerson} onChange={(e) => setSlotDraft({ ...slotDraft, contactPerson: e.target.value })} />
                <input className="input" placeholder="Mobile / WhatsApp" value={slotDraft.phoneOrWhatsapp} onChange={(e) => setSlotDraft({ ...slotDraft, phoneOrWhatsapp: e.target.value })} />
              </div>
              <input className="input" placeholder="Validity (e.g. 1 Month — Valid till 19 Jan 2027)" value={slotDraft.validityLabel} onChange={(e) => setSlotDraft({ ...slotDraft, validityLabel: e.target.value })} />

              <div className="divider" />
              <strong style={{ fontSize: '0.82rem' }}>Direct Upload OR Cloud URL (Poster, PDF Brochure, Audio/Video Promo)</strong>
              <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
                <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={13} /> Upload Poster Photo
                  <input type="file" accept="image/*" onChange={(e) => handleSlotUpload(e, 'poster')} style={{ display: 'none' }} />
                </label>
                <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={13} /> Upload Brochure PDF
                  <input type="file" accept="application/pdf" onChange={(e) => handleSlotUpload(e, 'brochure')} style={{ display: 'none' }} />
                </label>
                <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={13} /> Upload Audio/Video
                  <input type="file" accept="audio/*,video/*" onChange={(e) => handleSlotUpload(e, 'promo')} style={{ display: 'none' }} />
                </label>
              </div>
              <input className="input" placeholder="Poster Photo URL (HTTPS)" value={slotDraft.posterUrl || ''} onChange={(e) => setSlotDraft({ ...slotDraft, posterUrl: e.target.value })} />
              <input className="input" placeholder="PDF Brochure URL (HTTPS)" value={slotDraft.brochurePdfUrl || ''} onChange={(e) => setSlotDraft({ ...slotDraft, brochurePdfUrl: e.target.value })} />
              <input className="input" placeholder="Audio/Video Promo URL (HTTPS)" value={slotDraft.mediaPromoUrl || ''} onChange={(e) => setSlotDraft({ ...slotDraft, mediaPromoUrl: e.target.value })} />

              <div className="grid-2">
                <input className="input" placeholder="Facebook URL" value={slotDraft.facebookUrl || ''} onChange={(e) => setSlotDraft({ ...slotDraft, facebookUrl: e.target.value })} />
                <input className="input" placeholder="Instagram URL" value={slotDraft.instagramUrl || ''} onChange={(e) => setSlotDraft({ ...slotDraft, instagramUrl: e.target.value })} />
                <input className="input" placeholder="YouTube URL" value={slotDraft.youtubeUrl || ''} onChange={(e) => setSlotDraft({ ...slotDraft, youtubeUrl: e.target.value })} />
                <input className="input" placeholder="Website URL" value={slotDraft.websiteUrl || ''} onChange={(e) => setSlotDraft({ ...slotDraft, websiteUrl: e.target.value })} />
              </div>

              <button className="btn btn-primary btn-block" onClick={() => adminUpdateSponsoredSlot(slotDraft)}>
                Save Slot {slotDraft.slotNumber}
              </button>
            </div>
          </div>
        )}

        {/* BOOKS CMS — DIRECT PDF/JPEG UPLOAD (D-16!) */}
        {tab === 'books' && (
          <div className="stack">
            <form className="card stack" onSubmit={handleSaveBook}>
              <strong style={{ fontSize: '0.92rem' }}>Add Book (URL or Direct Device Upload)</strong>
              <input className="input" placeholder="Book Title" value={bTitle} onChange={(e) => setBTitle(e.target.value)} required />
              <input className="input" placeholder="Author / Source" value={bAuthor} onChange={(e) => setBAuthor(e.target.value)} />
              <div className="grid-2">
                <select className="select" value={bShelf} onChange={(e) => setBShelf(e.target.value as BookShelf)}>
                  {SHELVES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <select className="select" value={bFormat} onChange={(e) => setBFormat(e.target.value as BookFormat)}>
                  <option value="PDF">PDF</option>
                  <option value="JPEG">JPEG</option>
                  <option value="BOTH">Both (PDF + JPEG)</option>
                </select>
              </div>
              <textarea className="textarea" placeholder="Short description" value={bDesc} onChange={(e) => setBDesc(e.target.value)} />

              <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
                <label className="btn btn-gold btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={14} /> Upload PDF File
                  <input type="file" accept="application/pdf" onChange={handleBookPdfUpload} style={{ display: 'none' }} />
                </label>
                <label className="btn btn-emerald btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={14} /> Upload JPEG Pages
                  <input type="file" accept="image/*" multiple onChange={handleBookJpegUpload} style={{ display: 'none' }} />
                </label>
              </div>
              {bPdfLabel && <div className="badge badge-paid">PDF Ready: {bPdfLabel}</div>}
              {bJpegAssetKeys.length > 0 && <div className="badge badge-paid">{bJpegAssetKeys.length} JPEG page(s) uploaded</div>}

              <input className="input" placeholder="Or PDF Cloud HTTPS URL" value={bPdfUrl} onChange={(e) => setBPdfUrl(e.target.value)} />
              <textarea className="textarea" placeholder="Or JPEG Page URLs (one HTTPS URL per line)" value={bJpegUrls} onChange={(e) => setBJpegUrls(e.target.value)} />
              <button type="submit" className="btn btn-primary btn-block"><Plus size={16} /> Publish Book</button>
            </form>

            <div className="card stack">
              <strong>Library Books ({state.books.length})</strong>
              {state.books.map((b) => (
                <div key={b.id} className="row-between" style={{ borderBottom: '1px solid var(--border)', paddingBottom: 6 }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{b.title}</div>
                    <div className="muted" style={{ fontSize: '0.73rem' }}>{b.shelf} • {b.format}</div>
                  </div>
                  <button className="btn btn-danger btn-sm" onClick={() => adminDeleteBook(b.id)}><Trash2 size={13} /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MEDIA CMS — DIRECT MP3/MP4 UPLOAD (D-16!) */}
        {tab === 'media' && (
          <div className="stack">
            <form className="card stack" onSubmit={handleSaveMedia}>
              <strong style={{ fontSize: '0.92rem' }}>Publish Audio / Video (URL or Direct Upload)</strong>
              <input className="input" placeholder="Title" value={mTitle} onChange={(e) => setMTitle(e.target.value)} required />
              <input className="input" placeholder="Speaker / Channel" value={mSpeaker} onChange={(e) => setMSpeaker(e.target.value)} />
              <div className="grid-2">
                <select className="select" value={mTab} onChange={(e) => setMTab(e.target.value as MediaTab)}>
                  <option value="quran_videos">Quran Videos</option>
                  <option value="bayanaat">Bayanaat (Audio &amp; Video)</option>
                  <option value="tafseer">Quran Tafseer</option>
                </select>
                <select className="select" value={mKind} onChange={(e) => setMKind(e.target.value as MediaKind)}>
                  <option value="audio">Audio (MP3)</option>
                  <option value="video">Video (MP4)</option>
                </select>
              </div>
              <input className="input" placeholder="Duration label (e.g. 6:30)" value={mDuration} onChange={(e) => setMDuration(e.target.value)} />

              <label className="btn btn-gold btn-sm" style={{ cursor: 'pointer', width: 'fit-content' }}>
                <Upload size={14} /> Upload MP3 / MP4 from Device
                <input type="file" accept="audio/*,video/*" onChange={handleMediaFileUpload} style={{ display: 'none' }} />
              </label>
              {mAssetLabel && <div className="badge badge-paid">Uploaded: {mAssetLabel}</div>}

              <input className="input" placeholder="Or Cloud Streaming HTTPS URL (.mp3 / .mp4)" value={mStreamUrl} onChange={(e) => setMStreamUrl(e.target.value)} />
              <textarea className="textarea" placeholder="Description" value={mDesc} onChange={(e) => setMDesc(e.target.value)} />
              <button type="submit" className="btn btn-primary btn-block"><Plus size={16} /> Publish Media Item</button>
            </form>

            <div className="card stack">
              <strong>Media Streams ({state.media.length})</strong>
              {state.media.map((m) => (
                <div key={m.id} className="row-between" style={{ borderBottom: '1px solid var(--border)', paddingBottom: 6 }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{m.title}</div>
                    <div className="muted" style={{ fontSize: '0.73rem' }}>{m.tab} • {m.kind.toUpperCase()} • {m.durationLabel}</div>
                  </div>
                  <button className="btn btn-danger btn-sm" onClick={() => adminDeleteMedia(m.id)}><Trash2 size={13} /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* QUIZ CMS */}
        {tab === 'quizzes' && (
          <div className="stack">
            <form className="card stack" onSubmit={handleSaveQuizSet}>
              <strong style={{ fontSize: '0.92rem' }}>Add New Quiz Set (JSON Array of Questions)</strong>
              <input className="input" placeholder="Quiz Set Title (e.g. MP PSC Mock Set 2)" value={qTitle} onChange={(e) => setQTitle(e.target.value)} required />
              <select className="select" value={qCat} onChange={(e) => setQCat(e.target.value as QuizCategory)}>
                <option value="ITI">ITI</option>
                <option value="School">School</option>
                <option value="PSC">PSC</option>
                <option value="GK">GK</option>
                <option value="Mock Test">Mock Test</option>
              </select>
              <input className="input" placeholder="Short description" value={qDesc} onChange={(e) => setQDesc(e.target.value)} />
              <textarea
                className="textarea"
                placeholder='[{"id":"q1","question":"2+2=?","options":["2","3","4","5"],"correctIndex":2,"hint":"Even"}]'
                value={qJson}
                onChange={(e) => setQJson(e.target.value)}
                required
              />
              <button type="submit" className="btn btn-primary btn-block"><Plus size={16} /> Publish Quiz Set</button>
            </form>

            <div className="card stack">
              <strong>Existing Quiz Sets ({state.quizSets.length})</strong>
              {state.quizSets.map((q) => (
                <div key={q.id} className="row-between" style={{ borderBottom: '1px solid var(--border)', paddingBottom: 6 }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{q.title}</div>
                    <div className="muted" style={{ fontSize: '0.73rem' }}>{q.category} • {q.questions.length} Qs</div>
                  </div>
                  <button className="btn btn-danger btn-sm" onClick={() => adminDeleteQuizSet(q.id)}><Trash2 size={13} /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* USEFUL PORTAL LINKS CMS */}
        {tab === 'links' && (
          <div className="stack">
            <form className="card stack" onSubmit={handleSaveLink}>
              <strong style={{ fontSize: '0.92rem' }}>Add Official Portal Link</strong>
              <input className="input" placeholder="Portal Name (e.g. Scholarship Portal)" value={lTitle} onChange={(e) => setLTitle(e.target.value)} required />
              <div className="grid-2">
                <input className="input" placeholder="Category" value={lCat} onChange={(e) => setLCat(e.target.value)} />
                <input className="input" placeholder="Badge (e.g. Official)" value={lBadge} onChange={(e) => setLBadge(e.target.value)} />
              </div>
              <input className="input" type="url" placeholder="https://official-portal.gov.in/" value={lUrl} onChange={(e) => setLUrl(e.target.value)} required />
              <textarea className="textarea" placeholder="Short description" value={lDesc} onChange={(e) => setLDesc(e.target.value)} />
              <button type="submit" className="btn btn-primary btn-block"><Plus size={16} /> Add Portal Link</button>
            </form>

            <div className="card stack">
              <strong>Portal Links ({state.usefulLinks.length})</strong>
              {state.usefulLinks.map((l) => (
                <div key={l.id} className="row-between" style={{ borderBottom: '1px solid var(--border)', paddingBottom: 6 }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{l.title}</div>
                    <div className="muted" style={{ fontSize: '0.72rem' }}>{l.url}</div>
                  </div>
                  <button className="btn btn-danger btn-sm" onClick={() => adminDeleteLink(l.id)}><Trash2 size={13} /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TRACKER / NAMAZ CMS */}
        {tab === 'namaz' && (
          <div className="stack">
            <form className="card stack" onSubmit={handleSavePrayer}>
              <strong style={{ fontSize: '0.92rem' }}>{pId ? 'Edit Tracker Detail' : 'Add Tracker Entry'}</strong>
              <div className="grid-2">
                <input className="input" placeholder="Name" value={pName} onChange={(e) => setPName(e.target.value)} required />
                <input className="input urdu-text" placeholder="اردو نام" value={pUrdu} onChange={(e) => setPUrdu(e.target.value)} />
              </div>
              <div className="grid-2">
                <select className="select" value={pCat} onChange={(e) => setPCat(e.target.value as PrayerCategory)}>
                  <option value="farz_wajib">Farz &amp; Wajib</option>
                  <option value="khas_waqt">Khas / Waqt</option>
                  <option value="nafil_special">Nafil &amp; Special</option>
                </select>
                <input className="input" type="number" placeholder="Points" value={pPts} onChange={(e) => setPPts(e.target.value)} />
              </div>
              <div className="grid-2">
                <input className="input" placeholder="Rakats (include Muakkadah)" value={pRakats} onChange={(e) => setPRakats(e.target.value)} />
                <input className="input" placeholder="Time window" value={pTime} onChange={(e) => setPTime(e.target.value)} />
              </div>
              <textarea className="textarea" placeholder="Fayde (English)" value={pFaydeEn} onChange={(e) => setPFaydeEn(e.target.value)} required />
              <textarea className="textarea" placeholder="Fayde (Hindi)" value={pFaydeHi} onChange={(e) => setPFaydeHi(e.target.value)} />
              <textarea className="textarea urdu-text" placeholder="فائدے (Urdu)" value={pFaydeUr} onChange={(e) => setPFaydeUr(e.target.value)} />
              <textarea className="textarea" placeholder="Nuksan / Tanbeeh (English)" value={pNuksanEn} onChange={(e) => setPNuksanEn(e.target.value)} required />
              <textarea className="textarea" placeholder="Nuksan / Tanbeeh (Hindi)" value={pNuksanHi} onChange={(e) => setPNuksanHi(e.target.value)} />
              <textarea className="textarea urdu-text" placeholder="نقصان / تنبیہ (Urdu)" value={pNuksanUr} onChange={(e) => setPNuksanUr(e.target.value)} />
              <input className="input" placeholder="Verse Reference" value={pRef} onChange={(e) => setPRef(e.target.value)} required />
              <textarea className="textarea arabic-text" placeholder="Arabic Verse" value={pArabic} onChange={(e) => setPArabic(e.target.value)} />
              <textarea className="textarea urdu-text" placeholder="Urdu Translation" value={pVerseUr} onChange={(e) => setPVerseUr(e.target.value)} />
              <textarea className="textarea" placeholder="English Translation" value={pVerseEn} onChange={(e) => setPVerseEn(e.target.value)} />
              <textarea className="textarea" placeholder="Hindi Translation" value={pVerseHi} onChange={(e) => setPVerseHi(e.target.value)} />
              <button type="submit" className="btn btn-primary btn-block"><Plus size={16} /> Save Tracker Detail</button>
            </form>

            <div className="card stack">
              <strong>Entries ({state.prayers.length})</strong>
              {state.prayers.map((p) => (
                <div key={p.id} className="row-between" style={{ borderBottom: '1px solid var(--border)', paddingBottom: 6 }}>
                  <span style={{ fontSize: '0.86rem', fontWeight: 600 }}>{p.name} ({p.urduName})</span>
                  <div className="row">
                    <button className="btn btn-outline btn-sm" onClick={() => editPrayer(p)}><Edit3 size={13} /></button>
                    <button className="btn btn-danger btn-sm" onClick={() => adminDeletePrayer(p.id)}><Trash2 size={13} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ADMOB, TV TICKER & SUPPORT QR */}
        {tab === 'ads_support' && (
          <div className="stack">
            <div className="card stack">
              <strong style={{ fontSize: '0.92rem' }}>Live AdMob Unit IDs (Banner, Interstitial, Rewarded)</strong>
              <label className="row" style={{ fontSize: '0.84rem' }}>
                <input type="checkbox" checked={adsDraft.bannerEnabled} onChange={(e) => setAdsDraft({ ...adsDraft, bannerEnabled: e.target.checked })} />
                Enable Fixed Bottom Banner Ad Strip
              </label>
              <input className="input" placeholder="AdMob Publisher ID (pub-xxxxxxxxxxxxxxxx)" value={adsDraft.publisherId} onChange={(e) => setAdsDraft({ ...adsDraft, publisherId: e.target.value })} />
              <input className="input" placeholder="Global Live Banner Ad Unit ID" value={adsDraft.bannerUnitIdGlobal} onChange={(e) => setAdsDraft({ ...adsDraft, bannerUnitIdGlobal: e.target.value })} />
              <input className="input" placeholder="Interstitial Ad Unit ID (Quiz complete)" value={adsDraft.interstitialUnitId} onChange={(e) => setAdsDraft({ ...adsDraft, interstitialUnitId: e.target.value })} />
              <input className="input" placeholder="Rewarded Video Ad Unit ID (Quiz hint)" value={adsDraft.rewardedUnitId} onChange={(e) => setAdsDraft({ ...adsDraft, rewardedUnitId: e.target.value })} />
              <button className="btn btn-primary btn-sm" onClick={() => adminUpdateSettings({ ads: adsDraft })}>Save Live AdMob IDs</button>
            </div>

            <div className="card stack">
              <strong style={{ fontSize: '0.92rem' }}>Bottom TV News Ticker / Marquee Strip</strong>
              <label className="row" style={{ fontSize: '0.84rem' }}>
                <input type="checkbox" checked={tickerDraft.enabled} onChange={(e) => setTickerDraft({ ...tickerDraft, enabled: e.target.checked })} />
                Show Scrolling Ticker Above AdMob Banner
              </label>
              <textarea className="textarea" value={tickerDraft.text} onChange={(e) => setTickerDraft({ ...tickerDraft, text: e.target.value })} />
              <div className="field">
                <label>Scroll Duration (seconds — lower is faster)</label>
                <input className="input" type="number" min={12} max={60} value={tickerDraft.speedSec} onChange={(e) => setTickerDraft({ ...tickerDraft, speedSec: Number(e.target.value) })} />
              </div>
              <button className="btn btn-primary btn-sm" onClick={() => adminUpdateSettings({ ticker: tickerDraft })}>Save TV Ticker</button>
            </div>

            <div className="card stack">
              <strong style={{ fontSize: '0.92rem' }}>Owner Voluntary Support QR &amp; Link</strong>
              <label className="btn btn-gold btn-sm" style={{ cursor: 'pointer', width: 'fit-content' }}>
                <Upload size={14} /> Upload Real QR Code Image
                <input type="file" accept="image/*" onChange={handleQrUpload} style={{ display: 'none' }} />
              </label>
              {supportDraft.qrAssetKey && <span className="badge badge-paid">Custom QR uploaded!</span>}
              <input className="input" placeholder="Or QR Image URL (HTTPS)" value={supportDraft.qrImageUrl} onChange={(e) => setSupportDraft({ ...supportDraft, qrImageUrl: e.target.value })} />
              <input className="input" placeholder="Support Button Label" value={supportDraft.linkLabel} onChange={(e) => setSupportDraft({ ...supportDraft, linkLabel: e.target.value })} />
              <input className="input" placeholder="Support Link URL (HTTPS)" value={supportDraft.supportUrl} onChange={(e) => setSupportDraft({ ...supportDraft, supportUrl: e.target.value })} />
              <button className="btn btn-primary btn-sm" onClick={() => adminUpdateSettings({ support: supportDraft })}>Save Support QR &amp; Link</button>
            </div>
          </div>
        )}

        {/* RULES, AUTO-CACHE, CLEAR TEST DATA & PIN */}
        {tab === 'rules_backup' && (
          <div className="stack">
            <div className="card stack">
              <strong style={{ fontSize: '0.92rem' }}>Point Rules (Default: 20,000 pts = ₹5)</strong>
              <div className="grid-2">
                <div className="field"><label>Payout Threshold</label><input className="input" type="number" value={rulesDraft.payoutThreshold} onChange={(e) => setRulesDraft({ ...rulesDraft, payoutThreshold: Number(e.target.value) })} /></div>
                <div className="field"><label>Payout ₹ Amount</label><input className="input" type="number" value={rulesDraft.payoutAmountInr} onChange={(e) => setRulesDraft({ ...rulesDraft, payoutAmountInr: Number(e.target.value) })} /></div>
                <div className="field"><label>Milestone Marker</label><input className="input" type="number" value={rulesDraft.milestoneMarker} onChange={(e) => setRulesDraft({ ...rulesDraft, milestoneMarker: Number(e.target.value) })} /></div>
                <div className="field"><label>Daily Points Cap</label><input className="input" type="number" value={rulesDraft.dailyTotalPointsCap} onChange={(e) => setRulesDraft({ ...rulesDraft, dailyTotalPointsCap: Number(e.target.value) })} /></div>
                <div className="field"><label>Read Timer (sec)</label><input className="input" type="number" value={rulesDraft.readingMinSeconds} onChange={(e) => setRulesDraft({ ...rulesDraft, readingMinSeconds: Number(e.target.value) })} /></div>
                <div className="field"><label>Media Timer (sec)</label><input className="input" type="number" value={rulesDraft.mediaMinSeconds} onChange={(e) => setRulesDraft({ ...rulesDraft, mediaMinSeconds: Number(e.target.value) })} /></div>
                <div className="field"><label>Quiz 50Q Bonus</label><input className="input" type="number" value={rulesDraft.quizComplete50} onChange={(e) => setRulesDraft({ ...rulesDraft, quizComplete50: Number(e.target.value) })} /></div>
                <div className="field"><label>Reading Pts</label><input className="input" type="number" value={rulesDraft.readingPerRukuOrHadees} onChange={(e) => setRulesDraft({ ...rulesDraft, readingPerRukuOrHadees: Number(e.target.value) })} /></div>
              </div>
              <button className="btn btn-primary btn-sm" onClick={() => adminUpdateSettings({ pointRules: rulesDraft })}>Save Point Rules</button>
            </div>

            <div className="card stack">
              <strong style={{ fontSize: '0.92rem' }}><HardDrive size={15} style={{ verticalAlign: 'middle' }} /> Auto-Cache &amp; Test Data Cleanup</strong>
              <div className="muted" style={{ fontSize: '0.78rem' }}>
                Stored assets: {formatBytes(cacheStats.totalBytes)} ({cacheStats.count} files) • Temp cache: {formatBytes(cacheStats.tempBytes)}
              </div>
              <div className="row">
                <input className="input" type="number" min={10} max={2048} value={maxCacheDraft} onChange={(e) => setMaxCacheDraft(e.target.value)} />
                <button className="btn btn-primary btn-sm" style={{ whiteSpace: 'nowrap' }} onClick={() => adminUpdateSettings({ maxCacheMb: Math.max(10, Number(maxCacheDraft) || 100) })}>
                  Set Max MB
                </button>
              </div>
              <div className="grid-2">
                <button
                  className="btn btn-outline btn-sm"
                  onClick={async () => {
                    const { freedBytes } = await clearTemporaryCache();
                    refreshCache();
                    showToast(`Cleared ${formatBytes(freedBytes)} temp cache.`);
                  }}
                >
                  Clear Temp Cache
                </button>
                <button className="btn btn-danger btn-sm" onClick={adminClearTestData}>
                  Clear Test Data / Logs
                </button>
              </div>
            </div>

            <div className="card stack">
              <strong style={{ fontSize: '0.92rem' }}><ShieldCheck size={15} style={{ verticalAlign: 'middle' }} /> Change Admin Password / PIN</strong>
              <input className="input" type="password" placeholder="New Secure Password / PIN (6+ chars)" value={newAdminPass} onChange={(e) => setNewAdminPass(e.target.value)} />
              <button
                className="btn btn-emerald btn-sm"
                onClick={() => {
                  if (newAdminPass.length < 6) { showToast('Password must be at least 6 characters.'); return; }
                  adminUpdateSettings({ adminPassword: newAdminPass });
                  setNewAdminPass('');
                }}
              >
                Update Password / PIN
              </button>
            </div>

            <div className="card stack">
              <strong style={{ fontSize: '0.92rem' }}>CMS Backup Export / Restore</strong>
              <button className="btn btn-outline btn-sm" onClick={handleExport}><Download size={15} /> Download JSON Backup</button>
              <textarea className="textarea" placeholder="Paste JSON backup here..." value={backupText} onChange={(e) => setBackupText(e.target.value)} />
              <button className="btn btn-primary btn-sm" onClick={() => adminImportBackup(backupText)}><Upload size={15} /> Restore Backup</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
