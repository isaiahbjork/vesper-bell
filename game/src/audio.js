// Every sound is synthesised with Web Audio at play time: the bell's toll on a parry (higher for a
// PERFECT, climbing with the chain), glass breaking, the choir's low drone, a thud on a hit.
let ctx = null;
let master = null;
let muted = false;

/** Browsers start audio only after a click or key; call this from the first one. */
export function wakeAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return;
  ctx = new Ctor();
  master = ctx.createGain();
  master.gain.value = 0.32;
  master.connect(ctx.destination);
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.32;
  return muted;
}

function tone(freq, length, type, gain, when = 0, slide = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + length);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.006);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(amp);
  amp.connect(master);
  osc.start(t);
  osc.stop(t + length + 0.02);
}

function noise(length, gain, cutoff) {
  if (!ctx) return;
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * length), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = cutoff;
  const amp = ctx.createGain();
  amp.gain.value = gain;
  src.connect(filter);
  filter.connect(amp);
  amp.connect(master);
  src.start();
}

/** A bell: a fundamental and its bright partials, which ring and fade. */
function toll(base, gain) {
  for (const [ratio, g, len] of [[1, 1, 0.9], [2.0, 0.5, 0.6], [2.76, 0.35, 0.45], [5.4, 0.2, 0.25]]) tone(base * ratio, len, 'sine', gain * g);
}

const CHAIN_NOTES = [523, 587, 659, 784, 880, 1047, 1175];

/** Plays the sound for each of this frame's events. */
export function playEvents(events) {
  if (!ctx || muted) return;
  for (const e of events) {
    switch (e.type) {
      case 'parry':
        if (e.perfects) toll(784, 0.5);
        else if (e.caught) toll(523, 0.35);
        else tone(330, 0.08, 'triangle', 0.15);
        break;
      case 'whiff':
        tone(180, 0.18, 'square', 0.06, 0, 0.6);
        break;
      case 'graze':
        tone(2400, 0.03, 'sine', 0.05);
        break;
      case 'kill':
        noise(e.boss ? 1.2 : 0.22, e.boss ? 0.5 : 0.25, 2500);
        tone(CHAIN_NOTES[Math.min(CHAIN_NOTES.length - 1, e.chain - 1)], 0.25, 'triangle', 0.18);
        if (e.boss) toll(262, 0.6);
        break;
      case 'chip':
        tone(1400, 0.05, 'triangle', 0.08);
        break;
      case 'hit':
        tone(110, 0.5, 'sawtooth', 0.3, 0, 0.4);
        noise(0.4, 0.35, 400);
        break;
      case 'lance':
        tone(600, 0.25, 'sawtooth', 0.08, 0, 2);
        break;
      case 'wave':
      case 'clear':
        toll(392, 0.25);
        toll(523, 0.2);
        break;
      case 'boss':
        tone(98, 1.4, 'sawtooth', 0.15, 0, 0.5);
        toll(196, 0.4);
        break;
      case 'life':
        [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'square', 0.08, i * 0.08));
        break;
      case 'over':
        [392, 330, 262, 196].forEach((f, i) => toll(f, 0.3 - i * 0.04));
        break;
      default:
        break;
    }
  }
}
