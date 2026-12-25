// Signature moves for the stained glass cars. Same units as stylemoves.js: art pixels from the top left
// of the strip, with the road at y = H.
(() => {
  const { P, oval, inside, hash, wrap, TAU, at } = Styles.tools;
  const { stage, bit, ease, between, pop, hold, drip } = Moves.kit;
  const { baked, lay, critters } = Styles;
  const { pane, lead, cut, poly, round, glaze, css, shade, hex, feather, horse, JEWELS, LEAD, BRASS } = Styles.glass;

  const pool = (g, x, y, r, color, a) => at(g, x, y, () => {
    const lit = g.createRadialGradient(0, 0, 0, 0, 0, r);
    lit.addColorStop(0, css(shade(color, 1.4), a));
    lit.addColorStop(1, css(hex(color), 0));
    g.scale(1, 0.18);
    g.fillStyle = lit;
    g.fill(oval(0, 0, r));
  });
  const glow = (g, x, y, r, color, a) => {
    const lit = g.createRadialGradient(x, y, 0, x, y, r);
    lit.addColorStop(0, css(shade(color, 1.5), a));
    lit.addColorStop(1, css(hex(color), 0));
    g.fillStyle = lit;
    g.fill(oval(x, y, r));
  };
  // A sliver of colour, spinning away.
  const shard = (k, i) => baked(`glass.shard.${i % 14}`, 8, 8, k, (c) => {
    c.translate(4, 4);
    c.rotate(i * 1.7);
    glaze(c, [cut(['M-2.6 1L0 -2.8L2.6 0.6L0.4 2.6Z', 'M-2.2 -1.6L2.4 -1L0.6 2.6Z'][i % 2], JEWELS[i % 7])], { wide: 0.45, soft: false });
  });
  const shards = (car, v, x, y, n, speed) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU;
      const q = speed * (0.4 + Math.random() * 0.6);
      bit(car, v, x - 13, y + 13, { vx: Math.cos(a) * q, vy: Math.sin(a) * q + speed * 0.3, fall: 230, life: 1.2 + Math.random() * 0.5, art: shard(v.unit, Math.floor(Math.random() * 14)), front: true });
    }
  };
  const animals = Items.DRIVERS.map((d) => d.id);
  const face = (g, who, x, y, look = 0, mood = 'ok') => (who === 'frog' ? Styles.STYLES.leaded.frog(g, x, y, look, mood) : critters('leaded', g, who, x, y, look, mood));

  // ---------- the rose window ----------
  // Rings of the great window, from the middle out: how many, how far, and one piece of each, drawn pointing up.
  const RINGS = [
    [1, 0, 0.2, (c) => glaze(c, [round(0, 0, 6.4, 6.4, '#ffd45a'), round(0, 0, 3, 3, '#d3202f')], { wide: 0.8 })],
    [12, 14.6, 0.5, (c, i) => glaze(c, [cut('M0 8Q-4.6 -1 0 -7.6Q4.6 -1 0 8Z', ['#1c55c4', '#d3202f'][i % 2]), round(0, -1.6, 1.4, 1.8, '#ffd45a')], { wide: 0.75 })],
    [12, 25.6, 0.9, (c, i) => glaze(c, [round(0, 0, 4.7, 4.7, ['#12924f', '#7a2bb0'][i % 2]), ...[0, 1, 2, 3].map((q) => round(Math.cos(q * TAU / 4) * 2, Math.sin(q * TAU / 4) * 2, 1.6, 1.6, ['#ffd45a', '#8fe0f0'][i % 2]))], { wide: 0.65 })],
    [24, 35.4, 1.3, (c, i) => glaze(c, [cut('M-4 4.4Q-4.8 -1.6 0 -4.8Q4.8 -1.6 4 4.4Q0 2.8 -4 4.4Z', ['#d3202f', '#f2a516', '#1c55c4'][i % 3])], { wide: 0.75 })],
  ];
  const pieceOf = (k, r, i) => baked(`rose.piece.${r}.${i % (r === 3 ? 3 : 2)}`, 16, 18, k, (c) => { c.translate(8, 9); RINGS[r][3](c, i); });
  // What the pieces are set into: a disc of darker glass.
  const disc = (k) => baked('rose.disc', 84, 84, k, (c) => {
    c.translate(42, 42);
    const wedge = (i, n, r0, r1, color) => {
      const [a, b] = [((i - 0.5) / n) * TAU, ((i + 0.5) / n) * TAU];
      return poly([[a, r0], [a, r1], [(a + b) / 2, r1], [b, r1], [b, r0]].map(([t, r]) => [Math.cos(t) * r, Math.sin(t) * r]), color);
    };
    const list = [];
    for (let i = 0; i < 12; i++) list.push(wedge(i, 12, 2, 20.6, ['#f2a516', '#e8861a'][i % 2]));
    for (let i = 0; i < 24; i++) list.push(wedge(i, 24, 20.4, 30.6, ['#1a3f9a', '#3a2a90', '#1c55c4'][i % 3]), wedge(i, 24, 30.6, 40.4, ['#0f5f6a', '#12506a'][i % 2]));
    glaze(c, list, { shape: oval(0, 0, 40.4), wide: 0.6, rim: 0 });
  });
  const greatRose = (k) => baked('rose.great', 84, 84, k, (c) => {
    lay(c, disc(k));
    c.translate(42, 42);
    RINGS.forEach(([n, far], r) => { for (let i = 0; i < n; i++) { c.save(); c.rotate((i / n) * TAU); c.translate(-8, -far - 9); lay(c, pieceOf(k, r, i)); c.restore(); } });
    lead(c, oval(0, 0, 40.4), 2);
    lead(c, oval(0, 0, 20.4), 0.9);
  });
  Object.assign(Moves, {
    'body.rosewindow': {
      length: 5.6,
      step(car, t, dt, pose) {
        const on = hold(t, 0.8, 5.6, 0.7);
        pose.dy = on * (5 + Math.sin(t * 2.4) * 2);
        if (t > 4.7 && !car.boomed) {
          car.boomed = true;
          stage(car, (g, v) => { for (let i = 0; i < 5; i++) shards(car, v, v.cx + (i - 2) * 17, v.H * 0.5, 7, 150); });
        }
      },
      start: (car) => (car.boomed = false),
      under(car, t) {
        stage(car, (g, v) => {
          const fit = Math.min(1, (v.H - 4) / 84);
          const y = v.H - 43 * fit;
          const on = hold(t, 0.6, 5.5, 0.8);
          const sun = hold(t, 2.2, 5.3, 0.8) * between(t, 1.4, 2.4);
          g.fillStyle = `rgba(20, 16, 44, ${on * 0.5})`; // it needs a little dark to shine in
          g.fillRect(0, 0, v.W, v.H);
          glow(g, v.cx, y, 90 * fit, '#ffd45a', 0.5 * on + sun * 0.3);
          // Light coming through it, all the way down the road.
          for (let i = 0; i < 14; i++) {
            const a = (i / 14) * TAU + t * 0.24;
            const c = JEWELS[i % 7];
            const beam = g.createRadialGradient(v.cx, y, 30 * fit, v.cx, y, 190);
            beam.addColorStop(0, css(shade(c, 1.3), sun * 0.6));
            beam.addColorStop(1, css(hex(c), 0));
            g.fillStyle = beam;
            g.fill(P(`M${v.cx} ${y}L${v.cx + Math.cos(a) * 260} ${y + Math.sin(a) * 260}L${v.cx + Math.cos(a + 0.26) * 260} ${y + Math.sin(a + 0.26) * 260}Z`));
          }
          for (let i = 0; i < Math.ceil(v.W / 30); i++) {
            const x = wrap(i * 30 + t * 16, v.W + 30) - 15;
            const near = ease(between(t, 1.5 + Math.abs(x - v.cx) * 0.004, 2.1 + Math.abs(x - v.cx) * 0.004));
            pool(g, x, v.H - 1, 19, JEWELS[i % 7], 0.9 * near * sun);
          }
          at(g, v.cx, y, () => {
            g.scale(fit, fit);
            g.rotate(ease(t / 5.6) * 1.5);
            const set = Math.min(ease(between(t, 1.5, 2.1)), 1 - between(t, 4.7, 4.85));
            if (set > 0) { g.globalAlpha = set; at(g, -42, -42, () => lay(g, disc(v.unit))); g.globalAlpha = 1; }
            RINGS.forEach(([n, far, from], r) => {
              for (let i = 0; i < n; i++) {
                const k = Math.min(pop(between(t, from + (i / n) * 0.55, from + (i / n) * 0.55 + 0.3)), t > 4.7 ? 1 - between(t, 4.7, 4.95) : 1);
                if (k < 0.24) continue;
                const img = pieceOf(v.unit, r, i);
                at(g, 0, 0, () => {
                  g.rotate((i / n) * TAU);
                  g.translate(0, -far * (1 + (1 - Math.min(1, k)) * 0.7));
                  g.scale(k, k);
                  g.translate(-8, -9);
                  lay(g, img);
                });
                // Every piece takes its turn to be the brightest.
                const v2 = Math.max(0, Math.sin(t * 5 - i * (TAU / n) * 2 - r)) ** 5 * Math.min(1, k);
                if (v2 > 0.05) at(g, 0, 0, () => { g.rotate((i / n) * TAU); glow(g, 0, -far, 5, '#fff0b0', v2 * 0.8); });
              }
            });
            const rim = Math.min(ease(between(t, 1.7, 2.2)), 1 - between(t, 4.7, 4.9));
            if (rim > 0) { g.globalAlpha = rim; lead(g, oval(0, 0, 40.4), 1.8); lead(g, oval(0, 0, 20.4), 0.9); g.globalAlpha = 1; }
          });
        });
      },
    },

    // Opens the whole thing. Every eye on it is a real one.
    'body.peacock': {
      length: 5.8,
      step(car, t, dt, pose) {
        const rattle = t > 2.6 && t < 3.7 ? 1 : 0;
        pose.dx = rattle * Math.sin(t * 62) * 0.9;
        pose.dy = Math.abs(Math.sin(t * 5)) * 2 * hold(t, 0.5, 5.8, 0.6);
        if (rattle && Math.random() < dt * 24) stage(car, (g, v) => shards(car, v, v.cx - 40 + Math.random() * 80, v.H * 0.45, 1, 70));
      },
      under(car, t) {
        stage(car, (g, v) => {
          const size = Math.min(3.5, (v.H - 6) / 24);
          const on = Math.min(ease(t / 0.5), 1 - ease(between(t, 5.2, 5.7)));
          g.fillStyle = `rgba(8, 28, 44, ${on * 0.42})`;
          g.fillRect(0, 0, v.W, v.H);
          glow(g, v.cx, v.H - 20, 130, '#1fae7a', on * 0.6);
          const rattle = t > 2.6 && t < 3.7 ? Math.sin(t * 70) * 0.018 : 0;
          const n = 15;
          const big = feather(v.unit, size);
          for (const row of [1, 0]) {
            for (let j = 0; j < n - row; j++) {
              // From the outside in, so the middle one ends up on top.
              const i = j % 2 ? n - row - 1 - (j >> 1) : j >> 1;
              const q = (i + row * 0.5) / (n - 1) - 0.5;
              const open = Math.min(pop(between(t, 0.25 + row * 0.12, 1.2 + Math.abs(q) * 0.5)), 1 - ease(between(t, 4.8, 5.5)));
              if (open < 0.02) continue;
              const a = q * 2.75 * open + rattle * (i % 2 ? 1 : -1);
              const z = (row ? 0.84 : 1) * (0.35 + 0.65 * Math.min(1, open)) * (1 + 0.16 * Math.abs(q));
              at(g, v.cx - 6, v.H - 7, () => {
                g.rotate(a);
                g.scale(z, z);
                at(g, -5 * size, -24 * size, () => lay(g, big));
                if (row) return;
                // The eye: opens late, blinks in a wave, and looks around.
                const wake = ease(between(t, 1.5 + Math.abs(q) * 0.7, 1.8 + Math.abs(q) * 0.7)) * (1 - ease(between(t, 4.5, 4.8)));
                if (wake < 0.03) return;
                const blink = Math.abs(((t * 0.8 - (i / n) * 0.55) % 1) - 0.5) < 0.05 ? 0.08 : 1;
                g.translate(0, -18.2 * size);
                g.rotate(-a);
                g.scale(size, size * Math.max(0.06, wake * blink));
                pane(g, oval(0, 0, 2.1), '#fff2c4', [0, 0], 2.1, 1, 1);
                lead(g, oval(0, 0, 2.1), 0.4);
                const look = Math.sin(t * 2.1) * 0.75;
                pane(g, oval(look, 0.1, 1.15), '#1c55c4', [look, 0.1], 1.15, 1, 1);
                g.fillStyle = LEAD;
                g.fill(oval(look, 0.1, 0.65));
                g.fillStyle = '#ffffff';
                g.fill(oval(look + 0.3, -0.35, 0.24));
              });
            }
          }
          for (let i = 0; i < 9; i++) pool(g, v.cx + (i - 4) * 32 + Math.sin(t * 2 + i) * 6, v.H - 1, 20, ['#12924f', '#0f8f8a', '#f2a516', '#1c55c4'][i % 4], 0.8 * on);
        });
      },
    },
  });

  // ---------- the cathedral ----------
  // One tall window, 38 by 86, and whoever it is about.
  const ARCH = 'M2 86V22Q3 8 19 1Q35 8 36 22V86Z';
  const saint = (k, n) => baked(`cathedral.saint.${n}`, 38, 88, k, (c) => {
    const who = animals[n];
    const robe = ['#d3202f', '#1c55c4', '#12924f', '#7a2bb0', '#c42a88', '#0f8f8a'][n % 6];
    const trim = ['#ffd45a', '#fff0c8', '#f2a516'][n % 3];
    const sky = [];
    for (let r = 0; r < 11; r++) for (let q = 0; q < 5; q++) {
      const [x, y] = [-3 + q * 9 - (r % 2) * 4, r * 8];
      sky.push(cut(`M${x} ${y + 4}L${x + 4.5} ${y}L${x + 9} ${y + 4}V${y + 8}L${x + 4.5} ${y + 12}L${x} ${y + 8}Z`, (n % 2 ? ['#1a3f9a', '#2f55c4', '#1c55c4'] : ['#0f6a7a', '#1488a4', '#0f5f8a'])[Math.floor(hash(q + n, r) * 3)]));
    }
    const shape = P(ARCH);
    glaze(c, sky, { shape, wide: 0.6, rim: 0 });
    inside(c, shape, () => {
      // A halo, naturally.
      glaze(c, Array.from({ length: 14 }, (_, i) => { const [a, b] = [(i / 14) * TAU, ((i + 1) / 14) * TAU]; return poly([[19, 28], [19 + Math.cos(a) * 12, 28 + Math.sin(a) * 12], [19 + Math.cos(b) * 12, 28 + Math.sin(b) * 12]], i % 2 ? '#ffd45a' : '#f2a516'); }), { wide: 0.5 });
      glaze(c, [
        cut('M19 36L8 43L4 76H19Z', robe), cut('M19 36L30 43L34 76H19Z', robe), cut('M15 36H23L22 76H16Z', trim),
        cut('M8 43L4 56L14 60L16 52Z', trim), cut('M30 43L34 56L24 60L22 52Z', trim), cut('M4 64H34V68H4Z', trim),
      ], { wide: 0.75 });
      // Holding a wheel, the way the others hold a book.
      at(c, 19, 56, () => { c.scale(1.35, 1.35); Styles.STYLES.leaded.wheel(c); });
      at(c, 19, 28, () => { c.scale(1.75, 1.75); face(c, who, 0, 0, 0); });
      glaze(c, [cut('M0 76H38V88H0Z', '#7a1a3a')], { wide: 0.9, soft: false });
      c.font = 'bold 4.4px "Old English Text MT", Georgia, serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#ffe58a';
      c.fillText(`St. ${Items.DRIVERS[n].name}`, 19, 81.4, 31);
    });
    lead(c, shape, 2);
  });
  const pillar = (k) => baked('cathedral.pillar', 10, 100, k, (c) => {
    const panes = [cut('M0 0H10L8 7H2Z', BRASS), cut('M0 100V93H10V100Z', BRASS)];
    for (let i = 0; i < 11; i++) panes.push(cut(`M2 ${7 + i * 7.9}H5V${14.9 + i * 7.9}H2Z`, i % 2 ? '#8f86c8' : '#a8a0d8'), cut(`M5 ${7 + i * 7.9}H8V${14.9 + i * 7.9}H5Z`, i % 2 ? '#6a62a8' : '#7f78c0'));
    glaze(c, panes, { wide: 0.6 });
  });
  const TOLLS = [2.5, 4, 5.5];
  Object.assign(Moves, {
    'body.cathedral': {
      length: 9.4,
      step(car, t, dt, pose) {
        const last = TOLLS.filter((q) => q <= t).pop();
        const since = last === undefined ? 9 : t - last;
        pose.dy = Math.max(0, Math.sin(Math.min(1, since / 0.55) * Math.PI)) * 9;
        pose.dx = t > 0.3 && t < 1.7 ? Math.sin(t * 55) * 0.6 : 0;
        if (t > 7.7 && !car.boomed) {
          car.boomed = true;
          stage(car, (g, v) => { for (let x = 20; x < v.W; x += 38) shards(car, v, x, v.H * 0.4, 5, 130); });
        }
      },
      start: (car) => (car.boomed = false),
      under(car, t) {
        stage(car, (g, v) => {
          const fit = v.H / 100;
          const on = Math.min(ease(t / 0.9), 1 - ease(between(t, 8.3, 9.2)));
          const last = TOLLS.filter((q) => q <= t).pop();
          const ring = last === undefined ? 0 : Math.exp(-(t - last) * 1.7);
          const dark = g.createLinearGradient(0, 0, 0, v.H);
          dark.addColorStop(0, `rgba(16, 12, 38, ${on * 0.96})`);
          dark.addColorStop(1, `rgba(44, 32, 80, ${on * 0.96})`);
          g.fillStyle = dark;
          g.fillRect(0, 0, v.W, v.H);
          const step = 48 * Math.min(1, fit); // a big car leaves less room above it, so the windows get smaller
          const n = Math.ceil(v.W / step) + 1;
          const slots = [];
          for (let i = -n; i <= n; i++) {
            const x = v.cx + (i === 0 ? 0 : i * step + Math.sign(i) * (66 - step));
            if (x > -30 && x < v.W + 30) slots.push([i, x]);
          }
          const away = ease(between(t, 7.7, 8.7));
          for (const [i, x] of slots) {
            const far = Math.abs(i);
            const from = 0.5 + Math.min(far, 9) * 0.13;
            if (i) {
              // Pane by pane, from the bottom up, in no particular order.
              const img = saint(Math.min(v.unit, 4), (((i * 5 + 2) % 13) + 13) % 13);
              const [cols, rows] = [5, 10];
              const [w, h] = [img.width / cols, img.height / rows];
              const [W, H] = [img.width / img.k, img.height / img.k];
              const built = t > from + 1.5 && !away;
              at(g, x, 6 * fit, () => {
                g.scale(fit, fit);
                if (built) return void at(g, -19, 0, () => lay(g, img));
                for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
                  const late = from + (rows - r) * 0.075 + hash(q + i, r) * 0.4;
                  const k = Math.min(pop(between(t, late, late + 0.28)), 1 - ease(between(away, hash(q, r + i) * 0.6, hash(q, r + i) * 0.6 + 0.4)));
                  if (k < 0.04) continue;
                  const [cx, cy] = [-28 + ((q + 0.5) / cols) * W, -9 + ((r + 0.5) / rows) * H];
                  const [pw, ph] = [(W / cols) * k, (H / rows) * k];
                  g.drawImage(img, q * w, r * h, w, h, cx - pw / 2, cy - ph / 2, pw, ph);
                }
              });
              // The sun goes down the aisle, and then every bell lights the lot.
              const sweep = Math.max(0, Math.cos(clamp((t - 2.2) * 1.15 - (x / v.W) * 4.6, -Math.PI / 2, Math.PI / 2)));
              const lit = clamp(sweep * 0.8 + ring * 0.9, 0, 1) * between(t, 1.8, 2.4) * (1 - away);
              if (lit > 0.03) {
                glow(g, x, 34 * fit, 32 * fit, '#fff0b0', lit * 0.42);
                const c = JEWELS[((i % 7) + 7) % 7];
                const beam = g.createLinearGradient(0, 38 * fit, 0, v.H);
                beam.addColorStop(0, css(shade(c, 1.4), 0));
                beam.addColorStop(0.45, css(shade(c, 1.4), lit * 0.5));
                beam.addColorStop(1, css(shade(c, 1.2), lit * 0.2));
                g.fillStyle = beam;
                const slide = (v.cx - x) * 0.18;
                g.fill(P(`M${x - 13} ${24 * fit}L${x + 13} ${24 * fit}L${x + 25 + slide} ${v.H}L${x - 19 + slide} ${v.H}Z`));
                pool(g, x + 3 + slide, v.H - 1, 27, c, lit * 0.95);
              }
            }
            const px = x + (i >= 0 ? (i ? step / 2 : 42) : -step / 2);
            const up = Math.min(ease(between(t, 0.2 + far * 0.08, 0.9 + far * 0.08)), 1 - ease(between(t, 8 + far * 0.04, 8.7 + far * 0.04)));
            for (const place of i ? [px] : [px, x - 42]) at(g, place, v.H * (1 - up), () => { g.scale(fit, fit); g.translate(-5, 0); lay(g, pillar(Math.min(v.unit, 4))); });
          }
          // Over the car: the rose, turning.
          const k = Math.min(pop(between(t, 1.1, 1.9)), 1 - ease(between(t, 7.8, 8.4)));
          if (k > 0.02) {
            const y = 36 * fit;
            glow(g, v.cx, y, (52 + ring * 26) * fit, '#ffd45a', (0.55 + ring * 0.4) * k);
            for (let i = 0; i < 12; i++) {
              const a = (i / 12) * TAU + t * 0.3;
              const c = JEWELS[i % 7];
              const beam = g.createRadialGradient(v.cx, y, 20 * fit, v.cx, y, (84 + ring * 50) * fit);
              beam.addColorStop(0, css(shade(c, 1.4), k * (0.4 + ring * 0.5)));
              beam.addColorStop(1, css(hex(c), 0));
              g.fillStyle = beam;
              g.fill(P(`M${v.cx} ${y}L${v.cx + Math.cos(a) * 150} ${y + Math.sin(a) * 150}L${v.cx + Math.cos(a + 0.24) * 150} ${y + Math.sin(a + 0.24) * 150}Z`));
            }
            at(g, v.cx, y, () => {
              g.scale(fit * k, fit * k);
              g.rotate(t * 0.35);
              g.scale(0.82, 0.82);
              g.translate(-42, -42);
              lay(g, greatRose(Math.min(v.unit, 4)));
            });
          }
          for (const toll of TOLLS) {
            const q = (t - toll) / 1.3;
            if (q < 0 || q > 1) continue;
            g.lineWidth = 2.6 * (1 - q);
            g.strokeStyle = `rgba(255, 232, 150, ${0.8 * (1 - q)})`;
            g.stroke(oval(v.cx, 36 * fit, 30 + q * 210, 20 + q * 110));
          }
        });
      },
      over(car, t) {
        // The bell itself, swinging down over the front.
        stage(car, (g, v) => {
          const down = Math.min(pop(between(t, 1.7, 2.3)), 1 - ease(between(t, 6.8, 7.4)));
          if (down < 0.02) return;
          const fit = Math.min(1, v.H / 100);
          const last = TOLLS.filter((q) => q <= t).pop();
          const swing = last === undefined ? 0 : Math.sin((t - last) * 6.5) * Math.exp(-(t - last) * 1.3) * 0.65;
          for (const side of [-1, 1]) at(g, v.cx + side * 62 * fit, -30 * fit * (1 - down) - 2, () => {
            g.scale(fit, fit);
            g.rotate(swing * side);
            g.translate(-15, 0);
            lay(g, baked('cathedral.bell', 30, 34, v.unit, (c) => {
              glaze(c, [cut('M14.2 0H15.8V8H14.2Z', '#8a5a1e'), round(15, 30, 3, 2.8, '#d3202f')], { wide: 0.7 });
              const bell = P('M15 6C22 6.4 22.6 14 24 20Q25.4 24 29 26.4V29H1V26.4Q4.6 24 6 20C7.4 14 8 6.4 15 6Z');
              glaze(c, [cut('M0 5H11V20H0Z', BRASS), cut('M11 5H19V20H11Z', '#ffd45a'), cut('M19 5H30V20H19Z', BRASS), ...Array.from({ length: 6 }, (_, i) => cut(`M${i * 5} 20H${i * 5 + 5}V25.6H${i * 5}Z`, ['#d3202f', '#1c55c4'][i % 2])), cut('M0 25.6H15V29H0Z', '#ffd45a'), cut('M15 25.6H30V29H15Z', BRASS)], { shape: bell, wide: 0.6, rim: 1.3 });
            }));
          });
        });
      },
    },

    // ---------- the carousel ----------
    // The road was a merry-go-round all along.
    'body.glasscarousel': {
      length: 10,
      // How far round it has gone: starts slow, gets carried away, winds down.
      turn: (t) => { const q = clamp(t / 10, 0, 1); return 620 * (q * q * (3 - 2 * q)); },
      step(car, t, dt, pose) {
        const on = hold(t, 1, 9.6, 0.8);
        const room = clamp((car.world.H / car.world.S - 56) / 40, 0, 1); // under the canopy
        pose.dy = on * (5 + room * 8 + Math.sin(this.turn(t) * 0.052) * (2 + room * 7));
        pose.spin = Math.sin(this.turn(t) * 0.052 + 1.2) * 0.07 * on;
        if (t > 8.7 && !car.boomed) {
          car.boomed = true;
          stage(car, (g, v) => { for (let x = 24; x < v.W; x += 46) shards(car, v, x, 18, 6, 110); });
        }
      },
      start: (car) => (car.boomed = false),
      rider: (k, n, size) => baked(`carousel.rider.${n}.${size}`, 19 * size, 20 * size, k, (c) => {
        c.scale(size, size);
        c.translate(1, 6);
        at(c, 0, 0, () => lay(c, horse(k * size, n)));
        at(c, 5.6, 0.4, () => { c.scale(0.86, 0.86); face(c, animals[(n * 4 + 1) % 13], 0, 0, 1); });
      }),
      row(g, v, t, { size, gap, speed, y, dim, on, dir, skip }) {
        const turn = this.turn(t) * speed;
        const n = Math.ceil((v.W + gap * 2) / gap);
        for (let i = 0; i < n; i++) {
          const raw = i * gap + turn * dir;
          const lap = n * gap;
          const x = wrap(raw, lap) - gap;
          const who = i % 5;
          const bob = Math.sin(this.turn(t) * 0.05 + i * 2.1) * 6 * (size / 2.4);
          const near = skip ? clamp((Math.abs(x - v.cx) - skip) / 24, 0, 1) : 1; // gives the car some room
          if (near < 0.02) continue;
          g.globalAlpha = near;
          const drop = (1 - on) * (v.H + 30) * (0.8 + hash(i, 6) * 0.4);
          const pole = P(`M${x} -4V${-4 + (v.H + 4) * on}`); // let down from the roof
          lead(g, pole, size * 1.1);
          g.lineWidth = size * 0.62;
          g.strokeStyle = dim ? '#a87420' : '#ffd45a';
          g.stroke(pole);
          at(g, x, v.H - y - bob + drop, () => {
            g.scale(dir, 1);
            g.translate(-7 * size, -12 * size);
            lay(g, this.rider(Math.min(v.unit, 4), who, size));
          });
        }
        g.globalAlpha = 1;
      },
      under(car, t) {
        stage(car, (g, v) => {
          const on = Math.min(ease(between(t, 0.1, 1)), 1 - ease(between(t, 9, 9.8)));
          const fit = Math.min(1, v.H / 98);
          const back = g.createLinearGradient(0, 0, 0, v.H);
          back.addColorStop(0, `rgba(74, 26, 84, ${on * 0.95})`);
          back.addColorStop(1, `rgba(196, 80, 110, ${on * 0.95})`);
          g.fillStyle = back;
          g.fillRect(0, 0, v.W, v.H);
          // The drum in the middle: mirrors in gold frames, going round the other side.
          const turn = this.turn(t);
          const panel = baked('carousel.panel', 44, 80, Math.min(v.unit, 4), (c) => {
            glaze(c, [cut('M0 0H44V80H0Z', '#a82a5a'), cut('M4 8H40V72H4Z', BRASS), cut('M7 11H22V40H7Z', '#5ab0d0'), cut('M22 11H37V40H22Z', '#8fe0f0'), cut('M7 40H22V69H7Z', '#8fe0f0'), cut('M22 40H37V69H22Z', '#5ab0d0'), cut('M22 24L33 40L22 56L11 40Z', '#ffd9e8'), round(22, 40, 5, 5, '#d3202f'), round(22, 40, 2.2, 2.2, '#ffd45a')], { wide: 0.9 });
            for (const [x, y] of [[4, 8], [40, 8], [4, 72], [40, 72]]) glaze(c, [round(x, y, 1.9, 1.9, '#ffd45a')], { wide: 0.5, soft: false });
          });
          g.globalAlpha = on * 0.8;
          for (let x = -44 - wrap(turn * 0.22, 44) + 44; x < v.W + 4; x += 44) at(g, x, v.H - 82 * fit, () => { g.scale(1, fit); lay(g, panel); });
          g.globalAlpha = 1;
          this.row(g, v, t, { size: 1.6, gap: 74, speed: 0.55, y: 32 * fit, dim: true, on, dir: -1 });
          glow(g, v.cx, v.H - 30, 80, '#ffd45a', 0.5 * on);
          // The car's own pole.
          lead(g, P(`M${v.cx} 0V${v.H}`), 3.4 * on);
          g.lineWidth = 2.1 * on;
          g.strokeStyle = '#ffe08a';
          g.stroke(P(`M${v.cx} 0V${v.H}`));
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          const on = Math.min(ease(between(t, 0.3, 1.2)), 1 - ease(between(t, 8.8, 9.6)));
          if (on < 0.01) return;
          const fit = Math.min(1, v.H / 98);
          const turn = this.turn(t);
          this.row(g, v, t, { size: 2.3, gap: 112, speed: 1, y: 12 * fit, on, dir: 1, skip: 44 });
          // The deck, and its lights.
          const chase = Math.floor(turn / 9);
          const deck = v.H - 5.4 * on;
          const colors = ['#d3202f', '#ffd45a', '#1c55c4', '#ffd45a'];
          const w = 13;
          for (let i = -1; i < v.W / w + 1; i++) {
            const n = i - Math.floor(turn / w);
            const shift = wrap(turn, w);
            const p = P(`M${i * w + shift} ${deck}h${w}v7h${-w}Z`);
            pane(g, p, colors[((n % 4) + 4) % 4], [i * w + shift + w / 2, deck + 3], 7, 1, 1);
            lead(g, p, 0.6);
          }
          // The canopy: stripes across the top, scallops underneath, and more bulbs than it needs.
          const y = -30 + 30 * pop(on);
          const s = 26;
          const shift = wrap(turn, s);
          const roof = Math.max(0.55, fit);
          g.save();
          g.scale(roof, roof);
          for (let i = -1; i < v.W / roof / s + 1; i++) {
            const n = (((i - Math.floor(turn / s)) % 4) + 4) % 4;
            const x = i * s + shift;
            const top = P(`M${x} ${y - 4}h${s}V${y + 11}h${-s}Z`);
            const flap = P(`M${x} ${y + 11}h${s}V${y + 15}Q${x + s / 2} ${y + 25} ${x} ${y + 15}Z`);
            pane(g, top, ['#d3202f', '#fff2dc', '#1c55c4', '#ffd45a'][n], [x + s / 2, y + 3], 15, 1, 1);
            pane(g, flap, ['#ffd45a', '#d3202f', '#fff2dc', '#1c55c4'][n], [x + s / 2, y + 15], 13, 1, 1);
            lead(g, top, 0.9);
            lead(g, flap, 0.9);
            const star = round(x + s / 2, y + 15.4, 2.6, 2.6, ['#1c55c4', '#ffd45a', '#d3202f', '#fff2dc'][n]);
            pane(g, star.p, star.color, star.at, 2.6, 1, 1);
            lead(g, star.p, 0.6);
          }
          g.restore();
          for (let i = 0; i < v.W / 9 + 1; i++) {
            for (const row of [(y + 11) * roof, deck + 0.4]) {
              const lit = (i + chase) % 3 === 0;
              if (lit) { g.fillStyle = 'rgba(255, 236, 150, 0.5)'; g.fill(oval(i * 9, row, 3)); }
              g.fillStyle = lit ? '#fffbe0' : '#d8962e';
              g.fill(oval(i * 9, row, 1.2));
              lead(g, oval(i * 9, row, 1.2), 0.35);
            }
          }
        });
      },
    },
  });

  // ---------- what the legendaries do all the time ----------
  const mote = (k, i) => baked(`glass.mote.${i}`, 6, 6, k, (c) => glow(c, 3, 3, 2.8, JEWELS[i], 1));
  Object.assign(Moves.always, {
    // Colour drifts out of the windows.
    'body.cathedral'(car, dt) {
      drip(car, dt, 2.4 + car.speed * 12, (v) => bit(car, v, v.cx - 30 + Math.random() * 44, v.H - 2 - Math.random() * 26 - car.y / car.world.S, { vx: car.v * 0.25, vy: 12, life: 1.3, art: mote(v.unit, Math.floor(Math.random() * 7)) }));
    },
    // Hums to itself.
    'body.glasscarousel'(car, dt) {
      drip(car, dt, 0.9 + car.speed * 7, (v) => {
        const i = Math.floor(Math.random() * 4);
        bit(car, v, v.cx - 30 + Math.random() * 20, v.H - 24 - car.y / car.world.S, { vx: car.v * 0.2 - 12, vy: 26, life: 1.4, art: baked(`carousel.note.${i}`, 7, 9, v.unit, (c) => {
          const color = ['#d3202f', '#ffd45a', '#0f9cb8', '#c42a88'][i];
          lead(c, P('M3.4 6.8V1L6.4 2.4'), 1.1);
          glaze(c, [round(2.2, 7, 1.7, 1.35, color)], { wide: 0.5, soft: false });
        }) });
      });
    },
  });

  if (typeof Sound !== 'undefined') {
    const bell = (t, f, vol = 1) => [[0.5, 0.05, 2.4], [1, 0.06, 2], [1.19, 0.026, 1.4], [1.5, 0.02, 1.1], [2, 0.024, 0.9], [2.74, 0.012, 0.5]].map(([m, q, len]) => [t, len, f * m, f * m * 0.998, 'sine', q * vol]);
    Sound.addMove('body.rosewindow', [
      ...[523, 587, 659, 784, 880, 988, 1175, 1319].map((f, i) => [0.2 + i * 0.17, 0.9, f, f, 'sine', 0.035]),
      ...[262, 392, 523, 659].map((f) => [1.8, 2.8, f, f * 1.003, 'triangle', 0.028]),
      ...[2093, 1760, 2349, 1568, 2637].map((f, i) => [4.7 + i * 0.06, 0.3, f, f * 0.7, 'triangle', 0.03]),
    ]);
    Sound.addMove('body.peacock', [
      [0.3, 0.9, 220, 880, 'triangle', 0.05],
      ...[660, 880, 1109, 1319].map((f, i) => [1.3 + i * 0.12, 0.5, f, f, 'sine', 0.04]),
      ...Array.from({ length: 22 }, (_, i) => [2.6 + i * 0.05, 0.03, 1800 + (i % 3) * 300, 1400, 'square', 0.012]),
      [3.9, 0.3, 700, 1150, 'sawtooth', 0.03], [4.2, 0.45, 1150, 620, 'sawtooth', 0.03], // the noise they really make
    ]);
    Sound.addMove('body.cathedral', [
      [0.2, 1.6, 50, 80, 'sawtooth', 0.05],
      ...Array.from({ length: 12 }, (_, i) => [0.7 + i * 0.12, 0.25, [784, 988, 1175, 1568][i % 4], [784, 988, 1175, 1568][i % 4], 'sine', 0.02]),
      ...bell(2.5, 196, 1.3), ...bell(4, 165, 1.3), ...bell(5.5, 131, 1.5),
      ...[[2.5, [196, 247, 294, 392]], [4, [165, 247, 330, 415]], [5.5, [131, 262, 330, 392, 523]]].flatMap(([t, fs]) => fs.map((f) => [t, 1.6, f, f * 1.002, 'triangle', 0.024])),
      ...[1568, 2093, 1319, 2637, 1760].map((f, i) => [7.7 + i * 0.09, 0.4, f, f * 0.6, 'triangle', 0.024]),
    ]);
    // A waltz, on an organ that has been left out in the rain.
    const tune = [[523, 0], [659, 1], [784, 2], [1047, 3], [988, 4], [880, 5], [784, 6], [659, 7], [784, 8], [880, 9], [784, 10], [698, 11], [659, 12], [587, 13], [659, 14], [784, 15], [1047, 16], [1319, 17], [1175, 18], [988, 19], [784, 20], [1047, 21]];
    const beat = (n) => 0.8 + n * 0.36;
    Sound.addMove('body.glasscarousel', [
      ...tune.flatMap(([f, n]) => [[beat(n), 0.32, f, f * 1.004, 'square', 0.018], [beat(n), 0.32, f * 2, f * 2.01, 'triangle', 0.016]]),
      ...Array.from({ length: 22 }, (_, n) => (n % 3 ? [330, 392].map((f) => [beat(n), 0.14, f, f, 'triangle', 0.022]) : [[beat(n), 0.3, [131, 175, 196, 131][(n / 3) % 4], [131, 175, 196, 131][(n / 3) % 4], 'triangle', 0.06]])).flat(),
      ...[1047, 1319, 1568, 2093].map((f, i) => [8.9 + i * 0.07, 0.5, f, f, 'sine', 0.035]),
    ]);
  }
})();
