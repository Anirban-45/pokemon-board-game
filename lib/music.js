// Background music: an original, gentle chiptune town loop played with Web Audio
// (no audio files). Very quiet on purpose. On/off is saved in localStorage 'johto.sound'.

const VOL = 0.05;           // master volume (0..1): kept very light
const BPM = 92, EIGHTH = 60 / BPM / 2;
const _ = null, H = -1;     // _ = rest, H = hold the previous note

// Melody, 8 bars of eighth notes (MIDI numbers). I–vi–IV–V in F major.
const MEL = [
  72, H, 69, H, 67, 69, 72, H,
  74, H, 72, 69, H, H, 65, H,
  67, H, 70, H, 74, H, 72, 70,
  69, H, H, 67, H, H, _, _,
  72, H, 69, H, 67, 69, 72, H,
  76, H, 74, 72, H, 69, H, H,
  70, H, 74, H, 72, H, 70, 67,
  65, H, H, H, _, _, _, _,
];
// One chord per bar: [bass root, chord tones for the soft arpeggio]
const CH = [
  [41, [65, 69, 72]], [38, [62, 65, 69]], [34, [58, 62, 65]], [36, [60, 64, 67]],
  [41, [65, 69, 72]], [33, [57, 60, 64]], [34, [58, 62, 65]], [36, [60, 64, 67]],
];

const hz = m => 440 * 2 ** ((m - 69) / 12);
let ctx, out, timer, step = 0, next = 0;

function note(type, m, t, len, vol) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = hz(m);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.05);
}

function schedule() {
  while (next < ctx.currentTime + 0.4) {
    const i = step % MEL.length, bar = Math.floor(i / 8), [root, tones] = CH[bar], m = MEL[i];
    if (m > 0) { let n = 1; while (MEL[(i + n) % MEL.length] === H) n++; note('triangle', m, next, n * EIGHTH * 0.95, 0.5); }
    if (i % 2 === 0) note('triangle', i % 4 === 0 ? root : root + 7, next, EIGHTH * 1.8, 0.55);
    note('square', tones[(i % 8) % 3] + (i % 8 >= 6 ? 12 : 0), next, EIGHTH * 0.6, 0.07);
    next += EIGHTH; step++;
  }
}

export function musicOn() {
  if (typeof window === 'undefined') return;
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200;
    out = ctx.createGain(); out.gain.value = 0; out.connect(lp).connect(ctx.destination);
  }
  ctx.resume();
  if (timer) return;
  out.gain.cancelScheduledValues(ctx.currentTime);
  out.gain.setValueAtTime(out.gain.value, ctx.currentTime);
  out.gain.linearRampToValueAtTime(VOL, ctx.currentTime + 1.5); // fade in
  step = 0; next = ctx.currentTime + 0.1; schedule(); timer = setInterval(schedule, 150);
}

export function musicOff() {
  if (!ctx || !timer) return;
  clearInterval(timer); timer = null;
  out.gain.cancelScheduledValues(ctx.currentTime);
  out.gain.setValueAtTime(out.gain.value, ctx.currentTime);
  out.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.4); // fade out
}

export const soundSaved = () => { try { return localStorage.getItem('johto.sound') === '1'; } catch { return false; } };
export const saveSound = on => { try { localStorage.setItem('johto.sound', on ? '1' : '0'); } catch {} };
