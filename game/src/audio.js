// Twin Panels — tiny WebAudio sound effects, no audio files.
// Every sound is a short oscillator envelope created on first user gesture.

let ctx = null;
let muted = false;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type, gain) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const env = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  env.gain.setValueAtTime(0.0001, t0);
  env.gain.exponentialRampToValueAtTime(gain || 0.16, t0 + 0.015);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function soundFind(streak) {
  const base = 660 + Math.min(streak, 8) * 40;
  tone(base, 0, 0.14, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.2, 'sine', 0.16);
}

export function soundWrong() {
  tone(160, 0, 0.22, 'square', 0.07);
  tone(120, 0.05, 0.24, 'square', 0.06);
}

export function soundHint() {
  tone(880, 0, 0.12, 'triangle', 0.14);
  tone(1174, 0.1, 0.18, 'triangle', 0.12);
}

export function soundClick() {
  tone(520, 0, 0.07, 'triangle', 0.1);
}

export function soundWin() {
  [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.32, 'triangle', 0.16));
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
