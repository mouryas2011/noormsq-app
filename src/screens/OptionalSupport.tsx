import React, { useEffect, useState } from 'react';
import { HeartHandshake, ExternalLink, ShieldCheck, Mail, Info } from 'lucide-react';
import { ScreenHeader } from '../components/ScreenHeader';
import { BottomBannerAd } from '../components/BottomBannerAd';
import { useApp } from '../context/AppContext';
import { APP_INFO } from '../constants/theme';
import { getAssetObjectUrl } from '../services/mediaCache';

interface OptionalSupportProps {
  onBack: () => void;
}

export const OptionalSupport: React.FC<OptionalSupportProps> = ({ onBack }) => {
  const { state, toggleTheme } = useApp();
  const { support } = state.settings;
  const [resolvedQr, setResolvedQr] = useState<string | null>(support.qrImageUrl || null);

  useEffect(() => {
    let active = true;
    let revoke: string | null = null;
    if (support.qrAssetKey) {
      getAssetObjectUrl(support.qrAssetKey).then((url) => {
        if (!active) { if (url) URL.revokeObjectURL(url); return; }
        revoke = url;
        setResolvedQr(url || support.qrImageUrl || null);
      });
    } else {
      setResolvedQr(support.qrImageUrl || null);
    }
    return () => {
      active = false;
      if (revoke) URL.revokeObjectURL(revoke);
    };
  }, [support.qrAssetKey, support.qrImageUrl]);

  return (
    <div className="app-shell">
      <ScreenHeader
        title="Support, QR & Rules"
        subtitle="Voluntary upkeep, disclaimer & public overview"
        theme={state.theme}
        onBack={onBack}
        onToggleTheme={toggleTheme}
      />

      <div className="screen-body">
        <div className="card card-emerald stack" style={{ alignItems: 'center', textAlign: 'center', gap: 10 }}>
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: '50%',
              background: 'rgba(200,155,60,0.2)',
              border: '2px solid #C89B3C',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <HeartHandshake size={27} color="#F0CF7B" />
          </div>
          <h2 style={{ margin: 0, fontSize: '1.12rem' }}>Voluntary App Upkeep</h2>
          <span className="badge badge-gold">100% Free • No Obligation</span>
        </div>

        {/* Voluntary Support Disclosure */}
        <div className="card card-gold stack" style={{ gap: 8 }}>
          <p style={{ margin: 0, fontSize: '0.92rem', lineHeight: 1.55, fontWeight: 500 }}>
            &ldquo;{APP_INFO.disclosureText}&rdquo;
          </p>
        </div>

        {/* Owner's Real QR Code Slot (D-13 fix) */}
        <div className="card stack" style={{ alignItems: 'center', textAlign: 'center', gap: 12 }}>
          <strong style={{ fontSize: '0.92rem' }}>Owner Voluntary Support QR / Link</strong>

          {resolvedQr ? (
            <img
              src={resolvedQr}
              alt="Owner Support QR Code"
              style={{ maxWidth: 220, width: '100%', borderRadius: 12, border: '2px solid var(--gold)' }}
            />
          ) : (
            <div
              style={{
                width: '100%',
                padding: '20px 14px',
                borderRadius: 12,
                border: '1.5px dashed var(--gold)',
                background: 'var(--surface-alt)',
                color: 'var(--text-muted)',
                fontSize: '0.82rem',
              }}
            >
              Owner can upload the real QR code image directly from <strong>Admin CMS → Ads, Ticker &amp; Support</strong> anytime.
            </div>
          )}

          {support.supportUrl ? (
            <a href={support.supportUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-block">
              <ExternalLink size={16} />
              <span>{support.linkLabel || 'Open Voluntary Support Link'}</span>
            </a>
          ) : (
            <div className="muted" style={{ fontSize: '0.78rem' }}>
              {support.contactNote}
            </div>
          )}
        </div>

        {/* Exact Mandatory Notice & Compliance Disclaimer (PDF Section 3 छ) */}
        <div className="card stack" style={{ gap: 8, borderColor: 'var(--gold)' }}>
          <div className="row">
            <ShieldCheck size={18} color="#2B664C" />
            <strong style={{ fontSize: '0.9rem' }}>Notice &amp; Compliance Disclaimer</strong>
          </div>
          <p style={{ margin: 0, fontSize: '0.82rem', lineHeight: 1.55, color: 'var(--text)' }}>
            {APP_INFO.complianceDisclaimer}
          </p>
        </div>

        {/* Public Overview & Safety Rules (PDF Section 5) */}
        <div className="card stack" style={{ gap: 6 }}>
          <div className="row">
            <Info size={18} color="#2B664C" />
            <strong style={{ fontSize: '0.9rem' }}>About Noormsq &amp; Safety Rules</strong>
          </div>
          <ul style={{ margin: '4px 0 0', paddingLeft: 18, fontSize: '0.8rem', lineHeight: 1.55, color: 'var(--text-muted)' }}>
            <li>Multi-utility learning platform for students, exam aspirants, businesses, and citizens.</li>
            <li>50-question practice quizzes (ITI, School, PSC, GK, Mock Test) with Appreciation / Participation Cards only (no government degree or job guarantee).</li>
            <li>External portal links (e-Shram, PAN, Aadhaar, Ration Card, Samagra ID) open directly on official websites — Noormsq never collects government IDs or OTPs.</li>
            <li>5-slot business advertising pages &amp; bottom TV ticker (Contact: {APP_INFO.ownerName}, +91 {APP_INFO.ownerMobile}).</li>
          </ul>
          <div className="row muted" style={{ fontSize: '0.78rem', marginTop: 6 }}>
            <Mail size={14} />
            <span>Owner Contact: <strong>{APP_INFO.ownerEmail}</strong> • +91 {APP_INFO.ownerMobile}</span>
          </div>
        </div>
      </div>

      <BottomBannerAd ads={state.settings.ads} unitKey="bannerUnitIdSupport" />
    </div>
  );
};
