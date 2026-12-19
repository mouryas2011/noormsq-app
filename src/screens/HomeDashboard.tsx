import React from 'react';
import {
  CheckSquare,
  BookOpen,
  PlayCircle,
  Award,
  UserCircle,
  HeartHandshake,
} from 'lucide-react';
import { ScreenHeader } from '../components/ScreenHeader';
import { BottomBannerAd } from '../components/BottomBannerAd';
import { BrandEmblem } from '../components/BrandEmblem';
import { useApp } from '../context/AppContext';
import { getTodayKey } from '../constants/theme';
import { ScreenId } from '../types';

interface HomeDashboardProps {
  onNavigate: (screen: ScreenId) => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({ onNavigate }) => {
  const { state, currentUser, toggleTheme, getEngagement } = useApp();
  const today = getTodayKey();
  const todayEng = getEngagement(today);
  const completedCount = Object.values(todayEng.prayerTicks).filter(Boolean).length;
  const totalPrayers = state.prayers.length;
  const threshold = state.settings.pointRules.payoutThreshold;
  const pct = Math.min(100, Math.round(((currentUser?.points || 0) / threshold) * 100));

  const cards: {
    id: ScreenId;
    title: string;
    desc: string;
    badge: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'namaz',
      title: 'Namaz Tracker',
      desc: 'Farz, Wajib, Khas & Nafil with Urdu, Hindi & English verse details',
      badge: `${completedCount}/${totalPrayers} today`,
      icon: <CheckSquare size={22} />,
    },
    {
      id: 'books',
      title: 'Books Library',
      desc: 'Quran, Hadees, Fazail-e-Amaal, Sadaqat, Bahishti Zewar & Manzil',
      badge: `${state.books.length} books`,
      icon: <BookOpen size={22} />,
    },
    {
      id: 'media',
      title: 'Quran, Bayanaat & Tafseer',
      desc: 'Smooth Audio & Video streaming with seek & playback controls',
      badge: `${state.media.length} streams`,
      icon: <PlayCircle size={22} />,
    },
    {
      id: 'wallet',
      title: 'Points & 20,000 Wallet',
      desc: `Milestone tracker & ₹${state.settings.pointRules.payoutAmountInr} UPI reward claim`,
      badge: `${(currentUser?.points || 0).toLocaleString()} pts`,
      icon: <Award size={22} />,
    },
    {
      id: 'profile',
      title: 'My Profile & History',
      desc: 'Photo, Name, Age, Gender, daily logs & claim status',
      badge: 'History',
      icon: <UserCircle size={22} />,
    },
    {
      id: 'support',
      title: 'Optional Support',
      desc: 'Transparent, voluntary upkeep info. All features stay 100% free',
      badge: 'Voluntary',
      icon: <HeartHandshake size={22} />,
    },
  ];

  return (
    <div className="app-shell">
      <ScreenHeader
        title="Noormsq"
        subtitle="Deeni Tracker, Library & Rewards"
        theme={state.theme}
        onToggleTheme={toggleTheme}
        onOpenAdmin={() => onNavigate('admin')}
        rightSlot={<BrandEmblem size={28} />}
      />

      <div className="screen-body">
        {/* Welcome & Live Stats Banner */}
        <div className="card card-emerald stack" style={{ gap: 10 }}>
          <div className="row-between">
            <div>
              <div style={{ fontSize: '0.76rem', color: '#E3C372', fontWeight: 600 }}>
                Assalamu Alaikum
              </div>
              <div style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                {currentUser?.name || 'Guest'}
              </div>
            </div>
            <span className="badge badge-gold">{state.theme === 'day' ? 'Day Mode' : 'Night Mode'}</span>
          </div>

          <div className="row" style={{ gap: 8 }}>
            <div className="pill-stat">
              <div style={{ fontSize: '0.68rem', color: '#D7E5DC' }}>Today’s Namaz</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                {completedCount} / {totalPrayers}
              </div>
            </div>
            <div className="pill-stat">
              <div style={{ fontSize: '0.68rem', color: '#D7E5DC' }}>Live Points</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#F0CF7B' }}>
                {(currentUser?.points || 0).toLocaleString()}
              </div>
            </div>
            <div className="pill-stat">
              <div style={{ fontSize: '0.68rem', color: '#D7E5DC' }}>₹5 Goal</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>{pct}%</div>
            </div>
          </div>

          <div className="progress-track" style={{ background: 'rgba(255,255,255,0.16)', borderColor: 'rgba(200,155,60,0.4)' }}>
            <div className="progress-fill" style={{ width: `${pct}%` }} />
            <div className="milestone-pin" style={{ left: '25%' }} title="5,000 pts milestone" />
          </div>
          <div className="row-between" style={{ fontSize: '0.7rem', color: '#D7E5DC' }}>
            <span>0</span>
            <span style={{ color: '#F0CF7B', fontWeight: 600 }}>5,000 milestone</span>
            <span>{threshold.toLocaleString()} pts = ₹{state.settings.pointRules.payoutAmountInr}</span>
          </div>
        </div>

        {/* Clean 2-Column Dashboard Grid (All 6 Direct Cards) */}
        <div className="home-grid">
          {cards.map((card) => (
            <button
              key={card.id}
              className="nav-card"
              onClick={() => onNavigate(card.id)}
              type="button"
            >
              <div className="row-between" style={{ width: '100%' }}>
                <div className="nav-card-icon">{card.icon}</div>
                <span className="badge">{card.badge}</span>
              </div>
              <div className="nav-card-title">{card.title}</div>
              <div className="nav-card-desc">{card.desc}</div>
            </button>
          ))}
        </div>
      </div>

      <BottomBannerAd ads={state.settings.ads} unitKey="bannerUnitIdHome" />
    </div>
  );
};
