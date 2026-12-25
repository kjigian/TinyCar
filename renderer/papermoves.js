// Signature moves for the origami cars. Same units as stylemoves.js: art pixels from the top left of
// the strip, with the road at y = H.
(() => {
  const { P, oval, ink, inside, hash, wrap, TAU, at } = Styles.tools;
  const { stage, bit, ease, between, pop, hold, drip } = Moves.kit;
  const { baked, lay } = Styles;
  const { css, shade, hex } = Styles.glass;
  const { facet, fold, print, eye, mini, tower, sheet, curl, puffy, RED, LINING, DARK } = Styles.paper;
  const mix = (a, b, t) => a + (b - a) * t;
  const fine = (v) => Math.min(v.unit, 4); // big pictures don't need every last pixel

  const INKS = ['#d6202f', '#f2b91f', '#2f8fd8', '#4fae4a', '#ff8ab0', '#8a5ac8', '#ffffff'];
  const PATS = ['waves', 'dots', 'leaves', 'checks', 'blossom', 'waves', 'dots'];
  // A scrap: a small square with one fold in it.
  const scrap = (k, i) => baked(`paper.scrap.${i % 14}`, 7, 7, k, (c) => {
    c.translate(3.5, 3.5);
    c.rotate(i * 1.3);
    const color = INKS[i % 7];
    fold(c, [[[[-2.2, -1.8], [2, -2], [-1.8, 2.2]], color, 1.1, { pat: PATS[i % 7] }], [[[2, -2], [2.2, 1.8], [-1.8, 2.2]], color, 0.8]], k, 0.5);
  });
  const scraps = (car, v, x, y, n, speed) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU;
      const q = speed * (0.4 + Math.random() * 0.6);
      bit(car, v, x - 12.5, y + 12.5, { vx: Math.cos(a) * q, vy: Math.sin(a) * q + speed * 0.4, fall: 170, life: 1.3 + Math.random() * 0.6, art: scrap(v.unit, Math.floor(Math.random() * 14)), front: true });
    }
  };
  // A pleated wheel of paper, for standing behind things. Baked once and turned.
  const medal = (k, id, r, n, colors, pat) => baked(`paper.medal.${id}`, r * 2, r * 2, k, (c) => {
    c.translate(r, r);
    for (let i = 0; i < n; i++) {
      const [a, b] = [(i / n) * TAU, ((i + 1) / n) * TAU];
      const out = i % 2 ? r * 0.97 : r;
      facet(c, [[0, 0], [Math.cos(a) * out, Math.sin(a) * out], [Math.cos(b) * (i % 2 ? r : r * 0.97), Math.sin(b) * (i % 2 ? r : r * 0.97)]], colors[Math.floor(i / 2) % colors.length], i % 2 ? 1.1 : 0.86, k, { pat, turn: a, edge: r < 60 });
    }
  });

  Object.assign(Moves, {
    // ---------- the crane ----------
    // Loose sheets blow up off the road, fold themselves on the way, and leave together. Fold enough and you get a wish.
    'body.papercrane': {
      length: 7,
      rise: (t) => Math.min(ease(between(t, 1.5, 2.7)), 1 - ease(between(t, 5.4, 6.4))),
      step(car, t, dt, pose) {
        const top = car.world.H / car.world.S;
        pose.dy = this.rise(t) * Math.max(8, Math.min(34, top - 66)) + Math.sin(t * 2.6) * 2 * this.rise(t);
        pose.spin = Math.sin(t * 1.9) * 0.08 * this.rise(t);
      },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.8, 7, 0.9);
          g.fillStyle = `rgba(255, 238, 214, ${0.62 * on})`;
          g.fillRect(0, 0, v.W, v.H);
          const r = Math.min(62, v.H * 0.62);
          const up = pop(between(t, 0.3, 1.2)) * (1 - ease(between(t, 6, 6.8)));
          if (up > 0.02) at(g, v.cx, v.H + 6, () => { g.scale(up, up); g.rotate(t * 0.09); g.translate(-r, -r); lay(g, medal(fine(v), 'sun', r, 48, [RED], 'waves')); });
          this.flock(g, v, t, false);
        });
      },
      over(car, t) { stage(car, (g, v) => this.flock(g, v, t, true)); },
      flock(g, v, t, front) {
        const n = Math.min(80, Math.round(v.W / 9));
        for (let i = 0; i < n; i++) {
          const near = i % 3 === 0;
          if (near !== front) continue;
          const late = 0.2 + hash(i, 1) * 1.6;
          const q = t - late;
          if (q < 0) continue;
          const x0 = ((i + 0.5) / n) * v.W;
          const size = near ? 1.05 + hash(i, 2) * 0.35 : 0.5 + hash(i, 2) * 0.35;
          const height = (0.16 + hash(i, 3) * 0.7) * v.H;
          const y = mix(v.H + 8, height, ease(q / 1.5)) + Math.sin(t * 2 + i) * 3;
          const away = Math.max(0, t - 4.4 - hash(i, 4) * 0.5);
          const x = x0 + Math.sin(q * 1.5 + i) * 8 * Math.max(0, 1 - q / 2) + away * away * (90 + hash(i, 5) * 60);
          if (x > v.W + 30) continue;
          if (front && Math.abs(x - v.cx) < 30 && t < 4.8) continue; // not in front of the driver
          at(g, x, y - away * 14, () => {
            const c = i % 7;
            const folded = between(q, 0.55, 0.95);
            g.scale(size, size);
            if (folded < 1) {
              g.rotate(q * 3 + i);
              g.scale(Math.cos(q * 6 + i) * (1 - folded * 0.7), 1 - folded * 0.4);
              fold(g, [[[[-7, -7], [7, -7], [-7, 7]], INKS[c], 1.1, { pat: PATS[c] }], [[[7, -7], [7, 7], [-7, 7]], INKS[c], 0.88, { pat: PATS[c] }]], v.unit, 0.6);
              return;
            }
            const born = pop(between(q, 0.95, 1.25));
            g.scale(born, born);
            g.translate(-13, -14);
            lay(g, mini(fine(v), INKS[c], PATS[c], Math.floor(t * (10 + (i % 4)) + i) % 8));
          });
        }
        // The ones doing the lifting.
        if (!front) return;
        const lift = this.rise(t);
        const here = Math.min(pop(between(t, 1, 1.7)), 1 - between(t, 6, 6.5));
        if (here < 0.02) return;
        const roof = v.H - v.tall - v.car.pose.dy;
        for (let i = 0; i < 5; i++) {
          const x = v.cx + (i - 2) * 15 + Math.sin(t * 2 + i) * 2;
          const y = Math.max(9, roof - 9 - (2 - Math.abs(i - 2)) * 5 + Math.sin(t * 3 + i * 1.7) * 2) - (1 - Math.min(1, here)) * 40;
          if (lift > 0.02) ink(g, P(`M${x} ${y + 4}L${v.cx + (i - 2) * 6} ${roof + 16}`), 0.4, 'rgba(120, 60, 60, 0.8)');
          at(g, x, y, () => { g.scale(0.72 * here, 0.72 * here); g.translate(-13, -14); lay(g, mini(v.unit, INKS[i], PATS[i], Math.floor(t * 13 + i * 2) % 8)); });
        }
      },
    },
  });

  // ---------- the fox ----------
  // The same twelve triangles every time, only folded differently: three corners, how much light, and which side is up
  // (0 the colour, 1 the white back, 2 dark). Feet at y = 0.
  const RIM = Array.from({ length: 13 }, (_, i) => { const n = i % 12; const side = Math.floor(n / 3); const q = (n % 3) / 3; return [[-18 + 36 * q, -38], [18, -38 + 36 * q], [18 - 36 * q, -2], [-18, -2 - 36 * q]][side]; });
  const FORMS = {
    square: ['#e8702a', RIM.slice(0, 12).map((a, i) => [0, -20, ...a, ...RIM[i + 1], [1.12, 1, 0.9, 0.82][Math.floor(i / 3)] + (i % 2) * 0.05, 0])],
    rabbit: ['#f0b8c8', [
      [4, -26, -3, -46, 8, -28, 0.86, 0], [8, -28, 9, -48, 14, -27, 1.12, 0], [4, -27, 16, -28, 10, -14, 1.05, 0], [16, -28, 24, -19, 10, -14, 0.92, 0], [10, -14, 24, -19, 15, -11, 1, 1], [-20, -10, -6, -24, -4, 0, 1.08, 0],
      [-6, -24, 10, -15, -4, 0, 0.98, 0], [10, -15, 14, 0, -4, 0, 0.84, 0], [-20, -10, -4, 0, -17, 0, 0.74, 0], [-19, -11, -28, -16, -25, -5, 1.05, 1], [13, 0, 21, 0, 12, -6, 0.95, 1], [18.6, -21.6, 16.6, -22, 17.4, -19.6, 1, 2],
    ]],
    fish: ['#2f8fd8', [
      [-12, -20, 8, -34, 10, -20, 1.12, 0], [-12, -20, 10, -20, 8, -7, 0.84, 0], [8, -34, 24, -27, 10, -20, 1, 0], [10, -20, 24, -27, 29, -19, 1.1, 0], [10, -20, 29, -19, 24, -12, 0.92, 0], [10, -20, 24, -12, 8, -7, 0.78, 0],
      [-12, -20, -29, -34, -22, -20, 1.08, 0], [-12, -20, -22, -20, -29, -6, 0.8, 0], [0, -27, -3, -40, 9, -33.6, 0.9, 1], [0, -14, -5, -2, 8, -8, 0.86, 1], [8, -7, 24, -12, 16, -9.6, 1, 1], [21.4, -23.8, 19, -23.4, 20.6, -21, 1, 2],
    ]],
    crane: ['#d6202f', [
      [-26, -26, -12, -12, -4, -2, 1.1, 0], [-26, -26, -4, -2, -14, -6, 0.74, 0], [0, -12, 9, -42, 14, -12, 0.72, 0], [-6, -12, -9, -44, 4, -10, 0.9, 0], [-9, -44, 4, -10, 8, -12, 1.14, 0], [-12, -12, 2, -14, 0, 0, 0.96, 0],
      [2, -14, 16, -12, 0, 0, 1.1, 0], [-12, -12, 0, 0, -9, -3, 0.7, 0], [16, -12, 0, 0, 11, -3, 0.84, 0], [24, -30, 10, -12, 8, -2, 0.8, 0], [24, -30, 8, -2, 18, -10, 1.12, 0], [24, -30, 34, -24, 23, -24, 0.95, 1],
    ]],
    boat: ['#4fae4a', [
      [-28, -17, 0, -6, -14, 0, 1.12, 0], [0, -6, 28, -17, 14, 0, 0.92, 0], [0, -6, -14, 0, 14, 0, 1, 0], [0, -40, -13, -11, 0, -8, 1.04, 1], [0, -40, 13, -11, 0, -8, 0.82, 1], [0, -46, 0, -38, -10, -42, 1.1, 2],
      [-34, 0, -26, -4.6, -18, 0, 0.9, 1], [-20, 0, -11, -4, -3, 0, 1.02, 1], [-5, 0, 4, -4.6, 12, 0, 0.9, 1], [10, 0, 19, -4, 27, 0, 1.02, 1], [24, 0, 31, -4, 37, 0, 0.9, 1], [-7, -3, 7, -3, 0, -6, 0.8, 1],
    ]],
    fox: ['#e8702a', [
      [-15, -30, -14, -47, -3, -34, 0.9, 0], [15, -30, 14, -47, 3, -34, 1.12, 0], [-15, -30, 0, -35, 0, -13, 1.08, 0], [15, -30, 0, -35, 0, -13, 0.88, 0], [-15, -30, 0, -13, -8, -18, 1.02, 1], [15, -30, 0, -13, 8, -18, 0.86, 1],
      [-2.6, -17, 2.6, -17, 0, -12.6, 1, 2], [-8, -17, 0, -13, -13, 0, 1, 0], [8, -17, 0, -13, 13, 0, 0.8, 0], [0, -13, -13, 0, 13, 0, 1, 1], [12, 0, 30, -20, 16, -1, 1.06, 0], [22, -10, 33, -30, 30, -8, 1, 1],
    ]],
  };
  const ACTS = ['square', 'rabbit', 'fish', 'crane', 'boat', 'fox'];
  const FIRST = 0.9;
  const EACH = 0.86;
  Object.assign(Moves, {
    'body.paperfox': {
      length: 7.4,
      last: FIRST + ACTS.length * EACH,
      step(car, t, dt, pose) {
        pose.sx = t < 0.5 ? 1 - ease(t / 0.5) * 0.92 : t > this.last ? 0.08 + 0.92 * pop(between(t, this.last, this.last + 0.5)) : 1;
        pose.hidden = t > 0.5 && t < this.last;
        const act = Math.floor((t - FIRST) / EACH);
        if (act !== car.act && t > 0.5 && t < this.last + 0.2) {
          car.act = act;
          stage(car, (g, v) => scraps(car, v, v.cx, v.H - 24, 12, 420));
        }
      },
      start: (car) => (car.act = null),
      under(car, t) {
        stage(car, (g, v) => {
          const on = Math.min(pop(between(t, 0.1, 0.7)), 1 - ease(between(t, 6.7, 7.3)));
          if (on < 0.02) return;
          const fit = Math.min(1.75, (v.H - 7) / 50);
          g.fillStyle = `rgba(60, 24, 40, ${0.34 * Math.min(1, on)})`;
          g.fillRect(0, 0, v.W, v.H);
          const r = Math.min(74, v.H * 0.74);
          at(g, v.cx, v.H - 22 * fit, () => { g.scale(on, on); g.rotate(t * 0.22); g.translate(-r, -r); lay(g, medal(fine(v), 'maple', r, 44, ['#ffd9a0', '#f7b25a', '#ffe9c8'], 'leaves')); });
          // Fox fire, going round. Nobody has to believe in it.
          for (let i = 0; i < 9; i++) {
            const a = (i / 9) * TAU + t * 1.3;
            const [x, y] = [v.cx + Math.cos(a) * r * 1.34, v.H - 24 * fit + Math.sin(a) * r * 0.5];
            const flick = 1 + Math.sin(t * 13 + i * 2) * 0.16;
            const lit = g.createRadialGradient(x, y, 0, x, y, 15);
            lit.addColorStop(0, `rgba(110, 200, 255, ${0.6 * Math.min(1, on)})`);
            lit.addColorStop(1, 'rgba(80, 150, 255, 0)');
            g.fillStyle = lit;
            g.fill(oval(x, y, 15));
            at(g, x, y, () => { g.scale(on, on * flick); fold(g, [[[[-3.6, 2], [0, -8.4], [0, 5]], '#4fb4f0', 1.12], [[[0, -8.4], [3.6, 2], [0, 5]], '#4fb4f0', 0.82], [[[-1.6, 2.4], [0, -2.6], [1.6, 2.4], [0, 4.4]], '#e8fbff', 1]], v.unit, 0.5); });
          }
          if (t < 0.5 || t > this.last) return;
          const act = Math.max(0, Math.min(ACTS.length - 1, Math.floor((t - FIRST) / EACH) + 1));
          const from = FORMS[ACTS[Math.max(0, act - 1)]];
          const to = FORMS[ACTS[act]];
          const start = FIRST + (act - 1) * EACH;
          const k = t < FIRST ? 0 : ease(between(t, start, start + 0.44));
          const [ca, cb] = [hex(from[0]), hex(to[0])];
          const color = ca.map((c, i) => mix(c, cb[i], k));
          const grow = t < FIRST ? pop(between(t, 0.5, FIRST)) : 1;
          const bounce = 1 + Math.sin(between(t, start + 0.44, start + 0.76) * Math.PI) * 0.07;
          at(g, v.cx, v.H - 2, () => {
            g.scale(fit * grow * (2 - bounce), fit * grow * bounce);
            g.rotate(Math.sin(k * Math.PI) * 0.14);
            const list = to[1].map((q, i) => {
              const p = from[1][i];
              const pts = [0, 2, 4].map((n) => [mix(p[n], q[n], k), mix(p[n + 1], q[n + 1], k)]);
              const side = (k < 0.5 ? p : q)[7];
              const turn = Math.sin(k * Math.PI) * (i % 2 ? 0.25 : -0.2); // catches the light as it goes over
              return [pts, side === 0 ? color : side === 1 ? LINING : DARK, mix(p[6], q[6], k) + turn, { pat: side ? null : 'blossom', turn: i, lift: i ? 0 : 0.8 }];
            });
            fold(g, list, v.unit, 0.7);
            if (act === ACTS.length - 1 && k > 0.8) for (const d of [-1, 1]) ink(g, P(`M${d * 9.4} -27.4Q${d * 6.6} -24.6 ${d * 4} -26.4`), 1.1, DARK); // pleased with itself
          });
        });
      },
    },
  });

  // ---------- the dragon ----------
  const [JADE, GOLD] = ['#0f8a6a', '#f0b83a'];
  const LINKS = 30;
  // One link of the long body, 22 by 26, travelling right.
  const link = (k, n) => baked(`dragon.link.${n % 2}`, 24, 28, k, (c) => {
    c.translate(12, 14);
    fold(c, [
      [[[-8, -7], [-3, -13.4], [3, -8]], RED, 1.1, { lift: 0.4 }], [[[0, -8], [4.4, -12.4], [8, -6.6]], RED, 0.86],
      [[[-11, 0], [-2, -9], [2, 1]], JADE, 1.1, { pat: 'waves', lift: 0.7 }], [[[-2, -9], [11, 0], [2, 1]], JADE, 0.94, { pat: 'waves', turn: 0.4 }],
      [[[-11, 0], [2, 1], [-1, 8.6]], n % 2 ? GOLD : '#ffe0a0', 1], [[[11, 0], [2, 1], [-1, 8.6]], n % 2 ? GOLD : '#ffe0a0', 0.8],
    ], undefined, 0.9);
  });
  const dragonHead = (k, open) => baked(`dragon.head.${open}`, 58, 48, k, (c) => {
    c.translate(18, 26);
    const jaw = open * 3.4;
    fold(c, [
      [[[2, -8], [-15, -23], [8, -11]], GOLD, 1.1, { lift: 0.5 }], [[[8, -10], [-4, -26], [13, -11]], GOLD, 0.9, { lift: 0.4 }],
      ...[[-10, -8], [-13, 0], [-9, 8]].map(([x, y], i) => [[[4, -8 + i * 6], [x - 5, y], [4, -1 + i * 5]], RED, 1.1 - i * 0.14, { lift: 0.3 }]),
      [[[4, 5], [31, 5 + jaw], [10, 13 + jaw]], RED, 0.86, { lift: 0.5 }], [[[4, 5], [33, 7 + jaw], [12, 14 + jaw], [0, 11]], JADE, 0.8, { pat: 'waves' }],
      [[[0, 11], [12, 14 + jaw], [6, 17 + jaw]], GOLD, 0.94],
      [[[16, 5], [18, 9.4], [20, 5]], '#ffffff', 1], [[[23, 5], [25, 9.8], [27, 4.6]], '#ffffff', 1], [[[30, 4], [32.4, 9], [34, 3]], '#ffffff', 1],
      [[[-4, -2], [8, -13], [14, 6]], JADE, 1.12, { pat: 'waves', lift: 0.7 }], [[[-4, -2], [14, 6], [0, 11]], JADE, 0.84, { pat: 'waves' }],
      [[[8, -13], [24, -6], [14, 6]], JADE, 1, { pat: 'waves', turn: 0.5 }], [[[24, -6], [38, -1], [35, 5], [14, 6]], JADE, 1.14, { pat: 'waves' }],
      [[[30, -3.6], [35.6, -7.4], [38, -1]], GOLD, 1.04],
      [[[10, -9.4], [20, -7], [13, -2]], '#ffe58a', 1.1],
    ], undefined, 1);
    c.fillStyle = DARK;
    c.fill(oval(15, -6.4, 1.7));
    ink(c, P('M9 -11L21 -7.6'), 1.4, '#0a5a46');
  });
  Object.assign(Moves, {
    'body.paperdragon': {
      length: 9.6,
      // Where the head is. Comes in on the left, loops the whole screen, and leaves through the top.
      path(v, t) {
        const q = t - 1.1;
        const mid = v.H * 0.46;
        const w = v.W * 0.4;
        const into = ease(between(q, -0.6, 1.2));
        const out = ease(between(q, 5.9, 8));
        const a = q * 1.55 - 1.7;
        const x = mix(-90, v.cx + (v.W / 2 - v.cx) * 0.6 + Math.sin(a) * w, into) + out * v.W * 0.5;
        const y = mid + Math.sin(a * 2.1 + 0.6) * v.H * 0.27 - out * v.H * 1.7;
        return [x, y, Math.cos(a)];
      },
      step(car, t, dt, pose) {
        const near = hold(t, 1.4, 8.4, 0.8);
        pose.dx = t > 3 && t < 7 ? (Math.random() - 0.5) * 0.7 : 0;
        pose.dy = near * (Math.max(0, Math.sin(t * 2.4)) * 5);
        if (t > 2 && t < 7.2) stage(car, (g, v) => {
          const [x, y] = this.path(v, t);
          const [x2, y2] = this.path(v, t + 0.03);
          const a = Math.atan2(y2 - y, x2 - x);
          const { S } = car.world;
          const [hx, hy] = [(x2 - x) / 0.03, (y2 - y) / 0.03]; // it leaves the mouth faster than the mouth is going
          if (!(Math.sin(t * 2.2) > -0.1) || x < -20 || x > v.W + 20) return;
          for (let i = 0; i < 2; i++) {
            const spread = a + (Math.random() - 0.5) * 0.5;
            const n = Math.floor(Math.random() * 6);
            const fit = Math.min(1, v.H / 98);
            bit(car, v, x + Math.cos(a) * 34 * fit - 14, y + Math.sin(a) * 34 * fit + 14, { vx: (hx + Math.cos(spread) * (70 + Math.random() * 90)) * S, vy: -(hy + Math.sin(spread) * (70 + Math.random() * 90)) * S, fall: -60, life: 0.55 + Math.random() * 0.35, front: true, art: baked(`dragon.flame.${n}`, 10, 10, v.unit, (c) => {
              c.translate(5, 5);
              c.rotate(n);
              const r = 2.4 + (n % 3);
              fold(c, [[[[-r, r * 0.6], [r * 1.2, 0], [-r * 0.2, -r]], ['#ff4a1a', '#ff9a2a', '#ffe04a'][n % 3], 1.1], [[[-r, r * 0.6], [r * 1.2, 0], [0, r]], ['#ff4a1a', '#ff9a2a', '#ffe04a'][n % 3], 0.8]], undefined, 0.5);
            }) });
          }
        });
      },
      links(g, v, t, front) {
        const fit = Math.min(1, v.H / 98);
        const list = [];
        for (let i = LINKS; i >= 0; i--) {
          const back = t - i * 0.052;
          const [x, y, z] = this.path(v, back);
          const [x2, y2] = this.path(v, back + 0.03);
          if (z >= 0 !== front || x < -60 || x > v.W + 60 || y < -60) continue;
          list.push([i, x, y, Math.atan2(y2 - y, x2 - x)]);
        }
        for (const [i, x, y, a] of list) at(g, x, y, () => {
          const taper = i > LINKS - 9 ? 0.25 + ((LINKS - i) / 9) * 0.75 : 1;
          const z = fit * 1.14 * taper;
          g.rotate(a);
          g.scale(z, Math.cos(a) < 0 ? -z : z);
          if (i === LINKS) { g.scale(3, 3); fold(g, [[[[3, 0], [-6, -6], [-3, 0]], RED, 1.1], [[[3, 0], [-6, 6], [-3, 0]], RED, 0.8], [[[3, 0], [-10, 0], [-3, 2.4]], GOLD, 1]], v.unit, 0.6); return; }
          if (i === 0) {
            for (const d of [-1, 1]) { // whiskers
              const w = Math.sin(t * 6 + d) * 4;
              ink(g, P(`M36 1Q${30} ${d * 14 + w} ${6} ${d * 19 + w}`), 1.5, 'rgba(54, 30, 44, 0.7)');
              ink(g, P(`M36 1Q${30} ${d * 14 + w} ${6} ${d * 19 + w}`), 0.8, GOLD);
            }
            g.translate(-18, -26);
            lay(g, dragonHead(fine(v), t > 2 && t < 7.2 && Math.sin(t * 2.2) > -0.1 ? 1 : 0));
            return;
          }
          if (i === 7 || i === 19) { // little legs, doing their best
            g.save();
            g.translate(0, 6);
            g.rotate(Math.sin(t * 8 + i) * 0.4 + 0.4);
            fold(g, [[[[-3, 0], [4, 0], [1, 10]], JADE, 0.9], [[[1, 9], [7, 9], [4, 13]], GOLD, 1.1], [[[1, 9], [5, 13], [0, 14]], GOLD, 0.86]], v.unit, 0.7);
            g.restore();
          }
          g.translate(-12, -14);
          lay(g, link(fine(v), i));
        });
      },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.8, 9.6, 1);
          const sky = g.createLinearGradient(0, 0, 0, v.H);
          sky.addColorStop(0, `rgba(16, 18, 54, ${on * 0.94})`);
          sky.addColorStop(1, `rgba(74, 60, 130, ${on * 0.9})`);
          g.fillStyle = sky;
          g.fillRect(0, 0, v.W, v.H);
          const fit = Math.min(1, v.H / 98);
          const r = 30 * fit;
          const moon = Math.min(pop(between(t, 0.4, 1.2)), 1 - ease(between(t, 8.6, 9.3)));
          if (moon > 0.02) {
            const x = v.cx > v.W / 2 ? v.W * 0.24 : v.W * 0.76;
            const lit = g.createRadialGradient(x, 34 * fit, r * 0.6, x, 34 * fit, r * 2.4);
            lit.addColorStop(0, `rgba(255, 240, 190, ${0.55 * Math.min(1, moon)})`);
            lit.addColorStop(1, 'rgba(255, 230, 160, 0)');
            g.fillStyle = lit;
            g.fill(oval(x, 34 * fit, r * 2.4));
            at(g, x, 34 * fit, () => { g.scale(moon * fit, moon * fit); g.translate(-30, -30); lay(g, medal(fine(v), 'moon', 30, 36, ['#fff0c4', '#ffe6a8'], 'blossom')); });
          }
          // Lightning, cut out with scissors.
          const strike = [2.3, 3.9, 5.2, 6.6].find((q) => t > q && t < q + 0.3);
          if (strike) {
            const x = ((strike * 7.77) % 1) * v.W;
            g.fillStyle = `rgba(255, 246, 200, ${0.5 * (1 - (t - strike) / 0.3)})`;
            g.fillRect(0, 0, v.W, v.H);
            at(g, x, 0, () => { g.scale(fit, fit); fold(g, [[[[-6, -4], [10, -4], [0, 32]], '#ffe04a', 1.1], [[[-12, 30], [8, 24], [-6, 60]], '#ffe04a', 0.92], [[[-10, 54], [2, 50], [-14, 98]], '#ffe04a', 1.05]], fine(v), 1.2); });
          }
          this.links(g, v, t, false);
          // Clouds roll in from both sides.
          for (const [row, y, z, color] of [[0, 0.1, 1.5, '#5a66b0'], [1, 0.74, 1.7, '#8a7ac8']]) {
            const w = 46 * z;
            const n = Math.ceil(v.W / w) + 2;
            for (let i = 0; i < n; i++) {
              const dir = row ? -1 : 1;
              const x = wrap(i * w + t * 9 * dir, n * w) - w;
              const late = 0.1 + Math.abs(x - v.W / 2) / v.W * -0.6 + 0.5;
              const slide = (1 - Math.min(ease(between(t, late, late + 0.8)), 1 - ease(between(t, 8.5, 9.4)))) * (x < v.W / 2 ? -1 : 1) * v.W * 0.7;
              at(g, x + slide, v.H * y - 6, () => { g.scale(z * fit, z * fit); lay(g, curl(fine(v), color, `sky${row}`)); });
            }
          }
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          this.links(g, v, t, true);
          const fit = Math.min(1, v.H / 98);
          for (let i = 0; i < Math.ceil(v.W / 52) + 1; i++) {
            const x = i * 52 - 20 + Math.sin(t * 0.8 + i) * 5;
            if (Math.abs(x + 20 - v.cx) < 50) continue;
            const up = Math.min(pop(between(t, 0.5 + hash(i, 2) * 0.6, 1.2 + hash(i, 2) * 0.6)), 1 - ease(between(t, 8.6, 9.3)));
            if (up > 0.02) at(g, x, v.H + 14 - 27 * up * fit, () => { g.scale(1.3 * fit, 1.3 * fit); lay(g, curl(fine(v), i % 2 ? '#ece8fa' : '#c8d0f4', `front${i % 2}`)); });
          }
        });
      },
    },
  });

  // ---------- the pop-up book ----------
  const star = (c, r, color) => {
    const spot = (i, q) => [Math.cos((i / 10) * TAU - Math.PI / 2) * q, Math.sin((i / 10) * TAU - Math.PI / 2) * q];
    fold(c, Array.from({ length: 5 }, (_, i) => [[[[0, 0], spot(i * 2 - 1, r * 0.48), spot(i * 2, r)], color, 1.12], [[[0, 0], spot(i * 2, r), spot(i * 2 + 1, r * 0.48)], color, 0.82]]).flat(), undefined, 0.6);
  };
  const tri = (x, y, w, h, color, pat) => [[[[x - w, y], [x, y - h], [x, y]], color, 1.1, { pat, lift: 0.5 }], [[[x, y - h], [x + w, y], [x, y]], color, 0.78, { pat }]];
  // Things that stand up off the page: name, width, height, picture.
  const PROPS = {
    keep: [46, 72, (c) => { c.translate(23, 49); c.scale(1.05, 1); fold(c, [...tower(-13, 11, 28, '#3f8fd0'), ...tower(13, 11, 24, '#3f8fd0'), ...tower(0, 14, 42, '#d8452f')]); fold(c, [[[[-3.6, 23], [-3.6, 13], [0, 9], [3.6, 13], [3.6, 23]], '#7a4a5a', 1]], undefined, 0.8); for (const [x, y] of [[-13, 2], [13, 6], [0, -10]]) fold(c, [[[[x - 1.4, y + 3], [x - 1.4, y], [x, y - 1.6], [x + 1.4, y], [x + 1.4, y + 3]], '#ffd84a', 1.1]], undefined, 0.6); }],
    pines: [38, 44, (c) => { fold(c, [...tri(10, 44, 9, 30, '#3f9a5a', 'dots'), ...tri(28, 44, 10, 42, '#2f7f4a', 'dots')]); }],
    knight: [30, 34, (c) => { fold(c, [[[[6, 14], [22, 13], [20, 24], [8, 24]], '#f4f0f8', 1, { lift: 0.5 }], [[[8, 23], [11, 23], [9, 34], [6, 34]], '#f4f0f8', 0.86], [[[17, 23], [20, 23], [22, 34], [19, 34]], '#f4f0f8', 0.96], [[[19, 14], [24, 2], [28, 6], [24, 16]], '#f4f0f8', 1.06, { lift: 0.4 }], [[[24, 2], [31, 6], [27, 9]], '#f4f0f8', 0.9], [[[6, 14], [0, 24], [5, 20]], '#8a5ac8', 1], [[[24, 1], [18, 5], [20, 15]], '#8a5ac8', 1.05], [[[25, 2], [27, -8], [27.6, 3]], '#ffd84a', 1.1], [[[10, 12], [18, 12], [17, 18], [11, 18]], '#e0508a', 1, { pat: 'dots' }]]); eye(c, 26, 5.4, 0.9); }],
    whale: [66, 38, (c) => { fold(c, [[[[2, 20], [22, 6], [28, 36]], '#3f7fc8', 0.9, { pat: 'waves', lift: 0.6 }], [[[22, 6], [48, 6], [28, 36]], '#3f7fc8', 1.1, { pat: 'waves' }], [[[48, 6], [64, 20], [50, 34], [28, 36]], '#3f7fc8', 1, { pat: 'waves' }], [[[28, 36], [50, 34], [62, 24], [40, 28]], '#ffffff', 0.98], [[[2, 20], [-6, 6], [8, 14]], '#3f7fc8', 1.12], [[[2, 20], [-8, 26], [10, 26]], '#3f7fc8', 0.8], [[[36, 28], [30, 40], [42, 31]], '#2f6fb0', 0.9]]); eye(c, 52, 17, 1.9); for (const [a, h] of [[-0.5, 9], [0, 12], [0.5, 9]]) fold(c, [[[[40, 6], [40 + Math.sin(a) * h - 1.4, 5 - Math.cos(a) * h], [40 + Math.sin(a) * h + 2, 4 - Math.cos(a) * h]], '#8fd8f4', 1.1]], undefined, 0.6); }],
    corals: [40, 34, (c) => { fold(c, [...[-0.7, -0.3, 0.1, 0.5].flatMap((a, i) => { const [x, y] = [12 + Math.sin(a) * 26, 34 - Math.cos(a) * (22 + (i % 2) * 9)]; return [[[[9, 34], [x - 2, y], [12, 34]], '#e8506a', 1.1, { pat: 'dots' }], [[[12, 34], [x - 2, y], [15, 34]], '#e8506a', 0.8]]; }), ...Array.from({ length: 6 }, (_, i) => { const [a, b] = [-Math.PI + (i / 6) * Math.PI, -Math.PI + ((i + 1) / 6) * Math.PI]; return [[[30, 34], [30 + Math.cos(a) * 10, 34 + Math.sin(a) * 15], [30 + Math.cos(b) * 10, 34 + Math.sin(b) * 15]], '#f2a02a', i % 2 ? 1.1 : 0.85, { pat: 'leaves' }]; })]); }],
    octopus: [40, 36, (c) => { fold(c, [...Array.from({ length: 6 }, (_, i) => [[[6 + i * 4.6, 18], [11 + i * 4.6, 18], [2 + i * 7.2, 36]], '#8a5ac8', i % 2 ? 1.05 : 0.8]), [[[8, 20], [20, 0], [20, 22]], '#8a5ac8', 1.12, { pat: 'dots', lift: 0.5 }], [[[20, 0], [32, 20], [20, 22]], '#8a5ac8', 0.86, { pat: 'dots' }]]); eye(c, 16, 14, 2.4); eye(c, 24.4, 14, 2.4); }],
    rocket: [28, 64, (c) => { fold(c, [[[[6, 44], [0, 58], [9, 52]], '#e0402a', 1.05], [[[22, 44], [28, 58], [19, 52]], '#e0402a', 0.82], [[[14, 0], [5, 20], [14, 20]], '#e0402a', 1.1, { lift: 0.5 }], [[[14, 0], [23, 20], [14, 20]], '#e0402a', 0.8], [[[5, 20], [14, 20], [14, 52], [7, 52]], '#f8f8fc', 1.04, { pat: 'checks', lift: 0.5 }], [[[14, 20], [23, 20], [21, 52], [14, 52]], '#f8f8fc', 0.84, { pat: 'checks' }], [[[9, 53], [14, 64], [14, 53]], '#ffb52e', 1.1], [[[14, 53], [14, 64], [19, 53]], '#ff7a2a', 1]]); sheet(c, oval(14, 30, 5.4), '#ffd84a', { box: [8, 24, 12, 12] }); at(c, 14, 30.6, () => { c.scale(0.82, 0.82); Styles.STYLES.paper.frog(c, 0, 0, 0, 'ok'); }); }],
    ringed: [54, 42, (c) => { const ring = (half) => { const p = new Path2D(); p.ellipse(27, 21, 25, 6, -0.24, half ? 0 : Math.PI, half ? Math.PI : TAU); ink(c, p, 4.4, 'rgba(54, 30, 44, 0.6)'); ink(c, p, 3.4, '#ffd9a0'); ink(c, p, 0.6, '#e08a5a'); }; ring(0); fold(c, Array.from({ length: 14 }, (_, i) => { const [a, b] = [(i / 14) * TAU, ((i + 1) / 14) * TAU]; return [[[27, 21], [27 + Math.cos(a) * 14, 21 + Math.sin(a) * 14], [27 + Math.cos(b) * 14, 21 + Math.sin(b) * 14]], '#e0708a', 0.82 + hash(i, 5) * 0.36, { pat: 'waves', turn: a }]; })); ring(1); c.fillStyle = 'rgba(54, 30, 44, 0.35)'; c.fillRect(26.7, 36, 0.6, 6); }],
    lander: [36, 30, (c) => { fold(c, [[[[8, 18], [2, 30], [5, 30]], '#c8ccd8', 0.9], [[[28, 18], [34, 30], [31, 30]], '#c8ccd8', 0.8], [[[6, 20], [10, 10], [18, 10], [18, 20]], '#f0c04a', 1.1, { pat: 'checks', lift: 0.5 }], [[[18, 10], [26, 10], [30, 20], [18, 20]], '#f0c04a', 0.84, { pat: 'checks' }], [[[11, 10], [14, 2], [18, 2], [18, 10]], '#e8ecf4', 1.05], [[[18, 2], [22, 2], [25, 10], [18, 10]], '#e8ecf4', 0.82]]); ink(c, P('M18 2V-6'), 0.6, '#8a8ea0'); fold(c, [[[[18, -7], [18, -2], [26, -4.6]], '#4fae4a', 1.1]], undefined, 0.6); }],
  };
  const PAGES = [
    { from: 0.7, paper: ['#a8daf4', '#fdf4d4'], floor: '#9ad08a', words: 'Once upon a time there was a very small car.', cast: ['keep', 'pines', 'knight', 'pines'], hang: ['#ffffff', 'cloud'] },
    { from: 3.7, paper: ['#1f7fb0', '#8fe0e0'], floor: '#f0d08a', words: 'It drove to the bottom of the sea, by accident.', cast: ['whale', 'corals', 'octopus', 'corals'], hang: ['#ffb52e', 'fish'] },
    { from: 6.7, paper: ['#1a1a4a', '#6a4a9a'], floor: '#c8c4d8', words: 'So the next day it tried the moon.', cast: ['rocket', 'lander', 'ringed', 'lander'], hang: ['#ffe58a', 'star'] },
  ];
  const CLOSE = 9.8;
  Object.assign(Moves, {
    'body.popup': {
      length: 10.8,
      step(car, t, dt, pose) {
        const sea = hold(t - 4, 0.5, 2.7, 0.4);
        const moon = hold(t - 7, 0.5, 2.8, 0.4);
        pose.dy = Math.max(0, sea) * (6 + Math.sin(t * 2.4) * 3) + Math.max(0, moon) * Math.abs(Math.sin((t - 7) * 1.9)) * 15;
        pose.spin = Math.max(0, sea) * Math.sin(t * 1.7) * 0.07;
        for (const [n, when] of [[1, 3.6], [2, 6.6], [3, CLOSE]]) if (t > when && (car.leaf || 0) < n) { car.leaf = n; stage(car, (g, v) => scraps(car, v, v.cx, v.H * 0.4, 12, 150)); }
      },
      start: (car) => (car.leaf = 0),
      under(car, t) {
        stage(car, (g, v) => {
          const fit = Math.min(1, v.H / 98);
          const page = PAGES.filter((p) => t >= p.from - 0.35).pop();
          const on = Math.min(ease(between(t, 0, 0.6)), 1 - ease(between(t, CLOSE + 0.2, 10.7)));
          const lies = (1 - on) * (v.H + 10); // the back page stands up first and lies down last
          const wall = page || PAGES[0];
          const turned = Math.max(0, PAGES.indexOf(wall));
          at(g, 0, lies, () => {
            const sky = g.createLinearGradient(0, 0, 0, v.H);
            wall.paper.forEach((c, i) => sky.addColorStop(i, c));
            g.fillStyle = sky;
            g.fillRect(0, 0, v.W, v.H);
            for (const [pat, a] of [[['blossom', 'waves', 'dots'][turned], turned === 2 ? 0.16 : 0.34], ['fibre', 1]]) { g.globalAlpha = a; g.fillStyle = print(g, pat, v.unit, 0); g.fillRect(0, 0, v.W, v.H); }
            g.globalAlpha = 1;
          });
          const close = between(t, CLOSE - 0.2, CLOSE + 0.2);
          PAGES.forEach((p, n) => {
            const end = n < 2 ? PAGES[n + 1].from - 0.35 : CLOSE;
            if (t < p.from - 0.1 || t > end + 0.35) return;
            const down = 1 - ease(between(t, end - 0.25, end + 0.2));
            // Hung from the top edge.
            for (let i = 0; i < Math.ceil(v.W / 58) + 1; i++) {
              const x = i * 58 + 12 + hash(i, n) * 18 + Math.sin(t * 0.7 + i) * 3;
              const y = (13 + hash(i, n + 3) * 22) * fit - (1 - Math.min(pop(between(t, p.from + hash(i, 8) * 0.4, p.from + 0.5 + hash(i, 8) * 0.4)), down)) * 60;
              ink(g, P(`M${x} -4V${y}`), 0.35, n ? 'rgba(255, 255, 255, 0.5)' : 'rgba(90, 60, 80, 0.5)');
              at(g, x, y, () => {
                g.scale(fit, fit);
                g.rotate(Math.sin(t * 1.3 + i) * 0.12);
                if (p.hang[1] === 'cloud') { g.scale(1.25, 1.25); g.translate(-10, -5); lay(g, puffy(fine(v))); }
                else if (p.hang[1] === 'star') lay(g, baked(`book.star.${i % 3}`, 0.1, 0.1, fine(v), (c) => star(c, 4 + (i % 3) * 1.4, ['#ffe58a', '#ffffff', '#ffb8d0'][i % 3])));
                else { const c = ['#ff8a2a', '#ffd84a', '#ff6a8a'][i % 3]; g.scale(i % 2 ? 1 : -1, 1); fold(g, [[[[-7, 0], [-13, -4.6], [-11, 4.6]], c, 0.86], [[[-8, 0], [1, -5.6], [1, 0]], c, 1.1, { pat: 'dots' }], [[[-8, 0], [1, 0], [1, 5.6]], c, 0.82, { pat: 'dots' }], [[[1, -5.6], [9, 0], [1, 5.6]], '#ffffff', 1]], v.unit, 0.7); eye(g, 4, -0.8, 1.1); }
              });
            }
            // Standing on the crease, from the middle out.
            const gap = 74;
            const span = Math.ceil(v.W / 2 / gap) + 1;
            for (let i = -span; i <= span; i++) {
              if (!i) continue; // the car's place
              const x = v.cx + i * gap * fit + Math.sign(i) * 4;
              const [w, h, draw] = PROPS[p.cast[(Math.abs(i) + (i < 0 ? 0 : 2) + 3) % 4]];
              const id = p.cast[(Math.abs(i) + (i < 0 ? 0 : 2) + 3) % 4];
              if (x < -w || x > v.W + w) continue;
              const late = p.from + 0.1 + Math.abs(i) * 0.09;
              const up = Math.min(pop(between(t, late, late + 0.55)), down);
              if (up < 0.03) continue;
              const float = n && !['corals', 'lander'].includes(id) ? Math.sin(t * 1.6 + i) * 3 + (id === 'whale' ? 12 : id === 'ringed' ? 24 : id === 'rocket' ? 5 : 2) : 0;
              at(g, x, v.H - 7 * fit - float * Math.min(1, up), () => {
                g.transform(1, 0, (1 - up) * 0.5 + Math.sin(t * 1.1 + i) * 0.012, up, 0, 0);
                g.scale(fit, fit);
                g.translate(-w / 2, -h);
                lay(g, baked(`book.${id}`, w, h, fine(v), draw));
              });
            }
            // The words, on a strip of paper.
            const say = Math.min(ease(between(t, p.from + 0.5, p.from + 0.9)), down);
            if (say > 0.02) {
              const size = 6.2 * Math.max(0.62, fit);
              g.font = `italic ${size}px Georgia, "Times New Roman", serif`;
              const w = g.measureText(p.words).width + size * 3;
              const beside = fit < 0.85 ? (v.cx > v.W / 2 ? -1 : 1) * (w / 2 + 32) : 0; // a big car is as tall as the page
              const x = Math.min(v.W - w / 2 - 6, Math.max(w / 2 + 6, v.cx + beside));
              const y = -14 + say * (14 + size * 0.7);
              fold(g, [[[[x - w / 2, y], [x + w / 2, y], [x + w / 2 - 3, y + size], [x + w / 2, y + size * 2], [x - w / 2, y + size * 2], [x - w / 2 + 3, y + size]], LINING, 1.02, { lift: 0.8 }]], v.unit, 0.8);
              g.fillStyle = DARK;
              g.textAlign = 'center';
              g.textBaseline = 'middle';
              g.fillText(p.words, x, y + size * 1.04);
            }
          });
          // The page we're standing on, and the fold down the middle.
          const lift = (1 - Math.min(on, 1)) * 12;
          const top = v.H - 9 * fit + lift;
          fold(g, [[[[-4, top], [v.cx, top + 2.4 * fit], [v.cx, v.H + 6], [-4, v.H + 6]], wall.floor, 1.06, { pat: 'dots', lift: 0.8 }], [[[v.W + 4, top], [v.cx, top + 2.4 * fit], [v.cx, v.H + 6], [v.W + 4, v.H + 6]], wall.floor, 0.9, { pat: 'dots', lift: 0.8 }]], v.unit, 0.9);
        });
      },
      over(car, t) {
        // The turning page comes right over the top of everything.
        stage(car, (g, v) => {
          for (const [i, when] of [[0, 3.1], [1, 6.1]]) {
            const q = between(t, when, when + 0.72);
            if (q <= 0 || q >= 1) continue;
            const a = ease(q) * Math.PI;
            const reach = Math.max(v.cx, v.W - v.cx) + 20;
            const far = v.cx + Math.cos(a) * reach;
            const rise = Math.sin(a) * v.H * 0.92;
            const bow = Math.sin(a) * 16 * (a < Math.PI / 2 ? 1 : -1);
            const p = P(`M${v.cx} ${v.H}Q${(v.cx + far) / 2 + bow} ${v.H - rise * 0.62} ${far} ${v.H - rise}L${far} ${v.H - rise - v.H}Q${(v.cx + far) / 2 + bow} ${-rise * 0.62} ${v.cx} 0Z`);
            g.save();
            g.shadowColor = 'rgba(30, 10, 30, 0.6)';
            g.shadowBlur = 10 * v.unit;
            const face = g.createLinearGradient(v.cx, 0, far, 0);
            const light = a < Math.PI / 2 ? 0.82 : 1.06;
            face.addColorStop(0, css(shade('#fff6e4', light * 0.86)));
            face.addColorStop(1, css(shade('#fff6e4', light)));
            g.fillStyle = face;
            g.fill(p);
            g.restore();
            g.fillStyle = print(g, 'fibre', v.unit);
            g.fill(p);
            inside(g, p, () => { g.fillStyle = 'rgba(120, 90, 90, 0.35)'; for (let n = 0; n < 9; n++) g.fillRect(Math.min(v.cx, far) + 14, v.H * 0.16 + n * 7 - rise * 0.5, Math.max(0, Math.abs(far - v.cx) * (0.8 - (n % 3) * 0.12)), 1.1); });
            ink(g, p, 0.6, 'rgba(120, 80, 70, 0.7)');
          }
          const end = Math.min(pop(between(t, 9.5, 9.9)), 1 - ease(between(t, 10.3, 10.7)));
          if (end > 0.02) at(g, v.cx, v.H * 0.3, () => {
            g.scale(end, end);
            const size = Math.min(15, v.H * 0.15);
            fold(g, [[[[-size * 2.7, -size], [size * 2.7, -size], [size * 2.4, 0], [size * 2.7, size], [-size * 2.7, size], [-size * 2.4, 0]], RED, 1, { pat: 'waves', lift: 1 }]], v.unit, 1);
            g.font = `italic bold ${size * 1.15}px Georgia, "Times New Roman", serif`;
            g.textAlign = 'center';
            g.textBaseline = 'middle';
            g.fillStyle = '#fff6e0';
            g.fillText('The End', 0, 0.6);
          });
        });
      },
    },
  });

  // ---------- what the legendaries do all the time ----------
  Object.assign(Moves.always, {
    // Hiccups.
    'body.paperdragon'(car, dt) {
      drip(car, dt, 1.2 + car.speed * 12, (v) => bit(car, v, v.cx + 16, v.H - 14 - car.y / car.world.S, { vx: car.v + 70 + Math.random() * 40, vy: 10 + Math.random() * 30, fall: -50, life: 0.7, art: baked(`dragon.spark.${Math.floor(Math.random() * 3)}`, 5, 5, v.unit, (c) => { c.translate(2.5, 2.5); fold(c, [[[[-1.6, 1], [2, 0], [-0.4, -1.8]], ['#ff5a2a', '#ffb52e', '#ffe04a'][Math.floor(Math.random() * 3)], 1.1]], undefined, 0.4); }) }));
    },
    // Bits of the story fall out.
    'body.popup'(car, dt) {
      drip(car, dt, 0.8 + car.speed * 8, (v) => {
        const i = Math.floor(Math.random() * 4);
        bit(car, v, v.cx - 34 + Math.random() * 30, v.H - 20 - car.y / car.world.S, { vx: car.v * 0.2 - 10, vy: 24, life: 1.4, art: baked(`popup.star.${i}`, 7, 7, v.unit, (c) => { c.translate(3.5, 3.5); star(c, 2.8, ['#ffd84a', '#ff8ab0', '#8fd8f4', '#ffffff'][i]); }) });
      });
    },
  });

  if (typeof Sound !== 'undefined') {
    const rustle = (t, vol = 1) => Array.from({ length: 5 }, (_, i) => [t + i * 0.035, 0.03, 1800 + ((i * 713) % 900), 900, 'square', 0.009 * vol]);
    const pluck = (t, f, vol = 1) => [[t, 0.5, f, f * 0.995, 'triangle', 0.055 * vol], [t, 0.08, f * 3, f * 3, 'sine', 0.02 * vol]];
    Sound.addMove('body.papercrane', [
      ...[0.2, 0.5, 0.8, 1.1, 1.4].flatMap((t) => rustle(t)),
      ...[440, 494, 523, 659, 698, 880, 698, 659, 523, 494, 440, 659, 880, 988, 1047, 1319].flatMap((f, i) => pluck(0.9 + i * 0.33, f)),
    ]);
    Sound.addMove('body.paperfox', [
      ...rustle(0.1, 1.4),
      ...ACTS.flatMap((_, i) => [...rustle(FIRST + i * EACH, 1.5), ...pluck(FIRST + i * EACH + 0.4, [392, 440, 523, 587, 659, 784][i]), ...pluck(FIRST + i * EACH + 0.52, [523, 587, 659, 784, 880, 1047][i], 0.8)]),
      [6.3, 0.12, 700, 1300, 'sawtooth', 0.025], [6.46, 0.16, 1300, 620, 'sawtooth', 0.025], // yip
    ]);
    Sound.addMove('body.paperdragon', [
      ...[0.1, 0.45, 0.8, 1, 1.2, 1.4].flatMap((t) => [[t, 0.35, 105, 44, 'sine', 0.17], [t, 0.05, 380, 140, 'triangle', 0.05]]),
      [1.7, 1.2, 90, 190, 'sawtooth', 0.07], [2, 1, 140, 60, 'sawtooth', 0.06],
      ...[2.3, 3.9, 5.2, 6.6].flatMap((t) => [[t, 0.06, 2600, 200, 'square', 0.05], [t + 0.05, 0.9, 80, 32, 'sawtooth', 0.09]]),
      ...[294, 349, 392, 440, 523, 440, 392, 349, 294, 440, 587, 523, 440, 392].flatMap((f, i) => [[2.6 + i * 0.36, 0.34, f, f * 1.003, 'sawtooth', 0.02], [2.6 + i * 0.36, 0.34, f / 2, f / 2, 'triangle', 0.035]]),
      ...[0, 0.3, 0.6].map((t) => [7.8 + t, 0.4, 100, 42, 'sine', 0.16]),
      [7.9, 1.2, 300, 1400, 'sine', 0.03],
    ]);
    const music = (t0, notes, gap, type, vol) => notes.flatMap((f, i) => (f ? [[t0 + i * gap, gap * 1.7, f, f, type, vol]] : []));
    Sound.addMove('body.popup', [
      ...rustle(0.1, 1.6), ...rustle(3.1, 2), ...rustle(6.1, 2),
      ...[0.8, 3.8, 6.8].flatMap((t) => [0, 0.09, 0.18, 0.27].map((q, i) => [t + q, 0.1, 300 + i * 120, 620 + i * 140, 'triangle', 0.045])),
      ...music(1.2, [523, 659, 784, 1047, 784, 659, 523, 784], 0.26, 'triangle', 0.042),
      ...music(4.2, [349, 440, 523, 659, 523, 440, 349, 523], 0.26, 'sine', 0.055),
      ...music(7.2, [622, 784, 932, 1245, 932, 1175, 1397, 1568], 0.27, 'sine', 0.045),
      ...[523, 659, 784, 1047].map((f, i) => [9.6 + i * 0.1, 0.9, f, f, 'triangle', 0.045]),
    ]);
  }
})();
