// audio.js — tiny WebAudio synth: chimes for finds, a thud for misses,
// a little festival arpeggio for the win. No audio files, no network.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensure();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const start = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  amp.gain.setValueAtTime(0, start);
  amp.gain.linearRampToValueAtTime(gain, start + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

export function playFind(combo) {
  const base = 660 * Math.pow(1.059, Math.min(combo, 8));
  tone(base, 0, 0.35, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.4, 'sine', 0.14);
  tone(base * 2, 0.14, 0.5, 'triangle', 0.1);
}

export function playMiss() {
  tone(150, 0, 0.22, 'square', 0.07);
  tone(110, 0.05, 0.28, 'square', 0.06);
}

export function playHint() {
  tone(880, 0, 0.3, 'triangle', 0.12);
  tone(1174, 0.1, 0.4, 'triangle', 0.1);
}

export function playWin() {
  [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) =>
    tone(f, i * 0.13, 0.55, 'triangle', 0.15));
}

export function playLose() {
  [392, 349, 311, 261].forEach((f, i) => tone(f, i * 0.18, 0.5, 'sine', 0.13));
}

export function playClick() {
  tone(520, 0, 0.09, 'triangle', 0.08);
}
