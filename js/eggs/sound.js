const MUTE_KEY = 'boss-muted';
const AudioEngine = window.AudioContext ?? window.webkitAudioContext;
let audio;
let muted = localStorage.getItem(MUTE_KEY) === '1';

export const isMuted = () => muted;

export function toggleMute() {
  muted = !muted;
  localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
}

// Browsers only start audio from a tap.
export function wakeSound() {
  if (!AudioEngine) return;
  audio ??= new AudioEngine();
  audio.resume();
}

function tone({ from, to, ms, wave, volume, delay }) {
  const start = audio.currentTime + delay / 1000;
  const end = start + ms / 1000;
  const voice = audio.createOscillator();
  const level = audio.createGain();
  voice.type = wave;
  voice.frequency.setValueAtTime(from, start);
  voice.frequency.exponentialRampToValueAtTime(to, end);
  level.gain.setValueAtTime(volume, start);
  level.gain.exponentialRampToValueAtTime(.0001, end);
  voice.connect(level).connect(audio.destination);
  voice.start(start);
  voice.stop(end);
}

const note = (from, to, ms, wave, volume, delay) => ({ from, to, ms, wave, volume, delay });
const tune = (pitches, gap, ms) => pitches.map((pitch, i) => note(pitch, pitch, ms, 'triangle', .09, i * gap));

const SOUNDS = {
  shoot: [note(900, 500, 45, 'square', .012, 0)],
  hit: [note(240, 120, 70, 'square', .04, 0)],
  pop: [note(500, 900, 80, 'triangle', .07, 0)],
  hurt: [note(300, 60, 380, 'sawtooth', .1, 0)],
  power: tune([660, 880, 1320], 60, 110),
  combo: tune([880, 1175], 70, 100),
  beam: [note(1400, 300, 420, 'sawtooth', .05, 0)],
  slam: [note(140, 40, 420, 'sine', .25, 0)],
  enter: tune([196, 185, 175, 147], 150, 260),
  beaten: tune([523, 659, 784, 1047], 90, 200),
  win: tune([523, 659, 784, 1047, 784, 1047, 1319], 110, 260),
  lose: tune([392, 330, 262, 196], 180, 320),
  heartbeat: [note(70, 45, 110, 'sine', .35, 0), note(64, 40, 120, 'sine', .26, 170)],
  scream: [note(1200, 300, 900, 'sawtooth', .12, 0), note(1500, 420, 900, 'square', .05, 30), note(900, 200, 1000, 'sawtooth', .1, 60)]
};

export function sfx(name) {
  if (muted || !audio) return;
  SOUNDS[name].forEach(tone);
}
