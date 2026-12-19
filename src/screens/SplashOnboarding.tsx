import React, { useState } from 'react';
import { Bell, ShieldCheck, ArrowRight } from 'lucide-react';
import { BrandEmblem } from '../components/BrandEmblem';
import { BottomBannerAd } from '../components/BottomBannerAd';
import { useApp } from '../context/AppContext';
import { requestNotificationPermissionOnly } from '../services/notifications';
import { APP_INFO } from '../constants/theme';

interface SplashOnboardingProps {
  onContinue: () => void;
}

export const SplashOnboarding: React.FC<SplashOnboardingProps> = ({ onContinue }) => {
  const { state, completeOnboarding, showToast } = useApp();
  const [requesting, setRequesting] = useState(false);

  const handleAllowNotifications = async () => {
    setRequesting(true);
    const result = await requestNotificationPermissionOnly();
    setRequesting(false);
    if (result === 'granted') {
      showToast('Daily Namaz notification reminders enabled.');
    } else if (result === 'denied') {
      showToast('You can enable notifications later in device settings.');
    } else {
      showToast('Ready to continue — notification reminders set.');
    }
    completeOnboarding(result === 'granted');
    onContinue();
  };

  const handleSkip = () => {
    completeOnboarding(false);
    onContinue();
  };

  return (
    <div className="app-shell" style={{ background: 'linear-gradient(180deg, #163D2D 0%, #0F2C20 100%)', color: '#F7FAF8' }}>
      <div
        className="screen-body"
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
          paddingTop: 40,
          gap: 18,
        }}
      >
        <BrandEmblem size={108} />

        <div>
          <h1 style={{ margin: '6px 0 4px', fontSize: '2rem', letterSpacing: '0.06em', color: '#F7FAF8' }}>
            {APP_INFO.name.toUpperCase()}
          </h1>
          <p style={{ margin: 0, color: '#E3C372', fontSize: '0.92rem', fontWeight: 600 }}>
            Quizzes, Library, Portal Links &amp; Utility
          </p>
          <p style={{ margin: '10px auto 0', maxWidth: 320, color: '#D3E2D8', fontSize: '0.84rem', lineHeight: 1.5 }}>
            Practice 50-question quizzes (ITI, School, PSC, GK &amp; Mock Tests), open useful official portals directly, explore books &amp; media, and track daily goals in one fast app.
          </p>
        </div>

        <div
          style={{
            width: '100%',
            maxWidth: 340,
            background: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid rgba(200, 155, 60, 0.55)',
            borderRadius: 16,
            padding: 16,
            textAlign: 'left',
          }}
        >
          <div className="row" style={{ marginBottom: 8 }}>
            <Bell size={20} color="#C89B3C" />
            <strong style={{ fontSize: '0.92rem' }}>Single Safe-Mode Permission</strong>
          </div>
          <p style={{ margin: 0, fontSize: '0.8rem', color: '#D7E5DC', lineHeight: 1.45 }}>
            Noormsq requests <strong>only Notification permission</strong> (<code>POST_NOTIFICATIONS</code>) for daily namaz &amp; reminder alerts.
          </p>
          <div className="row" style={{ marginTop: 10, gap: 6, color: '#B7D4C3', fontSize: '0.74rem' }}>
            <ShieldCheck size={15} color="#C89B3C" />
            <span>Zero access to Contacts, Call Logs, Camera, SMS, or Location.</span>
          </div>
        </div>

        <div style={{ width: '100%', maxWidth: 340, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button
            className="btn btn-gold btn-block"
            onClick={handleAllowNotifications}
            disabled={requesting}
          >
            {requesting ? <span className="spinner" /> : <Bell size={18} />}
            <span>Allow Notifications &amp; Continue</span>
          </button>
          <button
            className="btn btn-outline btn-block"
            style={{ color: '#D7E5DC', borderColor: 'rgba(215, 229, 220, 0.35)' }}
            onClick={handleSkip}
          >
            <span>Continue Without Notifications</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      <BottomBannerAd ads={state.settings.ads} unitKey="bannerUnitIdSplashAuth" />
    </div>
  );
};
