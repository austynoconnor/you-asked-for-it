/* All sound is synthesised, so there are no audio files to load. */
window.Sound = (() => {
  let ctx = null, on = true;
  const ready = () => {
    if (!on) return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx ??= new AC();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  };
  function tone(freq, { type = 'sine', at = 0, dur = 0.1, vol = 0.12, to } = {}) {
    const c = ready(); if (!c) return;
    const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol, freq, at = 0) {
    const c = ready(); if (!c) return;
    const t = c.currentTime + at, b = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = b; f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol;
    s.connect(f).connect(g).connect(c.destination); s.start(t);
  }
  const scale = [523, 587, 659, 784, 880, 1047, 1175, 1319];
  const PITCH = { cat: 520, crab: 300, dog: 240, pig: 360, hen: 620, duck: 460, goose: 400, judge: 170 };
  return {
    set on(v) { on = v; }, get on() { return on; },
    key: () => noise(0.03, 0.12, 2600),
    good: (combo = 0) => { noise(0.06, 0.25, 900); tone(scale[Math.min(combo, 7)], { type: 'triangle', dur: 0.16, vol: 0.1 }); },
    miss: () => tone(170, { type: 'square', dur: 0.16, vol: 0.05, to: 95 }),
    gavel: () => [0, 0.2].forEach(at => { noise(0.12, 0.9, 700, at); tone(150, { at, dur: 0.12, vol: 0.35, to: 60 }); }),
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, { type: 'triangle', at: 0.45 + i * 0.11, dur: 0.3, vol: 0.11 })),
    lose: () => [330, 294, 262, 196].forEach((f, i) => tone(f, { type: 'triangle', at: 0.4 + i * 0.2, dur: 0.3, vol: 0.11 })),
    talk(who, n = 4) {
      const p = PITCH[who] || 400;
      for (let i = 0; i < n; i++) tone(p * (0.85 + Math.random() * 0.35), { type: 'square', at: i * 0.085, dur: 0.06, vol: 0.025 });
    }
  };
})();
