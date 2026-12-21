import React, { useEffect, useMemo, useState } from 'react';
import {
  Lock,
  Plus,
  Trash2,
  Edit3,
  Download,
  Upload,
  ShieldCheck,
  ShieldAlert,
  HardDrive,
  Eye,
  EyeOff,
  Copy,
} from 'lucide-react';
import { ScreenHeader } from '../components/ScreenHeader';
import { useApp } from '../context/AppContext';
import {
  BookFormat,
  BookItem,
  BookShelf,
  ContentStatus,
  MediaItem,
  MediaKind,
  MediaTab,
  PrayerCategory,
  PrayerItem,
  QuizCategory,
  QuizQuestion,
  QuizSet,
  SponsoredSlot,
  UsefulLinkItem,
} from '../types';
import { APP_INFO } from '../constants/theme';
import { clearTemporaryCache, formatBytes, getCacheStats, getAssetObjectUrl, saveUploadedFile } from '../services/mediaCache';
import { checkTextForRiskKeywords, runLiveCopyrightCheck } from '../services/copyrightGuard';
import { hashAdminPassword, hashRecoveryCode, verifyTotpCode } from '../services/totp';
import { Admin2FASettings } from '../components/Admin2FASettings';
import { EmailOtpSettings } from '../components/EmailOtpSettings';
import { isEmailOtpConfigured, sendEmailOtp, verifyEmailOtp } from '../services/emailOtp';

type AdminTab =
  | 'moderation'
  | 'slots'
  | 'quizzes'
  | 'links'
  | 'books'
  | 'media'
  | 'namaz'
  | 'ads_disclaimer'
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
    openExternalLink,
    adminAddOrUpdatePrayer,
    adminDeletePrayer,
    adminAddOrUpdateBook,
    adminSetBookStatus,
    adminDeleteBook,
    adminAddOrUpdateMedia,
    adminSetMediaStatus,
    adminDeleteMedia,
    adminAddOrUpdateQuizSet,
    adminSetQuizStatus,
    adminDeleteQuizSet,
    adminUpdateSponsoredSlot,
    adminSetSlotStatus,
    adminAddOrUpdateLink,
    adminDeleteLink,
    adminUpdateSettings,
    adminLogBlockedUpload,
    adminClearAllProgressData,
    adminExportBackup,
    adminImportBackup,
  } = useApp();

  const [unlocked, setUnlocked] = useState(false);
  const [loginStage, setLoginStage] = useState<'password' | 'totp' | 'reset'>('password');
  const [userIdInput, setUserIdInput] = useState('');
  const [passInput, setPassInput] = useState('');
  const [totpInput, setTotpInput] = useState('');
  const [useRecoveryMode, setUseRecoveryMode] = useState(false);
  // Secure Reset Password fields (mandatory Email OTP when configured!)
  const [resetUserId, setResetUserId] = useState('');
  const [resetContact, setResetContact] = useState('');
  const [resetEmailOtpSent, setResetEmailOtpSent] = useState(false);
  const [resetEmailOtpSending, setResetEmailOtpSending] = useState(false);
  const [resetEmailOtpCode, setResetEmailOtpCode] = useState('');
  const [resetEmailOtpInfo, setResetEmailOtpInfo] = useState('');
  const [resetVerifyCode, setResetVerifyCode] = useState('');
  const [resetNewPass, setResetNewPass] = useState('');
  const [resetConfirmPass, setResetConfirmPass] = useState('');
  const [resetSuccessMsg, setResetSuccessMsg] = useState('');
  const [authErr, setAuthErr] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState(0);
  const [lockSecondsLeft, setLockSecondsLeft] = useState(0);
  const [tab, setTab] = useState<AdminTab>('moderation');
  const [cacheStats, setCacheStats] = useState({ totalBytes: 0, tempBytes: 0, count: 0, tempCount: 0 });

  useEffect(() => {
    if (lockoutUntil <= Date.now()) {
      setLockSecondsLeft(0);
      return;
    }
    const tick = () => {
      const left = Math.max(0, Math.ceil((lockoutUntil - Date.now()) / 1000));
      setLockSecondsLeft(left);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [lockoutUntil]);

  const refreshCache = () => getCacheStats().then(setCacheStats).catch(() => {});
  useEffect(() => {
    if (unlocked) refreshCache();
  }, [unlocked, tab]);

  const existingHashes = useMemo(() => {
    const set = new Set<string>();
    state.books.forEach((b) => { if (b.contentHash) set.add(b.contentHash); });
    state.media.forEach((m) => { if (m.contentHash) set.add(m.contentHash); });
    state.sponsoredSlots.forEach((s) => { if (s.contentHash) set.add(s.contentHash); });
    return Array.from(set);
  }, [state.books, state.media, state.sponsoredSlots]);

  // CMS-04: Books & PDF state + live copyright block-alert
  const [bEditId, setBEditId] = useState('');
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
  const [bHash, setBHash] = useState<string | undefined>();
  const [bSourceVerified, setBSourceVerified] = useState(false);
  const [bCopyrightErrors, setBCopyrightErrors] = useState<string[]>([]);
  const [bPreviewUrl, setBPreviewUrl] = useState<string | null>(null);

  // CMS-05: Audio & Video state + live copyright block-alert + auto duration
  const [mEditId, setMEditId] = useState('');
  const [mTitle, setMTitle] = useState('');
  const [mSpeaker, setMSpeaker] = useState('');
  const [mTab, setMTab] = useState<MediaTab>('bayanaat');
  const [mKind, setMKind] = useState<MediaKind>('audio');
  const [mDurationSec, setMDurationSec] = useState<number>(0);
  const [mDurationLabel, setMDurationLabel] = useState('');
  const [mStreamUrl, setMStreamUrl] = useState('');
  const [mAssetKey, setMAssetKey] = useState<string | undefined>();
  const [mAssetLabel, setMAssetLabel] = useState('');
  const [mHash, setMHash] = useState<string | undefined>();
  const [mSourceVerified, setMSourceVerified] = useState(false);
  const [mDesc, setMDesc] = useState('');
  const [mCopyrightErrors, setMCopyrightErrors] = useState<string[]>([]);
  const [mPreviewUrl, setMPreviewUrl] = useState<string | null>(null);

  // CMS-01: 5-Slot Business Ads
  const [editSlotNum, setEditSlotNum] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [slotDraft, setSlotDraft] = useState<SponsoredSlot>(state.sponsoredSlots[0]);
  const [slotErrors, setSlotErrors] = useState<string[]>([]);
  const [slotSavedPreview, setSlotSavedPreview] = useState(false);

  useEffect(() => {
    const found = state.sponsoredSlots.find((s) => s.slotNumber === editSlotNum) || state.sponsoredSlots[0];
    setSlotDraft(found);
    setSlotErrors([]);
    setSlotSavedPreview(false);
  }, [editSlotNum, state.sponsoredSlots]);

  // CMS-02: Quiz CMS (Form Builder + JSON Import + Edit/Preview + 50-Q check!)
  const [qEditId, setQEditId] = useState('');
  const [qTitle, setQTitle] = useState('');
  const [qCat, setQCat] = useState<QuizCategory>('GK');
  const [qDesc, setQDesc] = useState('');
  const [qMode, setQMode] = useState<'form' | 'json'>('form');
  const [qQuestions, setQQuestions] = useState<QuizQuestion[]>([]);
  const [qJson, setQJson] = useState('');
  const [qfText, setQfText] = useState('');
  const [qfA, setQfA] = useState('');
  const [qfB, setQfB] = useState('');
  const [qfC, setQfC] = useState('');
  const [qfD, setQfD] = useState('');
  const [qfCorrect, setQfCorrect] = useState<0 | 1 | 2 | 3>(0);
  const [qfHint, setQfHint] = useState('');
  const [qPreviewSet, setQPreviewSet] = useState<QuizSet | null>(null);

  // CMS-03: All-India Portal Links CRUD
  const [lEditId, setLEditId] = useState('');
  const [lTitle, setLTitle] = useState('');
  const [lCat, setLCat] = useState('All-India Citizen');
  const [lUrl, setLUrl] = useState('');
  const [lBadge, setLBadge] = useState('All-India');
  const [lDesc, setLDesc] = useState('');
  const [lEnabled, setLEnabled] = useState(true);

  // Tracker / Namaz editor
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
  const [pPts, setPPts] = useState('5');

  // Settings drafts
  const [adsDraft, setAdsDraft] = useState(state.settings.ads);
  const [disclaimerDraft, setDisclaimerDraft] = useState(state.settings.disclaimer);
  const [tickerDraft, setTickerDraft] = useState(state.settings.ticker);
  const [supportDraft, setSupportDraft] = useState(state.settings.support);
  const [rulesDraft, setRulesDraft] = useState(state.settings.pointRules);
  const [maxCacheDraft, setMaxCacheDraft] = useState(String(state.settings.maxCacheMb));
  const [newAdminUserId, setNewAdminUserId] = useState('');
  const [newAdminPass, setNewAdminPass] = useState('');
  const [backupText, setBackupText] = useState('');

  // Auto-release preview object URLs
  useEffect(() => () => { if (bPreviewUrl?.startsWith('blob:')) URL.revokeObjectURL(bPreviewUrl); }, [bPreviewUrl]);
  useEffect(() => () => { if (mPreviewUrl?.startsWith('blob:')) URL.revokeObjectURL(mPreviewUrl); }, [mPreviewUrl]);

  const recordFailedAttempt = (message: string) => {
    const next = failedAttempts + 1;
    if (next >= 5) {
      setFailedAttempts(0);
      setLockoutUntil(Date.now() + 60 * 1000);
      setAuthErr('Too many failed attempts. Admin login locked for 60 seconds.');
    } else {
      setFailedAttempts(next);
      setAuthErr(`${message} (${5 - next} attempts left)`);
    }
  };

  const finishUnlock = () => {
    setUnlocked(true);
    setLoginStage('password');
    setAuthErr('');
    setUserIdInput('');
    setPassInput('');
    setTotpInput('');
    setUseRecoveryMode(false);
    setFailedAttempts(0);
    setAdsDraft(state.settings.ads);
    setDisclaimerDraft(state.settings.disclaimer);
    setTickerDraft(state.settings.ticker);
    setSupportDraft(state.settings.support);
    setRulesDraft(state.settings.pointRules);
    setMaxCacheDraft(String(state.settings.maxCacheMb));
  };

  const handleSendAdminResetEmailOtp = async () => {
    setAuthErr('');
    setResetEmailOtpInfo('');
    if (Date.now() < lockoutUntil) {
      setAuthErr(`Locked. Please wait ${lockSecondsLeft}s.`);
      return;
    }
    const idOk = resetUserId.trim().toLowerCase() === (state.settings.adminUserId || '').trim().toLowerCase();
    const emailOk = resetContact.trim().toLowerCase() === APP_INFO.ownerEmail.toLowerCase();
    if (!idOk || !emailOk) {
      recordFailedAttempt('Enter the exact registered Admin User ID & Owner Email to send OTP.');
      return;
    }
    setResetEmailOtpSending(true);
    const res = await sendEmailOtp({
      cfg: state.settings.emailOtp,
      toEmail: APP_INFO.ownerEmail,
      recipientName: APP_INFO.ownerName,
      purpose: 'admin_reset',
    });
    setResetEmailOtpSending(false);
    if (!res.ok) {
      setAuthErr(res.message);
      return;
    }
    setResetEmailOtpSent(true);
    setResetEmailOtpInfo(res.message);
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Date.now() < lockoutUntil) {
      setAuthErr(`Locked. Please wait ${lockSecondsLeft}s.`);
      return;
    }

    if (loginStage === 'reset') {
      const idOk = resetUserId.trim().toLowerCase() === (state.settings.adminUserId || '').trim().toLowerCase();
      const contactClean = resetContact.trim().toLowerCase();
      const mobileDigits = resetContact.replace(/\D/g, '');
      const contactOk =
        contactClean === APP_INFO.ownerEmail.toLowerCase() ||
        mobileDigits === APP_INFO.ownerMobile ||
        mobileDigits === `91${APP_INFO.ownerMobile}`;

      if (!idOk || !contactOk) {
        recordFailedAttempt('Owner verification failed. Check User ID & Email/Mobile.');
        return;
      }

      const emailOtpEnabled = isEmailOtpConfigured(state.settings.emailOtp);
      const totpEnabled = Boolean(state.settings.admin2FA?.enabled && state.settings.admin2FA?.secret);

      // Mandatory Email OTP / 2FA requirement: block unverified direct password reset!
      if (!emailOtpEnabled && !totpEnabled) {
        setAuthErr(
          'Unverified reset is blocked for security. Sign in first and configure Real Email OTP (EmailJS) or Authenticator 2FA inside Security, 2FA & Cache.'
        );
        return;
      }

      if (resetNewPass.length < 8) {
        setAuthErr('New password must be at least 8 characters.');
        return;
      }
      if (resetNewPass !== resetConfirmPass) {
        setAuthErr('Passwords do not match.');
        return;
      }

      // Mandatory Email OTP check when EmailJS is configured
      if (emailOtpEnabled) {
        if (!resetEmailOtpSent) {
          setAuthErr('Tap "Send OTP to Email" and enter the 6-digit code from your email inbox first.');
          return;
        }
        const otpRes = await verifyEmailOtp({
          toEmail: APP_INFO.ownerEmail,
          code: resetEmailOtpCode,
          purpose: 'admin_reset',
        });
        if (!otpRes.ok) {
          recordFailedAttempt(otpRes.message);
          return;
        }
      }

      // Mandatory 2FA check when 2FA is enabled
      if (totpEnabled) {
        const totpOk = await verifyTotpCode(state.settings.admin2FA.secret, resetVerifyCode, 1);
        let recoveryUsedHash: string | null = null;
        if (!totpOk) {
          const codeHash = await hashRecoveryCode(resetVerifyCode);
          if (state.settings.admin2FA.recoveryCodeHashes.includes(codeHash)) {
            recoveryUsedHash = codeHash;
          } else {
            recordFailedAttempt('Invalid 6-digit Authenticator code or recovery code.');
            return;
          }
        }
        if (recoveryUsedHash) {
          adminUpdateSettings({
            admin2FA: {
              ...state.settings.admin2FA,
              recoveryCodeHashes: state.settings.admin2FA.recoveryCodeHashes.filter((h) => h !== recoveryUsedHash),
            },
          });
        }
      }

      const newHash = await hashAdminPassword(resetNewPass);
      adminUpdateSettings({ adminPasswordHash: newHash });
      setFailedAttempts(0);
      setAuthErr('');
      setResetUserId('');
      setResetContact('');
      setResetEmailOtpSent(false);
      setResetEmailOtpCode('');
      setResetEmailOtpInfo('');
      setResetVerifyCode('');
      setResetNewPass('');
      setResetConfirmPass('');
      setResetSuccessMsg('Verified! Admin password reset successfully. Sign in with your new password.');
      setLoginStage('password');
      showToast('Admin password updated securely (SHA-256 hashed).');
      return;
    }

    if (loginStage === 'password') {
      const idMatch = userIdInput.trim().toLowerCase() === (state.settings.adminUserId || '').trim().toLowerCase();
      const inputHash = await hashAdminPassword(passInput);
      const passMatch = inputHash === state.settings.adminPasswordHash;
      if (!idMatch || !passMatch) {
        recordFailedAttempt('Incorrect Admin User ID or Password.');
        return;
      }
      setAuthErr('');
      if (state.settings.admin2FA?.enabled && state.settings.admin2FA?.secret) {
        setLoginStage('totp');
        setTotpInput('');
        setUseRecoveryMode(false);
        return;
      }
      finishUnlock();
      return;
    }

    // Step 2: Verify 6-digit TOTP OR one-time recovery code
    if (useRecoveryMode) {
      const codeHash = await hashRecoveryCode(totpInput);
      const hashes = state.settings.admin2FA.recoveryCodeHashes || [];
      if (!hashes.includes(codeHash)) {
        recordFailedAttempt('Invalid recovery code.');
        return;
      }
      // Consume one-time recovery code immediately so it cannot be reused
      adminUpdateSettings({
        admin2FA: {
          ...state.settings.admin2FA,
          recoveryCodeHashes: hashes.filter((h) => h !== codeHash),
        },
      });
      showToast('One-time recovery code accepted & consumed.');
      finishUnlock();
      return;
    }

    const ok = await verifyTotpCode(state.settings.admin2FA.secret, totpInput, 1);
    if (!ok) {
      recordFailedAttempt('Invalid 6-digit Authenticator code.');
      return;
    }
    finishUnlock();
  };

  if (!unlocked) {
    const isLockedOut = lockSecondsLeft > 0;
    return (
      <div className="app-shell">
        <ScreenHeader
          title="Owner Admin CMS"
          subtitle={
            loginStage === 'totp'
              ? 'Step 2 of 2 • Two-Factor Authentication'
              : loginStage === 'reset'
              ? 'Secure Owner Password Reset'
              : 'Protected self-service management'
          }
          theme={state.theme}
          onBack={onBack}
          onToggleTheme={toggleTheme}
        />
        <div className="screen-body" style={{ justifyContent: 'center' }}>
          <form className="card card-gold stack" onSubmit={handleUnlock}>
            <div className="row-between">
              <div className="row" style={{ gap: 8 }}>
                <Lock size={22} color="#C89B3C" />
                <h2 style={{ margin: 0, fontSize: '1.1rem' }}>
                  {loginStage === 'totp'
                    ? '2FA Verification'
                    : loginStage === 'reset'
                    ? 'Reset Admin Password'
                    : 'Owner Verification'}
                </h2>
              </div>
              {state.settings.admin2FA?.enabled && <span className="badge badge-paid">2FA ON</span>}
            </div>
            <p className="muted" style={{ margin: 0 }}>
              {loginStage === 'password'
                ? 'Enter your secure Admin User ID & Password to continue.'
                : loginStage === 'reset'
                ? state.settings.admin2FA?.enabled
                  ? 'Verify your Admin User ID, registered Email or Mobile, AND your 6-digit Authenticator / recovery code to set a new password.'
                  : 'Verify your Admin User ID and registered Email or Mobile number to set a new password.'
                : useRecoveryMode
                ? 'Enter one of your 8 one-time recovery codes (XXXX-XXXX). It will be consumed after login.'
                : 'Enter the 6-digit code from Google Authenticator, Microsoft Authenticator, or Authy.'}
            </p>
            {authErr && <div style={{ color: 'var(--danger)', fontSize: '0.82rem', fontWeight: 600 }}>{authErr}</div>}
            {resetSuccessMsg && loginStage === 'password' && (
              <div className="card" style={{ background: 'var(--success-soft)', borderColor: 'var(--success)', color: 'var(--success)', padding: 9, fontSize: '0.8rem' }}>
                {resetSuccessMsg}
              </div>
            )}

            {loginStage === 'password' ? (
              <div className="stack" style={{ gap: 10 }}>
                <div className="field">
                  <label>Admin User ID</label>
                  <input
                    className="input"
                    type="text"
                    autoCapitalize="none"
                    autoCorrect="off"
                    placeholder="Enter Admin User ID"
                    value={userIdInput}
                    onChange={(e) => setUserIdInput(e.target.value)}
                    disabled={isLockedOut}
                    required
                  />
                </div>
                <div className="field">
                  <label>Admin Password</label>
                  <input
                    className="input"
                    type="password"
                    placeholder="Enter Admin Password"
                    value={passInput}
                    onChange={(e) => setPassInput(e.target.value)}
                    disabled={isLockedOut}
                    required
                  />
                </div>
              </div>
            ) : loginStage === 'reset' ? (
              <div className="stack" style={{ gap: 10 }}>
                {!isEmailOtpConfigured(state.settings.emailOtp) && (
                  <div className="card" style={{ background: 'var(--gold-soft)', borderColor: 'var(--gold)', padding: 9, fontSize: '0.76rem' }}>
                    <strong>Real Email OTP Setup Note:</strong> To receive a 6-digit OTP in your inbox, configure free EmailJS keys inside <em>Admin CMS → Security, 2FA &amp; Cache → Real Email OTP</em>. Direct unverified reset is blocked.
                  </div>
                )}
                {resetEmailOtpInfo && (
                  <div className="card" style={{ background: 'var(--success-soft)', borderColor: 'var(--success)', color: 'var(--success)', padding: 9, fontSize: '0.76rem' }}>
                    {resetEmailOtpInfo}
                  </div>
                )}
                <div className="field">
                  <label>Registered Admin User ID</label>
                  <input
                    className="input"
                    type="text"
                    autoCapitalize="none"
                    autoCorrect="off"
                    placeholder="Enter Admin User ID"
                    value={resetUserId}
                    onChange={(e) => setResetUserId(e.target.value)}
                    disabled={isLockedOut}
                    required
                  />
                </div>
                <div className="field">
                  <label>Registered Owner Email</label>
                  <div className="row">
                    <input
                      className="input"
                      type="email"
                      autoCapitalize="none"
                      placeholder="Enter registered owner email"
                      value={resetContact}
                      onChange={(e) => setResetContact(e.target.value)}
                      disabled={isLockedOut}
                      required
                    />
                    <button
                      type="button"
                      className="btn btn-gold btn-sm"
                      style={{ whiteSpace: 'nowrap' }}
                      onClick={handleSendAdminResetEmailOtp}
                      disabled={isLockedOut || resetEmailOtpSending || !resetUserId.trim() || !resetContact.trim()}
                    >
                      {resetEmailOtpSending ? 'Sending…' : resetEmailOtpSent ? 'Resend OTP' : 'Send OTP'}
                    </button>
                  </div>
                </div>
                {isEmailOtpConfigured(state.settings.emailOtp) && (
                  <div className="field">
                    <label>6-Digit Email OTP (Check Inbox / Spam)</label>
                    <input
                      className="input"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="Enter 6-digit OTP from email"
                      value={resetEmailOtpCode}
                      onChange={(e) => setResetEmailOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      disabled={isLockedOut || !resetEmailOtpSent}
                      required
                    />
                  </div>
                )}
                {state.settings.admin2FA?.enabled && (
                  <div className="field">
                    <label>6-Digit 2FA Code or Recovery Code</label>
                    <input
                      className="input"
                      type="text"
                      placeholder="000000 or XXXX-XXXX"
                      value={resetVerifyCode}
                      onChange={(e) => setResetVerifyCode(e.target.value)}
                      disabled={isLockedOut}
                      required
                    />
                  </div>
                )}
                <div className="field">
                  <label>New Admin Password (8+ chars)</label>
                  <input
                    className="input"
                    type="password"
                    placeholder="Create strong new password"
                    value={resetNewPass}
                    onChange={(e) => setResetNewPass(e.target.value)}
                    disabled={isLockedOut}
                    required
                  />
                </div>
                <div className="field">
                  <label>Confirm New Password</label>
                  <input
                    className="input"
                    type="password"
                    placeholder="Re-enter new password"
                    value={resetConfirmPass}
                    onChange={(e) => setResetConfirmPass(e.target.value)}
                    disabled={isLockedOut}
                    required
                  />
                </div>
              </div>
            ) : useRecoveryMode ? (
              <div className="field">
                <label>One-Time Recovery Code</label>
                <input
                  className="input"
                  type="text"
                  placeholder="XXXX-XXXX"
                  value={totpInput}
                  onChange={(e) => setTotpInput(e.target.value.toUpperCase())}
                  style={{ textAlign: 'center', fontFamily: 'monospace', fontSize: '1.05rem', letterSpacing: '0.12em', fontWeight: 700 }}
                  disabled={isLockedOut}
                  required
                />
              </div>
            ) : (
              <div className="field">
                <label>6-Digit Authenticator Code</label>
                <input
                  className="input"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="000000"
                  value={totpInput}
                  onChange={(e) => setTotpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  style={{ textAlign: 'center', fontSize: '1.35rem', letterSpacing: '0.32em', fontWeight: 700 }}
                  disabled={isLockedOut}
                  required
                />
              </div>
            )}

            <button type="submit" className="btn btn-emerald btn-block" disabled={isLockedOut}>
              {isLockedOut
                ? `Locked (${lockSecondsLeft}s)`
                : loginStage === 'password'
                ? state.settings.admin2FA?.enabled
                  ? 'Continue to 2FA →'
                  : 'Unlock Admin CMS'
                : loginStage === 'reset'
                ? 'Verify & Reset Password'
                : 'Verify & Unlock'}
            </button>

            {loginStage === 'password' && (
              <button
                type="button"
                className="btn btn-outline btn-sm btn-block"
                onClick={() => {
                  setLoginStage('reset');
                  setAuthErr('');
                  setResetSuccessMsg('');
                }}
                disabled={isLockedOut}
              >
                Forgot / Reset Admin Password?
              </button>
            )}

            {loginStage === 'reset' && (
              <button
                type="button"
                className="btn btn-outline btn-sm btn-block"
                onClick={() => {
                  setLoginStage('password');
                  setAuthErr('');
                }}
              >
                ← Back to Admin Login
              </button>
            )}

            {loginStage === 'totp' && (
              <div className="row-between" style={{ flexWrap: 'wrap', gap: 6 }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => { setLoginStage('password'); setTotpInput(''); setAuthErr(''); }}>
                  ← Back
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => { setUseRecoveryMode((v) => !v); setTotpInput(''); setAuthErr(''); }}
                >
                  {useRecoveryMode ? 'Use Authenticator Code' : 'Use Recovery Code'}
                </button>
              </div>
            )}

            <div className="muted" style={{ fontSize: '0.73rem', textAlign: 'center' }}>
              Protected Owner Area • {APP_INFO.ownerName}
            </div>
          </form>
        </div>
      </div>
    );
  }

  // CMS-04 Handlers: Book PDF / JPEG Direct Upload + Live Copyright Check + Auto-Clear
  const handleBookPdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Immediately clear prior error (Auto-clear rule!)
    setBCopyrightErrors([]);
    const check = await runLiveCopyrightCheck({
      file,
      expectedKind: 'pdf',
      title: bTitle,
      source: bAuthor,
      existingHashes,
    });
    if (check.blocked) {
      setBCopyrightErrors(check.reasons);
      setBPdfAssetKey(undefined);
      setBPdfLabel('');
      setBHash(undefined);
      adminLogBlockedUpload(file.name, check.reasons.join(' | '));
      return;
    }
    const saved = await saveUploadedFile(file, 'book-pdf', false, state.settings.maxCacheMb);
    setBPdfAssetKey(saved.key);
    setBPdfLabel(`${saved.name} (${formatBytes(saved.size)})`);
    setBHash(check.hash);
    setBFormat((f) => (f === 'JPEG' ? 'BOTH' : 'PDF'));
    const obj = await getAssetObjectUrl(saved.key);
    setBPreviewUrl(obj);
    showToast('Clean PDF verified & ready in Draft / Preview.');
    refreshCache();
  };

  const handleBookJpegUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setBCopyrightErrors([]);
    const keys: string[] = [];
    let lastHash: string | undefined;
    for (const f of files) {
      const check = await runLiveCopyrightCheck({
        file: f,
        expectedKind: 'image',
        title: bTitle,
        source: bAuthor,
        existingHashes: [...existingHashes, ...(lastHash ? [lastHash] : [])],
      });
      if (check.blocked) {
        setBCopyrightErrors(check.reasons);
        adminLogBlockedUpload(f.name, check.reasons.join(' | '));
        return;
      }
      const saved = await saveUploadedFile(f, 'book-img', false, state.settings.maxCacheMb);
      keys.push(saved.key);
      lastHash = check.hash;
    }
    setBJpegAssetKeys(keys);
    setBHash(lastHash);
    setBFormat((f) => (f === 'PDF' ? 'BOTH' : 'JPEG'));
    if (keys[0]) setBPreviewUrl(await getAssetObjectUrl(keys[0]));
    showToast(`${keys.length} clean JPEG page(s) ready in Draft / Preview.`);
    refreshCache();
  };

  const saveBook = (status: ContentStatus) => {
    const textHits = checkTextForRiskKeywords(`${bTitle} ${bAuthor} ${bDesc}`);
    if (textHits.length > 0) {
      const msg = `Blocked keyword(s) in text: "${textHits.join('", "')}".`;
      setBCopyrightErrors([msg]);
      adminLogBlockedUpload(bTitle || 'Book Draft', msg);
      return;
    }
    if (status === 'published' && !bSourceVerified) {
      showToast('Please tick "Source / License verified" before publishing.');
      return;
    }
    const jpegList = bJpegUrls.split('\n').map((s) => s.trim()).filter(Boolean);
    const actualCount = Math.max(bJpegAssetKeys.length, jpegList.length, 1);
    const book: BookItem = {
      id: bEditId || `book-${Date.now()}`,
      title: bTitle.trim(),
      author: bAuthor.trim() || bShelf,
      shelf: bShelf,
      format: bFormat,
      description: bDesc.trim() || 'Uploaded via Owner Admin CMS.',
      totalPages: actualCount,
      pdfUrl: bPdfUrl.trim() || undefined,
      pdfAssetKey: bPdfAssetKey,
      jpegPages: jpegList.length ? jpegList : undefined,
      jpegAssetKeys: bJpegAssetKeys.length ? bJpegAssetKeys : undefined,
      samplePages: bPdfAssetKey || bPdfUrl.trim() || bJpegAssetKeys.length || jpegList.length
        ? []
        : [{ pageNumber: 1, title: bTitle.trim(), english: bDesc.trim() || 'Book content pending file upload.' }],
      pointsPerRead: state.settings.pointRules.readingPerRukuOrHadees,
      status,
      sourceVerified: bSourceVerified,
      contentHash: bHash,
      isNew: true,
    };
    adminAddOrUpdateBook(book);
    setBEditId(''); setBTitle(''); setBAuthor(''); setBDesc(''); setBPdfUrl('');
    setBPdfAssetKey(undefined); setBPdfLabel(''); setBJpegUrls(''); setBJpegAssetKeys([]);
    setBHash(undefined); setBSourceVerified(false); setBCopyrightErrors([]); setBPreviewUrl(null);
  };

  // CMS-05 Handlers: Audio/Video Direct Upload + Auto Duration + Live Copyright Check
  const handleMediaFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMCopyrightErrors([]);
    const kind: MediaKind = file.type.startsWith('video/') ? 'video' : 'audio';
    const check = await runLiveCopyrightCheck({
      file,
      expectedKind: kind,
      title: mTitle,
      source: mSpeaker,
      existingHashes,
    });
    if (check.blocked) {
      setMCopyrightErrors(check.reasons);
      setMAssetKey(undefined);
      setMAssetLabel('');
      setMHash(undefined);
      adminLogBlockedUpload(file.name, check.reasons.join(' | '));
      return;
    }
    const saved = await saveUploadedFile(file, 'media', false, state.settings.maxCacheMb);
    setMKind(kind);
    setMAssetKey(saved.key);
    setMAssetLabel(`${saved.name} (${formatBytes(saved.size)})`);
    setMHash(check.hash);
    if (check.detectedDurationSec && check.detectedDurationLabel) {
      setMDurationSec(check.detectedDurationSec);
      setMDurationLabel(check.detectedDurationLabel);
    }
    setMPreviewUrl(await getAssetObjectUrl(saved.key));
    showToast(`Clean ${kind.toUpperCase()} verified!${check.detectedDurationLabel ? ` Duration: ${check.detectedDurationLabel}` : ''}`);
    refreshCache();
  };

  const saveMedia = (status: ContentStatus) => {
    const textHits = checkTextForRiskKeywords(`${mTitle} ${mSpeaker} ${mDesc}`);
    if (textHits.length > 0) {
      const msg = `Blocked keyword(s) in text: "${textHits.join('", "')}".`;
      setMCopyrightErrors([msg]);
      adminLogBlockedUpload(mTitle || 'Media Draft', msg);
      return;
    }
    if (status === 'published' && !mSourceVerified) {
      showToast('Please tick "Source / License verified" before publishing.');
      return;
    }
    const item: MediaItem = {
      id: mEditId || `media-${Date.now()}`,
      title: mTitle.trim(),
      speaker: mSpeaker.trim() || 'Noormsq Channel',
      tab: mTab,
      kind: mKind,
      durationSec: mDurationSec || 0,
      durationLabel: mDurationLabel.trim() || (mDurationSec > 0 ? `${Math.floor(mDurationSec / 60)}:${String(mDurationSec % 60).padStart(2, '0')}` : 'Auto'),
      description: mDesc.trim() || 'Published via Owner Admin CMS.',
      streamUrl: mStreamUrl.trim() || undefined,
      mediaAssetKey: mAssetKey,
      thumbnailLabel: mTab === 'quran_videos' ? 'Quran Video' : mTab === 'bayanaat' ? 'Bayan' : 'Tafseer',
      pointsPerComplete: mKind === 'audio' ? state.settings.pointRules.audioBayanListen : state.settings.pointRules.videoWatch,
      status,
      sourceVerified: mSourceVerified,
      contentHash: mHash,
    };
    adminAddOrUpdateMedia(item);
    setMEditId(''); setMTitle(''); setMSpeaker(''); setMStreamUrl(''); setMAssetKey(undefined);
    setMAssetLabel(''); setMDesc(''); setMDurationSec(0); setMDurationLabel('');
    setMHash(undefined); setMSourceVerified(false); setMCopyrightErrors([]); setMPreviewUrl(null);
  };

  // CMS-01: Slot uploads with live copyright check
  const handleSlotUpload = async (e: React.ChangeEvent<HTMLInputElement>, target: 'poster' | 'brochure' | 'promo') => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSlotErrors([]);
    const expectedKind = target === 'poster' ? 'image' : target === 'brochure' ? 'pdf' : file.type.startsWith('audio/') ? 'audio' : 'video';
    const check = await runLiveCopyrightCheck({
      file,
      expectedKind,
      title: slotDraft.businessName,
      source: slotDraft.contactPerson,
      existingHashes,
    });
    if (check.blocked) {
      setSlotErrors(check.reasons);
      adminLogBlockedUpload(file.name, check.reasons.join(' | '));
      return;
    }
    const saved = await saveUploadedFile(file, `slot${slotDraft.slotNumber}-${target}`, false, state.settings.maxCacheMb);
    if (target === 'poster') setSlotDraft((prev) => ({ ...prev, posterAssetKey: saved.key, contentHash: check.hash }));
    else if (target === 'brochure') setSlotDraft((prev) => ({ ...prev, brochureAssetKey: saved.key, contentHash: check.hash }));
    else setSlotDraft((prev) => ({ ...prev, mediaPromoAssetKey: saved.key, mediaPromoKind: expectedKind === 'audio' ? 'audio' : 'video', contentHash: check.hash }));
    showToast(`Clean ${target} ready for Slot ${slotDraft.slotNumber}!`);
    refreshCache();
  };

  // CMS-02: Quiz Form Question Adder
  const addFormQuestion = () => {
    if (!qfText.trim() || !qfA.trim() || !qfB.trim() || !qfC.trim() || !qfD.trim()) {
      showToast('Fill question and all 4 options (A, B, C, D).');
      return;
    }
    const q: QuizQuestion = {
      id: `q-${Date.now()}-${qQuestions.length + 1}`,
      question: qfText.trim(),
      options: [qfA.trim(), qfB.trim(), qfC.trim(), qfD.trim()],
      correctIndex: qfCorrect,
      hint: qfHint.trim() || undefined,
    };
    setQQuestions((prev) => [...prev, q]);
    setQfText(''); setQfA(''); setQfB(''); setQfC(''); setQfD(''); setQfCorrect(0); setQfHint('');
    showToast(`Question ${qQuestions.length + 1} added to draft!`);
  };

  const saveQuizSet = (status: ContentStatus) => {
    let finalQs = qQuestions;
    if (qMode === 'json') {
      try {
        const parsed = JSON.parse(qJson) as QuizQuestion[];
        if (!Array.isArray(parsed) || parsed.length === 0) {
          showToast('JSON must be a non-empty array of questions.');
          return;
        }
        for (let i = 0; i < parsed.length; i++) {
          const item = parsed[i];
          if (!item.question || !Array.isArray(item.options) || item.options.length !== 4 || item.correctIndex < 0 || item.correctIndex > 3) {
            showToast(`Invalid question at index ${i}: needs 4 options & correctIndex 0..3.`);
            return;
          }
        }
        finalQs = parsed;
      } catch {
        showToast('Invalid JSON format.');
        return;
      }
    }
    if (!qTitle.trim() || finalQs.length === 0) {
      showToast('Enter title and add at least 1 question (50 recommended).');
      return;
    }
    if (status === 'published' && finalQs.length < 50) {
      showToast(`Saved with ${finalQs.length} Qs — recommended 50 Qs for full sets!`);
    }
    adminAddOrUpdateQuizSet({
      id: qEditId || `quiz-${Date.now()}`,
      title: qTitle.trim(),
      category: qCat,
      description: qDesc.trim() || `${finalQs.length}-question practice set.`,
      questions: finalQs,
      pointsOnComplete: state.settings.pointRules.quizComplete50,
      status,
    });
    setQEditId(''); setQTitle(''); setQDesc(''); setQQuestions([]); setQJson('');
  };

  // CMS-03: Portal Link Save (HTTPS check!)
  const handleSaveLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lUrl.trim().startsWith('https://')) {
      showToast('Only HTTPS official URLs are permitted.');
      return;
    }
    adminAddOrUpdateLink({
      id: lEditId || `link-${Date.now()}`,
      title: lTitle.trim(),
      category: lCat.trim() || 'All-India Citizen',
      url: lUrl.trim(),
      badge: lBadge.trim() || 'All-India',
      description: lDesc.trim() || 'External official portal link.',
      enabled: lEnabled,
    });
    setLEditId(''); setLTitle(''); setLUrl(''); setLDesc(''); setLEnabled(true);
  };

  const handleQrUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = await runLiveCopyrightCheck({ file, expectedKind: 'image', title: 'Owner Support QR', existingHashes });
    if (check.blocked) {
      showToast(check.reasons[0]);
      adminLogBlockedUpload(file.name, check.reasons.join(' | '));
      return;
    }
    const saved = await saveUploadedFile(file, 'support-qr', false, state.settings.maxCacheMb);
    setSupportDraft((prev) => ({ ...prev, qrAssetKey: saved.key }));
    showToast('QR image verified & attached.');
    refreshCache();
  };

  const copyText = (val: string, label: string) => {
    if (!val) { showToast(`No ${label} set yet.`); return; }
    navigator.clipboard?.writeText(val).then(() => showToast(`${label} copied!`)).catch(() => showToast(label));
  };

  const handleExport = () => {
    const blob = new Blob([adminExportBackup()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'noormsq-safe-cms-backup-v3.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON downloaded.');
  };

  return (
    <div className="app-shell">
      <ScreenHeader
        title="Owner Admin CMS"
        subtitle="Safe Mode • Live Copyright Block • Zero Payouts"
        theme={state.theme}
        onBack={onBack}
        onToggleTheme={toggleTheme}
        rightSlot={
          <button className="icon-btn" onClick={() => setUnlocked(false)} title="Lock Admin CMS" aria-label="Lock Admin CMS">
            <Lock size={16} />
          </button>
        }
      />

      <div className="screen-body" style={{ paddingBottom: 32 }}>
        <div className="tabs">
          {([
            ['moderation', 'Users & Takedown'],
            ['slots', '5-Slot Business Ads'],
            ['quizzes', 'Quiz CMS'],
            ['links', 'All-India Portals'],
            ['books', 'Books & PDF Upload'],
            ['media', 'Audio & Video Upload'],
            ['namaz', 'Namaz Tracker CMS'],
            ['ads_disclaimer', 'AdMob, Ticker & Legal'],
            ['rules_backup', 'Security, 2FA & Cache'],
          ] as [AdminTab, string][]).map(([id, label]) => (
            <button key={id} className={`tab-btn ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>
              {label}
            </button>
          ))}
        </div>

        {/* CMS-06: USERS, OWNER INFO & TAKEDOWN LOGS (NO CASH CLAIMS!) */}
        {tab === 'moderation' && (
          <div className="stack">
            <div className="card card-emerald stack" style={{ gap: 6 }}>
              <strong style={{ fontSize: '0.94rem' }}>Official Owner &amp; Moderation Control</strong>
              <div style={{ fontSize: '0.82rem', color: '#E3C372' }}>{APP_INFO.ownerName}</div>
              <div style={{ fontSize: '0.78rem', color: '#D7E5DC' }}>
                +91 {APP_INFO.ownerMobile} • {APP_INFO.ownerEmail}
              </div>
              <div style={{ fontSize: '0.72rem', color: '#B7D4C3' }}>
                Safe-Mode Active: Cash rewards, UPI claims, and dummy test data have been completely removed.
              </div>
            </div>

            <div className="card stack">
              <strong style={{ fontSize: '0.92rem' }}>Active Learner Profiles ({state.users.length})</strong>
              {state.users.length === 0 ? (
                <div className="empty-state">No user profiles yet (clean zero-test-data state).</div>
              ) : (
                state.users.map((u) => (
                  <div key={u.id} className="row-between" style={{ borderBottom: '1px solid var(--border)', paddingBottom: 6 }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{u.name}</div>
                      <div className="muted" style={{ fontSize: '0.73rem' }}>{u.loginId}</div>
                    </div>
                    <span className="badge badge-gold">{u.points} progress</span>
                  </div>
                ))
              )}
            </div>

            <div className="card stack">
              <strong style={{ fontSize: '0.92rem' }}>Takedown &amp; Copyright Block Logs ({state.takedownLogs.length})</strong>
              {state.takedownLogs.length === 0 ? (
                <div className="empty-state">No takedowns or blocked uploads logged.</div>
              ) : (
                state.takedownLogs.slice(0, 30).map((t) => (
                  <div key={t.id} style={{ borderBottom: '1px solid var(--border)', paddingBottom: 6, fontSize: '0.78rem' }}>
                    <div className="row-between" style={{ flexWrap: 'wrap', gap: 4 }}>
                      <strong>{t.itemTitle}</strong>
                      <span className={`badge ${t.action === 'blocked' ? 'badge-rejected' : 'badge-pending'}`}>{t.action}</span>
                    </div>
                    <div className="muted" style={{ fontSize: '0.72rem', wordBreak: 'break-word' }}>{t.reason}</div>
                    <div className="muted" style={{ fontSize: '0.68rem' }}>{new Date(t.timestamp).toLocaleString('en-IN')}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* CMS-01: 5-SLOT BUSINESS ADS + LIVE CARD PREVIEW */}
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
              <div className="row-between" style={{ flexWrap: 'wrap', gap: 6 }}>
                <strong style={{ fontSize: '0.92rem' }}>Edit Sponsored Slot {slotDraft.slotNumber}</strong>
                <div className="row">
                  <label className="row" style={{ fontSize: '0.8rem' }}>
                    <input type="checkbox" checked={slotDraft.active} onChange={(e) => setSlotDraft({ ...slotDraft, active: e.target.checked })} />
                    Active
                  </label>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => adminSetSlotStatus(slotDraft.slotNumber, false, 'Hidden by admin')}>
                    <EyeOff size={13} /> Hide
                  </button>
                </div>
              </div>

              {slotErrors.length > 0 && (
                <div className="card" style={{ background: 'var(--danger-soft)', borderColor: 'var(--danger)', color: 'var(--danger)', padding: 10 }}>
                  <div className="row"><ShieldAlert size={16} /><strong>Copyright / Policy Block!</strong></div>
                  {slotErrors.map((err, i) => <div key={i} style={{ fontSize: '0.78rem', marginTop: 4 }}>{err}</div>)}
                </div>
              )}

              <input className="input" placeholder="Business / Client Name" value={slotDraft.businessName} onChange={(e) => setSlotDraft({ ...slotDraft, businessName: e.target.value })} />
              <input className="input" placeholder="Category (School, Shop, Hostel, Tiffin, Social)" value={slotDraft.categoryLabel} onChange={(e) => setSlotDraft({ ...slotDraft, categoryLabel: e.target.value })} />
              <textarea className="textarea" placeholder="Description" value={slotDraft.description} onChange={(e) => setSlotDraft({ ...slotDraft, description: e.target.value })} />
              <input className="input" placeholder="Full Address" value={slotDraft.address} onChange={(e) => setSlotDraft({ ...slotDraft, address: e.target.value })} />
              <div className="grid-2">
                <input className="input" placeholder="Contact Person" value={slotDraft.contactPerson} onChange={(e) => setSlotDraft({ ...slotDraft, contactPerson: e.target.value })} />
                <input className="input" placeholder="Mobile / WhatsApp" value={slotDraft.phoneOrWhatsapp} onChange={(e) => setSlotDraft({ ...slotDraft, phoneOrWhatsapp: e.target.value })} />
              </div>
              <input className="input" placeholder="Validity (e.g. 1 Month)" value={slotDraft.validityLabel} onChange={(e) => setSlotDraft({ ...slotDraft, validityLabel: e.target.value })} />

              <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
                <label className="btn btn-gold btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={13} /> Poster Photo
                  <input type="file" accept="image/*" onChange={(e) => handleSlotUpload(e, 'poster')} style={{ display: 'none' }} />
                </label>
                <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={13} /> Brochure PDF
                  <input type="file" accept="application/pdf" onChange={(e) => handleSlotUpload(e, 'brochure')} style={{ display: 'none' }} />
                </label>
                <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={13} /> Audio/Video
                  <input type="file" accept="audio/*,video/*" onChange={(e) => handleSlotUpload(e, 'promo')} style={{ display: 'none' }} />
                </label>
              </div>
              <input className="input" placeholder="Poster URL (HTTPS)" value={slotDraft.posterUrl || ''} onChange={(e) => setSlotDraft({ ...slotDraft, posterUrl: e.target.value })} />
              <input className="input" placeholder="PDF Brochure URL (HTTPS)" value={slotDraft.brochurePdfUrl || ''} onChange={(e) => setSlotDraft({ ...slotDraft, brochurePdfUrl: e.target.value })} />
              <input className="input" placeholder="Audio/Video Promo URL (HTTPS)" value={slotDraft.mediaPromoUrl || ''} onChange={(e) => setSlotDraft({ ...slotDraft, mediaPromoUrl: e.target.value })} />
              <div className="grid-2">
                <input className="input" placeholder="Facebook URL" value={slotDraft.facebookUrl || ''} onChange={(e) => setSlotDraft({ ...slotDraft, facebookUrl: e.target.value })} />
                <input className="input" placeholder="Instagram URL" value={slotDraft.instagramUrl || ''} onChange={(e) => setSlotDraft({ ...slotDraft, instagramUrl: e.target.value })} />
                <input className="input" placeholder="YouTube URL" value={slotDraft.youtubeUrl || ''} onChange={(e) => setSlotDraft({ ...slotDraft, youtubeUrl: e.target.value })} />
                <input className="input" placeholder="Website URL" value={slotDraft.websiteUrl || ''} onChange={(e) => setSlotDraft({ ...slotDraft, websiteUrl: e.target.value })} />
              </div>

              <div className="grid-2">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setSlotDraft((prev) => ({
                      ...prev,
                      posterUrl: '',
                      posterAssetKey: undefined,
                      brochurePdfUrl: '',
                      brochureAssetKey: undefined,
                      mediaPromoUrl: '',
                      mediaPromoAssetKey: undefined,
                    }));
                    showToast(`Media cleared from Slot ${slotDraft.slotNumber}. Tap Save to confirm.`);
                  }}
                >
                  Clear / Remove Media
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => {
                    const reset: SponsoredSlot = {
                      slotNumber: slotDraft.slotNumber,
                      active: false,
                      status: 'hidden',
                      businessName: `Business Listing — Slot ${slotDraft.slotNumber}`,
                      categoryLabel: 'Available Category',
                      description: 'Ready for verified advertiser details.',
                      address: `Slot ${slotDraft.slotNumber}`,
                      contactPerson: APP_INFO.ownerName,
                      phoneOrWhatsapp: APP_INFO.ownerMobile,
                      validityLabel: 'Not set',
                    };
                    setSlotDraft(reset);
                    adminUpdateSponsoredSlot(reset);
                    setSlotSavedPreview(false);
                    showToast(`Slot ${slotDraft.slotNumber} reset cleanly.`);
                  }}
                >
                  Reset Slot {slotDraft.slotNumber}
                </button>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-block"
                disabled={slotErrors.length > 0}
                onClick={() => {
                  adminUpdateSponsoredSlot({ ...slotDraft, status: slotDraft.active ? 'published' : 'hidden' });
                  setSlotSavedPreview(true);
                }}
              >
                Save Slot {slotDraft.slotNumber} &amp; Show Live Preview
              </button>

              {slotSavedPreview && (
                <div className="card card-gold stack" style={{ gap: 4 }}>
                  <div className="row-between">
                    <span className="badge badge-gold">Sponsored / Ad • Live Card Preview</span>
                    <span className="badge badge-paid">Saved</span>
                  </div>
                  <strong>{slotDraft.businessName}</strong>
                  <div className="muted" style={{ fontSize: '0.78rem' }}>{slotDraft.categoryLabel} • {slotDraft.validityLabel}</div>
                  <div style={{ fontSize: '0.78rem' }}>{slotDraft.contactPerson} ({slotDraft.phoneOrWhatsapp})</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* CMS-02: QUIZ CMS (Form Builder + JSON Import + Edit/Preview + Draft Alert) */}
        {tab === 'quizzes' && (
          <div className="stack">
            <div className="card stack">
              <div className="row-between" style={{ flexWrap: 'wrap', gap: 6 }}>
                <strong style={{ fontSize: '0.92rem' }}>{qEditId ? 'Edit Quiz Set' : 'Create / Import Quiz Set'}</strong>
                <div className="row">
                  <button type="button" className={`tab-btn ${qMode === 'form' ? 'active' : ''}`} onClick={() => setQMode('form')}>Easy Form</button>
                  <button type="button" className={`tab-btn ${qMode === 'json' ? 'active' : ''}`} onClick={() => setQMode('json')}>JSON Import</button>
                </div>
              </div>

              <input className="input" placeholder="Quiz Title (e.g. General Science Practice Set)" value={qTitle} onChange={(e) => setQTitle(e.target.value)} />
              <select className="select" value={qCat} onChange={(e) => setQCat(e.target.value as QuizCategory)}>
                <option value="ITI">ITI</option>
                <option value="School">School</option>
                <option value="PSC">PSC</option>
                <option value="GK">GK</option>
                <option value="Mock Test">Mock Test</option>
              </select>
              <input className="input" placeholder="Short description" value={qDesc} onChange={(e) => setQDesc(e.target.value)} />

              {qMode === 'form' ? (
                <div className="card stack" style={{ background: 'var(--surface-alt)', gap: 6 }}>
                  <strong style={{ fontSize: '0.82rem' }}>Add Question ({qQuestions.length} in draft)</strong>
                  <input className="input" placeholder="Question text" value={qfText} onChange={(e) => setQfText(e.target.value)} />
                  <div className="grid-2">
                    <input className="input" placeholder="Option A" value={qfA} onChange={(e) => setQfA(e.target.value)} />
                    <input className="input" placeholder="Option B" value={qfB} onChange={(e) => setQfB(e.target.value)} />
                    <input className="input" placeholder="Option C" value={qfC} onChange={(e) => setQfC(e.target.value)} />
                    <input className="input" placeholder="Option D" value={qfD} onChange={(e) => setQfD(e.target.value)} />
                  </div>
                  <div className="grid-2">
                    <select className="select" value={qfCorrect} onChange={(e) => setQfCorrect(Number(e.target.value) as 0 | 1 | 2 | 3)}>
                      <option value={0}>Correct: A (0)</option>
                      <option value={1}>Correct: B (1)</option>
                      <option value={2}>Correct: C (2)</option>
                      <option value={3}>Correct: D (3)</option>
                    </select>
                    <input className="input" placeholder="Optional Hint" value={qfHint} onChange={(e) => setQfHint(e.target.value)} />
                  </div>
                  <button type="button" className="btn btn-gold btn-sm" onClick={addFormQuestion}><Plus size={14} /> Add Question to Draft</button>
                </div>
              ) : (
                <textarea
                  className="textarea"
                  placeholder='[{"id":"q1","question":"Sample question?","options":["A","B","C","D"],"correctIndex":0,"hint":"Optional"}]'
                  value={qJson}
                  onChange={(e) => setQJson(e.target.value)}
                />
              )}

              <div className="grid-2">
                <button type="button" className="btn btn-outline btn-sm" onClick={() => saveQuizSet('draft')}>Save as Draft</button>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => saveQuizSet('published')}>Publish Quiz Set</button>
              </div>
            </div>

            <div className="card stack">
              <strong>Quiz Sets ({state.quizSets.length})</strong>
              {state.quizSets.map((q) => (
                <div key={q.id} className="stack" style={{ borderBottom: '1px solid var(--border)', paddingBottom: 8, gap: 4 }}>
                  <div className="row-between" style={{ flexWrap: 'wrap', gap: 6 }}>
                    <div>
                      <strong style={{ fontSize: '0.86rem' }}>{q.title}</strong>
                      <div className="muted" style={{ fontSize: '0.73rem' }}>{q.category} • {q.questions.length} Qs</div>
                    </div>
                    <span className={`badge ${(q.status || 'published') === 'published' ? 'badge-paid' : 'badge-pending'}`}>
                      {q.status || 'published'}
                    </span>
                  </div>
                  <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setQPreviewSet(q)}><Eye size={13} /> Preview</button>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => { setQEditId(q.id); setQTitle(q.title); setQCat(q.category); setQDesc(q.description); setQQuestions(q.questions); setQMode('form'); }}><Edit3 size={13} /> Edit</button>
                    {(q.status || 'published') === 'published' ? (
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => adminSetQuizStatus(q.id, 'hidden', 'Hidden by admin')}><EyeOff size={13} /> Hide</button>
                    ) : (
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => adminSetQuizStatus(q.id, 'published')}>Publish</button>
                    )}
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => adminDeleteQuizSet(q.id)}><Trash2 size={13} /></button>
                  </div>
                </div>
              ))}
            </div>

            {qPreviewSet && (
              <div className="modal-backdrop" onClick={() => setQPreviewSet(null)}>
                <div className="modal-sheet stack" onClick={(e) => e.stopPropagation()}>
                  <div className="row-between">
                    <h3 style={{ margin: 0 }}>{qPreviewSet.title}</h3>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setQPreviewSet(null)}>Close</button>
                  </div>
                  <div className="muted" style={{ fontSize: '0.78rem' }}>Showing first 5 of {qPreviewSet.questions.length} questions</div>
                  {qPreviewSet.questions.slice(0, 5).map((item, idx) => (
                    <div key={idx} style={{ fontSize: '0.8rem', borderBottom: '1px solid var(--border)', paddingBottom: 6 }}>
                      <strong>{idx + 1}. {item.question}</strong>
                      <div className="muted">Correct: {['A', 'B', 'C', 'D'][item.correctIndex]} ({item.options[item.correctIndex]})</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* CMS-03: ALL-INDIA PORTAL LINKS CRUD (URL Wrap + Enable/Disable + HTTPS check) */}
        {tab === 'links' && (
          <div className="stack">
            <form className="card stack" onSubmit={handleSaveLink}>
              <strong style={{ fontSize: '0.92rem' }}>{lEditId ? 'Edit All-India Portal Link' : 'Add All-India Portal Link'}</strong>
              <input className="input" placeholder="Portal Name" value={lTitle} onChange={(e) => setLTitle(e.target.value)} required />
              <div className="grid-2">
                <input className="input" placeholder="Category" value={lCat} onChange={(e) => setLCat(e.target.value)} />
                <input className="input" placeholder="Badge (e.g. All-India)" value={lBadge} onChange={(e) => setLBadge(e.target.value)} />
              </div>
              <input className="input" type="url" placeholder="https://official-portal.gov.in/" value={lUrl} onChange={(e) => setLUrl(e.target.value)} required />
              <textarea className="textarea" placeholder="Short description" value={lDesc} onChange={(e) => setLDesc(e.target.value)} />
              <label className="row" style={{ fontSize: '0.82rem' }}>
                <input type="checkbox" checked={lEnabled} onChange={(e) => setLEnabled(e.target.checked)} />
                Enabled (visible in All-India Portal Directory)
              </label>
              <button type="submit" className="btn btn-primary btn-block"><Plus size={16} /> Save Portal Link</button>
            </form>

            <div className="card stack">
              <strong>All-India Portals ({state.usefulLinks.length})</strong>
              {state.usefulLinks.map((l) => (
                <div key={l.id} className="stack" style={{ borderBottom: '1px solid var(--border)', paddingBottom: 8, gap: 6 }}>
                  <div className="row-between" style={{ flexWrap: 'wrap', gap: 6 }}>
                    <strong style={{ fontSize: '0.86rem' }}>{l.title}</strong>
                    <span className={`badge ${l.enabled !== false ? 'badge-paid' : 'badge-rejected'}`}>
                      {l.enabled !== false ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                  <div className="muted" style={{ fontSize: '0.72rem', wordBreak: 'break-all' }}>{l.url}</div>
                  <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => openExternalLink({ url: l.url, label: l.title, kind: 'portal' })}><Eye size={13} /> Open Test</button>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => { setLEditId(l.id); setLTitle(l.title); setLCat(l.category); setLUrl(l.url); setLBadge(l.badge || ''); setLDesc(l.description); setLEnabled(l.enabled !== false); }}><Edit3 size={13} /> Edit</button>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => adminAddOrUpdateLink({ ...l, enabled: l.enabled === false })}>{l.enabled !== false ? 'Disable' : 'Enable'}</button>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => adminDeleteLink(l.id)}><Trash2 size={13} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CMS-04: BOOKS & PDF UPLOAD + LIVE COPYRIGHT BLOCK-ALERT */}
        {tab === 'books' && (
          <div className="stack">
            <div className="card stack">
              <strong style={{ fontSize: '0.92rem' }}>{bEditId ? 'Edit / Replace Book' : 'Add Book (Draft / Live Copyright Check)'}</strong>

              {bCopyrightErrors.length > 0 && (
                <div className="card" style={{ background: 'var(--danger-soft)', borderColor: 'var(--danger)', color: 'var(--danger)', padding: 10 }}>
                  <div className="row"><ShieldAlert size={18} /><strong>LIVE COPYRIGHT BLOCK ALERT — Upload Blocked</strong></div>
                  {bCopyrightErrors.map((err, i) => <div key={i} style={{ fontSize: '0.78rem', marginTop: 4 }}>{err}</div>)}
                  <div style={{ fontSize: '0.72rem', marginTop: 4 }}>Choose another clean file and this alert will auto-clear.</div>
                </div>
              )}

              <input className="input" placeholder="Book Title" value={bTitle} onChange={(e) => { setBTitle(e.target.value); setBCopyrightErrors([]); }} />
              <input className="input" placeholder="Author / Source / License" value={bAuthor} onChange={(e) => { setBAuthor(e.target.value); setBCopyrightErrors([]); }} />
              <div className="grid-2">
                <select className="select" value={bShelf} onChange={(e) => setBShelf(e.target.value as BookShelf)}>
                  {SHELVES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <select className="select" value={bFormat} onChange={(e) => setBFormat(e.target.value as BookFormat)}>
                  <option value="PDF">PDF</option>
                  <option value="JPEG">JPEG</option>
                  <option value="BOTH">Both</option>
                </select>
              </div>
              <textarea className="textarea" placeholder="Short description" value={bDesc} onChange={(e) => setBDesc(e.target.value)} />

              <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
                <label className="btn btn-gold btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={14} /> Upload PDF
                  <input type="file" accept="application/pdf" onChange={handleBookPdfUpload} style={{ display: 'none' }} />
                </label>
                <label className="btn btn-emerald btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={14} /> Upload JPEG Pages
                  <input type="file" accept="image/*" multiple onChange={handleBookJpegUpload} style={{ display: 'none' }} />
                </label>
              </div>
              {bPdfLabel && <div className="badge badge-paid">PDF Ready: {bPdfLabel}</div>}
              {bJpegAssetKeys.length > 0 && <div className="badge badge-paid">{bJpegAssetKeys.length} JPEG page(s) ready</div>}
              {bPreviewUrl && (
                <div className="card" style={{ background: 'var(--surface-alt)', padding: 8, fontSize: '0.76rem' }}>
                  <strong>Draft Preview Ready</strong> — Verified safe local file attached.
                </div>
              )}

              <input className="input" placeholder="Or Cloud PDF HTTPS URL" value={bPdfUrl} onChange={(e) => setBPdfUrl(e.target.value)} />
              <textarea className="textarea" placeholder="Or JPEG Page HTTPS URLs (one per line)" value={bJpegUrls} onChange={(e) => setBJpegUrls(e.target.value)} />

              <label className="row" style={{ fontSize: '0.8rem' }}>
                <input type="checkbox" checked={bSourceVerified} onChange={(e) => setBSourceVerified(e.target.checked)} />
                Source / License verified (I hold rights / lawful public permission)
              </label>

              <div className="grid-2">
                <button type="button" className="btn btn-outline btn-sm" disabled={bCopyrightErrors.length > 0 || !bTitle.trim()} onClick={() => saveBook('draft')}>
                  Save Draft
                </button>
                <button type="button" className="btn btn-primary btn-sm" disabled={bCopyrightErrors.length > 0 || !bTitle.trim()} onClick={() => saveBook('published')}>
                  Publish Book
                </button>
              </div>
            </div>

            <div className="card stack">
              <strong>Books ({state.books.length})</strong>
              {state.books.map((b) => (
                <div key={b.id} className="stack" style={{ borderBottom: '1px solid var(--border)', paddingBottom: 8, gap: 6 }}>
                  <div className="row-between" style={{ flexWrap: 'wrap', gap: 6 }}>
                    <div>
                      <strong style={{ fontSize: '0.86rem' }}>{b.title}</strong>
                      <div className="muted" style={{ fontSize: '0.73rem' }}>{b.shelf} • {b.format}</div>
                    </div>
                    <span className={`badge ${(b.status || 'published') === 'published' ? 'badge-paid' : 'badge-pending'}`}>{b.status || 'published'}</span>
                  </div>
                  <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={async () => {
                        if (b.pdfAssetKey) {
                          const url = await getAssetObjectUrl(b.pdfAssetKey);
                          if (url) { setBPreviewUrl(url); showToast('PDF preview loaded above.'); return; }
                        }
                        if (b.pdfUrl) {
                          openExternalLink({ url: b.pdfUrl, label: b.title, kind: 'external' });
                          return;
                        }
                        showToast(`${b.title} has ${b.samplePages?.length || b.totalPages} readable page(s).`);
                      }}
                    >
                      <Eye size={13} /> Preview
                    </button>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => { setBEditId(b.id); setBTitle(b.title); setBAuthor(b.author); setBShelf(b.shelf); setBFormat(b.format); setBDesc(b.description); setBPdfUrl(b.pdfUrl || ''); setBPdfAssetKey(b.pdfAssetKey); setBSourceVerified(Boolean(b.sourceVerified)); }}><Edit3 size={13} /> Edit/Replace</button>
                    {(b.status || 'published') === 'published' ? (
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => adminSetBookStatus(b.id, 'hidden', 'Hidden by owner')}><EyeOff size={13} /> Takedown</button>
                    ) : (
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => adminSetBookStatus(b.id, 'published')}>Publish</button>
                    )}
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => adminDeleteBook(b.id)}><Trash2 size={13} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CMS-05: AUDIO & VIDEO UPLOAD + AUTO DURATION + LIVE COPYRIGHT BLOCK */}
        {tab === 'media' && (
          <div className="stack">
            <div className="card stack">
              <strong style={{ fontSize: '0.92rem' }}>{mEditId ? 'Edit / Replace Media' : 'Add Audio / Video (Auto Duration + Live Check)'}</strong>

              {mCopyrightErrors.length > 0 && (
                <div className="card" style={{ background: 'var(--danger-soft)', borderColor: 'var(--danger)', color: 'var(--danger)', padding: 10 }}>
                  <div className="row"><ShieldAlert size={18} /><strong>LIVE COPYRIGHT BLOCK ALERT — Upload Blocked</strong></div>
                  {mCopyrightErrors.map((err, i) => <div key={i} style={{ fontSize: '0.78rem', marginTop: 4 }}>{err}</div>)}
                  <div style={{ fontSize: '0.72rem', marginTop: 4 }}>Choose another clean file and this alert will auto-clear.</div>
                </div>
              )}

              <input className="input" placeholder="Title" value={mTitle} onChange={(e) => { setMTitle(e.target.value); setMCopyrightErrors([]); }} />
              <input className="input" placeholder="Speaker / Source" value={mSpeaker} onChange={(e) => { setMSpeaker(e.target.value); setMCopyrightErrors([]); }} />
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

              <label className="btn btn-gold btn-sm" style={{ cursor: 'pointer', width: 'fit-content' }}>
                <Upload size={14} /> Upload MP3 / MP4 from Device
                <input type="file" accept="audio/*,video/*" onChange={handleMediaFileUpload} style={{ display: 'none' }} />
              </label>
              {mAssetLabel && (
                <div className="badge badge-paid">
                  {mAssetLabel} {mDurationLabel ? `• Auto Duration: ${mDurationLabel}` : ''}
                </div>
              )}
              {mPreviewUrl && (
                <div className="card" style={{ background: 'var(--surface-alt)', padding: 8 }}>
                  {mKind === 'audio' ? (
                    <audio controls src={mPreviewUrl} style={{ width: '100%' }} />
                  ) : (
                    <video controls src={mPreviewUrl} style={{ width: '100%', maxHeight: 180, borderRadius: 8 }} />
                  )}
                </div>
              )}

              <input className="input" placeholder="Duration (auto-detected on upload, e.g. 5:20)" value={mDurationLabel} onChange={(e) => setMDurationLabel(e.target.value)} />
              <input className="input" placeholder="Or Cloud Streaming HTTPS URL (.mp3 / .mp4)" value={mStreamUrl} onChange={(e) => setMStreamUrl(e.target.value)} />
              <textarea className="textarea" placeholder="Description" value={mDesc} onChange={(e) => setMDesc(e.target.value)} />

              <label className="row" style={{ fontSize: '0.8rem' }}>
                <input type="checkbox" checked={mSourceVerified} onChange={(e) => setMSourceVerified(e.target.checked)} />
                Source / License verified
              </label>

              <div className="grid-2">
                <button type="button" className="btn btn-outline btn-sm" disabled={mCopyrightErrors.length > 0 || !mTitle.trim()} onClick={() => saveMedia('draft')}>
                  Save Draft
                </button>
                <button type="button" className="btn btn-primary btn-sm" disabled={mCopyrightErrors.length > 0 || !mTitle.trim()} onClick={() => saveMedia('published')}>
                  Publish Media
                </button>
              </div>
            </div>

            <div className="card stack">
              <strong>Media Library ({state.media.length})</strong>
              {state.media.map((m) => (
                <div key={m.id} className="stack" style={{ borderBottom: '1px solid var(--border)', paddingBottom: 8, gap: 6 }}>
                  <div className="row-between" style={{ flexWrap: 'wrap', gap: 6 }}>
                    <div>
                      <strong style={{ fontSize: '0.86rem' }}>{m.title}</strong>
                      <div className="muted" style={{ fontSize: '0.73rem' }}>{m.tab} • {m.kind.toUpperCase()} • {m.durationLabel}</div>
                    </div>
                    <span className={`badge ${(m.status || 'published') === 'published' ? 'badge-paid' : 'badge-pending'}`}>{m.status || 'published'}</span>
                  </div>
                  <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={async () => {
                        if (m.mediaAssetKey) {
                          const url = await getAssetObjectUrl(m.mediaAssetKey);
                          if (url) { setMKind(m.kind); setMPreviewUrl(url); showToast('Loaded in player preview above.'); return; }
                        }
                        if (m.streamUrl) {
                          setMKind(m.kind); setMPreviewUrl(m.streamUrl); showToast('Cloud stream loaded in preview above.'); return;
                        }
                        showToast('No media file attached yet — Edit/Replace to upload.');
                      }}
                    >
                      <Eye size={13} /> Play
                    </button>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => { setMEditId(m.id); setMTitle(m.title); setMSpeaker(m.speaker); setMTab(m.tab); setMKind(m.kind); setMDurationLabel(m.durationLabel); setMDurationSec(m.durationSec); setMStreamUrl(m.streamUrl || ''); setMAssetKey(m.mediaAssetKey); setMDesc(m.description); setMSourceVerified(Boolean(m.sourceVerified)); }}><Edit3 size={13} /> Edit/Replace</button>
                    {(m.status || 'published') === 'published' ? (
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => adminSetMediaStatus(m.id, 'hidden', 'Hidden by owner')}><EyeOff size={13} /> Takedown</button>
                    ) : (
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => adminSetMediaStatus(m.id, 'published')}>Publish</button>
                    )}
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => adminDeleteMedia(m.id)}><Trash2 size={13} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TRACKER CMS */}
        {tab === 'namaz' && (
          <div className="stack">
            <form className="card stack" onSubmit={(e) => {
              e.preventDefault();
              adminAddOrUpdatePrayer({
                id: pId || `prayer-${Date.now()}`, name: pName.trim(), urduName: pUrdu.trim() || pName.trim(),
                category: pCat, rakats: pRakats.trim(), timeWindow: pTime.trim(),
                fayde: { en: pFaydeEn, hi: pFaydeHi, ur: pFaydeUr },
                nuksan: { en: pNuksanEn, hi: pNuksanHi, ur: pNuksanUr },
                verseRef: pRef.trim(), verseArabic: pArabic.trim(),
                verseTranslation: { ur: pVerseUr, en: pVerseEn, hi: pVerseHi },
                points: Number(pPts) || 5,
              });
              setPId(''); setPName(''); setPUrdu(''); setPFaydeEn(''); setPFaydeHi(''); setPFaydeUr('');
              setPNuksanEn(''); setPNuksanHi(''); setPNuksanUr(''); setPRef(''); setPArabic('');
              setPVerseUr(''); setPVerseEn(''); setPVerseHi('');
            }}>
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
                <input className="input" placeholder="Rakats (Muakkadah)" value={pRakats} onChange={(e) => setPRakats(e.target.value)} />
              </div>
              <input className="input" placeholder="Time window" value={pTime} onChange={(e) => setPTime(e.target.value)} />
              <textarea className="textarea" placeholder="Benefits (English)" value={pFaydeEn} onChange={(e) => setPFaydeEn(e.target.value)} required />
              <textarea className="textarea" placeholder="Benefits (Hindi)" value={pFaydeHi} onChange={(e) => setPFaydeHi(e.target.value)} />
              <textarea className="textarea urdu-text" placeholder="فائدے (Urdu)" value={pFaydeUr} onChange={(e) => setPFaydeUr(e.target.value)} />
              <textarea className="textarea" placeholder="Warning (English)" value={pNuksanEn} onChange={(e) => setPNuksanEn(e.target.value)} required />
              <textarea className="textarea" placeholder="Warning (Hindi)" value={pNuksanHi} onChange={(e) => setPNuksanHi(e.target.value)} />
              <textarea className="textarea urdu-text" placeholder="نقصان (Urdu)" value={pNuksanUr} onChange={(e) => setPNuksanUr(e.target.value)} />
              <input className="input" placeholder="Verse Reference" value={pRef} onChange={(e) => setPRef(e.target.value)} required />
              <textarea className="textarea arabic-text" placeholder="Arabic Verse" value={pArabic} onChange={(e) => setPArabic(e.target.value)} />
              <textarea className="textarea urdu-text" placeholder="Urdu Translation" value={pVerseUr} onChange={(e) => setPVerseUr(e.target.value)} />
              <textarea className="textarea" placeholder="English Translation" value={pVerseEn} onChange={(e) => setPVerseEn(e.target.value)} />
              <textarea className="textarea" placeholder="Hindi Translation" value={pVerseHi} onChange={(e) => setPVerseHi(e.target.value)} />
              <button type="submit" className="btn btn-primary btn-block"><Plus size={16} /> Save Entry</button>
            </form>

            <div className="card stack">
              <strong>Entries ({state.prayers.length})</strong>
              {state.prayers.map((p) => (
                <div key={p.id} className="row-between" style={{ borderBottom: '1px solid var(--border)', paddingBottom: 6 }}>
                  <span style={{ fontSize: '0.86rem', fontWeight: 600 }}>{p.name} ({p.urduName})</span>
                  <div className="row">
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => { setPId(p.id); setPName(p.name); setPUrdu(p.urduName); setPCat(p.category); setPRakats(p.rakats); setPTime(p.timeWindow); setPFaydeEn(p.fayde.en); setPFaydeHi(p.fayde.hi); setPFaydeUr(p.fayde.ur); setPNuksanEn(p.nuksan.en); setPNuksanHi(p.nuksan.hi); setPNuksanUr(p.nuksan.ur); setPRef(p.verseRef); setPArabic(p.verseArabic); setPVerseUr(p.verseTranslation.ur); setPVerseEn(p.verseTranslation.en); setPVerseHi(p.verseTranslation.hi); setPPts(String(p.points)); }}><Edit3 size={13} /></button>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => adminDeletePrayer(p.id)}><Trash2 size={13} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ADMOB, TICKER, EDITABLE DISCLAIMER & QR */}
        {tab === 'ads_disclaimer' && (
          <div className="stack">
            <div className="card stack">
              <strong style={{ fontSize: '0.92rem' }}>Editable Legal Disclaimer &amp; Pre-Open Link Notice</strong>
              <label className="row" style={{ fontSize: '0.82rem' }}>
                <input type="checkbox" checked={disclaimerDraft.enabled} onChange={(e) => setDisclaimerDraft({ ...disclaimerDraft, enabled: e.target.checked })} />
                Show disclaimer across app screens
              </label>
              <textarea className="textarea" placeholder="Main Compliance Disclaimer" value={disclaimerDraft.text} onChange={(e) => setDisclaimerDraft({ ...disclaimerDraft, text: e.target.value })} />
              <textarea className="textarea" placeholder="Non-Affiliation Portal Note" value={disclaimerDraft.nonAffiliationText} onChange={(e) => setDisclaimerDraft({ ...disclaimerDraft, nonAffiliationText: e.target.value })} />
              <textarea className="textarea hindi-text" placeholder="Pre-Open External Link Notice (Hindi)" value={disclaimerDraft.linkNoticeHindi} onChange={(e) => setDisclaimerDraft({ ...disclaimerDraft, linkNoticeHindi: e.target.value })} />
              <button type="button" className="btn btn-primary btn-sm" onClick={() => adminUpdateSettings({ disclaimer: disclaimerDraft })}>Save Disclaimer &amp; Link Notice</button>
            </div>

            <div className="card stack">
              <strong style={{ fontSize: '0.92rem' }}>Live AdMob Unit IDs (Copy &amp; Control)</strong>
              <label className="row" style={{ fontSize: '0.82rem' }}>
                <input type="checkbox" checked={adsDraft.bannerEnabled} onChange={(e) => setAdsDraft({ ...adsDraft, bannerEnabled: e.target.checked })} />
                Enable Fixed Bottom Banner Ad
              </label>
              {([
                ['publisherId', 'Publisher ID'],
                ['bannerUnitIdGlobal', 'Live Banner Unit ID'],
                ['interstitialUnitId', 'Interstitial Unit ID'],
                ['rewardedUnitId', 'Rewarded Unit ID'],
              ] as const).map(([key, label]) => (
                <div key={key} className="row">
                  <input className="input" placeholder={label} value={adsDraft[key]} onChange={(e) => setAdsDraft({ ...adsDraft, [key]: e.target.value })} style={{ wordBreak: 'break-all' }} />
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => copyText(adsDraft[key], label)} aria-label={`Copy ${label}`}><Copy size={13} /></button>
                </div>
              ))}
              <button type="button" className="btn btn-primary btn-sm" onClick={() => adminUpdateSettings({ ads: adsDraft })}>Save AdMob IDs</button>
            </div>

            <div className="card stack">
              <strong style={{ fontSize: '0.92rem' }}>TV News Ticker Strip</strong>
              <label className="row" style={{ fontSize: '0.82rem' }}>
                <input type="checkbox" checked={tickerDraft.enabled} onChange={(e) => setTickerDraft({ ...tickerDraft, enabled: e.target.checked })} />
                Show Scrolling Ticker Above Banner
              </label>
              <textarea className="textarea" value={tickerDraft.text} onChange={(e) => setTickerDraft({ ...tickerDraft, text: e.target.value })} />
              <button type="button" className="btn btn-primary btn-sm" onClick={() => adminUpdateSettings({ ticker: tickerDraft })}>Save TV Ticker</button>
            </div>

            <div className="card stack">
              <strong style={{ fontSize: '0.92rem' }}>Optional Owner Support QR (Real Only)</strong>
              <label className="btn btn-gold btn-sm" style={{ cursor: 'pointer', width: 'fit-content' }}>
                <Upload size={14} /> Upload Real QR Image
                <input type="file" accept="image/*" onChange={handleQrUpload} style={{ display: 'none' }} />
              </label>
              <input className="input" placeholder="Or QR Image HTTPS URL" value={supportDraft.qrImageUrl} onChange={(e) => setSupportDraft({ ...supportDraft, qrImageUrl: e.target.value })} />
              <input className="input" placeholder="Support Link HTTPS URL" value={supportDraft.supportUrl} onChange={(e) => setSupportDraft({ ...supportDraft, supportUrl: e.target.value })} />
              <button type="button" className="btn btn-primary btn-sm" onClick={() => adminUpdateSettings({ support: supportDraft })}>Save Owner Support</button>
            </div>
          </div>
        )}

        {/* RULES, 2FA SECURITY, AUTO-CACHE & PIN */}
        {tab === 'rules_backup' && (
          <div className="stack">
            <Admin2FASettings />
            <EmailOtpSettings />

            <div className="card stack">
              <strong style={{ fontSize: '0.92rem' }}>Non-Monetary Progress &amp; Uniform Timer Rules</strong>
              <div className="grid-2">
                <div className="field"><label>Read Timer (sec)</label><input className="input" type="number" value={rulesDraft.readingMinSeconds} onChange={(e) => setRulesDraft({ ...rulesDraft, readingMinSeconds: Number(e.target.value) })} /></div>
                <div className="field"><label>Media Timer (sec)</label><input className="input" type="number" value={rulesDraft.mediaMinSeconds} onChange={(e) => setRulesDraft({ ...rulesDraft, mediaMinSeconds: Number(e.target.value) })} /></div>
                <div className="field"><label>Daily Progress Cap</label><input className="input" type="number" value={rulesDraft.dailyTotalPointsCap} onChange={(e) => setRulesDraft({ ...rulesDraft, dailyTotalPointsCap: Number(e.target.value) })} /></div>
                <div className="field"><label>50-Q Quiz Progress</label><input className="input" type="number" value={rulesDraft.quizComplete50} onChange={(e) => setRulesDraft({ ...rulesDraft, quizComplete50: Number(e.target.value) })} /></div>
              </div>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => adminUpdateSettings({ pointRules: rulesDraft })}>Save Uniform Rules</button>
            </div>

            <div className="card stack">
              <strong style={{ fontSize: '0.92rem' }}><HardDrive size={15} style={{ verticalAlign: 'middle' }} /> Auto-Cache &amp; Cleanup</strong>
              <div className="muted" style={{ fontSize: '0.78rem' }}>Stored: {formatBytes(cacheStats.totalBytes)} • Temp: {formatBytes(cacheStats.tempBytes)}</div>
              <div className="row">
                <input className="input" type="number" min={10} max={2048} value={maxCacheDraft} onChange={(e) => setMaxCacheDraft(e.target.value)} />
                <button type="button" className="btn btn-primary btn-sm" style={{ whiteSpace: 'nowrap' }} onClick={() => adminUpdateSettings({ maxCacheMb: Math.max(10, Number(maxCacheDraft) || 100) })}>Set Max MB</button>
              </div>
              <div className="grid-2">
                <button type="button" className="btn btn-outline btn-sm" onClick={async () => { const { freedBytes } = await clearTemporaryCache(); refreshCache(); showToast(`Cleared ${formatBytes(freedBytes)}.`); }}>Clear Temp Cache</button>
                <button type="button" className="btn btn-danger btn-sm" onClick={adminClearAllProgressData}>Reset Progress/Logs</button>
              </div>
            </div>

            <div className="card stack">
              <strong style={{ fontSize: '0.92rem' }}><ShieldCheck size={15} style={{ verticalAlign: 'middle' }} /> Change Admin User ID / Password</strong>
              <input className="input" type="text" placeholder="New Admin User ID (leave blank to keep current)" value={newAdminUserId} onChange={(e) => setNewAdminUserId(e.target.value)} />
              <input className="input" type="password" placeholder="New Strong Password (8+ chars)" value={newAdminPass} onChange={(e) => setNewAdminPass(e.target.value)} />
              <button
                type="button"
                className="btn btn-emerald btn-sm"
                onClick={async () => {
                  const updates: Partial<typeof state.settings> = {};
                  if (newAdminUserId.trim()) {
                    updates.adminUserId = newAdminUserId.trim();
                  }
                  if (newAdminPass) {
                    if (newAdminPass.length < 8) { showToast('Use at least 8 characters for password.'); return; }
                    updates.adminPasswordHash = await hashAdminPassword(newAdminPass);
                  }
                  if (!updates.adminUserId && !updates.adminPasswordHash) {
                    showToast('Enter a new User ID or Password.');
                    return;
                  }
                  adminUpdateSettings(updates);
                  setNewAdminUserId('');
                  setNewAdminPass('');
                  showToast('Admin credentials updated securely (SHA-256 hashed).');
                }}
              >
                Update Credentials
              </button>
            </div>

            <div className="card stack">
              <strong style={{ fontSize: '0.92rem' }}>CMS Backup Export / Restore</strong>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleExport}><Download size={15} /> Download JSON Backup</button>
              <textarea className="textarea" placeholder="Paste JSON backup…" value={backupText} onChange={(e) => setBackupText(e.target.value)} />
              <button type="button" className="btn btn-primary btn-sm" onClick={() => adminImportBackup(backupText)}><Upload size={15} /> Restore Backup</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
