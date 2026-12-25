// Stained glass: panes with light behind them, held together by lead. The style itself and its eight bodies.
// Scenery is in glassscenes.js, moves in glassmoves.js. Same rules as styles.js and the skins files.
(() => {
  const { STYLES, add, baked, lay, tools } = Styles;
  const { P, oval, inside, rng, hash, noise, TAU, at } = tools;
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const css = (c, a = 1) => `rgba(${c.map((v) => Math.round(Math.min(255, Math.max(0, v)))).join()}, ${a})`;
  const shade = (c, k) => (Array.isArray(c) ? c : hex(c)).map((v) => (k > 1 ? v + (255 - v) * (k - 1) : v * k));

  // Panes with light behind them, held together by lead.
  const LEAD = '#23222c';
  const streaks = (k) => baked('glass.streaks', 48, 30, k, (c) => {
    const step = 0.4;
    for (let y = 0; y < 30; y += step) for (let x = 0; x < 48; x += step) {
      const v = noise(x * 0.24 + noise(x * 0.12, y * 0.12) * 5, y * 0.75 + 4) - 0.5;
      const f = noise(x * 1.4, y * 1.4 + 9) - 0.5;
      const a = v * 0.62 + f * 0.24;
      c.fillStyle = a > 0 ? `rgba(255, 255, 255, ${a})` : `rgba(8, 4, 40, ${-a})`;
      c.fillRect(x, y, step + 0.05, step + 0.05);
    }
    const rand = rng(5);
    for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(255,255,255,0.5)'; c.fill(oval(rand() * 48, rand() * 30, 0.1 + rand() * 0.16)); } // seeds: bubbles from the furnace
  });
  function pane(g, path, color, [x, y], r, k, alpha = 0.93) {
    const lit = g.createRadialGradient(x - r * 0.15, y - r * 0.2, 0, x, y, r * 1.5);
    lit.addColorStop(0, css(shade(color, 1.42), alpha));
    lit.addColorStop(0.5, css(shade(color, 1.04), alpha));
    lit.addColorStop(1, css(shade(color, 0.6), alpha));
    g.fillStyle = lit;
    g.fill(path);
  }
  function lead(g, path, wide) {
    g.lineJoin = g.lineCap = 'round';
    g.lineWidth = wide; g.strokeStyle = LEAD; g.stroke(path);
    g.save(); g.translate(-0.1, -0.14); g.lineWidth = wide * 0.26; g.strokeStyle = 'rgba(176, 176, 200, 0.75)'; g.stroke(path); g.restore();
  }
  const JEWELS = ['#d3202f', '#f2a516', '#1c55c4', '#12924f', '#7a2bb0', '#0f9cb8', '#e8622a'];
  STYLES.leaded = {
    fps: 30, takes: 1,
    frog(g, x, y, look, mood) {
      const face = oval(x, y + 0.8, 4.3, 3.7);
      pane(g, face, '#3fae49', [x, y], 4, 1, 1);
      lead(g, face, 0.55);
      lead(g, P(`M${x - 3} ${y + 1.6}Q${x} ${y + 3.6} ${x + 3} ${y + 1.6}`), 0.4);
      for (const d of [-1, 1]) {
        const eye = oval(x + d * 2.1, y - 2.2, 1.7);
        pane(g, eye, '#fff2c4', [x + d * 2.1, y - 2.2], 1.7, 1, 1);
        lead(g, eye, 0.45);
        g.fillStyle = LEAD;
        if (mood === 'blink') g.fillRect(x + d * 2.1 - 1.2, y - 2.4, 2.4, 0.5);
        else g.fill(oval(x + d * 2.1 + look * 0.5, y - 2.1, mood === 'scared' ? 0.5 : 0.8));
      }
    },
    wheel(g) {
      for (let i = 0; i < 8; i++) {
        const [a, b] = [(i / 8) * TAU, ((i + 1) / 8) * TAU];
        const p = new Path2D(); p.moveTo(0, 0); p.arc(0, 0, 4.7, a, b); p.closePath();
        const m = (a + b) / 2;
        pane(g, p, ['#d3202f', '#1c55c4'][i % 2], [Math.cos(m) * 3, Math.sin(m) * 3], 2.4, 1);
        lead(g, p, 0.5);
        const q = oval(Math.cos(m) * 3.1, Math.sin(m) * 3.1, 0.85);
        pane(g, q, '#f2a516', [Math.cos(m) * 3.1, Math.sin(m) * 3.1], 1, 1); lead(g, q, 0.32);
      }
      pane(g, oval(0, 0, 1.5), '#ffd45a', [0, 0], 1.5, 1); lead(g, oval(0, 0, 1.5), 0.5);
      lead(g, oval(0, 0, 4.7), 0.95);
    },
    puff(g, n) { const p = P('M-1.8 0L0 -1.7L1.7 -.3L.6 1.8Z'); pane(g, p, JEWELS[n * 2], [0, 0], 2, 1); lead(g, p, 0.35); },
  };

  // ---------- making things out of panes ----------
  // A pane from path data (absolute M L H V C Q only), which knows where its own middle is.
  function cut(d, color, alpha) {
    const xs = [];
    const ys = [];
    let last = [0, 0];
    for (const [, cmd, rest] of d.matchAll(/([MLHVCQZ])([^MLHVCQZ]*)/g)) {
      const n = (rest.match(/-?\d*\.?\d+/g) || []).map(Number);
      if (cmd === 'H') n.forEach((x) => (xs.push(x), ys.push(last[1]), (last = [x, last[1]])));
      else if (cmd === 'V') n.forEach((y) => (ys.push(y), xs.push(last[0]), (last = [last[0], y])));
      else for (let i = 0; i + 1 < n.length; i += 2) (xs.push(n[i]), ys.push(n[i + 1]), (last = [n[i], n[i + 1]]));
    }
    return piece(P(d), color, xs, ys, alpha);
  }
  const piece = (p, color, xs, ys, alpha) => {
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    return { p, color, at: [(x0 + x1) / 2, (y0 + y1) / 2], r: Math.max(1, Math.max(x1 - x0, y1 - y0) / 2), alpha };
  };
  const poly = (pts, color, alpha) => {
    const p = new Path2D();
    pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
    p.closePath();
    return piece(p, color, pts.map((q) => q[0]), pts.map((q) => q[1]), alpha);
  };
  const round = (x, y, rx, ry, color, turn = 0) => ({ p: oval(x, y, rx, ry, turn), color, at: [x, y], r: Math.max(rx, ry) });
  // Panes first, then the streaks in the glass, then all the lead on top. `shape` is what they're cut to fit.
  function glaze(g, panes, { shape = null, wide = 0.55, rim = 1.05, rule = 'nonzero', soft = true } = {}) {
    const k = g.getTransform().a;
    g.save();
    if (shape) g.clip(shape, rule);
    for (const q of panes) pane(g, q.p, q.color, q.at, q.r, k, q.alpha);
    if (soft) {
      g.save();
      if (!shape) {
        const all = new Path2D();
        for (const q of panes) all.addPath(q.p);
        g.clip(all);
      }
      g.globalCompositeOperation = 'overlay';
      const foot = Math.max(...panes.map((q) => q.at[1] + q.r));
      const side = Math.max(...panes.map((q) => q.at[0] + q.r));
      for (let y = 0; y < Math.min(foot, 90); y += 60) for (let x = 0; x < Math.min(side, 90); x += 96) { // big pieces get it again, mirrored
        for (const [mx, my] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
          if ((mx < 0 && side < x + 48) || (my < 0 && foot < y + 30)) continue;
          at(g, x + (mx < 0 ? 96 : 0), y + (my < 0 ? 60 : 0), () => { g.scale(mx, my); lay(g, streaks(k)); });
        }
      }
      g.restore();
    }
    for (const q of panes) lead(g, q.p, wide);
    g.restore();
    if (shape && rim) lead(g, shape, rim);
  }
  // Scales and tiles: each one lies on top of the last, so they're finished one at a time.
  function shingle(g, panes, shape, wide = 0.45) {
    const k = g.getTransform().a;
    g.save();
    g.clip(shape);
    for (const q of panes) {
      pane(g, q.p, q.color, q.at, q.r, k, 1);
      lead(g, q.p, wide);
    }
    g.globalCompositeOperation = 'overlay';
    g.globalAlpha = 0.6;
    lay(g, streaks(k));
    g.restore();
  }
  // Panes light up one after another as they go past the sun.
  function shimmer(g, panes, s, { shape = null, rule = 'nonzero', strong = 1 } = {}) {
    g.save();
    if (shape) g.clip(shape, rule);
    const where = Sprites.pace(s, 1.1, 5);
    for (const q of panes) {
      const v = Math.max(0, Math.sin(where - q.at[0] * 0.16 - q.at[1] * 0.1)) ** 6 * strong;
      if (v < 0.03) continue;
      const lit = g.createRadialGradient(...q.at, 0, ...q.at, q.r * 1.3);
      lit.addColorStop(0, `rgba(255, 252, 226, ${v * 0.72})`);
      lit.addColorStop(0.75, css(shade(q.color, 1.5), v * 0.4));
      lit.addColorStop(1, css(hex(q.color), 0));
      g.fillStyle = lit;
      g.fill(q.p);
    }
    g.restore();
  }
  // What the sun does to it: soft colour falling onto the road behind.
  function spill(g, s, [w, h], colors) {
    const slant = 10 + Math.sin(s.time * 0.5) * 2;
    const floor = h + 4.2;
    const step = (w - 10) / colors.length;
    colors.forEach((c, i) => {
      const x = 6 + i * step;
      const a = 0.34 + 0.1 * Math.sin(s.time * 2 + i * 1.7);
      const beam = g.createLinearGradient(0, h - 5, 0, floor);
      beam.addColorStop(0, css(hex(c), a));
      beam.addColorStop(1, css(shade(c, 1.2), a * 0.3));
      g.fillStyle = beam;
      g.fill(P(`M${x} ${h - 5}L${x + step * 0.8} ${h - 5}L${x + step * 0.8 - slant} ${floor + 0.2}L${x - 1 - slant} ${floor + 0.2}Z`));
      const pool = g.createRadialGradient(0, 0, 0, 0, 0, step * 0.66);
      pool.addColorStop(0, css(shade(c, 1.25), 0.85));
      pool.addColorStop(1, css(hex(c), 0));
      at(g, x + step * 0.35 - slant, floor, () => {
        g.scale(1, 0.2);
        g.fillStyle = pool;
        g.fill(oval(0, 0, step * 0.66));
      });
    });
  }
  const BRASS = '#e0a63a';
  // Leaded eyes, for the animals.
  const eye = (g, x, y, r, look = 0) => {
    pane(g, oval(x, y, r), '#fff2c4', [x, y], r, 1, 1);
    lead(g, oval(x, y, r), 0.4);
    g.fillStyle = LEAD;
    g.fill(oval(x + r * 0.2 + look, y, r * 0.5));
  };
  Styles.glass = { pane, lead, cut, piece, poly, round, glaze, shimmer, spill, eye, hex, css, shade, JEWELS, LEAD, BRASS, streaks };

  const COUPE = P('M1.6 18.6C.2 13.4 2.6 9.4 8.4 8.8C11.4 3.4 16.8 .8 23.4 .8C29.6 .8 33.4 3.8 36 8.8L42 10C46 10.8 47.6 14 46.8 18.6L42.6 18.6A6 6 0 0 0 30.6 18.6L17.4 18.6A6 6 0 0 0 5.4 18.6Z');
  const WINDOWS = [P('M10.8 8.8C13.2 4.8 16.4 3 20.6 2.8L20.6 8.8Z'), P('M22 2.8C28 2.6 31.4 4.6 33.8 8.8L22 8.8Z')];
  // Everything that isn't a window or the rose fans out from the rose, like sun rays.
  const HEART = [24, 13.9];
  const rays = () => {
    const out = [];
    const cuts = 18;
    for (let i = 0; i < cuts; i++) {
      const [a, b] = [(i / cuts) * TAU, ((i + 1) / cuts) * TAU];
      const rings = [4.4, 9.5 + hash(i, 1) * 2, 15.5 + hash(i, 2) * 2.5, 30];
      for (let r = 0; r < 3; r++) {
        const p = new Path2D();
        p.arc(...HEART, rings[r], a, b); p.arc(...HEART, rings[r + 1], b, a, true); p.closePath();
        const [m, d] = [(a + b) / 2, (rings[r] + Math.min(24, rings[r + 1])) / 2];
        out.push({ p, color: JEWELS[(i * 2 + r * 3) % JEWELS.length], at: [HEART[0] + Math.cos(m) * d, HEART[1] + Math.sin(m) * d], r: r === 0 ? 3.4 : 4.6 });
      }
    }
    return out;
  };
  const PETALS = Array.from({ length: 8 }, (_, i) => {
    const m = ((i + 0.5) / 8) * TAU;
    const p = new Path2D(); p.moveTo(HEART[0] + Math.cos(m) * 1.3, HEART[1] + Math.sin(m) * 1.3);
    p.arc(...HEART, 4.4, (i / 8) * TAU, ((i + 1) / 8) * TAU); p.closePath();
    return { p, color: i % 2 ? '#d3202f' : '#f2a516', at: [HEART[0] + Math.cos(m) * 3, HEART[1] + Math.sin(m) * 3], r: 1.9 };
  });
  let fan = null;
  Styles.add('body.rosewindow', {
    style: 'leaded', size: [48, 19], axles: [11, 36], seat: [27.6, 7], window: WINDOWS[1], top: [21, 1], nose: [44, 11], pipe: [1, 16],
    behind(g, s) {
      // What the sun does to it: soft colour falling onto the road behind.
      const slant = 10 + Math.sin(s.time * 0.5) * 2;
      fan = fan || rays();
      ['#d3202f', '#f2a516', '#12924f', '#1c55c4', '#7a2bb0'].forEach((c, i) => {
        const x = 7 + i * 7.6;
        const beam = g.createLinearGradient(0, 14, 0, 24);
        const a = 0.34 + 0.1 * Math.sin(s.time * 2 + i * 1.7);
        beam.addColorStop(0, css(hex(c), a)); beam.addColorStop(1, css(shade(c, 1.2), a * 0.3));
        g.fillStyle = beam;
        g.fill(P(`M${x} 14L${x + 6} 14L${x + 6 - slant} 23.4L${x - 1 - slant} 23.4Z`));
        const pool = g.createRadialGradient(0, 0, 0, 0, 0, 5);
        pool.addColorStop(0, css(shade(c, 1.25), 0.85)); pool.addColorStop(1, css(hex(c), 0));
        g.save(); g.translate(x + 2.5 - slant, 23.2); g.scale(1, 0.2); g.fillStyle = pool; g.fill(oval(0, 0, 5)); g.restore();
      });
    },
    draw(g) {
      const k = g.getTransform().a;
      fan = fan || rays();
      const solid = new Path2D(COUPE); // windows cut out
      for (const w of WINDOWS) solid.addPath(w);
      g.save();
      g.clip(solid, 'evenodd');
      for (const q of fan) { pane(g, q.p, q.color, q.at, q.r, k); }
      for (const q of PETALS) pane(g, q.p, q.color, q.at, q.r, k);
      pane(g, oval(...HEART, 1.5), '#fff0b0', HEART, 1.6, k);
      g.globalCompositeOperation = 'overlay';
      lay(g, streaks(k));
      g.globalCompositeOperation = 'source-over';
      for (const q of fan) lead(g, q.p, 0.55);
      for (const q of PETALS) lead(g, q.p, 0.5);
      lead(g, oval(...HEART, 1.5), 0.5);
      lead(g, oval(...HEART, 4.4), 0.95);
      g.restore();
      for (const w of WINDOWS) { pane(g, w, '#9fd8ee', [22, 6], 9, k, 0.34); lead(g, w, 0.8); }
      // Fenders of gold beads, and a lamp that's simply the brightest pane.
      for (const x of [11.4, 36.6]) for (let i = 0; i < 6; i++) { const a = Math.PI + ((i + 0.5) / 6) * Math.PI; const b = oval(x + Math.cos(a) * 6.9, 18.6 + Math.sin(a) * 6.9, 0.8); pane(g, b, '#ffc23a', [x + Math.cos(a) * 6.9, 18.6 + Math.sin(a) * 6.9], 0.9, k, 1); lead(g, b, 0.36); }
      const lamp = oval(44.4, 12.6, 1.9); pane(g, lamp, '#ffe066', [44.4, 12.6], 2, k, 1); lead(g, lamp, 0.6);
      const back = oval(3.4, 12.8, 1.3); pane(g, back, '#ff3040', [3.4, 12.8], 1.4, k, 1); lead(g, back, 0.5);
      lead(g, COUPE, 1.15);
    },
    live(g, s) {
      // Panes light up one after another as the car goes past the sun.
      fan = fan || rays();
      g.save();
      const solid = new Path2D(COUPE);
      for (const w of WINDOWS) solid.addPath(w);
      g.clip(solid, 'evenodd');
      const where = Sprites.pace(s, 1.1, 5);
      for (const q of [...fan, ...PETALS]) {
        const v = Math.max(0, Math.sin(where - q.at[0] * 0.16 - q.at[1] * 0.1)) ** 6;
        if (v < 0.03) continue;
        const lit = g.createRadialGradient(...q.at, 0, ...q.at, q.r * 1.3);
        lit.addColorStop(0, `rgba(255, 252, 226, ${v * 0.72})`); lit.addColorStop(0.75, css(shade(q.color, 1.5), v * 0.4)); lit.addColorStop(1, css(hex(q.color), 0));
        g.fillStyle = lit; g.fill(q.p);
      }
      g.restore();
    },
  });

  // ---------- the parlor lamp ----------
  // A dome in rows: t goes from the crown to the hem, a is the angle round it.
  const dome = (a, t) => {
    const r = 19.8 * Math.sin(Math.min(1, t * 0.97 + 0.03) * Math.PI * 0.5) ** 0.85;
    return [21 + Math.sin(a) * r, 0.6 + 11.6 * t ** 1.5 + Math.cos(a) * t * 0.9];
  };
  const SHADE = (() => {
    const out = [];
    const rows = [[0, 0.2, 6, () => '#e8a020'], [0.2, 0.46, 9, (i) => ['#1f8f7a', '#2fae8a'][i % 2]], [0.46, 0.84, 9, (i) => ['#2f9a4a', '#8fc23a'][i % 2]], [0.84, 1, 15, (i) => ['#d3202f', '#f2a516', '#1c55c4'][i % 3]]];
    for (const [t0, t1, n, color] of rows) {
      for (let i = 0; i < n; i++) {
        const [a, b] = [-Math.PI / 2 + (i / n) * Math.PI, -Math.PI / 2 + ((i + 1) / n) * Math.PI];
        const m = (a + b) / 2;
        out.push(poly([dome(a, t0), dome(m, t0), dome(b, t0), dome(b, t1), dome(m, t1), dome(a, t1)], color(i)));
      }
    }
    return out;
  })();
  const TULIPS = Array.from({ length: 5 }, (_, i) => {
    const a = -1.1 + i * 0.55;
    const [x, y] = dome(a, 0.62);
    const w = 2.5 * Math.cos(a) + 0.5;
    const c = ['#e0385a', '#f0662a', '#c42a88', '#f0662a', '#e0385a'][i];
    return [
      cut(`M${x - w} ${y - 1.4}Q${x - w * 1.1} ${y + 1.8} ${x} ${y + 2.4}Q${x + w * 1.1} ${y + 1.8} ${x + w} ${y - 1.4}L${x + w * 0.45} ${y - 0.2}L${x} ${y - 2}L${x - w * 0.45} ${y - 0.2}Z`, c),
    ];
  }).flat();
  const HEM = P(`M${Array.from({ length: 25 }, (_, i) => dome(-Math.PI / 2 + (i / 24) * Math.PI, 1).map((v) => v.toFixed(2)).join(' ')).join('L')}C40 5 33 0.4 21 0.4C9 0.4 2 5 1.2 12.2Z`);
  add('body.lamp', {
    style: 'leaded', rise: 3, size: [42, 27], axles: [9, 33], seat: [21, 18.8], top: [21, -2], nose: [38, 23], pipe: [1, 24],
    window: P('M10 13.6Q21 14.6 32 13.6V22.8H10Z'),
    behind(g, s) {
      // The bulb is whoever is driving, and they're doing a very good job.
      const a = 0.5 + 0.08 * Math.sin(s.time * 3) + s.speed * 0.25;
      const lit = g.createRadialGradient(21, 15, 0, 21, 15, 24);
      lit.addColorStop(0, `rgba(255, 236, 160, ${a})`);
      lit.addColorStop(0.5, `rgba(255, 205, 100, ${a * 0.35})`);
      lit.addColorStop(1, 'rgba(255, 190, 80, 0)');
      g.fillStyle = lit;
      g.fill(oval(21, 15, 24, 17));
      const cone = g.createLinearGradient(0, 12, 0, 29);
      cone.addColorStop(0, `rgba(255, 232, 150, ${a * 0.8})`);
      cone.addColorStop(1, 'rgba(255, 210, 110, 0.05)');
      g.fillStyle = cone;
      g.fill(P('M3 12H39L48 31.2H-6Z'));
    },
    draw(g) {
      for (const x of [6.4, 35.6]) {
        const post = cut(`M${x - 0.8} 11L${x + 0.8} 11L${x + 1.1} 23L${x - 1.1} 23Z`, BRASS);
        glaze(g, [post, round(x, 17.6, 1.5, 1.2, BRASS)], { wide: 0.45, soft: false });
      }
      const foot = [cut('M4 22.4H12V27H1.6Q1.8 23.8 4 22.4Z', '#0f8f8a'), cut('M12 22.4H21V27H12Z', BRASS), cut('M21 22.4H30V27H21Z', '#0f8f8a'), cut('M30 22.4H38Q40.2 23.8 40.4 27H30Z', BRASS)];
      glaze(g, foot, { shape: P('M4 22.4H38Q40.2 23.8 40.4 27H1.6Q1.8 23.8 4 22.4Z'), rim: 0.95 });
      glaze(g, SHADE, { shape: HEM, wide: 0.42 });
      glaze(g, TULIPS, { wide: 0.45 });
      for (let i = 0; i < 13; i++) { // a fringe of beads
        const [x, y] = dome(-1.45 + (i / 12) * 2.9, 1);
        const b = oval(x, y + 1, 0.62, 0.8);
        pane(g, b, i % 2 ? '#ffd45a' : '#e0385a', [x, y + 1], 0.8, 1, 1);
        lead(g, b, 0.28);
      }
      glaze(g, [round(21, -0.4, 1.5, 1.2, BRASS), round(21, -2, 0.8, 0.9, BRASS)], { wide: 0.45, soft: false });
      const bulb = oval(38.4, 24.6, 1.2);
      pane(g, bulb, '#ffe066', [38.4, 24.6], 1.2, 1, 1);
      lead(g, bulb, 0.45);
    },
    live(g, s) {
      shimmer(g, SHADE, s, { shape: HEM, strong: 0.8 });
      const warm = g.createRadialGradient(21, 13, 0, 21, 13, 17);
      warm.addColorStop(0, `rgba(255, 238, 170, ${0.34 + 0.06 * Math.sin(s.time * 3)})`);
      warm.addColorStop(1, 'rgba(255, 220, 130, 0)');
      inside(g, HEM, () => {
        g.globalCompositeOperation = 'lighter';
        g.fillStyle = warm;
        g.fillRect(0, 0, 42, 14);
      });
    },
  });

  // ---------- the turtle ----------
  const SHELL = P('M4.4 14.4C4.2 5.6 11 1 20.6 1C30.2 1 37 5.6 37.6 14.4Z');
  const SCUTES = (() => {
    const out = [];
    const [w, h] = [7.4, 6.2];
    for (let r = -1; r < 4; r++) {
      for (let c = -1; c < 7; c++) {
        const x = 2 + c * w + (r % 2 ? w / 2 : 0);
        const y = 1.6 + r * h * 0.75;
        const pts = Array.from({ length: 6 }, (_, i) => [x + Math.cos((i / 6) * TAU + Math.PI / 6) * w * 0.577, y + Math.sin((i / 6) * TAU + Math.PI / 6) * h * 0.5]);
        out.push(poly(pts, ['#1f9a54', '#f2a516', '#0f8f8a', '#8fc23a', '#d8602a'][Math.floor(hash(r + 3, c + 5) * 5)]));
        out.push(round(x, y, 1.15, 1, ['#ffd45a', '#c8f07a'][(r + c + 9) % 2]));
      }
    }
    return out;
  })();
  const flipper = (g, x, y, a, k) => at(g, x, y, () => {
    g.rotate(a);
    lay(g, baked('turtle.flipper', 9, 10, k, (c) => {
      c.translate(3, 0);
      glaze(c, [cut('M-2.4 -1Q0 -2 2.6 -1L2.4 2.6L-2.6 2.6Z', '#3fae49'), cut('M-2.6 2.6L2.4 2.6Q1.6 6.4 -4.4 7Q-3.2 4.8 -2.6 2.6Z', '#8fc23a')], { wide: 0.55 });
    }));
  });
  add('body.glassturtle', {
    style: 'leaded', rise: 6.5, size: [47, 19], axles: [12, 31], seat: [20.6, -1.6], open: true, top: [20.6, -6], nose: [45, 11], pipe: [1, 15],
    behind(g, s, size) {
      spill(g, s, size, ['#1f9a54', '#f2a516', '#0f8f8a', '#8fc23a']);
    },
    draw(g) {
      glaze(g, [cut('M5 14Q1.4 14.4 -0.6 17.4Q3 18.4 6.4 17Z', '#3fae49')], { wide: 0.7 });
      const head = [cut('M35 11.6Q37.4 7.6 40.4 5.4L41.6 13.6Q38.6 16 35 16.4Z', '#3fae49'), cut('M40.4 5.4Q46.8 4.4 47.2 8.6L41 9.6Z', '#8fc23a'), cut('M41 9.6L47.2 8.6Q47.4 12.6 41.6 13.6Z', '#5cc04a')];
      glaze(g, head, { wide: 0.6 });
      lead(g, P('M35 11.6Q37.4 7.6 40.4 5.4Q46.8 4.4 47.2 8.6Q47.4 12.6 41.6 13.6Q38.6 16 35 16.4Z'), 0.95);
      lead(g, P('M42.6 11Q44.8 11.6 46.4 10'), 0.4);
      eye(g, 43.6, 7.5, 1.25);
      glaze(g, SCUTES, { shape: SHELL, wide: 0.6, rim: 1.15 });
      const belly = Array.from({ length: 8 }, (_, i) => cut(`M${3 + i * 4.5} 14.2H${7.5 + i * 4.5}V18.6H${3 + i * 4.5}Z`, ['#ffd45a', '#f2b53a', '#e8d27a'][i % 3]));
      glaze(g, belly, { shape: P('M3 14.2H39Q39.4 17.4 36 18.6H7Q3 18 3 14.2Z'), wide: 0.5, rim: 0.95 });
    },
    live(g, s, k) {
      shimmer(g, SCUTES, s, { shape: SHELL });
      const a = Sprites.pace(s, 3, 10);
      flipper(g, 22, 16.4, 0.25 + Math.sin(a) * 0.35, k);
    },
  });

  // ---------- the sailboat ----------
  const MAIN = P('M25 -3C19 2 14.6 8 13.4 14.4L25 14.4Z');
  const JIB = P('M27.4 -1C36 3 42 8.6 44.6 14.8L27.4 14.8Z');
  const SAILS = [
    cut('M12 -4H26V0.6L17 3Z', '#d3202f'), cut('M26 0.6V4.6L14 8L14 3.4Z', '#f0662a'), cut('M26 4.6V8.6L12 12L12 8Z', '#f2a516'), cut('M26 8.6V15H19L12 11.8Z', '#ffd45a'), cut('M12 11.8L19 15H12Z', '#f0662a'),
    round(21.4, 7.4, 2.7, 2.7, '#fff0b0'),
    cut('M27 -2L38 4L27 4.4Z', '#7a2bb0'), cut('M27 4.4L38 4L42 8.4L27 9Z', '#c42a88'), cut('M27 9L42 8.4L46 15H34Z', '#e0385a'), cut('M27 9L34 15H27Z', '#f0662a'),
  ];
  const CLOTH = new Path2D(MAIN);
  CLOTH.addPath(JIB);
  add('body.sailboat', {
    style: 'leaded', rise: 6, size: [47, 29], axles: [11, 34], seat: [7.4, 15.8], open: true, top: [7.4, 12], nose: [45, 21], pipe: [0, 24],
    behind(g, s, size) {
      spill(g, s, size, ['#f2a516', '#d3202f', '#7a2bb0', '#1c55c4', '#0f9cb8']);
    },
    draw(g) {
      glaze(g, [cut('M25.4 -5H27V21H25.4Z', '#a8662a')], { wide: 0.5, soft: false });
      glaze(g, SAILS, { shape: CLOTH, wide: 0.6, rim: 1 });
      const hull = [
        cut('M0 18.4H16V21.4H1.6Z', '#fff0c8'), cut('M16 18.4H32V21.4H16Z', '#ffd45a'), cut('M32 18.4L48 16.4L46 21.4H32Z', '#fff0c8'),
        cut('M0 21.4H12V25.4H2.6Z', '#1c55c4'), cut('M12 21.4H24V25.4H12Z', '#0f9cb8'), cut('M24 21.4H36V25.4H24Z', '#1c55c4'), cut('M36 21.4H47L43 25.4H36Z', '#0f9cb8'),
        cut('M2 25.4H18V30H4Z', '#7a1a3a'), cut('M18 25.4H32V30H18Z', '#b0243a'), cut('M32 25.4H44L38 30H32Z', '#7a1a3a'),
      ];
      glaze(g, hull, { shape: P('M0.4 18.4H33Q41 18.2 47.4 16Q46.4 25 38.4 29H6Q1.4 25 0.4 18.4Z'), wide: 0.55, rim: 1.15 });
      const lamp = oval(43.4, 19.8, 1.1);
      pane(g, lamp, '#ffe066', [43.4, 19.8], 1.1, 1, 1);
      lead(g, lamp, 0.45);
    },
    live(g, s, k) {
      shimmer(g, SAILS, s, { shape: CLOTH });
      // The pennant always knows which way the wind is.
      const wave = (x) => Math.sin(Sprites.pace(s, 5, 12) + x * 0.5) * 0.16 * -x;
      const p = new Path2D();
      for (const [x, y] of [[0, -5], [-3, -4.5], [-6, -4], [-9, -3], [-6, -2.6], [-3, -2.2], [0, -1.8]]) p.lineTo(25.6 + x * 0.8, y + wave(x));
      p.closePath();
      pane(g, p, '#d3202f', [21, -3.4], 4, k, 1);
      lead(g, p, 0.45);
    },
  });

  // ---------- the koi ----------
  const KOI = P('M8.4 10.6C13 4.4 21 1.4 30 1.8C38.6 2.2 45 5.8 47.6 10.8C45 15.6 38.4 18.8 29 19C20 19.2 13 16.8 8.4 10.6Z');
  const SCALES = (() => {
    const out = [];
    for (let c = 8; c >= 0; c--) { // from the tail forward, so each sits over the one behind it
      for (let r = -1; r < 6; r++) {
        const x = 34 - c * 3.5;
        const y = 0.6 + r * 4 + (c % 2 ? 2 : 0);
        const patch = noise(x * 0.17 + 1.3, y * 0.19 + 7.6);
        const color = patch > 0.57 ? '#e8401f' : patch > 0.44 ? '#f58a24' : '#fff2dc';
        out.push(cut(`M${x + 2.6} ${y - 2.1}H${x - 0.6}Q${x - 3.4} ${y - 1.6} ${x - 3.6} ${y}Q${x - 3.4} ${y + 1.6} ${x - 0.6} ${y + 2.1}H${x + 2.6}Z`, color));
      }
    }
    return out;
  })();
  const tail = (k) => baked('koi.tail', 16, 20, k, (c) => glaze(c, [
    cut('M15 9.4Q10 5.4 2.4 0.6Q3.4 5 6.4 8Z', '#e8401f'), cut('M15 9.4L6.4 8Q4.6 9.6 6 11.4Z', '#fff2dc'), cut('M15 9.4L6 11.4Q3 14.4 1.6 19.2Q9.4 15.4 15 9.4Z', '#f58a24'),
  ], { wide: 0.6 }));
  add('body.koi', {
    style: 'leaded', rise: 5.5, size: [48, 20], axles: [14, 34], seat: [26, -0.8], open: true, top: [26, -5], nose: [46, 11], pipe: [6, 15],
    behind(g, s, size, k) {
      spill(g, s, size, ['#f58a24', '#e8401f', '#ffd45a', '#0f9cb8']);
      const a = Sprites.pace(s, 3.4, 13);
      at(g, 11, 10.6, () => {
        g.scale(0.92 + Math.cos(a) * 0.12, 1);
        g.rotate(Math.sin(a) * 0.16);
        g.translate(-15, -9.4);
        lay(g, tail(k));
      });
    },
    draw(g) {
      glaze(g, [cut('M12 6.6Q12.4 0 17.6 -2.6Q18 0.4 17 4.6Z', '#f58a24'), cut('M17 4.6Q18 0.4 17.6 -2.6Q21 -1.4 21.4 2.8Z', '#fff2dc')], { wide: 0.6 });
      const face = [cut('M33.6 0Q37.6 10 33.6 20H39Q42 15 40.6 11Q41.4 5 39 0Z', '#f58a24'), cut('M39 0H50V11H40.6Q41.4 5 39 0Z', '#e8401f'), cut('M40.6 11H50V20H39Q42 15 40.6 11Z', '#fff2dc')];
      shingle(g, SCALES, KOI);
      glaze(g, face, { shape: KOI, wide: 0.55, rim: 1.15 });
      lead(g, P('M45.2 12.6Q46.6 13 47 11.6'), 0.4);
      for (const d of ['M44.4 14.4Q46.4 15.6 46 18', 'M42 16Q43 17.6 42 19.6']) lead(g, P(d), 0.45);
      eye(g, 41.8, 8.2, 1.45);
    },
    live(g, s, k) {
      shimmer(g, SCALES, s, { shape: KOI });
      at(g, 30, 14.6, () => {
        g.rotate(0.5 + Math.sin(Sprites.pace(s, 2.6, 9)) * 0.35);
        lay(g, baked('koi.fin', 9, 9, k, (c) => {
          c.translate(6, 0);
          glaze(c, [cut('M1.4 0Q-5 1 -6 6.6Q-2.6 5.8 -1 4Z', '#e8401f'), cut('M1.4 0L-1 4Q0.4 5.4 0.4 7.4Q2.8 4 1.4 0Z', '#f58a24')], { wide: 0.5 });
        }));
      });
    },
  });

  // ---------- the peacock ----------
  // One tail feather, 23 long, growing upward from 0,0.
  const feather = (k, size = 1) => baked(`peacock.feather.${size}`, 10 * size, 25 * size, k, (c) => {
    c.translate(5 * size, 24 * size);
    c.scale(size, size);
    glaze(c, [
      cut('M0 0L-1.9 -13.6L0 -14.6Z', '#12924f'), cut('M0 0L1.9 -13.6L0 -14.6Z', '#8fc23a'),
      cut('M0 -13Q-5 -15.6 -3.8 -20Q-2.6 -23 0 -23.4Z', '#0f8f8a'), cut('M0 -13Q5 -15.6 3.8 -20Q2.6 -23 0 -23.4Z', '#1fae7a'),
      round(0, -18.4, 2.7, 3.2, '#f2a516'), round(0, -18.2, 1.75, 2.1, '#1c55c4'), round(0, -17.7, 0.85, 1.05, '#7a2bb0'),
    ], { wide: 0.45 });
  });
  Styles.glass.feather = feather;
  const TRAIN = 9;
  const BIRD = P('M9 15.4C15 11.6 24 13 30.4 15C34 13 35.4 7 37.4 3.4C38.8 0.8 42.6 0.6 43.8 3.2C44.6 5 43.4 7.2 42.4 9.4C40.6 14 41.4 19 38 23C35 26.2 18 26.6 12.6 23.4C9.4 21.4 8 18 9 15.4Z');
  const PLUMAGE = (() => {
    const out = [];
    for (let c = 7; c >= 0; c--) for (let r = 0; r < 5; r++) {
      const x = 33 - c * 3.6;
      const y = 12.6 + r * 3.4 + (c % 2 ? 1.7 : 0);
      out.push(cut(`M${x + 2.6} ${y - 1.8}H${x - 0.6}Q${x - 3.4} ${y - 1.4} ${x - 3.6} ${y}Q${x - 3.4} ${y + 1.4} ${x - 0.6} ${y + 1.8}H${x + 2.6}Z`, ['#1c55c4', '#0f8f8a', '#12924f', '#f2a516'][Math.min(3, Math.floor(c / 2) + (hash(c, r) > 0.7 ? 1 : 0))]));
    }
    out.push(cut('M33 12L44 12L41 26L33 26Z', '#1a3fb0'), cut('M34 8.4L44.6 8.4L43 13L32 14Z', '#2f6fe0'), cut('M34 4.6H45L44.6 8.4H34Z', '#1a3fb0'), cut('M34 0H45V4.6H34Z', '#2f6fe0'));
    return out;
  })();
  add('body.peacock', {
    style: 'leaded', rise: 6.5, size: [48, 26], axles: [16, 35], seat: [25, 11], open: true, top: [25, 7], nose: [45, 5], pipe: [6, 23],
    behind(g, s, size, k) {
      spill(g, s, size, ['#12924f', '#f2a516', '#0f8f8a', '#1c55c4', '#7a2bb0']);
      // Shows off at a cruise. Tucks it in to go fast.
      const open = 1 - s.speed * 0.62;
      const wave = Sprites.pace(s, 2, 7);
      const img = feather(k);
      for (const row of [1, 0]) {
        for (let i = 0; i < TRAIN - row; i++) {
          const q = (i + row * 0.5) / (TRAIN - 1);
          const a = -1.66 + q * 2.05 * open + Math.sin(wave + i * 0.6) * 0.03;
          at(g, 15, 19, () => {
            g.rotate(a);
            const z = (row ? 0.86 : 1) * (1 - 0.1 * Math.abs(q - 0.5));
            g.scale(z, z);
            g.translate(-5, -24);
            lay(g, img);
          });
        }
      }
    },
    draw(g) {
      for (const [x, y] of [[37.6, -4.4], [39.8, -5.2], [42, -4.6]]) { // crest
        lead(g, P(`M40.4 1.2L${x} ${y}`), 0.45);
        glaze(g, [round(x, y, 0.95, 0.95, '#0f9cb8')], { wide: 0.35, soft: false });
      }
      shingle(g, PLUMAGE, BIRD);
      lead(g, BIRD, 1.1);
      glaze(g, [cut('M43.6 2.8L48.4 4.8L43.8 5.6Z', '#f2a516')], { wide: 0.5, soft: false });
      eye(g, 41.4, 3.4, 1.15);
    },
    live(g, s) {
      shimmer(g, PLUMAGE, s, { shape: BIRD });
    },
  });

  // ---------- the cathedral ----------
  // A pointed window: middle, foot, width and height, cut into a few panes.
  const lancet = (x, y, w, h) => `M${x - w / 2} ${y}V${y - h + w * 0.8}Q${x - w / 2} ${y - h + w * 0.2} ${x} ${y - h}Q${x + w / 2} ${y - h + w * 0.2} ${x + w / 2} ${y - h + w * 0.8}V${y}Z`;
  const WALLS = (() => {
    const out = [];
    const stone = ['#8f9ad0', '#a8a0d8', '#7f8fc8', '#b8b4e0'];
    for (let r = 0; r < 6; r++) for (let c = 0; c < 9; c++) {
      const [x, y] = [1 + c * 4.8 - (r % 2) * 2.4, 12.6 + r * 3.3];
      out.push(cut(`M${x} ${y}H${x + 4.8}V${y + 3.3}H${x}Z`, stone[Math.floor(hash(c, r + 40) * 4)]));
    }
    return out;
  })();
  const NAVE = P('M2.6 12.4H37V31.4H1.4V16Z');
  const ROOF = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) {
    const [x, y] = [0.4 + c * 4.6 - (r % 2) * 2.3, 4.4 + r * 2.8];
    ROOF.push(cut(`M${x} ${y}H${x + 4.6}V${y + 1.6}Q${x + 2.3} ${y + 4} ${x} ${y + 1.6}Z`, ['#1c55c4', '#1a3f9a', '#2f6fe0', '#3a3aa8'][Math.floor(hash(c, r + 60) * 4)]));
  }
  const TILES = P('M5.6 4.4H36.4L38 13H0.4Z');
  const TOWER = (() => {
    const out = [];
    const stone = ['#a8a0d8', '#c4bce8', '#9aa4dc', '#b8b4e0'];
    for (let r = 0; r < 9; r++) for (let c = 0; c < 4; c++) out.push(cut(`M${35 + c * 4 - (r % 2) * 2} ${2 + r * 3.4}H${39 + c * 4 - (r % 2) * 2}V${5.4 + r * 3.4}H${35 + c * 4 - (r % 2) * 2}Z`, stone[Math.floor(hash(c, r + 80) * 4)]));
    return out;
  })();
  const KEEP = P('M36 2.6H50V31.4H36Z');
  const LIGHTS = [
    [6.2, 28.4, 4.4, 12], [27.8, 28.4, 4.4, 12], [33.2, 28.4, 3, 9.6],
  ].flatMap(([x, y, w, h], n) => {
    const c = [['#d3202f', '#f2a516', '#ffd45a'], ['#12924f', '#ffd45a', '#f2a516'], ['#c42a88', '#f2a516', '#d3202f']][n];
    return [0, 1, 2].map((i) => {
      const [t, b] = [y - h + (h / 3) * i, y - h + (h / 3) * (i + 1)];
      return { ...cut(`M${x - w / 2} ${t}H${x + w / 2}V${b}H${x - w / 2}Z`, c[i]), in: P(lancet(x, y, w, h)) };
    });
  });
  const DOOR = lancet(43, 31.4, 7, 11);
  const ROSE = [43, 11.6];
  const wheelOf = (k, r, n = 12) => baked('cathedral.rose', r * 2 + 2, r * 2 + 2, k, (c) => {
    c.translate(r + 1, r + 1);
    const parts = [];
    for (let i = 0; i < n; i++) {
      const [a, b] = [(i / n) * TAU, ((i + 1) / n) * TAU];
      const m = (a + b) / 2;
      const p = new Path2D();
      p.arc(0, 0, r, a, b);
      p.lineTo(0, 0);
      p.closePath();
      parts.push({ p, color: JEWELS[i % 3 === 0 ? 0 : i % 3 === 1 ? 2 : 1], at: [Math.cos(m) * r * 0.65, Math.sin(m) * r * 0.65], r: r * 0.4 });
    }
    for (let i = 0; i < n; i++) { const m = ((i + 0.5) / n) * TAU; parts.push(round(Math.cos(m) * r * 0.76, Math.sin(m) * r * 0.76, r * 0.15, r * 0.15, i % 2 ? '#ffd45a' : '#8fe0f0')); }
    parts.push(round(0, 0, r * 0.36, r * 0.36, '#ffd45a'), round(0, 0, r * 0.16, r * 0.16, '#d3202f'));
    glaze(c, parts, { wide: 0.42 });
    lead(c, oval(0, 0, r), 0.9);
  });
  add('body.cathedral', {
    style: 'leaded', rise: 9, size: [51, 31], axles: [11, 39], seat: [17, 22.4], top: [18, 4], nose: [48, 26], pipe: [1, 28],
    window: P(lancet(17, 28.6, 11, 15)),
    behind(g, s, size) {
      spill(g, s, size, ['#d3202f', '#f2a516', '#12924f', '#1c55c4', '#7a2bb0', '#ffd45a']);
      // It is lit from the inside, whatever the time of day.
      const a = 0.5 + 0.1 * Math.sin(s.time * 1.6);
      const halo = g.createRadialGradient(43, 9, 3, 43, 9, 24);
      halo.addColorStop(0, `rgba(255, 232, 160, ${a})`);
      halo.addColorStop(1, 'rgba(255, 210, 120, 0)');
      g.fillStyle = halo;
      g.fill(oval(43, 9, 24));
      for (let i = 0; i < 9; i++) {
        const t = (i / 9) * TAU + s.time * 0.16;
        const beam = g.createRadialGradient(43, 6, 4, 43, 6, 25);
        beam.addColorStop(0, css(shade(JEWELS[i % 7], 1.35), 0.4));
        beam.addColorStop(1, css(hex(JEWELS[i % 7]), 0));
        g.fillStyle = beam;
        g.fill(P(`M43 6L${43 + Math.cos(t) * 25} ${6 + Math.sin(t) * 25}L${43 + Math.cos(t + 0.24) * 25} ${6 + Math.sin(t + 0.24) * 25}Z`));
      }
    },
    draw(g) {
      // Spires: one tall, two small.
      const spire = (x, y, w, h, c) => {
        glaze(g, [cut(`M${x - w / 2} ${y}L${x} ${y - h}L${x} ${y}Z`, c[0]), cut(`M${x} ${y - h}L${x + w / 2} ${y}L${x} ${y}Z`, c[1])], { wide: 0.5 });
        lead(g, P(`M${x - w / 2} ${y}L${x} ${y - h}L${x + w / 2} ${y}Z`), 0.95);
        glaze(g, [round(x, y - h - 0.6, 0.8, 0.8, '#ffd45a')], { wide: 0.35, soft: false });
      };
      spire(43, 3, 10, 10.6, ['#2f6fe0', '#1a3f9a']);
      spire(37.4, 3, 3.6, 6, ['#7a2bb0', '#4a1f8a']);
      spire(48.6, 3, 3.6, 6, ['#7a2bb0', '#4a1f8a']);
      glaze(g, WALLS, { shape: NAVE, wide: 0.36, rim: 0.95 });
      glaze(g, ROOF, { shape: TILES, wide: 0.42, rim: 0.95 });
      for (let i = 0; i < 6; i++) glaze(g, [round(8.4 + i * 5, 3.6, 0.7, 0.9, '#ffd45a')], { wide: 0.3, soft: false });
      glaze(g, TOWER, { shape: KEEP, wide: 0.36, rim: 1.05 });
      for (const q of LIGHTS) inside(g, q.in, () => glaze(g, [q], { wide: 0.4 }));
      for (const q of LIGHTS) lead(g, q.in, 0.75);
      const nook = P(lancet(17, 28.6, 11, 15));
      g.fillStyle = '#2a2458';
      g.fill(nook);
      const lit = g.createRadialGradient(17, 21, 0, 17, 21, 9);
      lit.addColorStop(0, '#ffe08a');
      lit.addColorStop(1, 'rgba(220, 110, 40, 0.5)');
      g.fillStyle = lit;
      g.fill(nook);
      lead(g, nook, 1.05);
      const door = P(DOOR);
      glaze(g, [cut('M39 20H43V32H39Z', '#b0243a'), cut('M43 20H47V32H43Z', '#d3202f'), round(43, 24, 1.6, 1.6, '#ffd45a')], { shape: door, wide: 0.45, rim: 0.85 });
      glaze(g, [cut('M0.4 29.4H51V32H0.4Z', '#6a62a8')], { wide: 0.7, soft: false });
      const lamp = oval(49, 27.6, 1.1);
      pane(g, lamp, '#ffe066', [49, 27.6], 1.1, 1, 1);
      lead(g, lamp, 0.45);
    },
    live(g, s, k) {
      lead(g, P(lancet(17, 28.6, 11, 15)), 1);
      at(g, ...ROSE, () => {
        g.rotate(Sprites.pace(s, 0.35, 2.4));
        g.translate(-6.2, -6.2);
        lay(g, wheelOf(k, 5.2));
      });
      // Candles inside: each window has its own flicker.
      LIGHTS.forEach((q, i) => {
        const v = 0.28 + 0.24 * Math.sin(s.time * (2 + (i % 3) * 0.5) + i * 1.3);
        const lit = g.createRadialGradient(...q.at, 0, ...q.at, q.r * 1.6);
        lit.addColorStop(0, `rgba(255, 246, 200, ${v})`);
        lit.addColorStop(1, 'rgba(255, 220, 140, 0)');
        inside(g, q.in, () => { g.fillStyle = lit; g.fill(q.p); });
      });
      shimmer(g, ROOF, s, { shape: TILES });
      shimmer(g, TOWER, s, { shape: KEEP, strong: 0.5 });
    },
  });

  // ---------- the carousel ----------
  // A horse mid-gallop, 13 by 12, facing right. Four sets of colours.
  const COATS = [['#fff2dc', '#e0385a', '#f2a516'], ['#8fd0f0', '#7a2bb0', '#ffd45a'], ['#ffb8c8', '#0f9cb8', '#f2a516'], ['#ffd98a', '#12924f', '#d3202f'], ['#d8c4ff', '#1c55c4', '#ffd45a']];
  const horse = (k, n, size = 1) => baked(`carousel.horse.${n % 5}.${size}`, 15 * size, 14 * size, k, (c) => {
    const [coat, saddle, mane] = COATS[n % 5];
    c.scale(size, size);
    glaze(c, [
      cut('M3 5.4Q-0.8 4.4 -0.4 9.6Q1.4 9.6 3 7.6Z', mane),
      cut('M10.4 7.4L13.6 8.4L13 11.2L11.6 11L11.8 9.6L9.4 9Z', coat), cut('M2.4 7L4.6 8.8L2.2 12.6L0.6 11.8L2 9.6Z', coat),
      cut('M10.6 -0.2Q7.2 0.8 6.8 5L9.4 5L11.4 1.6Z', mane),
      cut('M2.4 5.8Q3.6 4.2 7.6 4.8Q9.6 4.2 10.4 1.2L11 -0.4L12 0.8L15 3.4L14 4.8L11.8 4.2Q11.8 7 10.6 8.4Q7 10 4 9Q2 8 2.4 5.8Z', coat),
      cut('M4.4 4.6H8L8.4 8.4Q6.2 9 4.2 8.4Z', saddle),
    ], { wide: 0.45, soft: false });
    c.fillStyle = LEAD;
    c.fill(oval(12.2, 2.3, 0.4));
  });
  Styles.glass.horse = horse;
  // The roof turns, so its stripes are worked out from the angle every time.
  const TENT = ['#d3202f', '#fff2dc', '#1c55c4', '#ffd45a'];
  function canopy(g, turn, x, y, w, h, n = 16) {
    const hem = (a) => [x + Math.sin(a) * w, y + h + Math.cos(a) * h * 0.12];
    const top = (a) => [x + Math.sin(a) * w * 0.1, y];
    const step = TAU / n;
    const first = Math.ceil((-Math.PI / 2 - turn) / step) - 1;
    const strips = [];
    for (let i = first; i * step + turn < Math.PI / 2; i++) {
      const a = Math.max(-Math.PI / 2, i * step + turn);
      const b = Math.min(Math.PI / 2, (i + 1) * step + turn);
      if (b - a < 0.02) continue;
      const color = TENT[((i % 4) + 4) % 4];
      const [p, q, r, t] = [top(a), top(b), hem(b), hem(a)];
      const roof = P(`M${p[0]} ${p[1]}L${q[0]} ${q[1]}Q${q[0] + (r[0] - q[0]) * 0.36} ${y + h * 0.62} ${r[0]} ${r[1]}L${t[0]} ${t[1]}Q${p[0] + (t[0] - p[0]) * 0.36} ${y + h * 0.62} ${p[0]} ${p[1]}Z`);
      const m = (r[0] + t[0]) / 2;
      const flap = P(`M${t[0]} ${t[1]}L${r[0]} ${r[1]}V${r[1] + 1.6}Q${m} ${r[1] + 4.6} ${t[0]} ${t[1] + 1.6}Z`);
      strips.push([roof, flap, color, TENT[(((i + 1) % 4) + 4) % 4], m, r[1]]);
    }
    for (const [roof, flap, color, other, m, base] of strips) {
      pane(g, roof, color, [m, y + h * 0.66], h, 1, 1);
      pane(g, flap, other, [m, base + 1.4], 3, 1, 1);
    }
    for (const [roof, flap] of strips) {
      lead(g, roof, 0.5);
      lead(g, flap, 0.5);
    }
  }
  const RIDERS = 4;
  function ring(g, s, k, front) {
    const turn = Sprites.pace(s, 0.9, 3.4);
    for (let i = 0; i < RIDERS; i++) {
      const a = (i / RIDERS) * TAU + turn;
      const z = Math.cos(a);
      if (z > 0 !== front) continue;
      const x = 25 + Math.sin(a) * 17;
      const y = 16.4 + z * 1.6 + Math.sin(turn * 3 + i * 2.2) * 1.4;
      const size = 0.95 + z * 0.13;
      lead(g, P(`M${x} 8V28`), 0.95);
      const pole = P(`M${x} 8V28`);
      g.lineWidth = 0.5;
      g.strokeStyle = z > 0 ? '#ffe08a' : '#b8862c';
      g.stroke(pole);
      at(g, x, y, () => {
        g.scale(z > 0 ? size : -size, size); // the far side is going the other way
        g.translate(-7, -5);
        lay(g, horse(k, i));
      });
    }
  }
  add('body.glasscarousel', {
    style: 'leaded', rise: 7, size: [50, 31], axles: [10, 39], seat: [25, 20.6], top: [25, -5], nose: [47, 28], pipe: [1, 28],
    window: P('M17.6 11H32.4V26H17.6Z'),
    behind(g, s, size, k) {
      spill(g, s, size, ['#d3202f', '#ffd45a', '#1c55c4', '#12924f', '#c42a88']);
      const lit = g.createRadialGradient(25, 17, 2, 25, 17, 27);
      lit.addColorStop(0, `rgba(255, 226, 150, ${0.6 + 0.1 * Math.sin(s.time * 4)})`);
      lit.addColorStop(1, 'rgba(255, 200, 110, 0)');
      g.fillStyle = lit;
      g.fill(oval(25, 17, 27, 19));
      ring(g, s, k, false);
    },
    draw(g) {
      // The drum in the middle, with a mirror behind the driver.
      const drum = [cut('M16 10H20V26H16Z', '#c42a88'), cut('M20 10H30V26H20Z', '#8fe0f0', 0.8), cut('M30 10H34V26H30Z', '#c42a88'), cut('M16 24H34V27H16Z', BRASS)];
      glaze(g, drum, { wide: 0.6 });
      const deck = Array.from({ length: 12 }, (_, i) => cut(`M${0.6 + i * 4.1} 26.4H${4.7 + i * 4.1}V31H${0.6 + i * 4.1}Z`, ['#d3202f', '#ffd45a', '#1c55c4', '#ffd45a'][i % 4]));
      glaze(g, deck, { shape: P('M2 26.4H48Q50 27 50 28.6L48 31.2H2L0 28.6Q0 27 2 26.4Z'), wide: 0.45, rim: 1 });
      glaze(g, [cut('M24.4 -6H25.6V-1H24.4Z', BRASS), round(25, -1.4, 1.5, 1.2, '#ffd45a')], { wide: 0.4, soft: false });
    },
    live(g, s, k) {
      ring(g, s, k, true);
      canopy(g, Sprites.pace(s, 0.9, 3.4), 25, -1, 24.6, 9.4);
      // Bulbs round the rim, chasing each other.
      const lit = Math.floor(Sprites.pace(s, 7, 16));
      for (let i = 0; i < 13; i++) {
        const a = -1.5 + (i / 12) * 3;
        const [x, y] = [25 + Math.sin(a) * 24.6, 8.4 + Math.cos(a) * 1.1];
        const on = (i + lit) % 3 === 0;
        if (on) { g.fillStyle = 'rgba(255, 236, 150, 0.55)'; g.fill(oval(x, y, 1.9)); }
        g.fillStyle = on ? '#fffbe0' : '#e0a63a';
        g.fill(oval(x, y, 0.75));
        lead(g, oval(x, y, 0.75), 0.25);
      }
      for (let i = 0; i < 9; i++) {
        const on = (i + lit) % 3 === 0;
        g.fillStyle = on ? '#fffbe0' : '#c4862c';
        g.fill(oval(5 + i * 5, 28.8, 0.7));
      }
      const wave = (x) => Math.sin(Sprites.pace(s, 5, 12) + x * 0.6) * 0.12 * x;
      const p = P(`M24.8 -6.4L${21.4} ${-6 + wave(3)}L${17.6} ${-4.8 + wave(6)}L${21.4} ${-4 + wave(3)}L24.8 -3.4Z`);
      pane(g, p, '#d3202f', [21, -5], 4, k, 1);
      lead(g, p, 0.45);
    },
  });
})();
