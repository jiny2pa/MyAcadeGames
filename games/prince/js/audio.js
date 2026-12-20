window.PrinceAudio = (function () {
  let ctx = null;
  function getCtx() {
    if (!ctx && (window.AudioContext || window.webkitAudioContext)) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function beep(freq, dur, type = 'triangle', gain = 0.08) {
    try {
      const c = getCtx();
      if (!c) return;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, c.currentTime);
      g.gain.setValueAtTime(gain, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
      o.connect(g);
      g.connect(c.destination);
      o.start();
      o.stop(c.currentTime + dur);
    } catch (e) {}
  }
  return {
    jump: () => beep(280, 0.12, 'sine', 0.08),
    slash: () => beep(520, 0.09, 'sawtooth', 0.06),
    hit: () => beep(140, 0.16, 'square', 0.09),
    switchOn: () => { beep(440, 0.08); setTimeout(() => beep(660, 0.14), 70); },
    clear: () => { beep(523, 0.1); setTimeout(() => beep(659, 0.1), 90); setTimeout(() => beep(784, 0.2), 180); }
  };
})();
