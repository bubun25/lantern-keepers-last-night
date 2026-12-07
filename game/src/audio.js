// audio.js: the game's sounds, synthesized in the browser with WebAudio.
// No sound files: a soft pluck for a pickup, a low creak for the door, a
// chime for a puzzle solved, and a small arpeggio when the lamp is lit.

/** The audio state: a lazily created AudioContext, or null before the
 *  first user gesture (browsers refuse sound before one). */
export function newAudio() {
  return { ctx: null };
}

/** Create the context on the first gesture; safe to call on every click. */
export function unlock(audio) {
  if (audio.ctx) {
    if (audio.ctx.state === 'suspended') audio.ctx.resume();
    return;
  }
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audio.ctx = new Ctx();
  } catch {
    audio.ctx = null;
  }
}

/** One short sine note: `freq` Hz, `seconds` long, `gain` loud. */
function note(audio, freq, seconds, gain, when = 0) {
  if (!audio.ctx) return;
  const t0 = audio.ctx.currentTime + when;
  const osc = audio.ctx.createOscillator();
  const amp = audio.ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  osc.connect(amp);
  amp.connect(audio.ctx.destination);
  osc.start(t0);
  osc.stop(t0 + seconds + 0.05);
}

export function playClick(audio) {
  note(audio, 660, 0.06, 0.05);
}

export function playPickup(audio) {
  note(audio, 523, 0.1, 0.08);
  note(audio, 784, 0.14, 0.08, 0.07);
}

export function playSolve(audio) {
  note(audio, 523, 0.16, 0.1);
  note(audio, 659, 0.16, 0.1, 0.09);
  note(audio, 784, 0.24, 0.1, 0.18);
}

export function playWin(audio) {
  [523, 659, 784, 1047].forEach((f, i) => note(audio, f, 0.4, 0.09, i * 0.12));
}
