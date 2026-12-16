// Petits sons synthétisés : pas, cœur, canards, jingles et musiques des secrets.
// Tout passe par l'entrée du listener Three.js, donc le réglage du volume s'applique.
export function createSynth(listener) {
  const ctx = listener.context, out = listener.getInput();

  function tone(freq, dur, { type = 'square', gain = 0.12, to = null, at = 0, attack = 0.005 } = {}) {
    const t = ctx.currentTime + at;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  let noiseBuf = null;
  function noise(dur, { gain = 0.2, freq = 800, q = 1, at = 0 } = {}) {
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const t = ctx.currentTime + at;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf;
    f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(out);
    s.start(t, Math.random() * 0.5);
    s.stop(t + dur + 0.02);
  }

  // Boucle de notes (fiesta) : renvoie une fonction d'arrêt.
  function loop(notes, beat, voice) {
    let i = 0, next = ctx.currentTime + 0.05, stopped = false;
    const timer = setInterval(() => {
      while (!stopped && next < ctx.currentTime + 0.25) {
        const n = notes[i++ % notes.length];
        if (n) voice(n, next);
        next += beat;
      }
    }, 60);
    return () => { stopped = true; clearInterval(timer); };
  }
  const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

  return {
    step(sprint) { noise(0.09, { gain: sprint ? 0.16 : 0.1, freq: 380 + Math.random() * 160, q: 0.8 }); },
    land(force) { noise(0.16, { gain: Math.min(0.35, 0.1 + force * 0.02), freq: 180, q: 0.7 }); tone(70, 0.15, { type: 'sine', gain: 0.25 }); },
    heartbeat(level) {
      tone(55, 0.14, { type: 'sine', gain: 0.25 + level * 0.35 });
      tone(50, 0.12, { type: 'sine', gain: 0.18 + level * 0.3, at: 0.17 });
    },
    quack() {
      const f = 520 + Math.random() * 120;
      tone(f, 0.16, { type: 'sawtooth', gain: 0.13, to: f * 0.6 });
      tone(f * 1.5, 0.12, { type: 'square', gain: 0.04, to: f * 0.8 });
    },
    jingle() { [72, 76, 79, 84].forEach((m, i) => tone(hz(m), 0.22, { gain: 0.09, at: i * 0.09 })); },
    milestone() { [67, 72].forEach((m, i) => tone(hz(m), 0.3, { type: 'triangle', gain: 0.14, at: i * 0.12 })); },
    record() { [72, 76, 79, 84, 79, 84].forEach((m, i) => tone(hz(m), 0.25, { type: 'square', gain: 0.07, at: i * 0.1 })); },
    streak(n) { for (let i = 0; i < Math.min(n, 5); i++) tone(hz(64 + i * 4), 0.14, { type: 'square', gain: 0.08, at: i * 0.06 }); },
    whoosh() { noise(0.6, { gain: 0.25, freq: 900, q: 0.5 }); },
    boing() { tone(180, 0.35, { type: 'sine', gain: 0.3, to: 720 }); tone(360, 0.25, { type: 'triangle', gain: 0.08, to: 1100, at: 0.03 }); },
    coin() { tone(hz(88), 0.07, { type: 'square', gain: 0.06 }); tone(hz(93), 0.22, { type: 'square', gain: 0.06, at: 0.07 }); },
    dash() { noise(0.25, { gain: 0.22, freq: 1600, q: 0.7 }); tone(300, 0.18, { type: 'sawtooth', gain: 0.05, to: 90 }); },
    // Fiesta : basse + arpège en boucle.
    fiesta() {
      const bass = [48, 0, 48, 0, 53, 0, 55, 0];
      const lead = [72, 76, 79, 76, 77, 81, 84, 81, 79, 83, 86, 83, 84, 79, 76, 72];
      const a = loop(bass, 0.24, (m, t) => tone(hz(m), 0.2, { type: 'triangle', gain: 0.16, at: t - ctx.currentTime }));
      const b = loop(lead, 0.12, (m, t) => tone(hz(m), 0.1, { type: 'square', gain: 0.045, at: t - ctx.currentTime }));
      return () => { a(); b(); };
    },
    // Thérémine de l'OVNI : renvoie un objet pour régler le volume.
    theremin() {
      const o = ctx.createOscillator(), lfo = ctx.createOscillator(), lg = ctx.createGain(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = 620;
      lfo.frequency.value = 5.5; lg.gain.value = 40;
      lfo.connect(lg).connect(o.frequency);
      g.gain.value = 0;
      o.connect(g).connect(out);
      o.start(); lfo.start();
      return {
        set(v, pitch = 0) {
          g.gain.setTargetAtTime(v * 0.08, ctx.currentTime, 0.2);
          o.frequency.setTargetAtTime(620 + pitch * 300, ctx.currentTime, 0.4);
        },
      };
    },
  };
}
