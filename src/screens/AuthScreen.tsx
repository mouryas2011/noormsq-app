import React, { useState } from 'react';
import { KeyRound, Smartphone, UserPlus, LogIn, ShieldCheck } from 'lucide-react';
import { BrandEmblem } from '../components/BrandEmblem';
import { ScreenHeader } from '../components/ScreenHeader';
import { BottomBannerAd } from '../components/BottomBannerAd';
import { useApp } from '../context/AppContext';
import { DEMO_USER } from '../constants/seedData';
import { Gender } from '../types';

type AuthMode = 'login' | 'register' | 'otp' | 'reset';

interface AuthScreenProps {
  onSuccess: () => void;
  onOpenAdmin: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onSuccess, onOpenAdmin }) => {
  const {
    state,
    toggleTheme,
    loginWithCredentials,
    loginWithDemo,
    registerUser,
    loginWithOtp,
    resetPassword,
  } = useApp();

  const [mode, setMode] = useState<AuthMode>('login');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  // Login fields
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');

  // Register fields
  const [regName, setRegName] = useState('');
  const [regLoginId, setRegLoginId] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regAge, setRegAge] = useState('24');
  const [regGender, setRegGender] = useState<Gender>('Male');

  // OTP fields
  const [otpMobile, setOtpMobile] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');

  // Reset fields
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
      mobile: regMobile,
      password: regPassword,
      age: Number(regAge) || 24,
      gender: regGender,
    });
    if (!res.ok) setError(res.message);
    else onSuccess();
  };

  const handleSendOtp = () => {
    clearAlerts();
    const digits = otpMobile.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Enter a valid 10-digit mobile number.');
      return;
    }
    setOtpSent(true);
    setInfo(`OTP sent (test/reviewer verification code: ${state.settings.demoOtpCode}). Connect Firebase Phone Auth in production.`);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();
    const res = loginWithOtp(otpMobile, otpCode);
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

  const handleDemo = () => {
    clearAlerts();
    loginWithDemo();
    onSuccess();
  };

  return (
    <div className="app-shell">
      <ScreenHeader
        title="Noormsq Account"
        subtitle="Login, OTP Verification & Reset"
        theme={state.theme}
        onToggleTheme={toggleTheme}
        onOpenAdmin={onOpenAdmin}
      />

      <div className="screen-body">
        <div className="card row" style={{ gap: 12 }}>
          <BrandEmblem size={54} />
          <div>
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Assalamu Alaikum</h2>
            <p className="muted" style={{ margin: '2px 0 0' }}>
              Sign in to access 50-question quizzes, library, daily tracker, and your 20,000-point (₹5) wallet.
            </p>
          </div>
        </div>

        <div className="tabs">
          <button className={`tab-btn ${mode === 'login' ? 'active' : ''}`} onClick={() => { setMode('login'); clearAlerts(); }}>
            Login
          </button>
          <button className={`tab-btn ${mode === 'register' ? 'active' : ''}`} onClick={() => { setMode('register'); clearAlerts(); }}>
            Register
          </button>
          <button className={`tab-btn ${mode === 'otp' ? 'active' : ''}`} onClick={() => { setMode('otp'); clearAlerts(); }}>
            Mobile OTP
          </button>
          <button className={`tab-btn ${mode === 'reset' ? 'active' : ''}`} onClick={() => { setMode('reset'); clearAlerts(); }}>
            Reset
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

        {mode === 'login' && (
          <form className="card stack" onSubmit={handleLogin}>
            <div className="field">
              <label>Login ID or Mobile Number</label>
              <input
                className="input"
                type="text"
                placeholder="e.g. demo@noormsq.app or 9876543210"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label>Password</label>
              <input
                className="input"
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary btn-block">
              <LogIn size={17} /> Sign In
            </button>
            <div className="row-between" style={{ marginTop: 4 }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setMode('otp')}>
                <Smartphone size={14} /> Use Mobile OTP
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setMode('reset')}>
                <KeyRound size={14} /> Forgot Password?
              </button>
            </div>
          </form>
        )}

        {mode === 'register' && (
          <form className="card stack" onSubmit={handleRegister}>
            <div className="field">
              <label>Full Name</label>
              <input className="input" value={regName} onChange={(e) => setRegName(e.target.value)} placeholder="Your full name" required />
            </div>
            <div className="field">
              <label>Login ID (Email or Username)</label>
              <input className="input" value={regLoginId} onChange={(e) => setRegLoginId(e.target.value)} placeholder="name@example.com" required />
            </div>
            <div className="field">
              <label>Mobile Number</label>
              <input className="input" type="tel" value={regMobile} onChange={(e) => setRegMobile(e.target.value)} placeholder="10-digit mobile number" required />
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
              <label>Password (min 6 characters)</label>
              <input className="input" type="password" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} placeholder="Create password" required />
            </div>
            <button type="submit" className="btn btn-primary btn-block">
              <UserPlus size={17} /> Create Free Account
            </button>
          </form>
        )}

        {mode === 'otp' && (
          <form className="card stack" onSubmit={handleVerifyOtp}>
            <div className="field">
              <label>Mobile Number</label>
              <div className="row">
                <input
                  className="input"
                  type="tel"
                  placeholder="10-digit mobile"
                  value={otpMobile}
                  onChange={(e) => setOtpMobile(e.target.value)}
                  required
                />
                <button type="button" className="btn btn-gold btn-sm" style={{ whiteSpace: 'nowrap' }} onClick={handleSendOtp}>
                  Send OTP
                </button>
              </div>
            </div>
            {otpSent && (
              <div className="field">
                <label>Enter 6-Digit OTP</label>
                <input
                  className="input"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder={state.settings.demoOtpCode}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  required
                />
              </div>
            )}
            <button type="submit" className="btn btn-primary btn-block" disabled={!otpSent}>
              <Smartphone size={17} /> Verify OTP &amp; Continue
            </button>
          </form>
        )}

        {mode === 'reset' && (
          <form className="card stack" onSubmit={handleReset}>
            <div className="field">
              <label>Registered Login ID or Mobile</label>
              <input className="input" value={resetId} onChange={(e) => setResetId(e.target.value)} placeholder="e.g. demo@noormsq.app" required />
            </div>
            <div className="field">
              <label>New Password (min 6 chars)</label>
              <input className="input" type="password" value={newPass} onChange={(e) => setNewPass(e.target.value)} placeholder="Enter new password" required />
            </div>
            <button type="submit" className="btn btn-primary btn-block">
              <KeyRound size={17} /> Reset Password
            </button>
          </form>
        )}

        {state.settings.demoLoginEnabled && (
          <div className="card card-gold stack">
            <div className="row-between">
              <div className="row">
                <ShieldCheck size={18} color="#C89B3C" />
                <strong style={{ fontSize: '0.88rem' }}>Quick Demo / Reviewer Login</strong>
              </div>
              <span className="badge badge-gold">Play Review Ready</span>
            </div>
            <p className="muted" style={{ margin: 0, fontSize: '0.78rem' }}>
              ID: <code>{DEMO_USER.loginId}</code> • Pass: <code>{DEMO_USER.password}</code> • OTP Bypass: <code>{state.settings.demoOtpCode}</code>
            </p>
            <button className="btn btn-emerald btn-sm btn-block" onClick={handleDemo}>
              Enter App with Demo Account
            </button>
          </div>
        )}
      </div>

      <BottomBannerAd ads={state.settings.ads} unitKey="bannerUnitIdSplashAuth" />
    </div>
  );
};
