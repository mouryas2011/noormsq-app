import React, { useEffect, useMemo, useState } from 'react';
import { Edit3, LogOut, Trash2, CheckCircle2, BookOpen, Award, HardDrive, Upload, HelpCircle, ExternalLink } from 'lucide-react';
import { ScreenHeader } from '../components/ScreenHeader';
import { BottomBannerAd } from '../components/BottomBannerAd';
import { AvatarBadge } from '../components/AvatarBadge';
import { useApp } from '../context/AppContext';
import { AVATAR_OPTIONS, APP_INFO, formatDateReadable } from '../constants/theme';
import { clearTemporaryCache, formatBytes, getCacheStats, saveUploadedFile } from '../services/mediaCache';
import { Gender } from '../types';

type HistoryTab = 'namaz' | 'media_read' | 'quizzes' | 'progress';

interface ProfileHistoryProps {
  onBack: () => void;
  onLoggedOut: () => void;
}

export const ProfileHistory: React.FC<ProfileHistoryProps> = ({ onBack, onLoggedOut }) => {
  const { state, currentUser, toggleTheme, updateProfile, logout, requestAccountDeletion, openExternalLink, showToast } = useApp();
  const [tab, setTab] = useState<HistoryTab>('namaz');
  const [editing, setEditing] = useState(false);
  const [showDeleteBox, setShowDeleteBox] = useState(false);
  const [deleteReason, setDeleteReason] = useState('');
  const [pageLimit, setPageLimit] = useState(15);

  const [cacheStats, setCacheStats] = useState({ totalBytes: 0, tempBytes: 0, count: 0, tempCount: 0 });
  const [clearingCache, setClearingCache] = useState(false);

  const [editName, setEditName] = useState(currentUser?.name || '');
  const [editAge, setEditAge] = useState(String(currentUser?.age || 20));
  const [editGender, setEditGender] = useState<Gender>(currentUser?.gender || 'Male');
  const [editAvatar, setEditAvatar] = useState(currentUser?.avatarId || 'emerald');
  const [editPhotoKey, setEditPhotoKey] = useState<string | undefined>(currentUser?.photoAssetKey);

  const refreshCache = () => {
    getCacheStats().then(setCacheStats).catch(() => {});
  };
  useEffect(() => {
    refreshCache();
  }, []);

  const userLogs = useMemo(() => {
    const seen = new Set<string>();
    return state.activityLogs.filter((l) => {
      if (l.userId !== currentUser?.id) return false;
      const key = l.dedupeKey || l.id;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [state.activityLogs, currentUser?.id]);

  const userQuizzes = useMemo(
    () => state.quizAttempts.filter((q) => q.userId === currentUser?.id),
    [state.quizAttempts, currentUser?.id]
  );

  const filteredLogs = useMemo(() => {
    if (tab === 'namaz') return userLogs.filter((l) => l.type === 'namaz');
    if (tab === 'media_read') return userLogs.filter((l) => l.type === 'reading' || l.type === 'media');
    if (tab === 'progress') return userLogs.filter((l) => l.pointsDelta > 0);
    return [];
  }, [tab, userLogs]);

  const openEditor = () => {
    setEditName(currentUser?.name || '');
    setEditAge(String(currentUser?.age || 20));
    setEditGender(currentUser?.gender || 'Male');
    setEditAvatar(currentUser?.avatarId || 'emerald');
    setEditPhotoKey(currentUser?.photoAssetKey);
    setEditing(true);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const saved = await saveUploadedFile(file, 'profile', false, state.settings.maxCacheMb);
      setEditPhotoKey(saved.key);
      showToast('Profile photo updated!');
      refreshCache();
    } catch {
      showToast('Could not save photo.');
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const res = updateProfile({
      name: editName,
      age: Number(editAge) || 20,
      gender: editGender,
      avatarId: editAvatar,
      photoAssetKey: editPhotoKey,
    });
    if (res.ok) setEditing(false);
  };

  const handleClearCache = async () => {
    setClearingCache(true);
    const { freedBytes } = await clearTemporaryCache();
    setClearingCache(false);
    refreshCache();
    showToast(`Cache cleared! Freed ${formatBytes(freedBytes)}.`);
  };

  const handleDeleteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = requestAccountDeletion(deleteReason);
    if (res.ok) {
      setDeleteReason('');
      setShowDeleteBox(false);
    }
  };

  if (!currentUser) return null;

  return (
    <div className="app-shell">
      <ScreenHeader
        title="Profile, History & Cache"
        subtitle="Non-monetary learning profile & storage"
        theme={state.theme}
        onBack={onBack}
        onToggleTheme={toggleTheme}
      />

      <div className="screen-body">
        <div className="card stack">
          <div className="row" style={{ gap: 12 }}>
            <AvatarBadge avatarId={currentUser.avatarId} photoAssetKey={currentUser.photoAssetKey} size={64} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <h2 style={{ margin: 0, fontSize: '1.12rem' }}>{currentUser.name}</h2>
              <div className="muted">
                Age: <strong>{currentUser.age}</strong> • Gender: <strong>{currentUser.gender}</strong>
              </div>
              <div className="muted" style={{ fontSize: '0.75rem' }}>{currentUser.loginId}</div>
            </div>
          </div>
          <div className="row" style={{ gap: 8 }}>
            <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={openEditor}>
              <Edit3 size={15} /> Edit Profile
            </button>
            <button className="btn btn-outline btn-sm" onClick={() => { logout(); onLoggedOut(); }}>
              <LogOut size={15} /> Sign Out
            </button>
          </div>
        </div>

        <div className="grid-2">
          <div className="card" style={{ padding: 12 }}>
            <div className="muted" style={{ fontSize: '0.74rem' }}>Progress Score (No Cash)</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#C89B3C' }}>
              {currentUser.points.toLocaleString()}
            </div>
          </div>
          <div className="card" style={{ padding: 12 }}>
            <div className="muted" style={{ fontSize: '0.74rem' }}>Quizzes Completed</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{userQuizzes.length}</div>
          </div>
        </div>

        <div className="card row-between" style={{ flexWrap: 'wrap', gap: 10 }}>
          <div style={{ minWidth: 0 }}>
            <div className="row" style={{ gap: 6 }}>
              <HardDrive size={17} color="#2B664C" />
              <strong style={{ fontSize: '0.88rem' }}>Clear Cache / कैश साफ करें</strong>
            </div>
            <div className="muted" style={{ fontSize: '0.74rem', marginTop: 2 }}>
              Temp: {formatBytes(cacheStats.tempBytes)} (Auto limit: {state.settings.maxCacheMb} MB) • Assets: {formatBytes(cacheStats.totalBytes)}
            </div>
          </div>
          <button className="btn btn-outline btn-sm" onClick={handleClearCache} disabled={clearingCache}>
            {clearingCache ? 'Clearing…' : 'Clear Cache'}
          </button>
        </div>

        <div className="tabs">
          <button className={`tab-btn ${tab === 'namaz' ? 'active' : ''}`} onClick={() => { setTab('namaz'); setPageLimit(15); }}>
            <CheckCircle2 size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} /> Tracker
          </button>
          <button className={`tab-btn ${tab === 'media_read' ? 'active' : ''}`} onClick={() => { setTab('media_read'); setPageLimit(15); }}>
            <BookOpen size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} /> Read/Media
          </button>
          <button className={`tab-btn ${tab === 'quizzes' ? 'active' : ''}`} onClick={() => setTab('quizzes')}>
            <HelpCircle size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} /> Quizzes
          </button>
          <button className={`tab-btn ${tab === 'progress' ? 'active' : ''}`} onClick={() => { setTab('progress'); setPageLimit(15); }}>
            <Award size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} /> Progress
          </button>
        </div>

        {tab === 'quizzes' ? (
          <div className="card stack">
            {userQuizzes.length === 0 ? (
              <div className="empty-state">No 50-question quiz attempts recorded yet.</div>
            ) : (
              userQuizzes.map((q) => (
                <div key={q.id} className="row-between" style={{ paddingBottom: 8, borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{q.category} — {q.setTitle}</div>
                    <div className="muted" style={{ fontSize: '0.73rem' }}>{new Date(q.completedAt).toLocaleString('en-IN')}</div>
                  </div>
                  <span className="badge badge-gold">{q.score}/{q.total}</span>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="card stack">
            {filteredLogs.length === 0 ? (
              <div className="empty-state">No entries recorded yet.</div>
            ) : (
              <>
                {filteredLogs.slice(0, pageLimit).map((log) => (
                  <div key={log.id} className="row-between" style={{ paddingBottom: 8, borderBottom: '1px solid var(--border)' }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{log.title}</div>
                      <div className="muted" style={{ fontSize: '0.73rem' }}>{log.detail} • {formatDateReadable(log.dateKey)}</div>
                    </div>
                    {log.pointsDelta > 0 && (
                      <span className="badge badge-paid">+{log.pointsDelta}</span>
                    )}
                  </div>
                ))}
                {filteredLogs.length > pageLimit && (
                  <button className="btn btn-outline btn-sm" onClick={() => setPageLimit((p) => p + 15)}>
                    Load More ({filteredLogs.length - pageLimit} remaining)
                  </button>
                )}
              </>
            )}
          </div>
        )}

        {/* Data Safety, Deletion & Privacy Links */}
        <div className="card stack">
          <div className="row-between" style={{ flexWrap: 'wrap', gap: 6 }}>
            <strong style={{ fontSize: '0.88rem' }}>Account &amp; Data Deletion</strong>
            <button className="btn btn-outline btn-sm" onClick={() => setShowDeleteBox((v) => !v)}>
              <Trash2 size={14} /> Request Deletion
            </button>
          </div>
          <p className="muted" style={{ margin: 0, fontSize: '0.76rem' }}>
            Owner Contact: <strong>{APP_INFO.ownerEmail}</strong> • +91 {APP_INFO.ownerMobile}
          </p>
          <div className="grid-2">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => openExternalLink({ url: APP_INFO.privacyPolicyUrl, label: 'Privacy Policy', kind: 'policy' })}>
              <ExternalLink size={13} /> Privacy Policy
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => openExternalLink({ url: APP_INFO.accountDeletionUrl, label: 'Data Deletion', kind: 'deletion' })}>
              <ExternalLink size={13} /> Deletion Web Page
            </button>
          </div>
          {showDeleteBox && (
            <form className="stack" onSubmit={handleDeleteSubmit}>
              <textarea className="textarea" placeholder="Optional reason..." value={deleteReason} onChange={(e) => setDeleteReason(e.target.value)} />
              <button type="submit" className="btn btn-danger btn-sm">Submit Deletion Request</button>
            </form>
          )}
        </div>
      </div>

      {editing && (
        <div className="modal-backdrop" onClick={() => setEditing(false)}>
          <form className="modal-sheet" onClick={(e) => e.stopPropagation()} onSubmit={handleSaveProfile}>
            <div className="row-between">
              <h3 style={{ margin: 0 }}>Edit Profile</h3>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditing(false)}>Close</button>
            </div>
            <div className="field">
              <label>Profile Photo (shown on Quiz Appreciation Card)</label>
              <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer', width: 'fit-content' }}>
                <Upload size={14} /> Choose Photo
                <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: 'none' }} />
              </label>
              {editPhotoKey && (
                <button type="button" className="btn btn-outline btn-sm" style={{ width: 'fit-content' }} onClick={() => setEditPhotoKey(undefined)}>
                  Remove Photo
                </button>
              )}
            </div>
            <div className="field">
              <label>Or Choose Emblem</label>
              <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
                {AVATAR_OPTIONS.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => { setEditAvatar(a.id); setEditPhotoKey(undefined); }}
                    style={{
                      padding: 3,
                      borderRadius: '50%',
                      border: editAvatar === a.id && !editPhotoKey ? '2px solid #C89B3C' : '2px solid transparent',
                      background: 'transparent',
                      cursor: 'pointer',
                    }}
                  >
                    <AvatarBadge avatarId={a.id} size={40} />
                  </button>
                ))}
              </div>
            </div>
            <div className="field">
              <label>Full Name</label>
              <input className="input" value={editName} onChange={(e) => setEditName(e.target.value)} required />
            </div>
            <div className="grid-2">
              <div className="field">
                <label>Age</label>
                <input className="input" type="number" min={10} max={120} value={editAge} onChange={(e) => setEditAge(e.target.value)} required />
              </div>
              <div className="field">
                <label>Gender</label>
                <select className="select" value={editGender} onChange={(e) => setEditGender(e.target.value as Gender)}>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-block">Save Profile</button>
          </form>
        </div>
      )}

      <BottomBannerAd ads={state.settings.ads} unitKey="bannerUnitIdProfile" />
    </div>
  );
};
