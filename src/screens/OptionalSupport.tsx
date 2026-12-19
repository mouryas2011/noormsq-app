import React from 'react';
import { HeartHandshake, ExternalLink, ShieldCheck, Mail } from 'lucide-react';
import { ScreenHeader } from '../components/ScreenHeader';
import { BottomBannerAd } from '../components/BottomBannerAd';
import { useApp } from '../context/AppContext';
import { APP_INFO } from '../constants/theme';

interface OptionalSupportProps {
  onBack: () => void;
}

export const OptionalSupport: React.FC<OptionalSupportProps> = ({ onBack }) => {
  const { state, toggleTheme } = useApp();
  const { support } = state.settings;

  return (
    <div className="app-shell">
      <ScreenHeader
        title="Optional Support"
        subtitle="Voluntary upkeep — 100% free app"
        theme={state.theme}
        onBack={onBack}
        onToggleTheme={toggleTheme}
      />

      <div className="screen-body">
        <div className="card card-emerald stack" style={{ alignItems: 'center', textAlign: 'center', gap: 10 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              background: 'rgba(200,155,60,0.2)',
              border: '2px solid #C89B3C',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <HeartHandshake size={28} color="#F0CF7B" />
          </div>
          <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Voluntary App Upkeep</h2>
          <span className="badge badge-gold">No Obligation • Zero Restriction</span>
        </div>

        {/* Exact Mandatory English Disclosure Text from Blueprint */}
        <div className="card card-gold stack" style={{ gap: 10 }}>
          <p
            style={{
              margin: 0,
              fontSize: '0.94rem',
              lineHeight: 1.6,
              fontWeight: 500,
            }}
          >
            &ldquo;{APP_INFO.disclosureText}&rdquo;
          </p>
        </div>

        {/* Admin-Configurable Support Link / QR Placeholder */}
        <div className="card stack" style={{ alignItems: 'center', textAlign: 'center', gap: 12 }}>
          <strong style={{ fontSize: '0.92rem' }}>Support Link / QR Slot</strong>

          {support.qrImageUrl ? (
            <img
              src={support.qrImageUrl}
              alt="Optional Support QR"
              style={{ maxWidth: 200, borderRadius: 12, border: '1px solid var(--border)' }}
            />
          ) : (
            <div
              style={{
                width: '100%',
                padding: '22px 14px',
                borderRadius: 12,
                border: '1.5px dashed var(--gold)',
                background: 'var(--surface-alt)',
                color: 'var(--text-muted)',
                fontSize: '0.82rem',
              }}
            >
              No hardcoded bank account numbers, IFSC codes, QR codes, or GST numbers are included in this build.
              <br />
              <span style={{ fontSize: '0.75rem' }}>
                The app owner can dynamically add an optional support link or QR URL inside the Admin Panel anytime.
              </span>
            </div>
          )}

          {support.supportUrl ? (
            <a
              href={support.supportUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary btn-block"
            >
              <ExternalLink size={16} />
              <span>{support.linkLabel || 'Open Voluntary Support Link'}</span>
            </a>
          ) : (
            <div className="muted" style={{ fontSize: '0.78rem' }}>
              {support.contactNote}
            </div>
          )}
        </div>

        <div className="card stack" style={{ gap: 6 }}>
          <div className="row">
            <ShieldCheck size={18} color="#2B664C" />
            <strong style={{ fontSize: '0.88rem' }}>Compliance Guarantee</strong>
          </div>
          <p className="muted" style={{ margin: 0, fontSize: '0.8rem' }}>
            All prayers, books, audio/video streams, and reward features remain completely accessible whether or not you contribute.
          </p>
          <div className="row muted" style={{ fontSize: '0.78rem', marginTop: 4 }}>
            <Mail size={14} />
            <span>Owner Contact: <strong>{APP_INFO.ownerEmail}</strong></span>
          </div>
        </div>
      </div>

      <BottomBannerAd ads={state.settings.ads} unitKey="bannerUnitIdSupport" />
    </div>
  );
};
