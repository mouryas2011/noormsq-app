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
  const rules = state.settings.pointRules;
  const threshold = rules.payoutThreshold;
  const milestone = rules.milestoneMarker;
  const points = currentUser?.points || 0;
  const pct = Math.min(100, Math.round((points / threshold) * 100));
  const milestonePct = Math.min(95, Math.max(5, Math.round((milestone / threshold) * 100)));
  const activeAdSlots = state.sponsoredSlots.filter((s) => s.active).length;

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
      desc: 'ITI, School, PSC, GK & Mock Tests with fancy appreciation card',
      badge: `${state.quizSets.length} sets`,
      icon: <HelpCircle size={22} />,
    },
    {
      id: 'links',
      title: 'Useful Portal Links',
      desc: 'Direct URLs: e-Shram, PAN, Aadhaar, Ration Card, Samagra ID',
      badge: `${state.usefulLinks.length} portals`,
      icon: <Globe size={22} />,
    },
    {
      id: 'ads',
      title: 'Business Ad Slots',
      desc: '5 sponsored pages: School, Shop, Hostel, Tiffin & Social promo',
      badge: `${activeAdSlots} / 5 active`,
      icon: <Megaphone size={22} />,
    },
    {
      id: 'books',
      title: 'Books & PDF Library',
      desc: 'On-demand PDF & JPEG reader with zoom, scroll & low-RAM mode',
      badge: `${state.books.length} books`,
      icon: <BookOpen size={22} />,
    },
    {
      id: 'media',
      title: 'Audio & Video Center',
      desc: 'Chunk-streamed Videos, Bayanaat & Tafseer with seek & timer',
      badge: `${state.media.length} items`,
      icon: <PlayCircle size={22} />,
    },
    {
      id: 'namaz',
      title: 'Daily Tracker',
      desc: '15-item checklist, auto-reset, date log & UR/EN/HI meanings',
      badge: `${completedCount}/${state.prayers.length}`,
      icon: <CheckSquare size={22} />,
    },
    {
      id: 'wallet',
      title: `Points & ₹${rules.payoutAmountInr} Wallet`,
      desc: `${threshold.toLocaleString()} points = ₹${rules.payoutAmountInr} reward tracker & claim`,
      badge: `${points.toLocaleString()} pts`,
      icon: <Award size={22} />,
    },
    {
      id: 'profile',
      title: 'Profile, History & Cache',
      desc: 'Edit photo/name, activity logs, quiz history & Clear Cache',
      badge: 'Settings',
      icon: <UserCircle size={22} />,
    },
    {
      id: 'support',
      title: 'Support, QR & Rules',
      desc: 'Owner QR, compliance disclaimer, public overview & safety rules',
      badge: '100% Free',
      icon: <HeartHandshake size={22} />,
    },
  ];

  return (
    <div className="app-shell">
      <ScreenHeader
        title="Noormsq"
        subtitle="Quizzes • Library • Portals • Utility"
        theme={state.theme}
        onToggleTheme={toggleTheme}
        onOpenAdmin={() => onNavigate('admin')}
        rightSlot={<BrandEmblem size={28} />}
      />

      <div className="screen-body">
        {/* Hero Progress Card */}
        <div className="card card-emerald stack" style={{ gap: 10 }}>
          <div className="row-between">
            <div>
              <div style={{ fontSize: '0.75rem', color: '#E3C372', fontWeight: 600 }}>
                Multi-Utility Learning &amp; Daily Hub
              </div>
              <div style={{ fontSize: '1.14rem', fontWeight: 700 }}>
                Welcome, {currentUser?.name || 'Guest'}
              </div>
            </div>
            <span className="badge badge-gold">100% Free</span>
          </div>

          <div className="row" style={{ gap: 8 }}>
            <div className="pill-stat">
              <div style={{ fontSize: '0.67rem', color: '#D7E5DC' }}>Quiz Sets</div>
              <div style={{ fontSize: '1.08rem', fontWeight: 700 }}>{state.quizSets.length} × 50</div>
            </div>
            <div className="pill-stat">
              <div style={{ fontSize: '0.67rem', color: '#D7E5DC' }}>Live Points</div>
              <div style={{ fontSize: '1.08rem', fontWeight: 700, color: '#F0CF7B' }}>
                {points.toLocaleString()}
              </div>
            </div>
            <div className="pill-stat">
              <div style={{ fontSize: '0.67rem', color: '#D7E5DC' }}>₹{rules.payoutAmountInr} Goal</div>
              <div style={{ fontSize: '1.08rem', fontWeight: 700 }}>{pct}%</div>
            </div>
          </div>

          <div className="progress-track" style={{ background: 'rgba(255,255,255,0.16)', borderColor: 'rgba(200,155,60,0.4)' }}>
            <div className="progress-fill" style={{ width: `${pct}%` }} />
            <div className="milestone-pin" style={{ left: `${milestonePct}%` }} title={`${milestone.toLocaleString()} pts milestone`} />
          </div>
          <div className="row-between" style={{ fontSize: '0.7rem', color: '#D7E5DC' }}>
            <span>0</span>
            <span style={{ color: '#F0CF7B', fontWeight: 600 }}>{milestone.toLocaleString()} milestone</span>
            <span>{threshold.toLocaleString()} pts = ₹{rules.payoutAmountInr}</span>
          </div>
        </div>

        {/* Clean 2-Column Utility Grid */}
        <div className="home-grid">
          {cards.map((card) => (
            <button
              key={card.id}
              className="nav-card"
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
      </div>

      <BottomBannerAd ads={state.settings.ads} unitKey="bannerUnitIdHome" />
    </div>
  );
};
