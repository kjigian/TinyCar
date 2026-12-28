// Neon signs: bent glass tubes on a dark board. Lit ones glow, dead ones are grey glass, and one is always about to go.
// The style itself and its eight bodies. Scenery is in signscenes.js, moves in signmoves.js.
(() => {
  const { STYLES, add, baked, lay } = Styles;
  const { P, oval, ink, inside, hash, TAU, at } = Styles.tools;
  const { sheet, down, hex, mix, clamp01, alpha } = Workshop;
  const [PINK, BLUE, GREEN, YELLOW, RED, ORANGE, WHITE, PURPLE, MINT] = ['#ff3f9e', '#36b8ff', '#4dff7c', '#ffd23a', '#ff3b30', '#ff8a1f', '#e9f4ff', '#b56bff', '#3fffd8'];
  const BOARD = '#191626';
  const path = (d) => (typeof d === 'string' ? P(d) : d);

  // One tube. lit: 0 is off, 1 is on, anything between is trying.
  function tube(g, d, color, lit = 1, w = 0.75) {
    const p = path(d);
    ink(g, p, w + 0.55, '#08070f');
    if (lit < 0.95) { ink(g, p, w * 0.9, '#5d5a70'); ink(g, p, w * 0.26, '#a5a2b8'); }
    if (lit <= 0.02) return;
    g.save();
    g.globalAlpha *= lit;
    ink(g, p, w * 5.6, alpha(color, 0.07));
    ink(g, p, w * 3.8, alpha(color, 0.12));
    ink(g, p, w * 2.4, alpha(color, 0.24));
    ink(g, p, w * 1.15, color);
    ink(g, p, w * 0.45, 'rgba(255, 255, 255, 0.92)');
    g.restore();
  }
  // Only the light, for tubes that come on over a picture of the dead ones.
  const light = (g, d, color, lit, w = 0.75) => { if (lit > 0.02) tube(g, d, color, 1, w); };
  // The board it's all screwed to. wide: how far it stands out round the shape.
  function board(g, d, wide = 1.6, color = BOARD) {
    const p = path(d);
    ink(g, p, wide * 2 + 0.7, '#3d3856');
    ink(g, p, wide * 2, color);
    g.fillStyle = color;
    g.fill(p);
  }
  const screws = (g, list) => { for (const [x, y] of list) { g.fillStyle = '#4a4660'; g.fill(oval(x, y, 0.42)); g.fillStyle = '#7d7898'; g.fill(oval(x - 0.1, y - 0.12, 0.16)); } };
  const bulbs = (g, list, on, color = '#ffe9a0') => list.forEach(([x, y], i) => { const lit = on(i); ink(g, oval(x, y, 0.55), 0.3, '#08070f'); if (lit) { g.fillStyle = alpha(color, 0.28); g.fill(oval(x, y, 1.5)); } g.fillStyle = lit ? '#fffbe6' : '#6a5a3a'; g.fill(oval(x, y, 0.55)); });

  // Single-stroke letters, 5 wide and 8 high.
  const LETTERS = {
    A: 'M0 8V3L2.5 0L5 3V8M0 5H5', B: 'M0 8V0H3C5 0 5 3.8 3 3.8H0M3 3.8C5.6 3.8 5.6 8 3 8H0', C: 'M5 1.4C3.6 -0.8 0 -0.4 0 4C0 8.4 3.6 8.8 5 6.6', D: 'M0 0V8H2.4C6 8 6 0 2.4 0Z', E: 'M5 0H0V8H5M0 4H3.8', F: 'M5 0H0V8M0 4H3.8',
    G: 'M5 1.4C3.6 -0.8 0 -0.4 0 4C0 8.4 3.8 8.6 5 6.6V4.4H3', H: 'M0 0V8M5 0V8M0 4H5', I: 'M2.5 0V8', K: 'M0 0V8M5 0L0 4.4L5 8', L: 'M0 0V8H5', M: 'M0 8V0L2.5 4.4L5 0V8', N: 'M0 8V0L5 8V0', O: 'M2.5 0C-0.8 0 -0.8 8 2.5 8C5.8 8 5.8 0 2.5 0Z',
    P: 'M0 8V0H3C6 0 6 4.4 3 4.4H0', Q: 'M2.5 0C-0.8 0 -0.8 8 2.5 8C5.8 8 5.8 0 2.5 0ZM3.4 6L5.4 8.4', R: 'M0 8V0H3C6 0 6 4.2 3 4.2H0M3 4.2L5 8', S: 'M5 1.2C3.4 -0.8 0 -0.2 0 2C0 4.4 5 3.6 5 6C5 8.4 1.4 8.6 0 6.8', T: 'M0 0H5M2.5 0V8', U: 'M0 0V5.4C0 8.8 5 8.8 5 5.4V0', V: 'M0 0L2.5 8L5 0', W: 'M0 0L1.2 8L2.5 3.6L3.8 8L5 0', X: 'M0 0L5 8M5 0L0 8', Y: 'M0 0L2.5 4L5 0M2.5 4V8', Z: 'M0 0H5L0 8H5',
    0: 'M2.5 0C-0.8 0 -0.8 8 2.5 8C5.8 8 5.8 0 2.5 0Z', 1: 'M1 1.6L2.8 0V8', 2: 'M0 2C0 -0.8 5 -0.8 5 2C5 4.4 0 5.6 0 8H5', 3: 'M0 0H5L2.4 3.2C6 3.2 6 8 2.4 8C1 8 0.2 7.4 0 6.6', 4: 'M4 8V0L0 5.4H5', 5: 'M5 0H0.6L0.2 3.6C3 2.4 5 3.6 5 5.6C5 8.4 1.4 8.8 0 7', 6: 'M5 1C2 -1 0 2 0 5C0 9 5 9 5 5.6C5 2.8 1 2.6 0 5', 7: 'M0 0H5L2 8', 8: 'M2.5 3.8C-0.4 3.6 -0.2 0 2.5 0C5.2 0 5.4 3.6 2.5 3.8C-1 4 -0.8 8 2.5 8C5.8 8 6 4 2.5 3.8Z', 9: 'M0 7C3 9 5 6 5 3C5 -1 0 -1 0 2.4C0 5.2 4 5.4 5 3', '/': 'M5 0L0 8', '!': 'M2.5 0V5.2M2.5 7.8V8', '-': 'M1 4H4', "'": 'M2.5 0V1.6', '&': 'M5 8L1 2.4C0 0.6 3.6 -0.8 3.6 1.4C3.6 3.4 0 3.8 0 6C0 8.6 4 8.6 5 5',
  };
  const made = new Map();
  const glyph = (ch) => { if (!made.has(ch)) made.set(ch, P(LETTERS[ch] || '')); return made.get(ch); };
  // on(i): how lit letter i is. x, y: middle of the whole thing.
  const words = (g, text, x, y, size, color, { on = () => 1, w = 0.8, gap = 1.55, squash = 0.8 } = {}) => { const z = size / 8; const wide = (text.length * (5 * squash + gap) - gap) * z; [...text].forEach((ch, i) => { if (ch === ' ') return; g.save(); g.translate(x - wide / 2 + i * (5 * squash + gap) * z, y - size / 2); const p = new Path2D(); p.addPath(glyph(ch), new DOMMatrix([z * squash, 0, 0, z, 0, 0])); tube(g, p, typeof color === 'function' ? color(i) : color, on(i), w); g.restore(); }); };
  // Nearly always off. Sometimes, for a moment, not.
  const dying = (t, n = 0) => { const q = Math.floor(t * 11); return hash(Math.floor(t * 0.8), n + 3) > 0.45 ? [0, 0, 0.15, 0, 0, 0.9, 0, 0.5, 0, 0, 0, 0.2][(q + n * 5) % 12] : 0; };
  const buzz = (t, n = 0) => 0.94 + 0.06 * Math.sin(t * 90 + n);
  const cut = (id, w, h, k, draw) => baked(`sign.${id}`, w, h, k, draw);
  // Fast as a pixel colour, bright as a tube.
  const vivid = (r, gr, b) => { const top = Math.max(r, gr, b, 1); const low = Math.min(r, gr, b); const grey = (top - low) / top < 0.16; if (grey) return top > 90 ? [225, 238, 255] : [120, 110, 170]; return [r, gr, b].map((v) => Math.min(255, 40 + 225 * clamp01((v - low * 0.8) / (top - low * 0.8)))); };

  STYLES.sign = {
    fps: 30, takes: 1, sculpted: true, line: '#0c0a16', lined: false,
    pose(g, s, { size: [w, h] }) { const t = Sprites.pace(s, 5, 13); g.translate(w / 2, h); g.rotate(Math.sin(t) * (0.004 + s.speed * 0.012)); g.translate(-w / 2, -h - Math.abs(Math.sin(t * 1.3)) * s.speed * 0.8); },
    frog(c, x, y, look, mood) {
      const head = `M${x - 4} ${y + 2.6}C${x - 4.8} ${y - 0.6} ${x - 4} ${y - 2} ${x - 3.4} ${y - 2.6}C${x - 3.4} ${y - 5} ${x - 0.6} ${y - 5} ${x - 0.3} ${y - 3}H${x + 0.3}C${x + 0.6} ${y - 5} ${x + 3.4} ${y - 5} ${x + 3.4} ${y - 2.6}C${x + 4} ${y - 2} ${x + 4.8} ${y - 0.6} ${x + 4} ${y + 2.6}Z`;
      board(c, head, 0.9);
      tube(c, head, GREEN, 1, 0.62);
      this.face(c, x, y - 1.6, look, mood, {});
    },
    face(c, x, y, look, mood) {
      for (const d of [-1, 1]) { const ex = x + d * 1.8 + look * 0.25; if (mood === 'blink') tube(c, `M${ex - 0.7} ${y - 0.4}H${ex + 0.7}`, WHITE, 1, 0.42); else { c.fillStyle = 'rgba(233, 244, 255, 0.3)'; c.fill(oval(ex, y - 0.5, 1.25)); c.fillStyle = '#ffffff'; c.fill(oval(ex, y - 0.5, mood === 'scared' ? 0.45 : 0.75)); } }
      tube(c, mood === 'scared' ? oval(x, y + 2.6, 0.6, 0.7) : `M${x - 1.7} ${y + 2.1}Q${x} ${y + 3.4} ${x + 1.7} ${y + 2.1}`, WHITE, 1, 0.4);
    },
    coat(g, p, box, c) { board(g, p, 0.35); const v = vivid(...hex(c)); tube(g, p, `#${v.map((q) => Math.round(q).toString(16).padStart(2, '0')).join('')}`, 1, 0.5); },
    // Nine spokes, three at a time, which is all the turning a sign can do.
    turn(g, angle, s, k) {
      g.save(); g.translate(-8, -8);
      lay(g, cut('hub', 16, 16, k, (c) => { c.translate(8, 8); board(c, oval(0, 0, 3.9), 0.9); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; tube(c, `M${Math.cos(a) * 1.8} ${Math.sin(a) * 1.8}L${Math.cos(a) * 3} ${Math.sin(a) * 3}`, BLUE, 0, 0.45); } tube(c, oval(0, 0, 4), PURPLE, 1, 0.7); tube(c, oval(0, 0, 0.9), WHITE, 1, 0.42); }));
      g.restore();
      const on = ((Math.floor(angle * 2.4) % 3) + 3) % 3;
      const p = new Path2D();
      for (let i = on; i < 9; i += 3) { const a = (i / 9) * TAU; p.moveTo(Math.cos(a) * 1.8, Math.sin(a) * 1.8); p.lineTo(Math.cos(a) * 3, Math.sin(a) * 3); }
      light(g, p, MINT, 1, 0.45);
    },
    puff(c, n) { const d = ['M-2.4 0C-1.6 -2 0 -2 0 -0.4C0 1.4 1.8 1.4 2.4 -0.4', 'M-1.6 1.4C-3 -0.6 0 -2.4 1 -1C3 -1.6 3 1.4 1 1.4Z', 'M-2 -0.8C-0.6 -2.4 1 -1 0 0C-1 1.4 1.4 2.2 2.2 0.6'][n]; board(c, d, 0.7); tube(c, d, [ORANGE, PINK, YELLOW][n], 1, 0.55); },
    // Any other part: a dark board in its shape, with a tube round the outside and one wherever two colours met.
    remake(g, s, { put, M }) {
      const { width: W, height: H } = s.flat;
      const n = W * H;
      const m = s.mask.getContext('2d').getImageData(0, 0, W, H).data;
      const on = Float32Array.from({ length: n }, (_, i) => m[i * 4 + 3] / 255);
      const deep = Styles.blurred(on, W, H, M * 0.62);
      const small = Math.min(s.w, s.h) < 6 ? 0.75 : 1;
      const glow = [0, 1, 2].map(() => new Float32Array(n));
      const core = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        if (!on[i]) continue;
        const dark = Math.max(s.rgb[i * 3], s.rgb[i * 3 + 1], s.rgb[i * 3 + 2]) < 70;
        const rim = Math.exp(-(((deep[i] - 0.74) / 0.1) ** 2));
        const join = deep[i] > 0.9 ? Math.exp(-((Math.max(0, s.best[i] - 0.5) / 0.07) ** 2)) * 0.8 : 0;
        core[i] = Math.min(1, Math.max(rim, join)) * (dark ? 0.55 : 1) * s.solid[i];
        const v = vivid(s.rgb[i * 3], s.rgb[i * 3 + 1], s.rgb[i * 3 + 2]);
        for (let q = 0; q < 3; q++) glow[q][i] = core[i] * v[q];
      }
      const near = glow.map((v) => Styles.blurred(v, W, H, M * 0.28));
      const far = glow.map((v) => Styles.blurred(v, W, H, M * 1.1 * small));
      const t = Sprites.canvas(W, H);
      const img = t.getContext('2d').createImageData(W, H);
      const wide = Styles.blurred(on, W, H, M * 0.7);
      for (let i = 0; i < n; i++) {
        const back = Math.max(on[i], clamp01((wide[i] - 0.12) * 6));
        const v = vivid(s.rgb[i * 3], s.rgb[i * 3 + 1], s.rgb[i * 3 + 2]);
        let most = 0;
        for (let q = 0; q < 3; q++) {
          const lit = glow[q][i] * 0.8 + near[q][i] * 0.45 + far[q][i] * 0.8;
          most = Math.max(most, lit);
          img.data[i * 4 + q] = mix(Math.min(255, [25, 22, 38][q] * back + v[q] * on[i] * 0.16 + lit), 255, clamp01((core[i] - 0.62) * 3) * 0.8);
        }
        img.data[i * 4 + 3] = Math.max(back * Math.max(0.9, s.solid[i] || 1), clamp01(most / 255)) * 255;
      }
      t.getContext('2d').putImageData(img, 0, 0);
      put(g, s, t);
    },
  };
  Styles.sign = { tube, light, board, screws, bulbs, words, dying, buzz, cut, PINK, BLUE, GREEN, YELLOW, RED, ORANGE, WHITE, PURPLE, MINT, BOARD };
  // Turned on when you get in.
  const parts = (list) => (g, lit = 1) => { for (const [d, color, w] of list) tube(g, d, color, lit, w); };

  // ---------- open ----------
  add('body.opensign', {
    style: 'sign', size: [54, 21], axles: [12, 42], rise: 9, seat: [27, -4], open: true, top: [27, -8.6], nose: [53, 12], pipe: [0, 14],
    draw(c) {
      board(c, 'M6 1H48C54 1 54 19 48 19H6C0 19 0 1 6 1Z', 1.4);
      screws(c, [[4.4, 3.4], [49.6, 3.4], [4.4, 16.8], [49.6, 16.8]]);
      tube(c, 'M6 1H48C54 1 54 19 48 19H6C0 19 0 1 6 1Z', BLUE, 1, 0.95);
      words(c, 'OPEN', 27, 10, 9.4, RED, { on: (i) => (i === 2 ? 0 : 1), w: 1.05, gap: 2.6, squash: 1 });
    },
    live(g, s) { const z = 9.4 / 8; at(g, 27 - (4 * 7.6 - 2.6) * z / 2 + 2 * 7.6 * z, 10 - 4.7, () => { const p = new Path2D(); p.addPath(glyph('E'), new DOMMatrix([z, 0, 0, z, 0, 0])); light(g, p, RED, 1, 1.05); if (Math.floor(s.time * 0.5) % 4 === 3 && Math.floor(s.time * 14) % 3) tube(g, p, RED, 0, 1.05); }); },
  });

  // ---------- this way ----------
  const ARROW = 'M2 8H34V1L54 12.6L34 24V17H2L7 12.5Z';
  const RUN = Array.from({ length: 26 }, (_, i) => (i < 8 ? [5 + i * 4, 9.8] : i < 11 ? [35.8, 9.8 - (i - 7) * 2.2] : i < 15 ? [38.6 + (i - 11) * 3.6, 5.4 + (i - 11) * 2] : i < 19 ? [49 - (i - 14.6) * 3.4, 14 + (i - 15) * 2] : i < 20 ? [35.8, 18] : [33 - (i - 19) * 4.2, 15.2]));
  add('body.arrowsign', {
    style: 'sign', size: [55, 25], axles: [12, 41], rise: 9, seat: [19, 5], open: true, top: [19, 0.4], nose: [54, 13], pipe: [1, 13],
    draw(c) { board(c, ARROW, 1.5); tube(c, ARROW, ORANGE, 1, 0.9); words(c, 'HERE', 19, 12.5, 4, YELLOW, { w: 0.55, squash: 1 }); },
    live(g, s) { const n = Math.floor(Sprites.pace(s, 9, 26)); bulbs(g, RUN.filter((_, i) => i < 8 || i > 10).map((p) => p).filter(([x, y]) => !(y > 9 && y < 16 && x > 30 && x < 36)), (i) => (i + 99 - (n % 99)) % 4 === 0 || (i + 99 - (n % 99)) % 4 === 1); },
  });

  // ---------- cowboy boot ----------
  const BOOT = 'M6 -8C10 -5.6 18 -5.6 23 -8L24.6 7C30 10.4 40 9.6 47 13.4C51 15.6 51.6 19 50.6 21H20L18.4 19L14 24H6.6C8 16 8 4 6 -8Z';
  add('body.boot', {
    style: 'sign', size: [54, 25], axles: [12, 42], rise: 9, seat: [14.4, -10.8], open: true, headroom: 6, top: [14.4, -15.4], nose: [52, 16], pipe: [3, 18],
    draw(c) { board(c, BOOT, 1.6); parts([[BOOT, PINK, 1], ['M9.4 -4.4C13 -3 17 -3 20.4 -4.4M10 0C13 1.2 17 1.2 20.8 0', YELLOW, 0.6], ['M15.4 4L16.4 6.6H19L17 8.4L17.8 11L15.4 9.4L13 11L13.8 8.4L11.8 6.6H14.4Z', YELLOW, 0.6], ['M27 12.6Q35 12.4 41 15.6M26 15.6Q34 15 40 18.4', BLUE, 0.6]])(c); },
    live(g, s) { const a = Sprites.pace(s, 3, 22); at(g, 4.6, 17.6, () => { tube(g, 'M4 0H0.4', WHITE, 1, 0.5); const f = Math.floor(a * 1.2) % 2; for (const [i, turn] of [0, 0.39].entries()) { const p = new Path2D(); for (let q = 0; q < 4; q++) { const b = turn + (q / 4) * Math.PI; p.moveTo(Math.cos(b) * 2.8 - 2, Math.sin(b) * 2.8); p.lineTo(-Math.cos(b) * 2.8 - 2, -Math.sin(b) * 2.8); } tube(g, p, MINT, f === i ? 1 : 0, 0.42); } }); },
  });

  // ---------- donuts, hot, now ----------
  add('body.donutshop', {
    style: 'sign', size: [52, 24], axles: [12, 40], rise: 9, seat: [17, 6], window: oval(17, 6.4, 5.4, 5.2), top: [17, -8], nose: [51, 17], pipe: [0, 18],
    draw(c) {
      board(c, oval(17, 6.4, 13.4, 12.6), 1.4); board(c, 'M32 5H50V15H32Z', 1.2); board(c, 'M4 18H50V23H4Z', 1.2);
      tube(c, oval(17, 6.4, 13.2, 12.4), ORANGE, 1, 1); tube(c, oval(17, 6.4, 5.6, 5.4), ORANGE, 1, 0.8);
      tube(c, 'M6.6 6.4C5.4 2 8.6 0.6 9.4 -1.6C11.4 -4.6 14 -2.8 16 -4C19 -5 20.6 -2.4 23 -1.4C26 0.6 25.4 3 27.4 5C28.4 8.4 26 9.4 25.4 12C23 15.6 20.6 13.6 18 14.8C15 16 13.6 13.6 11 13C7.8 11.6 8.4 9 6.6 6.4Z', PINK, 1, 0.7);
      words(c, 'HOT', 41, 10, 5.6, YELLOW, { w: 0.7, squash: 0.9 });
      tube(c, 'M5 20.6H49', BLUE, 1, 0.7);
    },
    live(g, s) {
      const n = Math.floor(s.time * 3); const list = [[8.4, -1], [13, -5.4], [20.6, -5.2], [26.4, 0], [28.4, 8], [24.4, 14.6], [16, 17], [8.6, 13.6], [5, 6]];
      list.forEach(([x, y], i) => tube(g, `M${x} ${y}l${Math.cos(i * 2.2) * 1.4} ${Math.sin(i * 2.2) * 1.4}`, [YELLOW, MINT, WHITE][i % 3], (i + n) % 3 ? 1 : 0, 0.55));
      for (let i = 0; i < 3; i++) { const on = Math.floor(s.time * 4) % 3 === i; tube(g, `M${36 + i * 5} 2.6C${35 + i * 5} 0.8 ${37.4 + i * 5} 0.2 ${36.2 + i * 5} -1.8`, WHITE, on ? 1 : 0, 0.5); }
    },
  });

  // ---------- strike lanes ----------
  const PIN = 'M0 0C-2.6 -3.4 -2.6 -7 -1.2 -10C-0.6 -11.4 -1.6 -12.4 -1.6 -13.8C-1.6 -16.4 1.6 -16.4 1.6 -13.8C1.6 -12.4 0.6 -11.4 1.2 -10C2.6 -7 2.6 -3.4 0 0Z';
  add('body.bowling', {
    style: 'sign', size: [60, 25], headroom: 4, axles: [14, 46], rise: 9, seat: [27, 3.4], open: true, top: [27, -1.2], nose: [59, 18], pipe: [0, 18],
    draw(c) {
      board(c, 'M3 9H57V23H3Z', 1.4); board(c, 'M44 9L46 -8H56L58 9Z', 1.2); board(c, oval(12, 5, 7.6), 1.2);
      tube(c, 'M3 9H5M19.6 9H57V23H3V9', BLUE, 1, 0.9);
      words(c, 'STRIKE', 30, 16.4, 6.4, YELLOW, { w: 0.8, squash: 0.95, gap: 2 }); tube(c, 'M6 20.6H54', PINK, 1, 0.55);
      for (const [x, y] of [[47.6, 7.4], [54.4, 7.4], [51, 9]]) at(c, x, y, () => { tube(c, PIN, WHITE, 1, 0.65); tube(c, 'M-1 -11H1M-1.1 -9.8H1.1', RED, 1, 0.4); });
    },
    live(g, s) { const a = Sprites.pace(s, 3, 12); at(g, 12, 5, () => { tube(g, oval(0, 0, 7.6), PURPLE, 1, 0.95); g.rotate(a); for (const [x, y] of [[-1.8, -3.4], [1.4, -4], [0.4, -1]]) tube(g, oval(x, y, 0.8), MINT, 1, 0.45); tube(g, 'M-5 1.6A5.4 5.4 0 0 0 1 5.4', PINK, 1, 0.45); }); },
  });

  // ---------- all night ----------
  add('body.diner', {
    style: 'sign', size: [60, 26], headroom: 9, axles: [13, 47], rise: 9, seat: [38, 8.8], window: P('M32 4.6H56V13.6H32Z'), top: [44, -1], nose: [59, 19], pipe: [0, 19],
    draw(c) {
      board(c, 'M4 2H54C59 2 60 6 60 10V24H2V8C2 4 3 2 4 2Z', 1.3); board(c, 'M8 0V-14H26V0Z', 1.3);
      tube(c, 'M4 2H54C59 2 60 6 60 10V24H2V8C2 4 3 2 4 2Z', RED, 1, 0.95); tube(c, 'M3 16.4H59M3 19.4H59', MINT, 1, 0.65);
      for (const x of [5, 14, 23]) tube(c, `M${x} 5H${x + 6.6}V13H${x}Z`, YELLOW, 1, 0.6); tube(c, 'M32 4.6H56V13.6H32Z', YELLOW, 1, 0.6);
      // The cup that never empties.
      tube(c, 'M10.6 -9H21C21 -3.4 19 -1.4 15.8 -1.4C12.6 -1.4 10.6 -3.4 10.6 -9ZM21 -7.6C24.6 -8 24.4 -3.6 20 -4', WHITE, 1, 0.7); tube(c, 'M11.8 -7.4H19.8', ORANGE, 1, 0.5);
      for (let i = 0; i < 3; i++) tube(c, `M${12.8 + i * 3} -10.4C${11.8 + i * 3} -11.6 ${13.8 + i * 3} -12 ${12.8 + i * 3} -13.4`, WHITE, 0, 0.42);
    },
    live(g, s) {
      const n = Math.floor(s.time * 4) % 4; for (let i = 0; i < 3; i++) if (n >= i + 0 && n < 3) light(g, `M${12.8 + i * 3} -10.4C${11.8 + i * 3} -11.6 ${13.8 + i * 3} -12 ${12.8 + i * 3} -13.4`, WHITE, 1, 0.42);
      words(g, '24H', 30, 21.7, 2.6, PINK, { w: 0.4, squash: 1, on: (i) => (i === 1 ? dying(s.time) : 1) });
      // Regulars.
      for (const [i, x] of [8.3, 17.3, 26.3].entries()) { const nod = Math.sin(s.time * (2 + i) + i) * 0.4; tube(g, `M${x - 1.8} 12.4C${x - 2.2} ${8 + nod} ${x + 2.2} ${8 + nod} ${x + 1.8} 12.4`, [GREEN, BLUE, PINK][i], 1, 0.45); }
    },
  });

  // ---------- the Hop Inn ----------
  const CAR = 'M4 21V17C3 13 5 10.6 9 10.2L24 9.4L30 8.8H42L46 10.6C54 10.6 61 12 63 15C64 17 63.8 19.6 63 21Z';
  add('body.hopinn', {
    style: 'sign', size: [66, 22], headroom: 9, axles: [15, 51], rise: 9, seat: [35, 5], open: true, top: [35, 0.4], nose: [65, 16], pipe: [2, 18],
    draw(c) {
      board(c, 'M6.4 -13H31V-3H6.4Z', 1.5); board(c, 'M12 -2V10M24 -2V10', 0.9); board(c, CAR, 1.7); board(c, 'M43 9L48 2.6', 1);
      screws(c, [[7.4, -12], [30, -12], [7.4, -4], [30, -4], [6, 19.4], [62, 19.4]]);
      tube(c, 'M12 -2.4V9M24 -2.4V9', WHITE, 1, 0.5);
      tube(c, 'M8 -13.4H29.4C31.6 -13.4 31.6 -2.6 29.4 -2.6H8C5.8 -2.6 5.8 -13.4 8 -13.4Z', RED, 1, 0.7);
      words(c, 'HOP INN', 18.7, -8, 5.2, YELLOW, { on: (i) => (i === 5 ? 0 : 1), w: 0.75, gap: 1.4, squash: 0.84 });
      tube(c, 'M4.4 21V17C3.6 13.4 5.4 11 9 10.6L24 9.8L30 9.2M41 9.2L46 11C54 11 60.6 12.4 62.4 15.2C63.6 17 63.4 19.6 62.6 21H58M44 21H22M8 21H4.4', PINK, 1, 0.95);
      tube(c, 'M7 14L40 13.2L50 14L60 15.4', BLUE, 1, 0.65); tube(c, 'M33 16.4H37', WHITE, 1, 0.5); tube(c, 'M43 9L47.6 3', BLUE, 1, 0.6);
      tube(c, oval(60.4, 17.4, 1.1), YELLOW, 1, 0.5); tube(c, 'M6 15V17.4', RED, 1, 0.6);
    },
    live(g, s) {
      const d = dying(s.time); const z = 5.2 / 8; const step = (5 * 0.84 + 1.4) * z; const wide = 7 * step - 1.4 * z;
      const p = new Path2D(); p.addPath(glyph('N'), new DOMMatrix([z * 0.84, 0, 0, z, 18.7 - wide / 2 + 5 * step, -10.6]));
      if (d) { g.save(); g.globalAlpha *= d; light(g, p, YELLOW, 1, 0.75); g.restore(); if (d > 0.4) for (let i = 0; i < 4; i++) { g.fillStyle = '#fff6c0'; g.fill(oval(26 + hash(i, Math.floor(s.time * 11)) * 5 - 2.5, -8 + hash(i + 9, Math.floor(s.time * 11)) * 7, 0.25)); } }
      const f = Math.floor(s.time * (5 + s.speed * 8)) % 3; [['M1.6 17.4C-0.4 16.4 -1.4 18.6 -3.6 17.4', ORANGE], ['M1.6 19.2C-0.6 18 -2 20.6 -5 19.2', YELLOW]].forEach(([q, color], i) => tube(g, q, color, f === i || f === 2 ? 1 : 0, 0.55));
    },
  });

  // ---------- the big hat ----------
  add('body.bighat', {
    style: 'sign', size: [55, 22], headroom: 12, axles: [12, 43], rise: 9, seat: [44, 6.4], open: true, top: [44, 2], nose: [54, 16], pipe: [0, 16],
    // The arm goes up and down. It's the only thing it knows, and it's never been told to stop.
    arm: (n) => ['M31 1C36 0 38 -3 37 -7', 'M31 1C37 1 41 -1 42 -5', 'M31 1C37 2 42 2 45 0'][n],
    draw(c) {
      c.save(); c.scale(0.88, 0.88);
      board(c, 'M3 11H60V23H3Z', 1.4); board(c, 'M10 11C9 2 12 -3 14 -5C10 -7 8 -9 9 -10C14 -9 15 -10 16 -15C17 -18 26 -18 27 -15C28 -10 29 -9 34 -10C35 -9 33 -7 29 -5C31 -3 33 2 32 11Z', 1.3); board(c, 'M31 1C36 0 42 -4 40 -8M31 1C38 3 42 3 46 0', 1.8);
      tube(c, 'M3 11H9.6M32.4 11H60V23H3V11', PURPLE, 1, 0.9);
      words(c, 'HOWDY', 30, 17.2, 6, YELLOW, { w: 0.85, squash: 1, gap: 2.4 });
      // Hat, face, scarf.
      tube(c, 'M8.6 -9.6C14 -8.6 15.4 -10 16.2 -14.6C17 -18 26 -18 26.8 -14.6C27.6 -10 29 -8.6 34.4 -9.6C31 -4.6 12 -4.6 8.6 -9.6Z', ORANGE, 1, 0.85); tube(c, 'M15.8 -11.4Q21.5 -9.8 27.2 -11.4', RED, 1, 0.55);
      tube(c, 'M12.6 -5C10.4 -2.4 10.4 3.4 14 4.8C18 6.6 25 6.6 29 4.8C32.6 3.4 32.6 -2.4 30.4 -5', GREEN, 1, 0.85); tube(c, 'M14.6 1.4C18 4 25 4 28.4 1.4', GREEN, 1, 0.6);
      tube(c, 'M13 6.4C18 8.8 25 8.8 30 6.4L26 10.4H17Z', RED, 1, 0.65);
      for (let i = 0; i < 3; i++) tube(c, this.arm(i), GREEN, 0, 0.75);
      c.restore();
    },
    live(g, s) {
      g.save(); g.scale(0.88, 0.88);
      const n = [0, 1, 2, 1][Math.floor(s.time * (2.4 + s.speed * 4)) % 4]; light(g, this.arm(n), GREEN, 1, 0.75);
      const wink = Math.floor(s.time * 1.5) % 5 === 4; tube(g, oval(17.6, -2.6, 1.9, 2.2), WHITE, 1, 0.5); g.fillStyle = '#ffffff'; g.fill(oval(17.9, -2.4, 0.8)); tube(g, wink ? 'M23.6 -2.4H27.4' : oval(25.4, -2.6, 1.9, 2.2), WHITE, 1, 0.5); if (!wink) g.fill(oval(25.7, -2.4, 0.8));
      const q = Math.floor(Sprites.pace(s, 7, 20)); bulbs(g, Array.from({ length: 15 }, (_, i) => [5 + i * 3.75, 21.6]), (i) => (i + 300 - (q % 300)) % 3 === 0);
      g.restore();
    },
  });
  Object.assign(Styles.sign, { glyph, PIN, CAR, ARROW });
})();
