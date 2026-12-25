// Tools for the big batches of everyday parts in more-*.js. Each of those files is a list: one call
// per part, with its picture and its habit side by side. Names and rarities are in shared/more.js.
const More = (() => {
  const { INK, rows, canvas } = Sprites;
  const { PAL, painter, outline, disc, remember, BODIES, WHEELS, TOPPERS, EXHAUSTS, HORNS } = Sprites.tools;
  const { make, windowed, arches, shed, pick, chance, flick } = Parts.tools;
  const { ART } = Parts;
  const tint = (c) => PAL[c] || c; // a palette letter, or any colour

  // The brushes: r rectangle, e ellipse, p any shape by its corners, s one [left, right] per row, d the same dot in many places, a another picture.
  const brushes = (px, c) => {
    const r = (color, x, y, w = 1, h = 1) => px(tint(color), x, y, w, h);
    return {
      r,
      e(color, cx, cy, rx, ry) {
        for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
          const half = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / (ry + 0.5)) ** 2));
          const l = Math.round(cx - half);
          r(color, l, y, Math.round(cx + half) - l + 1);
        }
      },
      p(color, ...pts) {
        const ys = pts.map((q) => q[1]);
        for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
          const cuts = [];
          pts.forEach(([x1, y1], i) => {
            const [x2, y2] = pts[(i + 1) % pts.length];
            if (y1 <= y + 0.5 === y2 <= y + 0.5) return;
            cuts.push(x1 + ((y + 0.5 - y1) / (y2 - y1)) * (x2 - x1));
          });
          cuts.sort((q, w) => q - w);
          for (let i = 0; i < cuts.length; i += 2) {
            const l = Math.round(cuts[i]);
            const n = Math.round(cuts[i + 1]) - l;
            if (n > 0) r(color, l, y, n);
          }
        }
      },
      s: (color, y0, ...spans) => spans.forEach(([l, t], i) => r(color, l, y0 + i, t - l + 1)),
      d: (color, spots, w = 1, h = 1) => spots.forEach(([x, y]) => r(color, x, y, w, h)),
      a: (art, x, y) => c.getContext('2d').drawImage(art, x, y),
    };
  };
  const draw = (w, h, base, detail) => {
    const c = canvas(w, h);
    if (base) {
      base(brushes(painter(c), c));
      outline(c);
    }
    if (detail) detail(brushes(painter(c), c));
    return c;
  };

  // spots: f frog, t topper, n nose, p pipe, x axles, win a window for the frog, arch wheel arches, low how far it's dropped over its wheels.
  function body(id, w, h, base, detail, spots, habit) {
    const { f, t = [f[0] + 3, f[1]], n = [w - 8, h >> 1], p = [2, h - 4], x = [9, w - 10], win, arch, low = 0, color, over, behind, stack, also } = spots;
    BODIES[`body.${id}`] = () => {
      const b = make(w, h, (px, c) => base(brushes(px, c)), (px, c) => {
        if (detail) detail(brushes(px, c));
        if (arch) arches(px, x, h - 5 - low);
      }, { axles: x, frog: f, top: t, nose: n, pipe: p, base: tint(color) });
      if (over) b.over = over; // moving bits in front of it
      if (behind) b.behind = behind; // and behind the driver
      if (stack) b.stack = stack; // where the everyday pipe goes, if that isn't where the others do
      b.low = low;
      Object.assign(b, also); // anything only this one has
      return win ? windowed(b, ...win.slice(0, 4), tint(win[4] || 'c')) : b;
    };
    if (habit) Parts.body[`body.${id}`] = habit;
  }

  // ---------- habits for bodies ----------
  const any = (k) => pick(k);
  // A thing that is either a picture or a colour, as part of a bit.
  const thing = (k) => (typeof k === 'string' ? { color: tint(k) } : { art: k });
  const habits = {
    // Drops things behind it once it's moving.
    drops: (rate, kinds, bit = {}) => ({ tick: (car, dt, v) => v > 70 && chance(dt, rate) && shed(car, 3 + Math.random() * 8, 6, { vy: 50, fall: 420, life: 1.2, ...thing(any(kinds)), ...bit }) }),
    // Gives something off all the time, more at speed. at: art pixels from its left edge and the road.
    gives: (rate, kinds, at, bit = {}) => ({ tick: (car, dt) => chance(dt, rate * (0.4 + car.speed * 2.5)) && shed(car, at[0] + Math.random() * (at[2] || 0), at[1], { vx: car.v * 0.5, vy: 50, life: 1.1, front: true, ...thing(any(kinds)), ...bit }) }),
    hops: (rate, high = 190) => ({ tick: (car, dt) => car.gas > 0.4 && !car.airborne && chance(dt, rate) && car.hop(high) }),
    sways: (often, calm, wild) => ({ sway: (car, t) => Math.sin(t * often) * (calm + car.speed * wild) }),
    chugs: (rough = 1.5) => ({ rough, sway: (car, t) => Math.round(Math.sin(t * 16)) * 0.6 }),
  };
  function mix(...all) {
    const ticks = all.map((h) => h.tick).filter(Boolean);
    return Object.assign({}, ...all, ticks.length ? { tick: (...a) => ticks.forEach((t) => t(...a)) } : {});
  }

  // ---------- the other slots ----------
  const wheel = (id, size, colorAt, opts, habit) => {
    WHEELS[`wheels.${id}`] = () => disc(size, (...a) => { const c = colorAt(...a); return c && tint(c); }, opts || {});
    if (habit) Parts.wheels[`wheels.${id}`] = habit;
  };
  // A still picture, or frames: [how many, how fast, (frame) => picture]. If how fast is a function, it says how many frames have gone by.
  const topper = (id, art, habit) => {
    const key = `topper.${id}`;
    TOPPERS[key] = Array.isArray(art)
      ? (m) => { const f = typeof art[1] === 'function' ? Math.floor(art[1](m)) % art[0] : flick(m.time, art[1], art[0]); return remember(`${key}${f}`, () => art[2](f)); }
      : typeof art === 'function' ? art : () => art;
    if (habit) Parts.topper[key] = habit;
  };
  const span = ([from, range = 0]) => from + Math.random() * range;
  // kinds: pictures or colours. push backward, up, and the rest of the bit.
  const exhaust = (id, art, rate, kinds, { push = [20, 30], up = [30, 25], from = 0, ...bit } = {}, extra) => {
    EXHAUSTS[`exhaust.${id}`] = art;
    Parts.exhaust[`exhaust.${id}`] = {
      rate,
      emit(car, x, y, S) {
        if (kinds) car.world.emit({ x: x - (art.width - 1) * S, y: y + (from + 1) * S, vx: car.v * 0.25 - span(push), vy: span(up), life: 1.1, ...thing(any(kinds)), ...bit });
        if (extra) extra(car, x - (art.width - 1) * S, y + from * S, S);
      },
    };
  };
  const swatch = (color) => remember(`sw${color}`, () => { const c = canvas(2, 2); painter(c)(tint(color), 0, 0, 2, 2); return c; });
  const trail = (id, gap, kinds, { at, up = [0], drift = [0], road = !at, min = 0, icon, ...bit } = {}, extra) => {
    Parts.trail[`trail.${id}`] = {
      gap, road, icon: icon || kinds.map((k) => (typeof k === 'string' ? swatch(k) : k)),
      emit(car, x) {
        if (Math.abs(car.v) < min) return null;
        const { S } = car.world;
        if (extra) extra(car, x);
        return { x, y: road ? 0 : car.y + span(at || [4, 10]) * S, vx: span(drift), vy: span(up), life: 1.5, ...thing(any(kinds)), ...bit };
      },
    };
  };
  // Things that run along behind instead of being left there.
  const followers = (id, plain, many, apart, hop, rise = 0, edge = true) => {
    const frames = edge ? plain.map(Sprites.tools.edged) : plain;
    Parts.trail[`trail.${id}`] = {
      gap: 1e9, icon: frames,
      draw(car) {
        const { world } = car;
        const { S, unit, time } = world;
        const way = car.v < 0 ? -1 : 1;
        const v = Math.abs(car.v);
        for (let i = 0; i < many; i++) {
          const img = frames[v > 8 ? Math.floor(time * 8 + i) % frames.length : 0];
          const lag = apart * (i + 1) + 2 + Math.min(12, v * 0.03) * (i + 1) * 0.4;
          const x = way > 0 ? car.x - lag * S : car.x + car.w + (lag - img.width) * S;
          const up = v > 8 ? Math.max(0, Math.sin(car.pace(6.9, 6.8) - i * 1.1)) * (hop + car.speed * hop * 2) : 0;
          const float = rise ? rise + Math.round(Math.sin(time * 2.4 + i) * 2) : 0;
          world.stamp(img, world.snap(x), world.cv.height - (img.height + Math.round(up) + float) * unit);
        }
      },
    };
  };
  // notes: [start, length, from, to, wave, loudness]. Waves: s saw, t triangle, i sine, q square.
  const WAVES = { s: 'sawtooth', t: 'triangle', i: 'sine', q: 'square' };
  const LOUD = { s: 0.045, t: 0.065, i: 0.07, q: 0.035 };
  const horn = (id, word, notes, art) => {
    HORNS[id] = art;
    if (typeof Sound === 'undefined') return; // the garage has the picture but not the sound
    Sound.add(`horn.${id}`, word, (o, note) => notes.forEach(([at, len, f0, f1 = f0, wave = 't', vol]) => note(at, len, f0, f1, { ...o, type: WAVES[wave], vol: vol || LOUD[wave] })));
  };

  // ---------- small things that several parts throw around ----------
  const BITS = {
    letter: rows('kkkkkk', 'kwwwwk', 'kwrrwk', 'kkkkkk'),
    leaf: rows('.gG', 'ggG', 'gG.'),
    puff: rows('.ww.', 'wwws', 'wwss', '.ss.'),
    bubble: rows('.cc.', 'cC.c', 'c..c', '.cc.'),
    bee: rows('.cc.', 'ykyk', 'ykyk'),
    egg: rows('.ee.', 'eeee', 'eelt', '.tt.'),
    feather: rows('..ws', '.wsS', 'wsS.', 'S...'),
    ghost: rows('.sss.', 'skwks', 'swwws', 'swwws', 's.s.s'),
    bone: rows('w..w', 'wwww', 'w..w'),
    fish: rows('b..bb.', 'bbbbkb', 'b..bb.'),
    gemR: rows('.RR.', 'Rrrr', '.rd.'), gemB: rows('.CC.', 'cbbb', '.bB.'), gemG: rows('.LL.', 'Lggg', '.gG.'),
    z: rows('vvv', '..v', '.v.', 'vvv'),
    dot: rows('.w.', 'www', '.w.'),
    sock: rows('rr..', 'ww..', 'rrr.', 'rrrr'),
    bat: [rows('v.....v', 'vv.v.vv', '.vvvvv.', '..v.v..'), rows('..v.v..', '.vvvvv.', 'vv.v.vv', 'v.....v')],
    planeL: rows('.....w', '..wwws', 'wwwss.', '..ws..'),
  };
  return { INK, rows, canvas, painter, draw, body, habits, mix, wheel, topper, exhaust, trail, followers, horn, remember, flick, pick, chance, tint, brushes, outline, ART, BITS, beacons: Parts.tools.beacons };
})();
