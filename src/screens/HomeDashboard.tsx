import React from 'react';
import {
  CheckSquare,
  BookOpen,
  PlayCircle,
  Award,
  UserCircle,
  HeartHandshake,
  HelpCircle,
  Globe,
  Megaphone,
  ShieldCheck,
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

  const publishedBooks = state.books.filter((b) => (b.status || 'published') === 'published').length;
  const publishedMedia = state.media.filter((m) => (m.status || 'published') === 'published').length;
  const publishedQuizzes = state.quizSets.filter((q) => (q.status || 'published') === 'published').length;
  const enabledPortals = state.usefulLinks.filter((l) => l.enabled !== false).length;
  const activeAdSlots = state.sponsoredSlots.filter((s) => s.active && s.status !== 'hidden').length;

  const cards: {
    id: ScreenId;
    title: string;
    desc: string;
    badge: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'quiz',
      title: '50-Question Quizzes',
      desc: 'ITI, School, PSC, GK & Mock Tests with appreciation card',
      badge: `${publishedQuizzes} sets`,
      icon: <HelpCircle size={22} />,
    },
    {
      id: 'links',
      title: 'All-India Portals',
      desc: 'Official external URLs with pre-open safety notice popup',
      badge: `${enabledPortals} portals`,
      icon: <Globe size={22} />,
    },
    {
      id: 'ads',
      title: '5-Slot Business Ads',
      desc: 'Sponsored cards: School, Shop, Hostel, Tiffin & Social',
      badge: `${activeAdSlots} / 5 active`,
      icon: <Megaphone size={22} />,
    },
    {
      id: 'books',
      title: 'Books & PDF Library',
      desc: 'Page-by-page PDF & JPEG reader with low-RAM loading',
      badge: `${publishedBooks} books`,
      icon: <BookOpen size={22} />,
    },
    {
      id: 'media',
      title: 'Audio & Video Center',
      desc: 'Chunk-streamed Audio/Video with play, pause & seek',
      badge: `${publishedMedia} items`,
      icon: <PlayCircle size={22} />,
    },
    {
      id: 'namaz',
      title: 'Daily Tracker',
      desc: 'Complete Muakkadah details, date log & UR/EN/HI meanings',
      badge: `${completedCount}/${state.prayers.length}`,
      icon: <CheckSquare size={22} />,
    },
    {
      id: 'progress',
      title: 'Learning Progress',
      desc: 'Non-monetary reading, quiz & daily habit tracker',
      badge: `${(currentUser?.points || 0).toLocaleString()} pts`,
      icon: <Award size={22} />,
    },
    {
      id: 'profile',
      title: 'Profile, History & Cache',
      desc: 'Edit photo/name, activity log, Clear Cache & deletion',
      badge: 'Settings',
      icon: <UserCircle size={22} />,
    },
    {
      id: 'support',
      title: 'Contact & Disclaimer',
      desc: 'Official owner contact, non-affiliation note & privacy',
      badge: 'Safe Mode',
      icon: <HeartHandshake size={22} />,
    },
  ];

  return (
    <div className="app-shell">
      <ScreenHeader
        title="Noormsq"
        subtitle="Safe Learning • Media • All-India Portals"
        theme={state.theme}
        onToggleTheme={toggleTheme}
        onOpenAdmin={() => onNavigate('admin')}
        rightSlot={<BrandEmblem size={28} />}
      />

      <div className="screen-body">
        <div className="card card-emerald stack" style={{ gap: 10 }}>
          <div className="row-between">
            <div>
              <div style={{ fontSize: '0.75rem', color: '#E3C372', fontWeight: 600 }}>
                Safe Learning, Media &amp; External Portal Mode
              </div>
              <div style={{ fontSize: '1.14rem', fontWeight: 700 }}>
                Welcome, {currentUser?.name || 'Learner'}
              </div>
            </div>
            <span className="badge badge-gold">100% Free</span>
          </div>

          <div className="row" style={{ gap: 8 }}>
            <div className="pill-stat">
              <div style={{ fontSize: '0.67rem', color: '#D7E5DC' }}>Quiz Sets</div>
              <div style={{ fontSize: '1.08rem', fontWeight: 700 }}>{publishedQuizzes} × 50</div>
            </div>
            <div className="pill-stat">
              <div style={{ fontSize: '0.67rem', color: '#D7E5DC' }}>Books / Media</div>
              <div style={{ fontSize: '1.08rem', fontWeight: 700 }}>{publishedBooks} / {publishedMedia}</div>
            </div>
            <div className="pill-stat">
              <div style={{ fontSize: '0.67rem', color: '#D7E5DC' }}>Progress</div>
              <div style={{ fontSize: '1.08rem', fontWeight: 700, color: '#F0CF7B' }}>
                {(currentUser?.points || 0).toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        <div className="home-grid">
          {cards.map((card, idx) => (
            <button
              key={card.id}
              className={`nav-card ${idx === cards.length - 1 && cards.length % 2 === 1 ? 'nav-card-wide' : ''}`}
              onClick={() => onNavigate(card.id)}
              type="button"
            >
              <div className="row-between" style={{ width: '100%', flexWrap: 'wrap', gap: 4 }}>
                <div className="nav-card-icon">{card.icon}</div>
                <span className="badge">{card.badge}</span>
              </div>
              <div className="nav-card-title">{card.title}</div>
              <div className="nav-card-desc">{card.desc}</div>
            </button>
          ))}
        </div>

        {state.settings.disclaimer.enabled && (
          <div className="card row" style={{ gap: 8, padding: 11 }}>
            <ShieldCheck size={17} color="#2B664C" style={{ flexShrink: 0 }} />
            <div className="muted" style={{ fontSize: '0.72rem', lineHeight: 1.4 }}>
              {state.settings.disclaimer.nonAffiliationText}
            </div>
          </div>
        )}
      </div>

      <BottomBannerAd ads={state.settings.ads} unitKey="bannerUnitIdHome" />
    </div>
  );
};
