import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, Volume2, Video, Award, Radio } from 'lucide-react';
import { ScreenHeader } from '../components/ScreenHeader';
import { BottomBannerAd } from '../components/BottomBannerAd';
import { useApp } from '../context/AppContext';
import { getTodayKey } from '../constants/theme';
import { getAssetObjectUrl } from '../services/mediaCache';
import { startAmbientPreview, stopAmbientPreview } from '../services/soundEffects';
import { MediaItem, MediaTab } from '../types';

const MEDIA_TABS: { id: MediaTab; label: string }[] = [
  { id: 'quran_videos', label: 'Quran Videos' },
  { id: 'bayanaat', label: 'Bayanaat (Audio & Video)' },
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
  const { state, toggleTheme, getEngagement, completeMediaEngagement, showToast } = useApp();
  const [tab, setTab] = useState<MediaTab>('quran_videos');
  const [selectedId, setSelectedId] = useState<string | null>(state.media[0]?.id || null);
  const [resolvedSrc, setResolvedSrc] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(210);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [listenedSec, setListenedSec] = useState(0);
  const [streamError, setStreamError] = useState('');

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const minSec = state.settings.pointRules.mediaMinSeconds;
  const todayEng = getEngagement(getTodayKey());

  // Deduplicate & show only published streams (D-02 fix)
  const uniqueMedia = useMemo(() => {
    const seen = new Set<string>();
    return state.media.filter((m) => {
      if ((m.status || 'published') !== 'published') return false;
      if (seen.has(m.id)) return false;
      seen.add(m.id);
      return true;
    });
  }, [state.media]);

  const visibleItems = useMemo(() => uniqueMedia.filter((m) => m.tab === tab), [uniqueMedia, tab]);
  const selected: MediaItem | null = useMemo(
    () => uniqueMedia.find((m) => m.id === selectedId) || visibleItems[0] || uniqueMedia[0] || null,
    [uniqueMedia, selectedId, visibleItems]
  );

  // Resolve direct device uploaded IndexedDB asset OR remote stream URL, releasing memory on change
  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    stopAmbientPreview();
    setIsPlaying(false);
    setBuffering(false);
    setCurrentTime(0);
    setListenedSec(0);
    setStreamError('');
    setDuration(selected?.durationSec || 210);

    if (selected?.mediaAssetKey) {
      getAssetObjectUrl(selected.mediaAssetKey).then((url) => {
        if (!active) {
          if (url) URL.revokeObjectURL(url);
          return;
        }
        objectUrl = url;
        setResolvedSrc(url);
      });
    } else {
      setResolvedSrc(selected?.streamUrl || null);
    }

    return () => {
      active = false;
      stopAmbientPreview();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeAttribute('src');
        audioRef.current.load();
      }
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.removeAttribute('src');
        videoRef.current.load();
      }
    };
  }, [selected?.id, selected?.mediaAssetKey, selected?.streamUrl, selected?.durationSec]);

  // Reliable engagement timer & fallback playback progression (D-01 fix)
  useEffect(() => {
    if (!selected || !isPlaying) return;
    const hasRealMedia = Boolean(resolvedSrc);
    const id = window.setInterval(() => {
      setListenedSec((prev) => prev + 1);
      if (!hasRealMedia) {
        setCurrentTime((t) => {
          const next = t + playbackRate;
          if (next >= duration) {
            setIsPlaying(false);
            stopAmbientPreview();
            return duration;
          }
          return next;
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [selected, isPlaying, resolvedSrc, playbackRate, duration]);

  const handleTogglePlay = () => {
    if (!selected) return;
    setStreamError('');
    const el = selected.kind === 'video' ? videoRef.current : audioRef.current;

    if (resolvedSrc && el) {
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
            setStreamError('External stream unreachable — switching to safe audio preview mode.');
            startAmbientPreview();
            setIsPlaying(true);
          });
      }
      return;
    }

    // Playable Web Audio API gentle preview so player NEVER stays stuck on a dead screen (D-01 fix)
    if (!isPlaying) {
      setBuffering(true);
      window.setTimeout(() => {
        setBuffering(false);
        startAmbientPreview();
        setIsPlaying(true);
      }, 250);
    } else {
      stopAmbientPreview();
      setIsPlaying(false);
    }
  };

  const handleSeek = (val: number) => {
    setCurrentTime(val);
    const el = selected?.kind === 'video' ? videoRef.current : audioRef.current;
    if (resolvedSrc && el) {
      try {
        el.currentTime = val;
      } catch {
        // Ignore seek error before metadata loads
      }
    }
  };

  const cycleRate = () => {
    const next = playbackRate === 1 ? 1.25 : playbackRate === 1.25 ? 1.5 : 1;
    setPlaybackRate(next);
    const el = selected?.kind === 'video' ? videoRef.current : audioRef.current;
    if (el) el.playbackRate = next;
    showToast(`Playback speed: ${next}x`);
  };

  const alreadyClaimed = selected ? todayEng.completedMedia.includes(selected.id) : false;
  const engageReady = listenedSec >= minSec;
  const remainingSec = Math.max(0, minSec - listenedSec);
  const rewardPts = selected
    ? selected.kind === 'audio'
      ? state.settings.pointRules.audioBayanListen
      : state.settings.pointRules.videoWatch
    : 0;

  return (
    <div className="app-shell">
      <ScreenHeader
        title="Audio, Video & Bayanaat"
        subtitle={`${uniqueMedia.length} unique streams • Chunk buffering`}
        theme={state.theme}
        onBack={onBack}
        onToggleTheme={toggleTheme}
      />

      <div className="screen-body">
        {selected && (
          <div className="card card-emerald stack" style={{ gap: 10 }}>
            <div className="row-between">
              <span className="badge badge-gold">
                {selected.kind === 'video' ? <Video size={12} /> : <Volume2 size={12} />}
                {selected.kind.toUpperCase()}
              </span>
              <span style={{ fontSize: '0.72rem', color: '#D7E5DC' }}>{selected.speaker}</span>
            </div>

            {resolvedSrc && selected.kind === 'video' && !streamError ? (
              <video
                ref={videoRef}
                src={resolvedSrc}
                playsInline
                preload="metadata"
                controls={false}
                onWaiting={() => setBuffering(true)}
                onPlaying={() => setBuffering(false)}
                onError={() => {
                  setBuffering(false);
                  setStreamError('Video URL unavailable — tap Play for preview mode or replace in Admin CMS.');
                }}
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || selected.durationSec)}
                onEnded={() => setIsPlaying(false)}
                style={{ width: '100%', borderRadius: 12, maxHeight: 210, background: '#0F2C20' }}
              />
            ) : (
              <div
                style={{
                  borderRadius: 12,
                  background: 'linear-gradient(135deg, #163D2D 0%, #2B664C 100%)',
                  border: '1px solid rgba(200, 155, 60, 0.55)',
                  padding: '22px 14px',
                  textAlign: 'center',
                }}
              >
                <div className="row" style={{ justifyContent: 'center', gap: 6, color: '#F0CF7B', fontSize: '0.76rem', fontWeight: 700 }}>
                  <Radio size={15} />
                  <span>{resolvedSrc ? 'Cloud / Uploaded Stream Ready' : 'Live Audio Preview Ready (Upload MP3/MP4 in Admin CMS)'}</span>
                </div>
                <div style={{ fontSize: '1.08rem', fontWeight: 700, marginTop: 6 }}>{selected.title}</div>
                <div style={{ fontSize: '0.76rem', color: '#D7E5DC', marginTop: 4 }}>
                  {buffering
                    ? 'Buffering stream…'
                    : isPlaying
                    ? `Playing • Timer running (${listenedSec}s / ${minSec}s)`
                    : 'Paused • Tap Play to start stream & engagement timer'}
                </div>
                {streamError && (
                  <div style={{ fontSize: '0.72rem', color: '#F8D47A', marginTop: 6 }}>{streamError}</div>
                )}
              </div>
            )}

            {resolvedSrc && selected.kind === 'audio' && (
              <audio
                ref={audioRef}
                src={resolvedSrc}
                preload="metadata"
                onWaiting={() => setBuffering(true)}
                onPlaying={() => setBuffering(false)}
                onError={() => {
                  setBuffering(false);
                  setStreamError('Audio URL unavailable — switched to preview mode.');
                }}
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
                aria-label="Seek playback"
              />
              <div className="row-between" style={{ fontSize: '0.72rem', color: '#D7E5DC' }}>
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Playback & Uniform Timer Controls */}
            <div className="row-between" style={{ flexWrap: 'wrap', gap: 6 }}>
              <button className="btn btn-gold btn-sm" onClick={handleTogglePlay}>
                {buffering ? <span className="spinner" /> : isPlaying ? <Pause size={16} /> : <Play size={16} />}
                <span>{buffering ? 'Buffering' : isPlaying ? 'Pause' : 'Play'}</span>
              </button>
              <button
                className="btn btn-outline btn-sm"
                style={{ color: '#F7FAF8', borderColor: 'rgba(255,255,255,0.35)' }}
                onClick={cycleRate}
              >
                Speed: {playbackRate}x
              </button>
              <button
                className="btn btn-primary btn-sm"
                style={{ border: '1px solid rgba(200,155,60,0.7)' }}
                disabled={alreadyClaimed || !engageReady}
                onClick={() => completeMediaEngagement(selected)}
              >
                <Award size={14} />
                <span>
                  {alreadyClaimed
                    ? 'Claimed ✓'
                    : engageReady
                    ? `Claim +${rewardPts} pts`
                    : `Listen ${remainingSec}s`}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Full Non-Clipped Tabs (D-03 fix) */}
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

        {/* Stream List (Zero Duplicates, D-02 fix) */}
        <div className="stack">
          {visibleItems.map((item) => {
            const active = selected?.id === item.id;
            const claimed = todayEng.completedMedia.includes(item.id);
            const pts = item.kind === 'audio' ? state.settings.pointRules.audioBayanListen : state.settings.pointRules.videoWatch;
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
                onClick={() => setSelectedId(item.id)}
              >
                <div className="row" style={{ gap: 10, minWidth: 0 }}>
                  <div className="nav-card-icon">
                    {item.kind === 'video' ? <Video size={19} /> : <Volume2 size={19} />}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{item.title}</div>
                    <div className="muted" style={{ fontSize: '0.73rem' }}>
                      {item.speaker} • {item.durationLabel} • {item.kind.toUpperCase()}
                      {item.mediaAssetKey || item.streamUrl ? ' • Media Ready' : ''}
                    </div>
                  </div>
                </div>
                <span className={`badge ${claimed ? 'badge-paid' : 'badge-gold'}`}>
                  {claimed ? 'Done' : `+${pts} pts`}
                </span>
              </button>
            );
          })}
          {visibleItems.length === 0 && (
            <div className="card empty-state">No media items in this tab yet. Upload MP3/MP4 files or stream URLs in Admin CMS.</div>
          )}
        </div>
      </div>

      <BottomBannerAd ads={state.settings.ads} unitKey="bannerUnitIdMedia" />
    </div>
  );
};
