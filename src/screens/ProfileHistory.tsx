import React, { useMemo, useState } from 'react';
import { Edit3, LogOut, Trash2, CheckCircle2, BookOpen, Award, Clock } from 'lucide-react';
import { ScreenHeader } from '../components/ScreenHeader';
import { BottomBannerAd } from '../components/BottomBannerAd';
import { AvatarBadge } from '../components/AvatarBadge';
import { useApp } from '../context/AppContext';
import { AVATAR_OPTIONS, APP_INFO, formatDateReadable } from '../constants/theme';
import { Gender } from '../types';

type HistoryTab = 'namaz' | 'media_read' | 'points' | 'claims';

interface ProfileHistoryProps {
  onBack: () => void;
  onLoggedOut: () => void;
}

export const ProfileHistory: React.FC<ProfileHistoryProps> = ({ onBack, onLoggedOut }) => {
  const { state, currentUser, toggleTheme, updateProfile, logout, requestAccountDeletion } = useApp();
  const [tab, setTab] = useState<HistoryTab>('namaz');
  const [editing, setEditing] = useState(false);
  const [showDeleteBox, setShowDeleteBox] = useState(false);
  const [deleteReason, setDeleteReason] = useState('');
  const [pageLimit, setPageLimit] = useState(15);

  const [editName, setEditName] = useState(currentUser?.name || '');
  const [editAge, setEditAge] = useState(String(currentUser?.age || 24));
  const [editGender, setEditGender] = useState<Gender>(currentUser?.gender || 'Male');
  const [editAvatar, setEditAvatar] = useState(currentUser?.avatarId || 'crescent');

  const userLogs = useMemo(
    () => state.activityLogs.filter((l) => l.userId === currentUser?.id),
    [state.activityLogs, currentUser?.id]
  );

  const userClaims = useMemo(
    () => state.claims.filter((c) => c.userId === currentUser?.id),
    [state.claims, currentUser?.id]
  );

  const filteredLogs = useMemo(() => {
    if (tab === 'namaz') return userLogs.filter((l) => l.type === 'namaz');
    if (tab === 'media_read') return userLogs.filter((l) => l.type === 'reading' || l.type === 'media');
    if (tab === 'points') return userLogs.filter((l) => l.pointsDelta !== 0);
    return [];
  }, [tab, userLogs]);

  const openEditor = () => {
    setEditName(currentUser?.name || '');
    setEditAge(String(currentUser?.age || 24));
    setEditGender(currentUser?.gender || 'Male');
    setEditAvatar(currentUser?.avatarId || 'crescent');
    setEditing(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const res = updateProfile({
      name: editName,
      age: Number(editAge) || 24,
      gender: editGender,
      avatarId: editAvatar,
    });
    if (res.ok) setEditing(false);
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
        title="My Profile & History"
        subtitle="Account details & complete activity log"
        theme={state.theme}
        onBack={onBack}
        onToggleTheme={toggleTheme}
      />

      <div className="screen-body">
        {/* Editable Profile Card */}
        <div className="card stack">
          <div className="row" style={{ gap: 12 }}>
            <AvatarBadge avatarId={currentUser.avatarId} size={64} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <h2 style={{ margin: 0, fontSize: '1.12rem' }}>{currentUser.name}</h2>
              <div className="muted">
                Age: <strong>{currentUser.age}</strong> • Gender: <strong>{currentUser.gender}</strong>
              </div>
              <div className="muted" style={{ fontSize: '0.76rem' }}>
                {currentUser.loginId} • {currentUser.mobile}
              </div>
            </div>
          </div>
          <div className="row" style={{ gap: 8 }}>
            <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={openEditor}>
              <Edit3 size={15} /> Edit Profile
            </button>
            <button
              className="btn btn-outline btn-sm"
              onClick={() => {
                logout();
                onLoggedOut();
              }}
            >
              <LogOut size={15} /> Sign Out
            </button>
          </div>
        </div>

        {/* Summary Strip */}
        <div className="grid-2">
          <div className="card" style={{ padding: 12 }}>
            <div className="muted" style={{ fontSize: '0.74rem' }}>Current Points Balance</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#C89B3C' }}>
              {currentUser.points.toLocaleString()}
            </div>
          </div>
          <div className="card" style={{ padding: 12 }}>
            <div className="muted" style={{ fontSize: '0.74rem' }}>Lifetime Points Earned</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>
              {currentUser.totalPointsEarned.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Tabbed Activity History */}
        <div className="tabs">
          <button className={`tab-btn ${tab === 'namaz' ? 'active' : ''}`} onClick={() => { setTab('namaz'); setPageLimit(15); }}>
            <CheckCircle2 size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} /> Namaz
          </button>
          <button className={`tab-btn ${tab === 'media_read' ? 'active' : ''}`} onClick={() => { setTab('media_read'); setPageLimit(15); }}>
            <BookOpen size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} /> Reading/Media
          </button>
          <button className={`tab-btn ${tab === 'points' ? 'active' : ''}`} onClick={() => { setTab('points'); setPageLimit(15); }}>
            <Award size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} /> Points
          </button>
          <button className={`tab-btn ${tab === 'claims' ? 'active' : ''}`} onClick={() => setTab('claims')}>
            <Clock size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} /> ₹5 Claims
          </button>
        </div>

        {tab !== 'claims' ? (
          <div className="card stack">
            {filteredLogs.length === 0 ? (
              <div className="empty-state">No entries recorded in this category yet.</div>
            ) : (
              <>
                {filteredLogs.slice(0, pageLimit).map((log) => (
                  <div key={log.id} className="row-between" style={{ paddingBottom: 8, borderBottom: '1px solid var(--border)' }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{log.title}</div>
                      <div className="muted" style={{ fontSize: '0.73rem' }}>
                        {log.detail} • {formatDateReadable(log.dateKey)}
                      </div>
                    </div>
                    {log.pointsDelta !== 0 && (
                      <span
                        className="badge"
                        style={{
                          background: log.pointsDelta > 0 ? 'var(--success-soft)' : 'var(--danger-soft)',
                          color: log.pointsDelta > 0 ? 'var(--success)' : 'var(--danger)',
                        }}
                      >
                        {log.pointsDelta > 0 ? `+${log.pointsDelta}` : log.pointsDelta} pts
                      </span>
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
        ) : (
          <div className="card stack">
            {userClaims.length === 0 ? (
              <div className="empty-state">No ₹5 reward claims submitted yet. Reach 20,000 points in the Wallet to redeem.</div>
            ) : (
              userClaims.map((c) => (
                <div key={c.id} className="stack" style={{ gap: 4, paddingBottom: 10, borderBottom: '1px solid var(--border)' }}>
                  <div className="row-between">
                    <strong>₹{c.amountInr} Reward Claim</strong>
                    <span className={`badge badge-${c.status.toLowerCase()}`}>{c.status}</span>
                  </div>
                  <div className="muted" style={{ fontSize: '0.76rem' }}>
                    UPI / Mobile: <strong>{c.upiOrMobile}</strong> • Deducted: {c.pointsDeducted.toLocaleString()} pts
                  </div>
                  <div className="muted" style={{ fontSize: '0.72rem' }}>
                    Requested: {new Date(c.requestedAt).toLocaleString('en-IN')}
                  </div>
                  {c.transactionRef && (
                    <div style={{ fontSize: '0.78rem', color: 'var(--success)', fontWeight: 600 }}>
                      UPI Transaction Ref: {c.transactionRef}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Account Deletion Policy Block (Google Play Mandatory) */}
        <div className="card stack">
          <div className="row-between">
            <strong style={{ fontSize: '0.88rem' }}>Account &amp; Data Deletion</strong>
            <button className="btn btn-outline btn-sm" onClick={() => setShowDeleteBox((v) => !v)}>
              <Trash2 size={14} /> Request Deletion
            </button>
          </div>
          <p className="muted" style={{ margin: 0, fontSize: '0.76rem' }}>
            You can request complete removal of your Noormsq account and personal data here or by emailing{' '}
            <strong>{APP_INFO.ownerEmail}</strong>.
          </p>
          {showDeleteBox && (
            <form className="stack" onSubmit={handleDeleteSubmit}>
              <textarea
                className="textarea"
                placeholder="Optional reason for account deletion request..."
                value={deleteReason}
                onChange={(e) => setDeleteReason(e.target.value)}
              />
              <button type="submit" className="btn btn-danger btn-sm">
                Submit Deletion Request
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Edit Profile Modal */}
      {editing && (
        <div className="modal-backdrop" onClick={() => setEditing(false)}>
          <form className="modal-sheet" onClick={(e) => e.stopPropagation()} onSubmit={handleSaveProfile}>
            <div className="row-between">
              <h3 style={{ margin: 0 }}>Edit Profile</h3>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditing(false)}>Close</button>
            </div>
            <div className="field">
              <label>Choose Profile Emblem (Zero Camera/Storage Permission Needed)</label>
              <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
                {AVATAR_OPTIONS.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setEditAvatar(a.id)}
                    style={{
                      padding: 3,
                      borderRadius: '50%',
                      border: editAvatar === a.id ? '2px solid #C89B3C' : '2px solid transparent',
                      background: 'transparent',
                      cursor: 'pointer',
                    }}
                  >
                    <AvatarBadge avatarId={a.id} size={42} />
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
            <button type="submit" className="btn btn-primary btn-block">Save Profile Changes</button>
          </form>
        </div>
      )}

      <BottomBannerAd ads={state.settings.ads} unitKey="bannerUnitIdProfile" />
    </div>
  );
};
