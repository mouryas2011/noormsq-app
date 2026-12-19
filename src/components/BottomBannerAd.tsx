import React from 'react';
import { AdConfig } from '../types';

interface BottomBannerAdProps {
  ads: AdConfig;
  unitKey: keyof Omit<AdConfig, 'publisherId' | 'bannerEnabled'>;
}

export const BottomBannerAd: React.FC<BottomBannerAdProps> = ({ ads, unitKey }) => {
  if (!ads.bannerEnabled) return null;
  const unitId = ads[unitKey];
  const label = unitId
    ? `Banner Ad Active (${unitId.slice(0, 18)}${unitId.length > 18 ? '…' : ''}) — Safe-Mode Non-Intrusive Strip`
    : 'Noormsq Safe-Mode Banner Ad Slot • Owner-configurable Ad Unit ID in Admin Panel • Zero Accidental-Click Spacing';

  return (
    <div className="banner-ad-bar" role="complementary" aria-label="Advertisement banner">
      <span className="ad-badge">AD</span>
      <div className="ad-marquee-wrap">
        <span className="ad-marquee">{label}</span>
      </div>
    </div>
  );
};
