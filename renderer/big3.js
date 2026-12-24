// The second wave of epics: seventeen parts, each with a move that happens around the car.
(() => {
  const { rows, draw, remember, wheel, topper, exhaust, trail, horn, tint, BITS, INK } = More;
  const { ease, between, hold, noise, froglet, FIRE } = Moves.big;
  const { circle, ring, line, burst, flame, show, aura, spot, run, sign, TAU } = Big;
  const { sin, cos, abs, hypot, round, floor, random, max, min, PI } = Math;
  const lit = ['#e8484f', '#ffd23f', '#4fc9a4', '#59e3ff', '#f48fb8'];
  const wave = (k) => sin(clamp(k, 0, 1) * PI);
  const low = (v) => min(1, v.H / 95); // shrinks things on a big car size, where there's less headroom

  // ==================== wheels ====================
  wheel('ferris', 13, (u, v, d, a) => { const cab = [0, 1, 2, 3, 4, 5].findIndex((i) => hypot(u - cos((i / 6) * TAU) * 5, v - sin((i / 6) * TAU) * 5) < 1.25); return cab >= 0 ? ['r', 'y', 'm', 'i', 'p', 'o'][cab] : d > 5.4 ? null : abs(d - 4.4) < 0.6 ? 'w' : d < 1 ? 'y' : abs(sin(a * 3)) < 0.2 ? 's' : null; }, { r: 5 },
    { gap: 70, bit: () => ({ y: 8, vy: 34, life: 0.9, art: Sprites.star }) });
  show('wheels.ferris', 4.2, {
    step(v, t, dt, pose) { pose.dy = 3 * hold(t, 0.4, 4.1, 0.4) + sin(t * 5); },
    under(v, t) {
      const up = ease(t / 0.7) * (1 - ease(between(t, 3.6, 4.2)));
      const r = min(38, v.H * 0.4) * up;
      const cy = r + 9;
      if (r < 3) return;
      for (const s of [-1, 1]) { line(v, INK, v.mid, cy, v.mid + s * r * 0.75, 0, 4); line(v, '#8b91a6', v.mid, cy, v.mid + s * r * 0.75, 0, 2); }
      ring(v, INK, v.mid, cy, r, r, 4); ring(v, '#ffffff', v.mid, cy, r, r, 2);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU + t * 1.1;
        const [x, y] = [v.mid + cos(a) * r, cy + sin(a) * r];
        line(v, '#c3c9d8', v.mid, cy, x, y, 1);
        for (let k = 0.3; k < 1; k += 0.23) v.rect(lit[(i + floor(t * 8 + k * 9)) % 5], v.mid + cos(a) * r * k - 1, cy + sin(a) * r * k - 1, 2, 2);
      }
      for (let i = 0; i < 10; i += 2) {
        const a = (i / 10) * TAU + t * 1.1;
        const [x, y] = [v.mid + cos(a) * r, cy + sin(a) * r];
        froglet(v, x, y - 7, i);
        v.rect(INK, x - 7, y - 12, 14, 7); v.rect(lit[i / 2], x - 6, y - 11, 12, 5); v.rect('#ffffff', x - 6, y - 8, 12, 1);
      }
      circle(v, INK, v.mid, cy, 5); circle(v, '#ffd23f', v.mid, cy, 4);
    },
  }, [...[523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1047].map((f, i) => [i * 0.3, 0.28, f, f, 'triangle', 0.05]), ...run(12, (i) => [i * 0.3, 0.12, i % 3 ? 262 : 131, i % 3 ? 262 : 131, 'square', 0.02])]);

  wheel('laser', 11, (u, v, d, a) => (d > 4.8 ? 'k' : d > 4 ? '#ff2f5f' : d > 3.2 ? 'k' : abs(sin(a * 1.5)) < 0.28 ? '#ff6b8a' : d < 1 ? 'w' : 'k'), {}, { gap: 12, bit: () => ({ y: 0, vy: 0, life: 0.6, size: 1, color: any(['#ff2f5f', '#ff9ab0']) }) });
  aura('wheels.laser', (v, t, car) => {
    if (car.y > 3) return;
    const left = car.x / car.world.S;
    const long = 10 + car.speed * 26;
    v.rect('#ff2f5f', left - long, 1, car.body.front.width + long * 2, 1, 0.75);
    v.rect('#ff9ab0', left - 3, 0, car.body.front.width + 6, 1, 0.8);
  });
  const BEAMS = ['#ff2f5f', '#59e3ff', '#8df0a8', '#ffd23f', '#c77dff'];
  show('wheels.laser', 3.8, {
    step(v, t, dt, pose) { pose.dy = 7 * hold(t, 0.4, 3.7, 0.5) + abs(sin(t * 8)) * 3; if (t > 1.6 && t < 2.3) pose.turn = floor(between(t, 1.6, 2.3) * 4) % 4; },
    under(v, t, car) {
      const on = hold(t, 0.3, 3.7, 0.4);
      for (let i = 0; i < 9; i++) v.rect('#ff2f5f', v.mid - 74 * on, i * i * 0.5, 148 * on, 1, 0.5 * on * (1 - i / 10));
      for (let i = -6; i <= 6; i++) line(v, '#ff2f5f', v.mid + i * 5, 32, v.mid + i * 12.4 * on, 0, 1, 0.35 * on);
      car.body.axles.forEach((ax, w) => {
        const x = car.x / car.world.S + ax;
        for (let i = 0; i < 5; i++) {
          const a = PI / 2 + sin(t * 2.6 + i * 0.8 + w * 2) * 1.05;
          const far = v.H * 1.2 * on;
          line(v, BEAMS[(i + w * 2) % 5], x, 6, x + cos(a) * far, 6 + sin(a) * far, 3, 0.28);
          line(v, '#ffffff', x, 6, x + cos(a) * far, 6 + sin(a) * far, 1, 0.75);
        }
      });
    },
  }, [...run(18, (i) => [i * 0.2, 0.14, 1600 - (i % 4) * 260, 300, 'square', 0.022]), ...run(9, (i) => [i * 0.4, 0.14, 130, 46, 'sine', 0.13])]);

  const cog = (v, x, y, r, a, color, dark) => {
    const n = max(8, round(r * 0.8));
    for (const [c, grow] of [[INK, 1.2], [color, 0]]) {
      for (let i = 0; i < n; i++) { const q = a + (i / n) * TAU; const s = r * 0.2 + grow; circle(v, c, x + cos(q) * r, y + sin(q) * r, s); }
      circle(v, c, x, y, r + grow);
    }
    circle(v, dark, x, y, r * 0.72); circle(v, color, x, y, r * 0.55);
    for (let i = 0; i < 4; i++) { const q = a + (i / 4) * TAU; circle(v, dark, x + cos(q) * r * 0.36, y + sin(q) * r * 0.36, max(1, r * 0.13)); }
    circle(v, INK, x, y, max(1, r * 0.12));
  };
  wheel('clockwork', 13, (u, v, d, a) => (d > (sin(a * 9) > 0 ? 6.3 : 5) ? null : d > 4.2 ? 'y' : d > 3.4 ? 'Y' : d < 1 ? 'k' : abs(u) < 0.7 && v < 0 ? 'k' : abs(v) < 0.7 && u > 0 && d < 2.6 ? 'r' : abs(sin(a * 2)) < 0.25 && d > 2.6 ? 'k' : 'e'), { r: 5, whole: true },
    { gap: 120, bit: () => ({ y: 4, vy: 70, vx: -30, fall: 300, life: 1, art: remember('tinycog', () => rows('.y.y.', 'yYYYy', '.YkY.', 'yYYYy', '.y.y.')) }) });
  show('wheels.clockwork', 4, {
    step(v, t, dt, pose, once) {
      const beat = floor(t * 4);
      const on = hold(t, 0.4, 3.9, 0.4);
      pose.dy = 6 * on + (t * 4 % 1 < 0.25 ? 2 : 0) * on;
      pose.dx = (beat % 2 ? 2 : -2) * on;
      for (const at of [2, 2.6, 3.2]) once(at, () => burst(v, v.mid, 44 * low(v), 7, ['#ffd23f', '#fff3b8'], 170));
    },
    under(v, t) {
      const on = ease(t / 0.6) * (1 - ease(between(t, 3.5, 4)));
      const k = low(v) * on;
      if (k < 0.05) return;
      const tick = (floor(t * 4) + ease(min(1, (t * 4 % 1) * 3))) * 0.24;
      cog(v, v.mid - 44, 17 * k, 15 * k, tick, '#d1921a', '#8a5f12'); cog(v, v.mid + 45, 21 * k, 19 * k, -tick * 0.8 + 0.2, '#c98a5a', '#8a5432'); cog(v, v.mid + 23, 56 * k, 11 * k, tick * 1.3, '#c3c9d8', '#8b91a6');
      const [cx, cy, r] = [v.mid - 8, 48 * k, 23 * k];
      circle(v, INK, cx, cy, r + 2); circle(v, '#ffd23f', cx, cy, r + 1); circle(v, '#fff6e6', cx, cy, r - 2);
      for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; v.rect(INK, cx + cos(a) * r * 0.76 - 1, cy + sin(a) * r * 0.76 - 1, i % 3 ? 1 : 2, i % 3 ? 1 : 2); }
      const spin = t < 2 ? -t * 9 : -18.06;
      line(v, INK, cx, cy, cx + cos(spin + PI / 2) * r * 0.62, cy + sin(spin + PI / 2) * r * 0.62, 2); line(v, '#e8484f', cx, cy, cx + cos(spin / 12 + PI / 2) * r * 0.42, cy + sin(spin / 12 + PI / 2) * r * 0.42, 2);
      // Three o'clock, by the sound of it.
      const out = max(0, ...[2, 2.6, 3.2].map((at) => wave(between(t, at, at + 0.45))));
      if (out > 0.02) { const x = cx - r - 4 - out * 9; line(v, '#8b91a6', cx - r, cy + 8, x, cy + 8, 2); froglet(v, x, cy + 5, 1); if (out > 0.5) v.word('CUCKOO!', x - 14, cy + 20, 1, '#ffd23f', '#8a5f12', t); }
    },
  }, [...run(15, (i) => [i * 0.25, 0.03, i % 2 ? 1900 : 1400, i % 2 ? 1900 : 1400, 'square', 0.03]), ...[2, 2.6, 3.2].flatMap((t) => [[t, 0.16, 988, 980, 'triangle', 0.08], [t + 0.2, 0.22, 784, 776, 'triangle', 0.08]])]);

  // ==================== toppers ====================
  topper('claw', (m) => { const shut = m.time % 3 < 0.5; return remember(`claw${shut}`, () => (shut ? rows('....kkk....', '....kSk....', '....kSk....', '..kkkkkkk..', '.kyyyyyyyk.', '.kkkkkkkkk.', '..kssSssk..', '..ksk.ksk..', '..kskkksk..', '...kskSk...', '....kkk....') : rows('....kkk....', '....kSk....', '....kSk....', '..kkkkkkk..', '.kyyyyyyyk.', '.kkkkkkkkk.', '.kssk.kssk.', 'kssk...kssk', 'ksk.....ksk', 'kssk...kssk', '.kk.....kk.'))); }, { floaty: -60 });
  const bigClaw = (v, x, y, open) => {
    v.rect(INK, x - 2, y + 24, 4, v.H); v.rect('#8b91a6', x - 1, y + 24, 2, v.H);
    v.rect(INK, x - 11, y + 16, 22, 10); v.rect('#e8484f', x - 10, y + 17, 20, 8); v.rect('#ff9a8f', x - 10, y + 23, 20, 1); v.rect('#ffd23f', x - 3, y + 19, 6, 4);
    for (const s of [-1, 1]) {
      const wide = 10 + open * 13;
      for (const [c, w] of [[INK, 6], ['#c3c9d8', 4]]) { line(v, c, x + s * 7, y + 16, x + s * wide, y + 7, w); line(v, c, x + s * wide, y + 7, x + s * (wide - 1), y - 5, w); line(v, c, x + s * (wide - 1), y - 5, x + s * (wide - 9), y - 10, w); }
    }
  };
  show('topper.claw', 4.6, {
    rise: (v, t) => ease(between(t, 1.3, 2.3)) * (v.H * 0.38),
    step(v, t, dt, pose, once) {
      if (t > 1.3 && t < 3.3) { pose.dy = this.rise(v, t); pose.dx = sin((t - 1.3) * 4) * 9 * between(t, 1.3, 2.3); }
      if (t >= 3.3) { const k = between(t, 3.3, 3.65); pose.dy = this.rise(v, 3.3) * (1 - k * k); pose.dx = sin(8) * 9 * (1 - between(t, 3.3, 4.2)); if (t > 3.65) pose.sy = 1 - 0.3 * wave(between(t, 3.65, 3.9)); }
      once(3.65, () => burst(v, v.mid, 2, 24, ['#c3c9d8', '#ffffff', '#8b91a6'], 260));
      if (t < 1.2) pose.dx = sin(t * 30) * 0.6;
    },
    over(v, t, car) {
      const down = ease(between(t, 0.1, 1.05));
      const away = ease(between(t, 3.6, 4.4));
      const y = v.tall + 2 + (1 - down) * v.H + (t > 1.3 && t < 3.6 ? this.rise(v, min(t, 3.3)) : t >= 3.6 ? this.rise(v, 3.3) + away * v.H : 0);
      bigClaw(v, v.mid + (t > 1.3 && t < 3.3 ? car.pose.dx : t >= 3.3 ? sin(8) * 9 : 0), y - 7, t > 1.1 && t < 3.3 ? 0.55 : 1);
      if (t > 3.5) v.word('SO CLOSE!', v.mid, v.H * 0.62, 2, '#ffd23f', '#b32c42', t);
    },
  }, [...run(10, (i) => [i * 0.1, 0.07, 330 + (i % 2) * 60, 330 + (i % 2) * 60, 'square', 0.025]), [1.05, 0.12, 200, 120, 'sawtooth', 0.05], ...run(12, (i) => [1.3 + i * 0.09, 0.07, 300 + i * 40, 320 + i * 40, 'square', 0.025]), [3.3, 0.35, 900, 160, 'triangle', 0.07], [3.65, 0.25, 110, 40, 'sawtooth', 0.08], ...[392, 370, 349, 262].map((f, i) => [3.8 + i * 0.16, i > 2 ? 0.5 : 0.14, f, f, 'sawtooth', 0.035])]);

  const funnel = (v, x, y, high, wide, t, alpha = 1) => {
    for (let i = 0; i < high; i += 2) {
      const k = i / high;
      const w = wide * (0.14 + k ** 1.5 * 0.86) * (0.92 + 0.12 * sin(t * 13 + i * 0.7));
      const at = x + sin(t * 3 + k * 4) * wide * 0.17 * (0.3 + k);
      v.rect('#8b91a6', at - w - 1, y + i, w * 2 + 2, 2, alpha); v.rect('#c3c9d8', at - w, y + i, w * 2, 2, alpha);
      const s = ((t * 2.4 + i * 0.09) % 1) * 2 - 1;
      v.rect('#ffffff', at + s * w - w * 0.3, y + i, w * 0.5, 2, alpha); v.rect('#a4aac0', at - s * w * 0.8, y + i, w * 0.3, 2, alpha);
    }
  };
  topper('twister', [8, 12, (f) => draw(17, 17, null, ({ r }) => { for (let y = 0; y < 16; y++) { const k = 1 - y / 16; const w = 1.4 + k ** 1.4 * 6; const at = 8 + sin((f / 8) * TAU + k * 4) * 1.3; r(INK, round(at - w) - 1, y, round(w * 2) + 3); r('s', round(at - w), y, round(w * 2) + 1); r(y % 2 ? 'w' : 'S', round(at - w + (((f / 8 + y * 0.17) % 1) * w * 1.6)), y, max(1, round(w * 0.6))); } r(INK, 5, 5, 1, 2); r(INK, 10, 5, 1, 2); r('p', 4, 7, 1); r('p', 11, 7, 1); })],
    { tick: (car, dt, x, y) => random() < dt * (3 + car.speed * 12) && car.world.emit({ x: x + (random() - 0.5) * 20 * car.world.S, y: y + random() * 14 * car.world.S, vx: car.v * 0.6 + (random() - 0.5) * 140, vy: 40, life: 0.7, art: any(Sprites.leaves), front: random() < 0.5 }) });
  const orbiters = () => [[Sprites.cow, 0, 0.55, 1], [BITS.sock, 1.4, 0.8, 1], [Sprites.toast, 2.6, 0.35, 1], [BITS.fish, 3.6, 0.7, 1], [Sprites.leaves[0], 4.4, 0.9, 1], [BITS.letter, 5.3, 0.25, 1]];
  const orbit = (front) => (v, t) => {
    const on = hold(t, 0.6, 4.1, 0.5);
    for (const [img, at, up, k] of orbiters()) {
      const a = at + t * (4.6 - up * 1.5);
      if (sin(a) < 0 !== front || on < 0.1) continue;
      v.art(img, v.mid + cos(a) * (14 + up * 34) * on, 4 + up * v.H * 0.68 * on + sin(a) * 3, k * (front ? 1.35 : 1), on);
    }
  };
  show('topper.twister', 4.3, {
    step(v, t, dt, pose) {
      const on = hold(t - 0.3, 0.7, 3.8, 0.7);
      const a = t * 5.4;
      pose.dx = cos(a) * 26 * on; pose.dy = (v.H * 0.33 + sin(t * 2.6) * 9) * on; pose.scale = 1 - 0.18 * sin(a) * on;
      pose.sx = t > 0.4 && t < 3.8 ? (cos(a) < 0 ? -1 : 1) : 1;
      if (random() < dt * 40) v.bit(v.mid + (random() - 0.5) * 50, 2, { vx: (random() - 0.5) * 260, vy: 50 + random() * 90, life: 0.7, size: 2, color: any(['#b9803f', '#d9a566', '#8b91a6']) });
    },
    under(v, t) { funnel(v, v.mid, 0, v.H * 0.92 * ease(t / 0.6) * (1 - ease(between(t, 3.7, 4.2))), 38 * hold(t, 0.6, 4.2, 0.5), t, 0.9); orbit(false)(v, t); },
    over: orbit(true),
  }, [...run(20, (i) => [i * 0.2, 0.24, 140 + 60 * sin(i), 170 + 60 * sin(i + 1), 'sawtooth', 0.03]), ...run(10, (i) => [i * 0.4, 0.4, 500 + 200 * sin(i * 1.7), 520 + 200 * sin(i * 1.7 + 1), 'sine', 0.04]), [1.6, 0.4, 170, 130, 'sawtooth', 0.05]]);

  topper('brain', [6, 6, (f) => { const p = [0, 0, 1, 1, 1, 0][f]; return draw(21, 17, ({ e }) => { e('p', 10, 9, 8 + p, 5.6 + p * 0.5); e('p', 6, 7, 4 + p, 3.6); e('p', 14, 7, 4 + p, 3.6); }, ({ r, d }) => { r('P', 10, 3, 1, 10); for (const [x, y, w] of [[4, 6, 4], [3, 9, 3], [6, 11, 3], [12, 6, 4], [15, 9, 3], [12, 11, 3], [7, 8, 2], [13, 8, 1]]) r('P', x, y, w); d('#ffd0e0', [[5, 4], [14, 4], [4, 8]], 2); if (f > 1) { const a = (f - 2) * 3; r('y', a, 1); r('y', 20 - a, 2); r('i', 18 - a, 0); } }); }],
    { tick: (car, dt, x, y) => random() < dt * (2 + car.speed * 6) && car.world.emit({ x: x + (random() - 0.5) * 22 * car.world.S, y: y + 12 * car.world.S, vx: car.v * 0.8, vy: 40, life: 0.8, size: 1, color: any(['#f48fb8', '#ffd23f', '#59e3ff']), front: true }) });
  const THOUGHTS = ['2+2=FISH', 'E=MC2', 'WHY LEGS?', '7+1=8!', 'FLIES (3)', 'X=LUNCH', 'AM I CAR?', 'SO WET'];
  show('topper.brain', 4.4, {
    step(v, t, dt, pose) { const on = hold(t, 0.8, 4.3, 0.7); pose.dy = 15 * low(v) * on + sin(t * 3) * 2 * on; pose.dx = sin(t * 1.7) * 3 * on; },
    under(v, t) {
      const on = hold(t, 0.5, 4.3, 0.5);
      const cy = v.tall + 18 * low(v);
      for (let i = 0; i < 4; i++) { const k = (t * 0.7 + i / 4) % 1; ring(v, i % 2 ? '#f48fb8' : '#c77dff', v.mid, cy, 14 + k * 76, 8 + k * 38, 2, (1 - k) * 0.8 * on); }
      // Anything not nailed down comes along.
      [[Sprites.toast, -40, 10], [Sprites.cow, 45, 6], [BITS.sock, -58, 24], [Sprites.coin, 62, 26], [BITS.fish, 28, 0]].forEach(([img, x, y], i) => v.art(img, v.mid + x, (y + 12 + sin(t * 2.4 + i) * 4) * on, 1.4, on));
    },
    over(v, t) {
      THOUGHTS.forEach((s, i) => {
        const k = between(t, 0.4 + i * 0.38, 1.7 + i * 0.38);
        if (k <= 0 || k >= 1 || t > 4.2) return;
        v.art(Sprites.label(s, i % 2 ? '#ffd9e8' : '#ffffff'), v.mid + (i % 2 ? 1 : -1) * (24 + noise(i) * 34), v.tall + 16 + k * 26 * low(v), 1, min(1, (1 - k) * 4, k * 8));
      });
    },
  }, [...run(14, (i) => [i * 0.28, 0.3, 300 + (i * 173) % 500, 380 + (i * 211) % 500, 'sine', 0.05]), [0, 3.8, 110, 116, 'sine', 0.07]]);

  // ==================== exhausts ====================
  exhaust('afterburner', rows('.kkkkkkkk', 'kSSSSSSSk', 'oKkkkkssk', 'yoKKKKssk', 'oKkkkkssk', 'kSSSSSSSk', '.kkkkkkkk'), [3, 16], ['o', 'y', '#8ab4f0'], { push: [150, 160], up: [-6, 12], life: 0.3 });
  aura('exhaust.afterburner', (v, t, car) => {
    const [x, y] = spot(car, car.body.pipe);
    const way = sign(car.v);
    const long = 9 + car.speed * 34 + sin(t * 40) * 1.5;
    for (let i = 0; i < long; i++) {
      const k = i / long;
      const w = 5 * (1 - k ** 1.6) * (0.85 + 0.15 * sin(t * 50 + i));
      const at = x - way * (8 + i);
      v.rect('#ff8c2e', at, y - w / 2 - 1, 1, w + 2, 0.7); v.rect(k < 0.5 ? '#8ab4f0' : '#ffd23f', at, y - w / 2, 1, w, 0.9);
      if (i % 7 < 3 && k < 0.8) v.rect('#ffffff', at, y - w * 0.3, 1, max(1, w * 0.6)); // shock diamonds
    }
  });
  show('exhaust.afterburner', 4, {
    // Off one side, back past at a silly speed, then home from the other.
    step(v, t, dt, pose, once) {
      const out = v.W - v.mid + 60;
      if (t < 0.7) { pose.dx = -7 * ease(t / 0.6) + round(sin(t * 70)); pose.sx = 1 - 0.12 * ease(t / 0.6); } else if (t < 1.2) { const k = between(t, 0.7, 1.2) ** 2; pose.dx = k * out; pose.dy = 6 * k; pose.sx = 1.35; } else if (t < 1.6) pose.hidden = true;
      else if (t < 2.2) { const k = between(t, 1.6, 2.2); pose.dx = -v.mid - 60 + k * (v.W + 120); pose.dy = v.H * 0.42; pose.sx = 1.5; pose.turn = floor(k * 4) % 4; } else if (t < 2.6) pose.hidden = true;
      else { const k = 1 - (1 - between(t, 2.6, 3.7)) ** 3; pose.dx = (-v.mid - 60) * (1 - k); pose.sx = 1 + 0.2 * (1 - k); }
      if (!pose.hidden && t > 0.7) for (let i = 0; i < 3; i++) v.bit(v.mid + pose.dx - 24 - i * 4, 7 + pose.dy + random() * 4, { vx: -300, life: 0.4, size: 3, grow: -2, color: any([...FIRE, '#8ab4f0']) });
      once(0.72, () => burst(v, v.mid - 20, 6, 30, FIRE, 420)); once(1.95, () => burst(v, v.mid, v.H * 0.42, 26, ['#ffffff', '#dcf4fc'], 520));
    },
    under(v, t) {
      for (const [at, y] of [[0.8, 14], [1.95, v.H * 0.42 + 10]]) { const k = between(t, at, at + 0.7); if (k > 0 && k < 1) { ring(v, '#ffffff', v.mid + (at < 1 ? 30 : 0), y, 8 + k * 42, 6 + k * 34, 3, 1 - k); ring(v, '#8ab4f0', v.mid + (at < 1 ? 30 : 0), y, 4 + k * 32, 3 + k * 26, 2, (1 - k) * 0.8); } }
      const k = between(t, 1.6, 2.5); if (k > 0 && k < 1) v.rect('#ffffff', 0, v.H * 0.42 + 10, v.W * min(1, k * 2), 2, 0.7 * (1 - k));
    },
    over(v, t) { if (t > 2.05 && t < 3) v.word('BOOM!', v.mid, v.H * 0.5, v.H > 90 ? 3 : 2, '#ffd23f', '#c95f12', t); },
  }, [[0, 0.7, 60, 240, 'sawtooth', 0.05], [0.7, 0.6, 1100, 90, 'sawtooth', 0.06], [1.55, 0.5, 300, 1900, 'sawtooth', 0.04], [1.95, 0.9, 100, 28, 'sawtooth', 0.1], [2.6, 0.9, 700, 90, 'sawtooth', 0.04]]);

  exhaust('bubblegum', rows('.ppp....', 'pwppkkkk', 'pppppPPk', 'ppppPwPk', 'pppPkPPk', '.PPPkkkk'), [1.2, 5], ['p', 'P'], { size: 2, grow: 4, up: [18, 20], push: [10, 20], life: 1.1 });
  aura('exhaust.bubblegum', (v, t, car) => {
    const [x, y] = spot(car, car.body.pipe);
    const k = (t * (0.45 + car.speed)) % 1;
    const r = 3 + k * 9;
    if (k > 0.95) return;
    const at = x - sign(car.v) * (6 + r);
    circle(v, '#c9588f', at, max(r, y + 1), r); circle(v, '#f48fb8', at, max(r, y + 1), r - 1); v.rect('#ffffff', at - r * 0.5, max(r, y + 1) + r * 0.35, max(1, r * 0.3), max(1, r * 0.25));
  });
  show('exhaust.bubblegum', 4.4, {
    step(v, t, dt, pose, once) {
      const up = v.H * 0.3;
      if (t < 3) { const k = ease(between(t, 0.9, 2.6)); pose.dy = up * k + sin(t * 3) * 2 * k; pose.dx = sin(t * 2) * 4 * k; } else { const k = between(t, 3, 3.35); pose.dy = up * (1 - k * k); if (t > 3.35) pose.sy = 1 - 0.35 * wave(between(t, 3.35, 3.7)); }
      once(3, () => { burst(v, v.mid, v.tall + up, 70, ['#f48fb8', '#ffb8d4', '#c9588f'], 560, { fall: 420, size: 4 }); });
    },
    over(v, t, car) {
      if (t < 3) {
        const r = min(27, v.H * 0.27) * ease(t / 2.6) * (1 + 0.04 * sin(t * 12 * between(t, 2, 3)));
        const y = v.tall + car.pose.dy + r - 4;
        const x = v.mid + car.pose.dx;
        if (r < 1) return;
        circle(v, '#c9588f', x, y, r + 1, 0.9); circle(v, '#f48fb8', x, y, r, 0.82); circle(v, '#ffb8d4', x - r * 0.2, y + r * 0.22, r * 0.62, 0.7);
        v.rect('#ffffff', x - r * 0.55, y + r * 0.4, max(1, r * 0.3), max(1, r * 0.18)); v.rect('#ffffff', x - r * 0.65, y + r * 0.1, max(1, r * 0.12), max(1, r * 0.25));
      } else { // strings of it everywhere
        const k = 1 - ease(between(t, 3.6, 4.4));
        for (let i = 0; i < 11; i++) { const x = v.mid - 26 + i * 5.2; const h = (6 + noise(i) * 12) * k; const top = v.tall - 3 + car.pose.dy; v.rect('#c9588f', x - 1, top - 1 - h, 5, h + 3, k); v.rect('#f48fb8', x, top - h, 3, h + 3, k); }
        if (t < 3.9) v.word('POP!', v.mid, v.H * 0.6, v.H > 90 ? 4 : 3, '#f48fb8', '#8f2a58', t);
      }
    },
  }, [...run(10, (i) => [i * 0.26, 0.28, 150 + i * 34, 185 + i * 34, 'sine', 0.07]), [3, 0.08, 1600, 200, 'square', 0.08], [3.02, 0.2, 300, 60, 'triangle', 0.12], [3.35, 0.3, 240, 90, 'triangle', 0.08]]);

  const flier = (v, x, y, i, open) => { if (open) v.art(Sprites.chute, x, y + 7, 0.75); froglet(v, x, y, i); };
  exhaust('frogcannon', rows('.kkkkkkk', 'kkKKyKKk', 'kSSSyKKk', 'k...kKKk', 'k...kKKk', 'kKKKyKKk', 'kkKKyKKk', '.kkkkkkk'), [0.35, 2], null, {}, (car, x, y, S) => {
    car.world.emit({ x: x - 8 * S, y: y - 2 * S, vx: car.v * 0.25 - 80 - random() * 50, vy: 190 + random() * 90, fall: 460, life: 1.6, art: Sprites.driver(1, 'scared'), front: true });
    for (let i = 0; i < 4; i++) car.world.emit({ x: x - 4 * S, y, vx: car.v * 0.2 - 40, vy: 10 + random() * 30, size: 2, grow: 4, life: 0.5, color: '#eeedf5', under: '#a9a7b8' });
  });
  const SHOTS = run(9, (i) => 0.5 + i * 0.2);
  show('exhaust.frogcannon', 5.2, {
    step(v, t, dt, pose, once) {
      const kick = SHOTS.find((at) => t > at && t < at + 0.12);
      pose.dy = kick ? 3 : 0; pose.dx = kick ? -3 : 0; pose.sy = kick ? 0.88 : 1;
      SHOTS.forEach((at) => once(at, () => burst(v, v.mid - 12, v.tall + 9, 9, ['#ffffff', '#c3c9d8', '#ffd23f'], 220, { size: 3 })));
    },
    under(v, t) { // the barrel
      const up = hold(t, 0.35, 3, 0.4);
      const x = v.mid - 12;
      if (up < 0.05) return;
      const h = (v.tall + 3) * up; v.rect(INK, x - 8, 8, 16, h); v.rect('#4a4660', x - 7, 9, 14, h - 2); v.rect('#77748a', x - 6, 9, 3, h - 2); for (const at of [0.35, 0.62, 0.93]) { v.rect('#8a5f12', x - 8, 6 + h * at, 16, 3); v.rect('#ffd23f', x - 8, 7 + h * at, 16, 1); }
    },
    over(v, t) {
      SHOTS.forEach((at, i) => {
        const k = t - at;
        if (k < 0) return;
        const land = v.mid - 12 + (i % 2 ? 1 : -1) * (30 + noise(i) * v.W * 0.24);
        const top = v.H * (0.6 + noise(i + 4) * 0.25);
        const rise = 0.4;
        const down = 1.5 + noise(i) * 0.5;
        if (k < rise) { const q = k / rise; flier(v, v.mid - 12 + (land - v.mid + 12) * q * 0.7, v.tall + (top - v.tall) * (1 - (1 - q) ** 2), 1, false); } else if (k < rise + down) { const q = (k - rise) / down; flier(v, v.mid - 12 + (land - v.mid + 12) * (0.7 + 0.3 * q) + sin(k * 5) * 4 * (1 - q), top * (1 - q), i, true); } else { // and off home
          const run2 = k - rise - down; const x = land + (land > v.mid ? 1 : -1) * run2 * 46; if (t < 5.1) froglet(v, x, abs(sin(run2 * 11)) * 8, i);
        }
      });
    },
  }, SHOTS.flatMap((at, i) => [[at, 0.14, 160, 50, 'sawtooth', 0.07], [at + 0.05, 0.4, 500 + i * 40, 1200 + i * 40, 'triangle', 0.03]]).concat(run(8, (i) => [3 + i * 0.22, 0.08, 520 + (i % 3) * 90, 380, 'square', 0.02])));

  const PAINT = ['#e8484f', '#ffd23f', '#3f7fd6', '#4fc9a4', '#f48fb8', '#8a63d2', '#ff8c2e'];
  exhaust('masterpiece', rows('..kkkkk.', 'kkwwwwwk', 'rkkkkkwk', 'yybbkSwk', 'gkkkkkwk', 'kkwwwwwk', '..kkkkk.'), [5, 18], PAINT, { push: [40, 90], up: [30, 80], fall: 380, size: 2, life: 0.9, front: true }, (car, x) => car.y < 3 && random() < 0.5 && car.world.emit({ x: x - random() * 14 * car.world.S, y: 0, size: 2 + floor(random() * 2), life: 2.2, color: any(PAINT) }));
  const SPLATS = run(17, (i) => ({ at: 0.15 + i * 0.075, x: (noise(i) - 0.5) * 200, y: noise(i + 30), r: 6 + noise(i + 60) * 10, c: PAINT[i % 7] }));
  show('exhaust.masterpiece', 4.8, {
    step(v, t, dt, pose) { const on = hold(t - 1.5, 0.4, 3, 0.4); pose.dy = 12 * low(v) * on; pose.dx = t < 1.4 ? sin(t * 26) * 4 : 0; },
    under(v, t) {
      const out = 1 - ease(between(t, 4.1, 4.7));
      for (const s of SPLATS) {
        const k = ease(between(t, s.at, s.at + 0.13));
        if (!k) continue;
        const [x, y] = [v.mid + s.x, s.y * v.H * 0.85 + 6];
        circle(v, s.c, x, y, s.r * k, out);
        for (let i = 0; i < 8; i++) { const a = i * 0.8 + s.r; const d = s.r * (1.15 + noise(i + s.r) * 0.6); circle(v, s.c, x + cos(a) * d * k, y + sin(a) * d * k, 1 + noise(i * 3 + s.r) * 2, out); }
        for (let i = 0; i < 3; i++) v.rect(s.c, x - s.r * 0.6 + i * s.r * 0.5, y - s.r - (t - s.at) * (4 + noise(i + s.r) * 6), 2, s.r + (t - s.at) * (4 + noise(i + s.r) * 6), out);
      }
      const k = ease(between(t, 1.45, 1.8)) * out;
      if (k < 0.05) return;
      const [w, h] = [78 * k, min(66, v.H - 14) * k];
      const y = 7;
      v.rect(INK, v.mid - w / 2 - 8, y - 7, w + 16, h + 15); v.rect('#d1921a', v.mid - w / 2 - 7, y - 6, w + 14, h + 13); v.rect('#ffd23f', v.mid - w / 2 - 5, y - 4, w + 10, h + 9); v.rect('#8a5f12', v.mid - w / 2 - 1, y - 1, w + 2, h + 2);
      v.rect('#8fd0ec', v.mid - w / 2, y, w, h); v.rect('#fff3b8', v.mid - w / 2, y + h * 0.32, w, h * 0.16); circle(v, '#ffd23f', v.mid + w * 0.28, y + h * 0.76, 6 * k); for (let i = 0; i < 3; i++) circle(v, '#4fc9a4', v.mid - w * 0.3 + i * w * 0.3, y + h * 0.14, h * 0.17); v.rect('#6cc24a', v.mid - w / 2, y, w, h * 0.14);
    },
    over(v, t) { if (t > 2 && t < 4.2) { v.art(Sprites.label('FROG IN CAR', '#ffd23f'), v.mid, 0); if (t > 2.6) v.word('SOLD!', v.mid + 62, v.H * 0.55, v.H > 90 ? 3 : 2, '#e8484f', '#ffffff', t); } },
  }, [...SPLATS.map((s, i) => [s.at, 0.09, 420 - (i % 5) * 50, 90, 'triangle', 0.07]), ...[523, 659, 784, 1047].map((f, i) => [1.5 + i * 0.1, 0.5, f, f, 'triangle', 0.05]), [2.6, 0.06, 900, 200, 'square', 0.06], [2.75, 0.1, 160, 70, 'square', 0.06]]);

  // ==================== horns ====================
  horn('highnote', 'LAAAAAAA', [[0, 0.35, 880, 1175, 'i', 0.07], ...run(16, (i) => [0.35 + i * 0.06, 0.07, 1760 + (i % 2) * 60, 1760 + ((i + 1) % 2) * 60, 'i', 0.075]), [0.35, 1, 880, 890, 't', 0.03]], rows('.kkkkkkkk..', '.kCwCCCbk..', '.kCwCCCbk..', '.kvvvvvvk..', '..kvvvvk...', '...kvvk....', '....kk..y..', '....kk.....', '....kk..yy.', '..kkkkkk...', '..kCCCCk...', '..kkkkkk...'));
  const glass = () => remember('wineglass', () => rows('.kkkkkkkkk.', 'kCw.....bCk', 'kCw.....bCk', 'kCvvvvvvvbk', 'kCvpvvvvvbk', '.kCvvvvvbk.', '..kkvvvkk..', '....kCk....', '....kCk....', '....kCk....', '....kCk....', '..kkCCCkk..', '..kkkkkkk..'));
  const SPOTS = [-86, -66, -46, 46, 66, 86];
  show('horn.highnote', 4, {
    step(v, t, dt, pose, once) {
      pose.dy = t < 2.1 ? 6 * ease(t / 1.6) : 6 * (1 - ease(between(t, 2.3, 3))); pose.sx = 1 - 0.1 * ease(between(t, 0.4, 2)) + (t < 2 ? sin(t * 80) * 0.02 : 0); pose.sy = 1 + 0.18 * hold(t, 1.8, 2.5, 0.3);
      SPOTS.forEach((x, i) => once(1.6 + abs(x) / 200 + i * 0.03, () => burst(v, v.mid + x, 18, 16, ['#dcf4fc', '#8fd0ec', '#ffffff', '#8a63d2'], 330, { fall: 520 })));
      once(2.75, () => { for (let i = 0; i < 60; i++) v.bit(v.mid + (random() - 0.5) * 210, v.H * (0.3 + random() * 0.65), { vx: (random() - 0.5) * 90, vy: -30, fall: 520, life: 1.1, size: 2 + random() * 3, color: any(['#ffffff', '#dcf4fc', '#a9ddf5']), alpha: 0.85, front: true }); });
    },
    under(v, t) {
      const on = hold(t, 0.4, 2.7, 0.4);
      for (let i = 0; i < 5; i++) { const k = (t * 1.3 + i / 5) % 1; if (on > 0) for (const s of [-1, 1]) for (let q = -8; q <= 8; q++) v.rect(i % 2 ? '#ffd23f' : '#f7a8ff', v.mid + s * (22 + k * 90 - q * q * 0.16), 22 + q * (1.5 + k * 2), 2, 2, (1 - k) * on); }
      SPOTS.forEach((x, i) => { if (t < 1.6 + abs(x) / 200 + i * 0.03) v.art(glass(), v.mid + x + (t > 0.8 ? round(sin(t * 90 + i)) : 0), -16 + 16 * ease(between(t, 0, 0.4)), 1.7); });
    },
    over(v, t) { // the inside of your monitor
      const k = between(t, 1.95, 2.3);
      if (k <= 0 || t > 2.75) return;
      const [x, y] = [v.mid + 14, v.H * 0.58];
      for (let i = 0; i < 13; i++) { let [px, py] = [x, y]; const a = (i / 13) * TAU + noise(i) * 0.3; for (let n = 1; n <= 5 * k; n++) { const q = a + (noise(i * 7 + n) - 0.5) * 0.8; const nx = px + cos(q) * (11 + noise(i + n) * 9); const ny = py + sin(q) * (8 + noise(i + n) * 6); line(v, '#ffffff', px, py, nx, ny, 1, 0.95); line(v, INK, px + 1, py - 1, nx + 1, ny - 1, 1, 0.45); [px, py] = [nx, ny]; } }
      ring(v, '#ffffff', x, y, 13 * k, 10 * k, 1, 0.9); ring(v, '#ffffff', x, y, 27 * k, 20 * k, 1, 0.7);
    },
  }, [[0, 1.2, 587, 1175, 'sine', 0.07], ...run(16, (i) => [1.2 + i * 0.06, 0.07, 1480 + (i % 2) * 70 + i * 22, 1550 + i * 22, 'sine', 0.08]), ...run(6, (i) => [1.85 + i * 0.07, 0.12, 3000 - i * 200, 1700, 'triangle', 0.05]), ...run(14, (i) => [2.72 + i * 0.04, 0.08, 3600 - i * 170, 1400, 'triangle', 0.04])]);

  horn('lighthouse', 'HOOOONK', [[0, 1.7, 87, 86, 's', 0.06], [0, 1.7, 131, 130, 's', 0.04], [0, 1.7, 65, 65, 'i', 0.12], [0.1, 1.4, 262, 258, 't', 0.02]], rows('....kkk.....', '...krrrk....', 'hh.kkkkk..hh', 'hhhkhhhkhhhh', 'hh.kkkkk..hh', '...kwwwk....', '...krrrk....', '...kwwwk....', '..kkrrrkk...', '..kwwwwwk...', '..krrrrrk...', '.kkkkkkkkk..', 'kSSSSSSSSSk.'));
  show('horn.lighthouse', 5, {
    at: (v) => v.mid + (v.mid > v.W / 2 ? -58 : 58),
    step(v, t, dt, pose) { const on = hold(t, 0.8, 4.8, 0.7); pose.dy = (5 + sin(t * 2.2) * 3) * on; if (random() < dt * 14) v.bit(v.mid + (random() - 0.5) * 130, 5, { vx: 14, vy: 5, size: 3, grow: 6, life: 1.3, alpha: 0.4, color: '#dcf4fc', front: random() < 0.4 }); },
    under(v, t) {
      const on = hold(t, 0.8, 4.9, 0.7);
      const x = this.at(v);
      const h = min(66, v.H - 24) * on;
      const a = t * 1.9;
      const back = cos(a) < 0;
      const beam = () => { for (const s of [-1, 1]) for (let k = 0; k < 1; k += 0.02) { const far = 150 * sin(a) * s; v.rect('#fff3b8', x + far * k, h + 2 - 4 - k * 14, 4, 8 + k * 28, 0.36 * on * (1 - k)); } };
      if (back) beam();
      // A ship that would quite like to know where the rocks are.
      const sail = between(t, 0.5, 4.7); const bx = v.mid - 130 + sail * 260;
      if (sail > 0 && sail < 1) { const y = 3 + sin(t * 2) * 1.5; v.rect(INK, bx - 17, y, 34, 8); v.rect('#e8484f', bx - 16, y + 1, 32, 3); v.rect('#3a3548', bx - 16, y + 4, 32, 3); v.rect(INK, bx - 9, y + 8, 17, 8); v.rect('#ffffff', bx - 8, y + 8, 15, 7); for (let i = 0; i < 3; i++) v.rect('#ffd23f', bx - 6 + i * 5, y + 10, 3, 3); v.rect(INK, bx - 2, y + 16, 6, 8); v.rect('#ff8c2e', bx - 1, y + 16, 4, 7); }
      circle(v, '#6a6779', x, 0, 17 * on); circle(v, '#8b91a6', x - 5, 1, 9 * on);
      for (let y = 6; y < h; y++) { const w = 9 - (y / h) * 3.6; v.rect(INK, x - w - 1, y, w * 2 + 2, 1); v.rect(floor((y - 6) / 10) % 2 ? '#ffffff' : '#e8484f', x - w, y, w * 2, 1); v.rect('rgba(20,16,34,0.18)', x + w * 0.3, y, w * 0.7, 1); }
      v.rect(INK, x - 9, h, 18, 2); v.rect('#fff3b8', x - 5, h + 2, 10, 8 * on); v.rect(INK, x - 6, h + 2, 1, 8 * on); v.rect(INK, x + 5, h + 2, 1, 8 * on); v.rect(INK, x - 8, h + 10 * on, 16, 2); v.rect('#b32c42', x - 5, h + 12 * on, 10, 3);
      if (!back) beam();
      if (abs(sin(a)) < 0.35 && !back) circle(v, '#ffffff', x, h + 6, 11 * (1 - abs(sin(a)) * 2), 0.8 * on);
    },
    over(v, t) { const on = hold(t, 0.8, 4.9, 0.7); for (let i = 0; i < 18; i++) { const x = v.mid - 110 + ((i * 13 + t * 9) % 220); v.rect('#3f7fd6', x - 7, 0, 14, 3 * on + sin(t * 3 + i) * 1, 0.8); v.rect('#dcf4fc', x - 4, 3 * on, 6, 1, 0.9 * on); } if (t > 1.6 && t < 3) v.word('TOOT', v.mid - 130 + between(t, 0.5, 4.7) * 260, 30, 1, '#ffffff', '#3f7fd6', t); },
  }, [[0.2, 1.4, 87, 86, 'sawtooth', 0.05], [0.2, 1.4, 65, 65, 'sine', 0.12], [1.7, 0.9, 196, 194, 'sawtooth', 0.035], [3, 1.4, 87, 86, 'sawtooth', 0.05], ...run(5, (i) => [i * 0.95, 0.5, 2100, 2080, 'sine', 0.012])]);

  horn('howl', 'AWOOOOOO', [[0, 0.4, 330, 660, 'i', 0.09], [0.4, 0.9, 660, 640, 'i', 0.09], [1.3, 0.6, 640, 300, 'i', 0.08], [0.02, 0.4, 328, 656, 't', 0.03], [0.42, 0.9, 656, 636, 't', 0.03]], rows('...hhhhhh...', '..hhhhhhhh..', '.hhkhhhYhhh.', 'hhhkkhhhhhhh', 'hhkkkkhhhhhh', 'hkkkkkkhhYhh', 'hhhhkkkhhhhh', 'hhhhkkkkhhhh', '.hhhkkkkkhh.', '..hhkkkkkh..', '...hkkkkk...', '..kkkkkkkk..'));
  const wolf = (left) => remember(`wolf${left}`, () => { const src = rows('...K............', '..KKK...........', '.KKKKK..........', 'KKKKKKK.........', '..KKKKKK........', '...KKKKKK.......', '...KKKKKKKK.....', '....KKKKKKKK....', '....KKKKKKKKK...', '....KKKKKKKKKK..', '....KK.KKKKKKK.K', '....KK.KKKKKKKKK', '...KKK.KKKKKKKK.'); if (left) return src; const c = Sprites.canvas(16, 13); const g = c.getContext('2d'); g.translate(16, 0); g.scale(-1, 1); g.drawImage(src, 0, 0); return c; });
  show('horn.howl', 4.6, {
    step(v, t, dt, pose) { const on = hold(t, 0.8, 4.4, 0.6); pose.dy = 13 * low(v) * on; pose.spin = -0.2 * hold(t - 0.9, 0.3, 2.6, 0.4); if (pose.spin > -0.02) pose.spin = 0; },
    under(v, t) {
      const on = hold(t, 0.8, 4.5, 0.7);
      const r = min(35, v.H * 0.36);
      const y = -r + (v.H * 0.52 + r) * on;
      circle(v, '#fff3b8', v.mid, y, r + 7, 0.18 * on); circle(v, '#fff3b8', v.mid, y, r + 3, 0.3 * on); circle(v, '#fff3b8', v.mid, y, r); circle(v, '#ffe58a', v.mid + 3, y - 3, r * 0.8, 0.5);
      for (const [dx, dy, s] of [[-0.5, 0.35, 0.16], [0.35, 0.5, 0.11], [0.5, -0.2, 0.2], [-0.3, -0.35, 0.12], [-0.68, -0.1, 0.09]]) circle(v, '#e8c860', v.mid + dx * r, y + dy * r, max(1, s * r));
      for (let x = -78; x <= 78; x += 2) { const h = (13 * low(v) * max(0, 1 - (x / 34) ** 2) ** 0.5 + 9 * max(0, 1 - ((abs(x) - 58) / 22) ** 2)) * on; if (h > 0.5) { v.rect('#1d1a38', v.mid + x, 0, 2, h); v.rect('#38335f', v.mid + x, h - 1, 2, 1); } }
      const lean = t > 1.4 && t < 3.6 ? round(sin(t * 3)) : 0;
      if (on > 0.3) { v.art(wolf(false), v.mid - 58, 8 * on + lean - 8 * (1 - on), 1.3, on); v.art(wolf(true), v.mid + 58, 8 * on - lean - 8 * (1 - on), 1.3, on); }
      for (let i = 0; i < 14; i++) v.rect('#ffffff', v.mid + (noise(i) - 0.5) * 210, v.H * (0.35 + noise(i + 4) * 0.55), 1, 1, on * (0.4 + 0.6 * abs(sin(t * 3 + i))));
    },
    over(v, t) { for (const [at, x, k] of [[1, 0, 2], [1.7, -62, 1], [2.1, 62, 1]]) if (t > at && t < at + 1.4) v.word('AWOOOO', v.mid + x, v.tall + 24 * low(v) + (k > 1 ? 14 : -4), k, '#ffffff', '#5a3fa8', t); },
  }, [[0.9, 0.4, 330, 660, 'sine', 0.09], [1.3, 1, 660, 610, 'sine', 0.09], [2.3, 0.4, 610, 300, 'sine', 0.07], [1.7, 0.4, 262, 494, 'sine', 0.05], [2.1, 1, 494, 440, 'sine', 0.05], [2.1, 0.4, 294, 587, 'sine', 0.05], [2.5, 1.1, 587, 392, 'sine', 0.05]]);

  horn('gameshow', 'DING DING DING!', [...[0, 0.12, 0.24, 0.36].flatMap((t) => [[t, 0.1, 1568, 1568, 't', 0.06], [t, 0.1, 2093, 2093, 'i', 0.05]]), ...[523, 659, 784, 1047].map((f) => [0.52, 0.8, f, f, 's', 0.025])], rows('.kkkkkkkkkk.', 'kryryryryryk', 'kykkkkkkkkrk', 'krkhhhhhhkyk', 'kykhkkkhhkrk', 'krkhhhkkhkyk', 'kykhhkkhhkrk', 'krkhhhhhhkyk', 'kykhhkkhhkrk', 'krkkkkkkkkyk', 'kyryryryryrk', '.kkkkkkkkkk.'));
  show('horn.gameshow', 4.6, {
    step(v, t, dt, pose, once) { const on = hold(t, 0.4, 4.5, 0.4); pose.dy = 9 * on + (t > 1.6 && t < 4 ? abs(sin(t * 7)) * 5 : 0); if (t > 1.5 && t < 2.2) pose.sx = cos(between(t, 1.5, 2.2) * TAU); if (abs(pose.sx) < 0.12) pose.sx = 0.12; once(1.6, () => { for (let i = 0; i < 70; i++) v.bit(v.mid + (random() - 0.5) * 150, v.H * 0.95, { vx: (random() - 0.5) * 120, vy: -40 - random() * 100, life: 1.7, size: 2, color: any(CONFETTI), front: true }); }); },
    under(v, t) {
      const on = ease(t / 0.35) * (1 - ease(between(t, 4.2, 4.6)));
      const w = 82; const h = min(84, v.H - 6);
      const y0 = (1 - on) * -v.H;
      v.rect('#472a7d', v.mid - w, y0 + 6, w * 2, h - 6);
      for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + t * 0.7; for (let k = 8; k < 96; k += 3) { const [x, y] = [cos(a) * k, sin(a) * k]; const s = 1 + k * 0.09; if (abs(x) < w - 5 && abs(y) < h * 0.44) v.rect('#8a63d2', v.mid + x - s, y0 + h * 0.52 + y - 1, s * 2, 3, 0.75); } }
      v.rect(INK, v.mid - w, y0, w * 2, 10); v.rect('#ffd23f', v.mid - w + 1, y0 + 1, w * 2 - 2, 8); v.rect('#d1921a', v.mid - w + 1, y0 + 1, w * 2 - 2, 2);
      const gap = ease(between(t, 0.7, 1.5)) * (w - 16); // curtains
      for (const s of [-1, 1]) for (let x = gap; x < w; x += 4) v.rect(floor(x / 4) % 2 ? '#e8484f' : '#b32c42', v.mid + s * x - (s < 0 ? 4 : 0), y0 + 9, 4, h - 12);
      v.rect('#b32c42', v.mid - w, y0 + h - 12, w * 2, 12); for (let x = -w; x < w; x += 12) circle(v, '#e8484f', v.mid + x + 6, y0 + h - 12, 6);
      for (let i = 0; i < 46; i++) { const p = i / 46 * 4; const [x, y] = p < 1 ? [-w, p * h] : p < 2 ? [-w + (p - 1) * w * 2, h] : p < 3 ? [w, h - (p - 2) * h] : [w - (p - 3) * w * 2, 0]; v.rect((i + floor(t * 9)) % 3 ? '#d1921a' : '#fff3b8', v.mid + x - 2, y0 + y, 4, 4); }
    },
    over(v, t) { if (t > 1.7 && t < 4.2) v.word('WINNER!', v.mid, v.tall + 22 * low(v), v.H > 90 ? 3 : 2, '#ffd23f', '#e8484f', t); },
  }, [...run(14, (i) => [i * 0.05, 0.05, 180 + (i % 2) * 40, 170, 'triangle', 0.06]), ...[523, 523, 523, 659, 784, 659, 784, 1047].map((f, i) => [0.9 + i * 0.13, i > 6 ? 0.8 : 0.12, f, f, 'sawtooth', 0.035]), ...run(12, (i) => [1.9 + i * 0.14, 0.1, i % 2 ? 2093 : 1568, i % 2 ? 2093 : 1568, 'triangle', 0.035])]);

  // ==================== trails ====================
  const BAD = ['#ff2fd0', '#2ff0ff', '#f6ff3f', '#000000', '#ffffff'];
  trail('glitch', 3, BAD, { at: [2, 18], life: 0.5, min: 10, size: 2, icon: [rows('iiii....', '..kkkkk.', '.pppp...', '...yyyy.', 'kk..iiii', '.pppkk..', '...iiii.')] }, (car, x) => random() < 0.4 && car.world.emit({ x: x - random() * 24 * car.world.S, y: car.y + random() * 20 * car.world.S, life: 0.12 + random() * 0.2, size: 3 + floor(random() * 4), alpha: 0.8, color: any(BAD), front: random() < 0.4 }));
  aura('trail.glitch', (v, t, car) => {
    if (abs(car.v) < 60) return;
    const f = floor(t * 14);
    for (let i = 0; i < 6; i++) if (noise(f + i * 7) > 0.35) v.rect(BAD[(f + i) % 5], car.x / car.world.S - sign(car.v) * (4 + noise(f * 3 + i) * 30) + (car.v < 0 ? car.body.front.width : 0), car.y / car.world.S + noise(f * 5 + i) * 20, 5 + noise(f + i) * 14, 1 + noise(i + f * 2) * 2, 0.85);
  });
  show('trail.glitch', 3.8, {
    step(v, t, dt, pose) { pose.hidden = t > 0.4 && t < 3.3; },
    over(v, t, car) {
      if (t < 0.4 || t > 3.3) return;
      const { g, unit, cv } = car.world;
      const img = car.picture();
      const k = img.k || 1;
      const f = floor(t * 15);
      const bad = hold(t - 0.4, 0.4, 2.9, 0.5);
      const x0 = v.mid - img.width / k / 2;
      const slice = (pic, dx, alpha, seed) => {
        g.globalAlpha = alpha;
        const high = img.height / k;
        for (let y = 0; y < high;) { const h = 2 + floor(noise(f + y * 3 + seed) * 6); const off = noise(f * 2 + y + seed) > 0.5 ? (noise(f + y * 5 + seed) - 0.5) * 38 * bad : 0; const hh = min(h, high - y); g.drawImage(pic, 0, y * k, pic.width, hh * k, round(x0 + dx + off) * unit, cv.height - round(high - 4 - y) * unit, (pic.width / k) * unit, hh * unit); y += h; }
        g.globalAlpha = 1;
      };
      // Copies of the window that forgot to close.
      for (let i = 0; i < 7; i++) if (t > 0.8 + i * 0.18) slice(img, (i + 1) * -9 * bad, 0.5 * bad, i);
      slice(Sprites.ghost(img, '#ff2fd0'), -4 * bad, 0.8, 1); slice(Sprites.ghost(img, '#2ff0ff'), 4 * bad, 0.8, 2); slice(img, 0, 1, 3);
      for (let i = 0; i < 22 * bad; i++) v.rect(BAD[floor(noise(f + i) * 5)], v.mid + (noise(f * 3 + i) - 0.5) * 190, noise(f * 7 + i) * v.H * 0.8, 4 + noise(i + f) * 24, 1 + floor(noise(i * 3 + f) * 4), 0.9);
      ['ERROR 404: ROAD', 'CAR.EXE', 'FROG NOT FOUND', 'OK?', 'WHAT'].forEach((s, i) => { const at = 0.9 + i * 0.4; if (t > at && t < at + 1.1) v.art(Sprites.label(s, i % 2 ? '#2ff0ff' : '#ffffff'), v.mid + (noise(i + 3) - 0.5) * 130 + round((noise(f + i) - 0.5) * 5), v.tall + 6 + noise(i + 8) * 34 * low(v)); });
    },
  }, [...run(30, (i) => [0.4 + i * 0.095, 0.05 + noise(i) * 0.05, 100 + noise(i + 5) * 2400, 100 + noise(i + 9) * 2400, i % 3 ? 'square' : 'sawtooth', 0.025]), [3.3, 0.12, 784, 784, 'triangle', 0.06], [3.42, 0.3, 1047, 1047, 'triangle', 0.06]]);

  const SILK = [['#f48fb8', '#c9588f'], ['#59e3ff', '#3f7fd6'], ['#ffd23f', '#d1921a']];
  trail('ribbons', 20, [Sprites.star], { at: [4, 14], up: [10, 20], life: 0.8, icon: [rows('.pp......', 'pPPp...pp', '.p.PppPPp', '....PP...', 'ii.....ii', 'ibbi..ibb', '..ibbib..')] });
  Parts.trail['trail.ribbons'].draw = (car) => {
    const v = Moves.big.view(car);
    const { S, time } = car.world;
    const way = sign(car.v);
    const tail = (way > 0 ? car.x + 4 * S : car.x + car.w - 4 * S) / S;
    const long = 18 + car.speed * 62;
    SILK.forEach(([a, b], n) => {
      for (let i = 0; i < long; i++) { const k = i / long; const y = max(1, car.y / S + 12 + n * 3 - 6 * k + sin(time * (6 + car.speed * 5) - i * 0.16 + n * 2.1) * (1.5 + k * 9)); const front = cos(time * (6 + car.speed * 5) - i * 0.16 + n * 2.1) > 0; v.rect(front ? a : b, tail - way * i, y, 1, 3 + (front ? 1 : 0), 1 - k * 0.5); }
    });
  };
  const twirl = (front) => (v, t) => {
    const on = hold(t, 0.6, 3.9, 0.6);
    SILK.forEach(([a, b], n) => {
      for (let i = 0; i < 150; i++) {
        const k = i / 150;
        const q = k * TAU * 2.6 + t * 5 + (n * TAU) / 3;
        if (sin(q) < 0 !== front) continue;
        const r = (30 + 12 * sin(k * PI + t * 2)) * on;
        const y = (k * v.H * 0.78) * on + 3 + sin(q) * 5;
        v.rect(front ? a : b, v.mid + cos(q) * r - 1, y, 3, front ? 4 : 3, on);
      }
    });
  };
  show('trail.ribbons', 4.2, {
    step(v, t, dt, pose, once) {
      const on = hold(t, 0.8, 4, 0.7);
      pose.dy = v.H * 0.22 * on + sin(t * 3) * 2 * on; pose.sx = cos(t * 5.2 * between(t, 0.3, 1)); if (abs(pose.sx) < 0.14) pose.sx = 0.14; if (t > 3.6) pose.sx = 1;
      if (random() < dt * 26) v.bit(v.mid + (random() - 0.5) * 90, random() * v.H * 0.8, { vy: 14, life: 0.7, art: any([Sprites.star, Sprites.petal]), front: random() < 0.5 });
      once(3.1, () => burst(v, v.mid, v.H * 0.4, 30, ['#f48fb8', '#59e3ff', '#ffd23f', '#ffffff'], 340));
    },
    under: twirl(false),
    over(v, t) { twirl(true)(v, t); if (t > 2.9) [-1, 0, 1].forEach((i) => { const up = hold(t - 2.9 - abs(i) * 0.1, 0.25, 1.2, 0.3); if (up > 0) { froglet(v, v.mid + 66 + i * 21, -12 + up * 12, 1); v.art(Sprites.label('10', '#ffffff'), v.mid + 66 + i * 21, -4 + up * 14); } }); },
  }, [...[659, 784, 880, 1047, 880, 784, 988, 1175, 1319, 1175, 988, 1319].map((f, i) => [i * 0.28, 0.3, f, f, 'triangle', 0.05]), ...run(6, (i) => [i * 0.56, 0.5, i % 2 ? 330 : 262, i % 2 ? 330 : 262, 'sine', 0.06])]);

  trail('coaster', 5, [remember('railbit', () => rows('wwwww', 'rrrrr', '.kNk.', '.kNk.'))], { life: 2.6, icon: [remember('railicon', () => rows('....wwww....', '..wwrrrrww..', '.wrr....rrw.', 'wr..kNk...rw', 'r...kNk....r', '....kNk.....', '..kNkNkNk...'))] });
  // Up one side of the loop, over, and down the other. k runs from 0 to 1.
  show('trail.coaster', 4.4, {
    size: (v) => min(33, v.H * 0.35),
    path(v, k) {
      const r = this.size(v);
      const run0 = 60;
      const around = TAU * r;
      const all = run0 * 2 + around;
      const d = k * all;
      if (d < run0) return [v.mid - run0 + d, 0, 0];
      if (d > run0 + around) return [v.mid + d - run0 - around, 0, 0];
      const a = (d - run0) / r;
      return [v.mid + sin(a) * r * 1.15 + ((d - run0) / around - 0.5) * 14, r - cos(a) * r, a];
    },
    step(v, t, dt, pose, once) {
      if (t < 0.8) { pose.dx = -60 * ease(t / 0.8); return; }
      if (t > 3.5) { pose.dx = 60 * (1 - ease(between(t, 3.5, 4.3))); return; }
      const k = between(t, 0.8, 3.5);
      const [x, y, a] = this.path(v, k + 0.05 * sin(k * TAU));
      const half = v.tall / 2;
      v.place(pose, x - sin(a) * half * 0.9, y + 3 * hold(t - 0.8, 0.2, 2.7, 0.2) - half + cos(a) * half);
      pose.spin = -a;
      if (random() < dt * 40) v.bit(x, y + 2, { vx: (random() - 0.5) * 100, vy: 40, fall: 300, life: 0.4, size: 1, color: any(['#ffd23f', '#ffffff']), front: true });
    },
    under(v, t) {
      const drawn = ease(t / 0.8); const gone = ease(between(t, 3.7, 4.4));
      const r = this.size(v);
      for (let i = -5; i <= 5; i++) { const x = v.mid + i * r * 0.24; const y = i ? r - Math.sqrt(max(0, 1 - (i * 0.24 / 1.15) ** 2)) * r : 0; const top = 2 * r - y; if (drawn > 0.6 && !gone && i % 2) { v.rect(INK, x - 1, 0, 3, top + 1); v.rect('#744526', x, 0, 1, top + 1); } }
      for (const [c, off, s] of [[INK, 0, 5], ['#e8484f', 0, 3], ['#ffffff', 1, 1]]) for (let i = floor(gone * 150); i < 150 * drawn; i++) { const [x, y] = this.path(v, i / 150); v.rect(c, x - s / 2, y - s / 2 + off + 2, s, s); }
      for (let i = floor(gone * 34); i < 34 * drawn; i++) { const [x, y, a] = this.path(v, i / 34); v.rect(i % 2 === floor(t * 6) % 2 ? '#ffd23f' : '#fff3b8', x + sin(a) * 4 - 1, y - cos(a) * 4 + 1, 2, 2); }
    },
    over(v, t) { if (t > 1.7 && t < 2.9) v.word('WHEEEE!', v.mid, v.H * 0.36 + 8, 2, '#ffd23f', '#b32c42', t); },
  }, [...run(8, (i) => [i * 0.1, 0.05, 220, 200, 'square', 0.035]), [0.9, 0.9, 400, 1300, 'triangle', 0.05], [1.8, 0.7, 1300, 1000, 'triangle', 0.05], [2.5, 0.8, 1100, 380, 'triangle', 0.05], ...run(24, (i) => [0.8 + i * 0.11, 0.05, 90, 70, 'sawtooth', 0.04])]);
})();
