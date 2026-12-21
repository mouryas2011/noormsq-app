import React from 'react';
import { AdConfig, TickerConfig } from '../types';
import { useApp } from '../context/AppContext';

interface BottomBannerAdProps {
  ads: AdConfig;
  unitKey: keyof Omit<AdConfig, 'publisherId' | 'bannerEnabled' | 'bannerUnitIdGlobal' | 'interstitialUnitId' | 'rewardedUnitId'>;
  tickerOverride?: TickerConfig;
}

/**
 * Single dedicated fixed non-overlapping bottom banner slot.
 * Physically sits below the scrollable .screen-body (true 3-zone flex layout)
 * so NO card, text, or button (including Request Deletion) is EVER covered!
 */
export const BottomBannerAd: React.FC<BottomBannerAdProps> = ({ ads, unitKey, tickerOverride }) => {
  const { state } = useApp();
  const ticker = tickerOverride || state.settings.ticker;
  const activeUnitId = ads[unitKey] || ads.bannerUnitIdGlobal;
  const showBanner = ads.bannerEnabled;
  const showTicker = ticker.enabled && ticker.text.trim().length > 0;

  if (!showBanner && !showTicker) return null;

  // Render ONE clean bottom slot: show AdMob Banner when enabled (and Ticker only when banner is disabled OR inside single compact strip)
  const displayLabel = activeUnitId
    ? `Sponsored • Unit: ${activeUnitId}`
    : showTicker
    ? ticker.text
    : 'Sponsored Banner Space (Noormsq)';

  return (
    <div className="bottom-dock" role="complementary" aria-label="Advertisement banner">
      <div className="banner-ad-bar" data-ad-unit={activeUnitId || ''}>
        <span className="ad-badge">AD</span>
        {!activeUnitId && showTicker ? (
          <div className="ticker-track">
            <span className="ticker-text" style={{ animationDuration: `${Math.max(14, ticker.speedSec || 22)}s`, color: '#F4D58D' }}>
              {displayLabel}
            </span>
          </div>
        ) : (
          <span className="ad-slot-text">{displayLabel}</span>
        )}
      </div>
    </div>
  );
};
