import React, { useState } from 'react';
import { KeyRound, UserPlus, LogIn, ShieldCheck } from 'lucide-react';
import { BrandEmblem } from '../components/BrandEmblem';
import { ScreenHeader } from '../components/ScreenHeader';
import { BottomBannerAd } from '../components/BottomBannerAd';
import { useApp } from '../context/AppContext';
import { APP_INFO } from '../constants/theme';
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

  const [mode, setMode] = useState<AuthMode>('register');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');

  const [regName, setRegName] = useState('');
  const [regLoginId, setRegLoginId] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regAge, setRegAge] = useState('20');
  const [regGender, setRegGender] = useState<Gender>('Male');

  const [resetId, setResetId] = useState('');
  const [newPass, setNewPass] = useState('');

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

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();
    const res = resetPassword(resetId, newPass);
    if (!res.ok) setError(res.message);
    else {
      setInfo(res.message);
      setMode('login');
      setLoginId(resetId);
    }
  };

  return (
    <div className="app-shell">
      <ScreenHeader
        title="Noormsq Profile"
        subtitle="Safe local learning profile • Zero ID/OTP"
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
              Create your personal study profile. No government ID, Aadhaar, PAN, or OTP is ever asked or saved.
            </p>
          </div>
        </div>

        <div className="tabs">
          <button className={`tab-btn ${mode === 'register' ? 'active' : ''}`} onClick={() => { setMode('register'); clearAlerts(); }}>
            Create Profile
          </button>
          <button className={`tab-btn ${mode === 'login' ? 'active' : ''}`} onClick={() => { setMode('login'); clearAlerts(); }}>
            Sign In
          </button>
          <button className={`tab-btn ${mode === 'reset' ? 'active' : ''}`} onClick={() => { setMode('reset'); clearAlerts(); }}>
            Reset Password
          </button>
        </div>

        {error && (
          <div className="card" style={{ background: 'var(--danger-soft)', borderColor: 'var(--danger)', color: 'var(--danger)', padding: 10, fontSize: '0.84rem' }}>
            {error}
          </div>
        )}
        {info && (
          <div className="card" style={{ background: 'var(--success-soft)', borderColor: 'var(--success)', color: 'var(--success)', padding: 10, fontSize: '0.84rem' }}>
            {info}
          </div>
        )}

        {mode === 'register' && (
          <form className="card stack" onSubmit={handleRegister}>
            <div className="field">
              <label>Full Name</label>
              <input className="input" value={regName} onChange={(e) => setRegName(e.target.value)} placeholder="Enter your name" required />
            </div>
            <div className="field">
              <label>Login ID (Email or Username)</label>
              <input className="input" value={regLoginId} onChange={(e) => setRegLoginId(e.target.value)} placeholder="yourname or email" required />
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

        {mode === 'login' && (
          <form className="card stack" onSubmit={handleLogin}>
            <div className="field">
              <label>Login ID</label>
              <input className="input" type="text" placeholder="Enter your Login ID" value={loginId} onChange={(e) => setLoginId(e.target.value)} required />
            </div>
            <div className="field">
              <label>Password</label>
              <input className="input" type="password" placeholder="Enter password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <button type="submit" className="btn btn-primary btn-block">
              <LogIn size={17} /> Sign In
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setMode('reset')}>
              <KeyRound size={14} /> Forgot Password?
            </button>
          </form>
        )}

        {mode === 'reset' && (
          <form className="card stack" onSubmit={handleReset}>
            <div className="field">
              <label>Registered Login ID</label>
              <input className="input" value={resetId} onChange={(e) => setResetId(e.target.value)} placeholder="Enter your Login ID" required />
            </div>
            <div className="field">
              <label>New Password (6+ chars)</label>
              <input className="input" type="password" value={newPass} onChange={(e) => setNewPass(e.target.value)} placeholder="Enter new password" required />
            </div>
            <button type="submit" className="btn btn-primary btn-block">
              <KeyRound size={17} /> Update Password
            </button>
          </form>
        )}

        <div className="card card-gold stack">
          <div className="row" style={{ gap: 8 }}>
            <ShieldCheck size={18} color="#C89B3C" />
            <strong style={{ fontSize: '0.88rem' }}>Quick Guest Start (No Sign-Up Needed)</strong>
          </div>
          <p className="muted" style={{ margin: 0, fontSize: '0.78rem' }}>
            Explore all features immediately with a clean, zero-balance local profile. No phone number or OTP required.
          </p>
          <button
            type="button"
            className="btn btn-emerald btn-sm btn-block"
            onClick={() => {
              continueAsLocalLearner();
              onSuccess();
            }}
          >
            Continue Without Sign-Up
          </button>
        </div>

        <div className="row" style={{ justifyContent: 'center', flexWrap: 'wrap', gap: 10 }}>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => openExternalLink({ url: APP_INFO.privacyPolicyUrl, label: 'Privacy Policy', kind: 'policy' })}
          >
            Privacy Policy
          </button>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => openExternalLink({ url: APP_INFO.accountDeletionUrl, label: 'Data Deletion', kind: 'deletion' })}
          >
            Data Deletion Info
          </button>
        </div>
      </div>

      <BottomBannerAd ads={state.settings.ads} unitKey="bannerUnitIdSplashAuth" />
    </div>
  );
};
