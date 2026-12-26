// Signature moves for the woodblock cars. Same units as stylemoves.js: art pixels from the top left of
// the strip, with the road at y = H.
(() => {
  const { P, oval, ink, inside, hash, rng, wrap, TAU, at } = Styles.tools;
  const { stage, bit, ease, between, pop, hold, drip } = Moves.kit;
  const { baked, lay } = Styles;
  const { SUMI, PAPER, INDIGO, BLUE, PALE, RED, ROSE, GOLD, GREEN, MOSS, BROWN, TAN, grain, flat, key, block, cut, curl, cloud, seal, crest, bolt, drum, catfish, pine, house, walker, boat, sea, land, mist, reedman, CATFISH, COUPE } = Styles.print;
  const fine = (v) => Math.min(v.unit, 4);
  const mix = (a, b, t) => a + (b - a) * t;
  const thing = (k, id, w, h, draw) => cut(`big.${id}`, w, h, k, draw);
  const JP = '"Yu Mincho", "MS Mincho", "Hiragino Mincho ProN", "Noto Serif CJK JP", serif';

  const spray = (k, i) => baked(`print.spray.${i % 3}`, 5, 5, k, (c) => { c.translate(2.5, 2.5); block(c, oval(0, 0, 0.9 + (i % 3) * 0.35), PAPER, { w: 0.45, edge: 0.3 }); });
  const petal = (k, i) => baked(`print.leaf.${i % 8}`, 8, 8, k, (c) => { c.translate(4, 4); c.rotate(i * 0.8); block(c, 'M0 2.6L-1.6 2.8L-1.4 1.4L-3.4 1.2L-2.6 0.2L-3.6 -1.4L-1.9 -1.2L-1.6 -2.2L-0.8 -1.3L0 -3.8L0.8 -1.3L1.6 -2.2L1.9 -1.2L3.6 -1.4L2.6 0.2L3.4 1.2L1.4 1.4L1.6 2.8Z', [RED, '#e0702c', GOLD, '#a83020'][i % 4], { w: 0.45, edge: 0.4 }); });
  const clod = (k, i) => baked(`print.clod.${i % 4}`, 6, 6, k, (c) => { c.translate(3, 3); c.rotate(i); block(c, 'M-1.8 -0.6L-0.4 -1.8L1.6 -1L1.8 0.8L0 1.8L-1.6 1Z', ['#8a6a4a', '#a8845a', '#8a9098', BROWN][i % 4], { w: 0.5, edge: 0.3 }); });
  const spill = (car, v, x, y, n, speed, make, o = {}) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU;
      const q = speed * (0.35 + Math.random() * 0.65);
      bit(car, v, x - 13, y + 13, { vx: Math.cos(a) * q, vy: Math.sin(a) * q + speed * 0.5, fall: 210, life: 1.1 + Math.random() * 0.8, art: make(v.unit, Math.floor(Math.random() * 12)), front: true, ...o });
    }
  };
  // A sheet of paper across the strip, and ink wiped on from the top and bottom.
  const sheet = (g, v, on, base, [top, a], [low, b] = []) => {
    g.save();
    g.globalAlpha *= on;
    g.fillStyle = base; g.fillRect(0, -12, v.W, v.H + 12);
    const f = g.createLinearGradient(0, -6, 0, v.H * a); f.addColorStop(0, top); f.addColorStop(1, `${top}00`); g.fillStyle = f; g.fillRect(0, -12, v.W, v.H + 12);
    if (low) { const q = g.createLinearGradient(0, v.H, 0, v.H * (1 - b)); q.addColorStop(0, low); q.addColorStop(1, `${low}00`); g.fillStyle = q; g.fillRect(0, -12, v.W, v.H + 12); }
    g.fillStyle = grain(g, 'wood'); g.fillRect(0, -12, v.W, v.H + 12);
    g.restore();
  };
  // A strip that repeats, all the way over.
  const across = (g, v, img, w, y, off) => { for (let x = -wrap(off, w); x < v.W; x += w) at(g, x, y, () => lay(g, img)); };
  // Big brush words down the side, with a frame round them.
  const title = (g, v, x, y, z, text, color = RED) => {
    if (z < 0.02) return;
    at(g, x, y, () => {
      g.scale(z, z);
      const h = text.length * 11 + 7;
      g.translate(-8, -h / 2);
      lay(g, thing(fine(v), `title.${text}`, 16, h, (c) => { block(c, `M1 1H15V${h - 1}H1Z`, color, { w: 0.9, edge: 0.8 }); ink(c, P(`M2.4 2.4H13.6V${h - 2.4}H2.4Z`), 0.3, PAPER); c.fillStyle = PAPER; c.font = `bold 10px ${JP}`; c.textAlign = 'center'; c.textBaseline = 'middle'; [...text].forEach((l, i) => c.fillText(l, 8, 9 + i * 11)); }));
    });
  };

  Object.assign(Moves, {
    // ---------- the rolling wave ----------
    'body.rollingwave': {
      length: 7.8,
      start: (car) => (car.splashed = 0),
      ride: (t) => ease(between(t, 0.9, 1.9)) * (1 - ease(between(t, 6.3, 7.2))),
      step(car, t, dt, pose) {
        const on = this.ride(t);
        pose.dy = on * (10 + Math.sin(t * 2.5) * 8);
        pose.dx = on * Math.sin(t * 1.25) * 14;
        pose.spin = on * Math.cos(t * 2.5) * 0.17;
        if (car.splashed < 3 && t > [2.4, 4.4, 6.5][car.splashed]) { car.splashed++; stage(car, (g, v) => { for (const x of [0.25, 0.75]) spill(car, v, v.W * x, v.H * 0.45, 14, 150, spray); spill(car, v, v.cx, v.H - 12, 10, 120, spray); }); }
      },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.5, 7.8, 0.6);
          const k = fine(v);
          sheet(g, v, on, '#ead8b0', ['#8aa0a8', 0.8], ['#c8a880', 0.5]);
          g.globalAlpha = on;
          at(g, v.cx - Math.min(v.W * 0.26, 74), v.H * 0.36, () => { const z = pop(between(t, 0.3, 0.9)); g.scale(z, z); flat(g, oval(0, 0, 15), RED); });
          const lift = pop(between(t, 0.4, 1.3)) * (1 - ease(between(t, 6.8, 7.6)));
          // Three rows of them, each closer and worse than the last.
          for (const [i, [z, y, gap, sp, a, b]] of [[0.7, 25, 62, 9, '#7fa6b8', '#5a8aa8'], [1, 13, 92, -14, '#5a8aa8', BLUE], [1.32, 2, 128, 22, BLUE, INDIGO]].entries()) {
            const zz = z * Math.min(1.25, v.H / 52);
            for (let n = -1; n * gap < v.W + gap; n++) { const x = n * gap - wrap(t * sp + i * 30, gap); const rise = Math.sin(t * 1.9 + n * 2.1 + i) * 5; if (i === 2 && Math.abs(x + 30 * zz - v.cx) < v.wide * 0.5 + 12) continue; at(g, x, v.H + 8 - y * lift + (1 - lift) * 46 - rise, () => { g.transform(1, 0, Math.sin(t * 1.9 + n + i) * 0.07, 1, 0, 0); g.scale(zz * (sp < 0 ? -1 : 1), zz); if (sp < 0) g.translate(-62, 0); g.translate(0, -40); crest(g, Math.min(6, Math.ceil(k * zz)), `row${i}`, [a, b]); }); }
            if (i < 2) { for (let b2 = 0; b2 < 2; b2++) { const bx = wrap(b2 * v.W * 0.55 + t * (12 + i * 8) + i * 60, v.W + 50) - 25; at(g, bx, v.H + 5 - (y + 6) * lift + (1 - lift) * 40 - Math.sin(t * 1.9 + bx * 0.05) * 4, () => { g.rotate(Math.sin(t * 2.1 + b2 + i) * 0.26); g.scale(0.8 + i * 0.35, 0.8 + i * 0.35); g.translate(-13, -15); lay(g, boat(Math.min(6, k * 1.3 | 0 || 1))); }); } across(g, v, sea(k, `mv${i}`, a, b, 40), 24, v.H + 4 - (y - 1) * lift + (1 - lift) * 14, t * sp + 100); }
          }
          title(g, v, v.cx + Math.min(v.W * 0.4, 116), v.H * 0.42, Math.min(pop(between(t, 1.6, 2)), 1 - ease(between(t, 6.4, 6.8))), '大波', INDIGO);
          g.globalAlpha = 1;
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          const lift = pop(between(t, 0.5, 1.4)) * (1 - ease(between(t, 6.8, 7.6))) * hold(t, 0.5, 7.8, 0.6);
          if (lift > 0.02) across(g, v, sea(fine(v), 'front', INDIGO, '#0f2446', 30), 24, v.H + 6 - 13 * lift + Math.sin(t * 2.5 + 0.6) * 1.6, t * 34);
        });
      },
    },

    // ---------- the storm drums ----------
    'body.stormdrums': {
      length: 7.8,
      hits: [1.5, 2, 2.5, 2.75, 3, 3.75, 4.25, 4.75, 5, 5.25, 5.9],
      start: (car) => (car.struck = 0),
      step(car, t, dt, pose) {
        const up = ease(between(t, 0.5, 1.4)) * (1 - ease(between(t, 6.4, 7.3)));
        const last = this.hits.filter((h) => h <= t).pop();
        const shock = last ? Math.exp(-(t - last) * 9) : 0;
        pose.dy = up * (12 + Math.sin(t * 2) * 2) - shock * 3;
        pose.sx = 1 + shock * 0.07; pose.sy = 1 - shock * 0.08;
        if (car.struck < this.hits.length && t > this.hits[car.struck]) { car.struck++; if (car.struck === 11) stage(car, (g, v) => { for (const x of [0.2, 0.5, 0.8]) spill(car, v, v.W * x, v.H - 6, 10, 130, clod); }); }
      },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.5, 7.8, 0.6);
          const k = fine(v);
          const last = this.hits.filter((h) => h <= t).pop();
          const shock = last ? Math.exp(-(t - last) * 7) : 0;
          const n = this.hits.indexOf(last);
          sheet(g, v, on, '#7a8490', ['#181a30', 1.05], ['#4a5a6c', 0.4]);
          g.globalAlpha = on;
          // The bolt goes wherever he was looking.
          if (last && t - last < 0.32) for (let i = 0; i < (n === 10 ? 5 : 1); i++) {
            const x0 = v.W * (0.1 + 0.8 * hash(n * 3 + i, 4));
            const p = new Path2D(); const twig = new Path2D(); let [x, y] = [x0, -12];
            p.moveTo(x, y);
            for (let j = 0; j < 7; j++) { x += (hash(n + i * 7, j) - 0.5) * 22; y += (v.H + 8) / 7; p.lineTo(x, y); if (j === 2 || j === 4) { twig.moveTo(x, y); twig.lineTo(x + (hash(j, n) - 0.5) * 40, y + 12); twig.lineTo(x + (hash(j, n) - 0.5) * 52, y + 20); } }
            g.globalAlpha = on * Math.min(1, (0.32 - (t - last)) * 6);
            for (const [d, w] of [[twig, 1.4], [p, 2.8]]) { ink(g, d, w + 2.4, SUMI); ink(g, d, w + 0.8, GOLD); ink(g, d, w * 0.45, PAPER); }
            g.globalAlpha = on;
          }
          // Drums the size of houses, in a ring, and he's in the middle of it.
          const R = Math.min(v.H * 0.72, 46);
          const z0 = pop(between(t, 0.6, 1.3)) * (1 - ease(between(t, 6.7, 7.4)));
          const [cx, cy] = [v.cx, v.H * 0.66];
          if (z0 > 0.02) {
            for (const [w, c] of [[3.2, SUMI], [1.8, GOLD]]) ink(g, oval(cx, cy, R * 1.6 * z0, R * z0), w, c);
            for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + t * 0.24; const hit = n >= 0 && (n * 5) % 12 === i ? shock : 0; at(g, cx + Math.cos(a) * R * 1.6 * z0, cy + Math.sin(a) * R * z0, () => { const z = 1.5 * z0 * (1 + hit * 0.35); g.scale(z, z); g.translate(-7, -7); lay(g, drum(Math.min(7, Math.ceil(k * 1.6)))); }); if (hit > 0.05) for (const r of [12, 18]) ink(g, oval(cx + Math.cos(a) * R * 1.6, cy + Math.sin(a) * R, r * (1.6 - hit)), 0.7, `rgba(243, 232, 207, ${hit * on})`); }
          }
          for (let i = 0; i < v.W / 26 + 2; i++) { const z = 1.7 + hash(i, 1) * 0.9; at(g, wrap(i * 26 - t * (6 + hash(i, 2) * 5), v.W + 70) - 35, -2 + hash(i, 3) * 7 - (1 - between(t, 0.2, 1)) * 26, () => { g.scale(z, z); g.translate(-13, -6); lay(g, cloud(Math.ceil(k * 1.8), i % 2 ? '#3a4058' : '#565e76', 'dark')); }); }
          across(g, v, land(k, 'wetroad', 48, 10, [1.6, 2.8, 1, 2.4], '#3a4a50', [2, 10, '#1c2430']), 48, v.H - 6, 0);
          for (let i = 0; i < 6; i++) { const x = v.W + 20 - wrap((t - 0.6) * (46 + i * 4) + i * 52, v.W + 60); at(g, x, v.H - 5, () => { g.scale(-1.35, 1.35); reedman(g, 0, 0, { time: t }, i); }); }
          g.globalAlpha = 1;
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.5, 7.8, 0.6);
          const p = new Path2D();
          for (let i = 0; i < v.W / 2.6; i++) { const y = wrap(hash(i, 1) * 90 + t * (120 + hash(i, 2) * 70), v.H + 34) - 24; const x = hash(i, 3) * (v.W + 24) - y * 0.2; p.moveTo(x, y); p.lineTo(x - 3.2, y + 16); }
          ink(g, p, 0.3, `rgba(20, 18, 30, ${0.75 * on})`);
          const last = this.hits.filter((h) => h <= t).pop();
          if (last && t - last < 0.16) { g.fillStyle = `rgba(255, 244, 205, ${(1 - (t - last) / 0.16) * 0.42 * on})`; g.fillRect(0, -12, v.W, v.H + 12); }
          title(g, v, v.cx + Math.min(v.W * 0.4, 116), v.H * 0.46, Math.min(pop(between(t, 5.9, 6.2)), 1 - ease(between(t, 7, 7.3))), '雷', RED);
        });
      },
    },

    // ---------- the night pass ----------
    // Made the way they were: one block of wood for each colour, and a lot of care.
    'body.nightpass': {
      length: 12,
      stamps: [0.9, 1.7, 2.5, 3.3, 4.1], // line, sky, hills, moon, maples
      start: (car) => { car.pressed = 0; car.sealed = false; car.fall = 0; },
      step(car, t, dt, pose) {
        const drift = ease(between(t, 5, 5.8)) * (1 - ease(between(t, 9.4, 10)));
        const reach = Math.min(car.world.W / car.world.S * 0.32, 96);
        const q = between(t, 5, 10);
        pose.dx = Math.sin(q * TAU * 1.5) * reach * drift;
        pose.spin = Math.sin(q * TAU * 1.5 + 0.9) * -0.16 * drift;
        pose.dy = Math.abs(Math.sin(t * 14)) * 0.7 * drift;
        pose.sy = 1 - this.stamps.reduce((a, at0) => a + (t > at0 + 0.3 ? Math.exp(-(t - at0 - 0.3) * 12) * 0.12 : 0), 0);
        if (car.pressed < 5 && t > this.stamps[car.pressed] + 0.3) car.pressed++;
        if (drift > 0.4) { car.fall += dt * 16; stage(car, (g, v) => { while (car.fall > 1) { car.fall -= 1; bit(car, v, Math.random() * (v.W + 40) - 20, 4 + Math.random() * 10, { vx: 14 + Math.random() * 20, vy: -14 - Math.random() * 16, life: 3, art: petal(v.unit, Math.floor(Math.random() * 8)), front: Math.random() < 0.5 }); bit(car, v, v.cx + car.pose.dx - 44 * Math.sign(Math.cos(q * TAU * 1.5) || 1), v.H + 6, { vx: -20 + Math.random() * 40, vy: 16 + Math.random() * 14, life: 1.2, art: baked(`print.smoke.${Math.floor(Math.random() * 3)}`, 12, 11, v.unit, (c) => { c.translate(6, 5.5); block(c, 'M-4.4 2.6C-6 1 -4.4 -1.4 -2.6 -1C-2 -4 2.4 -4 3 -1C5.4 -0.8 5.4 2.6 3.4 2.6Z', PAPER, { w: 0.55, edge: 0.3 }); curl(c, 0.4, 0, 1.8, 0.4); }) }); } }); }
        if (t > 10.3 && !car.sealed) { car.sealed = true; stage(car, (g, v) => spill(car, v, v.cx + Math.min(v.W * 0.4, 116), v.H * 0.44, 12, 110, petal)); }
      },
      // Each layer, as printed so far. up: 0 is not yet, 1 is on the paper.
      sky(g, v) { const f = g.createLinearGradient(0, -12, 0, v.H); f.addColorStop(0, '#141c3c'); f.addColorStop(0.55, '#3f6490'); f.addColorStop(1, '#8ab0c0'); g.fillStyle = f; g.fillRect(0, -12, v.W, v.H + 12); g.fillStyle = grain(g, 'wood'); g.fillRect(0, -12, v.W, v.H + 12); for (let i = 0; i < v.W / 6; i++) { g.fillStyle = PAPER; g.fill(oval(hash(i, 1) * v.W, hash(i, 2) * v.H * 0.5 - 6, 0.25 + hash(i, 3) * 0.35)); } },
      ridges: [[0.44, 0.2, 7, 31], [0.6, 0.14, 11, 23], [0.78, 0.1, 17, 17]],
      ridge(v, i) { const [y, h, a, b] = this.ridges[i]; let d = `M-4 ${v.H + 6}`; for (let x = -4; x <= v.W + 6; x += 6) d += `L${x} ${(v.H * (y + Math.sin(x / a + i * 2) * h * 0.4 + Math.sin(x / b + i) * h * 0.6)).toFixed(1)}`; return P(`${d}L${v.W + 6} ${v.H + 6}Z`); },
      road(v) { let d = ''; for (let x = -8; x <= v.W + 8; x += 5) d += `${d ? 'L' : 'M'}${x} ${(v.H * 0.72 + Math.sin(x * 0.045) * v.H * 0.11 + Math.sin(x * 0.11) * 1.6).toFixed(1)}`; return P(d); },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.4, 12, 0.7);
          const k = fine(v);
          const down = (i) => (t > this.stamps[i] + 0.3 ? 1 : 0);
          const settle = (i) => 1 + 0.5 * Math.exp(-Math.max(0, t - this.stamps[i] - 0.3) * 5); // wet ink is brighter
          void settle;
          g.globalAlpha = on;
          // Clean paper, unrolled from the left.
          const w = ease(between(t, 0.1, 0.8)) * (v.W + 10);
          g.save();
          g.beginPath(); g.rect(-4, -14, w, v.H + 20); g.clip();
          g.fillStyle = PAPER; g.fillRect(0, -12, v.W, v.H + 12); g.fillStyle = grain(g, 'paper'); g.fillRect(0, -12, v.W, v.H + 12);
          const r = rng(5); for (let i = 0; i < v.W / 5; i++) { const [x, y, a] = [r() * v.W, r() * v.H, r() * 3]; ink(g, P(`M${x} ${y}q${Math.cos(a) * 2} ${Math.sin(a) * 2} ${Math.cos(a) * 5} ${Math.sin(a) * 4}`), 0.16, 'rgba(130, 95, 50, 0.4)'); }
          if (down(1)) this.sky(g, v);
          if (down(3)) { at(g, v.cx + Math.min(v.W * 0.2, 58), v.H * 0.27, () => { g.fillStyle = Styles.tools.glow(g, 0, 0, 30, 'rgba(255, 240, 190, 0.5)', 'rgba(255, 230, 170, 0)'); g.fill(oval(0, 0, 30)); flat(g, oval(0, 0, 13), '#f8e8b4', { fade: [0, 14, '#e8b860'] }); }); }
          const rs = [0, 1, 2].map((i) => this.ridge(v, i));
          const road = this.road(v);
          rs.forEach((p, i) => { if (down(2)) { flat(g, p, ['#3a5f84', '#284a68', '#1c3448'][i], { fade: [v.H * this.ridges[i][0], v.H * (this.ridges[i][0] + 0.5), ['#7fa4b4', '#4a7288', '#2c4c58'][i]] }); } if (i === 1) { if (down(2)) { ink(g, road, 6.4, SUMI); ink(g, road, 5, '#c8b48a'); } else if (down(0)) { ink(g, road, 5.6, SUMI); ink(g, road, 4.6, PAPER); } } if (down(0)) key(g, p, i === 2 ? 0.8 : 0.55); });
          if (down(0)) { ink(g, oval(v.cx + Math.min(v.W * 0.2, 58), v.H * 0.27, 13), 0.6, SUMI); }
          // Maples and pines along the front.
          const n = Math.ceil(v.W / 44);
          for (let i = 0; i < n; i++) { const x = i * 44 + 16; if (Math.abs(x - v.cx) < 34) continue; if (down(4)) at(g, x, v.H + 2, () => { g.scale(1.2, 1.2); g.translate(-15, -34); if (i % 2) lay(g, pine(k, i % 4 === 1 ? 1 : 0)); else lay(g, thing(k, 'maple', 32, 36, (c) => { key(c, 'M16 36C17 28 13 24 15 16M15.6 22C20 19 23 16 24 11M15 19C11 17 9 14 7 11', 2.2, BROWN); for (const [mx, my, q] of [[8, 9, 6.6], [17, 6, 7.4], [25, 10, 6.2], [13, 15, 5]]) { const d = new Path2D(); for (let j = 0; j < 9; j++) { const a = (j / 9) * TAU; d.addPath(oval(mx + Math.cos(a) * q * 0.62, my + Math.sin(a) * q * 0.44, q * 0.36)); } d.addPath(oval(mx, my, q * 0.7, q * 0.5)); ink(c, d, 1.1, SUMI); c.fillStyle = mx > 16 ? RED : '#d8602c'; c.fill(d); c.fillStyle = grain(c, 'wood'); c.fill(d); for (let j = 0; j < 9; j++) { c.fillStyle = j % 3 ? GOLD : '#8a2418'; c.fill(oval(mx + (hash(j, mx) - 0.5) * q * 1.6, my + (hash(j, my) - 0.5) * q, 0.5)); } } })); }); else if (down(0)) { g.save(); g.globalAlpha *= 0.55; key(g, `M${x} ${v.H}q-2 -12 1 -22M${x - 7} ${v.H - 24}q8 -9 16 0`, 0.7); g.restore(); } }
          g.restore();
          if (t < 1) { at(g, w, 0, () => { ink(g, P(`M0 -12V${v.H + 4}`), 5, SUMI); ink(g, P(`M0 -12V${v.H + 4}`), 3.8, '#e4d4b0'); }); }
          // Somebody else is on the road, further up.
          const other = between(t, 5.4, 9.6);
          if (other > 0 && other < 1) { const x = mix(v.W + 10, -10, other); const y = v.H * 0.72 + Math.sin(x * 0.045) * v.H * 0.11 + Math.sin(x * 0.11) * 1.6 - 1.6; g.fillStyle = Styles.tools.glow(g, x, y, 12, 'rgba(255, 226, 150, 0.85)', 'rgba(255, 210, 110, 0)'); g.fill(oval(x, y, 12)); at(g, x, y, () => { block(g, 'M-5 1.6C-5 -0.4 -3 -0.8 -1.6 -1C-0.4 -3 2 -3 3 -1C5 -0.8 5.6 0.4 5.2 1.6Z', RED, { w: 0.5, edge: 0.3 }); }); }
          // And here come the blocks. Each lands, and is peeled off again.
          for (const [i, at0] of this.stamps.entries()) {
            const q = between(t, at0 - 0.14, at0 + 0.74);
            if (q <= 0 || q >= 1) continue;
            const [fall, off] = [ease(between(q, 0, 0.42)), ease(between(q, 0.55, 1))];
            const y = -v.H * 1.2 * (1 - fall) - off * v.H * 1.35;
            at(g, 0, y, () => { const col = [SUMI, INDIGO, MOSS, GOLD, RED][i]; g.fillStyle = 'rgba(0, 0, 0, 0.3)'; g.fillRect(0, v.H, v.W, 5); g.fillStyle = '#b8844e'; g.fillRect(-2, -14, v.W + 4, v.H + 16); g.fillStyle = grain(g, 'wood'); for (let m = 0; m < 3; m++) g.fillRect(-2, -14, v.W + 4, v.H + 16); g.save(); g.globalAlpha *= 0.8; g.fillStyle = col; g.fillRect(6, -6, v.W - 12, v.H + 2); g.fillStyle = grain(g, 'wood'); g.fillRect(6, -6, v.W - 12, v.H + 2); g.restore(); for (const [m, p] of [this.ridge(v, 0), this.ridge(v, 1), this.ridge(v, 2)].entries()) { void m; ink(g, p, 1.6, 'rgba(255, 236, 200, 0.35)'); } ink(g, P(`M-2 ${v.H + 1.4}H${v.W + 2}`), 2, '#7a4a28'); });
          }
          g.globalAlpha = 1;
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.4, 12, 0.7);
          for (const at0 of this.stamps) { const q = between(t, at0 + 0.24, at0 + 0.44); if (q > 0 && q < 1) { g.fillStyle = `rgba(243, 232, 207, ${(1 - q) * 0.22})`; g.fillRect(0, -12, v.W, v.H + 12); } }
          title(g, v, v.cx - Math.min(v.W * 0.41, 118), v.H * 0.46, Math.min(pop(between(t, 5, 5.4)), on), '夜峠', INDIGO);
          // Signed.
          const q = between(t, 9.95, 10.3);
          if (q > 0 && on > 0.02) at(g, v.cx + Math.min(v.W * 0.4, 116), v.H * 0.44, () => { g.globalAlpha = on * Math.min(1, q * 3); const z = mix(7, 3.2, ease(q)); g.scale(z, z); g.rotate(-0.06); seal(g, 0, 0, 1); g.globalAlpha = 1; });
        });
      },
    },

    // ---------- the earthshaker ----------
    'body.catfish': {
      length: 12,
      wake: 2.3, stone: 8.1,
      start: (car) => { car.boulder = false; car.crumbs = 0; },
      quake: (t) => ease(between(t, 2.3, 3.2)) * (1 - ease(between(t, 7.9, 8.4))),
      // How high the ground is under x, now.
      swell(v, x, t) { const q = this.quake(t); return (Math.sin(x * 0.045 - t * 6) * 6.4 + Math.sin(x * 0.1 - t * 9.5) * 1.6) * q; },
      step(car, t, dt, pose) {
        stage(car, (g, v) => {
          pose.dy = Math.max(-1, this.swell(v, v.cx, t) + this.quake(t) * 6);
          pose.spin = this.quake(t) * -Math.cos(v.cx * 0.045 - t * 6) * 0.24;
          if (this.quake(t) > 0.5) { car.crumbs += dt * 26; while (car.crumbs > 1) { car.crumbs -= 1; bit(car, v, Math.random() * v.W - 13, v.H - 4 + Math.random() * 6, { vx: (Math.random() - 0.5) * 50, vy: 60 + Math.random() * 90, fall: 260, life: 1.1, art: clod(v.unit, Math.floor(Math.random() * 4)), front: Math.random() < 0.5 }); } }
          if (t > this.stone && !car.boulder) { car.boulder = true; spill(car, v, v.cx + Math.min(v.W * 0.26, 74), v.H - 12, 26, 170, clod); }
        });
        if (t > this.stone && t < this.stone + 0.5) pose.dy += Math.sin(between(t, this.stone, this.stone + 0.5) * Math.PI) * 12;
      },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.5, 12, 0.7);
          const k = fine(v);
          const q = this.quake(t);
          sheet(g, v, on, '#efdcb4', ['#6f9aa8', 0.7], ['#d8a878', 0.5]);
          g.globalAlpha = on;
          for (let i = 0; i < 4; i++) at(g, wrap(i * v.W / 3.4 + t * 3, v.W + 60) - 30, 4 + (i % 2) * 7, () => { g.scale(1.3, 1.3); g.translate(-13, -6); lay(g, cloud(Math.ceil(k * 1.3))); });
          across(g, v, land(k, 'distant', 64, 26, [9, 2, 11, 4], '#9ab4b0', [2, 24, PAPER]), 64, v.H * 0.36, 0);
          const floor = v.H * 0.62;
          const rise = pop(between(t, 0.3, 0.9)) * on;
          // The street. Tidy, to begin with.
          const n = Math.ceil(v.W / 30);
          for (let i = 0; i < n; i++) { const x = i * 30 + 15; const up = this.swell(v, x, t); const hop = q * Math.max(0, Math.sin(t * 12 + i * 2)) * 4; const lean = q * -Math.cos(x * 0.045 - t * 6) * 0.3; at(g, x, floor + 2 - up - hop + (1 - rise) * 30, () => { g.rotate(lean); g.scale(1.12, 1.12 * (1 + q * Math.sin(t * 12 + i * 2) * 0.05)); g.translate(-13, -22); lay(g, house(k, i % 3)); }); }
          for (let i = 0; i < n; i++) { const go = t < this.wake ? 4 : t < 8.6 ? 34 : 5; void go; const x = wrap(i * 41 + (t < this.wake ? t * 5 : 11.5 + (Math.min(t, 8.4) - this.wake) * (i % 2 ? 38 : -34) + Math.max(0, t - 8.4) * 5), v.W + 20) - 10; const up = this.swell(v, x, t); const fast = q > 0.3; at(g, x, floor + 5 - up - (fast ? Math.abs(Math.sin(t * 13 + i)) * 4 : 0) + (1 - rise) * 20, () => { g.scale(fast && !(i % 2) ? -0.86 : 0.86, 0.86); g.rotate(fast ? Math.sin(t * 13 + i) * 0.3 : 0); g.translate(-7, -22); lay(g, walker(k, i)); }); }
          // The ground, which was only ever resting on something.
          const top = new Path2D(); top.moveTo(-4, v.H + 8); const line = new Path2D();
          for (let x = -4; x <= v.W + 6; x += 5) { const y = floor + 3 - this.swell(v, x, t) + (1 - rise) * 24; top.lineTo(x, y); line.lineTo(x, y); }
          top.lineTo(v.W + 6, v.H + 8); top.closePath();
          flat(g, top, '#7a5238', { fade: [floor, v.H + 6, '#33201a'] });
          inside(g, top, () => { for (let i = 0; i < v.W / 9; i++) { const x = hash(i, 1) * v.W; const y = floor + 9 + hash(i, 2) * (v.H - floor - 6) - this.swell(v, x, t); block(g, oval(x, y, 1 + hash(i, 3) * 1.6, 0.8 + hash(i, 4)), i % 3 ? '#a8845a' : '#8a9098', { w: 0.35, edge: 0 }); }
            // There he is. All of him.
            const wake = ease(between(t, 1.4, 2.6)) * (1 - ease(between(t, 9.4, 10.6)));
            if (wake > 0.01) {
              const thrash = q * 1;
              const z = Math.min(v.W / 92, 3.6);
              at(g, v.cx + Math.sin(t * 6) * thrash * 7, v.H + 4 + (1 - wake) * 34 - z * 6.4 + (t > this.stone ? 5 * Math.exp(-(t - this.stone) * 3) + 3 : 0), () => {
                g.rotate(Math.sin(t * 6 + 1) * thrash * 0.05);
                g.scale(z, z * 0.92);
                g.translate(-36, -8);
                const s = { time: t * (1 + thrash * 1.6), speed: thrash * 0.4, look: 0.6, mood: 'ok' };
                at(g, 6, 13, () => { g.rotate(Math.sin(t * (2 + thrash * 5)) * (0.16 + thrash * 0.2)); block(g, 'M2 -3C-4 -4 -8 -8 -13 -9.6C-11 -5 -11 -2 -12.6 1C-11 3 -10.6 7 -12 10C-7 8 -3 4 2 4Z', '#4a4a62', { w: 0.7, edge: 0.4 }); });
                catfish(g, s, Math.min(8, Math.ceil(k * z)), { open: t < this.stone ? thrash * (0.5 + 0.5 * Math.sin(t * 5)) * 0.9 : 0, eyes: t > this.stone + 0.1 ? 0 : t < 1.9 ? 0 : 1 });
              });
            }
          });
          key(g, line, 1.1);
          const grass = new Path2D(); for (let x = 2; x < v.W; x += 4.4) { const y = floor + 3 - this.swell(v, x, t) + (1 - rise) * 24; grass.moveTo(x, y); grass.lineTo(x + 0.6, y - 2.2); grass.moveTo(x + 1.6, y); grass.lineTo(x + 2.6, y - 1.6); } ink(g, grass, 0.7, MOSS);
          // The stone. It's his job to sit there, and it was moved.
          const f = between(t, this.stone - 0.55, this.stone);
          if (f > 0) { const x = v.cx + Math.min(v.W * 0.26, 74); const gone = ease(between(t, 10.6, 11.2)); at(g, x, mix(-46, v.H - 15, f * f) + gone * 34, () => { g.rotate((1 - f) * 0.5); g.scale(1.15, 1.15); g.translate(-15, -13); lay(g, thing(k, 'stone', 30, 26, (c) => { block(c, 'M3 23C0 16 3 6 10 3C18 -0.6 27 4 28.4 12C29.4 18 28 23 25 24.6C18 26 7 26 3 23Z', '#8a9098', { w: 1, fade: [4, 25, '#4a5260'] }); key(c, 'M9 8L13 6M21 8L24 13M6 17L9 20', 0.5); ink(c, P('M1.4 13C9 17 21 17 28.8 12.6'), 2.8, SUMI); ink(c, P('M1.4 13C9 17 21 17 28.8 12.6'), 1.7, TAN); for (const px of [8, 15, 22]) { const d = `M${px} 15.4l-1.6 2.4h1.6l-1.6 3`; ink(c, P(d), 1.7, SUMI); ink(c, P(d), 1, PAPER); } })); }); }
          if (t > this.stone && t < this.stone + 0.7) { const e = between(t, this.stone, this.stone + 0.7); for (const r of [1, 1.6]) ink(g, P(`M${v.cx - e * v.W * 0.5 * r} ${v.H - 2}Q${v.cx} ${v.H - 30 * (1 - e)} ${v.cx + e * v.W * 0.5 * r} ${v.H - 2}`), 1.4, `rgba(243, 232, 207, ${(1 - e) * on})`); }
          g.globalAlpha = 1;
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.5, 12, 0.7);
          title(g, v, v.cx - Math.min(v.W * 0.41, 118), v.H * 0.44, Math.min(pop(between(t, 3, 3.4)), 1 - ease(between(t, 7.6, 7.9))) * (1 + this.quake(t) * Math.sin(t * 40) * 0.04), '地震', BROWN);
          // Shhh.
          const z = between(t, 8.9, 10.8);
          if (z > 0 && z < 1) for (let i = 0; i < 3; i++) { const q = wrap(z * 1.6 + i / 3, 1); g.save(); g.globalAlpha = Math.min(1, (1 - q) * 2.4, q * 5) * on; at(g, v.cx + Math.min(v.W * 0.12, 34) + q * 26, v.H * 0.66 - q * 26, () => { g.rotate(-0.1 + q * 0.3); g.font = `bold ${7 + q * 7}px Georgia, serif`; g.lineJoin = 'round'; g.lineWidth = 2.4; g.strokeStyle = PAPER; g.strokeText('z', 0, 0); g.fillStyle = SUMI; g.fillText('z', 0, 0); }); g.restore(); }
        });
      },
    },
  });

  // ---------- what the legendaries do all the time ----------
  Object.assign(Moves.always, {
    'body.nightpass'(car, dt) { drip(car, dt, 1 + car.speed * 9, (v) => bit(car, v, v.cx - 40 + Math.random() * 20, v.H - 12 - Math.random() * 14 - car.y / car.world.S, { vx: car.v * 0.25 - 12, vy: 18, fall: 40, life: 1.6, art: petal(v.unit, Math.floor(Math.random() * 8)) })); },
    'body.catfish'(car, dt) { drip(car, dt, 0.8 + car.speed * 9, (v) => bit(car, v, v.cx - 34 + Math.random() * 50, v.H + 6 - car.y / car.world.S, { vx: car.v * 0.3 + (Math.random() - 0.5) * 30, vy: 60 + Math.random() * 40, fall: 240, life: 0.8, art: clod(v.unit, Math.floor(Math.random() * 4)) })); },
  });
  void INDIGO; void PALE; void ROSE; void GREEN; void mist; void CATFISH; void COUPE; void bolt; void BLUE;
})();
