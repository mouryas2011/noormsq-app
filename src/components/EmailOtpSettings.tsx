import React, { useState } from 'react';
import { Mail, Send, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { APP_INFO } from '../constants/theme';
import { isEmailOtpConfigured, sendEmailOtp, verifyEmailOtp } from '../services/emailOtp';

export const EmailOtpSettings: React.FC = () => {
  const { state, adminUpdateSettings, showToast } = useApp();
  const [draft, setDraft] = useState(state.settings.emailOtp);
  const [testCode, setTestCode] = useState('');
  const [testSent, setTestSent] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [sending, setSending] = useState(false);

  const configured = isEmailOtpConfigured(draft);

  const handleSave = () => {
    adminUpdateSettings({ emailOtp: draft });
    setStatusMsg({ ok: true, text: 'Email OTP (EmailJS) settings saved.' });
  };

  const handleSendTest = async () => {
    setStatusMsg(null);
    setSending(true);
    adminUpdateSettings({ emailOtp: draft });
    const res = await sendEmailOtp({
      cfg: draft,
      toEmail: APP_INFO.ownerEmail,
      recipientName: APP_INFO.ownerName,
      purpose: 'test',
    });
    setSending(false);
    setStatusMsg({ ok: res.ok, text: res.message });
    if (res.ok) setTestSent(true);
  };

  const handleVerifyTest = async () => {
    const res = await verifyEmailOtp({
      toEmail: APP_INFO.ownerEmail,
      code: testCode,
      purpose: 'test',
    });
    setStatusMsg({ ok: res.ok, text: res.message });
    if (res.ok) {
      setTestSent(false);
      setTestCode('');
      showToast('Real Email OTP verified successfully!');
    }
  };

  return (
    <div className="card card-gold stack" style={{ gap: 10 }}>
      <div className="row-between" style={{ flexWrap: 'wrap', gap: 6 }}>
        <strong style={{ fontSize: '0.94rem' }} className="row">
          <Mail size={17} color="#2B664C" /> Real Email OTP (EmailJS Free Tier)
        </strong>
        <span className={`badge ${configured ? 'badge-paid' : 'badge-pending'}`}>
          {configured ? 'Configured' : 'Setup Required'}
        </span>
      </div>

      <p className="muted" style={{ margin: 0, fontSize: '0.77rem', lineHeight: 1.45 }}>
        Connect your free <strong>emailjs.com</strong> account (200 real emails/month free, no server required) so Reset Password sends a real 6-digit OTP straight to <strong>{APP_INFO.ownerEmail}</strong> &amp; user emails.
      </p>

      <label className="row" style={{ fontSize: '0.82rem' }}>
        <input
          type="checkbox"
          checked={draft.enabled}
          onChange={(e) => setDraft({ ...draft, enabled: e.target.checked })}
        />
        Enable Real Email OTP Delivery
      </label>

      <div className="field">
        <label>EmailJS Service ID</label>
        <input
          className="input"
          placeholder="e.g. service_xxxxxxx"
          value={draft.serviceId}
          onChange={(e) => setDraft({ ...draft, serviceId: e.target.value })}
        />
      </div>
      <div className="field">
        <label>EmailJS Template ID</label>
        <input
          className="input"
          placeholder="e.g. template_xxxxxxx"
          value={draft.templateId}
          onChange={(e) => setDraft({ ...draft, templateId: e.target.value })}
        />
      </div>
      <div className="field">
        <label>EmailJS Public Key</label>
        <input
          className="input"
          placeholder="e.g. your_public_key"
          value={draft.publicKey}
          onChange={(e) => setDraft({ ...draft, publicKey: e.target.value })}
        />
      </div>

      <div className="card" style={{ background: 'var(--surface-alt)', padding: 9, fontSize: '0.72rem', lineHeight: 1.45 }}>
        <strong>EmailJS Template Variables to use:</strong><br />
        To Email: <code>{'{{to_email}}'}</code> • Subject: <code>{'{{app_name}} OTP Code'}</code><br />
        Body: <code>{'Your {{purpose}} OTP is {{passcode}}. Valid for {{expiry_minutes}} minutes.'}</code>
      </div>

      {statusMsg && (
        <div
          className="card"
          style={{
            padding: 9,
            fontSize: '0.78rem',
            background: statusMsg.ok ? 'var(--success-soft)' : 'var(--danger-soft)',
            borderColor: statusMsg.ok ? 'var(--success)' : 'var(--danger)',
            color: statusMsg.ok ? 'var(--success)' : 'var(--danger)',
          }}
        >
          {statusMsg.text}
        </div>
      )}

      <div className="grid-2">
        <button type="button" className="btn btn-primary btn-sm" onClick={handleSave}>
          Save Email OTP Keys
        </button>
        <button type="button" className="btn btn-emerald btn-sm" onClick={handleSendTest} disabled={sending || !configured}>
          <Send size={13} /> {sending ? 'Sending…' : 'Send Test OTP'}
        </button>
      </div>

      {testSent && (
        <div className="row">
          <input
            className="input"
            inputMode="numeric"
            maxLength={6}
            placeholder="Enter 6-digit OTP from email"
            value={testCode}
            onChange={(e) => setTestCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
          />
          <button type="button" className="btn btn-gold btn-sm" onClick={handleVerifyTest}>
            <CheckCircle2 size={14} /> Verify
          </button>
        </div>
      )}
    </div>
  );
};
