import React, { useEffect, useMemo, useRef, useState } from 'react';
import { HelpCircle, Award, Lightbulb, Download, Share2, CheckCircle2, PlayCircle, RotateCcw } from 'lucide-react';
import { ScreenHeader } from '../components/ScreenHeader';
import { BottomBannerAd } from '../components/BottomBannerAd';
import { AvatarBadge } from '../components/AvatarBadge';
import { useApp } from '../context/AppContext';
import { APP_INFO } from '../constants/theme';
import { playCelebrationFanfare } from '../services/soundEffects';
import { getAssetObjectUrl } from '../services/mediaCache';
import { QuizCategory, QuizSet } from '../types';

const QUIZ_CATS: ('All' | QuizCategory)[] = ['All', 'ITI', 'School', 'PSC', 'GK', 'Mock Test'];
const LETTERS = ['A', 'B', 'C', 'D'] as const;
const PETALS = ['🌸', '🌼', '✨', '🎉', '🌺', '⭐'];

interface QuizCenterProps {
  onBack: () => void;
}

export const QuizCenter: React.FC<QuizCenterProps> = ({ onBack }) => {
  const { state, currentUser, toggleTheme, completeQuizAttempt, showToast } = useApp();
  const [catFilter, setCatFilter] = useState<'All' | QuizCategory>('All');
  const [activeSet, setActiveSet] = useState<QuizSet | null>(null);
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [showHint, setShowHint] = useState(false);

  // Rewarded ad & interstitial state
  const [rewardedModalOpen, setRewardedModalOpen] = useState(false);
  const [rewardedCountdown, setRewardedCountdown] = useState(3);
  const [interstitialOpen, setInterstitialOpen] = useState(false);
  const [interstitialCountdown, setInterstitialCountdown] = useState(3);

  // Finished celebration state
  const [finished, setFinished] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [awardedPts, setAwardedPts] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [photoSrc, setPhotoSrc] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let active = true;
    let revoke: string | null = null;
    if (currentUser?.photoAssetKey) {
      getAssetObjectUrl(currentUser.photoAssetKey).then((url) => {
        if (!active) { if (url) URL.revokeObjectURL(url); return; }
        revoke = url;
        setPhotoSrc(url);
      });
    } else {
      setPhotoSrc(null);
    }
    return () => {
      active = false;
      if (revoke) URL.revokeObjectURL(revoke);
    };
  }, [currentUser?.photoAssetKey]);

  const filteredSets = useMemo(
    () => (catFilter === 'All' ? state.quizSets : state.quizSets.filter((s) => s.category === catFilter)),
    [state.quizSets, catFilter]
  );

  // Rewarded video ad countdown (optional hint)
  useEffect(() => {
    if (!rewardedModalOpen) return;
    setRewardedCountdown(3);
    const id = window.setInterval(() => {
      setRewardedCountdown((c) => {
        if (c <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [rewardedModalOpen]);

  // Interstitial countdown before revealing fancy appreciation card
  useEffect(() => {
    if (!interstitialOpen) return;
    setInterstitialCountdown(3);
    const id = window.setInterval(() => {
      setInterstitialCountdown((c) => {
        if (c <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [interstitialOpen]);

  const startSet = (set: QuizSet) => {
    setActiveSet(set);
    setQIndex(0);
    setAnswers({});
    setShowHint(false);
    setFinished(false);
    setShowConfetti(false);
    setInterstitialOpen(false);
  };

  const selectOption = (optIdx: number) => {
    setAnswers((prev) => ({ ...prev, [qIndex]: optIdx }));
  };

  const triggerCelebration = (set: QuizSet, score: number) => {
    const res = completeQuizAttempt(set, score);
    setFinalScore(score);
    setAwardedPts(res.awarded);
    setInterstitialOpen(false);
    setFinished(true);
    setShowConfetti(true);
    playCelebrationFanfare();
    window.setTimeout(() => setShowConfetti(false), 5000);
  };

  const handleSubmitQuiz = () => {
    if (!activeSet) return;
    let score = 0;
    activeSet.questions.forEach((q, idx) => {
      if (answers[idx] === q.correctIndex) score += 1;
    });
    setFinalScore(score);
    setInterstitialOpen(true);
  };

  const generateCardPng = async (): Promise<Blob | null> => {
    if (!activeSet || !currentUser) return null;
    const canvas = canvasRef.current || document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Deep Emerald background
    const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
    grad.addColorStop(0, '#163D2D');
    grad.addColorStop(1, '#0F2C20');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1350);

    // Ornate Gold border
    ctx.strokeStyle = '#C89B3C';
    ctx.lineWidth = 14;
    ctx.strokeRect(42, 42, 996, 1266);
    ctx.lineWidth = 4;
    ctx.strokeRect(66, 66, 948, 1218);

    // Brand Header
    ctx.fillStyle = '#F0CF7B';
    ctx.font = 'bold 46px Segoe UI, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('NOORMSQ', 540, 165);
    ctx.fillStyle = '#D7E5DC';
    ctx.font = '600 28px Segoe UI, Arial, sans-serif';
    ctx.fillText('QUIZ APPRECIATION / PRACTICE PARTICIPATION CARD', 540, 218);

    // Avatar circle
    ctx.save();
    ctx.beginPath();
    ctx.arc(540, 390, 118, 0, Math.PI * 2);
    ctx.fillStyle = '#2B664C';
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#C89B3C';
    ctx.stroke();
    ctx.restore();

    if (photoSrc) {
      await new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = () => {
          ctx.save();
          ctx.beginPath();
          ctx.arc(540, 390, 110, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(img, 430, 280, 220, 220);
          ctx.restore();
          resolve();
        };
        img.onerror = () => resolve();
        img.src = photoSrc;
      });
    } else {
      ctx.fillStyle = '#F0CF7B';
      ctx.font = 'bold 90px Segoe UI, Arial, sans-serif';
      ctx.fillText(currentUser.name.charAt(0).toUpperCase(), 540, 422);
    }

    // Participant Name
    ctx.fillStyle = '#F7FAF8';
    ctx.font = 'bold 58px Segoe UI, Arial, sans-serif';
    ctx.fillText(currentUser.name, 540, 585);

    ctx.fillStyle = '#D7E5DC';
    ctx.font = '500 32px Segoe UI, Arial, sans-serif';
    ctx.fillText('Successfully completed practice set:', 540, 650);

    ctx.fillStyle = '#F0CF7B';
    ctx.font = 'bold 42px Segoe UI, Arial, sans-serif';
    ctx.fillText(`${activeSet.category} — ${activeSet.questions.length} Questions`, 540, 718);

    // Score Box
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fillRect(240, 770, 600, 180);
    ctx.strokeStyle = '#C89B3C';
    ctx.lineWidth = 4;
    ctx.strokeRect(240, 770, 600, 180);

    ctx.fillStyle = '#F7FAF8';
    ctx.font = 'bold 74px Segoe UI, Arial, sans-serif';
    ctx.fillText(`${finalScore} / ${activeSet.questions.length}`, 540, 868);
    ctx.fillStyle = '#E3C372';
    ctx.font = '600 28px Segoe UI, Arial, sans-serif';
    ctx.fillText(`Completed on ${new Date().toLocaleDateString('en-IN')}`, 540, 918);

    // Owner Contact & Safe Practice Note (Zero govt/degree/job guarantee words!)
    ctx.fillStyle = '#D7E5DC';
    ctx.font = '600 26px Segoe UI, Arial, sans-serif';
    ctx.fillText(`Noormsq App • Contact: ${APP_INFO.ownerName} (${APP_INFO.ownerMobile})`, 540, 1110);

    ctx.fillStyle = '#9FC0AF';
    ctx.font = '500 22px Segoe UI, Arial, sans-serif';
    ctx.fillText('Practice Appreciation Only — Not a Government Certificate, Board Degree or Job Guarantee.', 540, 1185);

    return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), 'image/png'));
  };

  const handleDownloadCard = async () => {
    const blob = await generateCardPng();
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `noormsq-quiz-${activeSet?.category.toLowerCase().replace(/\s+/g, '-')}-card.png`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Appreciation card downloaded!');
  };

  const handleShareCard = async () => {
    const blob = await generateCardPng();
    if (!blob) return;
    const file = new File([blob], 'noormsq-quiz-card.png', { type: 'image/png' });
    try {
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: 'Noormsq Quiz Appreciation Card',
          text: `I completed the ${activeSet?.category} 50-question practice quiz on Noormsq! Score: ${finalScore}/${activeSet?.questions.length}`,
          files: [file],
        });
        return;
      }
    } catch {
      // Fallback to download
    }
    await handleDownloadCard();
  };

  // Active Quiz View
  if (activeSet && !finished) {
    const total = activeSet.questions.length;
    const q = activeSet.questions[qIndex];
    const answeredCount = Object.keys(answers).length;
    const chosen = answers[qIndex];
    const pct = Math.round((answeredCount / total) * 100);

    return (
      <div className="app-shell">
        <ScreenHeader
          title={`${activeSet.category} Practice Quiz`}
          subtitle={`Question ${qIndex + 1} of ${total} • ${answeredCount} answered`}
          theme={state.theme}
          onBack={() => setActiveSet(null)}
          onToggleTheme={toggleTheme}
        />

        <div className="screen-body">
          <div className="card card-emerald stack" style={{ gap: 8 }}>
            <div className="row-between">
              <strong style={{ fontSize: '0.88rem' }}>{activeSet.title}</strong>
              <span className="badge badge-gold">{pct}%</span>
            </div>
            <div className="progress-track" style={{ background: 'rgba(255,255,255,0.16)', borderColor: 'rgba(200,155,60,0.4)' }}>
              <div className="progress-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>

          <div className="card stack" style={{ gap: 12 }}>
            <div className="row-between">
              <span className="badge">Q{qIndex + 1} / {total}</span>
              {q.hint && (
                <button
                  className="btn btn-gold btn-sm"
                  onClick={() => setRewardedModalOpen(true)}
                >
                  <Lightbulb size={14} /> Hint (Optional Ad)
                </button>
              )}
            </div>

            <div style={{ fontSize: '1.02rem', fontWeight: 700, lineHeight: 1.45 }}>
              {q.question}
            </div>

            {showHint && q.hint && (
              <div className="card" style={{ padding: 10, background: 'var(--gold-soft)', borderColor: 'var(--gold)', fontSize: '0.82rem' }}>
                <strong>Hint:</strong> {q.hint}
              </div>
            )}

            <div className="stack" style={{ gap: 8 }}>
              {q.options.map((opt, idx) => {
                const isSelected = chosen === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => selectOption(idx)}
                    style={{
                      textAlign: 'left',
                      padding: '12px 13px',
                      borderRadius: 12,
                      border: isSelected ? '2px solid var(--gold)' : '1px solid var(--border)',
                      background: isSelected ? 'var(--forest-soft)' : 'var(--surface-alt)',
                      color: 'var(--text)',
                      fontSize: '0.9rem',
                      fontWeight: isSelected ? 700 : 500,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      cursor: 'pointer',
                    }}
                  >
                    <span
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        background: isSelected ? 'var(--forest)' : 'var(--surface)',
                        color: isSelected ? '#F7FAF8' : 'var(--text)',
                        border: '1px solid var(--border)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800,
                        fontSize: '0.8rem',
                        flexShrink: 0,
                      }}
                    >
                      {LETTERS[idx]}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="row-between">
            <button
              className="btn btn-outline btn-sm"
              disabled={qIndex <= 0}
              onClick={() => { setQIndex((i) => Math.max(0, i - 1)); setShowHint(false); }}
            >
              Previous
            </button>
            {qIndex < total - 1 ? (
              <button
                className="btn btn-primary btn-sm"
                onClick={() => { setQIndex((i) => Math.min(total - 1, i + 1)); setShowHint(false); }}
              >
                Next Question
              </button>
            ) : (
              <button className="btn btn-gold btn-sm" onClick={handleSubmitQuiz}>
                <CheckCircle2 size={15} /> Finish &amp; Get Card
              </button>
            )}
          </div>

          {/* Early submit convenience if user wants to finish after answering */}
          {qIndex < total - 1 && answeredCount === total && (
            <button className="btn btn-gold btn-block" onClick={handleSubmitQuiz}>
              <CheckCircle2 size={17} /> All {total} Answered — Finish &amp; View Appreciation Card
            </button>
          )}

          {/* Compact paginated question jump strip (lazy-friendly) */}
          <div className="card stack" style={{ gap: 6 }}>
            <div className="muted" style={{ fontSize: '0.72rem', fontWeight: 700 }}>Quick Jump (1–{total})</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
              {activeSet.questions.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => { setQIndex(i); setShowHint(false); }}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 7,
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    border: i === qIndex ? '2px solid var(--gold)' : '1px solid var(--border)',
                    background: answers[i] !== undefined ? 'var(--forest)' : 'var(--surface-alt)',
                    color: answers[i] !== undefined ? '#F7FAF8' : 'var(--text)',
                  }}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Optional Rewarded Video Ad Modal */}
        {rewardedModalOpen && (
          <div className="modal-backdrop" onClick={() => setRewardedModalOpen(false)}>
            <div className="modal-sheet" onClick={(e) => e.stopPropagation()} style={{ textAlign: 'center' }}>
              <PlayCircle size={40} color="#C89B3C" style={{ margin: '0 auto' }} />
              <h3 style={{ margin: 0 }}>Optional Rewarded Ad for Hint</h3>
              <p className="muted" style={{ margin: 0, fontSize: '0.8rem' }}>
                {state.settings.ads.rewardedUnitId
                  ? `AdMob Rewarded Unit: ${state.settings.ads.rewardedUnitId}`
                  : 'Rewarded Video Slot (Owner configures live AdMob Rewarded ID in Admin CMS)'}
              </p>
              <button
                className="btn btn-gold btn-block"
                disabled={rewardedCountdown > 0}
                onClick={() => {
                  setRewardedModalOpen(false);
                  setShowHint(true);
                  showToast('Hint unlocked!');
                }}
              >
                {rewardedCountdown > 0 ? `Unlock Hint in ${rewardedCountdown}s…` : 'Reveal Hint Now'}
              </button>
            </div>
          </div>
        )}

        {/* Interstitial Ad Modal before Celebration Card */}
        {interstitialOpen && (
          <div className="modal-backdrop">
            <div className="modal-sheet" style={{ textAlign: 'center' }}>
              <span className="badge badge-gold" style={{ margin: '0 auto' }}>Interstitial Ad</span>
              <h3 style={{ margin: 0 }}>Preparing Your Appreciation Card…</h3>
              <p className="muted" style={{ margin: 0, fontSize: '0.8rem' }}>
                {state.settings.ads.interstitialUnitId
                  ? `AdMob Interstitial Unit: ${state.settings.ads.interstitialUnitId}`
                  : 'Clean non-intrusive Interstitial Ad slot (Owner controls live ID in Admin CMS)'}
              </p>
              <button
                className="btn btn-primary btn-block"
                disabled={interstitialCountdown > 0}
                onClick={() => triggerCelebration(activeSet, finalScore)}
              >
                {interstitialCountdown > 0 ? `Continue in ${interstitialCountdown}s…` : 'Open My Celebration Card 🎉'}
              </button>
            </div>
          </div>
        )}

        <BottomBannerAd ads={state.settings.ads} unitKey="bannerUnitIdQuiz" />
      </div>
    );
  }

  // Celebration & Fancy Appreciation Card Screen
  if (activeSet && finished) {
    return (
      <div className="app-shell">
        <ScreenHeader
          title="Quiz Completed!"
          subtitle="Appreciation / Practice Participation Card"
          theme={state.theme}
          onBack={() => { setActiveSet(null); setFinished(false); }}
          onToggleTheme={toggleTheme}
        />

        {showConfetti && (
          <div className="confetti-layer" aria-hidden="true">
            {Array.from({ length: 30 }).map((_, i) => (
              <span
                key={i}
                className="confetti-piece"
                style={{
                  left: `${(i * 3.4) % 98}%`,
                  animationDuration: `${2.8 + (i % 5) * 0.5}s`,
                  animationDelay: `${(i % 7) * 0.14}s`,
                }}
              >
                {PETALS[i % PETALS.length]}
              </span>
            ))}
          </div>
        )}

        <div className="screen-body">
          {/* Fancy Participation Card Preview */}
          <div
            className="card card-emerald stack"
            style={{
              alignItems: 'center',
              textAlign: 'center',
              padding: '22px 16px',
              borderWidth: 3,
              borderColor: '#C89B3C',
              gap: 10,
            }}
          >
            <span className="badge badge-gold">NOORMSQ APPRECIATION CARD</span>
            <AvatarBadge
              avatarId={currentUser?.avatarId || 'emerald'}
              photoAssetKey={currentUser?.photoAssetKey}
              size={84}
            />
            <h2 style={{ margin: 0, fontSize: '1.35rem', color: '#F7FAF8' }}>
              {currentUser?.name || 'Participant'}
            </h2>
            <div style={{ fontSize: '0.84rem', color: '#E3C372', fontWeight: 600 }}>
              Completed {activeSet.category} Practice Set ({activeSet.questions.length} Questions)
            </div>
            <div
              style={{
                background: 'rgba(255,255,255,0.12)',
                border: '1.5px solid #C89B3C',
                borderRadius: 14,
                padding: '12px 24px',
              }}
            >
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#F7FAF8' }}>
                {finalScore} / {activeSet.questions.length}
              </div>
              <div style={{ fontSize: '0.76rem', color: '#E3C372' }}>
                {awardedPts > 0 ? `+${awardedPts} points added to wallet!` : 'Practice attempt recorded'}
              </div>
            </div>
            <div style={{ fontSize: '0.72rem', color: '#D7E5DC', marginTop: 4 }}>
              Noormsq • Contact: {APP_INFO.ownerName} ({APP_INFO.ownerMobile})
            </div>
            <div style={{ fontSize: '0.67rem', color: '#B4CFC0', maxWidth: 310 }}>
              Practice appreciation card only — not a government certificate, board degree, or job guarantee.
            </div>
          </div>

          <canvas ref={canvasRef} style={{ display: 'none' }} />

          <div className="grid-2">
            <button className="btn btn-gold" onClick={handleDownloadCard}>
              <Download size={16} /> Save Card PNG
            </button>
            <button className="btn btn-primary" onClick={handleShareCard}>
              <Share2 size={16} /> Share Card
            </button>
          </div>
          <button className="btn btn-outline btn-block" onClick={() => startSet(activeSet)}>
            <RotateCcw size={16} /> Practice Again
          </button>
        </div>

        <BottomBannerAd ads={state.settings.ads} unitKey="bannerUnitIdQuiz" />
      </div>
    );
  }

  // Quiz Category Hub
  return (
    <div className="app-shell">
      <ScreenHeader
        title="50-Question Quizzes"
        subtitle="ITI, School, PSC, GK & Mock Tests"
        theme={state.theme}
        onBack={onBack}
        onToggleTheme={toggleTheme}
      />

      <div className="screen-body">
        <div className="card card-gold row" style={{ gap: 10 }}>
          <Award size={26} color="#C89B3C" />
          <div style={{ fontSize: '0.82rem' }}>
            Complete any <strong>50-question set</strong> to trigger the flower celebration, chime, and unlock your shareable <strong>Noormsq Appreciation Card</strong> with your photo &amp; name!
          </div>
        </div>

        <div className="tabs">
          {QUIZ_CATS.map((c) => (
            <button
              key={c}
              className={`tab-btn ${catFilter === c ? 'active' : ''}`}
              onClick={() => setCatFilter(c)}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="stack">
          {filteredSets.map((set) => (
            <button
              key={set.id}
              type="button"
              className="card stack"
              style={{ textAlign: 'left', cursor: 'pointer', color: 'var(--text)', width: '100%', gap: 8 }}
              onClick={() => startSet(set)}
            >
              <div className="row-between" style={{ width: '100%' }}>
                <div className="row">
                  <div className="nav-card-icon">
                    <HelpCircle size={20} />
                  </div>
                  <strong style={{ fontSize: '0.96rem' }}>{set.title}</strong>
                </div>
                <span className="badge badge-gold">{set.questions.length} Qs</span>
              </div>
              <div className="muted" style={{ fontSize: '0.8rem' }}>{set.description}</div>
              <div className="row-between" style={{ width: '100%' }}>
                <span className="badge">{set.category}</span>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--forest)' }}>
                  Start Test (+{state.settings.pointRules.quizComplete50} pts) →
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <BottomBannerAd ads={state.settings.ads} unitKey="bannerUnitIdQuiz" />
    </div>
  );
};
