// Tiny WebAudio synth: pop on find, buzz on wrong, chime arpeggio on morning clear.
let ctx = null;
let muted = false;
function ensureCtx() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slideTo = null) {
  if (muted) return;
  const ac = ensureCtx(); if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator(); const g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
export function playFind(streak) {
  const base = 520 + Math.min(streak, 5) * 70;
  tone(base, 0.12, 'sine', 0.16, 0, base * 1.6);
  tone(base * 2, 0.1, 'triangle', 0.08, 0.05);
}
export function playWrong() { tone(160, 0.22, 'sawtooth', 0.07, 0, 90); }
export function playHint() { tone(880, 0.15, 'triangle', 0.1); tone(1174, 0.18, 'triangle', 0.08, 0.1); }
export function playMorningClear() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, i * 0.11)); }
export function playBoss() { [392, 370, 392, 311].forEach((f, i) => tone(f, 0.25, 'square', 0.05, i * 0.16)); }
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }
