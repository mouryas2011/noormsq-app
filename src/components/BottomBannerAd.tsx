import React from 'react';
import { AdConfig, TickerConfig } from '../types';
import { useApp } from '../context/AppContext';

interface BottomBannerAdProps {
  ads: AdConfig;
  unitKey: keyof Omit<AdConfig, 'publisherId' | 'bannerEnabled' | 'bannerUnitIdGlobal' | 'interstitialUnitId' | 'rewardedUnitId'>;
  tickerOverride?: TickerConfig;
}

export const BottomBannerAd: React.FC<BottomBannerAdProps> = ({ ads, unitKey, tickerOverride }) => {
  const { state } = useApp();
  const ticker = tickerOverride || state.settings.ticker;
  const showBanner = ads.bannerEnabled;
  const showTicker = ticker.enabled && ticker.text.trim().length > 0;

  if (!showBanner && !showTicker) return null;

  const activeUnitId = ads[unitKey] || ads.bannerUnitIdGlobal;
  const adText = activeUnitId
    ? `Sponsored Banner • AdMob Unit: ${activeUnitId.slice(0, 22)}${activeUnitId.length > 22 ? '…' : ''}`
    : 'Noormsq Reserved Ad Banner Space • Connect Live AdMob Unit ID in Admin CMS';

  return (
    <div className="bottom-dock" role="complementary" aria-label="Announcements and Advertisement">
      {showTicker && (
        <div className="ticker-bar" aria-label="Business advertisement ticker">
          <span className="ticker-label">AD INFO</span>
          <div className="ticker-track">
            <span
              className="ticker-text"
              style={{ animationDuration: `${Math.max(12, ticker.speedSec || 22)}s` }}
            >
              {ticker.text}
            </span>
          </div>
        </div>
      )}

      {showBanner && (
        <div className="banner-ad-bar" data-ad-unit={activeUnitId || ''}>
          <span className="ad-badge">AD</span>
          <span className="ad-slot-text">{adText}</span>
        </div>
      )}
    </div>
  );
};
