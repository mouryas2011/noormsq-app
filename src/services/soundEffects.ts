/**
 * Lightweight zero-dependency Web Audio API engine:
 * - Soft ambient chime preview for offline/unconfigured media items (D-01 fix)
 * - Joyful celebration melody on completing a 50-question Quiz
 */

let sharedCtx: AudioContext | null = null;
let previewInterval: number | null = null;

function getCtx(): AudioContext | null {
  try {
    const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    if (!sharedCtx) sharedCtx = new AudioCtor();
    if (sharedCtx.state === 'suspended') {
      sharedCtx.resume().catch(() => {});
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

export function playSoftNote(freq: number, durationSec = 0.65, volume = 0.06): void {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationSec + 0.02);
  } catch {
    // Non-blocking
  }
}

export function startAmbientPreview(): void {
  stopAmbientPreview();
  const notes = [261.63, 293.66, 329.63, 392.0, 440.0, 392.0, 329.63];
  let idx = 0;
  playSoftNote(notes[idx % notes.length], 1.1, 0.05);
  idx += 1;
  previewInterval = window.setInterval(() => {
    playSoftNote(notes[idx % notes.length], 1.1, 0.045);
    idx += 1;
  }, 1800);
}

export function stopAmbientPreview(): void {
  if (previewInterval !== null) {
    window.clearInterval(previewInterval);
    previewInterval = null;
  }
}

export function playCelebrationFanfare(): void {
  const melody = [
    { f: 523.25, t: 0 },
    { f: 659.25, t: 120 },
    { f: 783.99, t: 240 },
    { f: 1046.5, t: 380 },
    { f: 783.99, t: 540 },
    { f: 1046.5, t: 680 },
  ];
  for (const n of melody) {
    window.setTimeout(() => playSoftNote(n.f, 0.55, 0.08), n.t);
  }
}
