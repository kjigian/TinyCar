// The second wave of legendaries: two each of wheels, toppers, exhausts, horns and trails.
// Each has its picture, something it does all the time (Moves.aura or a habit) and a show that
// takes the whole screen. Units in the shows are art pixels from the left edge, and up from the road.
const Big = (() => {
  const { rows, draw, remember, wheel, topper, exhaust, tint, BITS, INK } = More;
  const { view, ease, between, hold, noise, froglet, FIRE } = Moves.big;
  const { sin, cos, abs, hypot, round, floor, random, max, min, PI, sqrt } = Math;
  const TAU = PI * 2;
  const sign = (n) => (n < 0 ? -1 : 1);

  // ---------- brushes ----------
  const circle = (v, color, cx, cy, r, alpha = 1, step = 1) => {
    const [ox, oy, n] = [round(cx), round(cy), max(1, round(r))];
    for (let y = -n; y <= n; y += step) {
      const half = round(sqrt(n * n - y * y));
      v.rect(color, ox - half, oy + y, half * 2 + 1, step, alpha);
    }
  };
  const ring = (v, color, cx, cy, rx, ry = rx, size = 2, alpha = 1) => {
    const n = min(160, max(10, round(((rx + ry) * PI) / size)));
    for (let i = 0; i < n; i++) v.rect(color, cx + cos((i / n) * TAU) * rx - size / 2, cy + sin((i / n) * TAU) * ry - size / 2, size, size, alpha);
  };
  const line = (v, color, x0, y0, x1, y1, size = 2, alpha = 1) => {
    const n = max(1, Math.ceil(max(abs(x1 - x0), abs(y1 - y0)) / max(1, size * 0.7)));
    for (let i = 0; i <= n; i++) v.rect(color, x0 + ((x1 - x0) * i) / n - size / 2, y0 + ((y1 - y0) * i) / n - size / 2, size, size, alpha);
  };
  // Colours from the road up. The top fades out, so the strip never ends in a hard line.
  const sky = (v, colors, alpha) => {
    if (alpha < 0.02) return;
    const step = v.H / (colors.length * 1);
    colors.forEach((color, i) => {
      const [from, to] = [i * step, (i + 1) * step];
      for (let y = from; y < to - 0.01;) {
        const fade = min(1, (v.H - y) / (v.H * 0.3));
        const h = fade < 1 ? min(2, to - y) : min(to - y, v.H * 0.7 - y);
        const top = max(h, 0.5);
        const y0 = round(y);
        const y1 = round(y + top);
        if (y1 > y0) v.rect(color, 0, y0, v.W, y1 - y0, alpha * fade);
        y += top;
      }
    });
  };
  const burst = (v, sx, y, n, colors, push, b = {}) => {
    for (let i = 0; i < n; i++) {
      const a = random() * TAU;
      const p = push * (0.25 + random() * 0.75);
      v.bit(sx, y, { vx: cos(a) * p, vy: sin(a) * p, life: 0.6 + random() * 0.6, size: 1 + random() * 2, grow: -1, front: true, ...b, ...(Array.isArray(colors) ? { color: any(colors) } : colors) });
    }
  };
  // A zigzag from top to bottom, the same for the same seed.
  const bolt = (v, x0, y0, x1, y1, seed, alpha = 1, thick = 3) => {
    const n = max(3, round(hypot(x1 - x0, y1 - y0) / 8));
    const pts = Array.from({ length: n + 1 }, (_, i) => {
      const off = i && i < n ? (noise(seed + i * 3.1) - 0.5) * 13 : 0;
      return [x0 + ((x1 - x0) * i) / n + (abs(y1 - y0) > abs(x1 - x0) ? off : 0), y0 + ((y1 - y0) * i) / n + (abs(y1 - y0) > abs(x1 - x0) ? 0 : off)];
    });
    for (const [color, size, a] of [['#8a63d2', thick + 3, 0.35], ['#59e3ff', thick, 0.95], ['#ffffff', max(1, thick - 2), 1]]) {
      for (let i = 0; i < n; i++) line(v, color, ...pts[i], ...pts[i + 1], size, a * alpha);
    }
    return pts;
  };
  const stars = (v, t, alpha, n = 46) => {
    for (let i = 0; i < n; i++) {
      const twinkle = 0.5 + 0.5 * sin(t * (2 + noise(i) * 3) + i);
      v.rect(i % 7 ? '#ffffff' : '#ffd23f', noise(i + 11) * v.W, v.H * (0.22 + noise(i + 77) * 0.68), i % 9 ? 1 : 2, i % 9 ? 1 : 2, alpha * (0.35 + 0.65 * twinkle));
    }
  };
  const flame = (v, sx, y, high, wide, t, seed = 0) => {
    for (const [color, share] of [['#e8484f', 1], ['#ff8c2e', 0.72], ['#ffd23f', 0.44], ['#fff3b8', 0.2]]) {
      for (let x = -wide * share; x <= wide * share; x++) {
        const h = high * share * (1 - (x / (wide * share + 0.5)) ** 2) * (0.7 + 0.45 * noise(x * 1.7 + floor(t * 14) * 5.3 + seed));
        if (h > 0.6) v.rect(color, sx + x, y, 1, h, 0.95);
      }
    }
  };

  Moves.aura = {}; // drawn around the car whenever it isn't performing

  // Adds a move. `once` runs something a single time per show, at the first frame past its moment.
  const show = (id, length, parts, notes) => {
    Moves[id] = {
      length,
      start(car) {
        car.marks = new Set();
        if (parts.begin) parts.begin(car, view(car));
      },
      step(car, t, dt, pose) {
        const once = (at, make) => {
          if (t < at || car.marks.has(at)) return;
          car.marks.add(at);
          make();
        };
        parts.step(view(car), t, dt, pose, once, car);
      },
      under: parts.under && ((car, t) => parts.under(view(car), t, car)),
      over: parts.over && ((car, t) => parts.over(view(car), t, car)),
    };
    if (typeof Sound !== 'undefined') Sound.addMove(id, notes);
  };
  const aura = (id, under, over) => {
    Moves.aura[id] = { under: under && ((car) => under(view(car), car.world.time, car)), over: over && ((car) => over(view(car), car.world.time, car)) };
  };
  // Where the exhaust, the roof and so on are right now, in show units.
  const spot = (car, [ax, ay]) => [car.x / car.world.S + ax, (car.y + car.h) / car.world.S - ay];
  const run = (n, make) => Array.from({ length: n }, (_, i) => make(i));

  // ==================== wheels ====================
  const REEL = [
    () => Drivers.edged('frog', 0, 'ok').img,
    () => remember('reelcherry', () => rows('.....gg.', '...gg...', '..g..g..', '.rr..g..', 'rRrr.rr.', 'rrrrrRrr', '.rr.rrrr', '.....rr.')),
    () => remember('reelbell', () => rows('...yy...', '..yhyy..', '.yhyyyY.', '.yhyyyY.', '.yhyyyY.', 'yhyyyyyY', 'YYYYYYYY', '...oo...')),
    () => remember('reelgem', () => rows('.cCCCc..', 'cCiiiCc.', 'ciiiiic.', '.ciiic..', '..cic...', '...c....')),
    () => remember('reelseven', () => rows('rrrrrrr', 'rRRRRRr', 'rrrrrrr', '...rrr.', '..rrr..', '..rrr..', '.rrr...', '.rrr...')),
  ];
  wheel('jackpot', 13, (u, v, d, a) => (d > 5.8 ? 'Y' : d > 4.5 ? (sin(a * 6) > 0 ? 'h' : 'r') : d > 3.7 ? 'y' : (abs(v + 2) < 0.8 && abs(u) < 2.2) || abs(u - (0.5 - v * 0.55)) < 0.9 && v > -2 && v < 2.8 ? 'r' : 'w'), { whole: true, r: 5 },
    { gap: 80, bit: () => ({ y: 6, vx: -30 + random() * 60, vy: 130 + random() * 80, fall: 520, life: 0.9, art: Sprites.coin }) });
  // Bulbs chasing around the wheel arches.
  aura('wheels.jackpot', null, (v, t, car) => {
    for (const ax of car.body.axles) {
      const cx = car.x / car.world.S + ax;
      const cy = car.y / car.world.S + car.wheel.r;
      for (let i = 0; i < 7; i++) {
        const a = (i / 6) * PI;
        v.rect((i + floor(t * 8)) % 3 ? '#d1921a' : '#fff3b8', cx + cos(a) * 8, cy + sin(a) * 8, 1, 1);
      }
    }
  });
  show('wheels.jackpot', 7, {
    stops: [1.9, 2.6, 3.3],
    step(v, t, dt, pose, once) {
      const won = t > 3.4;
      pose.dy = t < 0.6 ? 14 * sin(between(t, 0, 0.6) * PI) : won ? this.level(t) + abs(sin(t * 7)) * 9 * hold(t - 3.4, 0.3, 3.2, 0.7) : 0;
      if (t > 0.6 && t < 3.3) pose.dx = round(sin(t * 50)) * between(t, 0.6, 3.3);
      if (t > 3.5 && t < 4.3) pose.turn = floor(between(t, 3.5, 4.3) * 8) % 4;
      for (const at of this.stops) once(at, () => burst(v, v.W / 2 + (this.stops.indexOf(at) - 1) * 37, v.H * 0.55, 12, ['#ffd23f', '#ffffff', '#ff8c2e'], 220));
      once(3.4, () => burst(v, v.W / 2, v.H * 0.5, 90, ['#ffd23f', '#fff3b8', '#e8484f', '#ffffff'], 700, { fall: 260 }));
      if (won && t < 6) for (let i = 0; i < 4; i++) v.bit(random() * v.W, v.H + 4, { vx: (random() - 0.5) * 60, vy: -80 - random() * 120, fall: 420, life: 1.5, art: Sprites.coin, front: random() < 0.5 });
    },
    level: (t) => 13 * hold(t - 3.5, 1.6, 3.4, 0.7),
    under(v, t, car) {
      const on = hold(t, 0.5, 6.8, 0.5);
      sky(v, ['#5a1230', '#3d0f3a', '#24103d'], 0.72 * on);
      // Marquee bulbs over the whole width.
      for (let x = 3; x < v.W; x += 7) for (const y of [v.H - 5, 1]) v.rect((x / 7 + floor(t * (t > 3.4 ? 14 : 6))) % 3 < 1 ? '#fff3b8' : '#d1921a', x, y, 3, 3, on);
      const mid = v.W / 2;
      const drop = (1 - ease(t / 0.6) + ease(between(t, 6.2, 6.9))) * (v.H + 6);
      const k = v.H > 90 ? 1 : 0.8;
      const [w, h] = [124, round((v.H - 16) * 0.86)];
      const y0 = round(v.H * 0.09 + drop);
      v.rect(INK, mid - w / 2 - 5, y0 - 2, w + 10, h + 4);
      v.rect('#d1921a', mid - w / 2 - 4, y0 - 1, w + 8, h + 2);
      v.rect('#ffd23f', mid - w / 2 - 2, y0 + 1, w + 4, h - 2);
      v.rect('#b32c42', mid - w / 2, y0 + 3, w, h - 6);
      // The arm.
      const pull = sin(between(t, 0.5, 1) * PI);
      v.rect('#8b91a6', mid + w / 2 + 5, y0 + h * 0.35, 7, 4);
      v.rect('#c3c9d8', mid + w / 2 + 10, y0 + h * 0.35, 3, h * 0.45 * (1 - pull * 0.8) + 2);
      circle(v, '#e8484f', mid + w / 2 + 11, y0 + h * (0.82 - pull * 0.4), 4);
      this.stops.forEach((stop, i) => {
        const cx = mid + (i - 1) * 38;
        const [bw, bh] = [33, h - 14];
        const by = y0 + 7;
        v.rect(INK, cx - bw / 2 - 1, by - 1, bw + 2, bh + 2);
        v.rect(t > 3.4 && floor(t * 6) % 2 ? '#fff3b8' : '#ffffff', cx - bw / 2, by, bw, bh);
        // Symbols slide down past the window; the last one to arrive is a seven.
        const gone = t < 0.8 ? 0 : t > stop ? 0 : (stop - t) * 7.5;
        const size = bh * 0.8;
        const { g, unit, cv } = car.world;
        g.save();
        g.beginPath();
        g.rect(round(cx - bw / 2) * unit, cv.height - round(by + bh) * unit, bw * unit, bh * unit);
        g.clip();
        for (let n = -1; n <= 1; n++) {
          const at = n + (gone % 1);
          const pic = REEL[(((floor(gone) - n) * (i + 1)) % 5 + 9) % 5]();
          const s = max(1, floor((bh * 0.62 * k) / 8));
          const y = by + bh / 2 + at * size - (pic.height * s) / 2;
          v.art(pic, cx, y, s);
        }
        g.restore();
        v.rect('#ffffff', cx - bw / 2 + 2, by + 2, 2, bh - 4, 0.8);
      });
    },
    over(v, t) {
      const level = this.level(t);
      if (level > 0.5) {
        for (let sx = -3, i = 0; sx < v.W + 6; sx += 5, i++) {
          const h = level * (0.6 + noise(i) * 0.5) + sin(t * 5 + i) * 0.6;
          v.rect('#d1921a', sx - 1, 0, 6, h);
          for (let y = 0; y < h; y += 4) v.art(Sprites.coin, sx + 2 + (y / 4 % 2) * 2, y);
        }
      }
      if (t > 3.5 && t < 6.3) for (const side of [-1, 1]) v.word('JACKPOT!', v.W / 2 + side * (v.W * 0.25 + 36), v.H * 0.5, v.H > 90 ? 3 : 2, '#ffd23f', '#b32c42', t + side);
    },
  }, [[0, 0.3, 200, 90, 'sawtooth', 0.05], ...run(26, (i) => [0.7 + i * 0.1, 0.05, i % 2 ? 660 : 550, i % 2 ? 660 : 550, 'square', 0.02]), [1.9, 0.18, 784, 784, 'triangle', 0.07], [2.6, 0.18, 988, 988, 'triangle', 0.07],
    ...[1047, 1319, 1568, 2093, 1568, 2093, 2637, 2093, 2637, 3136].map((f, i) => [3.35 + i * 0.13, 0.2, f, f, 'triangle', 0.06]), ...run(24, (i) => [4.6 + i * 0.06, 0.05, 2400 + (i * 397) % 1400, 2600 + (i * 397) % 1400, 'sine', 0.03])]);

  const shard = (n) => remember(`shard${n}`, () => [rows('.w.', 'wCc', 'wCc', '.c.'), rows('..w.', '.wCc', '.wCc', 'wCcc', 'wCcb'), rows('w.', 'wc', 'Cc')][n]);
  wheel('iceage', 13, (u, v, d, a) => { const arm = abs(sin(a * 3)); return d > (arm < 0.35 ? 6.4 : 5) ? null : d > 4.2 && arm > 0.35 ? 'c' : arm < 0.22 || (abs(d - 3) < 0.55 && arm < 0.6) || d < 1.3 ? 'w' : '#6fb8ea'; }, { r: 5 },
    { gap: 16, bit: () => ({ y: 0, vx: 0, life: 1.8, art: shard(floor(random() * 3)) }) });
  // Cold air rolling off both wheels, and a frozen stretch of road.
  aura('wheels.iceage', (v, t, car) => {
    const left = car.x / car.world.S;
    const w = car.body.front.width;
    if (car.y > 3) return;
    v.rect('#dcf4fc', left - 6, 0, w + 12, 1, 0.9);
    for (let i = 0; i < 9; i++) {
      const k = (t * 0.5 + noise(i)) % 1;
      circle(v, '#dcf4fc', left + noise(i + 4) * w - k * 16 * sign(car.v), 2 + k * 5, 2 + k * 3, 0.42 * (1 - k));
    }
  });
  const mammoth = (f) => remember(`mammoth${f}`, () => draw(60, 38, ({ e, r, s }) => {
    e('#7a4a2c', 21, 15, 19, 11); e('#7a4a2c', 38, 11, 9, 9);
    r('#7a4a2c', 5 + f, 22, 7, 14); r('#7a4a2c', 14 - f, 22, 7, 14); r('#7a4a2c', 24 + f, 22, 7, 14); r('#7a4a2c', 32 - f, 22, 7, 14);
    s('#7a4a2c', 12, [43, 48], [43, 49], [43, 49], [43, 49], [44, 49], [44, 49], [44, 49], [44, 49], [45, 49], [45, 49], [45, 49], [45, 49], [45, 49], [45, 49], [45, 49], [45, 49], [45, 50], [46, 54], [46, 55], [47, 54]);
    s('e', 19, [38, 41], [38, 42], [39, 44], [40, 47], [42, 57], [44, 58], [47, 57]); r('e', 56, 20, 3, 4); r('e', 57, 17, 2, 4);
  }, ({ r, d }) => {
    for (let x = 4; x < 38; x += 3) r('#54331d', x, 22 + (x % 2) * 2, 1, 4);
    r('#9a6238', 10, 6, 18, 2); r('#9a6238', 33, 4, 9, 2); r('#5f3820', 32, 9, 5, 8); r(INK, 41, 9, 2, 2); r('w', 42, 9, 1, 1);
    for (let y = 15; y < 29; y += 3) r('#5f3820', 45, y, 4, 1);
    r('#5f3820', 31, 3, 7, 3);
    d('#54331d', [[6 + f, 33], [25 + f, 33], [15 - f, 33], [33 - f, 33]], 5, 3);
  }));
  show('wheels.iceage', 7, {
    step(v, t, dt, pose, once) {
      pose.dx = t > 1.2 && t < 5 ? sin((t - 1.2) * 1.65) * 26 * hold(t - 1.2, 0.6, 3.8, 0.6) : 0;
      if (t > 2.6 && t < 3.9) {
        const k = between(t, 2.6, 3.9);
        pose.dy = 44 * sin(k * PI) * min(1, v.H / 95);
        pose.sx = cos(k * TAU * 3);
        if (abs(pose.sx) < 0.12) pose.sx = 0.12;
      }
      if (t > 0.4 && t < 6 && random() < dt * 60) v.bit(v.W * random() * 1.2, v.H * random(), { vx: -260 - random() * 200, vy: -40, life: 0.9, size: 1 + random(), color: any(['#ffffff', '#dcf4fc']), front: random() < 0.5 });
      if (t > 1.2 && t < 5 && random() < dt * 30) v.bit(v.mid + pose.dx, 1, { vx: (random() - 0.5) * 200, vy: 70 * random(), fall: 300, life: 0.4, color: '#ffffff', front: true });
      once(5.2, () => {
        for (let i = 0; i < 26; i++) burst(v, (i / 26) * v.W, 8 + noise(i) * 30, 5, any([['#ffffff', '#8fd0ec'], ['#59e3ff', '#dcf4fc']]), 420, { fall: 620, size: 3, life: 1.1 });
      });
    },
    under(v, t) {
      const on = hold(t, 0.8, 6.8, 1);
      sky(v, ['#8fd0ec', '#3f7fd6', '#1c3a7a', '#111f4a'], 0.7 * on);
      // Northern lights.
      for (let x = 0; x < v.W; x += 3) {
        const y = v.H * 0.62 + sin(x * 0.028 + t * 1.3) * 9 + sin(x * 0.011 - t) * 6;
        ['#4fc9a4', '#59e3ff', '#8a63d2'].forEach((c, i) => v.rect(c, x, y + i * 6, 3, 7 + sin(x * 0.1 + t * 3) * 2, 0.3 * on));
      }
      // An old friend, on his way somewhere.
      const walk = between(t, 1, 5.4);
      if (walk > 0 && walk < 1) v.art(mammoth(floor(t * 5) % 2 * 2), -40 + walk * (v.W + 80), 3 + (floor(t * 5) % 2), v.H > 90 ? 1.6 : 1.3);
      if (t < 5.2) {
        for (let i = 0; i < v.W / 9; i++) {
          const sx = i * 9 + noise(i) * 5;
          const away = abs(sx - v.mid);
          const up = ease(between(t, 0.7 + away / v.W * 1.6, 1.2 + away / v.W * 1.6));
          const h = (10 + noise(i + 3) * 40 * min(1, away / 70)) * up * min(1, v.H / 95);
          const w = 3 + noise(i + 8) * 5;
          for (let y = 0; y < h; y += 2) {
            const half = w * (1 - y / h) + 0.5;
            v.rect('#3f9fd6', sx - half, y, half * 2, 2, 0.95);
            v.rect('#bfe6f7', sx - half, y, half * 0.9, 2, 0.95);
            v.rect('#ffffff', sx - half, y, 1, 2);
          }
        }
      }
      v.rect('#dcf4fc', 0, 0, v.W, 2, on);
    },
    over(v, t) {
      if (t > 3.3 && t < 4.9) v.word('PERFECT 10!', v.mid, v.H * 0.66, v.H > 90 ? 3 : 2, '#ffffff', '#3f7fd6', t);
      if (t > 5.2 && t < 5.9) for (const side of [-1, 1]) v.rect('#ffffff', v.mid + side * between(t, 5.2, 5.9) * v.W, 0, 5, v.H * 0.7, 1 - between(t, 5.2, 5.9));
    },
  }, [[0, 1.2, 1800, 2600, 'sine', 0.03], ...run(10, (i) => [0.7 + i * 0.13, 0.12, 900 + i * 180, 1200 + i * 180, 'triangle', 0.04]), [1.4, 0.6, 90, 70, 'sawtooth', 0.05], [2.4, 0.5, 110, 80, 'sawtooth', 0.05],
    ...[784, 988, 1175, 1568].map((f, i) => [2.7 + i * 0.28, 0.4, f, f, 'triangle', 0.06]), ...run(16, (i) => [5.2 + i * 0.045, 0.09, 3400 - i * 130, 2200 - i * 90, 'triangle', 0.045])]);

  // ==================== toppers ====================
  topper('sun', [8, 7, (f) => draw(21, 21, null, ({ e, r }) => {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + (f / 8) * (TAU / 8);
      for (let k = 6; k < (i % 2 ? 9 : 10.4); k += 0.5) r(k > 8.4 ? 'o' : 'y', round(10 + cos(a) * k), round(10 + sin(a) * k), k < 7.5 ? 2 : 1, k < 7.5 ? 2 : 1);
    }
    e('o', 10, 10, 6.4, 6); e('y', 10, 10, 5.4, 5); e('h', 9, 9, 3.2, 2.8);
    r(INK, 8, 9, 1, 2); r(INK, 12, 9, 1, 2); r('r', 9, 12, 3, 1); r('p', 6, 11, 2); r('p', 13, 11, 2);
  })], { floaty: -120, tick: (car, dt, x, y) => random() < dt * 7 && car.world.emit({ x: x + (random() - 0.5) * 24 * car.world.S, y: y + random() * 18 * car.world.S, vx: car.v * 0.7, vy: 30, life: 0.9, art: Sprites.glow }) });
  aura('topper.sun', (v, t, car) => {
    if (car.cone) return;
    const [x, y] = spot(car, car.top);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU + t * 0.5;
      const long = 26 + sin(t * 3 + i * 2) * 5 + car.speed * 14;
      for (let k = 9; k < long; k += 2) v.rect('#ffd23f', x + cos(a) * k - k * 0.06, y + 10 + sin(a) * k, 1 + k * 0.13, 2, 0.42 * (1 - k / long));
    }
  });
  // A frog, in stars: [across, up] and which joins which.
  const FROG_STARS = [[-28, 2], [-34, 12], [-28, 21], [-26, 31], [-17, 35], [-9, 31], [-7, 24], [7, 24], [9, 31], [17, 35], [26, 31], [28, 21], [34, 12], [28, 2], [11, -4], [-11, -4], [-20, 9], [-7, 5], [7, 5], [20, 9], [-17, 27], [17, 27]];
  const JOINS = [...Array.from({ length: 16 }, (_, i) => [i, (i + 1) % 16]), [16, 17], [17, 18], [18, 19]];
  show('topper.sun', 7.6, {
    big(v, t) {
      // Up from the roof, over the top, down on the right; then back up from the left.
      if (t < 2.9) {
        const k = ease(between(t, 0.4, 1.4));
        const set = between(t, 1.4, 2.9) ** 2;
        return [v.mid + (v.W * 0.5 - v.mid) * k + set * v.W * 0.42, 24 + k * (v.H * 0.62 - 24) - set * (v.H * 0.62 + 34), 8 + k * 14];
      }
      if (t > 5.8) {
        const k = ease(between(t, 5.8, 7.3));
        return [v.mid * k + v.W * 0.08 * (1 - k), -24 + sin(k * PI * 0.72) * (v.H * 0.72) + k * 12, 22 - k * 13];
      }
      return null;
    },
    step(v, t, dt, pose, once) {
      pose.dy = 5 * hold(t, 0.8, 7.4, 0.8) + sin(t * 3) * 1.5 * hold(t, 0.8, 7.4, 0.8);
      const sun = this.big(v, t);
      if (sun && random() < dt * 40) v.bit(sun[0] + (random() - 0.5) * sun[2] * 2, sun[1], { vy: 40 + random() * 50, vx: (random() - 0.5) * 60, life: 0.8, size: 2, grow: -1, color: any(FIRE) });
      for (const at of [3.5, 4.3, 5]) once(at, () => { const x = v.W * (0.2 + random() * 0.5); for (let i = 0; i < 16; i++) v.bit(x + i * 1.5, v.H * 0.9 - i * 0.6, { vx: 420 - i * 8, vy: -150, life: 0.7 - i * 0.02, size: i < 3 ? 2 : 1, color: i < 4 ? '#ffffff' : '#8fd0ec' }); });
    },
    under(v, t) {
      const on = hold(t, 0.7, 7.5, 0.7);
      const day = (1 - ease(between(t, 1.6, 2.4)));
      const dusk = ease(between(t, 1.6, 2.3)) * (1 - ease(between(t, 2.7, 3.4)));
      const night = ease(between(t, 2.6, 3.3)) * (1 - ease(between(t, 5.5, 6.2)));
      const dawn = ease(between(t, 5.6, 6.3));
      sky(v, ['#dcf4fc', '#8fd0ec', '#6fb8ea', '#3f7fd6'], 0.75 * on * day);
      sky(v, ['#ffd23f', '#ff8c2e', '#e8484f', '#8a3f8f', '#472a7d'], 0.85 * on * dusk);
      sky(v, ['#24346e', '#18204f', '#101638'], 0.85 * on * night);
      sky(v, ['#ffe9b0', '#f7b3cf', '#b79af0', '#6fb8ea'], 0.8 * on * dawn);
      if (night > 0.02) {
        stars(v, t, night, round(v.W / 9));
        const mx = v.W * 0.82;
        for (let dy = -10; dy <= 10; dy++) for (let dx = -10; dx <= 10; dx++) if (hypot(dx, dy) < 10.3 && hypot(dx - 5, dy - 3) > 8.6) v.rect('#fff3b8', mx + dx, v.H * 0.66 + dy, 1, 1, night);
        const k = min(1, v.H / 95);
        const at = ([x, y]) => [v.W * 0.46 + x * 1.5, v.H * 0.36 + y * 1.35 * k];
        const drawn = between(t, 3.2, 4.6) * JOINS.length;
        JOINS.forEach(([a, b], i) => {
          const go = clamp(drawn - i, 0, 1);
          if (!go) return;
          const [p, q] = [at(FROG_STARS[a]), at(FROG_STARS[b])];
          line(v, '#8fd0ec', ...p, p[0] + (q[0] - p[0]) * go, p[1] + (q[1] - p[1]) * go, 1, 0.8 * night);
        });
        FROG_STARS.forEach((p, i) => { const [x, y] = at(p); const big = sin(t * 4 + i) > 0 ? 1 : 0; v.rect('#ffffff', x - 1 - big, y, 3 + big * 2, 1, night); v.rect('#ffffff', x, y - 1 - big, 1, 3 + big * 2, night); });
      }
      const sun = this.big(v, t);
      if (sun) {
        const [x, y, r] = sun;
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * TAU + t * 0.6;
          for (let k = r + 3; k < r * (i % 2 ? 2 : 2.5); k += 2) v.rect(i % 2 ? '#ff8c2e' : '#ffd23f', x + cos(a) * k - 1, y + sin(a) * k - 1, 3, 3, 0.85 * (1 - (k - r) / (r * 1.6)));
        }
        circle(v, '#ff8c2e', x, y, r + 2); circle(v, '#ffd23f', x, y, r); circle(v, '#fff3b8', x - r * 0.2, y + r * 0.2, r * 0.6);
        for (const side of [-1, 1]) v.rect(INK, x + side * r * 0.36 - 1, y, max(2, r * 0.12), max(2, r * 0.24));
        v.rect('#e8484f', x - r * 0.24, y - r * 0.36, r * 0.48, max(1, r * 0.1));
      }
    },
  }, [...[262, 330, 392, 523, 659, 784].map((f, i) => [0.3 + i * 0.16, 0.5, f, f, 'triangle', 0.05]), ...[659, 523, 440, 392, 330, 262].map((f, i) => [1.6 + i * 0.2, 0.5, f, f, 'triangle', 0.045]), ...run(12, (i) => [3.3 + i * 0.13, 0.4, [1319, 1568, 1976, 2349][i % 4], [1319, 1568, 1976, 2349][i % 4], 'sine', 0.035]),
    ...[262, 392, 523, 659, 784, 1047].map((f, i) => [5.8 + i * 0.17, 0.7, f, f, 'triangle', 0.055])]);

  const GLOW = [['#ff6b81', '#ffd0d8'], ['#ffd23f', '#fff3b8'], ['#59e3ff', '#dcf4fc'], ['#8df0a8', '#e6ffee'], ['#c77dff', '#f0ddff'], ['#ff8c2e', '#ffe0b8']];
  topper('finale', [4, 9, (f) => draw(19, 15, null, ({ a, r }) => {
    a(rows('...................', '...................', '...................', '...................', '..kk.kkk.kkk.kkk...', '.krrkbbbkyyykgggk..', '.krwkbwbkywykgwgk..', '.krrkbbbkyyykgggk..', '.krwkbwbkywykgwgk..', '.krrkbbbkyyykgggk..', 'kkkkkkkkkkkkkkkkkk.', 'knnnnnnnnnnnnnnnnk.', 'kNNNNNNNNNNNNNNNNk.', 'kkkkkkkkkkkkkkkkkk.', '...................'), 0, 0);
    [3, 6, 10, 14].forEach((x, i) => { if ((i + f) % 2) { r('h', x - 1, 2, 1, 1); r('y', x, 1 + (f % 2), 1, 2); r('o', x + 1, 3, 1, 1); } else r('o', x, 3, 1, 1); });
  })], { tick(car, dt, x, y) {
    const { S, H } = car.world;
    if (random() > dt * (1.1 + car.speed * 3)) return;
    // One shell: it's already up there by the time you look.
    const [hot, pale] = GLOW[floor(random() * GLOW.length)];
    const px = x + (random() - 0.5) * 60 * S;
    const py = min(H - 14 * S, y + (22 + random() * 26) * S);
    for (let i = 0; i < 5; i++) car.world.emit({ x: x + ((px - x) * i) / 5, y: y + ((py - y) * i) / 5, vx: car.v * 0.5, life: 0.14 + i * 0.05, size: 1, color: '#fff3b8' });
    for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; const p = i % 2 ? 80 : 46; car.world.emit({ x: px, y: py, vx: car.v * 0.5 + cos(a) * p, vy: sin(a) * p + 10, fall: 60, size: 2, grow: -1, life: 0.75, color: i % 3 ? hot : pale }); }
  } });
  // [when, where across, how high, colour, size, kind]
  const SHELLS = [[0.4, 0.2, 0.7, 0, 22, 0], [0.7, 0.75, 0.62, 2, 24, 0], [1.1, 0.45, 0.78, 1, 26, 1], [1.5, 0.1, 0.6, 4, 20, 2], [1.7, 0.88, 0.74, 3, 24, 1], [2.1, 0.32, 0.66, 5, 26, 0], [2.4, 0.62, 0.76, 0, 24, 2], [2.8, 0.18, 0.72, 2, 24, 1], [3, 0.82, 0.62, 1, 26, 0], [3.3, 0.5, 0.72, 4, 28, 1],
    ...run(9, (i) => [4.5 + (i % 3) * 0.12 + floor(i / 3) * 0.32, 0.08 + ((i * 0.37) % 0.86), 0.55 + (i % 4) * 0.08, i % 6, 30, i % 2])];
  // A frog's face as dots, for the last one.
  const FACE = (() => {
    const pts = [];
    for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU; pts.push([cos(a) * 30, sin(a) * 18, '#6cc24a']); }
    for (const s of [-1, 1]) {
      for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; pts.push([s * 16 + cos(a) * 9, 19 + sin(a) * 9, '#8df0a8']); }
      for (let i = 0; i < 5; i++) pts.push([s * 16 + cos(i * 1.26) * 3, 19 + sin(i * 1.26) * 3, '#ffffff']);
      pts.push([s * 24, -2, '#f48fb8'], [s * 22, -4, '#f48fb8'], [s * 20, -2, '#f48fb8']);
    }
    for (let i = 0; i < 13; i++) { const a = PI * (1.15 + (i / 12) * 0.7); pts.push([cos(a) * 18, 4 + sin(a) * 10, '#ffd23f']); }
    return pts;
  })();
  show('topper.finale', 7.4, {
    step(v, t, dt, pose, once) {
      const kick = SHELLS.find(([at]) => t > at - 0.02 && t < at + 0.1);
      pose.dy = kick ? 3 : 0;
      pose.sy = kick ? 0.9 : 1;
      for (const [at, x, y, c, size] of SHELLS) once(at + 0.45, () => burst(v, x * v.W, y * v.H, 14, GLOW[c], size * 13, { fall: 120 }));
      once(5.95, () => burst(v, v.W / 2, v.H * 0.55, 40, ['#8df0a8', '#ffd23f', '#ffffff'], 620, { fall: 160 }));
    },
    under(v, t) {
      const on = hold(t, 0.4, 7.3, 0.8);
      sky(v, ['#2b2352', '#1a1740', '#100e2a'], 0.78 * on);
      stars(v, t, 0.5 * on, 30);
      for (const [at, fx, fy, c, size, kind] of SHELLS) {
        const x = fx * v.W;
        const y = fy * v.H;
        if (t > at && t < at + 0.45) { // on its way up
          const k = between(t, at, at + 0.45);
          for (let i = 0; i < 6; i++) { const q = max(0, k - i * 0.03); v.rect(i ? '#ff8c2e' : '#ffffff', v.mid + (x - v.mid) * q + sin(q * 20) * 1, 20 + (y - 20) * (1 - (1 - q) ** 2), 2, 2, 1 - i * 0.16); }
        }
        const k = max(between(t, at + 0.45, at + 2.1), t > at + 0.45 ? between(t, 5.75, 6.05) : 0); // they make room for the last one
        if (k <= 0 || k >= 1) continue;
        const spread = 1 - (1 - k) ** 3;
        const fall = k * k * (kind === 2 ? 26 : 9);
        const [hot, pale] = GLOW[c];
        const arms = kind === 1 ? 26 : 22;
        circle(v, hot, x, y, size * 1.3 * spread, 0.16 * (1 - k));
        if (k < 0.12) circle(v, '#ffffff', x, y, 5, 0.9);
        // Light on the road under it.
        v.rect(hot, x - size * 1.6, 0, size * 3.2, 2, 0.5 * (1 - k));
        for (let i = 0; i < arms; i++) {
          const a = (i / arms) * TAU + c;
          for (let n = 0; n < (kind === 1 ? 3 : 6); n++) {
            const q = max(0, spread - n * (kind === 2 ? 0.1 : 0.07));
            const r = size * q * (kind === 1 ? (1.2 - n * 0.36) : 0.85 + noise(i + c) * 0.3);
            const s = n > 2 || k > 0.75 ? 1 : 2;
            v.rect(kind === 2 ? '#ffd23f' : n ? hot : pale, x + cos(a) * r, y + sin(a) * r - fall, s, s, (1 - k ** 2.2) * (1 - n * 0.14));
          }
        }
      }
      // The big one.
      const k = between(t, 5.95, 7.3);
      if (k > 0) {
        const grow = (1 - (1 - min(1, k * 2.4)) ** 3) * 1.35 * min(1, v.H / 95);
        for (const [x, y, c] of FACE) v.rect(c, v.W / 2 + x * grow * 1.15, v.H * 0.48 + y * grow * 0.9 - k * k * 10, 3, 3, (1 - k ** 3) * (sin(t * 30 + x) > -0.6 ? 1 : 0.4));
      }
    },
    over(v, t) { // everyone came out to watch
      const up = hold(t, 0.8, 7.2, 0.6);
      for (let i = 0; i < v.W / 22; i++) {
        const x = 8 + i * 22 + noise(i) * 8;
        if (abs(x - v.mid) < 34) continue;
        froglet(v, x, -10 + up * 10 + (t > 5.9 ? abs(sin(t * 10 + i)) * 5 : 0), 1);
      }
    },
  }, [...SHELLS.flatMap(([at], i) => [[at, 0.4, 500, 1500, 'sine', 0.025], [at + 0.45, 0.35, 120 - (i % 4) * 12, 40, 'sawtooth', 0.055], [at + 0.6, 0.3, 2600 + (i % 5) * 200, 1500, 'triangle', 0.012]]), [5.4, 0.55, 300, 1900, 'sine', 0.05], [5.95, 0.9, 110, 30, 'sawtooth', 0.09], ...[523, 659, 784, 1047, 1319].map((f, i) => [6.05 + i * 0.09, 0.7, f, f, 'triangle', 0.05])]);

  return { circle, ring, line, sky, burst, bolt, stars, flame, show, aura, spot, run, sign, TAU };
})();
