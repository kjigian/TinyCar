// The instruments that every sound is built from. Nothing here is a recording: strings, bells, throats, reeds,
// drums and wind are worked out as they play, so the app carries no audio files.
// at and len are in seconds. A pitch is a number, or a path like [[0, 300], [0.4, 520], [1, 200]] (0 to 1 is start to end).
const Studio = (() => {
  // Where a mouth resonates for each vowel.
  const VOWELS = {
    a: [730, 1090, 2440, 3400], ae: [660, 1720, 2410, 3500], e: [530, 1840, 2480, 3500], i: [280, 2250, 3010, 3700],
    o: [480, 860, 2400, 3300], u: [310, 760, 2240, 3200], uh: [620, 1190, 2390, 3400], er: [490, 1350, 1690, 3300], m: [240, 900, 2100, 3000],
  };
  const LOUD = [1, 0.62, 0.3, 0.16];
  const made = new Map(); // noise, echoes and curves, kept because they are slow to make and small to keep
  const once = (key, make) => made.get(key) || (made.set(key, make()), made.get(key));

  const hiss = (ctx) => once('hiss', () => {
    const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  });

  // Rooms: how long the echo lasts, how fast it dulls, and any first echoes that stand out.
  const ROOMS = { room: [0.32, 0.6, [0.011, 0.019, 0.031]], hall: [1.9, 0.4, [0.023, 0.041, 0.067]], open: [1.3, 0.3, [0.17, 0.31]] };
  const echo = (ctx, name) => once(name, () => {
    const [len, bright, first] = ROOMS[name];
    const rate = ctx.sampleRate;
    const b = ctx.createBuffer(2, Math.ceil(rate * len), rate);
    for (let side = 0; side < 2; side++) {
      const d = b.getChannelData(side);
      let low = 0;
      let deep = 0; // taken away, or everything rumbles
      let power = 0;
      for (let i = 0; i < d.length; i++) {
        const x = i / d.length;
        low += (Math.random() * 2 - 1 - low) * (0.06 + bright * (1 - x) ** 2);
        deep += (low - deep) * 0.035;
        d[i] = (low - deep) * Math.exp(-6.5 * x) * Math.min(1, i / (rate * 0.012));
      }
      for (const [n, t] of first.entries()) {
        const from = Math.floor((t + side * 0.0017) * rate);
        for (let i = 0; i < 60 && from + i < d.length; i++) d[from + i] += (0.16 / (n + 1)) * Math.exp(-i / 14) * (i % 2 ? -0.6 : 1);
      }
      for (const v of d) power += v * v;
      const level = 0.7 / Math.sqrt(power);
      for (let i = 0; i < d.length; i++) d[i] *= level;
    }
    return b;
  });

  const curve = (hard) => once(`drive${hard}`, () => Float32Array.from({ length: 513 }, (_, i) => Math.tanh((i / 256 - 1) * hard) / Math.tanh(hard)));

  // Lets one sound play into out (dry) and wet(room) for the echo. ends(t) is told when each part finishes.
  return function studio(ctx, out, wet, ends, clips) {
    const t0 = ctx.currentTime + 0.012;
    const start = (node, t, len) => {
      node.start(t);
      node.stop(t + len + 0.03);
      ends(t + len + 0.03);
    };
    const path = (param, t, len, p, by = 1) => {
      if (typeof p === 'number') return param.setValueAtTime(p * by, t);
      p.forEach(([x, v], i) => (i ? param.exponentialRampToValueAtTime(Math.max(1e-4, v * by), t + x * len) : param.setValueAtTime(Math.max(1e-4, v * by), t)));
      return 0;
    };
    const level = (value) => {
      const g = ctx.createGain();
      g.gain.value = value;
      return g;
    };
    const filter = (type, f, q = 0.7, boost = 0) => {
      const n = ctx.createBiquadFilter();
      n.type = type;
      n.frequency.value = f;
      n.Q.value = q;
      n.gain.value = boost;
      return n;
    };
    // A volume shape. shape: a path, 'ring' to die away like something struck, or nothing for a held note.
    const shaped = (t, len, { vol = 0.1, attack = 0.012, release = 0.06, shape, trem, to = out }) => {
      const g = level(0);
      const v = g.gain;
      v.setValueAtTime(0, t);
      if (shape === 'ring') {
        v.linearRampToValueAtTime(vol, t + Math.min(attack, 0.004));
        v.exponentialRampToValueAtTime(Math.max(1e-6, vol * 0.001), t + len);
      } else if (shape) {
        shape.forEach(([x, k]) => v.linearRampToValueAtTime(k * vol, t + Math.max(0.003, x * len)));
        v.linearRampToValueAtTime(0, t + len + 0.02);
      } else {
        v.linearRampToValueAtTime(vol, t + Math.min(attack, len * 0.5));
        v.setValueAtTime(vol, t + Math.max(Math.min(attack, len * 0.5), len - release));
        v.linearRampToValueAtTime(0, t + len);
      }
      if (trem) { // [times a second, how deep, wave]
        const [rate, deep, wave = 'sine'] = trem;
        const shake = level(1 - deep / 2);
        const lfo = ctx.createOscillator();
        const by = level(deep / 2);
        lfo.type = wave;
        path(lfo.frequency, t, len, rate);
        lfo.connect(by).connect(shake.gain);
        start(lfo, t, len);
        g.connect(shake).connect(to);
      } else g.connect(to);
      return g;
    };
    const noiseInto = (t, len, node) => {
      const n = ctx.createBufferSource();
      n.buffer = hiss(ctx);
      n.loop = true;
      n.start(t, Math.random() * 1.8);
      n.stop(t + len + 0.03);
      ends(t + len + 0.03);
      n.connect(node);
    };
    const wobbly = (osc, t, len, { vib, jit }) => {
      if (vib) { // [times a second, cents, seconds before it starts]
        const [rate, cents, wait = 0] = vib;
        const lfo = ctx.createOscillator();
        const by = level(0);
        path(lfo.frequency, t, len, rate);
        by.gain.setValueAtTime(wait ? 0 : 1e-3, t);
        if (typeof cents === 'number') by.gain.linearRampToValueAtTime(cents, t + Math.max(0.01, wait));
        else path(by.gain, t, len, cents);
        lfo.connect(by).connect(osc.detune);
        start(lfo, t, len);
      }
      if (jit) { // never quite in tune with itself, in cents
        const slow = filter('lowpass', 28);
        noiseInto(t, len, slow);
        slow.connect(level(jit * 50)).connect(osc.detune);
      }
    };

    const s = {
      out,
      // Sends the whole sound into a room as well. how: 0 to 1.
      room(name, how) {
        out.connect(level(how)).connect(wet(name, () => echo(ctx, name)));
      },
      // Boxes to play through: box(['lowpass', 900], ['drive', 6], ['gain', 0.5]) gives something to use as `to`.
      box(...parts) {
        const nodes = parts.map(([kind, a, b, c]) => {
          if (kind === 'gain') return level(a);
          if (kind !== 'drive') return filter(kind, a, b, c);
          const n = ctx.createWaveShaper();
          n.curve = curve(a);
          return n;
        });
        nodes.reduce((from, to) => from.connect(to));
        nodes.at(-1).connect(out);
        return nodes[0];
      },
      // A real recording, a touch higher or lower each time so that it never sounds like a machine.
      clip(at, name, o = {}) {
        const { vol = 0.5, rate = 0.96 + Math.random() * 0.09, to = out } = o;
        const node = ctx.createBufferSource();
        node.buffer = clips.get(name);
        node.playbackRate.value = rate;
        node.connect(level(vol)).connect(to);
        node.start(t0 + at);
        ends(t0 + at + node.buffer.duration / rate);
      },
      // One wave. cut closes a filter over it: a pitch or a path.
      tone(at, len, f, o = {}) {
        const t = t0 + at;
        const osc = ctx.createOscillator();
        osc.type = o.wave || 'sine';
        path(osc.frequency, t, len, f);
        osc.detune.value = o.off || 0;
        wobbly(osc, t, len, o);
        const g = shaped(t, len, o);
        if (o.cut) {
          const low = filter('lowpass', 1000, o.q || 0.7);
          path(low.frequency, t, len, o.cut);
          osc.connect(low).connect(g);
        } else osc.connect(g);
        start(osc, t, len);
      },
      // Rushing air: noise through a filter.
      air(at, len, f, o = {}) {
        const t = t0 + at;
        const n = filter(o.type || 'bandpass', 1000, o.q || 0.8);
        path(n.frequency, t, len, f);
        noiseInto(t, len, n);
        n.connect(shaped(t, len, o));
      },
      // Something struck. parts: [times the pitch, loudness, seconds it rings]
      ring(at, f, vol, parts, o = {}) {
        for (const [by, loud, len] of parts) if (f * by < 15000) s.tone(at, len, f * by, { shape: 'ring', ...o, vol: vol * loud });
      },
      // The low knock of a drum, a fist or a door.
      thump(at, f0, f1, len, vol, o = {}) {
        s.tone(at, len, [[0, f0], [0.25, f0 * 0.35 + f1 * 0.65], [1, f1]], { shape: 'ring', ...o, vol });
      },
      // A plucked string: a burst of noise going round and round, a little duller each time.
      pluck(at, f, len, o = {}) {
        const { vol = 0.3, bright = 0.6, to = out } = o;
        const rate = ctx.sampleRate;
        const n = rate / f - 0.5;
        const whole = Math.floor(n);
        const b = ctx.createBuffer(1, Math.ceil(rate * len), rate);
        const d = b.getChannelData(0);
        let was = 0;
        for (let i = 0; i <= whole; i++) d[i] = was += (Math.random() * 2 - 1 - was) * (0.15 + bright * 0.85);
        const keep = 0.001 ** (1 / (f * len));
        for (let i = whole + 2; i < d.length; i++) {
          const a = d[i - whole] * (1 - (n - whole)) + d[i - whole - 1] * (n - whole);
          const c = d[i - whole - 1] * (1 - (n - whole)) + (d[i - whole - 2] || 0) * (n - whole);
          d[i] = keep * (a * (0.5 + bright * 0.45) + c * (0.5 - bright * 0.45));
        }
        for (let i = 0; i < 200; i++) d[d.length - 1 - i] *= i / 200;
        const node = ctx.createBufferSource();
        node.buffer = b;
        node.connect(level(vol)).connect(to);
        node.start(t0 + at);
        ends(t0 + at + len);
      },
      // Metal or cane reeds, and horns blown hard: a bright wave in a small box.
      reed(at, len, f, o = {}) {
        const { vol = 0.1, bright = 3200, body = 1100, honk = 8 } = o;
        const to = s.box(['peaking', body, 1.4, honk], ['peaking', body * 2.7, 2, honk * 0.7], ['lowpass', bright, 0.6]);
        s.tone(at, len, f, { wave: 'sawtooth', attack: 0.02, release: 0.05, jit: 3, ...o, vol: vol * 0.6, to });
        s.tone(at, len, f, { wave: 'square', attack: 0.02, release: 0.05, jit: 3, off: 5, ...o, vol: vol * 0.3, to });
      },
      // Brass gets brighter as it is blown harder.
      brass(at, len, f, o = {}) {
        const { vol = 0.1, bright = 9, attack = 0.05 } = o;
        const top = typeof f === 'number' ? f : f[0][1];
        const cut = [[0, top * 1.5], [Math.min(0.4, attack / len), top * bright], [0.75, top * bright * 0.6], [1, top * 1.4]];
        for (const off of [-4, 5]) s.tone(at, len, f, { wave: 'sawtooth', cut, q: 1, attack, release: 0.08, jit: 4, vib: [5.2, 14, 0.3], ...o, off, vol: vol * 0.5 });
        s.air(at, 0.05, top * 3, { vol: vol * 0.25, shape: 'ring' });
      },
      // A throat: animals, singers and burps. v is a path of vowels, size makes the mouth smaller (above 1) or bigger.
      throat(at, len, f, o = {}) {
        const { vol = 0.2, v = 'a', size = 1, breath = 0.06, buzz = 1, grit = 0, sharp = 9 } = o;
        const t = t0 + at;
        const vowels = typeof v === 'string' ? [[0, v]] : v;
        const g = shaped(t, len, { attack: 0.03, release: 0.07, ...o, vol });
        const mix = level(1);
        if (buzz) {
          const osc = ctx.createOscillator();
          osc.type = 'sawtooth';
          osc.detune.value = o.off || 0;
          path(osc.frequency, t, len, f);
          wobbly(osc, t, len, { jit: 8, ...o });
          const soft = filter('highshelf', 1400, 0.7, -7);
          osc.connect(soft);
          let last = soft;
          if (grit) { // torn up by a fast, uneven flutter
            const torn = level(1 - grit * 0.6);
            const flutter = filter('lowpass', o.tear || 90);
            const by = level(grit * 14);
            noiseInto(t, len, flutter);
            flutter.connect(by).connect(torn.gain);
            soft.connect(torn);
            last = torn;
          }
          last.connect(level(buzz)).connect(mix);
          start(osc, t, len);
        }
        if (breath) {
          const air = level(breath * 3);
          noiseInto(t, len, air);
          air.connect(mix);
        }
        LOUD.forEach((loud, i) => {
          const n = filter('bandpass', 1000, 1);
          n.Q.value = sharp * (0.7 + i * 0.3);
          path(n.frequency, t, len, vowels.map(([x, name]) => [x, VOWELS[name][i] * size]));
          mix.connect(n);
          n.connect(level(loud * 2.4)).connect(g);
        });
        mix.connect(filter('lowpass', 300)).connect(g); // the chest
      },
    };
    return s;
  };
})();
