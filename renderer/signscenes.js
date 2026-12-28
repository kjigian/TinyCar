// Scenery for the neon cars. It's always about two in the morning.
(() => {
  const { P, oval, ink, inside, hash, wrap, TAU, at } = Styles.tools;
  const { STYLES, lay } = Styles;
  const { cut, tube, board, words, bulbs, dying, glyph, PIN, PINK, BLUE, GREEN, YELLOW, RED, ORANGE, WHITE, PURPLE, MINT } = Styles.sign;
  const { thing, put, flat, back, roll, passing } = Workshop.scenery(cut);
  const { scene, alpha } = Workshop;

  STYLES.sign.set = (g, s, k, name, { id, draw, trim = PINK }) => {
    g.save(); g.shadowColor = alpha(trim, 0.7); g.shadowBlur = 14; g.fillStyle = '#100d1a'; g.beginPath(); g.roundRect(-38.6, -47, 77.2, 47.4, 2.4); g.fill(); g.restore();
    inside(g, P('M-35.4 -43.6H35.4V0H-35.4Z'), () => draw(g, s, k));
    at(g, -42, -51, () => lay(g, cut(`frame.${id}`, 84, 53, k, (c) => { c.translate(42, 51); const r = new Path2D(); r.roundRect(-38.6, -47, 77.2, 47.4, 2.4); r.rect(-35.4, -43.6, 70.8, 43.6); c.fillStyle = '#191626'; c.fill(r, 'evenodd'); const t = new Path2D(); t.roundRect(-37, -45.4, 74, 44.6, 2); tube(c, t, trim, 1, 0.7); })));
    const n = Math.floor(s.time * 6); bulbs(g, Array.from({ length: 23 }, (_, i) => [-33 + i * 3, -0.1]), (i) => (i + 600 - (n % 600)) % 3 === 0);
    at(g, -27, -53, () => lay(g, cut(`label.${name}`, 54, 11, k, (c) => { const text = name.toUpperCase(); const size = Math.min(5, 44 / (text.length * 0.62)); const w = text.length * size * 0.62 + 6; const p = new Path2D(); p.roundRect(27 - w / 2, 1, w, 8.6, 2); board(c, p, 0.6); tube(c, p, trim === YELLOW ? RED : YELLOW, 1, 0.45); words(c, text, 27, 5.3, size * 0.86, WHITE, { w: 0.55, squash: 0.74, gap: 1.35 }); })));
  };
  const night = (g, k, id, colors, more) => back(g, k, id, colors, (c) => { for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255, 255, 255, ${0.2 + hash(i, 1) * 0.6})`; c.fill(oval(-37 + hash(i, 2) * 74, -44 + hash(i, 3) * 26, 0.1 + hash(i, 4) * 0.2)); } if (more) more(c); });
  const tile = (k, id, w, h, draw) => flat(k, `strip.${id}`, w, h, draw);
  // Wet road, for the reflections. Every one of these places has just had rain.
  const road = (g, s, k, colors, id) => roll(g, tile(k, `road.${id}`, 48, 7, (c) => { c.fillStyle = '#15121f'; c.fillRect(-1, 0, 50, 8); colors.forEach((v, i) => { const x = 6 + i * (48 / colors.length); const f = c.createLinearGradient(0, 0, 0, 7); f.addColorStop(0, alpha(v, 0.55)); f.addColorStop(1, alpha(v, 0)); c.fillStyle = f; for (let q = 0; q < 5; q++) c.fillRect(x + (hash(q, i) - 0.5) * 7, q * 1.3, 3 + hash(i, q) * 6, 0.7); }); c.fillStyle = 'rgba(255, 210, 60, 0.8)'; for (const x of [4, 28]) c.fillRect(x, 4.6, 9, 0.5); }), 48, -6, s.dist);
  const block = (k, id, lit = '#ffd23a', w = 44, h = 30) => tile(k, `block.${id}`, w, h, (c) => { let x = 0; for (let i = 0; x < w; i++) { const bw = 8 + hash(i, 5) * 5; const bh = 10 + hash(i, 6) * (h - 12); const end = Math.min(w, x + bw); c.fillStyle = ['#1c1a30', '#232040', '#191730'][i % 3]; c.fillRect(x, h - bh, end - x + 0.1, bh + 1); for (let yy = h - bh + 2; yy < h - 2; yy += 2.6) for (let xx = x + 1.2; xx < end - 1.4; xx += 2.3) if (hash(xx, yy) > 0.62) { c.fillStyle = hash(yy, xx) > 0.8 ? alpha(lit, 0.9) : 'rgba(150, 190, 255, 0.35)'; c.fillRect(xx, yy, 1.1, 1.4); } x += bw; } });
  const palm = (k) => thing(k, 'palm', 16, 26, (c) => { const t = 'M8 26C8.6 18 9 12 8 7'; board(c, t, 0.7); tube(c, t, ORANGE, 1, 0.6); for (const d of ['M8 7C4 2 0 4 -1 8', 'M8 7C6 1 2 -1 -1 1', 'M8 7C12 2 16 4 17 8', 'M8 7C10 1 14 -1 17 1', 'M8 7C8 3 9 0 11 -2']) { board(c, d, 0.6); tube(c, d, GREEN, 1, 0.55); } });
  const sign = (k, id, text, color, trim, w) => thing(k, `sg.${id}`, w, 30, (c) => { board(c, `M${w / 2} 11V30`, 0.6); const p = `M1 1H${w - 1}V10.6H1Z`; board(c, p, 0.7); tube(c, p, trim, 1, 0.45); words(c, text, w / 2, 5.8, 5, color, { w: 0.55, squash: 0.8 }); });

  scene('opensign', (g, s, k) => {
    // Inside of a shop window, looking out.
    night(g, k, 'street', ['#16122a', '#2c1f4a', '#4a2a5a']); roll(g, block(k, 'a'), 44, -36, s.dist * 0.15);
    passing(g, s.dist * 0.4, 132, 4, (x, i) => put(g, sign(k, `o${i}`, ['PIZZA', 'KEYS', 'LAUNDRY', 'BAIT'][i], [RED, GREEN, BLUE, YELLOW][i], [YELLOW, PINK, WHITE, MINT][i], [24, 20, 32, 20][i]), x, -4, [12, 30]));
    for (let i = 0; i < 26; i++) { const q = wrap(s.time * 1.5 + hash(i, 1), 1); g.fillStyle = 'rgba(180, 210, 255, 0.4)'; g.fillRect(-36 + hash(i, 2) * 72 - q * 3, -46 + q * 46, 0.16, 3); } road(g, s, k, [RED, BLUE, YELLOW], 'a');
  }, { trim: BLUE });

  scene('arrowsign', (g, s, k) => {
    // Every arrow on this road is pointing at the next arrow.
    night(g, k, 'desert', ['#0e0c20', '#3a1c4a', '#c04a5a'], (c) => { c.fillStyle = '#1a1226'; c.fill(P('M-37 0V-14H-28L-26 -20H-16L-14 -14H4L8 -24H20L23 -14H37V0Z')); });
    const arrow = (i) => thing(k, `arr${i}`, 22, 30, (c) => { board(c, 'M11 12V30', 0.6); const d = ['M2 6H14V2L21 8L14 14V10H2Z', 'M4 13C4 5 10 3 14 5L13 1L21 6L15 12L14.4 8.6C10 7.4 8 9 8 13Z', 'M20 6H8V2L1 8L8 14V10H20Z'][i]; board(c, d, 0.9); tube(c, d, [ORANGE, PINK, MINT][i], 1, 0.7); });
    passing(g, s.dist * 0.45, 108, 4, (x, i) => put(g, arrow(i % 3), x, -4, [11, 30], 0, 0.8 + (i % 2) * 0.3)); road(g, s, k, [ORANGE, PINK], 'b');
  }, { trim: ORANGE });

  scene('boot', (g, s, k) => {
    night(g, k, 'canyon', ['#120e26', '#40205a', '#ff6a5a'], (c) => { c.fillStyle = alpha(YELLOW, 0.9); c.fill(oval(18, -20, 8)); for (let i = 0; i < 5; i++) { c.fillStyle = '#60264e'; c.fillRect(8, -22 + i * 2.6, 20, 0.4 + i * 0.24); } c.fillStyle = '#1c1430'; c.fill(P('M-37 0V-18H-24V-24H-14V-12H-4V-8H12V-15H22V-10H37V0Z')); });
    const cactus = (i) => thing(k, `cactus${i}`, 18, 26, (c) => { const d = i ? 'M9 26V6M9 18H4V11M9 14H14V8' : 'M9 26V3M9 20H3V12M9 16H15V9'; board(c, d, 1.5); for (const [w, col] of [[0.7, GREEN]]) { tube(c, i ? 'M7 26V6C7 3 11 3 11 6V11H12V8C12 6 16 6 16 8V14C16 16 14 16 11 16V26' : 'M7 26V3C7 0 11 0 11 3V13H13V9C13 7 17 7 17 9V15C17 18 15 18 11 18V26', col, 1, w); tube(c, 'M7 21H4C2 21 1 20 1 18V12C1 10 5 10 5 12V17H7', col, 1, w); } tube(c, oval(9, i ? 2 : -0.6, 1.2), PINK, 1, 0.45); });
    passing(g, s.dist * 0.5, 96, 3, (x, i) => put(g, i === 1 ? sign(k, 'saloon', 'SALOON', YELLOW, RED, 28) : cactus(i ? 1 : 0), x, -4, i === 1 ? [14, 30] : [9, 26])); road(g, s, k, [PINK, GREEN, ORANGE], 'c');
  });

  scene('donutshop', (g, s, k) => {
    night(g, k, 'dawn', ['#1a1436', '#5a2a6a', '#ff8a6a']); roll(g, block(k, 'b', '#ffb0c0'), 44, -34, s.dist * 0.15);
    const donut = (i) => thing(k, `ring${i}`, 12, 12, (c) => { c.translate(6, 6); const p = new Path2D(); p.addPath(oval(0, 0, 4.4)); board(c, p, 1); tube(c, oval(0, 0, 4.8), ORANGE, 1, 0.55); tube(c, oval(0, 0, 1.6), ORANGE, 1, 0.45); tube(c, oval(0, 0, 3.3), [PINK, MINT, WHITE][i], 1, 0.5); });
    for (let i = 0; i < 7; i++) { const q = wrap(hash(i, 1) + s.time * 0.09, 1); at(g, -38 + wrap(hash(i, 2) * 80 - s.dist * 0.25, 80), -46 + q * 48, () => { g.rotate(s.time * (i % 2 ? 1 : -1) + i); g.translate(-6, -6); lay(g, donut(i % 3)); }); }
    passing(g, s.dist * 0.5, 100, 2, (x, i) => put(g, sign(k, `d${i}`, ['FRESH', 'NOW'][i], [YELLOW, RED][i], [PINK, WHITE][i], [26, 18][i]), x, -4, [12, 30])); road(g, s, k, [PINK, ORANGE], 'd');
  }, { trim: ORANGE });

  scene('bowling', (g, s, k) => {
    back(g, k, 'lanes', ['#140f26', '#241a44'], (c) => { for (let i = 0; i < 5; i++) { const x = -32 + i * 16; tube(c, `M${x - 6} -40H${x + 6}V-26H${x - 6}Z`, [PINK, MINT, YELLOW, BLUE, PURPLE][i], 1, 0.4); words(c, ['X 9', '7 /', 'X X', '8 1', 'X X'][i], x, -33, 4.4, [PINK, MINT, YELLOW, BLUE, PURPLE][i], { w: 0.45 }); } });
    // Balls going the other way, back to where they started.
    for (let i = 0; i < 3; i++) { const x = 44 - wrap(s.dist * 0.7 + s.time * 12 + i * 33, 96); at(g, x, -13, () => { tube(g, oval(0, 0, 3.6), [PINK, MINT, ORANGE][i], 1, 0.6); g.rotate(-x * 0.27); for (const [a, b] of [[-0.8, -1.4], [0.7, -1.7], [0.2, -0.3]]) tube(g, oval(a, b, 0.32), WHITE, 1, 0.3); }); } tube(g, 'M-37 -8.6H37', PURPLE, 1, 0.6);
    const rack = thing(k, 'rack', 18, 19, (c) => { for (const [x, y] of [[4, 17], [9, 17], [14, 17], [6.5, 18.4], [11.5, 18.4]]) at(c, x, y, () => { board(c, PIN, 0.5); tube(c, PIN, WHITE, 1, 0.5); tube(c, 'M-1 -11H1', RED, 1, 0.4); }); });
    passing(g, s.dist * 0.6, 104, 2, (x) => put(g, rack, x, -4, [9, 18])); roll(g, tile(k, 'wood', 30, 7, (c) => { for (let i = 0; i < 6; i++) { c.fillStyle = ['#8a5a30', '#9a683a', '#7a4e2a'][i % 3]; c.fillRect(-1, i * 1.2, 32, 1.1); } c.fillStyle = 'rgba(255, 63, 158, 0.25)'; c.fillRect(-1, 0, 32, 7); c.fillStyle = '#2a1a10'; for (const x of [6, 9, 12]) c.fill(P(`M${x} 2.4l1.4 1l-1.4 1Z`)); }), 30, -6, s.dist);
  }, { trim: PURPLE });

  scene('diner', (g, s, k) => {
    night(g, k, 'late', ['#0c0c1e', '#1a2246', '#2a3a6a'], (c) => { c.fillStyle = '#fff6d8'; c.fill(oval(22, -34, 4.6)); c.fillStyle = 'rgba(200, 180, 150, 0.4)'; c.fill(oval(20.6, -35, 1)); c.fill(oval(23.6, -32.6, 1.4)); });
    roll(g, block(k, 'c', '#ffe0a0', 52, 26), 52, -31, s.dist * 0.12);
    const burger = thing(k, 'burger', 24, 32, (c) => { board(c, 'M12 16V32', 0.7); board(c, 'M2 8C2 -1 22 -1 22 8L23 13C22 18 2 18 1 13Z', 0.9); tube(c, 'M2 7.4C2 -1 22 -1 22 7.4Z', ORANGE, 1, 0.65); tube(c, 'M1 9.6C4 11.6 6 8 9 9.8S15 11.6 18 9.6S21 10 23 9.6', GREEN, 1, 0.5); tube(c, 'M2 12H22', RED, 1, 0.6); tube(c, 'M2 14.2H22C22 17.6 2 17.6 2 14.2Z', ORANGE, 1, 0.55); for (const [x, y] of [[8, 3.4], [12, 2.4], [16, 3.6], [11, 5]]) tube(c, `M${x} ${y}h0.6`, WHITE, 1, 0.4); });
    passing(g, s.dist * 0.45, 114, 3, (x, i) => put(g, i === 1 ? burger : sign(k, `e${i}`, ['EATS', '', 'PIE'][i], [RED, 0, PINK][i], [BLUE, 0, YELLOW][i], [20, 0, 16][i]), x, -4, i === 1 ? [12, 32] : [10, 30])); road(g, s, k, [RED, MINT, YELLOW], 'e');
  }, { trim: RED });

  scene('hopinn', (g, s, k) => {
    // Route something, exit something, vacancy.
    night(g, k, 'route', ['#0c0a1c', '#2a1648', '#8a2a6a'], (c) => { c.fillStyle = '#140e24'; c.fill(P('M-37 0V-10L-26 -17L-16 -11L-4 -20L8 -12L20 -18L37 -9V0Z')); });
    const motel = thing(k, 'motel', 62, 24, (c) => { board(c, 'M1 8H61V24H1Z', 0.6); for (let i = 0; i < 5; i++) { const x = 3 + i * 11.6; tube(c, `M${x} 24V12H${x + 4.6}V24`, [PINK, BLUE, YELLOW, MINT, PURPLE][i], 1, 0.5); tube(c, `M${x + 6} 13H${x + 9.6}V18H${x + 6}Z`, YELLOW, i % 3 ? 1 : 0, 0.42); } tube(c, 'M0 8H62', RED, 1, 0.7); words(c, 'POOL', 31, 4, 4.6, BLUE, { w: 0.55 }); });
    const pool = (i) => thing(k, `hopper${i}`, 24, 30, (c) => { const paths = ['M4 27C4 22 9 20 12 22C13 17 18 17 18 21C20 23 19 26 16 27Z', 'M3 14C5 10 10 8 13 11C15 6 20 7 19 11C21 14 18 17 15 16L20 22M8 14L3 21', 'M10 4C13 4 14 7 13 9L18 16M13 9L8 15C6 17 3 16 4 13']; board(c, 'M4 30H20', 0.5); paths.forEach((d, n) => { board(c, d, 0.5); tube(c, d, GREEN, n === i ? 1 : 0, 0.6); }); });
    passing(g, s.dist * 0.35, 150, 3, (x, i) => (i === 1 ? at(g, x, 0, () => put(g, pool(Math.floor(s.time * 3) % 3), 0, -4, [12, 30])) : put(g, i ? palm(k) : motel, x, -4, i ? [8, 26] : [31, 24]))); road(g, s, k, [PINK, BLUE, RED, YELLOW], 'f');
    void glyph; void dying;
  });

  scene('bighat', (g, s, k) => {
    // The whole strip, all of it on.
    night(g, k, 'strip', ['#1a0c2a', '#5a1a6a', '#ff6a9a']);
    for (let i = 0; i < 4; i++) { const a = Math.sin(s.time * 0.7 + i * 1.7) * 0.5; at(g, -27 + i * 18, -4, () => { g.rotate(a); g.fillStyle = 'rgba(255, 240, 200, 0.12)'; g.fill(P('M-0.6 0L-5 -50H5L0.6 0Z')); }); }
    const casino = (i) => thing(k, `tower${i}`, 24, 38, (c) => { const col = [PINK, YELLOW, MINT][i]; const d = ['M2 38V10L12 0L22 10V38', 'M4 38V6H20V38M4 6C4 -2 20 -2 20 6', 'M2 38V14H8V6H16V14H22V38'][i]; board(c, `${d}Z`, 0.7); tube(c, d, col, 1, 0.65); for (let y = 14; y < 34; y += 4) tube(c, `M6 ${y + 3}H18`, [BLUE, RED, PURPLE][i], y % 8 ? 1 : 0, 0.42); words(c, ['777', 'LUCKY', 'SHOW'][i], 12, i === 2 ? 11 : 9.4, 3.4, WHITE, { w: 0.4 }); });
    passing(g, s.dist * 0.4, 112, 4, (x, i) => put(g, i === 3 ? palm(k) : casino(i), x, -4, i === 3 ? [8, 26] : [12, 38])); const n = Math.floor(s.time * 8); bulbs(g, Array.from({ length: 19 }, (_, i) => [-36 + i * 4, -5]), (i) => (i + n) % 2 === 0); road(g, s, k, [PINK, YELLOW, MINT, ORANGE], 'g');
  }, { trim: PURPLE });
  void TAU; void ink;
})();
