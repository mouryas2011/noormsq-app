import React, { useState } from 'react';
import { KeyRound, UserPlus, LogIn, ShieldCheck, Send } from 'lucide-react';
import { BrandEmblem } from '../components/BrandEmblem';
import { ScreenHeader } from '../components/ScreenHeader';
import { BottomBannerAd } from '../components/BottomBannerAd';
import { useApp } from '../context/AppContext';
import { APP_INFO } from '../constants/theme';
import { isEmailOtpConfigured, sendEmailOtp, verifyEmailOtp } from '../services/emailOtp';
import { Gender } from '../types';

type AuthMode = 'login' | 'register' | 'reset';

interface AuthScreenProps {
  onSuccess: () => void;
  onOpenAdmin: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onSuccess, onOpenAdmin }) => {
  const {
    state,
    toggleTheme,
    loginWithCredentials,
    registerUser,
    continueAsLocalLearner,
    resetPassword,
    openExternalLink,
  } = useApp();

  const [mode, setMode] = useState<AuthMode>('login');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');

  const [regName, setRegName] = useState('');
  const [regLoginId, setRegLoginId] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regAge, setRegAge] = useState('20');
  const [regGender, setRegGender] = useState<Gender>('Male');

  // Reset Password with mandatory Real Email OTP Verification
  const [resetEmail, setResetEmail] = useState('');
  const [resetOtpSent, setResetOtpSent] = useState(false);
  const [resetOtpSending, setResetOtpSending] = useState(false);
  const [resetOtpCode, setResetOtpCode] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  const otpReady = isEmailOtpConfigured(state.settings.emailOtp);

  const clearAlerts = () => {
    setError('');
    setInfo('');
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();
    const res = loginWithCredentials(loginId, password);
    if (!res.ok) setError(res.message);
    else onSuccess();
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();
    const res = registerUser({
      name: regName,
      loginId: regLoginId,
      password: regPassword,
      age: Number(regAge) || 20,
      gender: regGender,
    });
    if (!res.ok) setError(res.message);
    else onSuccess();
  };

  const handleSendResetOtp = async () => {
    clearAlerts();
    const clean = resetEmail.trim().toLowerCase();
    const userExists = state.users.some((u) => u.loginId.toLowerCase() === clean);
    if (!userExists) {
      setError('No account found for this email / Login ID.');
      return;
    }
    setResetOtpSending(true);
    const res = await sendEmailOtp({
      cfg: state.settings.emailOtp,
      toEmail: clean,
      recipientName: state.users.find((u) => u.loginId.toLowerCase() === clean)?.name || 'Learner',
      purpose: 'user_reset',
    });
    setResetOtpSending(false);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    setResetOtpSent(true);
    setInfo(res.message);
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();
    if (!resetOtpSent) {
      setError('Tap "Send OTP to Email" and verify the 6-digit code first.');
      return;
    }
    if (newPass.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (newPass !== confirmPass) {
      setError('Passwords do not match.');
      return;
    }
    const verify = await verifyEmailOtp({
      toEmail: resetEmail,
      code: resetOtpCode,
      purpose: 'user_reset',
    });
    if (!verify.ok) {
      setError(verify.message);
      return;
    }
    const res = resetPassword(resetEmail, newPass);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    setInfo('Email OTP verified & password updated! Please sign in.');
    setResetOtpSent(false);
    setResetOtpCode('');
    setNewPass('');
    setConfirmPass('');
    setMode('login');
    setLoginId(resetEmail);
  };

  return (
    <div className="app-shell">
      <ScreenHeader
        title="Noormsq Profile"
        subtitle="Safe learning profile • Email OTP Reset"
        theme={state.theme}
        onToggleTheme={toggleTheme}
        onOpenAdmin={onOpenAdmin}
      />

      <div className="screen-body">
        <div className="card row" style={{ gap: 12 }}>
          <BrandEmblem size={54} />
          <div>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>Welcome to Noormsq</h2>
            <p className="muted" style={{ margin: '2px 0 0', fontSize: '0.8rem' }}>
              Sign in with your password. Password resets strictly require 6-digit Email OTP verification.
            </p>
          </div>
        </div>

        <div className="tabs">
          <button className={`tab-btn ${mode === 'login' ? 'active' : ''}`} onClick={() => { setMode('login'); clearAlerts(); }}>
            Sign In
          </button>
          <button className={`tab-btn ${mode === 'register' ? 'active' : ''}`} onClick={() => { setMode('register'); clearAlerts(); }}>
            Create Profile
          </button>
          <button className={`tab-btn ${mode === 'reset' ? 'active' : ''}`} onClick={() => { setMode('reset'); clearAlerts(); }}>
            Reset (Email OTP)
          </button>
        </div>

        {error && (
          <div className="card" style={{ background: 'var(--danger-soft)', borderColor: 'var(--danger)', color: 'var(--danger)', padding: 10, fontSize: '0.82rem' }}>
            {error}
          </div>
        )}
        {info && (
          <div className="card" style={{ background: 'var(--success-soft)', borderColor: 'var(--success)', color: 'var(--success)', padding: 10, fontSize: '0.82rem' }}>
            {info}
          </div>
        )}

        {mode === 'login' && (
          <form className="card stack" onSubmit={handleLogin}>
            <div className="field">
              <label>Email / Login ID</label>
              <input className="input" type="text" placeholder="Enter your email or Login ID" value={loginId} onChange={(e) => setLoginId(e.target.value)} required />
            </div>
            <div className="field">
              <label>Password</label>
              <input className="input" type="password" placeholder="Enter password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <button type="submit" className="btn btn-primary btn-block">
              <LogIn size={17} /> Sign In
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => { setMode('reset'); clearAlerts(); }}>
              <KeyRound size={14} /> Forgot Password? (Verify via Email OTP)
            </button>
          </form>
        )}

        {mode === 'register' && (
          <form className="card stack" onSubmit={handleRegister}>
            <div className="field">
              <label>Full Name</label>
              <input className="input" value={regName} onChange={(e) => setRegName(e.target.value)} placeholder="Enter your name" required />
            </div>
            <div className="field">
              <label>Email Address (used for Login &amp; OTP Reset)</label>
              <input className="input" type="email" value={regLoginId} onChange={(e) => setRegLoginId(e.target.value)} placeholder="yourname@gmail.com" required />
            </div>
            <div className="grid-2">
              <div className="field">
                <label>Age</label>
                <input className="input" type="number" min={10} max={120} value={regAge} onChange={(e) => setRegAge(e.target.value)} required />
              </div>
              <div className="field">
                <label>Gender</label>
                <select className="select" value={regGender} onChange={(e) => setRegGender(e.target.value as Gender)}>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>
            </div>
            <div className="field">
              <label>Password (6+ characters)</label>
              <input className="input" type="password" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} placeholder="Create password" required />
            </div>
            <button type="submit" className="btn btn-primary btn-block">
              <UserPlus size={17} /> Create Free Profile
            </button>
          </form>
        )}

        {mode === 'reset' && (
          <form className="card stack" onSubmit={handleReset}>
            {!otpReady && (
              <div className="card" style={{ background: 'var(--danger-soft)', borderColor: 'var(--danger)', color: 'var(--danger)', padding: 9, fontSize: '0.78rem' }}>
                Real Email OTP service (EmailJS) is not connected yet. Direct unverified reset is blocked for security. Admin can configure it inside <strong>Admin CMS → Security, 2FA &amp; Cache</strong>.
              </div>
            )}
            <div className="field">
              <label>Registered Email Address</label>
              <div className="row">
                <input
                  className="input"
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="yourname@gmail.com"
                  required
                />
                <button
                  type="button"
                  className="btn btn-gold btn-sm"
                  style={{ whiteSpace: 'nowrap' }}
                  onClick={handleSendResetOtp}
                  disabled={resetOtpSending || !resetEmail.trim()}
                >
                  <Send size={13} /> {resetOtpSending ? 'Sending…' : resetOtpSent ? 'Resend OTP' : 'Send OTP'}
                </button>
              </div>
            </div>
            <div className="field">
              <label>6-Digit Email OTP</label>
              <input
                className="input"
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="Enter 6-digit OTP from email"
                value={resetOtpCode}
                onChange={(e) => setResetOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                disabled={!resetOtpSent}
                required
              />
            </div>
            <div className="field">
              <label>New Password (6+ chars)</label>
              <input className="input" type="password" value={newPass} onChange={(e) => setNewPass(e.target.value)} placeholder="Enter new password" disabled={!resetOtpSent} required />
            </div>
            <div className="field">
              <label>Confirm New Password</label>
              <input className="input" type="password" value={confirmPass} onChange={(e) => setConfirmPass(e.target.value)} placeholder="Re-enter new password" disabled={!resetOtpSent} required />
            </div>
            <button type="submit" className="btn btn-primary btn-block" disabled={!resetOtpSent}>
              <KeyRound size={17} /> Verify Email OTP &amp; Reset Password
            </button>
          </form>
        )}

        <div className="card card-gold stack">
          <div className="row" style={{ gap: 8 }}>
            <ShieldCheck size={18} color="#C89B3C" />
            <strong style={{ fontSize: '0.88rem' }}>Browse Locally (Guest Mode — No Account)</strong>
          </div>
          <p className="muted" style={{ margin: 0, fontSize: '0.78rem' }}>
            Opens a separate offline Guest viewer (does <strong>not</strong> log into any registered account or Admin panel).
          </p>
          <button
            type="button"
            className="btn btn-emerald btn-sm btn-block"
            onClick={() => {
              continueAsLocalLearner();
              onSuccess();
            }}
          >
            Open Guest Viewer
          </button>
        </div>

        <div className="row" style={{ justifyContent: 'center', flexWrap: 'wrap', gap: 10 }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => openExternalLink({ url: APP_INFO.privacyPolicyUrl, label: 'Privacy Policy', kind: 'policy' })}>
            Privacy Policy
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => openExternalLink({ url: APP_INFO.accountDeletionUrl, label: 'Data Deletion', kind: 'deletion' })}>
            Data Deletion Info
          </button>
        </div>
      </div>

      <BottomBannerAd ads={state.settings.ads} unitKey="bannerUnitIdSplashAuth" />
    </div>
  );
};
