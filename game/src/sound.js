// A small original music-box phrase. Audio begins only after a deliberate player gesture.
export function createSound() {
  let context, enabled = false, tick = 0, timer;
  const melody = [220, 0, 329.63, 392, 293.66, 0, 261.63, 329.63, 196, 0, 293.66, 349.23, 261.63, 0, 220, 0];
  function note(frequency, length = 1, volume = 0.025) {
    if (!enabled || !context || !frequency) return;
    const osc = context.createOscillator(), gain = context.createGain(), now = context.currentTime;
    osc.type = 'sine'; osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0, now); gain.gain.linearRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
    osc.connect(gain); gain.connect(context.destination); osc.start(now); osc.stop(now + length + 0.02);
  }
  return {
    async toggle() {
      if (!context) context = new AudioContext();
      await context.resume(); enabled = !enabled;
      clearInterval(timer);
      if (enabled) { note(440); timer = setInterval(() => note(melody[tick++ % melody.length], 1.8), 650); }
      return enabled;
    },
    respond(kind) { if (kind === 'success' || kind === 'ending') { note(523.25, 0.8, 0.05); setTimeout(() => note(659.25, 1, 0.04), 120); } else note(330, 0.14, 0.012); },
  };
}
