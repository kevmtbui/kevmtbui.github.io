const STORAGE_KEY = "sound";
const MASTER = 0.25;
const WINDOW = 0.1;
const CAP = 4;

let enabled = readStored();
let armed = false;
let ctx = null;
let master = null;
let noise = null;
const recent = [];
let paintButtons = () => {};

function readStored() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "on";
  } catch {
    return false;
  }
}

function writeStored(on) {
  try {
    localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
  } catch {
    /* private mode */
  }
}

function paint() {
  paintButtons();
}

export function soundIsOn() {
  return enabled;
}

export function setSoundArmed(on) {
  armed = Boolean(on);
}

function ensure() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!ctx) {
    ctx = new AudioCtx();
    master = ctx.createGain();
    master.gain.value = MASTER;
    master.connect(ctx.destination);
    const length = Math.floor(ctx.sampleRate * 0.4);
    noise = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function unlockSound() {
  if (enabled) ensure();
}

export function setSoundOn(on) {
  enabled = Boolean(on);
  writeStored(enabled);
  if (enabled) ensure();
  paint();
}

export function createSoundButton() {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "sound-toggle";
  const draw = () => {
    button.textContent = enabled ? "Sound on" : "Sound off";
    button.setAttribute("aria-pressed", enabled ? "true" : "false");
  };
  draw();
  const previous = paintButtons;
  paintButtons = () => {
    previous();
    draw();
  };
  button.addEventListener("click", () => setSoundOn(!enabled));
  return button;
}

export function primeSound() {
  const onGesture = (event) => {
    const target = event.target;
    if (target instanceof Element && target.closest(".sound-toggle")) return;
    unlockSound();
  };
  window.addEventListener("pointerdown", onGesture, true);
  window.addEventListener("keydown", onGesture, true);
}

function prune(now) {
  for (let i = recent.length - 1; i >= 0; i -= 1) {
    if (now - recent[i] > WINDOW) recent.splice(i, 1);
  }
}

function envelope(start, peak, attack, decay) {
  const gain = ctx.createGain();
  const level = Math.max(0.0002, peak);
  const peakAt = start + attack;
  const end = peakAt + decay;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(level, peakAt);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);
  return { gain, end };
}

function noiseBurst(start, length, frequency, type, q, peak) {
  const attack = Math.min(0.01, length * 0.12);
  const decay = Math.max(0.02, length - attack);
  const source = ctx.createBufferSource();
  source.buffer = noise;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = frequency;
  filter.Q.value = q;
  const { gain, end } = envelope(start, peak, attack, decay);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  source.start(start);
  source.stop(end + 0.02);
}

function tone(type, frequency, start, attack, decay, peak, detune) {
  const node = ctx.createOscillator();
  node.type = type;
  node.frequency.setValueAtTime(Math.max(40, frequency), start);
  if (detune) node.detune.setValueAtTime(detune, start);
  const { gain, end } = envelope(start, peak, attack, decay);
  node.connect(gain);
  gain.connect(master);
  node.start(start);
  node.stop(end + 0.02);
  return node;
}

function swish(start, pitch) {
  noiseBurst(start, 0.18, 4000 * pitch, "bandpass", 0.8, 0.55);
}

function clank(start, pitch) {
  tone("triangle", 520 * pitch, start, 0.004, 0.25, 0.38, -8);
  tone("square", 780 * pitch, start, 0.004, 0.25, 0.16, 14);
  noiseBurst(start, 0.035, 2500, "bandpass", 0.7, 0.14);
}

function thock(start, pitch) {
  tone("sine", 160 * pitch, start, 0.004, 0.09, 0.5, 0);
  noiseBurst(start, 0.03, 380, "lowpass", 0.7, 0.26);
}

function bounce(start, pitch, index) {
  const level = 0.6 * 0.55 ** index;
  const node = ctx.createOscillator();
  node.type = "sine";
  const from = Math.max(40, 140 * pitch);
  const to = Math.max(40, 70 * pitch);
  node.frequency.setValueAtTime(from, start);
  node.frequency.exponentialRampToValueAtTime(to, start + 0.06);
  const { gain, end } = envelope(start, level, 0.004, 0.116);
  node.connect(gain);
  gain.connect(master);
  node.start(start);
  node.stop(end + 0.02);
}

function startCue(cue, now) {
  const pitch = cue.pitch || 1;
  if (cue.kind === "swish") swish(now, pitch);
  else if (cue.kind === "rim") clank(now, pitch);
  else if (cue.kind === "board") thock(now, pitch);
  else bounce(now, pitch, cue.bounce || 0);
}

export function playCues(cues) {
  if (!armed || !enabled || !ctx || ctx.state !== "running" || !cues.length) return;
  const now = ctx.currentTime;
  prune(now);
  const ranked = cues.slice().sort((a, b) => a.rank - b.rank || a.at - b.at);
  for (const cue of ranked) {
    if (recent.length >= CAP) break;
    recent.push(now);
    startCue(cue, now);
  }
}
