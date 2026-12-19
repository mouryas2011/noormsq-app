import React, { useState } from 'react';
import { Lock, Plus, Trash2, Edit3, CheckCircle2, XCircle, Download, Upload, ShieldCheck } from 'lucide-react';
import { ScreenHeader } from '../components/ScreenHeader';
import { useApp } from '../context/AppContext';
import { BookFormat, BookItem, BookShelf, MediaItem, MediaKind, MediaTab, PrayerCategory, PrayerItem } from '../types';
import { APP_INFO } from '../constants/theme';

type AdminTab = 'namaz' | 'books' | 'media' | 'ads_support' | 'payouts' | 'rules_backup';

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
    adminUpdateSettings,
    adminProcessClaim,
    adminExportBackup,
    adminImportBackup,
  } = useApp();

  const [unlocked, setUnlocked] = useState(false);
  const [passInput, setPassInput] = useState('');
  const [authErr, setAuthErr] = useState('');
  const [tab, setTab] = useState<AdminTab>('payouts');

  // Prayer editor state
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

  // Book editor state
  const [bTitle, setBTitle] = useState('');
  const [bAuthor, setBAuthor] = useState('');
  const [bShelf, setBShelf] = useState<BookShelf>('Quran Shareef');
  const [bFormat, setBFormat] = useState<BookFormat>('PDF');
  const [bDesc, setBDesc] = useState('');
  const [bPdfUrl, setBPdfUrl] = useState('');
  const [bJpegUrls, setBJpegUrls] = useState('');

  // Media editor state
  const [mTitle, setMTitle] = useState('');
  const [mSpeaker, setMSpeaker] = useState('');
  const [mTab, setMTab] = useState<MediaTab>('bayanaat');
  const [mKind, setMKind] = useState<MediaKind>('audio');
  const [mDuration, setMDuration] = useState('4:00');
  const [mStreamUrl, setMStreamUrl] = useState('');
  const [mDesc, setMDesc] = useState('');

  // Ads & Support state
  const [adsDraft, setAdsDraft] = useState(state.settings.ads);
  const [supportDraft, setSupportDraft] = useState(state.settings.support);
  const [rulesDraft, setRulesDraft] = useState(state.settings.pointRules);
  const [newAdminPass, setNewAdminPass] = useState('');

  // Payout txn ref inputs
  const [txnMap, setTxnMap] = useState<Record<string, string>>({});

  // Backup import
  const [backupText, setBackupText] = useState('');

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (passInput === state.settings.adminPassword) {
      setUnlocked(true);
      setAuthErr('');
      setAdsDraft(state.settings.ads);
      setSupportDraft(state.settings.support);
      setRulesDraft(state.settings.pointRules);
    } else {
      setAuthErr('Incorrect Owner Admin password.');
    }
  };

  if (!unlocked) {
    return (
      <div className="app-shell">
        <ScreenHeader
          title="Owner Admin Panel"
          subtitle="Password-protected self-service CMS"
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
              Manage Namaz content, Books (PDF/JPEG), Audio/Video streams, Ad Unit IDs, Optional Support link/QR, and ₹5 UPI payouts without developer dependency.
            </p>
            {authErr && (
              <div style={{ color: 'var(--danger)', fontSize: '0.82rem', fontWeight: 600 }}>{authErr}</div>
            )}
            <div className="field">
              <label>Admin Password</label>
              <input
                className="input"
                type="password"
                placeholder="Enter Admin CMS password"
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-emerald btn-block">
              Unlock Admin Panel
            </button>
            <div className="muted" style={{ fontSize: '0.73rem', textAlign: 'center' }}>
              Owner: {APP_INFO.ownerName} ({APP_INFO.ownerEmail})
            </div>
          </form>
        </div>
      </div>
    );
  }

  const editPrayer = (p: PrayerItem) => {
    setPId(p.id);
    setPName(p.name);
    setPUrdu(p.urduName);
    setPCat(p.category);
    setPRakats(p.rakats);
    setPTime(p.timeWindow);
    setPFaydeEn(p.fayde.en);
    setPFaydeHi(p.fayde.hi);
    setPFaydeUr(p.fayde.ur);
    setPNuksanEn(p.nuksan.en);
    setPNuksanHi(p.nuksan.hi);
    setPNuksanUr(p.nuksan.ur);
    setPRef(p.verseRef);
    setPArabic(p.verseArabic);
    setPVerseUr(p.verseTranslation.ur);
    setPVerseEn(p.verseTranslation.en);
    setPVerseHi(p.verseTranslation.hi);
    setPPts(String(p.points));
  };

  const handleSavePrayer = (e: React.FormEvent) => {
    e.preventDefault();
    const item: PrayerItem = {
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
    };
    adminAddOrUpdatePrayer(item);
    setPId(''); setPName(''); setPUrdu(''); setPFaydeEn(''); setPFaydeHi(''); setPFaydeUr('');
    setPNuksanEn(''); setPNuksanHi(''); setPNuksanUr(''); setPRef(''); setPArabic('');
    setPVerseUr(''); setPVerseEn(''); setPVerseHi('');
  };

  const handleSaveBook = (e: React.FormEvent) => {
    e.preventDefault();
    const jpegList = bJpegUrls.split('\n').map((s) => s.trim()).filter(Boolean);
    const book: BookItem = {
      id: `book-${Date.now()}`,
      title: bTitle.trim(),
      author: bAuthor.trim() || bShelf,
      shelf: bShelf,
      format: bFormat,
      description: bDesc.trim() || 'Uploaded via Owner Admin Panel.',
      totalPages: jpegList.length || 1,
      pdfUrl: bPdfUrl.trim() || undefined,
      jpegPages: jpegList.length ? jpegList : undefined,
      samplePages: [
        {
          pageNumber: 1,
          title: bTitle.trim(),
          english: bDesc.trim() || 'Uploaded via Owner Admin Panel.',
        },
      ],
      pointsPerRead: state.settings.pointRules.readingPerRukuOrHadees,
      isNew: true,
    };
    adminAddOrUpdateBook(book);
    setBTitle(''); setBAuthor(''); setBDesc(''); setBPdfUrl(''); setBJpegUrls('');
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
      description: mDesc.trim() || 'Published via Owner Admin Panel.',
      streamUrl: mStreamUrl.trim() || undefined,
      thumbnailLabel: mTab === 'quran_videos' ? 'Quran Video' : mTab === 'bayanaat' ? 'Bayan' : 'Tafseer',
      pointsPerComplete: mKind === 'audio' ? state.settings.pointRules.audioBayanListen : state.settings.pointRules.videoWatch,
    };
    adminAddOrUpdateMedia(item);
    setMTitle(''); setMSpeaker(''); setMStreamUrl(''); setMDesc('');
  };

  const handleExport = () => {
    const json = adminExportBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'noormsq-cms-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON downloaded.');
  };

  return (
    <div className="app-shell">
      <ScreenHeader
        title="Owner Admin CMS"
        subtitle="Zero Developer Dependency"
        theme={state.theme}
        onBack={onBack}
        onToggleTheme={toggleTheme}
        rightSlot={
          <button className="icon-btn" onClick={() => setUnlocked(false)} title="Lock Admin Panel" aria-label="Lock Admin Panel">
            <Lock size={16} />
          </button>
        }
      />

      <div className="screen-body" style={{ paddingBottom: 28 }}>
        <div className="tabs">
          {([
            ['payouts', 'Users & ₹5'],
            ['namaz', 'Namaz CMS'],
            ['books', 'Books CMS'],
            ['media', 'Media CMS'],
            ['ads_support', 'Ads & Support'],
            ['rules_backup', 'Rules & Backup'],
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
              <strong style={{ fontSize: '0.92rem' }}>₹5 Reward Claims ({state.claims.length})</strong>
              {state.claims.length === 0 ? (
                <div className="empty-state">No payout claims pending or processed yet.</div>
              ) : (
                state.claims.map((c) => (
                  <div key={c.id} className="card" style={{ background: 'var(--surface-alt)', padding: 12 }}>
                    <div className="row-between">
                      <strong>{c.userName} • ₹{c.amountInr}</strong>
                      <span className={`badge badge-${c.status.toLowerCase()}`}>{c.status}</span>
                    </div>
                    <div className="muted" style={{ fontSize: '0.75rem', marginTop: 4 }}>
                      Mobile: {c.userMobile} • UPI/Pay: <strong>{c.upiOrMobile}</strong> • Deducted: {c.pointsDeducted.toLocaleString()} pts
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
                          <button
                            className="btn btn-primary btn-sm"
                            style={{ flex: 1 }}
                            onClick={() => adminProcessClaim(c.id, 'Paid', txnMap[c.id])}
                          >
                            <CheckCircle2 size={14} /> Mark Paid
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => adminProcessClaim(c.id, 'Rejected', '', 'Rejected by admin')}
                          >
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
              <strong style={{ fontSize: '0.92rem' }}>Registered Users ({state.users.length})</strong>
              {state.users.map((u) => (
                <div key={u.id} className="row-between" style={{ borderBottom: '1px solid var(--border)', paddingBottom: 6 }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{u.name} {u.isDemo ? '(Demo)' : ''}</div>
                    <div className="muted" style={{ fontSize: '0.73rem' }}>{u.loginId} • {u.mobile} • {u.gender}, {u.age}</div>
                  </div>
                  <span className="badge badge-gold">{u.points.toLocaleString()} pts</span>
                </div>
              ))}
            </div>

            {state.deletionRequests.length > 0 && (
              <div className="card stack">
                <strong style={{ fontSize: '0.92rem', color: 'var(--danger)' }}>Account Deletion Requests ({state.deletionRequests.length})</strong>
                {state.deletionRequests.map((d) => (
                  <div key={d.id} className="muted" style={{ fontSize: '0.78rem', borderBottom: '1px solid var(--border)', paddingBottom: 6 }}>
                    <strong>{d.userName}</strong> ({d.contact}) — {d.reason}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* NAMAZ CMS */}
        {tab === 'namaz' && (
          <div className="stack">
            <form className="card stack" onSubmit={handleSavePrayer}>
              <strong style={{ fontSize: '0.92rem' }}>{pId ? 'Edit Namaz Detail' : 'Add New Prayer Entry'}</strong>
              <div className="grid-2">
                <input className="input" placeholder="Prayer Name" value={pName} onChange={(e) => setPName(e.target.value)} required />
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
                <input className="input" placeholder="Rakats" value={pRakats} onChange={(e) => setPRakats(e.target.value)} />
                <input className="input" placeholder="Time window" value={pTime} onChange={(e) => setPTime(e.target.value)} />
              </div>
              <textarea className="textarea" placeholder="Fayde (English)" value={pFaydeEn} onChange={(e) => setPFaydeEn(e.target.value)} required />
              <textarea className="textarea" placeholder="Fayde (Hindi)" value={pFaydeHi} onChange={(e) => setPFaydeHi(e.target.value)} />
              <textarea className="textarea urdu-text" placeholder="فائدے (Urdu)" value={pFaydeUr} onChange={(e) => setPFaydeUr(e.target.value)} />
              <textarea className="textarea" placeholder="Nuksan / Tanbeeh (English)" value={pNuksanEn} onChange={(e) => setPNuksanEn(e.target.value)} required />
              <textarea className="textarea" placeholder="Nuksan / Tanbeeh (Hindi)" value={pNuksanHi} onChange={(e) => setPNuksanHi(e.target.value)} />
              <textarea className="textarea urdu-text" placeholder="نقصان / تنبیہ (Urdu)" value={pNuksanUr} onChange={(e) => setPNuksanUr(e.target.value)} />
              <input className="input" placeholder="Quranic Verse Reference (e.g. Surah Al-Isra 17:78)" value={pRef} onChange={(e) => setPRef(e.target.value)} required />
              <textarea className="textarea arabic-text" placeholder="Arabic Verse" value={pArabic} onChange={(e) => setPArabic(e.target.value)} />
              <textarea className="textarea urdu-text" placeholder="Urdu Verse Translation" value={pVerseUr} onChange={(e) => setPVerseUr(e.target.value)} />
              <textarea className="textarea" placeholder="English Verse Translation" value={pVerseEn} onChange={(e) => setPVerseEn(e.target.value)} />
              <textarea className="textarea" placeholder="Hindi Verse Translation" value={pVerseHi} onChange={(e) => setPVerseHi(e.target.value)} />
              <button type="submit" className="btn btn-primary btn-block"><Plus size={16} /> Save Prayer Detail</button>
            </form>

            <div className="card stack">
              <strong>Existing Prayers ({state.prayers.length})</strong>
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

        {/* BOOKS CMS */}
        {tab === 'books' && (
          <div className="stack">
            <form className="card stack" onSubmit={handleSaveBook}>
              <strong style={{ fontSize: '0.92rem' }}>Add Book (PDF / JPEG / Both)</strong>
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
              <input className="input" placeholder="PDF File URL (HTTPS cloud link)" value={bPdfUrl} onChange={(e) => setBPdfUrl(e.target.value)} />
              <textarea className="textarea" placeholder="JPEG Page URLs (one HTTPS URL per line)" value={bJpegUrls} onChange={(e) => setBJpegUrls(e.target.value)} />
              <button type="submit" className="btn btn-primary btn-block"><Plus size={16} /> Publish Book to Shelf</button>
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

        {/* MEDIA CMS */}
        {tab === 'media' && (
          <div className="stack">
            <form className="card stack" onSubmit={handleSaveMedia}>
              <strong style={{ fontSize: '0.92rem' }}>Publish Audio / Video / Bayan / Tafseer</strong>
              <input className="input" placeholder="Title" value={mTitle} onChange={(e) => setMTitle(e.target.value)} required />
              <input className="input" placeholder="Speaker / Channel" value={mSpeaker} onChange={(e) => setMSpeaker(e.target.value)} />
              <div className="grid-2">
                <select className="select" value={mTab} onChange={(e) => setMTab(e.target.value as MediaTab)}>
                  <option value="quran_videos">Quran Videos</option>
                  <option value="bayanaat">Bayanaat (A/V)</option>
                  <option value="tafseer">Quran Tafseer</option>
                </select>
                <select className="select" value={mKind} onChange={(e) => setMKind(e.target.value as MediaKind)}>
                  <option value="audio">Audio</option>
                  <option value="video">Video</option>
                </select>
              </div>
              <input className="input" placeholder="Duration label (e.g. 6:30)" value={mDuration} onChange={(e) => setMDuration(e.target.value)} />
              <input className="input" placeholder="Direct Audio/Video HTTPS Stream URL (.mp3 / .mp4)" value={mStreamUrl} onChange={(e) => setMStreamUrl(e.target.value)} />
              <textarea className="textarea" placeholder="Description" value={mDesc} onChange={(e) => setMDesc(e.target.value)} />
              <button type="submit" className="btn btn-primary btn-block"><Plus size={16} /> Publish Media Item</button>
            </form>

            <div className="card stack">
              <strong>Published Streams ({state.media.length})</strong>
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

        {/* ADS & SUPPORT */}
        {tab === 'ads_support' && (
          <div className="stack">
            <div className="card stack">
              <strong style={{ fontSize: '0.92rem' }}>Dynamic AdMob Banner Unit IDs</strong>
              <label className="row" style={{ fontSize: '0.84rem' }}>
                <input
                  type="checkbox"
                  checked={adsDraft.bannerEnabled}
                  onChange={(e) => setAdsDraft({ ...adsDraft, bannerEnabled: e.target.checked })}
                />
                Enable Fixed Bottom Banner Ad Strip
              </label>
              <input className="input" placeholder="AdMob Publisher ID (pub-xxxxxxxxxxxxxxxx)" value={adsDraft.publisherId} onChange={(e) => setAdsDraft({ ...adsDraft, publisherId: e.target.value })} />
              <input className="input" placeholder="Home Banner Ad Unit ID" value={adsDraft.bannerUnitIdHome} onChange={(e) => setAdsDraft({ ...adsDraft, bannerUnitIdHome: e.target.value })} />
              <input className="input" placeholder="Namaz Tracker Banner Unit ID" value={adsDraft.bannerUnitIdNamaz} onChange={(e) => setAdsDraft({ ...adsDraft, bannerUnitIdNamaz: e.target.value })} />
              <input className="input" placeholder="Books Library Banner Unit ID" value={adsDraft.bannerUnitIdLibrary} onChange={(e) => setAdsDraft({ ...adsDraft, bannerUnitIdLibrary: e.target.value })} />
              <input className="input" placeholder="Media Center Banner Unit ID" value={adsDraft.bannerUnitIdMedia} onChange={(e) => setAdsDraft({ ...adsDraft, bannerUnitIdMedia: e.target.value })} />
              <input className="input" placeholder="Wallet Banner Unit ID" value={adsDraft.bannerUnitIdWallet} onChange={(e) => setAdsDraft({ ...adsDraft, bannerUnitIdWallet: e.target.value })} />
              <button className="btn btn-primary btn-sm" onClick={() => adminUpdateSettings({ ads: adsDraft })}>
                Save Ad Unit Configuration
              </button>
            </div>

            <div className="card stack">
              <strong style={{ fontSize: '0.92rem' }}>Optional Voluntary Support Config</strong>
              <div className="muted" style={{ fontSize: '0.76rem' }}>
                Mandatory disclosure text stays locked to blueprint wording. Configure optional link/QR dynamically below.
              </div>
              <input className="input" placeholder="Button Label (e.g. Support Voluntarily)" value={supportDraft.linkLabel} onChange={(e) => setSupportDraft({ ...supportDraft, linkLabel: e.target.value })} />
              <input className="input" placeholder="Support Link URL (HTTPS)" value={supportDraft.supportUrl} onChange={(e) => setSupportDraft({ ...supportDraft, supportUrl: e.target.value })} />
              <input className="input" placeholder="QR Image URL (HTTPS)" value={supportDraft.qrImageUrl} onChange={(e) => setSupportDraft({ ...supportDraft, qrImageUrl: e.target.value })} />
              <textarea className="textarea" placeholder="Contact note" value={supportDraft.contactNote} onChange={(e) => setSupportDraft({ ...supportDraft, contactNote: e.target.value })} />
              <button className="btn btn-primary btn-sm" onClick={() => adminUpdateSettings({ support: supportDraft })}>
                Save Support Configuration
              </button>
            </div>
          </div>
        )}

        {/* RULES & BACKUP */}
        {tab === 'rules_backup' && (
          <div className="stack">
            <div className="card stack">
              <strong style={{ fontSize: '0.92rem' }}>20,000-Point Rules &amp; Anti-Abuse Caps</strong>
              <div className="grid-2">
                <div className="field"><label>Farz/Wajib Pts</label><input className="input" type="number" value={rulesDraft.namazFarzWajib} onChange={(e) => setRulesDraft({ ...rulesDraft, namazFarzWajib: Number(e.target.value) })} /></div>
                <div className="field"><label>Khas/Waqt Pts</label><input className="input" type="number" value={rulesDraft.namazKhasWaqt} onChange={(e) => setRulesDraft({ ...rulesDraft, namazKhasWaqt: Number(e.target.value) })} /></div>
                <div className="field"><label>Nafil Pts</label><input className="input" type="number" value={rulesDraft.namazNafil} onChange={(e) => setRulesDraft({ ...rulesDraft, namazNafil: Number(e.target.value) })} /></div>
                <div className="field"><label>Reading Pts</label><input className="input" type="number" value={rulesDraft.readingPerRukuOrHadees} onChange={(e) => setRulesDraft({ ...rulesDraft, readingPerRukuOrHadees: Number(e.target.value) })} /></div>
                <div className="field"><label>Audio Listen Pts</label><input className="input" type="number" value={rulesDraft.audioBayanListen} onChange={(e) => setRulesDraft({ ...rulesDraft, audioBayanListen: Number(e.target.value) })} /></div>
                <div className="field"><label>Video Watch Pts</label><input className="input" type="number" value={rulesDraft.videoWatch} onChange={(e) => setRulesDraft({ ...rulesDraft, videoWatch: Number(e.target.value) })} /></div>
                <div className="field"><label>Read Min (sec)</label><input className="input" type="number" value={rulesDraft.readingMinSeconds} onChange={(e) => setRulesDraft({ ...rulesDraft, readingMinSeconds: Number(e.target.value) })} /></div>
                <div className="field"><label>Media Min (sec)</label><input className="input" type="number" value={rulesDraft.mediaMinSeconds} onChange={(e) => setRulesDraft({ ...rulesDraft, mediaMinSeconds: Number(e.target.value) })} /></div>
                <div className="field"><label>Daily Total Cap</label><input className="input" type="number" value={rulesDraft.dailyTotalPointsCap} onChange={(e) => setRulesDraft({ ...rulesDraft, dailyTotalPointsCap: Number(e.target.value) })} /></div>
                <div className="field"><label>Payout Threshold</label><input className="input" type="number" value={rulesDraft.payoutThreshold} onChange={(e) => setRulesDraft({ ...rulesDraft, payoutThreshold: Number(e.target.value) })} /></div>
              </div>
              <button className="btn btn-primary btn-sm" onClick={() => adminUpdateSettings({ pointRules: rulesDraft })}>
                Update Point Rules
              </button>
            </div>

            <div className="card stack">
              <strong style={{ fontSize: '0.92rem' }}><ShieldCheck size={15} style={{ verticalAlign: 'middle' }} /> Change Admin Password</strong>
              <input className="input" type="password" placeholder="New Admin Password (min 6 chars)" value={newAdminPass} onChange={(e) => setNewAdminPass(e.target.value)} />
              <button
                className="btn btn-emerald btn-sm"
                onClick={() => {
                  if (newAdminPass.length < 6) { showToast('Password must be 6+ chars.'); return; }
                  adminUpdateSettings({ adminPassword: newAdminPass });
                  setNewAdminPass('');
                }}
              >
                Update Password
              </button>
            </div>

            <div className="card stack">
              <strong style={{ fontSize: '0.92rem' }}>CMS Backup Export / Restore</strong>
              <button className="btn btn-outline btn-sm" onClick={handleExport}><Download size={15} /> Download JSON Backup</button>
              <textarea className="textarea" placeholder="Paste JSON backup here to restore..." value={backupText} onChange={(e) => setBackupText(e.target.value)} />
              <button className="btn btn-primary btn-sm" onClick={() => adminImportBackup(backupText)}><Upload size={15} /> Restore Backup</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
