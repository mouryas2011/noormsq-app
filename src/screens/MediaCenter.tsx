import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, Volume2, Video, Award } from 'lucide-react';
import { ScreenHeader } from '../components/ScreenHeader';
import { BottomBannerAd } from '../components/BottomBannerAd';
import { useApp } from '../context/AppContext';
import { getTodayKey } from '../constants/theme';
import { MediaItem, MediaTab } from '../types';

const MEDIA_TABS: { id: MediaTab; label: string }[] = [
  { id: 'quran_videos', label: 'Quran Videos' },
  { id: 'bayanaat', label: 'Bayanaat (A/V)' },
  { id: 'tafseer', label: 'Quran Tafseer' },
];

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

interface MediaCenterProps {
  onBack: () => void;
}

export const MediaCenter: React.FC<MediaCenterProps> = ({ onBack }) => {
  const { state, toggleTheme, getEngagement, completeMediaEngagement } = useApp();
  const [tab, setTab] = useState<MediaTab>('quran_videos');
  const [selected, setSelected] = useState<MediaItem | null>(state.media[0] || null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(210);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [listenedSec, setListenedSec] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const minSec = state.settings.pointRules.mediaMinSeconds;
  const todayEng = getEngagement(getTodayKey());

  const visibleItems = useMemo(() => state.media.filter((m) => m.tab === tab), [state.media, tab]);

  useEffect(() => {
    if (!selected) return;
    setIsPlaying(false);
    setBuffering(false);
    setCurrentTime(0);
    setDuration(selected.durationSec || 210);
    setListenedSec(0);
  }, [selected?.id]);

  // Smooth playback timer fallback for demo items without external stream URL
  useEffect(() => {
    if (!selected || !isPlaying) return;
    const hasStream = Boolean(selected.streamUrl);
    const id = window.setInterval(() => {
      setListenedSec((prev) => prev + 1);
      if (!hasStream) {
        setCurrentTime((t) => {
          const next = t + playbackRate;
          if (next >= duration) {
            setIsPlaying(false);
            return duration;
          }
          return next;
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [selected, isPlaying, playbackRate, duration]);

  const handleTogglePlay = () => {
    if (!selected) return;
    const el = selected.kind === 'video' ? videoRef.current : audioRef.current;
    if (selected.streamUrl && el) {
      if (isPlaying) {
        el.pause();
        setIsPlaying(false);
      } else {
        setBuffering(true);
        el.play()
          .then(() => {
            setBuffering(false);
            setIsPlaying(true);
          })
          .catch(() => {
            setBuffering(false);
            setIsPlaying(false);
          });
      }
      return;
    }

    // Smooth demo stream buffering simulation
    if (!isPlaying) {
      setBuffering(true);
      window.setTimeout(() => {
        setBuffering(false);
        setIsPlaying(true);
      }, 350);
    } else {
      setIsPlaying(false);
    }
  };

  const handleSeek = (val: number) => {
    setCurrentTime(val);
    const el = selected?.kind === 'video' ? videoRef.current : audioRef.current;
    if (selected?.streamUrl && el) {
      el.currentTime = val;
    }
  };

  const cycleRate = () => {
    const next = playbackRate === 1 ? 1.25 : playbackRate === 1.25 ? 1.5 : 1;
    setPlaybackRate(next);
    const el = selected?.kind === 'video' ? videoRef.current : audioRef.current;
    if (el) el.playbackRate = next;
  };

  const alreadyClaimed = selected ? todayEng.completedMedia.includes(selected.id) : false;
  const engageReady = listenedSec >= minSec;

  return (
    <div className="app-shell">
      <ScreenHeader
        title="Audio, Video & Bayanaat"
        subtitle="Quran Videos, Bayanaat & Tafseer Center"
        theme={state.theme}
        onBack={onBack}
        onToggleTheme={toggleTheme}
      />

      <div className="screen-body">
        {/* Built-in Player */}
        {selected && (
          <div className="card card-emerald stack" style={{ gap: 10 }}>
            <div className="row-between">
              <span className="badge badge-gold">
                {selected.kind === 'video' ? <Video size={12} /> : <Volume2 size={12} />}
                {selected.kind.toUpperCase()}
              </span>
              <span style={{ fontSize: '0.72rem', color: '#D7E5DC' }}>{selected.speaker}</span>
            </div>

            {selected.streamUrl && selected.kind === 'video' ? (
              <video
                ref={videoRef}
                src={selected.streamUrl}
                playsInline
                preload="metadata"
                onWaiting={() => setBuffering(true)}
                onPlaying={() => setBuffering(false)}
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || selected.durationSec)}
                onEnded={() => setIsPlaying(false)}
                style={{ width: '100%', borderRadius: 10, maxHeight: 200, background: '#0B1712' }}
              />
            ) : (
              <div
                style={{
                  borderRadius: 12,
                  background: 'rgba(15, 44, 32, 0.72)',
                  border: '1px solid rgba(200, 155, 60, 0.45)',
                  padding: '22px 14px',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '0.74rem', color: '#E3C372', fontWeight: 600 }}>
                  {selected.thumbnailLabel}
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 700, marginTop: 4 }}>{selected.title}</div>
                <div style={{ fontSize: '0.74rem', color: '#D3E2D8', marginTop: 4 }}>
                  {buffering ? 'Buffering stream…' : isPlaying ? 'Playing now (on-demand preview)' : 'Paused • Ready to play'}
                </div>
              </div>
            )}

            {selected.streamUrl && selected.kind === 'audio' && (
              <audio
                ref={audioRef}
                src={selected.streamUrl}
                preload="metadata"
                onWaiting={() => setBuffering(true)}
                onPlaying={() => setBuffering(false)}
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || selected.durationSec)}
                onEnded={() => setIsPlaying(false)}
              />
            )}

            {/* Seek Bar */}
            <div>
              <input
                type="range"
                min={0}
                max={Math.max(1, Math.floor(duration))}
                value={Math.floor(currentTime)}
                onChange={(e) => handleSeek(Number(e.target.value))}
                style={{ width: '100%', accentColor: '#C89B3C', cursor: 'pointer' }}
                aria-label="Seek media playback"
              />
              <div className="row-between" style={{ fontSize: '0.72rem', color: '#D7E5DC' }}>
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Playback Controls */}
            <div className="row-between">
              <button className="btn btn-gold btn-sm" onClick={handleTogglePlay}>
                {buffering ? <span className="spinner" /> : isPlaying ? <Pause size={16} /> : <Play size={16} />}
                <span>{buffering ? 'Buffering' : isPlaying ? 'Pause' : 'Play'}</span>
              </button>
              <button className="btn btn-outline btn-sm" style={{ color: '#F7FAF8', borderColor: 'rgba(255,255,255,0.35)' }} onClick={cycleRate}>
                Speed: {playbackRate}x
              </button>
              <button
                className="btn btn-primary btn-sm"
                style={{ border: '1px solid rgba(200,155,60,0.65)' }}
                disabled={alreadyClaimed || !engageReady}
                onClick={() => completeMediaEngagement(selected)}
              >
                <Award size={14} />
                <span>
                  {alreadyClaimed
                    ? 'Pts Claimed'
                    : engageReady
                    ? `Claim +${selected.kind === 'audio' ? state.settings.pointRules.audioBayanListen : state.settings.pointRules.videoWatch}`
                    : `${Math.max(0, minSec - listenedSec)}s`}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="tabs">
          {MEDIA_TABS.map((t) => (
            <button
              key={t.id}
              className={`tab-btn ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Media List */}
        <div className="stack">
          {visibleItems.map((item) => {
            const active = selected?.id === item.id;
            const claimed = todayEng.completedMedia.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                className="card row-between"
                style={{
                  textAlign: 'left',
                  cursor: 'pointer',
                  borderColor: active ? 'var(--gold)' : 'var(--border)',
                  width: '100%',
                  color: 'var(--text)',
                }}
                onClick={() => setSelected(item)}
              >
                <div className="row" style={{ gap: 10, minWidth: 0 }}>
                  <div className="nav-card-icon">
                    {item.kind === 'video' ? <Video size={19} /> : <Volume2 size={19} />}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{item.title}</div>
                    <div className="muted" style={{ fontSize: '0.73rem' }}>
                      {item.speaker} • {item.durationLabel} • {item.kind.toUpperCase()}
                    </div>
                  </div>
                </div>
                <span className={`badge ${claimed ? 'badge-paid' : 'badge-gold'}`}>
                  {claimed ? 'Done' : `+${item.pointsPerComplete}`}
                </span>
              </button>
            );
          })}
          {visibleItems.length === 0 && (
            <div className="card empty-state">No media items in this tab yet. Owner can publish streams from Admin Panel.</div>
          )}
        </div>
      </div>

      <BottomBannerAd ads={state.settings.ads} unitKey="bannerUnitIdMedia" />
    </div>
  );
};
