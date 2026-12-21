import React, { useEffect, useState } from 'react';
import { Megaphone, MapPin, Phone, FileText, ExternalLink, Calendar, User } from 'lucide-react';
import { ScreenHeader } from '../components/ScreenHeader';
import { BottomBannerAd } from '../components/BottomBannerAd';
import { useApp } from '../context/AppContext';
import { APP_INFO } from '../constants/theme';
import { getAssetObjectUrl } from '../services/mediaCache';
import { SponsoredSlot } from '../types';

interface SponsoredAdsProps {
  onBack: () => void;
}

export const SponsoredAds: React.FC<SponsoredAdsProps> = ({ onBack }) => {
  const { state, toggleTheme, openExternalLink } = useApp();
  const [selectedNum, setSelectedNum] = useState<1 | 2 | 3 | 4 | 5>(1);
  const slot: SponsoredSlot =
    state.sponsoredSlots.find((s) => s.slotNumber === selectedNum) || state.sponsoredSlots[0];

  const [posterSrc, setPosterSrc] = useState<string | null>(null);
  const [brochureSrc, setBrochureSrc] = useState<string | null>(null);
  const [promoSrc, setPromoSrc] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const revokes: string[] = [];
    const resolve = async (key?: string, url?: string, setter?: (v: string | null) => void) => {
      if (key) {
        const obj = await getAssetObjectUrl(key);
        if (!active) { if (obj) URL.revokeObjectURL(obj); return; }
        if (obj) { revokes.push(obj); setter?.(obj); return; }
      }
      setter?.(url || null);
    };
    resolve(slot.posterAssetKey, slot.posterUrl, setPosterSrc);
    resolve(slot.brochureAssetKey, slot.brochurePdfUrl, setBrochureSrc);
    resolve(slot.mediaPromoAssetKey, slot.mediaPromoUrl, setPromoSrc);
    return () => {
      active = false;
      revokes.forEach((r) => URL.revokeObjectURL(r));
    };
  }, [slot]);

  const phoneDigits = slot.phoneOrWhatsapp.replace(/\D/g, '');
  const waHref = phoneDigits ? `https://wa.me/${phoneDigits.length === 10 ? '91' + phoneDigits : phoneDigits}` : '';

  return (
    <div className="app-shell">
      <ScreenHeader
        title="5-Slot Business Ads"
        subtitle="Sponsored advertiser profile cards"
        theme={state.theme}
        onBack={onBack}
        onToggleTheme={toggleTheme}
      />

      <div className="screen-body">
        <div className="tabs">
          {state.sponsoredSlots.map((s) => (
            <button key={s.slotNumber} className={`tab-btn ${selectedNum === s.slotNumber ? 'active' : ''}`} onClick={() => setSelectedNum(s.slotNumber)}>
              Slot {s.slotNumber}
            </button>
          ))}
        </div>

        <div className="card stack" style={{ borderColor: 'var(--gold)', gap: 12 }}>
          <div className="row-between" style={{ flexWrap: 'wrap', gap: 6 }}>
            <span className="badge badge-gold">Sponsored / Ad • Slot {slot.slotNumber}</span>
            <span className={`badge ${slot.active && slot.status !== 'hidden' ? 'badge-paid' : 'badge-rejected'}`}>
              {slot.active && slot.status !== 'hidden' ? 'Active' : 'Hidden'}
            </span>
          </div>

          {!slot.active || slot.status === 'hidden' ? (
            <div className="empty-state">This sponsored slot is currently hidden by the administrator.</div>
          ) : (
            <>
              {posterSrc && (
                <img
                  src={posterSrc}
                  alt={slot.businessName}
                  loading="lazy"
                  style={{ width: '100%', maxHeight: 280, objectFit: 'cover', borderRadius: 12, border: '1px solid var(--border)' }}
                />
              )}

              <div>
                <h2 style={{ margin: 0, fontSize: '1.14rem', wordBreak: 'break-word' }}>{slot.businessName}</h2>
                <div className="muted" style={{ fontWeight: 600, fontSize: '0.82rem', color: 'var(--forest)', wordBreak: 'break-word' }}>
                  {slot.categoryLabel}
                </div>
              </div>

              <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.5, wordBreak: 'break-word', overflowWrap: 'anywhere' }}>{slot.description}</p>

              {promoSrc && (
                <div className="card" style={{ background: 'var(--surface-alt)', padding: 10 }}>
                  <div className="muted" style={{ fontSize: '0.72rem', fontWeight: 700, marginBottom: 6 }}>
                    Sponsored {slot.mediaPromoKind === 'audio' ? 'Audio' : 'Video'} Promo
                  </div>
                  {slot.mediaPromoKind === 'audio' ? (
                    <audio controls preload="metadata" src={promoSrc} style={{ width: '100%' }} />
                  ) : (
                    <video controls playsInline preload="metadata" src={promoSrc} style={{ width: '100%', borderRadius: 10, maxHeight: 220 }} />
                  )}
                </div>
              )}

              {brochureSrc && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm btn-block"
                  onClick={() => openExternalLink({ url: brochureSrc, label: `${slot.businessName} Brochure`, kind: 'external' })}
                >
                  <FileText size={15} /> View PDF Brochure / Catalog
                </button>
              )}

              <div className="divider" />

              <div className="stack" style={{ gap: 6, fontSize: '0.84rem', wordBreak: 'break-word', overflowWrap: 'anywhere' }}>
                <div className="row" style={{ alignItems: 'flex-start' }}><MapPin size={15} color="#2B664C" style={{ flexShrink: 0, marginTop: 2 }} /><span>{slot.address}</span></div>
                <div className="row" style={{ alignItems: 'flex-start' }}><User size={15} color="#2B664C" style={{ flexShrink: 0, marginTop: 2 }} /><span>Contact: <strong>{slot.contactPerson}</strong></span></div>
                <div className="row" style={{ alignItems: 'flex-start' }}><Calendar size={15} color="#2B664C" style={{ flexShrink: 0, marginTop: 2 }} /><span>Validity: {slot.validityLabel}</span></div>
              </div>

              <div className="grid-2">
                {phoneDigits && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => openExternalLink({ url: `tel:${phoneDigits}`, label: slot.contactPerson, kind: 'external' })}
                  >
                    <Phone size={15} /> Call {slot.phoneOrWhatsapp}
                  </button>
                )}
                {waHref && (
                  <button
                    type="button"
                    className="btn btn-gold btn-sm"
                    onClick={() => openExternalLink({ url: waHref, label: `${slot.businessName} WhatsApp`, kind: 'social' })}
                  >
                    <Megaphone size={15} /> WhatsApp
                  </button>
                )}
              </div>

              <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
                {slot.facebookUrl && (
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => openExternalLink({ url: slot.facebookUrl!, label: 'Facebook', kind: 'social' })}>
                    <ExternalLink size={13} /> Facebook
                  </button>
                )}
                {slot.instagramUrl && (
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => openExternalLink({ url: slot.instagramUrl!, label: 'Instagram', kind: 'social' })}>
                    <ExternalLink size={13} /> Instagram
                  </button>
                )}
                {slot.youtubeUrl && (
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => openExternalLink({ url: slot.youtubeUrl!, label: 'YouTube', kind: 'social' })}>
                    <ExternalLink size={13} /> YouTube
                  </button>
                )}
                {slot.websiteUrl && (
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => openExternalLink({ url: slot.websiteUrl!, label: 'Website', kind: 'external' })}>
                    <ExternalLink size={13} /> Website
                  </button>
                )}
              </div>
            </>
          )}
        </div>

        <div className="card card-gold" style={{ fontSize: '0.8rem', textAlign: 'center' }}>
          For sponsored listing inquiries, contact <strong>{APP_INFO.ownerName} (+91 {APP_INFO.ownerMobile})</strong> • {APP_INFO.ownerEmail}
        </div>
      </div>

      <BottomBannerAd ads={state.settings.ads} unitKey="bannerUnitIdAds" />
    </div>
  );
};
