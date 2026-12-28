// Signature moves for the brick cars.
(() => {
  const { stage, bit, ease, between, pop, hold, mix, fine, backdrop, reset, cue, spill, put, along, room, hash, wrap, TAU, at, oval, P, baked, lay } = Showtime;
  const { cut, piece, build, plan, shade, tyre, U, PIECES, TRUCK, CARSET } = Styles.studs;
  const big = (v, id, w, h, draw) => cut(`big.${id}`, w, h, fine(v), draw);
  const COLORS = ['#d42a22', '#f5c518', '#1f6fd0', '#43a53b', '#f58220', '#f2f2ee'];
  const loose = (k, i) => baked(`studs.loose.${i % 12}`, 8, 6, k, (c) => { c.translate(1.5, 2); c.rotate((i % 5) * 0.4 - 0.8); piece(c, 1 + (i % 3 === 0 ? 1 : 0), COLORS[i % 6], { u: 2.4 }); });
  const sky = (g, v, on, color) => backdrop(g, v, on, [color, shade(color, 1.35)]);
  const board = (g, v, on, color = '#43a53b') => { const h = 7 * on; g.fillStyle = shade(color, 0.7); g.fillRect(0, v.H - h, v.W, h + 1); g.fillStyle = color; g.fillRect(0, v.H - h + 1.4, v.W, h); for (let r = 0; r < 2; r++) for (let x = 1; x < v.W; x += 3.6) { const y = v.H - h + 2 + r * 2.6; g.fillStyle = shade(color, 0.78); g.fill(oval(x + r * 1.8 + 0.1, y + 0.25, 1.2, 0.72)); g.fillStyle = shade(color, 1.16); g.fill(oval(x + r * 1.8, y, 1.2, 0.7)); } };
  const model = (v, id, rows, u = 3, o = {}) => cut(`big.${id}`, rows[0].length * u, rows.length * u + 1, fine(v), (c) => build(c, rows, { u, y: 1, longest: 3, ...o }));
  const stand = (g, v, id, rows, x, y, u = 3, o) => put(g, model(v, id, rows, u, o), x, y, [(rows[0].length * u) / 2, rows.length * u + 1]);
  const sign = (g, v, x, y, z, text, color = '#f5c518', size = 9) => { if (z < 0.02) return; at(g, x, y, () => { g.scale(z, z); g.font = `900 ${size}px "Arial Black", system-ui, sans-serif`; const u = size * 0.62; const n = Math.ceil((g.measureText(text).width + size) / u); g.translate((-n * u) / 2, -size); lay(g, big(v, `tile.${text}`, n * u, size * 2, (c) => { piece(c, n, color, { u, h: size * 1.7 }); c.font = `900 ${size}px "Arial Black", system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#16181d'; c.fillText(text, (n * u) / 2, size * 0.92); })); }); };
  const CLOUD = ['  wwww    ', ' wwwwwww  ', 'wwwwwwwwww'];
  const clouds = (g, v, t, on) => { g.globalAlpha = on; for (let i = 0; i < Math.ceil(v.W / 90); i++) stand(g, v, 'cloud', CLOUD, wrap(i * 90 + t * 4, v.W + 60) - 30, 16 + (i % 3) * 9, 2.6); };

  // A whole set of pieces, on the way from one thing to another. from/to: lists of { x, y, n, color } in art pixels
  // from the middle of the road. q: 0 to 1 for each, a little staggered.
  const parts = (rows, y0, opt = {}) => plan(rows, 4).map((q) => ({ x: q.x * U - (opt.wide || 60) / 2, y: y0 + q.y * U, n: q.n, color: q.color, studs: !q.above, kind: (opt.kinds || {})[`${q.x},${q.y}`] || '' }));
  const drawPiece = (g, q, x, y, turn = 0) => at(g, x + (q.n * U) / 2, y + U / 2, () => { if (turn) g.rotate(turn); g.translate((-q.n * U) / 2, -U / 2); piece(g, q.n, q.color, { kind: q.kind, studs: q.studs }); });
  // Out in every direction, down onto the road, and it stays there. s: seconds since it blew.
  function scatter(q, i, s, floor) {
    const vx = (hash(i, 1) - 0.5) * 130 + q.x * 1.4; const vy = -(70 + hash(i, 2) * 90); const G = 260; const y0 = q.y;
    const land = (-vy + Math.sqrt(vy * vy + 2 * G * Math.max(0, floor - y0))) / G;
    if (s < land) return [q.x + vx * s, y0 + vy * s + (G * s * s) / 2, (hash(i, 3) - 0.5) * 16 * s];
    const u = s - land; const hop = Math.max(0, 34 * u - (G * u * u) / 2);
    return [q.x + vx * land + vx * 0.2 * Math.min(u, 0.3), floor - hop, Math.round(((hash(i, 3) - 0.5) * 16 * land) / Math.PI) * Math.PI];
  }

  Object.assign(Moves, {
    // ---------- broadside ----------
    'body.brickpirate': {
      length: 8.6, start: reset, shots: [3.3, 3.9, 4.5, 5.1],
      step(car, t, dt, pose) {
        const sea = hold(t, 0.8, 8.2, 0.8); pose.dy = sea * (7 + Math.sin(t * 2.2) * 2); pose.spin = sea * Math.sin(t * 1.7) * 0.06;
        for (const [i, s0] of this.shots.entries()) cue(car, t, s0, (g, v) => { pose.dx = -6; for (let q = 0; q < 6; q++) bit(car, v, v.cx + 20, v.H - 18, { vx: 40 + Math.random() * 60, vy: 10 + Math.random() * 30, fall: -20, life: 0.8, front: true, art: baked('studs.smoke', 5, 5, v.unit, (c) => { c.translate(1, 2); piece(c, 1, '#c8ced8', { u: 2.6 }); }) }); spill(car, v, v.cx + room(v, 88, 0.29), v.H * (0.62 - i * 0.05), i === 3 ? 50 : 14, i === 3 ? 230 : 130, (k, n) => baked(`studs.kraken.${n % 3}`, 7, 6, k, (c) => { c.translate(1.5, 2); c.rotate(n); piece(c, 1, ['#7a4ab8', '#9a6ad8', '#f29ac0'][n % 3], { u: 2.6 }); })); });
        pose.dx = this.shots.some((s0) => t > s0 && t < s0 + 0.12) ? -5 : pose.dx;
      },
      wave(g, v, t, h, color, n) { const u = 5; const img = big(v, `wave${n}`, u * 4, u * 9, (c) => build(c, ['ww  ', 'bbb ', 'bbbb', 'bbbb', 'bbbb', 'bbbb', 'bbbb', 'bbbb'].map((r) => r.replaceAll('b', n === 1 ? 'T' : 'b')), { u })); along(v, u * 4, (x, i) => put(g, img, x, v.H - h + Math.round(Math.sin(t * 2 + i * 0.8 + n) * 1.4) * 1.2)); void color; },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.5, 8.6, 0.6); sky(g, v, on, '#4aa8e0'); clouds(g, v, t, on); g.globalAlpha = on; const sea = hold(t, 0.8, 8.4, 0.7); this.wave(g, v, t, 17 * sea, 'T', 1);
          // Eight arms, four in the box.
          const up = ease(between(t, 1.5, 2.6)) * (1 - ease(between(t, 5.1, 5.5))); const hurt = this.shots.some((s0) => t > s0 && t < s0 + 0.25);
          if (up > 0.01) at(g, v.cx + room(v, 88, 0.29), v.H - 4 + (1 - up) * 60, () => {
            for (let a = 0; a < 4; a++) { let [x, y, turn] = [(a - 1.5) * 22, 0, (a - 1.5) * 0.22]; for (let i = 0; i < 9; i++) { const u = 5.4 - i * 0.4; turn += Math.sin(t * 2.6 + a * 1.6 + i * 0.5) * 0.17 + (a < 2 ? -0.05 : 0.05); at(g, x, y, () => { g.rotate(turn); piece(g, 1, i % 2 ? '#7a4ab8' : '#8f5fd0', { u, studs: i === 8 }); g.fillStyle = '#f29ac0'; g.fill(oval(u * 0.5, u * 0.5, u * 0.2)); }); x += Math.sin(turn) * u * 0.9; y -= Math.cos(turn) * u * 0.9; } }
            stand(g, v, 'krakenhead', ['   vvvvvv   ', '  vvvvvvvv  ', ' vvvvvvvvvv ', ' vvvvvvvvvv ', ' vvvvvvvvvv ', 'vvvvvvvvvvvv', 'vvvvvvvvvvvv'], 0, 4 + Math.sin(t * 3) * 1.5, 4.4); for (const d of [-1, 1]) at(g, d * 9 - 4, -20 + Math.sin(t * 3) * 1.5, () => { piece(g, 2, '#f2f2ee', { u: 4, h: hurt ? 3 : 5, studs: false }); g.fillStyle = '#16181d'; g.fill(oval(4 - 1.4, hurt ? 1.5 : 2.7, hurt ? 0.8 : 1.5)); }); at(g, -6, -10 + Math.sin(t * 3) * 1.5, () => { g.fillStyle = '#3a1a5a'; g.fillRect(0, 0, 12, hurt ? 5 : 1.6); });
          });
          g.globalAlpha = 1;
        });
      },
      over(car, t) { stage(car, (g, v) => { const sea = hold(t, 0.8, 8.4, 0.7); this.wave(g, v, t + 1, 9 * sea, 'b', 2); for (const s0 of this.shots) { const q = between(t, s0 - 0.02, s0 + 0.16); if (q > 0 && q < 1) at(g, mix(v.cx + 24, v.cx + room(v, 88, 0.29) - 14, q), mix(v.H - 20, v.H * 0.62, q), () => { g.rotate(q * 9); piece(g, 1, '#34383f', { u: 5, kind: 'round', studs: false }); }); } sign(g, v, v.cx, v.H * 0.2, Math.min(pop(between(t, 5.6, 5.9)), 1 - ease(between(t, 7.6, 7.9))), 'ARRR!', '#d42a22', 12); }); },
    },

    // ---------- the loop comes in its own bag ----------
    'body.brickracer': {
      length: 9, start: reset,
      ring: (v) => { const r = Math.min(34, v.H * 0.36); return [r, v.H - 5 - r]; },
      step(car, t, dt, pose) {
        stage(car, (g, v) => { const [r] = this.ring(v); const back = ease(between(t, 0.6, 1.3)); const R = room(v, 110, 0.34); if (t < 3) pose.dx = -R * back; else if (t < 3.9) pose.dx = -R * (1 - between(t, 3, 3.9) ** 2); else if (t < 5.9) { const a = between(t, 3.9, 5.9) * TAU * 2; const rr = r - 9; pose.dx = Math.sin(a) * rr; pose.dy = (1 - Math.cos(a)) * rr; pose.spin = -a; } else if (t < 6.6) pose.dx = R * ease(between(t, 5.9, 6.6)); else pose.dx = R * (1 - ease(between(t, 7.4, 8.6))); if (t > 2.4 && t < 3) pose.dx += Math.sin(t * 70) * 0.8; });
        cue(car, t, 6.5, (g, v) => { for (let i = 0; i < 60; i++) bit(car, v, Math.random() * v.W, 0, { vx: (Math.random() - 0.5) * 50, vy: -20 - Math.random() * 60, fall: 40, life: 2.4, front: true, art: loose(v.unit, i) }); });
      },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.5, 9, 0.6); const [r, cy] = this.ring(v); sky(g, v, on, '#6abcf0'); clouds(g, v, t, on); g.globalAlpha = on;
          // A stand full of the same six people.
          const f = Math.floor(t * 6) % 2; const wild = t > 3.9; const u = 3.4; const tier = (n) => big(v, `tier${n}`, 42, 34, (c) => { for (let r2 = 0; r2 < 3; r2++) { for (let i = 0; i < 6; i++) at(c, 2 + i * 7 + (r2 % 2) * 3, 4 + r2 * 9 - (n && (i + r2) % 2 ? 2.4 : 0), () => { piece(c, 1, '#f5c518', { u: 3 }); c.fillStyle = '#16181d'; c.fillRect(0.8, 1, 0.45, 0.7); c.fillRect(1.8, 1, 0.45, 0.7); c.fillRect(0.9, 2.1, 1.3, n ? 0.6 : 0.25); at(c, -0.5, 3, () => piece(c, 1, COLORS[(i * 2 + r2) % 6], { u: 4, h: 3, studs: false })); if (n && (i + r2) % 2) for (const d of [-1.6, 3.8]) at(c, d, -0.6, () => piece(c, 1, COLORS[(i * 2 + r2) % 6], { u: 1.1, h: 4, studs: false })); }); for (let i = 0; i < 4; i++) at(c, i * 10.5, 9.6 + r2 * 9, () => piece(c, 3, '#9aa2ad', { u: 3.5, h: 2.4, studs: false })); } }); along(v, 42, (x, i) => put(g, tier(wild ? (f + i + 40) % 2 : 0), x, v.H - 41 + (1 - on) * 40)); void u;
          board(g, v, on, '#565c68');
          // Snapped together one piece at a time, with about a second to spare.
          const n = Math.round((TAU * r) / 5.4); for (let i = 0; i < n; i++) { const w = between(t, 1 + (i / n) * 1.5, 1.24 + (i / n) * 1.5); if (w <= 0) continue; const gone = between(t, 7.2 + hash(i, 2) * 0.5, 8 + hash(i, 2) * 0.5); const a = (i / n) * TAU + Math.PI / 2; const far = r + (1 - ease(w)) * 30; at(g, v.cx + Math.cos(a) * far, cy + Math.sin(a) * far + gone * gone * 90, () => { g.rotate(a + Math.PI / 2 + gone * 4); g.translate(-2.7, -1.6); piece(g, 1, [COLORS[0], COLORS[5]][i % 2], { u: 5.4, h: 3.6, studs: false }); }); }
          const lights = t < 3.1 ? Math.floor(between(t, 1.8, 3) * 3.99) : 0; at(g, v.cx - room(v, 110, 0.34) + v.wide * 0.8, v.H - 7, () => { if (t < 4) { const z = pop(between(t, 1.4, 1.7)) * (1 - ease(between(t, 3.5, 3.9))); g.scale(z || 0.001, z || 0.001); stand(g, v, 'post', Array(8).fill('k'), 0, 0, 3); at(g, -4, -38, () => { piece(g, 2, '#34383f', { u: 4.4, h: 16 }); ['#d42a22', '#f5c518', '#43a53b'].forEach((c, i) => { const lit = lights === i + 1; g.fillStyle = lit ? shade(c, 1.25) : shade(c, 0.4); g.fill(oval(4.4, 3 + i * 5, 2)); if (lit) { g.fillStyle = Workshop.alpha(c, 0.3); g.fill(oval(4.4, 3 + i * 5, 4.4)); } }); }); } });
          g.globalAlpha = 1;
        });
      },
      over(car, t) { stage(car, (g, v) => { const z = Math.min(pop(between(t, 6.4, 6.8)), 1 - ease(between(t, 8, 8.4))); if (z > 0.02) { const w = Math.sin(t * 9) * 0.14; at(g, v.cx, v.H * 0.3, () => { g.scale(z, z); g.rotate(w); for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) at(g, -22 + x * 5, -14 + y * 5 + Math.sin(x * 0.8 + t * 10) * 1.2, () => piece(g, 1, (x + y) % 2 ? '#16181d' : '#f2f2ee', { u: 5, studs: false })); }); } }); },
    },

    // ---------- one brick, on the floor, in the dark ----------
    'body.rescue': {
      length: 12, start: reset, hit: 6.1,
      step(car, t, dt, pose) {
        stage(car, (g, v) => { const R = room(v, 80, 0.26); if (t < 2.2) pose.dx = R * ease(between(t, 0.8, 2)); else if (t < 5) pose.dx = R; else pose.dx = R * (1 - between(t, 5, this.hit) ** 1.5); });
        pose.dy = t > 0.8 && t < 2 ? Math.abs(Math.sin(t * 14)) * 1.4 : 0; if (t > this.hit) { pose.dx = 0; pose.hidden = t < this.hit + 4.1; }
        for (let i = 0; i < 18; i++) cue(car, t, 2.7 + i * 0.09, (g, v) => { const R = room(v, 80, 0.26); for (let q = 0; q < 2; q++) bit(car, v, v.cx + R + 6, v.H - 26, { vx: 70 + Math.random() * 50, vy: 130 + Math.random() * 40, fall: 170, life: 1.05, front: true, art: baked(`studs.water.${q}`, 5, 5, v.unit, (c) => { c.translate(1, 2); piece(c, 1, q ? '#8fd6f5' : '#4aa8ff', { u: 2.4, studs: false }); }) }); });
        cue(car, t, this.hit, (g, v) => spill(car, v, v.cx, v.H - 16, 14, 180, loose)); cue(car, t, this.hit + 4.05, (g, v) => spill(car, v, v.cx, v.H - 14, 12, 90, loose));
      },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.5, 12, 0.7); sky(g, v, on, '#7ac8f0'); clouds(g, v, t, on); g.globalAlpha = on; const rise = (1 - ease(between(t, 0.4, 1.2))) * 60;
          along(v, 58, (x, i) => { const n = ((i % 3) + 3) % 3; stand(g, v, `town${n}`, [['oooooooooo', 'occooooccc', 'occooooccc', 'oooooooooo', 'occooooccc', 'occooooccc', 'oooooooooo', 'ooonnnoooo', 'ooonnnoooo'], ['   rrrr   ', '  rrrrrr  ', ' rrrrrrrr ', 'tttttttttt', 'tcctttttct', 'tcctnnttct', 'ttttnntttt'], ['aaaaaaaaaa', 'abbabbabba', 'abbabbabba', 'aaaaaaaaaa', 'abbabbabba', 'abbabbabba', 'aaaaaaaaaa', 'abbabbabba', 'abbabbabba', 'aaaaaaaaaa', 'abbabbannn', 'abbabbannn']][n], x + 22, v.H - 5 + rise, 3); });
          board(g, v, on);
          // The house that's on fire, and who's on the roof of it.
          const hx = v.cx + room(v, 80, 0.26) + 66; stand(g, v, 'burning', ['yyyyyyyyyyyy', 'ykkyykkyykky', 'ykkyykkyykky', 'yyyyyyyyyyyy', 'ykkyykkyykky', 'ykkyykkyykky', 'yyyyyyyyyyyy', 'yyyyynnyyyyy', 'yyyyynnyyyyy'], hx, v.H - 5 + rise, 3.6); const out = ease(between(t, 3, 4.4)); const f = Math.floor(t * 8);
          if (rise < 5) for (let i = 0; i < 6; i++) { const tall = Math.max(0, 4 + ((f + i * 2) % 3) - Math.round(out * 7)); at(g, hx - 17 + (i % 3) * 14, v.H - 5 - (i < 3 ? 27 : 14), () => { for (let q = 0; q < tall; q++) at(g, (q % 2) * 0.8, -q * 2.6, () => piece(g, q > 2 ? 1 : 2, ['#f5c518', '#f58220', '#d42a22'][(q + f) % 3], { u: 2.7, studs: q === tall - 1 })); }); }
          const safe = between(t, 4.4, 4.9); const cat = [mix(hx - 6, v.cx + room(v, 80, 0.26) + 4, ease(safe)), v.H - 5 - 33 - Math.sin(safe * Math.PI) * 16 + safe * 6]; if (t < 5) at(g, cat[0], cat[1] - 7, () => { const j = safe ? 0 : Math.abs(Math.sin(t * 8)) * 1.6; g.translate(0, -j); piece(g, 2, '#34383f', { u: 3 }); at(g, 0, 3, () => piece(g, 3, '#34383f', { u: 3, studs: false })); at(g, 9, 0, () => piece(g, 1, '#34383f', { u: 1.8, h: 4, studs: false })); g.fillStyle = '#f5c518'; for (const x of [1.6, 4]) g.fill(oval(x, 1.4, 0.8)); }); 
          // It was there the whole time.
          if (t > 4 && t < this.hit + 0.5) { const q = Math.max(0, t - this.hit); at(g, v.cx - v.wide / 2 - 8 - q * 30, v.H - 9.4 - q * 120 + q * q * 200, () => { g.rotate(q * 12); piece(g, 2, '#1f6fd0', { u: 4 }); if (t > 5 && t < this.hit) { const z = 1 + Math.sin(t * 18) * 0.2; g.strokeStyle = '#ffffff'; g.lineWidth = 0.7; for (let i = 0; i < 5; i++) { const a = Math.PI + (i / 4) * Math.PI; g.beginPath(); g.moveTo(4 + Math.cos(a) * 6 * z, 1 + Math.sin(a) * 5 * z); g.lineTo(4 + Math.cos(a) * 8.4 * z, 1 + Math.sin(a) * 7.4 * z); g.stroke(); } } }); }
          if (t > this.hit && t < this.hit + 4.1) this.pieces(g, v, t - this.hit); g.globalAlpha = 1;
        });
      },
      // Everything the truck was, on its way down, and then on its way back.
      pieces(g, v, s) {
        const y0 = -v.tall + 4; const list = (this.list = this.list || parts(TRUCK, 0, { wide: 62, kinds: { '12,1': 'slope', '16,4': 'slope', '20,5': 'slope', '22,6': 'light', '0,6': 'round' } }));
        at(g, v.cx, v.H, () => {
          for (const [i, x] of [-18, 16].entries()) { const e = ease((s - 2) / 0.4); const out = Math.min(s, 1.4); at(g, mix(x + (i ? 1 : -1) * out * 46, x, e), -4.6 - Math.abs(Math.sin(out * 4)) * 14 * Math.max(0, 1 - out * 0.6) * (1 - e), () => tyre(g, 4.7, out * 9 * (i ? 1 : -1) * (1 - e))); }
          list.forEach((q0, i) => { const q = { ...q0, y: q0.y + y0 }; const back = 2.2 + (1 - q0.y / 22) * 1.35 + hash(i, 9) * 0.12; const e = ease((s - back) / 0.2); const [x, y, a] = scatter(q, i, Math.min(s, 2.1), -U - 0.3); const X = Math.max(-v.cx + 6, Math.min(v.W - v.cx - 12, x)); drawPiece(g, q0, mix(X, q.x, e), mix(y, q.y, e) - Math.sin(e * Math.PI) * 6, a * (1 - e)); const after = s - back - 0.2; if (after > 0 && after < 0.14) { g.strokeStyle = `rgba(255, 255, 255, ${1 - after * 7})`; g.lineWidth = 0.5; g.stroke(oval(q.x + (q.n * U) / 2, q.y + 1.2, q.n * 1.6 + after * 14, 1.6 + after * 14)); } });
          // He's fine. He's used to it.
          const h = s < 0.9 ? 24 + Math.sin(Math.min(1, s / 0.9) * Math.PI) * 26 : mix(24, 7, between(s, 0.9, 1.1)); const lift = ease((s - 2.2) / 1); at(g, 0, -(mix(h, 15, lift)), () => { if (s > 0.9 && s < 1.1) g.scale(1.2, 0.8); Styles.driverAt(g, 'studs', 0, 0, { look: s > 1.3 && s < 2 ? (Math.floor(s * 5) % 2 ? 1 : -1) : 1, mood: s < 1 ? 'scared' : s % 1.4 < 0.12 ? 'blink' : 'ok' }, 0, fine(v)); });
        });
      },
      over(car, t) { stage(car, (g, v) => { const show = (a, b) => Math.min(pop(between(t, a, a + 0.3)), 1 - ease(between(t, b, b + 0.25))); sign(g, v, v.cx, v.H * 0.16, show(4.6, 5.4), 'HERO!', '#43a53b', 10); sign(g, v, v.cx, v.H * 0.16, show(this.hit + 0.02, this.hit + 1.1), 'OW OW OW', '#d42a22', 12); sign(g, v, v.cx, v.H * 0.16, show(10.4, 11.4), '3 LEFT OVER', '#f5c518', 8); if (t > this.hit && t < this.hit + 0.2) { g.fillStyle = `rgba(255, 255, 255, ${0.7 - (t - this.hit) * 3.5})`; g.fillRect(0, -12, v.W, v.H + 12); } }); },
    },

    // ---------- also a plane, also a duck ----------
    'body.switcher': {
      length: 13.4, start: reset,
      step(car, t, dt, pose) { pose.dx = 0; pose.dy = t > 0.5 && t < 1.3 ? Math.abs(Math.sin(t * 20)) * 1.6 : 0; pose.hidden = t > 1.3 && t < 12.1; for (const s0 of [1.35, 5.9, 10.6]) cue(car, t, s0, (g, v) => spill(car, v, v.cx, v.H - 22, 14, 150, loose)); for (const s0 of [8.1, 8.7, 9.3]) cue(car, t, s0, (g, v) => spill(car, v, v.cx + 24, v.H - 26, 5, 80, (k, i) => baked(`studs.quack.${i % 2}`, 6, 6, k, (c) => { c.translate(1, 2); piece(c, 1, i % 2 ? '#f58220' : '#f5c518', { u: 2.4 }); }))); },
      sets() {
        if (this.made) return this.made;
        const car = parts(CARSET, -18.4, { wide: 60, kinds: { '16,1': 'slope', '13,1': 'slope', '20,2': 'slope', '22,3': 'light', '1,1': 'back' } });
        const plane = parts([' b                       ', ' bb        kcc           ', ' bbb     bbbbbbbb        ', ' bbbbbbbbbbbbbbbbbbbbb   ', 'wwwwwwwwwwwwwwwwwwwwwwrs ', '  bbbbbbbbbbbbbbbbbbb    ', '       yyyyyyyyy         ', '         k     k         '], -30, { wide: 62 });
        const duck = parts(['              yyyyy      ', '             yyyyyyy     ', '             yyykyyyooo  ', '             yyyyyyyooo  ', ' y           yyyyyyy     ', ' yyy       yyyyyyyy      ', ' yyyyyyyyyyyyyyyyyyy     ', ' yyyyybbbbbbbbyyyyyy     ', '  yyyyyybbbbyyyyyyy      ', '   yyyyyyyyyyyyyyy       ', '      oo     oo          ', '      ooo    ooo         '], -30.4, { wide: 60 });
        // Every piece has somewhere to be in every set. Where one set needs more, two arrive together.
        const n = Math.max(car.length, plane.length, duck.length); const all = [car, plane, duck].map((l) => { const s = [...l].sort((a, b) => a.y - b.y || a.x - b.x); return Array.from({ length: n }, (_, i) => s[Math.min(s.length - 1, Math.floor((i / n) * s.length))]); });
        return (this.made = { n, all });
      },
      draw(g, v, t) {
        const { n, all } = this.sets(); const legs = [[1.3, 0, 1], [5.9, 1, 2], [10.6, 2, 0]]; const k = [...legs].reverse().find(([s0]) => t >= s0) || legs[0]; const s = t - k[0];
        // Out for a lap, once it's a plane.
        const fly = between(t, 3, 5.8); const a = fly * TAU; const [dx, dy, turn] = t < 5.9 && fly > 0 ? [Math.sin(a) * room(v, 100, 0.32), -(1 - Math.cos(a)) * v.H * 0.2, Math.sin(a * 1) * -0.3] : [0, 0, 0]; const back = fly > 0.25 && fly < 0.75 ? -1 : 1; const waddle = t > 7.6 && t < 10.4 ? Math.sin(t * 8) * 0.09 : 0;
        at(g, v.cx + dx + (waddle ? Math.sin(t * 2.2) * 14 : 0), v.H + dy, () => {
          g.scale(back, 1); g.rotate(turn + waddle);
          for (let i = 0; i < n; i++) { const [from, to] = [all[k[1]][i], all[k[2]][i]]; const w = 0.5 + hash(i, 6) * 0.9; const e = ease((s - w) / 0.32); const [x, y, r] = scatter(from, i, Math.min(s, w) * 0.72, -U - 0.4); const q = e > 0.5 ? to : from; drawPiece(g, q, mix(x, to.x, e), mix(y, to.y, e), r * (1 - e)); }
          const made = s > 1.7; if (made && k[2] === 1) { const f = Math.floor(t * 20) % 2; at(g, 26.6, -19, () => { piece(g, 1, '#f5c518', { u: 1.6, h: f ? 11 : 3, studs: false }); }); at(g, -1.6, -32.6, () => Styles.driverAt(g, 'studs', 0, 0, { look: 1, mood: 'ok' }, 0, fine(v))); } if (made && k[2] === 2) { at(g, -6, -22, () => Styles.driverAt(g, 'studs', 0, 0, { look: 1, mood: 'ok' }, 0, fine(v))); }
        });
      },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.5, 13.4, 0.7); backdrop(g, v, on, ['#c8dcb4', '#e4eed0'], () => { g.fillStyle = 'rgba(255, 255, 255, 0.4)'; for (let x = 0; x < v.W; x += 16) g.fillRect(x, 0, 6, v.H); g.fillStyle = '#f4f0e4'; g.fillRect(0, v.H - 16, v.W, 10); g.fillStyle = '#d0c8b4'; g.fillRect(0, v.H - 16.6, v.W, 0.8); g.fillStyle = '#b8845a'; g.fillRect(0, v.H - 6, v.W, 7); }); g.globalAlpha = on;
          // The box says so right on the front.
          const step = t < 1.3 ? 0 : t < 5.9 ? 1 : t < 10.6 ? 2 : 3; at(g, v.cx - room(v, 128, 0.41), v.H - 5, () => { const z = pop(between(t, 0.6, 1)) * 1.1; g.scale(z || 0.001, z || 0.001); g.fillStyle = '#1f6fd0'; g.fillRect(-22, -36, 44, 36); g.fillStyle = '#f5c518'; g.fillRect(-22, -5, 44, 5); g.fillStyle = '#ffffff'; g.font = '900 11px "Arial Black", system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('3 IN 1', 0, -24, 38); ['CAR', 'PLANE', 'DUCK'].forEach((w, i) => { const lit = (step % 3) === i; g.fillStyle = lit ? '#f5c518' : '#1a5ab0'; g.fillRect(-20 + i * 13.6, -19, 12.6, 11); g.fillStyle = lit ? '#16181d' : '#9ac4f4'; g.font = '800 3.6px system-ui, sans-serif'; g.fillText(w, -13.7 + i * 13.6, -12.4); }); g.strokeStyle = '#123a70'; g.lineWidth = 0.8; g.strokeRect(-22, -36, 44, 36); });
          if (t > 1.3 && t < 12.1) this.draw(g, v, t); g.globalAlpha = 1;
        });
      },
      over(car, t) { stage(car, (g, v) => { const show = (a, b) => Math.min(pop(between(t, a, a + 0.3)), 1 - ease(between(t, b, b + 0.2))); for (const s0 of [8.1, 8.7, 9.3]) sign(g, v, v.cx + 58, v.H * 0.4 - (t - s0) * 14, show(s0, s0 + 0.35), 'QUACK', '#f58220', 8); sign(g, v, v.cx, v.H * 0.16, show(2.9, 3.8), 'PLANE!', '#f5c518', 10); sign(g, v, v.cx, v.H * 0.16, show(12.2, 12.9), 'CAR AGAIN', '#1f6fd0', 9); }); },
    },
  });
  void PIECES; void P;
})();
