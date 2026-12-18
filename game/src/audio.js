// Synthesised sound: no audio files, everything is WebAudio oscillators + noise.
let ctx = null, muted = false;
export function toggleMute() { muted = !muted; return muted; }
function ac() { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; }
function tone(freq, dur, type = 'sine', gain = 0.16, slide = 0, delay = 0) {
  if (muted) return; const c = ac(), t = c.currentTime + delay;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, gain = 0.12, delay = 0) {
  if (muted) return; const c = ac(), t = c.currentTime + delay;
  const buf = c.createBuffer(1, c.sampleRate * dur, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = c.createBufferSource(); src.buffer = buf;
  const g = c.createGain(); g.gain.value = gain;
  const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
  src.connect(f).connect(g).connect(c.destination); src.start(t);
}
export const sfx = {
  draw: () => noise(0.08, 0.05),
  play: () => { tone(520, 0.12, 'triangle', 0.14, 240); noise(0.06, 0.06); },
  hit: (big) => { noise(big ? 0.3 : 0.16, big ? 0.22 : 0.14); tone(big ? 90 : 130, 0.25, 'sine', 0.22, -50); },
  shield: () => { tone(340, 0.2, 'sine', 0.12, 160); tone(680, 0.24, 'sine', 0.07, 0, 0.05); },
  heal: () => [523, 659, 784].forEach((f, i) => tone(f, 0.22, 'sine', 0.1, 0, i * 0.07)),
  combo: () => [660, 880, 1100, 1320].forEach((f, i) => tone(f, 0.16, 'square', 0.06, 0, i * 0.05)),
  hurt: () => tone(200, 0.2, 'sawtooth', 0.1, -90),
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.4, 'triangle', 0.14, 0, i * 0.11)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.45, 'triangle', 0.13, 0, i * 0.16)),
  click: () => tone(700, 0.06, 'triangle', 0.08),
};
