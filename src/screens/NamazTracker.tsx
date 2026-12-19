import React, { useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Info, CalendarDays } from 'lucide-react';
import { ScreenHeader } from '../components/ScreenHeader';
import { BottomBannerAd } from '../components/BottomBannerAd';
import { useApp } from '../context/AppContext';
import { formatDateReadable, getTodayKey, shiftDateKey } from '../constants/theme';
import { PrayerCategory, PrayerItem } from '../types';

interface NamazTrackerProps {
  onBack: () => void;
}

const CATEGORIES: { id: PrayerCategory; label: string }[] = [
  { id: 'farz_wajib', label: 'Farz & Wajib' },
  { id: 'khas_waqt', label: 'Khas / Waqt' },
  { id: 'nafil_special', label: 'Nafil & Special' },
];

export const NamazTracker: React.FC<NamazTrackerProps> = ({ onBack }) => {
  const { state, toggleTheme, getEngagement, togglePrayerTick } = useApp();
  const [category, setCategory] = useState<PrayerCategory>('farz_wajib');
  const [selectedDate, setSelectedDate] = useState(getTodayKey());
  const [activePrayer, setActivePrayer] = useState<PrayerItem | null>(null);
  const [detailLang, setDetailLang] = useState<'all' | 'ur' | 'en' | 'hi'>('all');

  const today = getTodayKey();
  const eng = getEngagement(selectedDate);

  const visiblePrayers = useMemo(
    () => state.prayers.filter((p) => p.category === category),
    [state.prayers, category]
  );

  const completedInCat = visiblePrayers.filter((p) => eng.prayerTicks[p.id]).length;
  const totalCompleted = state.prayers.filter((p) => eng.prayerTicks[p.id]).length;

  const getPointsForPrayer = (p: PrayerItem) => {
    if (p.category === 'farz_wajib') return state.settings.pointRules.namazFarzWajib;
    if (p.category === 'khas_waqt') return state.settings.pointRules.namazKhasWaqt;
    return state.settings.pointRules.namazNafil;
  };

  return (
    <div className="app-shell">
      <ScreenHeader
        title="Namaz Tracker"
        subtitle="Checklist, daily log & tri-lingual verse details"
        theme={state.theme}
        onBack={onBack}
        onToggleTheme={toggleTheme}
      />

      <div className="screen-body">
        {/* Date switcher & Daily Progress */}
        <div className="card card-emerald stack" style={{ gap: 8 }}>
          <div className="row-between">
            <button
              className="icon-btn"
              onClick={() => setSelectedDate((d) => shiftDateKey(d, -1))}
              aria-label="Previous day"
            >
              <ChevronLeft size={18} />
            </button>
            <div style={{ textAlign: 'center' }}>
              <div className="row" style={{ justifyContent: 'center', gap: 5 }}>
                <CalendarDays size={15} color="#C89B3C" />
                <strong style={{ fontSize: '0.94rem' }}>
                  {selectedDate === today ? 'Today' : formatDateReadable(selectedDate)}
                </strong>
              </div>
              <div style={{ fontSize: '0.72rem', color: '#D7E5DC' }}>
                {selectedDate === today ? formatDateReadable(selectedDate) : 'Historical Log (Points awarded on Today only)'}
              </div>
            </div>
            <button
              className="icon-btn"
              onClick={() => setSelectedDate((d) => (d < today ? shiftDateKey(d, 1) : d))}
              disabled={selectedDate >= today}
              style={{ opacity: selectedDate >= today ? 0.4 : 1 }}
              aria-label="Next day"
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <div className="progress-track" style={{ background: 'rgba(255,255,255,0.16)', borderColor: 'rgba(200,155,60,0.4)' }}>
            <div
              className="progress-fill"
              style={{ width: `${state.prayers.length ? Math.round((totalCompleted / state.prayers.length) * 100) : 0}%` }}
            />
          </div>
          <div className="row-between" style={{ fontSize: '0.74rem', color: '#E3C372' }}>
            <span>{totalCompleted} of {state.prayers.length} prayers marked</span>
            <span>Daily auto-reset enabled</span>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="tabs">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              className={`tab-btn ${category === cat.id ? 'active' : ''}`}
              onClick={() => setCategory(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="row-between" style={{ padding: '0 2px' }}>
          <span className="muted" style={{ fontWeight: 600 }}>
            {completedInCat}/{visiblePrayers.length} completed in this category
          </span>
          <span className="muted" style={{ fontSize: '0.74rem' }}>Tap prayer name for Fayde &amp; Verse</span>
        </div>

        {/* Prayer List */}
        <div className="stack">
          {visiblePrayers.map((p) => {
            const done = Boolean(eng.prayerTicks[p.id]);
            return (
              <div
                key={p.id}
                className="card row-between"
                style={{
                  borderColor: done ? 'var(--gold)' : 'var(--border)',
                  padding: '12px 13px',
                }}
              >
                <div
                  style={{ flex: 1, minWidth: 0, cursor: 'pointer' }}
                  onClick={() => setActivePrayer(p)}
                >
                  <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: '0.96rem' }}>{p.name}</strong>
                    <span className="urdu-text" style={{ fontSize: '0.96rem', color: 'var(--gold)', lineHeight: 1.2 }}>
                      {p.urduName}
                    </span>
                    <span className="badge badge-gold">+{getPointsForPrayer(p)} pts</span>
                  </div>
                  <div className="muted" style={{ fontSize: '0.75rem', marginTop: 2 }}>
                    {p.rakats} • {p.timeWindow}
                  </div>
                  <div className="row" style={{ marginTop: 4, gap: 4, color: 'var(--forest)', fontSize: '0.74rem', fontWeight: 600 }}>
                    <Info size={13} />
                    <span>View Fayde, Nuksan &amp; Quranic Verse (UR / EN / HI)</span>
                  </div>
                </div>

                <button
                  type="button"
                  className={`check-circle ${done ? 'done' : ''}`}
                  onClick={() => togglePrayerTick(p.id, selectedDate)}
                  aria-label={done ? `Unmark ${p.name}` : `Mark ${p.name} as offered`}
                >
                  {done && <Check size={19} strokeWidth={3} />}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tri-Lingual Prayer Detail Panel */}
      {activePrayer && (
        <div className="modal-backdrop" onClick={() => setActivePrayer(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="row-between">
              <div>
                <div className="row" style={{ gap: 8 }}>
                  <h3 style={{ margin: 0 }}>{activePrayer.name}</h3>
                  <span className="urdu-text" style={{ fontSize: '1.1rem', color: 'var(--gold)', lineHeight: 1.1 }}>
                    {activePrayer.urduName}
                  </span>
                </div>
                <div className="muted" style={{ fontSize: '0.76rem' }}>{activePrayer.rakats}</div>
              </div>
              <button className="btn btn-outline btn-sm" onClick={() => setActivePrayer(null)}>Close</button>
            </div>

            <div className="tabs">
              {([
                { id: 'all', label: 'All Languages' },
                { id: 'ur', label: 'اردو' },
                { id: 'en', label: 'English' },
                { id: 'hi', label: 'हिन्दी' },
              ] as const).map((l) => (
                <button
                  key={l.id}
                  className={`tab-btn ${detailLang === l.id ? 'active' : ''}`}
                  onClick={() => setDetailLang(l.id)}
                >
                  {l.label}
                </button>
              ))}
            </div>

            {/* 1. Fayde */}
            <div className="card" style={{ background: 'var(--success-soft)', borderColor: 'var(--success)' }}>
              <strong style={{ color: 'var(--success)', fontSize: '0.86rem' }}>1. Fayde (Benefits of Offering)</strong>
              {(detailLang === 'all' || detailLang === 'en') && <p style={{ margin: '6px 0 0', fontSize: '0.85rem' }}>{activePrayer.fayde.en}</p>}
              {(detailLang === 'all' || detailLang === 'hi') && <p className="hindi-text" style={{ margin: '6px 0 0', fontSize: '0.85rem' }}>{activePrayer.fayde.hi}</p>}
              {(detailLang === 'all' || detailLang === 'ur') && <p className="urdu-text" style={{ margin: '6px 0 0' }}>{activePrayer.fayde.ur}</p>}
            </div>

            {/* 2. Nuksan / Tanbeeh */}
            <div className="card" style={{ background: 'var(--danger-soft)', borderColor: 'var(--danger)' }}>
              <strong style={{ color: 'var(--danger)', fontSize: '0.86rem' }}>2. Nuksan / Tanbeeh (Consequences of Omitting)</strong>
              {(detailLang === 'all' || detailLang === 'en') && <p style={{ margin: '6px 0 0', fontSize: '0.85rem' }}>{activePrayer.nuksan.en}</p>}
              {(detailLang === 'all' || detailLang === 'hi') && <p className="hindi-text" style={{ margin: '6px 0 0', fontSize: '0.85rem' }}>{activePrayer.nuksan.hi}</p>}
              {(detailLang === 'all' || detailLang === 'ur') && <p className="urdu-text" style={{ margin: '6px 0 0' }}>{activePrayer.nuksan.ur}</p>}
            </div>

            {/* 3. Quranic Verse */}
            <div className="card card-gold stack" style={{ gap: 8 }}>
              <div className="row-between">
                <strong style={{ fontSize: '0.86rem' }}>3. Quranic Verse</strong>
                <span className="badge badge-gold">{activePrayer.verseRef}</span>
              </div>
              <div className="arabic-text" style={{ padding: '6px 0', color: 'var(--text)' }}>
                {activePrayer.verseArabic}
              </div>
              <div className="divider" />
              {(detailLang === 'all' || detailLang === 'ur') && (
                <div>
                  <div className="muted" style={{ fontSize: '0.7rem', fontWeight: 700 }}>Urdu Translation</div>
                  <div className="urdu-text">{activePrayer.verseTranslation.ur}</div>
                </div>
              )}
              {(detailLang === 'all' || detailLang === 'en') && (
                <div>
                  <div className="muted" style={{ fontSize: '0.7rem', fontWeight: 700 }}>English Translation</div>
                  <div style={{ fontSize: '0.86rem' }}>{activePrayer.verseTranslation.en}</div>
                </div>
              )}
              {(detailLang === 'all' || detailLang === 'hi') && (
                <div>
                  <div className="muted" style={{ fontSize: '0.7rem', fontWeight: 700 }}>Hindi Translation</div>
                  <div className="hindi-text" style={{ fontSize: '0.86rem' }}>{activePrayer.verseTranslation.hi}</div>
                </div>
              )}
            </div>

            <button
              className="btn btn-primary btn-block"
              onClick={() => {
                togglePrayerTick(activePrayer.id, selectedDate);
                setActivePrayer(null);
              }}
            >
              <Check size={17} />
              <span>{eng.prayerTicks[activePrayer.id] ? 'Unmark Prayer' : `Mark ${activePrayer.name} Offered (+${getPointsForPrayer(activePrayer)} pts)`}</span>
            </button>
          </div>
        </div>
      )}

      <BottomBannerAd ads={state.settings.ads} unitKey="bannerUnitIdNamaz" />
    </div>
  );
};
