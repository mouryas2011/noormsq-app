import React, { useMemo } from 'react';
import { Award, ShieldCheck, BookOpen, PlayCircle, CheckSquare, HelpCircle } from 'lucide-react';
import { ScreenHeader } from '../components/ScreenHeader';
import { BottomBannerAd } from '../components/BottomBannerAd';
import { useApp } from '../context/AppContext';
import { APP_INFO, getTodayKey } from '../constants/theme';

interface ProgressTrackerProps {
  onBack: () => void;
}

export const ProgressTracker: React.FC<ProgressTrackerProps> = ({ onBack }) => {
  const { state, currentUser, toggleTheme, getEngagement } = useApp();
  const rules = state.settings.pointRules;
  const todayEng = getEngagement(getTodayKey());

  const quizCount = useMemo(
    () => state.quizAttempts.filter((q) => q.userId === currentUser?.id).length,
    [state.quizAttempts, currentUser?.id]
  );

  const userLogs = useMemo(
    () => state.activityLogs.filter((l) => l.userId === currentUser?.id).slice(0, 12),
    [state.activityLogs, currentUser?.id]
  );

  return (
    <div className="app-shell">
      <ScreenHeader
        title="Learning Progress"
        subtitle="Non-monetary study & habit tracker"
        theme={state.theme}
        onBack={onBack}
        onToggleTheme={toggleTheme}
      />

      <div className="screen-body">
        <div className="card card-emerald stack" style={{ gap: 10 }}>
          <div className="row-between">
            <div>
              <div style={{ fontSize: '0.75rem', color: '#E3C372', fontWeight: 600 }}>Total Learning Progress</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#F7FAF8', lineHeight: 1.1 }}>
                {(currentUser?.points || 0).toLocaleString()}
              </div>
              <div style={{ fontSize: '0.72rem', color: '#D7E5DC', marginTop: 2 }}>
                Progress Score Only • No Cash Value
              </div>
            </div>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: 'rgba(200,155,60,0.2)',
                border: '1px solid #C89B3C',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Award size={26} color="#F0CF7B" />
            </div>
          </div>

          <div className="grid-2" style={{ gap: 8 }}>
            <div className="pill-stat">
              <div style={{ fontSize: '0.67rem', color: '#D7E5DC' }}>Today’s Score</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>{todayEng.pointsEarned} / {rules.dailyTotalPointsCap}</div>
            </div>
            <div className="pill-stat">
              <div style={{ fontSize: '0.67rem', color: '#D7E5DC' }}>Quizzes Completed</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>{quizCount}</div>
            </div>
          </div>
        </div>

        {/* Non-Monetary Policy Note (Brief v7.4 Section 2) */}
        <div className="card card-gold row" style={{ gap: 10 }}>
          <ShieldCheck size={22} color="#C89B3C" style={{ flexShrink: 0 }} />
          <div style={{ fontSize: '0.8rem', lineHeight: 1.45 }}>
            {APP_INFO.nonMonetaryNote}
          </div>
        </div>

        {/* Today's Activity Breakdown */}
        <div className="card stack">
          <strong style={{ fontSize: '0.9rem' }}>Today’s Activity Breakdown</strong>
          <div className="grid-2" style={{ fontSize: '0.8rem' }}>
            <div style={{ background: 'var(--surface-alt)', padding: 10, borderRadius: 10 }}>
              <div className="row muted"><CheckSquare size={14} /> Tracker Marks</div>
              <strong>{todayEng.namazCount} / {rules.dailyNamazCap}</strong>
            </div>
            <div style={{ background: 'var(--surface-alt)', padding: 10, borderRadius: 10 }}>
              <div className="row muted"><BookOpen size={14} /> Pages Read</div>
              <strong>{todayEng.readingCount} / {rules.dailyReadingCap}</strong>
            </div>
            <div style={{ background: 'var(--surface-alt)', padding: 10, borderRadius: 10 }}>
              <div className="row muted"><PlayCircle size={14} /> Audio/Video</div>
              <strong>{todayEng.mediaCount} / {rules.dailyMediaCap}</strong>
            </div>
            <div style={{ background: 'var(--surface-alt)', padding: 10, borderRadius: 10 }}>
              <div className="row muted"><HelpCircle size={14} /> Quiz Completed</div>
              <strong>{todayEng.completedQuizzes.length} today</strong>
            </div>
          </div>
        </div>

        {/* Current Configured Rules */}
        <div className="card stack">
          <strong style={{ fontSize: '0.9rem' }}>Current Study Rules (CMS Synced)</strong>
          <div className="stack" style={{ gap: 6, fontSize: '0.82rem' }}>
            <div className="row-between"><span>Farz &amp; Wajib Tracker</span><span className="badge badge-gold">+{rules.namazFarzWajib}</span></div>
            <div className="row-between"><span>Khas / Waqt Tracker</span><span className="badge badge-gold">+{rules.namazKhasWaqt}</span></div>
            <div className="row-between"><span>Nafil &amp; Special Tracker</span><span className="badge badge-gold">+{rules.namazNafil}</span></div>
            <div className="row-between"><span>Read 1 Page ({rules.readingMinSeconds}s min)</span><span className="badge badge-gold">+{rules.readingPerRukuOrHadees}</span></div>
            <div className="row-between"><span>Audio/Video ({rules.mediaMinSeconds}s min)</span><span className="badge badge-gold">+{rules.audioBayanListen}</span></div>
            <div className="row-between"><span>Complete All 50 Quiz Qs</span><span className="badge badge-gold">+{rules.quizComplete50}</span></div>
          </div>
        </div>

        {/* Recent Progress Logs */}
        <div className="card stack">
          <strong style={{ fontSize: '0.9rem' }}>Recent Activity</strong>
          {userLogs.length === 0 ? (
            <div className="empty-state">Start reading, listening, or practicing a 50-question quiz to build your progress history.</div>
          ) : (
            userLogs.map((l) => (
              <div key={l.id} className="row-between" style={{ paddingBottom: 6, borderBottom: '1px solid var(--border)' }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.84rem' }}>{l.title}</div>
                  <div className="muted" style={{ fontSize: '0.72rem' }}>{l.detail}</div>
                </div>
                {l.pointsDelta > 0 && <span className="badge badge-gold">+{l.pointsDelta}</span>}
              </div>
            ))
          )}
        </div>
      </div>

      <BottomBannerAd ads={state.settings.ads} unitKey="bannerUnitIdProgress" />
    </div>
  );
};
