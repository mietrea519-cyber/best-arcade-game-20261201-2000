// All sound comes from this file: tiny WebAudio bleeps synthesized on the fly,
// no audio files, no network. The game starts muted until the player first
// interacts, because browsers only allow audio after a gesture.

export function createSoundBank() {
  let ctx = null;
  let muted = false;
  let master = null;

  const ensure = () => {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.16;
    master.connect(ctx.destination);
    return ctx;
  };

  const tone = (freq, dur, type = 'sine', slideTo = null, delay = 0, volume = 1) => {
    if (muted) return;
    const ac = ensure();
    if (!ac || !master) return;
    if (ac.state === 'suspended') ac.resume();
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.5 * volume, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  };

  return {
    unlock() { ensure(); },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() { return muted; },
    pickup(combo) {
      const base = 520 + combo * 70;
      tone(base, 0.09, 'sine', base * 1.5);
      tone(base * 2, 0.07, 'triangle', null, 0.02, 0.5);
    },
    brave() {
      tone(660, 0.12, 'square', 990, 0, 0.4);
      tone(990, 0.14, 'square', 1320, 0.05, 0.35);
    },
    flare() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'triangle', null, i * 0.06, 0.6));
    },
    wraithPop() {
      tone(300, 0.16, 'sawtooth', 900, 0, 0.4);
    },
    hit() {
      tone(180, 0.35, 'sawtooth', 55);
      tone(90, 0.3, 'square', 40, 0.02, 0.7);
    },
    waveClear() {
      [392, 523, 659, 784].forEach((f, i) => tone(f, 0.18, 'triangle', null, i * 0.08, 0.7));
    },
    gameOver() {
      [392, 330, 262, 196].forEach((f, i) => tone(f, 0.32, 'triangle', null, i * 0.16, 0.7));
    },
    click() { tone(700, 0.05, 'square', null, 0, 0.35); },
  };
}
