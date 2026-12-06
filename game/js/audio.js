// Ember & the Tide-Lantern — tiny synthesized sounds. No audio files:
// every blip is an oscillator through the Web Audio API, so the game
// stays offline and self-contained.

let ctx = null;

/** Lazily create the audio context (browsers require a user gesture first). */
function audioContext() {
  if (ctx === null) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = AC ? new AC() : null;
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** Play one short tone. */
function tone(freq, start, dur, type = 'sine', vol = 0.12) {
  const ac = audioContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, ac.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(vol, ac.currentTime + start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(ac.currentTime + start);
  osc.stop(ac.currentTime + start + dur + 0.05);
}

export const Sounds = {
  /** A soft click for any hotspot. */
  click() { tone(660, 0, 0.07, 'triangle', 0.08); },
  /** Two-note chime for picking something up. */
  pickup() { tone(523, 0, 0.12, 'sine', 0.12); tone(784, 0.09, 0.16, 'sine', 0.12); },
  /** A low wooden thud for a wrong use. */
  thud() { tone(140, 0, 0.14, 'sine', 0.14); },
  /** A creak for the chest opening. */
  creak() { tone(220, 0, 0.22, 'sawtooth', 0.05); tone(330, 0.08, 0.2, 'sawtooth', 0.04); },
  /** A bright little arpeggio for lighting the lantern. */
  kindle() {
    tone(392, 0, 0.18, 'sine', 0.12);
    tone(523, 0.1, 0.18, 'sine', 0.12);
    tone(659, 0.2, 0.24, 'sine', 0.12);
    tone(784, 0.32, 0.4, 'sine', 0.12);
  },
};
