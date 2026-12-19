import React, { useMemo, useState } from 'react';
import { Award, ShieldCheck, IndianRupee, CheckCircle2 } from 'lucide-react';
import { ScreenHeader } from '../components/ScreenHeader';
import { BottomBannerAd } from '../components/BottomBannerAd';
import { useApp } from '../context/AppContext';
import { getTodayKey } from '../constants/theme';

interface PointsWalletProps {
  onBack: () => void;
}

export const PointsWallet: React.FC<PointsWalletProps> = ({ onBack }) => {
  const { state, currentUser, toggleTheme, getEngagement, submitRewardClaim } = useApp();
  const [upiOrMobile, setUpiOrMobile] = useState('');
  const [formMsg, setFormMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const rules = state.settings.pointRules;
  const points = currentUser?.points || 0;
  const pct = Math.min(100, Math.round((points / rules.payoutThreshold) * 100));
  const milestonePct = Math.min(95, Math.max(5, Math.round((rules.milestoneMarker / rules.payoutThreshold) * 100)));
  const unlocked = points >= rules.payoutThreshold;
  const todayEng = getEngagement(getTodayKey());

  const userClaims = useMemo(
    () => state.claims.filter((c) => c.userId === currentUser?.id),
    [state.claims, currentUser?.id]
  );

  const handleClaim = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitRewardClaim(upiOrMobile);
    setFormMsg({ ok: res.ok, text: res.message });
    if (res.ok) setUpiOrMobile('');
  };

  return (
    <div className="app-shell">
      <ScreenHeader
        title={`Points & ₹${rules.payoutAmountInr} Wallet`}
        subtitle={`${rules.payoutThreshold.toLocaleString()} points = ₹${rules.payoutAmountInr} reward`}
        theme={state.theme}
        onBack={onBack}
        onToggleTheme={toggleTheme}
      />

      <div className="screen-body">
        {/* Live Points Progress Card (20,000 pts = ₹5, 5,000 milestone) */}
        <div className="card card-emerald stack" style={{ gap: 10 }}>
          <div className="row-between">
            <div>
              <div style={{ fontSize: '0.75rem', color: '#E3C372', fontWeight: 600 }}>Live Points Balance</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#F7FAF8', lineHeight: 1.1 }}>
                {points.toLocaleString()}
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

          <div className="progress-track" style={{ background: 'rgba(255,255,255,0.16)', borderColor: 'rgba(200,155,60,0.4)' }}>
            <div className="progress-fill" style={{ width: `${pct}%` }} />
            <div className="milestone-pin" style={{ left: `${milestonePct}%` }} />
          </div>

          <div className="row-between" style={{ fontSize: '0.72rem', color: '#D7E5DC' }}>
            <span>0</span>
            <span style={{ color: '#F0CF7B', fontWeight: 700 }}>
              {points >= rules.milestoneMarker
                ? `★ ${rules.milestoneMarker.toLocaleString()} Milestone Reached`
                : `${rules.milestoneMarker.toLocaleString()} Milestone`}
            </span>
            <span>{rules.payoutThreshold.toLocaleString()} pts = ₹{rules.payoutAmountInr}</span>
          </div>

          <div style={{ fontSize: '0.78rem', color: '#E5EFE9' }}>
            {unlocked
              ? `Congratulations! Your Redeem ₹${rules.payoutAmountInr} Reward button is unlocked below.`
              : `${(rules.payoutThreshold - points).toLocaleString()} more points needed to unlock ₹${rules.payoutAmountInr}.`}
          </div>
        </div>

        {/* 4-Step Payout Workflow */}
        <div className="card card-gold stack">
          <div className="row-between" style={{ flexWrap: 'wrap', gap: 6 }}>
            <strong className="row" style={{ gap: 6 }}>
              <IndianRupee size={18} color="#C89B3C" /> Claim ₹{rules.payoutAmountInr} Reward
            </strong>
            <span className={`badge ${unlocked ? 'badge-paid' : 'badge-gold'}`}>
              {unlocked ? 'Unlocked' : `Locked until ${rules.payoutThreshold.toLocaleString()} pts`}
            </span>
          </div>

          {formMsg && (
            <div
              className="card"
              style={{
                padding: 9,
                fontSize: '0.8rem',
                background: formMsg.ok ? 'var(--success-soft)' : 'var(--danger-soft)',
                borderColor: formMsg.ok ? 'var(--success)' : 'var(--danger)',
                color: formMsg.ok ? 'var(--success)' : 'var(--danger)',
              }}
            >
              {formMsg.text}
            </div>
          )}

          <form className="stack" onSubmit={handleClaim}>
            <div className="field">
              <label>UPI ID or Mobile Number (for direct ₹{rules.payoutAmountInr} transfer)</label>
              <input
                className="input"
                placeholder="e.g. name@upi or 9876543210"
                value={upiOrMobile}
                onChange={(e) => setUpiOrMobile(e.target.value)}
                disabled={!unlocked}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary btn-block" disabled={!unlocked}>
              {unlocked
                ? `Redeem ₹${rules.payoutAmountInr} Reward (${rules.payoutThreshold.toLocaleString()} pts)`
                : `Collect ${(rules.payoutThreshold - points).toLocaleString()} More Points to Redeem`}
            </button>
          </form>

          <div className="divider" />
          <div className="muted" style={{ fontSize: '0.75rem', lineHeight: 1.5 }}>
            <strong>4-Step Payout Workflow:</strong><br />
            1. Button unlocks automatically at <strong>{rules.payoutThreshold.toLocaleString()} points</strong>.<br />
            2. Submit UPI ID / Mobile (deducts {rules.payoutThreshold.toLocaleString()} pts, status: <em>Pending</em>).<br />
            3. Claim appears in Owner Admin CMS for activity verification.<br />
            4. Owner sends ₹{rules.payoutAmountInr} via UPI &amp; marks <em>Paid</em> with Transaction Reference.
          </div>
        </div>

        {/* Today's Anti-Abuse Caps (D-11 exact sync) */}
        <div className="card stack">
          <div className="row">
            <ShieldCheck size={18} color="#2B664C" />
            <strong style={{ fontSize: '0.9rem' }}>Today’s Activity &amp; Anti-Abuse Caps</strong>
          </div>
          <div className="grid-2" style={{ fontSize: '0.8rem' }}>
            <div style={{ background: 'var(--surface-alt)', padding: 10, borderRadius: 10 }}>
              <div className="muted">Tracker Marks</div>
              <strong>{todayEng.namazCount} / {rules.dailyNamazCap}</strong>
            </div>
            <div style={{ background: 'var(--surface-alt)', padding: 10, borderRadius: 10 }}>
              <div className="muted">Reading Verified</div>
              <strong>{todayEng.readingCount} / {rules.dailyReadingCap}</strong>
            </div>
            <div style={{ background: 'var(--surface-alt)', padding: 10, borderRadius: 10 }}>
              <div className="muted">Audio/Video Verified</div>
              <strong>{todayEng.mediaCount} / {rules.dailyMediaCap}</strong>
            </div>
            <div style={{ background: 'var(--surface-alt)', padding: 10, borderRadius: 10 }}>
              <div className="muted">Daily Points Cap</div>
              <strong>{todayEng.pointsEarned} / {rules.dailyTotalPointsCap.toLocaleString()}</strong>
            </div>
          </div>
        </div>

        {/* Exact Synced Earning Rules (D-11 fix) */}
        <div className="card stack">
          <strong style={{ fontSize: '0.9rem' }}>Current Point Rules (Synced with Admin CMS)</strong>
          <div className="stack" style={{ gap: 6, fontSize: '0.82rem' }}>
            <div className="row-between"><span>Farz &amp; Wajib Prayer</span><span className="badge badge-gold">+{rules.namazFarzWajib} pts</span></div>
            <div className="row-between"><span>Khas / Waqt Prayer</span><span className="badge badge-gold">+{rules.namazKhasWaqt} pts</span></div>
            <div className="row-between"><span>Nafil &amp; Special Prayer</span><span className="badge badge-gold">+{rules.namazNafil} pts</span></div>
            <div className="row-between"><span>Read 1 Page / Ruku ({rules.readingMinSeconds}s min)</span><span className="badge badge-gold">+{rules.readingPerRukuOrHadees} pts</span></div>
            <div className="row-between"><span>Listen Audio ({rules.mediaMinSeconds}s min)</span><span className="badge badge-gold">+{rules.audioBayanListen} pts</span></div>
            <div className="row-between"><span>Watch Video ({rules.mediaMinSeconds}s min)</span><span className="badge badge-gold">+{rules.videoWatch} pts</span></div>
            <div className="row-between"><span>Complete 50-Question Quiz</span><span className="badge badge-gold">+{rules.quizComplete50} pts</span></div>
            <div className="row-between"><span>Daily Points Limit</span><span className="badge">{rules.dailyTotalPointsCap.toLocaleString()} pts / day</span></div>
          </div>
        </div>

        {/* Payout Status Tracker */}
        <div className="card stack">
          <strong style={{ fontSize: '0.9rem' }}>Payout Status Tracker</strong>
          {userClaims.length === 0 ? (
            <div className="empty-state">No reward payout claims yet.</div>
          ) : (
            userClaims.map((c) => (
              <div key={c.id} className="row-between" style={{ paddingBottom: 8, borderBottom: '1px solid var(--border)' }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>₹{c.amountInr} • {c.upiOrMobile}</div>
                  <div className="muted" style={{ fontSize: '0.72rem' }}>
                    {new Date(c.requestedAt).toLocaleDateString('en-IN')}
                    {c.transactionRef ? ` • Ref: ${c.transactionRef}` : ''}
                  </div>
                </div>
                <span className={`badge badge-${c.status.toLowerCase()}`}>
                  {c.status === 'Paid' && <CheckCircle2 size={12} />} {c.status}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      <BottomBannerAd ads={state.settings.ads} unitKey="bannerUnitIdWallet" />
    </div>
  );
};
