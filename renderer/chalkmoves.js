// Signature moves for the chalk cars. Same units as stylemoves.js: art pixels from the top left of
// the strip, with the road at y = H.
(() => {
  const { P, oval, ink, inside, hash, rng, wrap, TAU, at } = Styles.tools;
  const { stage, bit, ease, between, pop, hold, drip } = Moves.kit;
  const { baked, lay } = Styles;
  const { WHITE, YELLOW, PINK, BLUE, GREEN, ORANGE, LILAC, SLATE, DEEP, BEAR, DOTS, JOINS, CONE, NIGHT, PASTEL, GT, stick, line, slate, rub, sketch, word, cut, trace, chalk, eraser, star, twinkle, arrow, HAND } = Styles.chalk;
  const fine = (v) => Math.min(v.unit, 4);
  const mix = (a, b, t) => a + (b - a) * t;
  const thing = (k, id, w, h, draw, amount) => cut(`big.${id}`, w, h, k, draw, 0, amount);

  const dust = (k, i, color) => baked(`chalk.bit.${i % 3}.${color}`, 6, 6, k, (c) => { c.translate(3, 3); const r = rng(i % 3 + 2); c.fillStyle = color; for (let n = 0; n < 16; n++) { const [a, d] = [r() * TAU, r() * 2.6]; c.globalAlpha = 0.4 + r() * 0.6; c.fill(oval(Math.cos(a) * d, Math.sin(a) * d, 0.16 + r() * 0.34)); } });
  const spark = (k, i) => baked(`chalk.spark.${i % 3}`, 8, 8, k, (c) => { c.translate(4, 4); ink(c, star(2.8, 0.34, 4), 1, DEEP); c.fillStyle = [WHITE, YELLOW, PINK][i % 3]; c.fill(star(2.8, 0.34, 4)); });
  const stub = (k, i) => baked(`chalk.stub.${i % 6}`, 10, 6, k, (c) => chalk(c, 2, 3, [WHITE, YELLOW, PINK, BLUE, GREEN, ORANGE][i % 6], 0, 0.6));
  const drop = (k, i) => baked(`chalk.drop.${i % 3}`, 4, 5, k, (c) => { c.translate(2, 2.6); const d = P('M0 -2.2C1 -0.8 1.5 0 1.5 0.8A1.5 1.5 0 0 1 -1.5 0.8C-1.5 0 -1 -0.8 0 -2.2Z'); ink(c, d, 0.6, '#1c4a78'); c.fillStyle = ['#9ae4ff', '#ffffff', '#5ac4f0'][i % 3]; c.fill(d); });
  const spill = (car, v, x, y, n, speed, make, o = {}) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU;
      const q = speed * (0.35 + Math.random() * 0.65);
      bit(car, v, x - 13, y + 13, { vx: Math.cos(a) * q, vy: Math.sin(a) * q + speed * 0.5, fall: 210, life: 1 + Math.random() * 0.8, art: make(v.unit, Math.floor(Math.random() * 12)), front: true, ...o });
    }
  };
  // A clean board across the whole strip, with a ghost of whatever was on it before.
  const board = (g, v, on, [a, b] = ['#22332f', '#35504a']) => {
    const f = g.createLinearGradient(0, 0, 0, v.H);
    f.addColorStop(0, a); f.addColorStop(1, b);
    g.save();
    g.globalAlpha *= on;
    g.fillStyle = f;
    g.fillRect(0, -12, v.W, v.H + 12);
    const img = baked('chalk.smears', 120, 60, Math.min(2, v.unit), (c) => { c.beginPath(); c.rect(0, -9, 120, 78); c.clip(); const r = rng(5); c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const [x, y] = [10 + r() * 80, r() * 62 - 4]; ink(c, P(`M${x} ${y}q${8 + r() * 8} ${-5 + r() * 10} ${16 + r() * 10} ${-3 + r() * 6}`), 3 + r() * 6, `rgba(236, 242, 238, ${0.02 + r() * 0.03})`); } });
    for (let x = 0; x < v.W; x += 120) at(g, x, 0, () => lay(g, img));
    g.restore();
  };

  Object.assign(Moves, {
    // ---------- the star chart ----------
    'body.starchart': {
      length: 7.8,
      start: (car) => (car.bit = false),
      step(car, t, dt, pose) {
        const on = hold(t, 1, 7, 0.8);
        pose.dy = on * (5 + Math.sin(t * 2.2) * 2.4);
        pose.spin = on * Math.sin(t * 2.2 + 1) * 0.06;
        if (t > 5.25 && !car.bit) { car.bit = true; stage(car, (g, v) => { const [x, y] = this.mouth(v, t); spill(car, v, x, y, 26, 130, spark, { fall: 120 }); }); }
      },
      size: (v) => Math.min(2.3, v.H / 27),
      spot(v, t) { const z = this.size(v); return [v.cx - Math.min(v.W * 0.5, 104 + 32 * z) + ease(between(t, 3.4, 5.1)) * 16, v.H - 25 * z + 8]; },
      mouth(v, t) { const [x, y] = this.spot(v, t); const z = this.size(v); return [x + 62 * z, y + 4 * z]; },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.5, 7.8, 0.6);
          const k = fine(v);
          board(g, v, on * 0.96, ['#0f1630', '#2a3872']);
          g.globalAlpha = on;
          for (let i = 0; i < v.W / 3; i++) { const b = 0.3 + 0.7 * Math.abs(Math.sin(t * 1.6 + i * 1.7)); g.globalAlpha = on * b; g.fillStyle = [WHITE, BLUE, YELLOW, WHITE][i % 4]; g.fill(oval(hash(i, 1) * v.W, hash(i, 2) * v.H * 0.94, 0.18 + hash(i, 3) * 0.4)); }
          g.globalAlpha = on * 0.55;
          g.save(); g.setLineDash([2, 2.4]); for (const r of [40, 70, 104, 142]) line(g, oval(v.cx, v.H + 12, r * 1.4, r * 0.62), 0.45, BLUE); g.restore();
          g.globalAlpha = on;
          // Join the dots.
          const z = this.size(v);
          const [bx, by] = this.spot(v, t);
          const walk = t > 3.2 ? Math.sin(t * 7) * 0.02 : 0;
          at(g, bx, by, () => {
            g.scale(z, z);
            g.translate(30, 22); g.rotate(walk); g.translate(-30, -22);
            const solid = ease(between(t, 2.7, 3.4));
            if (solid) { g.save(); g.globalAlpha *= solid; lay(g, thing(Math.min(8, k * 2), 'bear', 62, 23, (c) => { sketch(c, BEAR, LILAC, { fill: '#5a78d8', much: 0.36, w: 0.6, tone: NIGHT, lines: 2.4, angle: 0.5, out: 0.5 }); rub(c, 'M8 14C16 9 30 13 40 7L44 10C34 17 18 14 10 18Z', '#e8a0ff', 0.36); c.fillStyle = WHITE; c.fill(oval(52.4, -1, 1, 1.2)); c.fillStyle = DEEP; c.fill(oval(52.8, -0.9, 0.6, 0.8)); c.fill(oval(60.6, 2.8, 1.4, 1)); }, 0.6)); g.restore(); }
            const bite = t > 4.6 && t < 5.25 ? ease(between(t, 4.6, 5)) : t >= 5.25 ? 0.2 * Math.abs(Math.sin(t * 12)) * (t < 6.4 ? 1 : 0) : 0;
            if (solid > 0.9) at(g, 54.6, 5.4, () => { g.rotate(bite * 0.6); line(g, 'M0 0Q3 1.6 6 0.2', 0.7, WHITE); if (bite > 0.1) rub(g, 'M0 -0.4L6 -0.6Q5 2 0 0.6Z', PINK, bite); });
            JOINS.forEach(([a, b], i) => { const q = between(t, 0.9 + i * 0.12, 1.15 + i * 0.12); if (!q) return; const [p0, p1] = [DOTS[a], DOTS[b]]; line(g, `M${p0.join(' ')}L${mix(p0[0], p1[0], q)} ${mix(p0[1], p1[1], q)}`, 0.5, YELLOW); if (q < 1) chalk(g, mix(p0[0], p1[0], q), mix(p0[1], p1[1], q), YELLOW, -0.7, 0.5); });
            DOTS.forEach(([x, y], i) => { const q = pop(between(t, 0.4 + i * 0.05, 0.75 + i * 0.05)); if (q > 0.02) { const r = (1.3 + 0.4 * Math.sin(t * 4 + i * 2)) * q; g.save(); g.globalAlpha *= 0.35; g.fillStyle = Styles.tools.glow(g, x, y, r * 2.2, '#fff6c8', 'rgba(255, 246, 200, 0)'); g.fill(oval(x, y, r * 2.2)); g.restore(); twinkle(g, x, y, r, WHITE); } });
          });
          // Supper, on its way past.
          if (t > 2.6 && t < 5.25) {
            const q = between(t, 2.6, 5.25);
            const [mx, my] = this.mouth(v, 5.2);
            const [x, y] = [mix(v.W + 24, mx + 6, q), mix(v.H * 0.5, my, q) - Math.sin(q * Math.PI) * v.H * 0.3 + Math.sin(t * 9) * 2];
            const FISH = [[-10, 0], [-3, -5], [8, 0], [-3, 5], [14, -5], [14, 5]];
            at(g, x, y, () => { g.rotate(Math.sin(t * 9) * 0.12 - (q > 0.5 ? 0.25 : -0.15)); g.scale(1.25, 1.25); rub(g, 'M-10 0L-3 -5L8 0L14 -5V5L8 0L-3 5Z', BLUE, 0.4); for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4], [2, 5], [4, 5]]) line(g, `M${FISH[a].join(' ')}L${FISH[b].join(' ')}`, 0.6, BLUE); FISH.forEach(([a, b], i) => twinkle(g, a, b, 1.6 + 0.4 * Math.sin(t * 5 + i), WHITE)); });
          }
          const c = between(t, 5.25, 6.7);
          if (c > 0 && c < 1) { const [x, y] = this.mouth(v, 5.3); at(g, Math.min(v.W - 34, x + 22), Math.max(12, y - 14), () => { const q = pop(Math.min(1, c * 5)) * Math.min(1, (1 - c) * 5); g.scale(q, q); g.rotate(-0.08); word(g, 'CHOMP', 0, 0, 15, YELLOW); }); }
          for (let i = 0; i < 4; i++) { const q = wrap(t * 0.55 + i * 0.27, 1) * 2.2; if (q > 1) continue; const [x, y] = [v.W * (0.45 + hash(i, Math.floor(t * 0.55 + i * 0.27)) * 0.6) - q * 50, q * 26 - 8]; line(g, `M${x} ${y}l${18 * (1 - q)} ${-8 * (1 - q)}`, 0.8, WHITE); twinkle(g, x, y, 2, WHITE); }
          g.globalAlpha = 1;
        });
      },
    },

    // ---------- the volcano ----------
    'body.sciencefair': {
      length: 8,
      blow: 2.6,
      start: (car) => (car.blown = 0),
      foam: (v, t) => ease(between(t, 3, 4.6)) * (1 - ease(between(t, 6.7, 7.6))) * Math.min(20, v.H * 0.34),
      step(car, t, dt, pose) {
        const shake = t < this.blow ? between(t, 0.9, this.blow) : Math.max(0, 1 - (t - this.blow) * 0.8);
        pose.dx = Math.sin(t * 50) * shake * 0.9;
        stage(car, (g, v) => { pose.dy = Math.max(0, this.foam(v, t) - 3) + (this.foam(v, t) > 4 ? Math.sin(t * 3.4) * 2 : 0); pose.spin = this.foam(v, t) > 4 ? Math.sin(t * 3.4 + 1) * 0.1 : 0; });
        if (t > this.blow && t < 6.2) { car.blown += dt * 34; stage(car, (g, v) => { while (car.blown > 1) { car.blown -= 1; const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.5; const q = 70 + Math.random() * 90; bit(car, v, v.cx - 13 + (Math.random() - 0.5) * 12, v.H * 0.2 + 13, { vx: Math.cos(a) * q, vy: -Math.sin(a) * q, fall: 190, life: 1.6, art: this.blob(v.unit, Math.floor(Math.random() * 9)) }); } }); }
      },
      blob: (k, i) => baked(`chalk.blob.${i % 9}`, 10, 10, k, (c) => { const r = 2 + (i % 3) * 1; c.translate(5, 5); slate(c, oval(0, 0, r), SLATE, 0.5); c.globalAlpha = 0.95; c.fillStyle = stick(c, [PINK, ORANGE, YELLOW][Math.floor(i / 3)]); c.fill(oval(0, 0, r)); c.fillStyle = 'rgba(255, 255, 255, 0.7)'; c.fill(oval(-r * 0.3, -r * 0.35, r * 0.24)); }),
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.4, 8, 0.5);
          const k = fine(v);
          const shake = t < this.blow ? between(t, 0.9, this.blow) : Math.max(0, 1 - (t - this.blow));
          at(g, Math.sin(t * 47) * shake * 1.2, Math.cos(t * 41) * shake * 0.7, () => {
            board(g, v, on);
            g.globalAlpha = on;
            // The method, on one side; the results, on the other.
            at(g, v.cx - Math.min(v.W * 0.38, 104), 7, () => { lay(g, thing(k, 'method', 52, 36, (c) => { word(c, 'METHOD', 4, 4, 6, YELLOW, { align: 'left' }); line(c, 'M4 8.4Q16 7 30 8.2', 0.6, YELLOW); for (const [i, s] of ['1. vinegar', '2. baking soda', '3. MORE'].entries()) word(c, s, 4, 13.6 + i * 6.6, 5, [WHITE, WHITE, PINK][i], { align: 'left', bold: i > 1 }); }, 0.6)); });
            at(g, v.cx + Math.min(v.W * 0.38, 104) - 44, 6, () => {
              lay(g, thing(k, 'gauge', 44, 36, (c) => { word(c, 'PRESSURE', 22, 4, 5.4, BLUE, { max: 40 }); const p = new Path2D(); p.arc(22, 28, 16, Math.PI, TAU); line(c, p, 1.2, WHITE); const r = new Path2D(); r.arc(22, 28, 13, Math.PI * 1.7, TAU); ink(c, r, 4, stick(c, PINK, true)); for (let i = 0; i < 9; i++) { const a = Math.PI * (1 + i / 8); line(c, `M${22 + Math.cos(a) * 13} ${28 + Math.sin(a) * 13}L${22 + Math.cos(a) * 16} ${28 + Math.sin(a) * 16}`, 0.7, WHITE); } word(c, 'fine', 9, 32, 4, GREEN); word(c, 'not fine', 35, 32, 4, PINK); }, 0.6));
              const a = Math.PI * (1.04 + (t < this.blow ? ease(between(t, 0.6, this.blow)) * 0.9 : 0.94 + Math.sin(t * 30) * 0.03 - ease(between(t, 5.6, 6.8)) * 0.85));
              line(g, `M22 28L${22 + Math.cos(a) * 13} ${28 + Math.sin(a) * 13}`, 1.3, YELLOW);
            });
            // Drawn larger than life, to show the detail.
            const z = Math.min(2.6, v.H / 24);
            const up = pop(between(t, 0.3, 1)) * (1 - ease(between(t, 7, 7.7)));
            const bulge = t < this.blow ? Math.sin(t * 16) * 0.03 * shake + shake * 0.05 : 0;
            at(g, v.cx, v.H + 1 + (1 - up) * v.H, () => {
              g.scale(z * (1 + bulge), z * (1 - bulge * 0.4));
              g.translate(-41.2, -18.6);
              lay(g, thing(Math.min(8, Math.ceil(k * z)), 'cone', 62, 19, (c) => {
                sketch(c, CONE, ORANGE, { fill: '#c07848', much: 0.55, lines: 2, angle: 1.1, w: 0.7, out: 0.7 });
                inside(c, P(CONE), () => { rub(c, 'M39.4 -8H42.8C43 2 44 6 46 10C49 14 34 15 36.6 9.6C39 6 39.2 2 39.4 -8Z', '#ff5a5a', 0.95); line(c, 'M39.4 -8C39.2 2 39 6 36.6 9.6C34 15 49 14 46 10C44 6 43 2 42.8 -8', 0.5, YELLOW); line(c, 'M28 15.6Q32 13 35 14.6M48.6 14.8Q52 12.8 54.6 15M33.6 7.6L36.4 6.4M46 4L48.4 5', 0.4, WHITE); });
              }, 0.5));
              if (t > this.blow) for (const [i, [x1, y1]] of [[30.6, 12], [33.6, 4], [48.4, 5], [52, 13]].entries()) { const q = ease(between(t, this.blow + i * 0.2, this.blow + 1.4 + i * 0.2)); if (!q) continue; const x0 = i < 2 ? 37.4 : 44.8; const d = P(`M${x0} -5.6Q${mix(x0, x1, 0.4)} ${mix(-5.6, y1, 0.6)} ${mix(x0, x1, q)} ${mix(-5.6, y1, q)}`); ink(g, d, 3, SLATE); ink(g, d, 2.3, stick(g, i % 2 ? ORANGE : PINK)); }
            });
            // A proper column of it.
            const jet = ease(between(t, this.blow, this.blow + 0.25)) * (1 - ease(between(t, 5.8, 6.6)));
            if (jet > 0.02) { const y0 = v.H - 23 * z; for (let i = 0; i < 16; i++) { const q = wrap(t * 2.6 + i / 16, 1); const w = (5 + q * 13) * jet; at(g, v.cx + Math.sin(i * 2.4 + t * 5) * q * 8, y0 - q * (v.H * 0.5) * jet, () => { slate(g, oval(0, 0, w * 0.52), SLATE, 0.6); g.fillStyle = stick(g, [PINK, WHITE, ORANGE, PINK, YELLOW][i % 5]); g.fill(oval(0, 0, w * 0.52)); }); } }
            g.globalAlpha = 1;
          });
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          const f = this.foam(v, t);
          const k = fine(v);
          if (f > 0.4) for (const [n, col, dy, speed] of [[0, ORANGE, 2.4, -13], [1, PINK, 0, 17]]) {
            const img = baked(`chalk.foam.${n}`, 40, 30, k, (c) => { c.beginPath(); c.rect(0, -9, 40.1, 40); c.clip(); const top = new Path2D(); top.rect(-6, 5, 52, 40); for (let i = -1; i < 7; i++) top.addPath(oval(i * 6.67 + 2, 5.4, 4.4, 3.6 + (wrap(i, 6) % 2) * 1.2)); c.fillStyle = SLATE; ink(c, top, 1.6, SLATE); c.fill(top); c.fillStyle = stick(c, col); c.fill(top); for (let i = 0; i < 26; i++) { c.fillStyle = 'rgba(255, 255, 255, 0.55)'; c.fill(oval(1 + hash(i, n) * 38, 4 + hash(i, n + 4) * 24, 0.5 + hash(i, n + 8) * 0.9)); } });
            for (let x = -wrap(t * speed, 40); x < v.W; x += 40) at(g, x, v.H - f - 3 + dy + Math.sin(x * 0.05 + t * 3) * 1.2, () => lay(g, img));
          }
          // The judges have seen enough.
          for (const [i, s] of ['10', '10', '9.5'].entries()) { const q = pop(between(t, 4.3 + i * 0.25, 4.7 + i * 0.25)) * (1 - ease(between(t, 6.9, 7.3))); if (q < 0.02) continue; const x = v.cx + Math.min(v.W * 0.3, 74) + i * 24 - 24; at(g, x, v.H - 2 + (1 - q) * 50, () => { g.rotate(Math.sin(t * 3 + i) * 0.05); ink(g, P('M0 4V-18'), 2.6, SLATE); line(g, 'M0 4V-18', 1.4, WHITE); g.translate(-10, -36); lay(g, thing(k, `score${i}`, 20, 18, (c) => { sketch(c, 'M0.6 0.6H19.4V17.4H0.6Z', [YELLOW, GREEN, PINK][i], { fill: [YELLOW, GREEN, PINK][i], much: 0.2, w: 1.2 }); word(c, s, 10, 9.6, 11, WHITE, { max: 17 }); }, 0.5)); }); }
          const rb = pop(between(t, 5.4, 5.9)) * (1 - ease(between(t, 7.2, 7.7)));
          if (rb > 0.02) at(g, v.cx - Math.min(v.W * 0.27, 66), v.H * 0.42, () => { g.scale(rb, rb); g.rotate(Math.sin(t * 2.4) * 0.08); g.translate(-14, -14); lay(g, thing(k, 'rosette', 28, 38, (c) => { for (const d of ['M9 20L4 36L10 33L13 38L15 22Z', 'M19 20L24 36L18 33L15 38L13 22Z']) sketch(c, d, YELLOW, { fill: YELLOW, much: 0.8, w: 0.9 }); at(c, 14, 14, () => sketch(c, star(13, 0.84, 12), YELLOW, { fill: YELLOW, much: 0.85, w: 1 })); slate(c, oval(14, 14, 8), DEEP, 0); line(c, oval(14, 14, 8), 0.8, WHITE); word(c, '1st', 14, 12.6, 8, WHITE); word(c, '(tie)', 14, 18.4, 4, PINK); }, 0.5)); });
        });
      },
    },

    // ---------- the equation ----------
    'body.equation': {
      length: 11.4,
      wipe: [6.9, 8.3],
      start: (car) => { car.gone = false; car.redrawn = false; },
      sweep(v, t) { return mix(-30, v.W + 40, between(t, ...this.wipe)); },
      step(car, t, dt, pose) {
        stage(car, (g, v) => {
          if (this.sweep(v, t) > v.cx && t < 9.7) { pose.hidden = true; if (!car.gone) { car.gone = true; spill(car, v, v.cx, v.H - 20, 26, 90, (k, i) => dust(k, i, [WHITE, YELLOW, BLUE][i % 3]), { fall: 60 }); } }
          if (t > 9.7 && !car.redrawn) { car.redrawn = true; spill(car, v, v.cx, v.H - 22, 22, 130, spark); spill(car, v, v.cx, v.H - 22, 8, 110, stub); }
        });
        if (t > 9.7) { const q = between(t, 9.7, 10.4); pose.sy = 1 + Math.sin(q * Math.PI * 2) * 0.12 * (1 - q); pose.sx = 2 - pose.sy; pose.dy = Math.sin(Math.min(1, q * 1.6) * Math.PI) * 9; } else if (t > 0.8 && t < 6.9) pose.dy = Math.abs(Math.sin(t * 9)) * 1.2;
      },
      // Everything needed to work out where to park.
      WORKING: [
        ['∫ road dx', WHITE], ['v = d/t', BLUE], ['∑ flies', GREEN], ['√(a²+b²)', WHITE], ['e = mc²ish', PINK], ['∴ faster', YELLOW],
        ['x² + 3x', WHITE], ['÷ by lunch', ORANGE], ['π r a c e', LILAC], ['lim → ∞', WHITE], ['sin(honk)', BLUE], ['(carry 1)', PINK],
      ],
      piece(k, i) {
        const n = i % 16;
        if (n > 11) return thing(k, `proof.pic${n}`, 34, 15, (c) => {
          if (n === 12) { arrow(c, 'M6 14V1', [6, 0.6, -Math.PI / 2], 0.6, WHITE); arrow(c, 'M4 13H30', [30.6, 13, 0], 0.6, WHITE); line(c, 'M7 12C12 11 12 2 17 2S22 11 28 4', 0.9, PINK); }
          if (n === 13) { line(c, 'M6 13H28V1Z', 0.9, GREEN); rub(c, 'M6 13H28V1Z', GREEN, 0.3); line(c, 'M25.6 13V10.6H28', 0.5, WHITE); word(c, 'c', 15, 5, 4, YELLOW); }
          if (n === 14) { line(c, oval(17, 7.4, 6.4), 0.9, BLUE); line(c, 'M17 7.4L22 3.4M17 7.4H23.4', 0.7, WHITE); word(c, 'r', 18.6, 4, 3.6, YELLOW); }
          if (n === 15) { line(c, oval(12, 8, 4.4), 0.9, GREEN); for (const x of [10, 14]) line(c, oval(x, 4.4, 1.5), 0.8, GREEN); line(c, 'M9.6 9.4Q12 11.6 14.4 9.4', 0.7, WHITE); word(c, '= 1', 24, 8, 7, WHITE); }
        }, 0.6);
        const [s, col] = this.WORKING[n];
        return thing(k, `proof.${n}`, 34, 15, (c) => { word(c, s, 17, 7.5, 7.6, col, { max: 32 }); }, 0.6);
      },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.4, 11.4, 0.6);
          const k = fine(v);
          board(g, v, on, ['#22332f', '#3a5750']);
          g.globalAlpha = on;
          const swept = this.sweep(v, t);
          const wiping = t > this.wipe[0];
          // What's left once it's been wiped: a ghost of all of it.
          for (const pass of wiping ? [0.1, 1] : [1]) {
            g.save();
            g.globalAlpha *= pass * (pass < 1 ? 1 - ease(between(t, 9.6, 10.6)) : 1);
            if (wiping) { g.beginPath(); if (pass < 1) g.rect(-4, -14, swept + 4, v.H + 20); else g.rect(swept, -14, v.W, v.H + 20); g.clip(); }
            const rows = v.H > 50 ? 3 : 2;
            const deep = v.H / (rows + 0.35);
            const z = Math.min(1.15, deep / 16);
            const front = [];
            for (let r = 0; r < rows; r++) {
              const q = between(t, 0.5 + r * 0.45, 3.7 + r * 0.45);
              const x1 = q * (v.W + 20);
              const y = r * deep + deep * 0.12;
              g.save();
              g.beginPath(); g.rect(-4, -14, x1 + 4, v.H + 20); g.clip();
              const step = 40 * z;
              for (let i = 0; i * step < v.W; i++) at(g, i * step + 3 + (r % 2) * 6, y + Math.sin(i * 2.3 + r) * 1.4, () => { g.scale(z, z); g.rotate((hash(i, r) - 0.5) * 0.08); lay(g, this.piece(Math.min(6, Math.ceil(k * z)), i * 5 + r * 7)); if (i % 3 !== 2) word(g, ['+', '=', '−', '×'][(i + r) % 4], 37, 7.5, 6, WHITE); });
              g.restore();
              if (q > 0 && q < 1) front.push([x1, y + deep * 0.45, r]);
            }
            for (const [x, y, r] of front) chalk(g, x, y + Math.sin(t * 38 + r) * 3.4, [WHITE, PINK, YELLOW][r], -0.8, 1.5);
            // Therefore.
            const a = between(t, 4.3, 4.9);
            if (a > 0) {
              at(g, v.cx, v.H * 0.24, () => {
                const w = 96;
                g.save(); g.globalAlpha *= Math.min(1, a * 2) * 0.93; g.fillStyle = '#2a3f3a'; g.fill(oval(0, 0, w * 0.72, 17)); g.restore();
                g.save(); g.beginPath(); g.rect(-w / 2, -14, w * a, 28); g.clip(); g.translate(-50, -12); lay(g, thing(k, 'answer', 100, 24, (c) => { word(c, '∴ X = HONK', 50, 12, 15, YELLOW, { max: 92 }); }, 0.7)); g.restore();
                if (a < 1) chalk(g, -w / 2 + w * a, Math.sin(t * 40) * 4, YELLOW, -0.8, 1.6);
                trace(g, 'M-50 2C-54 -16 50 -17 53 0C54 16 -48 17 -51 2C-52 -6 -40 -11 -20 -12.4', 262, between(t, 5, 5.7), 1.2, PINK);
                trace(g, 'M-48 0C-46 -15 46 -14 50 1C48 14 -44 14 -48 0', 236, between(t, 5.5, 6.1), 0.9, PINK);
              });
              const qed = pop(between(t, 6.1, 6.4));
              if (qed > 0.02) at(g, v.cx + Math.min(v.W * 0.32, 84), v.H * 0.3, () => { g.scale(3 - qed * 2, 3 - qed * 2); g.rotate(-0.16); g.globalAlpha *= Math.min(1, qed); g.translate(-17, -9); lay(g, thing(k, 'qed', 34, 18, (c) => { sketch(c, 'M1 1H33V17H1Z', PINK, { fill: PINK, much: 0.14, w: 1.6 }); word(c, 'Q.E.D.', 17, 9.4, 9.4, PINK, { max: 28 }); }, 0.6)); });
            }
            g.restore();
          }
          if (swept > 0 && t < 10.6) { g.save(); g.globalAlpha *= 0.1 * (1 - ease(between(t, 9.6, 10.6))); g.fillStyle = '#eef4f0'; for (let i = 0; i < 5; i++) { const y = (i + 0.5) * (v.H / 5) + Math.sin(i * 5) * 3; g.fillRect(-4, y - 4, Math.min(v.W + 8, swept + 4), 8.4); } g.restore(); }
          // Somebody rubbed out the car. Quick, from memory.
          const back = between(t, 8.5, 9.65);
          if (back > 0 && t < 9.75) at(g, v.cx - 33, v.H - 26 - 4.6, () => {
            const curve = 'M2 12C6 9 12 9 17 9C21 9 22 -8.6 27 -8.6H37C43 -8.6 43 9 48 9C54 9 60 9.6 63 14C65 17 65 21 64 24.4H1.6C0.6 20 0.6 15 2 12Z';
            trace(g, curve, 176, back * 1.4, 1.5, YELLOW);
            for (const x of [14, 51]) { const p = new Path2D(); p.arc(x, 26, 4.8, -1.5, -1.5 + TAU * between(back, 0.66, 0.92)); if (back > 0.66) line(g, p, 1.4, WHITE); }
            const a = -2.6 + back * TAU * 1.05;
            chalk(g, 32 + Math.cos(a) * 32, 8 + Math.sin(a) * 17, YELLOW, -0.8, 1.4);
          });
          g.globalAlpha = 1;
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          const x = this.sweep(v, t);
          if (t < this.wipe[0] || t > this.wipe[1]) return;
          // The eraser, which has a grudge.
          at(g, x, v.H * 0.52, () => {
            g.rotate(Math.PI / 2 + Math.sin(t * 22) * 0.08);
            g.translate(Math.sin(t * 22) * 5, 0);
            eraser(g, v.H / 17);
          });
          if (Math.random() < 0.8) bit(car, v, x - 18, Math.random() * v.H + 6, { vx: -20 - Math.random() * 40, vy: 10, fall: 40, life: 0.9, art: dust(v.unit, Math.floor(Math.random() * 3), WHITE), front: true });
        });
      },
    },

    // ---------- the sidewalk masterpiece ----------
    'body.sidewalk': {
      length: 11.6,
      rain: 7.4,
      start: (car) => { car.leapt = false; car.landed = false; car.wet = 0; },
      open: (t) => ease(between(t, 2.6, 3.6)) * (1 - ease(between(t, 9.2, 10.2))),
      koi(v, t) { const q = between(t, 4.5, 6.4); const x = mix(v.cx - Math.min(v.W * 0.36, 84), v.cx + Math.min(v.W * 0.36, 84), q); const h = v.H * 0.66; return { q, x, y: v.H - 6 - Math.sin(q * Math.PI) * h, a: Math.atan2(-Math.cos(q * Math.PI) * h * Math.PI, Math.min(v.W * 0.72, 168)) }; },
      step(car, t, dt, pose) {
        const on = this.open(t);
        pose.dy = Math.sin(t * 2.6) * 1.2 * on + 2 * on;
        pose.spin = Math.sin(t * 2.6 + 1) * 0.05 * on + (t > 2.5 && t < 3.6 ? Math.sin(t * 40) * 0.03 : 0);
        stage(car, (g, v) => {
          const f = this.koi(v, t);
          if (f.q > 0.02 && !car.leapt) { car.leapt = true; spill(car, v, f.x, v.H - 10, 30, 170, drop); }
          if (f.q >= 0.97 && !car.landed) { car.landed = true; spill(car, v, f.x, v.H - 10, 36, 180, drop); }
          if (f.q > 0.05 && f.q < 0.95 && Math.random() < 0.7) bit(car, v, f.x - 13, f.y + 13, { vx: (Math.random() - 0.5) * 30, vy: 10, fall: 180, life: 1, art: drop(v.unit, Math.floor(Math.random() * 3)), front: true });
        });
      },
      // Colours running down the board, once it's raining.
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.5, 11.6, 0.7);
          const k = fine(v);
          const open = this.open(t);
          const wash = between(t, this.rain + 0.4, 10);
          g.save();
          g.globalAlpha = on;
          // The pavement, going off to somewhere above the car.
          const f = g.createLinearGradient(0, 0, 0, v.H); f.addColorStop(0, '#6e6a7c'); f.addColorStop(1, '#b8b4be'); g.fillStyle = f; g.fillRect(0, -12, v.W, v.H + 12);
          const grit = baked('chalk.grit', 60, 60, Math.min(3, k), (c) => { c.beginPath(); c.rect(0, -9, 60, 78); c.clip(); const r = rng(3); for (let i = 0; i < 900; i++) { c.fillStyle = r() > 0.5 ? 'rgba(255, 255, 255, 0.2)' : 'rgba(40, 36, 56, 0.2)'; c.fill(oval(r() * 60, r() * 66 - 3, 0.12 + r() * 0.26)); } });
          for (let x = 0; x < v.W; x += 60) at(g, x, 0, () => lay(g, grit));
          const joins = new Path2D();
          const vy = -v.H * 1.3;
          for (let i = -30; i <= 30; i++) { const x = v.cx + i * 40 + 20; const tx = mix(x, v.cx, (v.H + 12) / (v.H - vy)); joins.moveTo(x, v.H); joins.lineTo(tx, -12); }
          for (const y of [0.1, 0.36, 0.7]) { joins.moveTo(0, v.H * y); joins.lineTo(v.W, v.H * y); }
          ink(g, joins, 0.8, 'rgba(66, 60, 82, 0.7)'); at(g, 0.4, 0.3, () => ink(g, joins, 0.3, 'rgba(255, 255, 255, 0.35)'));
          // The picture goes on first: big scribbles, a colour at a time.
          const fade = 1 - wash;
          const R = Math.min(v.W * 0.46, 128);
          const [cy, ry] = [v.H * 0.6, v.H * 0.39];
          if (fade > 0.01) {
            g.save();
            g.globalAlpha *= fade;
            for (let i = 0; i < 6; i++) {
              const q = between(t, 0.6 + i * 0.26, 1.3 + i * 0.26);
              if (!q) continue;
              const p = new Path2D();
              const [r0, n] = [1.12 - i * 0.03, 40];
              for (let a = 0; a <= n * q; a++) { const an = (a / n) * TAU - 1.2; const z = r0 + (a % 2 ? 0.07 : -0.06); p.lineTo(v.cx + Math.cos(an) * R * z, cy + Math.sin(an) * ry * z * 1.08); }
              ink(g, p, 3, stick(g, PASTEL[i], true));
              if (q < 1) { const an = q * TAU - 1.2; chalk(g, v.cx + Math.cos(an) * R * r0, cy + Math.sin(an) * ry * r0 * 1.08, PASTEL[i], -0.8, 1.6); }
            }
            g.restore();
          }
          const edge = (z, wob = 1) => { const p = new Path2D(); for (let i = 0; i <= 44; i++) { const a = (i / 44) * TAU; const j = 1 + (hash(i % 44, 8) - 0.5) * 0.14 * wob; p.lineTo(v.cx + Math.cos(a) * R * z * j, cy + Math.sin(a) * ry * z * j); } p.closePath(); return p; };
          if (open > 0.01) {
            const hole = edge(open);
            ink(g, hole, 3, 'rgba(40, 32, 60, 0.6)');
            inside(g, hole, () => {
              // Look down. No, don't.
              g.globalAlpha *= Math.max(0.0, fade);
              const deep = g.createRadialGradient(v.cx, cy + ry * 0.5, 4, v.cx, cy, R);
              for (const [c, q] of [['#0c3a7a', 0], ['#1a7ac0', 0.45], ['#38c0d8', 0.8], ['#8af0e0', 1]]) deep.addColorStop(q, c);
              g.fillStyle = deep; g.fillRect(v.cx - R * 1.2, cy - ry * 1.3, R * 2.4, ry * 2.8);
              for (let i = 0; i < 5; i++) { const x = v.cx - R * 0.8 + i * R * 0.4 + Math.sin(t + i) * 6; g.fillStyle = 'rgba(220, 255, 250, 0.13)'; g.fill(P(`M${x} ${cy - ry}h12l16 ${ry * 2.2}h-34Z`)); }
              // The ones who stayed in.
              for (let i = 0; i < 6; i++) { const d = i % 2 ? 1 : -1; const x = v.cx + d * (wrap(t * (9 + i * 3) + i * 47, R * 2) - R); at(g, x, cy - ry * 0.55 + i * ry * 0.24, () => { const z = 0.34 + (i % 3) * 0.1; g.scale(d * z, z); g.globalAlpha *= 0.85; this.fish(g, k, t + i * 2, i % 2 ? 'gold' : 'pale'); }); }
              for (let i = 0; i < 9; i++) { const y = cy - ry * 0.9 + i * ry * 0.22; const p = new Path2D(); for (let x = -R; x <= R; x += 7) p.lineTo(v.cx + x, y + Math.sin(x * 0.12 + t * 3 + i * 2) * 1.1); g.setLineDash([9 + i * 3, 21 - i]); ink(g, p, 0.7, stick(g, '#e8fffa')); g.setLineDash([]); }
              // The cut edge of the pavement: thickness is what sells it.
              at(g, 0, 5.6, () => { const wall = edge(open); ink(g, wall, 0.01, '#fff'); const ring = new Path2D(); ring.rect(v.cx - R * 1.4, cy - ry * 1.6, R * 2.8, ry * 3.2); ring.addPath(wall); g.fillStyle = '#5a4a5c'; g.fill(ring, 'evenodd'); g.save(); g.clip(ring, 'evenodd'); for (let i = 0; i < 46; i++) { const a = (i / 46) * TAU; ink(g, P(`M${v.cx + Math.cos(a) * R * 0.9} ${cy + Math.sin(a) * ry * 0.9 - 6}l${hash(i, 2) * 3} 14`), 0.6 + hash(i, 3), stick(g, i % 2 ? '#8a6a72' : '#3a2e44', true)); } g.restore(); ink(g, wall, 1, stick(g, '#c8fff0')); });
            });
            g.save(); g.globalAlpha *= Math.max(0, fade); ink(g, hole, 1.2, stick(g, '#fff6dc')); g.restore();
            // One slab stayed up. He's on it.
            if (fade > 0.02) { g.save(); g.globalAlpha *= fade; const w = v.wide * 0.62 + 6; const y = v.H - 1.4 - car.pose.dy; at(g, v.cx, y, () => { g.rotate(car.pose.spin * 0.6); g.fillStyle = 'rgba(8, 30, 70, 0.35)'; g.fill(oval(0, 10, w, 4)); ink(g, P(`M${-w} 0H${w}L${w - 4} 7L${w * 0.3} 11L${-w * 0.2} 8L${-w + 6} 9Z`), 1.4, '#3a2e44'); g.fillStyle = '#6a5668'; g.fill(P(`M${-w} 0H${w}L${w - 4} 7L${w * 0.3} 11L${-w * 0.2} 8L${-w + 6} 9Z`)); g.fillStyle = '#c4c0ca'; g.fill(P(`M${-w - 1} -2.6H${w + 1}V1H${-w - 1}Z`)); }); g.restore(); }
          }
          // Slabs going in.
          for (let i = 0; i < 12; i++) { const q = between(t, 2.6 + hash(i, 3) * 0.5, 3.7 + hash(i, 3) * 0.5); if (q <= 0 || q >= 1) continue; const x = v.cx + (hash(i, 1) - 0.5) * R * 1.7; at(g, x, cy + (hash(i, 2) - 0.5) * ry + q * q * 16, () => { const z = 1 - q; g.scale(z, z); g.rotate(q * 5 * (i % 2 ? 1 : -1)); ink(g, P('M-9 -5L8 -6L10 5L-7 6Z'), 1.2, '#3a2e44'); g.fillStyle = '#aaa6b4'; g.fill(P('M-9 -5L8 -6L10 5L-7 6Z')); }); }
          // All that work, off down the drain.
          if (wash > 0) for (let i = 0; i < v.W / 5; i++) { const x = i * 5 + hash(i, 1) * 4; const q = between(wash, hash(i, 2) * 0.5, 0.5 + hash(i, 2) * 0.5); if (!q) continue; const near = Math.abs(x - v.cx) < R * 1.15; if (!near) continue; g.save(); g.globalAlpha *= 0.75 * Math.sin(Math.min(1, q) * Math.PI); const y0 = v.H * hash(i, 3) * 0.6; ink(g, P(`M${x} ${y0}Q${x + 1.4} ${y0 + 10} ${x} ${y0 + q * v.H * 0.8}`), 1.6 + hash(i, 4) * 2, stick(g, PASTEL[i % 6], true)); g.restore(); }
          if (wash > 0.3) for (let i = 0; i < 7; i++) { g.save(); g.globalAlpha *= (wash - 0.3) * 0.7; const x = v.cx + (i - 3) * R * 0.3; g.fillStyle = PASTEL[i % 6]; g.fill(oval(x, v.H - 3 - (i % 3) * 4, 15 + (i % 3) * 5, 2.4)); g.fillStyle = 'rgba(255, 255, 255, 0.5)'; g.fill(oval(x - 4, v.H - 3.6 - (i % 3) * 4, 5, 0.6)); g.restore(); }
          if (t > this.rain - 0.4) { g.fillStyle = `rgba(40, 44, 80, ${0.3 * ease(between(t, this.rain - 0.4, this.rain + 0.6))})`; g.fillRect(0, -12, v.W, v.H + 12); }
          g.restore();
          this.jump(g, v, t, k, 0.5, on);
        });
      },
      // Drawn facing right, about 60 long. It's the good one.
      fish(g, k, t, kind) {
        const [body, spots, fin] = { gold: ['#ff8a3a', '#fff0d8', '#ffc86a'], pale: ['#fff4e4', '#ff5a3a', '#ffd8c0'] }[kind];
        const w = Math.sin(t * 9);
        // Tail first, then the body in one piece, then fins.
        at(g, -21, 0, () => { g.rotate(w * 0.34); g.translate(-21, -11); lay(g, thing(k, `koi.tail.${kind}`, 24, 22, (c) => { c.translate(21, 11); const d = 'M2 -2C-6 -4 -12 -12 -20 -8C-15 -5 -14 -2 -14 0C-14 2 -15 6 -20 9C-11 12 -6 4 2 2Z'; slate(c, d, '#3a2a5a', 0.7); rub(c, d, fin, 0.95); for (const y of [-6, -3, 0, 3, 6]) line(c, `M-1 ${y * 0.2}Q-9 ${y * 0.7} -16 ${y}`, 0.5, spots); line(c, d, 0.8, '#fff6dc'); })); });
        at(g, -26, -13, () => { g.transform(1, w * 0.04, 0, 1, 0, 0); lay(g, thing(k, `koi.body.${kind}`, 58, 26, (c) => {
          const d = 'M3 13C12 3 26 0.6 38 2C48 3.2 55 7.6 57 12.6C55.6 18 48 22.6 38 23.6C26 25 12 22 3 13Z';
          slate(c, d, '#3a2a5a', 0.9); rub(c, d, body, 1); rub(c, d, body, 0.6);
          inside(c, P(d), () => { for (const [x, y, rx, ry, a] of [[42, 6, 8, 5, 0.3], [24, 7, 7, 6, -0.2], [12, 13, 5, 4, 0], [32, 19, 6, 3, 0.2]]) rub(c, oval(x, y, rx, ry, a), spots, 1); rub(c, 'M2 16C20 24 40 24 58 14V28H2Z', '#a02a6a', 0.35); const sc = new Path2D(); for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) { const [x, y] = [8 + i * 3.6 + (j % 2) * 1.8, 3 + j * 3.2]; sc.moveTo(x, y); sc.quadraticCurveTo(x + 2.8, y + 1.6, x, y + 3.2); } line(c, sc, 0.4, '#8a3a4a'); rub(c, 'M10 7C22 1.6 36 1.6 46 5C36 4.6 22 5 10 7Z', '#ffffff', 0.8); });
          line(c, 'M44 5C41 10 41 17 44.6 21', 0.7, '#8a3a4a'); line(c, d, 0.9, '#fff6dc');
          c.fillStyle = '#fff'; c.fill(oval(50, 9.4, 2)); c.fillStyle = '#1c1430'; c.fill(oval(50.5, 9.5, 1.2)); c.fillStyle = '#fff'; c.fill(oval(50.9, 9, 0.4));
          line(c, 'M56.6 13.4Q54.6 15.6 52.6 14.6', 0.7, '#8a3a4a'); line(c, 'M55.4 15.4Q57 19 59.6 19.4M53.6 16Q54 20 56 21.6', 0.6, spots);
        }, 0.7)); });
        for (const [x, y, d] of [[8, 9, 0.5], [-6, 9, 0.3]]) at(g, x, y, () => { g.rotate(d + w * 0.3); g.translate(-15, -2); lay(g, thing(k, `koi.fin.${kind}`, 16, 15, (c) => { c.translate(15, 2); const q = 'M0 0C-2 6 -8 11 -14 12C-13 7 -10 1 -4 -1Z'; slate(c, q, '#3a2a5a', 0.6); rub(c, q, fin, 0.95); line(c, 'M-2 1Q-6 7 -12 10.6M-3 0Q-8 4 -12.6 8', 0.4, spots); line(c, q, 0.7, '#fff6dc'); })); });
        at(g, 0, -11, () => { g.transform(1, 0, w * 0.12, 1, 0, 0); g.translate(-11, -10); lay(g, thing(k, `koi.dorsal.${kind}`, 24, 12, (c) => { c.translate(11, 10); const q = 'M12 0C8 -8 0 -9 -8 -7C-7 -4 -8 -1 -10 1.4Z'; slate(c, q, '#3a2a5a', 0.6); rub(c, q, fin, 0.95); for (let i = 0; i < 4; i++) line(c, `M${8 - i * 4.6} 0L${3 - i * 3.6} -7`, 0.4, spots); line(c, q, 0.7, '#fff6dc'); })); });
      },
      jump(g, v, t, k, split, on) {
        const f = this.koi(v, t);
        if (f.q <= 0 || f.q >= 1) return;
        g.save();
        g.globalAlpha = on;
        g.beginPath(); g.rect(-20, -40, v.W + 40, v.H + 36); g.clip();
        at(g, f.x, f.y, () => { const z = Math.min(1.5, v.H / 46); g.rotate(f.a); g.scale(z, z); this.fish(g, Math.min(8, Math.ceil(k * z)), t, 'pale'); });
        g.restore();
      },
      over(car, t) {
        stage(car, (g, v) => {
          const k = fine(v);
          // Splashes.
          for (const at0 of [4.5, 6.4]) { const q = between(t, at0, at0 + 0.8); if (q <= 0 || q >= 1) continue; const x = v.cx + (at0 < 5 ? -1 : 1) * Math.min(v.W * 0.36, 84); g.save(); g.globalAlpha = 1 - q; for (let i = 0; i < 2; i++) line(g, oval(x, v.H - 7, (8 + i * 9) * (0.5 + q * 2), (2 + i * 2) * (0.5 + q)), 1, '#c8fff0'); g.restore(); }
          // And there it is.
          const wet = Math.min(ease(between(t, this.rain - 0.3, this.rain + 0.5)), 1 - ease(between(t, 10.2, 11)));
          if (wet > 0.02) {
            const p = new Path2D();
            for (let i = 0; i < v.W / 4; i++) { const y = wrap(hash(i, 1) * 90 + t * (110 + hash(i, 2) * 60), v.H + 24) - 14; const x = hash(i, 3) * (v.W + 20) - y * 0.12; p.moveTo(x, y); p.lineTo(x - 0.9, y + 5 + hash(i, 4) * 4); }
            g.save(); g.globalAlpha = wet * 0.8; ink(g, p, 0.55, '#c4e4ff'); g.restore();
            for (let i = 0; i < v.W / 14; i++) { const q = wrap(t * 2.4 + hash(i, 5), 1); const x = hash(i, 6 + Math.floor(t * 2.4 + hash(i, 5))) * v.W; g.save(); g.globalAlpha = wet * (1 - q); ink(g, oval(x, v.H - 1.6, q * 4, q * 1.1), 0.5, '#e4f4ff'); g.restore(); }
            // He came prepared.
            const u = pop(between(t, this.rain + 0.3, this.rain + 0.8)) * (1 - ease(between(t, 10.6, 11.1)));
            if (u > 0.02) at(g, v.cx - 1, v.H - 30 - car.pose.dy, () => { g.rotate(Math.sin(t * 2) * 0.08); g.scale(1, 1); ink(g, P('M0 6V-14'), 1.8, '#4c4a58'); ink(g, P('M0 6V-14'), 1, '#fff6dc'); at(g, 0, -14, () => { g.scale(0.3 + u * 0.7, u); g.translate(-22, -13); lay(g, thing(k, 'brolly', 44, 16, (c) => { const d = 'M1 14C3 -4 41 -4 43 14Q38.6 10.4 34.6 14Q28.4 10 22 14Q15.6 10 9.4 14Q5.4 10.4 1 14Z'; slate(c, d, '#4c4a58', 1); ['M1 14C2.4 4 10 0.6 22 0.4C14 3 10 8 9.4 14Q5.4 10.4 1 14Z', 'M22 0.4C14 3 10 8 9.4 14Q15.6 10 22 14Z', 'M22 0.4C30 3 34 8 34.6 14Q28.4 10 22 14Z', 'M43 14C41.6 4 34 0.6 22 0.4C30 3 34 8 34.6 14Q38.6 10.4 43 14Z'].forEach((q, i) => { rub(c, q, [PASTEL[0], PASTEL[2], PASTEL[3], PASTEL[4]][i], 1); line(c, q, 0.6, '#fff6dc'); }); }, 0.5)); }); });
          }
        });
      },
    },
  });

  // ---------- what the legendaries do all the time ----------
  Object.assign(Moves.always, {
    'body.equation'(car, dt) { drip(car, dt, 0.9 + car.speed * 8, (v) => { const i = Math.floor(Math.random() * 6); bit(car, v, v.cx - 42 + Math.random() * 12, v.H - 8 - Math.random() * 14 - car.y / car.world.S, { vx: car.v * 0.25 - 10, vy: 16, life: 1.5, art: baked(`chalk.sym.${i}`, 9, 9, v.unit, (c) => { slate(c, oval(4.5, 4.5, 3.4), 'rgba(44, 61, 58, 0.75)', 0.3); word(c, ['+', '÷', '=', 'x', '√', '7'][i], 4.5, 4.8, 6.4, [WHITE, PINK, YELLOW, BLUE, GREEN, ORANGE][i]); }) }); }); },
    'body.sidewalk'(car, dt) { drip(car, dt, 2 + car.speed * 16, (v) => { const i = Math.floor(Math.random() * 18); bit(car, v, v.cx - 44 + Math.random() * 12, v.H - 6 - Math.random() * 12 - car.y / car.world.S, { vx: car.v * 0.3 - 12, vy: 8, fall: 20, life: 1.2, art: dust(v.unit, i, PASTEL[i % 6]) }); }); },
  });
  void HAND; void GT;
})();
