import React, { useEffect, useState } from 'react';
import { HeartHandshake, ExternalLink, ShieldCheck, Mail, Info, Phone } from 'lucide-react';
import { ScreenHeader } from '../components/ScreenHeader';
import { BottomBannerAd } from '../components/BottomBannerAd';
import { useApp } from '../context/AppContext';
import { APP_INFO } from '../constants/theme';
import { getAssetObjectUrl } from '../services/mediaCache';

interface OptionalSupportProps {
  onBack: () => void;
}

export const OptionalSupport: React.FC<OptionalSupportProps> = ({ onBack }) => {
  const { state, toggleTheme, openExternalLink } = useApp();
  const { support, disclaimer } = state.settings;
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
        title="Contact & Disclaimer"
        subtitle="Official contact, legal safety & policies"
        theme={state.theme}
        onBack={onBack}
        onToggleTheme={toggleTheme}
      />

      <div className="screen-body">
        {/* Official Owner Contact (D-13 fix: NO fake QR slot!) */}
        <div className="card card-emerald stack" style={{ alignItems: 'center', textAlign: 'center', gap: 8 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: '50%',
              background: 'rgba(200,155,60,0.2)',
              border: '2px solid #C89B3C',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <HeartHandshake size={26} color="#F0CF7B" />
          </div>
          <h2 style={{ margin: 0, fontSize: '1.12rem' }}>{APP_INFO.ownerName}</h2>
          <div style={{ fontSize: '0.82rem', color: '#E3C372' }}>Official App Owner &amp; Content Moderation Contact</div>
          <div className="row" style={{ flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 4 }}>
            <a href={`mailto:${APP_INFO.ownerEmail}`} className="btn btn-gold btn-sm" style={{ textDecoration: 'none' }}>
              <Mail size={14} /> {APP_INFO.ownerEmail}
            </a>
            <a href={`tel:${APP_INFO.ownerMobile}`} className="btn btn-outline btn-sm" style={{ color: '#F7FAF8', borderColor: 'rgba(255,255,255,0.35)', textDecoration: 'none' }}>
              <Phone size={14} /> +91 {APP_INFO.ownerMobile}
            </a>
          </div>
        </div>

        {/* Show real owner QR ONLY if uploaded/configured */}
        {(resolvedQr || support.supportUrl) && (
          <div className="card stack" style={{ alignItems: 'center', textAlign: 'center', gap: 10 }}>
            <strong style={{ fontSize: '0.9rem' }}>Voluntary Owner Support</strong>
            <p className="muted" style={{ margin: 0, fontSize: '0.78rem' }}>{APP_INFO.disclosureText}</p>
            {resolvedQr && (
              <img src={resolvedQr} alt="Owner Support QR" style={{ maxWidth: 220, width: '100%', borderRadius: 12, border: '2px solid var(--gold)' }} />
            )}
            {support.supportUrl && (
              <button
                type="button"
                className="btn btn-primary btn-block"
                onClick={() => openExternalLink({ url: support.supportUrl, label: support.linkLabel || 'Support Link', kind: 'external' })}
              >
                <ExternalLink size={15} /> {support.linkLabel || 'Open Support Link'}
              </button>
            )}
          </div>
        )}

        {/* Editable Disclaimer (Brief v7.4 Section 2) */}
        {disclaimer.enabled && (
          <div className="card card-gold stack" style={{ gap: 8 }}>
            <div className="row">
              <ShieldCheck size={18} color="#2B664C" />
              <strong style={{ fontSize: '0.9rem' }}>Notice &amp; Compliance Disclaimer</strong>
            </div>
            <p style={{ margin: 0, fontSize: '0.81rem', lineHeight: 1.55 }}>{disclaimer.text}</p>
            <div className="divider" />
            <p style={{ margin: 0, fontSize: '0.78rem', lineHeight: 1.5, color: 'var(--text-muted)' }}>
              {disclaimer.nonAffiliationText}
            </p>
            <p style={{ margin: 0, fontSize: '0.78rem', lineHeight: 1.5, color: 'var(--text-muted)' }}>
              {APP_INFO.nonMonetaryNote}
            </p>
          </div>
        )}

        {/* Privacy Policy & Account Deletion Links (with Pre-Open Notice Popup!) */}
        <div className="card stack" style={{ gap: 8 }}>
          <div className="row">
            <Info size={18} color="#2B664C" />
            <strong style={{ fontSize: '0.9rem' }}>Privacy, Data Deletion &amp; Takedown</strong>
          </div>
          <p className="muted" style={{ margin: 0, fontSize: '0.78rem' }}>
            For any copyright concern, content takedown request, or data removal inquiry, contact <strong>{APP_INFO.ownerEmail}</strong>.
          </p>
          <div className="grid-2">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => openExternalLink({ url: APP_INFO.privacyPolicyUrl, label: 'Privacy Policy', kind: 'policy' })}
            >
              <ExternalLink size={13} /> Privacy Policy
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => openExternalLink({ url: APP_INFO.accountDeletionUrl, label: 'Data Deletion', kind: 'deletion' })}
            >
              <ExternalLink size={13} /> Data Deletion
            </button>
          </div>
        </div>
      </div>

      <BottomBannerAd ads={state.settings.ads} unitKey="bannerUnitIdSupport" />
    </div>
  );
};
