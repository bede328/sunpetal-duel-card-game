// Tiny WebAudio synth — no audio files, everything is an oscillator.
let ctx = null, muted = false;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur = 0.12, type = 'sine', gain = 0.08, when = 0) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const t = a.currentTime + when;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
export const sfx = {
  click: () => tone(660, 0.06, 'triangle', 0.05),
  pick: () => { tone(520, 0.08, 'triangle', 0.06); tone(780, 0.08, 'triangle', 0.05, 0.05); },
  flip: () => tone(340, 0.1, 'sine', 0.06),
  hit: () => { tone(140, 0.22, 'sawtooth', 0.09); tone(90, 0.28, 'square', 0.05, 0.02); },
  counter: () => { tone(880, 0.1, 'triangle', 0.07); tone(1174, 0.16, 'triangle', 0.07, 0.08); },
  mend: () => { tone(523, 0.14, 'sine', 0.06); tone(659, 0.18, 'sine', 0.06, 0.1); },
  win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.24, 'triangle', 0.08, i * 0.13)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, 'sine', 0.08, i * 0.17)),
};
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }
