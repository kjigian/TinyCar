// More of the second wave: legendary exhausts, horns and trails. See big.js.
(() => {
  const { rows, draw, remember, exhaust, trail, horn, tint, BITS, INK } = More;
  const { ease, between, hold, noise, froglet, FIRE } = Moves.big;
  const { circle, ring, line, sky, burst, bolt, stars, flame, show, aura, spot, run, sign, TAU } = Big;
  const { sin, cos, abs, hypot, round, floor, random, max, min, PI, sqrt } = Math;

  // ==================== exhausts ====================
  const WARP = ['#ffffff', '#59e3ff', '#8ab4f0', '#8a63d2', '#f7a8ff'];
  exhaust('hyperdrive', rows('.kkkkkkk', 'iwkSssSk', 'wwikvSSk', 'iwkSssSk', '.kkkkkkk', 'iwkSssSk', 'wwikvSSk', 'iwkSssSk', '.kkkkkkk'), [6, 26], ['w', 'i', '#8ab4f0'], { push: [240, 260], up: [-6, 12], life: 0.35 });
  // Streaks of light that reach further the faster you go.
  aura('exhaust.hyperdrive', (v, t, car) => {
    const [x, y] = spot(car, car.body.pipe);
    const way = sign(car.v);
    for (let i = 0; i < 9; i++) {
      const long = (8 + car.speed * 62) * (0.45 + noise(i + floor(t * 12) * 3) * 0.6);
      const oy = (i - 4) * 1.4;
      for (let k = 0; k < 5; k++) v.rect(WARP[min(4, k)], x - 7 * way - way * (long * (k + 1)) / 5, y + oy, long / 5 + 1, 1, (1 - k / 6) * 0.75);
    }
  });
  const world2 = (n) => remember(`warpworld${n}`, () => draw(42, 30, null, ({ e, r }) => {
    const [a, b, c] = [['#ff8c2e', '#ffc27a', '#c95f12'], ['#4fc9a4', '#a8f0d8', '#2f967b'], ['#c77dff', '#f0ddff', '#8a63d2']][n];
    e(INK, 21, 15, 13.6, 13); e(a, 21, 15, 12.6, 12); e(b, 18, 11, 7, 5); r(c, 11, 18, 21, 2); r(c, 13, 22, 16, 2); r(b, 24, 6, 5, 1);
    if (n !== 1) for (let i = 0; i < 60; i++) { const q = (i / 60) * TAU; const [x, y] = [21 + cos(q) * 19, 15 + sin(q) * 4 - cos(q) * 3]; if (sin(q) > -0.25) r(i % 2 ? '#fff3b8' : b, round(x), round(y), 2, 1); }
  }));
  show('exhaust.hyperdrive', 6.6, {
    step(v, t, dt, pose, once) {
      if (t < 1.3) {
        const k = between(t, 0, 1.3);
        pose.dx = round(sin(t * 70) * k * 2) - k * 8;
        pose.sx = 1 - k * 0.18;
        if (random() < k) v.bit(v.mid - 26 - random() * 30, 6 + random() * 14, { vx: 220, vy: 0, life: 0.15, color: any(WARP), front: true });
      } else if (t < 5.1) {
        const k = between(t, 1.3, 1.6);
        pose.sx = 1 + 1.3 * sin(k * PI) + 0.16;
        const mid = v.W * 0.5;
        const go = ease(between(t, 1.3, 1.9)) * (1 - ease(between(t, 4.6, 5.1)));
        v.place(pose, v.mid + (mid - v.mid) * go + sin(t * 2.1) * 22 * go, (v.H * 0.36 + sin(t * 2.9) * 10) * go);
      } else {
        const k = between(t, 5.1, 5.6);
        pose.sx = 1 + 0.35 * sin(k * PI * 3) * (1 - k);
        pose.sy = 1 - 0.2 * sin(k * PI * 3) * (1 - k);
      }
      once(1.3, () => burst(v, v.mid, 14, 40, WARP, 700));
      once(5.1, () => burst(v, v.mid, 14, 60, WARP, 640));
    },
    under(v, t) {
      const on = hold(t, 1, 6.2, 0.9);
      sky(v, ['#0c0a24', '#0a0820', '#07061a'], 0.93 * on);
      // Stars that turn into lines and back.
      const speed = ease(between(t, 0.9, 1.8)) * (1 - ease(between(t, 4.6, 5.15)));
      const gone = t < 1.3 ? t * 8 : 10 + (t - 1.3) * (60 + 620 * min(1, speed + 0.05));
      const n = round(v.W / 4.4);
      for (let i = 0; i < n; i++) {
        const near = 0.35 + noise(i + 9) * 1;
        const long = 1 + speed * 74 * near;
        const span = v.W + 90;
        const x = span - ((noise(i) * span + gone * near) % span) - 80;
        const y = noise(i + 40) * v.H * 0.95;
        const c = WARP[floor(noise(i + 5) * (speed > 0.3 ? 5 : 1.9))];
        v.rect(c, x, y, long, near > 1.1 ? 2 : 1, on * (0.4 + near * 0.45));
        if (speed > 0.4) v.rect('#ffffff', x, y, 4, near > 1.1 ? 2 : 1, on);
      }
      [[1.9, 0.72, 2.2, 0], [2.8, 0.2, 1.6, 1], [3.6, 0.62, 2.6, 2]].forEach(([at, y, k, w]) => {
        const p = between(t, at, at + 0.95);
        if (p > 0 && p < 1) v.art(world2(w), v.W + 60 - p * (v.W + 150), y * v.H - 15 * k, v.H > 90 ? k : k * 0.75, on);
      });
    },
    over(v, t, car) {
      const go = t > 1.5 && t < 4.9 ? hold(t - 1.5, 0.3, 3.4, 0.3) : 0;
      if (go) { // the bow wave
        const cx = v.mid + car.pose.dx;
        const cy = v.tall / 2 + car.pose.dy;
        for (let i = -11; i <= 11; i++) {
          const a = (i / 11) * 1.25;
          const x = cx + 10 + cos(a) * 34;
          const y = cy + sin(a) * 19;
          const tail = 12 + abs(i) * 5 + noise(i + floor(t * 20)) * 14;
          v.rect('#59e3ff', x - tail, y, tail, 1, 0.4 * go);
          v.rect('#ffffff', x - 3, y, 4, 2, 0.95 * go);
        }
      }
      if (t > 5.35 && t < 6.5) v.word('STILL HERE', v.mid, v.H * 0.5, v.H > 90 ? 3 : 2, '#59e3ff', '#472a7d', t);
    },
  }, [[0, 1.3, 60, 420, 'sawtooth', 0.05], [0.1, 1.2, 90, 640, 'triangle', 0.06], [1.3, 0.5, 1400, 120, 'sawtooth', 0.06], ...run(14, (i) => [1.7 + i * 0.22, 0.24, 150 + (i % 3) * 20, 170 + (i % 3) * 20, 'sine', 0.06]), ...[1.9, 2.8, 3.6].map((a) => [a, 0.8, 500, 130, 'triangle', 0.05]), [4.6, 0.5, 900, 80, 'sawtooth', 0.06], [5.4, 0.12, 784, 784, 'triangle', 0.06], [5.56, 0.4, 523, 523, 'triangle', 0.06]]);

  const things = () => [Sprites.star, BITS.fish, BITS.sock, BITS.leaf, BITS.gemR, BITS.gemB, Sprites.toast, BITS.bone, Sprites.music, BITS.egg, Sprites.coin];
  // An oval hole in the air, seen a little from the side. `open` runs from 0 to 1.
  const rift = (v, sx, y, high, open, t, hue) => {
    if (open < 0.03) return;
    const [edge, glow, mid] = hue ? ['#8df0a8', '#e6ffee', '#1f6a4a'] : ['#ff8cf0', '#ffe0fb', '#6a2a8f'];
    const [rx, ry] = [high * 0.42 * open, high * open];
    for (let dy = -ry; dy <= ry; dy++) {
      const half = rx * sqrt(max(0, 1 - (dy / ry) ** 2));
      v.rect(mid, sx - half, y + dy, half * 2, 1, 0.95);
      v.rect('#160f33', sx - half * 0.72, y + dy, half * 1.44, 1);
    }
    for (let i = 0; i < 34; i++) { // the swirl
      const k = ((i / 34) + t * 0.5) % 1;
      const a = i * 0.9 - t * 5;
      v.rect(i % 3 ? edge : glow, sx + cos(a) * rx * (1 - k) * 0.95, y + sin(a) * ry * (1 - k) * 0.95, 1 + (k < 0.4), 1 + (k < 0.4), 0.95);
    }
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * TAU;
      const w = 1 + 0.05 * sin(a * 5 + t * 9);
      v.rect(edge, sx + cos(a) * rx * w - 1, y + sin(a) * ry * w - 1, 3, 3);
      if ((i + floor(t * 14)) % 5 === 0) v.rect(glow, sx + cos(a) * rx * w * 1.12, y + sin(a) * ry * w * 1.08, 2, 2);
    }
  };
  exhaust('rift', rows('..mm....', '.mwLmkkk', 'mLkkLkSk', 'mwkVkkSk', 'mLkkLkSk', '.mwLmkkk', '..mm....'), [1.4, 7], null, {}, (car, x, y, S) => car.world.emit({ x: x - 6 * S, y: max(4, y - 2 * S), vx: car.v * 0.25 - 40 - random() * 70, vy: 60 + random() * 90, fall: 300, life: 1.4, art: any(things()), front: random() < 0.5 }));
  aura('exhaust.rift', (v, t, car) => {
    const [x, y] = spot(car, car.body.pipe);
    rift(v, x - 11 * sign(car.v), max(11, y), 10 + sin(t * 3), 1, t, 1);
  });
  const HOLES = [0.12, 0.38, 0.64, 0.88];
  show('exhaust.rift', 7.4, {
    // Which hole it goes in and which it comes out of, a hop at a time.
    hops: [[0, 2], [3, 1], [0, 3], [2, 0], [1, 3]],
    y: (i, v) => (i % 2 ? v.H * 0.62 : v.H * 0.34),
    begin(car) {
      // The same car, from places where things went a little differently.
      const bodies = ['body.ufo', 'body.couch', 'body.sneaker', 'body.bathtub', 'body.box', 'body.van', 'body.banana', 'body.cart'];
      car.others = bodies.map((body, i) => new Car(car.world, { ...car.look, body, topper: null, exhaust: null, trail: null, horn: null, driver: Items.DRIVERS[(i * 5 + 2) % Items.DRIVERS.length].id }).picture());
    },
    step(v, t, dt, pose, once) {
      const start = 1.1;
      const each = 0.62;
      const n = floor((t - start) / each);
      if (t < start) {
        const k = ease(between(t, 0.55, start));
        v.place(pose, v.mid + (HOLES[0] * v.W - v.mid) * k, this.y(0, v) * k - v.tall / 2 * k + sin(k * PI) * 14);
        pose.scale = 1 - k * 0.94;
      } else if (n < this.hops.length) {
        const k = ((t - start) / each) % 1;
        const [, out] = this.hops[n];
        const next = this.hops[n + 1] ? this.hops[n + 1][0] : 1;
        const [a, b] = [HOLES[out] * v.W, HOLES[next] * v.W];
        v.place(pose, a + (b - a) * k, this.y(out, v) + (this.y(next, v) - this.y(out, v)) * k + sin(k * PI) * 16 - v.tall / 2);
        pose.scale = min(1, max(0.06, sin(k * PI) * 1.5));
        pose.turn = floor(k * 4) % 4;
        once(start + n * each + 0.01, () => burst(v, a, this.y(out, v), 14, ['#8df0a8', '#ff8cf0', '#ffffff'], 260));
      } else if (t < 6.1) {
        pose.hidden = true;
      } else {
        const k = between(t, 6.1, 6.8);
        v.place(pose, v.mid, (1 - k) ** 2 * this.y(1, v) * abs(cos(k * PI * 1.5)));
        pose.scale = min(1, 0.2 + k * 2);
      }
      if (t > 1 && t < 6 && random() < dt * 16) { const i = floor(random() * 4); v.bit(HOLES[i] * v.W, this.y(i, v), { vx: (random() - 0.5) * 320, vy: 60 + random() * 160, fall: 420, life: 1.5, art: any(things()), front: random() < 0.4 }); }
      once(6.1, () => burst(v, v.mid, this.y(1, v), 40, ['#8df0a8', '#ff8cf0', '#ffffff'], 420));
    },
    under(v, t, car) {
      const on = hold(t, 0.6, 7.2, 0.6);
      sky(v, ['#241a4a', '#1b1440', '#120d2e'], 0.72 * on);
      const open = ease(between(t, 0.3, 0.8)) * (1 - ease(between(t, 6.2, 6.7)));
      const high = min(24, v.H * 0.25);
      HOLES.forEach((x, i) => rift(v, x * v.W, this.y(i, v), high * (1 + 0.05 * sin(t * 4 + i)), open, t + i, i % 2));
      if (t > 6) rift(v, v.mid, this.y(1, v), high * 0.8, ease(between(t, 5.9, 6.1)) * (1 - ease(between(t, 6.5, 6.9))), t, 1);
      // Someone looking through from the other side.
      if (t > 2.2 && t < 5.9) {
        const k = hold(t - 2.2, 0.3, 3.7, 0.3);
        const x = HOLES[2] * v.W + sin(t * 1.4) * 2;
        const y = this.y(2, v);
        circle(v, '#ffffff', x, y, high * 0.34 * k);
        circle(v, '#6cc24a', x + sin(t * 2) * 2, y, high * 0.22 * k);
        circle(v, INK, x + sin(t * 2) * 2.6, y, high * 0.12 * k);
      }
      // And then everybody comes through at once.
      (car.others || []).forEach((img, i) => {
        const at = 4.1 + i * 0.17;
        const k = between(t, at, at + 1.7);
        if (k <= 0 || k >= 1) return;
        const from = HOLES[i % 4] * v.W;
        const way = i % 2 ? 1 : -1;
        const fall = max(0, this.y(i % 4, v) - 6 - k * k * 190);
        const x = from + way * k * v.W * 0.55;
        const s = min(1, k * 7);
        v.art(img, x, fall - 4 * s + abs(sin(k * 16)) * 6 * (1 - k), s, min(1, (1 - k) * 5));
      });
    },
  }, [[0.3, 0.6, 120, 700, 'sine', 0.08], ...run(5, (i) => [[1.1 + i * 0.62, 0.22, 300, 1300, 'triangle', 0.06], [1.35 + i * 0.62, 0.22, 1300, 260, 'triangle', 0.05]]).flat(), ...run(8, (i) => [4.1 + i * 0.17, 0.16, 392 + i * 90, 520 + i * 90, 'square', 0.03]), [5.9, 0.3, 900, 200, 'sine', 0.07], [6.7, 0.18, 220, 90, 'triangle', 0.1]]);

  // ==================== horns ====================
  const NEON = ['#ff4fd8', '#c77dff', '#59e3ff', '#8df0a8', '#ffd23f', '#ff8c2e'];
  const beat = (t) => 1 - (t * 2.2) % 1;
  horn('concert', 'ROCK ON!', [...run(3, (i) => [i * 0.18, 0.14, 165, 165, 's', 0.05]), ...run(3, (i) => [i * 0.18, 0.14, 247, 247, 's', 0.04]), [0.56, 0.9, 196, 194, 's', 0.055], [0.56, 0.9, 294, 291, 's', 0.045], [0.56, 0.9, 392, 440, 's', 0.03], ...[0, 0.18, 0.36, 0.56].map((t) => [t, 0.1, 150, 45, 'i', 0.16])],
    rows('.........kkk', '........kwyk', '.......kNkk.', '......kNk...', '.....kNk....', '.kkkkNk.....', 'krrkNkkkk...', 'krRrkrrrk...', '.krrwwrk....', '.krrwwrk....', 'krrrrrrrk...', 'krrkkkrrk...', '.kk...kk....'));
  // An equaliser that runs along behind the car.
  aura('horn.concert', (v, t, car) => {
    const left = car.x / car.world.S;
    const w = car.body.front.width;
    const n = 15;
    for (let i = 0; i < n; i++) {
      const h = (5 + car.speed * 14) * (0.35 + 0.65 * abs(sin(t * (4 + noise(i) * 5) + i * 1.7))) + 10;
      const x = left - 9 + (i * (w + 18)) / n;
      for (let y = 0; y < h; y += 3) v.rect(NEON[min(5, floor(y / 5))], x, car.y / car.world.S + y, 2, 2, 0.75);
    }
  });
  const speakers = (n) => remember(`stack${n}`, () => draw(24, 60, ({ r }) => r('K', 0, 0, 24, 60), ({ e, r }) => { for (let i = 0; i < 3; i++) { const y = 10 + i * 20; r('k', 1, y + 9, 22, 1); e('k', 12, y, 8.4, 8); e('S', 12, y, 7 + n * 0.8, 6.6 + n * 0.8); e('K', 12, y, 5.6 + n, 5.4 + n); e('s', 12, y, 2 + n * 0.6, 2 + n * 0.6); } }));
  show('horn.concert', 7.6, {
    step(v, t, dt, pose, once) {
      const on = hold(t, 0.8, 7.4, 0.6);
      pose.dy = 13 * on + abs(sin(t * 6.9)) * 5 * on;
      pose.dx = t > 1 && t < 6.8 ? sin(t * 3.45) * 12 : 0;
      if (t > 3.6 && t < 4.5) { const k = between(t, 3.6, 4.5); pose.dy += 34 * sin(k * PI) * min(1, v.H / 95); pose.turn = floor(k * 8) % 4; }
      if (t > 1.4 && t < 6.6 && random() < dt * 12) v.bit(v.mid + (random() - 0.5) * 70, 26, { vx: (random() - 0.5) * 120, vy: 80 + random() * 60, life: 1, art: Sprites.music, front: true });
      for (const at of [2, 3.6, 5.2]) once(at, () => { for (const x of [0.22, 0.4, 0.6, 0.78]) burst(v, x * v.W, 14, 9, FIRE, 340, { fall: -60 }); });
      once(5.9, () => { for (let i = 0; i < 90; i++) v.bit(random() * v.W, v.H, { vx: (random() - 0.5) * 80, vy: -60 - random() * 80, life: 1.7, size: 2, color: any(CONFETTI), front: true }); });
    },
    under(v, t) {
      const on = hold(t, 0.7, 7.5, 0.6);
      sky(v, ['#2a1140', '#1a0f33', '#0e0a20'], 0.88 * on);
      // Bars across the whole back wall.
      const hit = beat(t);
      for (let i = 0; i < v.W / 8; i++) {
        const h = (0.18 + 0.5 * abs(sin(t * (3 + noise(i) * 4) + i * 0.9)) * (0.5 + 0.5 * hit)) * v.H * 0.8 * on;
        for (let y = 11; y < h; y += 4) v.rect(NEON[min(5, floor((y / v.H) * 7))], i * 8 + 1, y, 6, 3, 0.55);
      }
      // Spotlights on the truss.
      for (let i = 0; i < 7; i++) {
        const x0 = ((i + 0.5) / 7) * v.W;
        const sweep = sin(t * 1.9 + i * 1.3) * 60;
        for (let k = 0; k < 1; k += 0.05) v.rect(NEON[(i + floor(t * 1.1)) % 6], x0 + sweep * k - 2 - k * 9, (v.H - 4) * (1 - k), 4 + k * 18, v.H * 0.05 + 1, 0.22 * on * (1 - k * 0.4));
        v.rect('#8b91a6', x0 - 4, v.H - 5, 8, 4, on);
      }
      v.rect(INK, 0, v.H - 3, v.W, 2, on);
      // The stage.
      v.rect(INK, 0, 0, v.W, 13 * on + 1);
      v.rect('#3a3548', 0, 0, v.W, 13 * on);
      for (let x = 0; x < v.W; x += 10) v.rect((x / 10 + floor(t * 6)) % 2 ? '#ff4fd8' : '#59e3ff', x + 2, 13 * on - 3, 6, 2);
      const stack = speakers(hit > 0.65 ? 1 : 0);
      const k = min(1, (v.H - 20) / 62);
      for (const x of [16, 44, v.W - 44, v.W - 16]) v.art(stack, x, 13 - 80 * (1 - on), (abs(x - v.W / 2) > v.W / 2 - 30 ? 1.15 : 0.9) * k);
      for (const at of [2, 3.6, 5.2]) { const p = between(t, at, at + 0.9); if (p > 0 && p < 1) for (const x of [0.22, 0.4, 0.6, 0.78]) flame(v, x * v.W, 13, 52 * sin(p * PI) * min(1, v.H / 95), 6, t, x * 9); }
    },
    over(v, t) {
      const on = hold(t, 1, 7.5, 0.6);
      // Lasers.
      if (t > 1.6 && t < 6.8) for (let i = 0; i < 6; i++) { const a = PI * (0.14 + 0.36 * abs(sin(t * 1.3 + i))); const side = i % 2 ? 1 : -1; const x0 = side > 0 ? 34 : v.W - 34; line(v, NEON[i], x0, 44 * min(1, v.H / 95), x0 + side * cos(a) * v.W * 0.7, 44 * min(1, v.H / 95) + sin(a) * v.H * 1.1, 1, 0.55); }
      // The front rows.
      for (let i = 0; i < v.W / 13; i++) {
        const x = i * 13 + noise(i) * 6;
        const y = -13 + 11 * on + abs(sin(t * 6.9 + (i % 3) * 0.5)) * 4 * on;
        v.rect('#17112b', x - 5, 0, 11, max(0, y + 8)); v.rect('#17112b', x - 5, y + 8, 4, 3); v.rect('#17112b', x + 2, y + 8, 4, 3);
        if (i % 3 === 0) { v.rect('#17112b', x + 7, y + 5, 2, 9); v.rect(NEON[i % 6], x + 6, y + 14, 4, 3); }
      }
      if (t > 5.9 && t < 7.2) v.word('ENCORE!', v.W / 2, v.H * 0.5, v.H > 90 ? 4 : 3, '#ffd23f', '#ff4fd8', t);
    },
  }, [...run(14, (i) => [0.9 + i * 0.4545, 0.12, 150, 42, 'sine', 0.16]), ...run(13, (i) => [1.13 + i * 0.4545, 0.06, 1900, 900, 'square', 0.015]),
    ...[0, 0, 3, 0, 5, 3, 0, -2, 0, 0, 3, 5, 7, 5, 3, 0, 0, 0, 3, 0, 5, 7, 10, 12].map((n, i) => [0.9 + i * 0.2273, 0.2, 110 * 2 ** (n / 12), 110 * 2 ** (n / 12), 'sawtooth', 0.05]),
    ...[12, 15, 17, 19, 22, 24, 22, 19].map((n, i) => [3.6 + i * 0.1136, 0.12, 220 * 2 ** (n / 12), 225 * 2 ** (n / 12), 'sawtooth', 0.04]), ...[1, 1.5, 2, 3].map((m) => [6.4, 1.1, 110 * m, 109 * m, 'sawtooth', 0.045])]);

  horn('storm', 'KRAKA-THOOM', [[0, 0.09, 2400, 300, 's', 0.06], [0.05, 1.5, 85, 32, 's', 0.09], [0.12, 1.3, 58, 38, 'i', 0.16], [0.5, 0.7, 70, 34, 's', 0.06]],
    rows('..kkkkkk....', '.kSSssSSkk..', 'kSSwwwsSSSk.', 'kSwwwwwsSSSk', 'kSSsssSSSSk.', '.kkkkkkkkk..', '...kyyk.....', '..kyyk......', '.kyyyyk.....', '...kyyk.....', '..kyyk......', '..kyk.......', '..kk........'));
  aura('horn.storm', null, (v, t, car) => {
    // Little arcs, a few at a time, more when it's going fast.
    const f = floor(t * 11);
    const left = car.x / car.world.S;
    const base = car.y / car.world.S;
    const w = car.body.front.width;
    for (let i = 0; i < 4; i++) {
      if (noise(f + i * 17) > 0.3 + car.speed * 0.5) continue;
      const x = left + noise(f * 1.3 + i) * w;
      const y = base + 4 + noise(f * 2.1 + i) * v.tall;
      const a = noise(f + i * 5) * TAU;
      bolt(v, x, y, x + cos(a) * 17, max(1, y + sin(a) * 15), f + i * 9, 0.9, 1);
    }
  });
  const STRIKES = run(9, (i) => 1.3 + i * 0.32);
  show('horn.storm', 7.2, {
    // The strikes come in from the far side, each one closer.
    x: (v, i) => { const from = v.mid > v.W / 2 ? 0.04 * v.W : 0.96 * v.W; return from + (v.mid - from) * (i / 9); },
    step(v, t, dt, pose, once) {
      STRIKES.forEach((at, i) => once(at, () => burst(v, this.x(v, i), 3, 10, ['#59e3ff', '#ffffff', '#ffd23f'], 260, { fall: 420 })));
      const lit = t > 4.35 && t < 5.9;
      if (t > 3 && t < 4.3) pose.dx = round(sin(t * 60));
      if (lit) {
        const k = hold(t - 4.35, 0.25, 1.55, 0.4);
        pose.dy = k * min(24, v.H * 0.28) + sin(t * 9) * 2;
        pose.scale = 1 + k * 0.35;
        if (t < 4.5) pose.flash = '#dcf4fc';
        if (random() < 0.7) burst(v, v.mid + (random() - 0.5) * 50, 12 + pose.dy + random() * 20, 1, ['#59e3ff', '#ffffff', '#c77dff'], 200);
      }
      once(4.32, () => burst(v, v.mid, 16, 60, ['#59e3ff', '#ffffff', '#c77dff', '#ffd23f'], 640));
      once(5.9, () => burst(v, v.mid, 6, 24, ['#c3c9d8', '#8b91a6'], 200));
    },
    under(v, t) {
      const on = hold(t, 0.8, 6.7, 0.9);
      sky(v, ['#3a4568', '#28304f', '#171c33'], 0.8 * on);
      // Rain.
      for (let i = 0; i < v.W / 4; i++) {
        const y = v.H - ((noise(i) * v.H + t * (230 + noise(i + 3) * 90)) % v.H);
        v.rect('#8fd0ec', noise(i + 20) * v.W * 1.1 - y * 0.18, y, 1, 5, 0.5 * on);
      }
      STRIKES.forEach((at, i) => {
        const k = between(t, at, at + 0.34);
        if (k <= 0 || k >= 1) return;
        const x = this.x(v, i);
        circle(v, '#59e3ff', x, 2, 17, 0.28 * (1 - k));
        const pts = bolt(v, x + (noise(i) - 0.5) * 60, v.H - 14, x, 0, i * 31, 1 - k * k, 4);
        const [bx, by] = pts[floor(pts.length / 2)];
        bolt(v, bx, by, bx + (i % 2 ? 26 : -26), by - 26, i * 7 + 1, (1 - k) * 0.8, 2);
      });
      // And then it finds the car, for quite a while.
      if (t > 4.32 && t < 5.7) {
        const f = floor(t * 14);
        for (let i = 0; i < 3; i++) bolt(v, v.mid + (i - 1) * 46, v.H - 12, v.mid, 20, f * 3 + i, 0.9, i === 1 ? 5 : 3);
        const reach = ease(between(t, 4.5, 5.1));
        for (const side of [-1, 1]) bolt(v, v.mid, 18, v.mid + side * reach * max(v.mid, v.W - v.mid), 6 + noise(f + side) * 30, f * 5 + side, 0.95, 3);
        ring(v, '#59e3ff', v.mid, 20, 34 + sin(t * 20) * 3, 26 + sin(t * 20) * 3, 2, 0.7);
      }
      // After the rain.
      const bow = hold(t - 5.7, 0.5, 1.45, 0.4);
      if (t > 5.7 && bow > 0) ['#e8484f', '#ff8c2e', '#ffd23f', '#4fc9a4', '#6a7fe8'].forEach((c, n) => { for (let i = 0; i <= 90 * ease(between(t, 5.7, 6.3)); i++) { const a = PI - (i / 90) * PI; v.rect(c, v.mid + cos(a) * (96 - n * 3), sin(a) * (v.H * 0.8 - n * 3), 4, 3, 0.75 * bow); } });
    },
    over(v, t) { // the cloud ceiling
      const on = ease(t / 0.9) * (1 - ease(between(t, 5.7, 6.7)));
      if (on < 0.02) return;
      const flash = STRIKES.some((at) => t > at && t < at + 0.09);
      for (let i = 0; i < v.W / 13 + 1; i++) {
        const r = 9 + noise(i) * 8;
        const y = v.H + 2 - on * (4 + noise(i + 6) * 7) + (1 - on) * 24;
        circle(v, '#171c33', i * 13, y - 2, r + 1, 0.96);
        circle(v, flash ? '#8b91a6' : '#4a5070', i * 13, y, r, 0.96);
        circle(v, flash ? '#c3c9d8' : '#6b728f', i * 13 - 2, y + 4, r * 0.6, 0.96);
      }
    },
  }, [[0, 1.2, 60, 42, 'sawtooth', 0.05], ...STRIKES.flatMap((at, i) => [[at, 0.07, 2600, 400, 'sawtooth', 0.02 + i * 0.004], [at + 0.04, 0.5, 90, 34, 'sawtooth', 0.03 + i * 0.006]]), [4.32, 0.1, 3000, 200, 'sawtooth', 0.07], [4.36, 1.4, 70, 28, 'sawtooth', 0.09], ...run(12, (i) => [4.5 + i * 0.1, 0.07, 900 + (i * 531) % 900, 300, 'square', 0.02]), ...[523, 659, 784, 1047].map((f, i) => [5.9 + i * 0.13, 0.5, f, f, 'triangle', 0.045])]);

  // ==================== trails ====================
  const JADE = ['#a8f0d8', '#4fc9a4', '#2f967b'];
  const skyHead = () => remember('serpenthead', () => rows(
    '..yy......yy......', '...yy....yy.......', '....yk..kyk.......', '.ooookkkmmmkkk....', 'ooookmmmmmmmmmkk..', '.oookmwwkmmmmmmmk.', 'ooookmwkkmmmmmkmk.', '.ookmmmmmmmmmmmmk.', 'oookMmmmkkkkkkkk..', '.oookMMmrrrrrwk...', '...ookMMkkkkkk....', '.....okkMMMMk.....', '.......okkkk......'));
  // A long body along a path. at(k) gives [x, y] for k from 0 at the head.
  const serpent = (v, at, n, r, k, alpha = 1) => {
    for (let pass = 0; pass < 2; pass++) {
      for (let i = n; i >= 1; i--) {
        const [x, y] = at(i);
        const size = max(1, r * (i < 5 ? 0.75 + i * 0.05 : 1) * (1 - (i / n) ** 2 * 0.85));
        if (!pass) {
          circle(v, INK, x, y, size + 1, alpha, r > 4 ? 1 : 1);
          if (i % 3 === 0) v.rect('#ff8c2e', x - size * 0.4, y + size, max(1, size * 0.9), max(1, size * 0.8), alpha); // mane
        } else {
          circle(v, i % 2 ? JADE[1] : '#43bd98', x, y, size, alpha);
          v.rect(JADE[0], x - size * 0.5, y + size * 0.35, max(1, size), max(1, size * 0.4), alpha);
          v.rect('#fff3b8', x - size * 0.5, y - size * 0.9, max(1, size), max(1, size * 0.45), alpha);
        }
      }
    }
    const [hx, hy] = at(0);
    const [bx] = at(3);
    if (hx < bx) { // facing the other way
      const img = remember('serpentheadL', () => { const src = skyHead(); const c = Sprites.canvas(src.width, src.height); const q = c.getContext('2d'); q.translate(src.width, 0); q.scale(-1, 1); q.drawImage(src, 0, 0); return c; });
      v.art(img, hx - 3 * k, hy - 6 * k, k, alpha);
    } else v.art(skyHead(), hx + 3 * k, hy - 6 * k, k, alpha);
  };
  trail('serpent', 12, ['m', 'y'], { at: [8, 14], up: [8, 16], life: 1, size: 1, icon: [remember('serpenticon', () => rows('....yy.y....', '...okkkkk...', '..okmmmmmkk.', '.ookmwkmmmmk', '..okmmmmkkk.', '.okMmkkrrk..', 'okMmk.kkk...', 'kMmk........', 'kMmkkkkk....', '.kMmmmmmkk..', '..kkkkkMmk..', '.......kk...'))] });
  Parts.trail['trail.serpent'].draw = (car) => {
    const v = Moves.big.view(car);
    const t = car.world.time;
    const way = sign(car.v);
    const { S } = car.world;
    const tail = way > 0 ? car.x / S : (car.x + car.w) / S;
    const quick = 3 + car.speed * 5;
    serpent(v, (i) => [tail - way * (13 + i * 2.5), max(4, car.y / S + 13 + sin(t * quick - i * 0.3) * (3.5 + min(5, i * 0.25)))], 32, 3.4, 1);
  };
  show('trail.serpent', 7.6, {
    // Where the car goes. The dragon goes there too, a moment later.
    path(v, t) {
      const go = ease(between(t, 0.7, 1.5)) * (1 - ease(between(t, 5.9, 6.9)));
      const s = (t - 0.7) * 1.15;
      return [v.mid + (v.W * (0.5 + 0.41 * sin(s * 1.5 + 0.2)) - v.mid) * go, (v.H * 0.46 + v.H * 0.27 * sin(s * 3 + 0.6)) * go + 10 * (1 - go)];
    },
    step(v, t, dt, pose, once) {
      const [x, y] = this.path(v, t);
      v.place(pose, x, max(0, y - v.tall / 2));
      if (random() < dt * 50) v.bit(x + (random() - 0.5) * 40, y + (random() - 0.5) * 24, { life: 0.8, vy: 20, art: any([Sprites.star, Sprites.glow]), front: random() < 0.5 });
      once(6.9, () => burst(v, v.mid, 10, 50, ['#4fc9a4', '#ffd23f', '#a8f0d8', '#ffffff'], 520));
    },
    under(v, t) {
      const on = hold(t, 0.8, 7.3, 0.8);
      sky(v, ['#ffd9b8', '#f7a8b8', '#9a6fc4', '#3f3f8f'], 0.72 * on);
      circle(v, '#ffe9b0', v.W * 0.7, v.H * 0.56, min(26, v.H * 0.27), 0.9 * on);
      // Banks of cloud.
      for (let i = 0; i < v.W / 26 + 2; i++) {
        const x = ((i * 26 + t * 14) % (v.W + 60)) - 30;
        circle(v, '#f0ddff', x, 2, 11 + noise(i) * 7, 0.85 * on); circle(v, '#ffffff', x - 3, 5, 6 + noise(i) * 4, 0.9 * on);
      }
      if (t < 1) return;
      // Back along the path in even steps, so the body never comes apart at speed.
      const r = min(7, v.H * 0.07);
      const from = (u) => { if (u > 1.4) return this.path(v, u); const [x, y] = this.path(v, 1.4); return [x + (u - 1.4) * v.W * 0.8, y + sin((u - 1.4) * 5) * 7]; };
      const pts = [from(t - 0.28)];
      let far = 0;
      for (let u = t - 0.28, last = pts[0]; pts.length < 90; u -= 0.006) {
        const p = from(u);
        far += hypot(p[0] - last[0], p[1] - last[1]);
        last = p;
        if (far < 3) continue;
        far = 0;
        pts.push(p);
      }
      const alpha = 1 - ease(between(t, 6.6, 7));
      if (alpha > 0) serpent(v, (i) => pts[i], 88, r, v.H > 90 ? 2 : 1.6, alpha);
    },
    over(v, t) { // the pearl it's after
      const [x, y] = this.path(v, t);
      const on = hold(t - 0.7, 0.5, 5.9, 0.4);
      if (t < 0.7 || on < 0.05) return;
      circle(v, '#ffd23f', x, y, 27, 0.16 * on);
      ring(v, '#ffd23f', x, y, 28, 28, 2, 0.9 * on);
      ring(v, '#fff3b8', x, y, 26, 26, 1, 0.7 * on);
      v.rect('#ffffff', x - 16, y + 13, 7, 2, on); v.rect('#ffffff', x - 19, y + 8, 2, 5, on);
    },
  }, [[0, 1.1, 90, 200, 'sawtooth', 0.05], ...[294, 330, 392, 440, 523, 440, 392, 523, 587, 659, 587, 523, 440, 392, 330, 392, 440, 294].map((f, i) => [1 + i * 0.29, 0.34, f, f, 'triangle', 0.055]), ...run(5, (i) => [1 + i * 1.16, 0.9, 73, 71, 'sine', 0.1]), [6.8, 0.9, 1175, 1170, 'sine', 0.05], [6.8, 0.9, 1760, 1755, 'sine', 0.035]]);

  const YEAR = [
    { name: 'SPRING', leaf: ['#f7b3cf', '#f48fb8', '#ffe0ec'], ground: '#8fd86a', sky: ['#e6ffee', '#bfe6f7', '#8fd0ec'], word: '#f48fb8', shade: '#a8326a' },
    { name: 'SUMMER', leaf: ['#6cc24a', '#3f9a3a', '#a6e07a'], ground: '#4f9a3a', sky: ['#fff3b8', '#8fd0ec', '#3f9fe6'], word: '#ffd23f', shade: '#3f7d2c' },
    { name: 'AUTUMN', leaf: ['#ff8c2e', '#e8484f', '#ffc23f'], ground: '#b9803f', sky: ['#ffd9b8', '#e8a06a', '#a8607a'], word: '#ff8c2e', shade: '#7a2f1a' },
    { name: 'WINTER', leaf: ['#ffffff', '#dcf4fc', '#c3dcf0'], ground: '#f6faff', sky: ['#dcf4fc', '#a9c4e6', '#5f7fb0'], word: '#ffffff', shade: '#3f7fd6' },
  ];
  const yearNow = (t) => floor(t / 5) % 4;
  const bloom = (n, i) => remember(`bloom${n}${i}`, () => [[rows('.p.', 'pyp', '.p.', '.g.', '.g.'), rows('w.w', '.y.', 'w.w', '.g.')], [rows('.y.', 'yny', '.y.', '.g.', 'gg.', '.g.'), rows('r.r', 'rrr', '.g.', '.gg')], [rows('.rr.', 'rwrr', '.ee.', '.ee.'), rows('.oo.', 'oOoo', 'oOoo')], [rows('.ww.', '.ww.', 'wwww', 'wwww'), rows('.C.', 'CwC', '.C.')]][n][i]);
  const fall4 = (n) => [Sprites.petal, BITS.bee, any(Sprites.leaves), BITS.dot][n];
  Parts.trail['trail.seasons'] = {
    gap: 7, road: true, icon: [bloom(0, 0), bloom(1, 0), bloom(2, 1), bloom(3, 0)],
    emit(car, x) {
      const { S, time } = car.world;
      const n = yearNow(time);
      if (random() < 0.5) car.world.emit({ x: x + (random() - 0.5) * 20 * S, y: car.y + (12 + random() * 22) * S, vx: (random() - 0.5) * 50, vy: n === 1 ? 14 : -18, life: 1.7, art: fall4(n), front: random() < 0.4 });
      return { x: x + (random() - 0.5) * 6 * S, y: 0, life: 2.6, art: bloom(n, random() < 0.65 ? 0 : 1) };
    },
  };
  // Grass, fallen leaves or snow around the car, whichever it is now.
  aura('trail.seasons', (v, t, car) => {
    if (car.y > 3) return;
    const n = yearNow(t);
    const left = car.x / car.world.S;
    const way = sign(car.v);
    for (let i = 0; i < 44; i++) {
      const x = way > 0 ? left + car.body.front.width - 6 - i * 3 : left + 6 + i * 3;
      const gx = floor(x / 3) * 3;
      v.rect(YEAR[n].ground, gx, 0, 3, 1 + noise(gx) * 2.4 * min(1, i / 8), 0.95 * (1 - (i / 44) ** 2));
    }
  });
  show('trail.seasons', 8, {
    // The year crosses the screen from left to right. Which season it is at x:
    at: (v, x, t) => clamp(floor((t - 0.9 - (x / v.W) * 0.7) / 1.45), 0, 4) % 4,
    step(v, t, dt, pose) {
      pose.dy = abs(sin(t * 5)) * 2;
      if (t > 0.8 && t < 7) for (let i = 0; i < 2; i++) { const x = random() * v.W; const s = this.at(v, x, t); if (s !== 1 || random() < 0.3) v.bit(x, v.H * (0.45 + random() * 0.55), { vx: (random() - 0.5) * 70 - 20, vy: s === 1 ? 18 : -46 - random() * 40, life: 1.6, art: fall4(s), front: random() < 0.4 }); }
    },
    under(v, t) {
      const on = hold(t, 0.8, 7.9, 0.7);
      const n = this.at(v, v.W / 2, t);
      const into = ((t - 0.9 - 0.35) / 1.45) % 1;
      if (t > 1.3 && into < 0.25 && t < 7) sky(v, YEAR[(n + 3) % 4].sky, 0.72 * on * (1 - into * 4));
      sky(v, YEAR[n].sky, 0.72 * on * (t > 1.3 && into < 0.25 && t < 7 ? into * 4 : 1));
      if (n === 1) { const x = v.W * 0.84; const y = v.H * 0.74; circle(v, '#ffd23f', x, y, 10, on); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU + t; line(v, '#ffd23f', x + cos(a) * 13, y + sin(a) * 13, x + cos(a) * 18, y + sin(a) * 18, 2, on); } }
      const step = 38;
      for (let i = 0; i < v.W / step + 1; i++) {
        const x = i * step + noise(i) * 16;
        const grow = ease(between(t, 0.2 + noise(i + 2) * 0.6, 1.2 + noise(i + 2) * 0.6)) * (1 - ease(between(t, 7.1, 7.8)));
        if (grow < 0.05) continue;
        const h = (26 + noise(i + 5) * 22) * grow * min(1, v.H / 95);
        const s = this.at(v, x, t);
        const [a, b, c] = YEAR[s].leaf;
        const w = 3 + noise(i + 1) * 2;
        v.rect(INK, x - w / 2 - 1, 0, w + 2, h); v.rect('#744526', x - w / 2, 0, w, h); v.rect('#9a6238', x - w / 2, 0, 1, h);
        const r = (11 + noise(i + 9) * 5) * grow * min(1, v.H / 90);
        if (s === 3) { // bare, with snow on every branch
          for (const [dx, dy] of [[-1, 0.9], [1, 0.8], [-0.6, 1.3], [0.7, 1.35], [0, 1.6]]) { line(v, INK, x, h - 3, x + dx * r, h + dy * r * 0.7, 3); line(v, '#744526', x, h - 3, x + dx * r, h + dy * r * 0.7, 1); v.rect('#ffffff', x + dx * r - 3, h + dy * r * 0.7 + 1, 7, 2); }
        } else {
          const puffs = [[0, 0.6, 1], [-0.85, 0.15, 0.75], [0.85, 0.2, 0.75], [-0.35, 1.1, 0.65], [0.45, 1.05, 0.65]];
          for (const [dx, dy, q] of puffs) circle(v, INK, x + dx * r, h + dy * r, r * q + 1);
          for (const [dx, dy, q] of puffs) circle(v, b, x + dx * r, h + dy * r, r * q);
          for (const [dx, dy, q] of puffs) circle(v, a, x + dx * r - 1, h + dy * r + 1, r * q * 0.8);
          for (let k = 0; k < 7; k++) v.rect(c, x + (noise(i * 9 + k) - 0.5) * r * 2.2, h + noise(i * 5 + k) * r * 1.4, 2, 2);
        }
      }
      for (let x = 0; x < v.W; x += 4) { const s = this.at(v, x, t); v.rect(YEAR[s].ground, x, 0, 4, (2 + noise(x) * 3 + (s === 3 ? 2 : 0)) * on); if (s < 2 && noise(x + 7) > 0.72) v.art(bloom(s, noise(x) > 0.5 ? 1 : 0), x, 2 * on); }
    },
    over(v, t) {
      if (t < 1 || t > 7) return;
      const n = this.at(v, v.W / 2, t);
      v.word(YEAR[n].name, v.W / 2, v.H * 0.78, v.H > 90 ? 3 : 2, YEAR[n].word, YEAR[n].shade, t);
    },
  }, [...[659, 784, 988, 784, 1047, 988].map((f, i) => [0.8 + i * 0.22, 0.26, f, f, 'triangle', 0.05]), ...[784, 988, 1175, 1319, 1175, 988].map((f, i) => [2.3 + i * 0.22, 0.26, f, f, 'triangle', 0.05]), ...[440, 523, 659, 523, 440, 392].map((f, i) => [3.8 + i * 0.22, 0.3, f, f, 'triangle', 0.05]), ...[1319, 1047, 1319, 1568, 1319, 1047].map((f, i) => [5.2 + i * 0.22, 0.4, f, f, 'sine', 0.05]), ...[523, 659, 784, 1047].map((f, i) => [6.7 + i * 0.12, 0.7, f, f, 'triangle', 0.05])]);
})();
