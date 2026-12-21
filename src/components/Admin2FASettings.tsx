import React, { useState } from 'react';
import QRCode from 'qrcode';
import { ShieldCheck, KeyRound, Copy, Download, ShieldOff, RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { APP_INFO } from '../constants/theme';
import {
  buildOtpAuthUri,
  formatSecretGrouped,
  generateBase32Secret,
  generateRecoveryCodes,
  hashAdminPassword,
  hashRecoveryCode,
  verifyTotpCode,
} from '../services/totp';

export const Admin2FASettings: React.FC = () => {
  const { state, adminUpdateSettings, showToast } = useApp();
  const { admin2FA } = state.settings;

  // Setup wizard state
  const [setupSecret, setSetupSecret] = useState('');
  const [setupQrDataUrl, setSetupQrDataUrl] = useState('');
  const [confirmCode, setConfirmCode] = useState('');
  const [setupError, setSetupError] = useState('');

  // Freshly generated recovery codes (shown once right after enable/regenerate!)
  const [visibleCodes, setVisibleCodes] = useState<string[]>([]);

  // Disable / regenerate verification state
  const [manageAction, setManageAction] = useState<'none' | 'disable' | 'regen'>('none');
  const [verifyPass, setVerifyPass] = useState('');
  const [verifyCode, setVerifyCode] = useState('');
  const [manageError, setManageError] = useState('');

  const startSetup = async () => {
    setSetupError('');
    setVisibleCodes([]);
    const secret = generateBase32Secret(20);
    const uri = buildOtpAuthUri(secret, APP_INFO.ownerEmail, 'Noormsq Admin');
    try {
      const dataUrl = await QRCode.toDataURL(uri, {
        width: 240,
        margin: 2,
        color: { dark: '#163D2D', light: '#FFFFFF' },
      });
      setSetupSecret(secret);
      setSetupQrDataUrl(dataUrl);
      setConfirmCode('');
    } catch {
      setSetupError('Could not render QR code locally. Use manual key below.');
      setSetupSecret(secret);
    }
  };

  const handleConfirmEnable = async (e: React.FormEvent) => {
    e.preventDefault();
    setSetupError('');
    const ok = await verifyTotpCode(setupSecret, confirmCode, 1);
    if (!ok) {
      setSetupError('Invalid 6-digit code. Check your Authenticator app time & try again.');
      return;
    }
    const rawCodes = generateRecoveryCodes(8);
    const hashes = await Promise.all(rawCodes.map((c) => hashRecoveryCode(c)));
    adminUpdateSettings({
      admin2FA: {
        enabled: true,
        secret: setupSecret,
        recoveryCodeHashes: hashes,
        enabledAt: new Date().toISOString(),
      },
    });
    setVisibleCodes(rawCodes);
    setSetupSecret('');
    setSetupQrDataUrl('');
    setConfirmCode('');
    showToast('2FA enabled! Save your 8 recovery codes securely.');
  };

  const verifyOwnerAction = async (): Promise<boolean> => {
    const inputHash = await hashAdminPassword(verifyPass);
    if (inputHash !== state.settings.adminPasswordHash) {
      setManageError('Incorrect Admin Password.');
      return false;
    }
    const totpOk = await verifyTotpCode(admin2FA.secret, verifyCode, 1);
    if (totpOk) return true;
    const codeHash = await hashRecoveryCode(verifyCode);
    if (admin2FA.recoveryCodeHashes.includes(codeHash)) return true;
    setManageError('Invalid 6-digit Authenticator code or recovery code.');
    return false;
  };

  const handleManageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setManageError('');
    const ok = await verifyOwnerAction();
    if (!ok) return;

    if (manageAction === 'disable') {
      adminUpdateSettings({
        admin2FA: { enabled: false, secret: '', recoveryCodeHashes: [] },
      });
      setVisibleCodes([]);
      setManageAction('none');
      setVerifyPass('');
      setVerifyCode('');
      showToast('Two-Factor Authentication disabled.');
      return;
    }

    if (manageAction === 'regen') {
      const rawCodes = generateRecoveryCodes(8);
      const hashes = await Promise.all(rawCodes.map((c) => hashRecoveryCode(c)));
      adminUpdateSettings({
        admin2FA: {
          ...admin2FA,
          recoveryCodeHashes: hashes,
        },
      });
      setVisibleCodes(rawCodes);
      setManageAction('none');
      setVerifyPass('');
      setVerifyCode('');
      showToast('New recovery codes generated. Save them safely.');
    }
  };

  const copyCodes = () => {
    navigator.clipboard?.writeText(visibleCodes.join('\n'))
      .then(() => showToast('Recovery codes copied!'))
      .catch(() => showToast('Copy failed — please download file.'));
  };

  const downloadCodes = () => {
    const content = [
      'NOORMSQ ADMIN — ONE-TIME 2FA RECOVERY CODES',
      `Owner: ${APP_INFO.ownerName} (${APP_INFO.ownerEmail})`,
      `Generated: ${new Date().toLocaleString('en-IN')}`,
      'Each code can be used ONCE if you lose your Authenticator app.',
      '',
      ...visibleCodes.map((c, i) => `${i + 1}. ${c}`),
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'noormsq-admin-2fa-recovery-codes.txt';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Recovery codes file downloaded.');
  };

  return (
    <div className="card card-gold stack" style={{ gap: 10 }}>
      <div className="row-between" style={{ flexWrap: 'wrap', gap: 6 }}>
        <strong style={{ fontSize: '0.94rem' }} className="row">
          <ShieldCheck size={17} color="#2B664C" /> Two-Factor Authentication (2FA)
        </strong>
        <span className={`badge ${admin2FA.enabled ? 'badge-paid' : 'badge-pending'}`}>
          {admin2FA.enabled ? 'Enabled (TOTP)' : 'Disabled'}
        </span>
      </div>

      <p className="muted" style={{ margin: 0, fontSize: '0.78rem', lineHeight: 1.45 }}>
        Protects the Owner Admin CMS with a 6-digit rotating code (RFC 6238 TOTP) using <strong>Google Authenticator</strong>, <strong>Microsoft Authenticator</strong>, or <strong>Authy</strong> — works 100% offline with zero SMS cost.
      </p>

      {/* Show newly generated recovery codes ONCE */}
      {visibleCodes.length > 0 && (
        <div className="card stack" style={{ background: 'var(--surface-alt)', borderColor: 'var(--gold)', gap: 8 }}>
          <strong style={{ fontSize: '0.84rem', color: 'var(--danger)' }}>
            Save These 8 One-Time Recovery Codes Now!
          </strong>
          <div className="muted" style={{ fontSize: '0.72rem' }}>
            They are stored only as SHA-256 hashes and will NOT be shown again after you leave this tab.
          </div>
          <div className="grid-2" style={{ fontFamily: 'monospace', fontSize: '0.84rem', fontWeight: 700 }}>
            {visibleCodes.map((c) => (
              <div key={c} style={{ background: 'var(--surface)', padding: '6px 8px', borderRadius: 7, border: '1px solid var(--border)', textAlign: 'center' }}>
                {c}
              </div>
            ))}
          </div>
          <div className="grid-2">
            <button type="button" className="btn btn-outline btn-sm" onClick={copyCodes}><Copy size={13} /> Copy All</button>
            <button type="button" className="btn btn-primary btn-sm" onClick={downloadCodes}><Download size={13} /> Download .txt</button>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setVisibleCodes([])}>
            I Have Saved My Codes
          </button>
        </div>
      )}

      {/* When Disabled: Setup Button / Wizard */}
      {!admin2FA.enabled && !setupSecret && (
        <button type="button" className="btn btn-emerald btn-block" onClick={startSetup}>
          <KeyRound size={16} /> Enable Admin 2FA (Authenticator App)
        </button>
      )}

      {!admin2FA.enabled && setupSecret && (
        <form className="card stack" style={{ background: 'var(--surface-alt)', gap: 10 }} onSubmit={handleConfirmEnable}>
          <strong style={{ fontSize: '0.86rem' }}>Step 1: Scan QR Code in Authenticator App</strong>
          {setupQrDataUrl && (
            <img
              src={setupQrDataUrl}
              alt="Admin 2FA TOTP QR Code"
              style={{ width: 200, height: 200, margin: '0 auto', borderRadius: 12, border: '2px solid var(--gold)', background: '#fff', padding: 6 }}
            />
          )}
          <div style={{ fontSize: '0.75rem', textAlign: 'center' }}>
            <div className="muted">Or enter manual setup key:</div>
            <div style={{ fontFamily: 'monospace', fontWeight: 700, letterSpacing: '0.06em', marginTop: 2, wordBreak: 'break-word' }}>
              {formatSecretGrouped(setupSecret)}
            </div>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ marginTop: 6 }}
              onClick={() => navigator.clipboard?.writeText(setupSecret).then(() => showToast('Setup key copied!'))}
            >
              <Copy size={12} /> Copy Key
            </button>
          </div>

          <div className="divider" />
          <strong style={{ fontSize: '0.86rem' }}>Step 2: Enter 6-Digit Code to Verify &amp; Activate</strong>
          {setupError && <div style={{ color: 'var(--danger)', fontSize: '0.78rem', fontWeight: 600 }}>{setupError}</div>}
          <input
            className="input"
            type="text"
            inputMode="numeric"
            maxLength={6}
            placeholder="000000"
            value={confirmCode}
            onChange={(e) => setConfirmCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            style={{ textAlign: 'center', fontSize: '1.2rem', letterSpacing: '0.28em', fontWeight: 700 }}
            required
          />
          <div className="grid-2">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => { setSetupSecret(''); setSetupQrDataUrl(''); }}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm">
              Verify &amp; Activate 2FA
            </button>
          </div>
        </form>
      )}

      {/* When Enabled: Info + Regenerate / Disable controls */}
      {admin2FA.enabled && (
        <div className="stack" style={{ gap: 8 }}>
          <div className="muted" style={{ fontSize: '0.76rem' }}>
            Remaining one-time recovery codes: <strong>{admin2FA.recoveryCodeHashes.length}</strong>
            {admin2FA.enabledAt ? ` • Activated: ${new Date(admin2FA.enabledAt).toLocaleDateString('en-IN')}` : ''}
          </div>

          {manageAction === 'none' ? (
            <div className="grid-2">
              <button type="button" className="btn btn-outline btn-sm" onClick={() => { setManageAction('regen'); setManageError(''); }}>
                <RefreshCw size={13} /> New Recovery Codes
              </button>
              <button type="button" className="btn btn-danger btn-sm" onClick={() => { setManageAction('disable'); setManageError(''); }}>
                <ShieldOff size={13} /> Disable 2FA
              </button>
            </div>
          ) : (
            <form className="card stack" style={{ background: 'var(--surface-alt)', gap: 8 }} onSubmit={handleManageSubmit}>
              <strong style={{ fontSize: '0.84rem' }}>
                {manageAction === 'disable' ? 'Confirm Disable 2FA' : 'Confirm Regenerate Recovery Codes'}
              </strong>
              {manageError && <div style={{ color: 'var(--danger)', fontSize: '0.78rem', fontWeight: 600 }}>{manageError}</div>}
              <input className="input" type="password" placeholder="Current Admin Password" value={verifyPass} onChange={(e) => setVerifyPass(e.target.value)} required />
              <input className="input" placeholder="6-digit TOTP code or Recovery Code" value={verifyCode} onChange={(e) => setVerifyCode(e.target.value)} required />
              <div className="grid-2">
                <button type="button" className="btn btn-outline btn-sm" onClick={() => { setManageAction('none'); setVerifyPass(''); setVerifyCode(''); }}>
                  Cancel
                </button>
                <button type="submit" className={`btn btn-sm ${manageAction === 'disable' ? 'btn-danger' : 'btn-primary'}`}>
                  Confirm
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
};
