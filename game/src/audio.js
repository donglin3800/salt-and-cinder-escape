// Fully synthesised sound: rain-and-sea wash, clicks, lock clunks and the tide bell.
let ctx = null;
let muted = false;
let seaGain = null;

export function setMuted(value) {
  muted = value;
  if (seaGain) seaGain.gain.value = muted ? 0 : 0.05;
}
export const isMuted = () => muted;

function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  // Looping filtered noise, swelling slowly: surf against the harbour wall.
  const len = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.97 + white * 0.03;
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 520;
  seaGain = ctx.createGain();
  seaGain.gain.value = muted ? 0 : 0.05;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.022;
  lfo.connect(lfoGain).connect(seaGain.gain);
  src.connect(filter).connect(seaGain).connect(ctx.destination);
  src.start();
  lfo.start();
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.16, slideTo = null, delay = 0) {
  if (muted || !ensure()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function clunk(freq = 110, vol = 0.22) {
  tone(freq, 0.16, 'triangle', vol, freq * 0.55);
  tone(freq * 2.7, 0.07, 'square', vol * 0.25);
}

export const sfx = {
  click: () => tone(620, 0.05, 'triangle', 0.07),
  hover: () => {},
  pickup: () => { tone(520, 0.09, 'sine', 0.12); tone(780, 0.12, 'sine', 0.12, null, 0.07); },
  match: () => tone(1400, 0.18, 'sawtooth', 0.03, 300),
  lamp: () => { tone(340, 0.3, 'sine', 0.1, 520); },
  drawer: () => { tone(180, 0.22, 'triangle', 0.1, 120); },
  keyTurn: () => { clunk(240, 0.16); tone(880, 0.08, 'square', 0.05, null, 0.09); },
  keypad: (n) => tone(660 + n * 40, 0.07, 'square', 0.05),
  denied: () => { tone(196, 0.18, 'square', 0.08); tone(185, 0.24, 'square', 0.08, null, 0.16); },
  safeOpen: () => { clunk(90, 0.3); tone(440, 0.35, 'sine', 0.12, 660, 0.12); },
  dialTurn: () => { tone(300, 0.05, 'square', 0.06); clunk(150, 0.1); },
  dialSet: () => { clunk(130, 0.28); tone(587, 0.4, 'sine', 0.13, null, 0.1); tone(880, 0.5, 'sine', 0.1, null, 0.22); },
  screw: () => { for (let i = 0; i < 4; i++) tone(900 - i * 90, 0.05, 'square', 0.045, null, i * 0.09); },
  grate: () => clunk(80, 0.3),
  crank: () => { for (let i = 0; i < 5; i++) clunk(120 + i * 18, 0.14); },
  bell: () => { tone(392, 1.6, 'sine', 0.2); tone(587, 1.2, 'sine', 0.09); tone(784, 0.9, 'sine', 0.05); },
  escape: () => { [392, 494, 587, 784].forEach((f, i) => tone(f, 0.9, 'sine', 0.14, null, i * 0.16)); },
};
