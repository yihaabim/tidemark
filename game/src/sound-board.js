// Every sound is synthesised with Web Audio at play time: a chime for a find, a dull knock for a miss,
// a wash of noise when a rung goes under, a rising whistle for the flare, a bright run for a push-back.
let audio = null;
let muted = false;

function context() {
  if (!audio) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audio = new Ctor();
  }
  if (audio.state === 'suspended') audio.resume();
  return audio;
}

function tone(freq, start, length, type = 'sine', gain = 0.18, slideTo = null) {
  const ac = context();
  if (!ac) return;
  const t = ac.currentTime + start;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + length);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + length + 0.05);
}

function wash(length, gain = 0.12) {
  const ac = context();
  if (!ac) return;
  const n = Math.floor(ac.sampleRate * length);
  const buffer = ac.createBuffer(1, n, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / n);
  const src = ac.createBufferSource();
  const filter = ac.createBiquadFilter();
  const amp = ac.createGain();
  filter.type = 'lowpass';
  filter.frequency.value = 700;
  amp.gain.value = gain;
  src.buffer = buffer;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start();
}

const SOUNDS = {
  found: (streak) => { tone(660 + streak * 90, 0, 0.18); tone(990 + streak * 120, 0.08, 0.28, 'triangle', 0.12); },
  miss: () => tone(150, 0, 0.22, 'square', 0.08, 90),
  rung: () => wash(0.9),
  lost: () => tone(320, 0, 0.5, 'sine', 0.12, 140),
  flare: () => tone(400, 0, 0.5, 'sawtooth', 0.06, 1400),
  'push-back': () => [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.07, 0.2, 'triangle', 0.12)),
  splash: () => wash(0.35, 0.08),
  'set-over': () => [784, 659, 523].forEach((f, i) => tone(f, i * 0.12, 0.3, 'sine', 0.12)),
};

export function playEventSound(event) {
  if (muted) return;
  const play = SOUNDS[event.type];
  if (play) play(event.streak ?? 0);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
