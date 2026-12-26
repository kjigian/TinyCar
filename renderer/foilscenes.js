// Scenery for the foil balloon cars. Everything in it has been blown up too, budget allowing.
// Same rules as the scenes in moreskins.js: 0,0 is the road under the middle of the car, y goes up to -44.
(() => {
  const { P, oval, ink, inside, hash, rng, wrap, scenery, TAU, at } = Styles.tools;
  const { STYLES, BODIES, lay } = Styles;
  const { foil, cut, star, heart, small, cord, words, eyes, css, GOLD, SILVER, PINK, RED, BLUE, GREEN, PURPLE, TEAL, WHITE, ORANGE, RAINBOW } = Styles.foil;

  const thing = (k, id, w, h, draw) => cut(`thing.${id}`, w, h, k, draw);
  const back = (k, id, colors, more) => thing(k, `back.${id}`, 74, 44, (c) => {
    c.translate(37, 44);
    const f = c.createLinearGradient(0, -44, 0, 0);
    colors.forEach((v, i) => f.addColorStop(i / (colors.length - 1), v));
    c.fillStyle = f;
    c.fillRect(-37, -44, 74, 44);
    if (more) more(c);
  });
  const putBack = (g, img) => at(g, -37, -44, () => lay(g, img));
  const put = (g, img, x, y, [ox, oy] = [0, 0], turn = 0, z = 1) => at(g, x, y, () => { if (turn) g.rotate(turn); if (z !== 1) g.scale(z, z); g.translate(-ox, -oy); lay(g, img); });
  const strip = (k, id, w, h, draw) => cut(`strip.${id}`, w, h, k, (c) => { c.beginPath(); c.rect(0, -9, w + 0.05, h + 18); c.clip(); draw(c); });
  const roll = (g, img, w, y, offset) => { for (let x = -37 - wrap(offset, w); x < 38; x += w) at(g, x, y, () => lay(g, img)); };
  const glints = (g, s, n = 9, top = -42, tall = 34) => { for (let i = 0; i < n; i++) { const q = wrap(s.time * 0.5 + hash(i, 1), 1); const r = Math.sin(q * Math.PI) * 1.5; at(g, -34 + hash(i, 2 + Math.floor(s.time * 0.5 + hash(i, 1))) * 68, top + hash(i, 5) * tall, () => { g.fillStyle = 'rgba(255, 255, 255, 0.9)'; g.fill(star(r, 0.22, 4)); }); } };
  // Balloons going up and never coming down.
  const rising = (g, s, k, n, kinds, colors, speed = 4, z = 0.6) => { for (let i = 0; i < n; i++) { const q = wrap(hash(i, 1) + s.time * speed * (0.6 + hash(i, 2) * 0.7) / 60, 1); const x = -40 + wrap(hash(i, 3) * 84 - s.dist * 0.2 * (0.5 + hash(i, 4)), 84); const y = 6 - q * 58; const zz = z * (0.7 + hash(i, 5) * 0.7); cord(g, `M${x} ${y + 5 * zz}Q${x + Math.sin(s.time * 2 + i) * 2} ${y + 10 * zz} ${x + 0.6} ${y + 15 * zz}`, 0.25); at(g, x, y, () => { g.rotate(Math.sin(s.time * 1.6 + i) * 0.16); small(g, k, kinds[i % kinds.length], colors[i % colors.length], zz); }); } };

  STYLES.foil.set = (g, s, k, name, { id, draw, trim = GOLD }) => {
    g.save();
    g.shadowColor = 'rgba(30, 10, 60, 0.55)';
    g.shadowBlur = 10;
    g.shadowOffsetY = 3;
    g.fillStyle = css(trim, 0.6);
    g.fillRect(-37.4, -45.6, 74.8, 46);
    g.restore();
    inside(g, P('M-35.6 -44H35.6V0H-35.6Z'), () => draw(g, s, k));
    at(g, -40, -48, () => lay(g, cut(`frame.${id}`, 80, 50, k, (c) => {
      c.translate(40, 48);
      // Four sides, each a tube, and a bow at every corner. Made once and laid down where they go.
      const side = (long) => cut(`tube.${long}.${trim}`, long, 5, k, (q) => foil(q, { line: `M1 2.5H${long - 1}`, w: 3.6 }, trim, { wrinkle: 1.6, seam: 0.5 }));
      for (const [x, y, long, up] of [[0, -44.6, 74, 0], [0, -0.4, 74, 0], [-36.6, -22.5, 46, 1], [36.6, -22.5, 46, 1]]) at(c, x, y, () => { if (up) c.rotate(-Math.PI / 2); c.translate(-long / 2, -2.5); lay(c, side(long)); });
      const bow = cut('bow', 10, 10, k, (q) => { q.translate(5, 5); for (const a of [0.8, 2.36, 3.93, 5.5]) at(q, Math.cos(a) * 1.9, Math.sin(a) * 1.9, () => foil(q, oval(0, 0, 2, 1.5, a), WHITE, { seam: 0.35, puff: 0.6 })); foil(q, oval(0, 0, 1.3), PINK, { seam: 0.3, puff: 0.5 }); });
      for (const [x, y] of [[-36.6, -44.6], [36.6, -44.6], [-36.6, -0.6], [36.6, -0.6]]) at(c, x - 5, y - 5, () => lay(c, bow));
    })));
    at(g, -27, -51.6, () => lay(g, cut(`label.${name}`, 54, 13, k, (c) => {
      c.font = `900 4.6px ${Styles.foil.FONT}`;
      const w = Math.min(44, c.measureText(name).width + 8);
      const [a, b] = [27 - w / 2, 27 + w / 2];
      foil(c, `M${a} 1.6H${b}Q${b + 2} 6.4 ${b} 11.2H${a}Q${a - 2} 6.4 ${a} 1.6Z`, trim === PINK ? PURPLE : PINK, { seam: 0.6, wrinkle: 1.4, puff: 0.9 });
      c.font = `900 4.6px ${Styles.foil.FONT}`;
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      c.lineWidth = 1.5; c.strokeStyle = '#4a1450'; c.strokeText(name, 27, 6.7, 41);
      c.fillStyle = '#ffffff'; c.fillText(name, 27, 6.7, 41);
    })));
  };
  const scene = (id, draw, more) => (BODIES[`body.${id}`].scene = { id, draw, ...more });
  const cloud = (k, color = WHITE) => thing(k, `cloud.${color}`, 24, 13, (c) => foil(c, 'M4 11.4C-1 11.4 -1 5.4 4.4 5.6C5 0.4 12 -0.4 13.6 3.8C17.4 1.6 22 4 21 7.4C24.6 8 23.6 12 20 11.8Z', color, { wrinkle: 0.8 }));

  scene('letters', (g, s, k) => {
    putBack(g, back(k, 'party', ['#ffb0d0', '#ffd9a8', '#fff0c8'], (c) => { c.fillStyle = 'rgba(255, 255, 255, 0.35)'; for (let i = -9; i < 10; i++) c.fillRect(i * 4.4, -44, 2.2, 44); }));
    // Streamers.
    for (let i = 0; i < 7; i++) { const x = -40 + wrap(i * 12 - s.dist * 0.18, 84); const p = new Path2D(); for (let q = 0; q <= 26; q++) p.lineTo(x + Math.sin(q * 0.9 + s.time * 1.6 + i) * 1.7, -44 + q * (0.62 + hash(i, 1) * 0.3)); ink(g, p, 1.4, css(RAINBOW[i % 6], 0.6)); ink(g, p, 0.9, RAINBOW[i % 6]); }
    const word = (i) => thing(k, `greet${i}`, 46, 15, (c) => { const T = [['Y', 'A', 'Y'], ['F', 'U', 'N']][i]; const L = { Y: 'M1 1L4.6 6.4L8.2 1M4.6 6.4V12', A: 'M0.8 12L4.6 1L8.4 12M2.4 8H6.8', F: 'M1.6 12V1H8M1.6 6.4H6.4', U: 'M1 1V7.6C1 13.4 8.4 13.4 8.4 7.6V1', N: 'M1 12V1L8.2 12V1' }; T.forEach((l, n) => at(c, 3 + n * 14, 1, () => foil(c, { line: L[l], w: 3.4 }, [[BLUE, PURPLE, BLUE], [GREEN, ORANGE, RED]][i][n]))); });
    scenery(g, s.dist * 0.3, 118, 2, (x, i) => { cord(g, `M${x - 18} -44L${x - 14} -31M${x + 14} -44L${x + 12} -31`); put(g, word(i), x, -31 + Math.sin(s.time * 1.8 + i) * 0.8, [21, 0]); });
    rising(g, s, k, 8, ['round', 'star', 'heart'], [PINK, BLUE, GOLD, GREEN, PURPLE], 4, 0.7);
    const present = (i) => thing(k, `gift${i}`, 16, 16, (c) => { const col = [BLUE, GREEN, PURPLE][i]; foil(c, 'M1 5H15V15H1Z', col); foil(c, { line: 'M8 5V15', w: 2 }, GOLD, { seam: 0.3, puff: 0.5 }); foil(c, oval(5, 3, 3, 1.9, 0.5), GOLD, { seam: 0.35, puff: 0.6 }); foil(c, oval(11, 3, 3, 1.9, -0.5), GOLD, { seam: 0.35, puff: 0.6 }); });
    const cake = thing(k, 'cake', 20, 22, (c) => { foil(c, 'M1 12H19V21H1Z', PINK, { print(q) { q.fillStyle = '#fff0f8'; q.fillRect(0, 11, 20, 3); } }); foil(c, 'M4 6H16V12H4Z', WHITE, { print(q) { q.fillStyle = PINK; q.fillRect(0, 5, 20, 2.4); } }); foil(c, { line: 'M10 5V2.6', w: 1.4 }, BLUE, { seam: 0.3 }); foil(c, oval(10, 0, 1, 1.7), GOLD, { seam: 0.3, puff: 0.5 }); });
    scenery(g, s.dist * 0.66, 104, 4, (x, i) => (i === 1 ? put(g, cake, x, -4, [10, 21]) : put(g, present(i % 3), x, -4, [8, 15], Math.sin(s.time * 5 + i) * 0.03)));
    roll(g, strip(k, 'confettifloor', 30, 6, (c) => { c.fillStyle = '#e8a878'; c.fillRect(-4, 0, 40, 9); const r = rng(4); for (let i = 0; i < 60; i++) { c.fillStyle = RAINBOW[i % 6]; at(c, r() * 30, 0.6 + r() * 6, () => { c.rotate(r() * 3); c.fillRect(-0.5, -0.25, 1, 0.5); }); } }), 30, -4.4, s.dist);
  }, { trim: BLUE });

  scene('heartballoon', (g, s, k) => {
    putBack(g, back(k, 'valentine', ['#ff8ab8', '#ffb8d0', '#ffe4ec'], (c) => { c.fillStyle = 'rgba(255, 255, 255, 0.3)'; for (let j = 0; j < 6; j++) for (let i = -8; i < 9; i++) at(c, i * 5 + (j % 2) * 2.5, -40 + j * 7, () => c.fill(heart(1.3))); }));
    for (const [i, y] of [[0, -40], [1, -31], [2, -37]]) put(g, cloud(k, i === 1 ? '#ffd8e8' : WHITE), -52 + wrap(i * 36 - s.dist * 0.14 - s.time, 104), y);
    // Hearts on strings, all the way up, and somebody aiming.
    rising(g, s, k, 11, ['heart'], [RED, PINK, WHITE, '#ff4f8a'], 4.4, 0.8);
    const cupid = thing(k, 'archer', 24, 24, (c) => { foil(c, 'M5 12C-3 6 -1 0 6 4Z', WHITE, { seam: 0.4 }); foil(c, oval(10, 14, 5, 6), '#5fd86a'); foil(c, 'M5 8C4 2 7 1 9 3Q10 2.4 11 3C13 1 16 2 15 8C15 12 5 12 5 8Z', '#5fd86a'); eyes(c, 10, 4.6, 2, 1.2, 1); ink(c, P('M7.6 8.6Q10 10.4 12.4 8.6'), 0.5, '#14502a'); ink(c, P('M17 6Q24 13 17 21'), 1.5, '#7a4a10'); ink(c, P('M17 6Q24 13 17 21'), 0.9, GOLD); ink(c, P('M17 6L13 13.4L17 21'), 0.3, '#ffffff'); ink(c, P('M12 13.4H23'), 0.7, GOLD); at(c, 23.6, 13.4, () => { c.rotate(-Math.PI / 2); c.fillStyle = RED; c.fill(heart(1.7)); }); });
    const cx = -50 + wrap(70 - s.dist * 0.25 + s.time * 2, 110);
    put(g, cupid, cx, -30 + Math.sin(s.time * 2.4) * 2, [12, 12]);
    const rose = thing(k, 'rose', 14, 24, (c) => { foil(c, { line: 'M7 23V10', w: 1.8 }, GREEN, { seam: 0.35 }); foil(c, 'M7 17C2 17 0 13 1 11C5 11 7 13 7 17Z', GREEN, { seam: 0.4 }); foil(c, oval(7, 6, 5.4, 5.6), RED, { print(q) { ink(q, P('M4 5C5 2 9 2 10 5C10.6 8 6 9 5.6 6C6 4.4 8 4.4 8 6'), 0.8, '#a00a1c'); } }); });
    scenery(g, s.dist * 0.66, 96, 6, (x, i) => put(g, rose, x, -3 + (i % 2), [7, 23], Math.sin(s.time * 3 + i) * 0.08, 0.8 + (i % 3) * 0.14));
    roll(g, strip(k, 'lace', 24, 6, (c) => { c.fillStyle = '#ff6fa0'; c.fillRect(-4, 1.4, 34, 9); for (let i = -1; i < 7; i++) { c.fillStyle = '#ffffff'; c.fill(oval(i * 4 + 2, 1.8, 2.3)); c.fillStyle = '#ff9abc'; c.fill(oval(i * 4 + 2, 1.8, 0.8)); } }), 24, -4.6, s.dist);
  }, { trim: PINK });

  scene('flamingo', (g, s, k) => {
    putBack(g, back(k, 'pool', ['#48c8f0', '#a0e8f8', '#fff0c0']));
    at(g, -20, -35, () => { g.rotate(s.time * 0.2); g.translate(-11, -11); lay(g, thing(k, 'sun', 22, 22, (c) => { foil(c, (() => { const p = new Path2D(); for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; p.lineTo(11 + Math.cos(a) * (i % 2 ? 7 : 10.4), 11 + Math.sin(a) * (i % 2 ? 7 : 10.4)); } p.closePath(); return p; })(), ORANGE); foil(c, oval(11, 11, 6.2), GOLD, { seam: 0.4 }); })); });
    put(g, cloud(k), -48 + wrap(60 - s.dist * 0.1 - s.time, 96), -41);
    const palm = thing(k, 'palm', 30, 38, (c) => { foil(c, { line: 'M16 37C18 26 17 18 14 10', w: 3.4 }, '#c8843a', { wrinkle: 1.6 }); for (const [d, col] of [['M14 10C6 2 0 6 -2 13C5 9 10 10 14 12Z', GREEN], ['M14 10C22 2 28 5 31 12C24 9 18 10 14 12Z', GREEN], ['M14 10C8 8 3 14 3 21C8 15 12 13 14 12Z', '#2fa84a'], ['M14 10C21 8 25 14 25 21C20 15 16 13 14 12Z', '#2fa84a'], ['M14 11C12 4 14 0 18 -3C19 3 17 8 14 11Z', '#5fd86a']]) foil(c, d, col, { seam: 0.45 }); });
    scenery(g, s.dist * 0.34, 104, 3, (x, i) => put(g, palm, x, -9, [16, 37], Math.sin(s.time * 1.6 + i) * 0.04));
    const floaty = (i) => thing(k, `floaty${i}`, 22, 16, (c) => { if (i === 0) { const ring = (q) => { q.lineWidth = 4.6; q.stroke(oval(11, 8, 8, 5)); }; foil(c, ring, RED, { print(q) { q.fillStyle = WHITE; for (let n = 0; n < 4; n++) { const a = n * 1.57 + 0.4; q.fill(oval(11 + Math.cos(a) * 8, 8 + Math.sin(a) * 5, 2.6)); } } }); } else if (i === 1) foil(c, 'M1 11L10 -1Q11 -2 12 -1L21 11Q11 15 1 11Z', GOLD, { print(q) { q.fillStyle = '#e8763a'; q.fillRect(-2, 9.4, 26, 6); q.fillStyle = RED; for (const [x, y] of [[9, 4], [13, 6], [8, 8]]) q.fill(oval(x, y, 1.3)); } }); else { foil(c, 'M2 13C1 7 8 5 13 7C14 1 21 1 21 5.4C24 6 23 8.4 20.6 8.4C21 13 16 15 11 15C6 15 3 15 2 13Z', GOLD, { print(q) { q.fillStyle = ORANGE; q.fillRect(20.4, 4, 5, 5); } }); eyes(c, 17.6, 4.4, 0, 1); } });
    scenery(g, s.dist * 0.62, 108, 4, (x, i) => put(g, floaty(i % 3), x, -6 + Math.sin(s.time * 2.2 + i * 2) * 1.1, [11, 14], Math.sin(s.time * 1.7 + i) * 0.08));
    for (const [y, col, sp] of [[-7.4, '#38b8e8', 0.6], [-4.4, '#1fa0dc', 1]]) roll(g, strip(k, `water${sp}`, 32, 9, (c) => { const d = 'M-4 2Q0 -1 4 2T12 2T20 2T28 2T36 2V14H-4Z'; foil(c, d, col, { seam: 0, puff: 0.7, wrinkle: 0.5 }); ink(c, P('M-4 2Q0 -1 4 2T12 2T20 2T28 2T36 2'), 0.6, '#d8f8ff'); }), 32, y + Math.sin(s.time * 2 + sp * 4) * 0.5, s.dist * sp + s.time * 2);
  }, { trim: TEAL });

  scene('unicorn', (g, s, k) => {
    putBack(g, back(k, 'dream', ['#b8a0ff', '#e8b8f8', '#ffd8e8']));
    at(g, 2, -4, () => { g.scale(1 + Math.sin(s.time * 1.4) * 0.01, 1); g.translate(-34, -34); lay(g, thing(k, 'bigrainbow', 68, 36, (c) => RAINBOW.forEach((color, i) => { const r = 32 - i * 3.6; foil(c, { line: `M${34 - r} 36A${r} ${r} 0 0 1 ${34 + r} 36`, w: 3.4 }, color, { seam: 0.3, wrinkle: 0.8 }); }))); });
    glints(g, s, 10);
    for (let i = 0; i < 5; i++) { const x = -44 + wrap(i * 19 - s.dist * 0.22, 90); const y = -38 + hash(i, 7) * 14; cord(g, `M${x} -45V${y - 4}`, 0.25); at(g, x, y, () => { g.rotate(Math.sin(s.time * 1.8 + i) * 0.2); small(g, k, 'star', [GOLD, PINK, TEAL, PURPLE, WHITE][i], 0.72); }); }
    scenery(g, s.dist * 0.5, 100, 4, (x, i) => put(g, cloud(k, ['#ffd8ee', WHITE, '#d8e8ff'][i % 3]), x, -14 + Math.sin(s.time * 1.5 + i) * 0.8, [12, 6], 0, 1.05));
    const shroom = thing(k, 'lolly', 14, 26, (c) => { foil(c, { line: 'M7 25V12', w: 1.6 }, WHITE, { seam: 0.35 }); foil(c, oval(7, 7, 6.2), PINK, { print(q) { const p = new Path2D(); for (let i = 0; i < 60; i++) p.lineTo(7 + Math.cos(i * 0.3) * i * 0.11, 7 + Math.sin(i * 0.3) * i * 0.11); ink(q, p, 1.2, '#ffffff'); } }); });
    scenery(g, s.dist * 0.74, 110, 3, (x, i) => put(g, shroom, x, -4, [7, 25], Math.sin(s.time * 2.6 + i) * 0.1));
    roll(g, strip(k, 'cloudroad', 28, 8, (c) => { for (let i = -1; i < 6; i++) foil(c, oval(i * 7 + 1, 5.6, 5, 4.6), i % 2 ? WHITE : '#f4e4ff', { seam: 0.2, wrinkle: 0.5 }); }), 28, -7, s.dist);
  }, { trim: PURPLE });

  scene('lobster', (g, s, k) => {
    putBack(g, back(k, 'reef', ['#1a6ac8', '#1048a0', '#0c2c70']));
    for (let i = 0; i < 5; i++) { const x = -34 + i * 16 + Math.sin(s.time * 0.5 + i) * 4; g.fillStyle = 'rgba(180, 230, 255, 0.1)'; g.fill(P(`M${x} -45h8l12 46h-22Z`)); }
    const fish = (i) => thing(k, `fish${i}`, 22, 14, (c) => { const col = [ORANGE, TEAL, GOLD, PINK][i]; foil(c, 'M7 7L0 1.4C1 5 1 9 0 12.6Z', col); foil(c, oval(12.4, 7, 7.4, 5), col, { print(q) { q.fillStyle = 'rgba(255, 255, 255, 0.75)'; q.fillRect(8, 0, 2.2, 14); q.fillRect(13, 0, 1.8, 14); } }); eyes(c, 16.8, 5.8, 0, 1.3); });
    for (let i = 0; i < 6; i++) { const d = i % 2 ? 1 : -1; const x = d * (-48 + wrap(i * 23 + s.time * (3 + i * 0.6) + d * -s.dist * 0.15, 96)); at(g, x, -39 + i * 5 + Math.sin(s.time * 2 + i) * 1.2, () => { g.scale(d * (0.6 + (i % 3) * 0.14), 0.6 + (i % 3) * 0.14); g.rotate(Math.sin(s.time * 6 + i) * 0.06); g.translate(-11, -7); lay(g, fish(i % 4)); }); }
    for (let i = 0; i < 12; i++) { const q = wrap(s.time * (0.16 + hash(i, 1) * 0.12) + hash(i, 2), 1); const r = 0.5 + hash(i, 3) * 1.1; ink(g, oval(-36 + hash(i, 4) * 72 + Math.sin(q * 12 + i) * 1.2, 2 - q * 48, r), 0.3, 'rgba(220, 245, 255, 0.85)'); }
    const weed = (i) => thing(k, `weed${i}`, 20, 28, (c) => { if (i) { for (const [d, w] of [['M10 27V14M10 20L4 13V7M10 17L16 10V4M10 14L8 5', 3.4]]) foil(c, { line: d, w }, [PINK, ORANGE][i - 1]); } else for (const [n, x] of [4, 10, 16].entries()) foil(c, { line: `M${x} 27Q${x - 4} 20 ${x} 14T${x} ${2 + n * 2}`, w: 2.8 }, n % 2 ? '#2fa84a' : GREEN, { seam: 0.45 }); });
    scenery(g, s.dist * 0.6, 108, 6, (x, i) => put(g, weed(i % 3), x, -3, [10, 27], Math.sin(s.time * 1.8 + i) * 0.08));
    const clam = thing(k, 'clam', 18, 14, (c) => { foil(c, 'M1 8C1 -2 17 -2 17 8Q9 11 1 8Z', PURPLE, { print(q) { for (const x of [5, 9, 13]) ink(q, P(`M9 10L${x} -1`), 0.6, '#5a2aa8'); } }); foil(c, oval(9, 9, 2), WHITE, { seam: 0.2, puff: 0.5 }); foil(c, 'M1 9.6Q9 13 17 9.6Q15 14 9 14T1 9.6Z', PURPLE); });
    scenery(g, s.dist * 0.85, 120, 2, (x) => put(g, clam, x, -3, [9, 13]));
    roll(g, strip(k, 'seabed', 36, 6, (c) => { foil(c, 'M-4 3Q4 0 14 2.4T32 2T44 3V13H-4Z', '#e8c888', { seam: 0, puff: 0.6 }); }), 36, -5, s.dist);
  }, { trim: RED });

  scene('popbottle', (g, s, k) => {
    putBack(g, back(k, 'midnight', ['#1a1450', '#3a2a88', '#8a4ab0'], (c) => { const r = rng(4); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255, 255, 255, ${0.3 + r() * 0.6})`; c.fill(oval(-36 + r() * 72, -43 + r() * 26, 0.15 + r() * 0.3)); } }));
    for (let i = 0; i < 5; i++) { const q = wrap(s.time * 0.42 + i * 0.21, 1); const seed = Math.floor(s.time * 0.42 + i * 0.21); const [x, y] = [-30 + hash(i, seed) * 60, -38 + hash(i + 9, seed) * 14]; const col = RAINBOW[(i + seed) % 6]; g.save(); g.globalAlpha *= Math.min(1, (1 - q) * 1.6); for (let n = 0; n < 12; n++) { const a = (n / 12) * TAU; const [r0, r1] = [q * 7, q * 9 + 1]; ink(g, P(`M${x + Math.cos(a) * r0} ${y + Math.sin(a) * r0 + q * q * 3}L${x + Math.cos(a) * r1} ${y + Math.sin(a) * r1 + q * q * 3}`), 0.7, col); } g.restore(); }
    const tower = (i) => thing(k, `tower${i}`, 18, 34, (c) => { const col = ['#4a5ad8', '#7a4ad0', '#3a8ad8'][i]; foil(c, [`M2 34V10H16V34Z`, 'M3 34V8L9 1L15 8V34Z', 'M2 34V5H9V12H16V34Z'][i], col, { puff: 0.7, print(q) { for (let y = 13; y < 32; y += 4) for (let x = 4; x < 14; x += 3.4) { q.fillStyle = hash(x, y + i) > 0.35 ? '#ffe89a' : '#2a2a70'; q.fillRect(x, y, 2, 2.4); } } }); });
    scenery(g, s.dist * 0.3, 100, 6, (x, i) => put(g, tower(i % 3), x, 0, [9, 34], Math.sin(s.time * 1.2 + i) * 0.012));
    const digits = thing(k, 'countdown', 34, 16, (c) => { at(c, 2, 1, () => foil(c, { line: 'M1 3C2 -1 8 0 7.4 4C7 7 3 9 1 13H8.4', w: 3.2 }, GOLD)); at(c, 13, 1, () => foil(c, { line: 'M4.6 0.6C0.6 0.6 0.6 13 4.6 13C8.6 13 8.6 0.6 4.6 0.6Z', w: 3 }, GOLD)); at(c, 24, 1, () => foil(c, { line: 'M1 3C2 -1 8 0 7.4 4C7 7 3 9 1 13H8.4', w: 3.2 }, GOLD)); });
    void digits;
    rising(g, s, k, 6, ['star', 'round'], [GOLD, SILVER, PINK], 5, 0.7);
    const glass = thing(k, 'coupe', 14, 24, (c) => { foil(c, 'M1 1H13C13 9 10 11 7 11C4 11 1 9 1 1Z', '#cfe4ff', { seam: 0.4, print(q) { q.fillStyle = GOLD; q.fillRect(0, 3.4, 14, 10); } }); foil(c, { line: 'M7 11V21', w: 1.3 }, '#cfe4ff', { seam: 0.3 }); foil(c, oval(7, 22.4, 4.4, 1.4), '#cfe4ff', { seam: 0.35, puff: 0.5 }); });
    scenery(g, s.dist * 0.7, 104, 4, (x, i) => { const t = i % 2 ? 0.16 : -0.16; put(g, glass, x, -4, [7, 23], t * Math.max(0, Math.sin(s.time * 3 + (i >> 1)))); });
    roll(g, strip(k, 'dancefloor', 24, 6, (c) => { for (let i = -1; i < 7; i++) foil(c, `M${i * 4 + 1} 0.6H${i * 4 + 4.6}L${i * 4 + 3.4} 7H${i * 4 - 0.6}Z`, i % 2 ? PURPLE : TEAL, { seam: 0.2, puff: 0.4 }); }), 24, -5, s.dist);
  }, { trim: GOLD });

  scene('paradefrog', (g, s, k) => {
    putBack(g, back(k, 'avenue', ['#7ab8f8', '#c0e0ff', '#ffe8c8']));
    const block = (i) => thing(k, `block${i}`, 22, 40, (c) => { const col = ['#e88a6a', '#8aa0e0', '#e8c06a', '#7ac0a0'][i]; foil(c, [`M1 40V6H21V40Z`, 'M2 40V10H6V3H16V10H20V40Z', 'M1 40V12H21V40Z', 'M3 40V4Q11 -3 19 4V40Z'][i], col, { puff: 0.6, print(q) { for (let y = 13; y < 38; y += 5) for (let x = 4.4; x < 17; x += 4.6) { q.fillStyle = 'rgba(255, 255, 255, 0.8)'; q.fillRect(x, y, 2.8, 3.2); q.fillStyle = 'rgba(60, 90, 160, 0.7)'; q.fillRect(x + 0.4, y + 0.4, 2, 2.4); } } }); });
    scenery(g, s.dist * 0.28, 110, 5, (x, i) => put(g, block(i % 4), x, 0, [11, 40]));
    // The others in the parade.
    const big = (i) => thing(k, `float${i}`, 28, 24, (c) => { if (i === 0) { foil(c, 'M3 12C3 4 25 4 25 12Z', '#e8a04a', { print(q) { q.fillStyle = '#fff4d0'; for (const [x, y] of [[9, 8], [14, 6.4], [19, 8.4]]) q.fill(oval(x, y, 0.9, 0.5)); } }); foil(c, { line: 'M4 13.4Q8 16 12 13.4T20 13.4T24 13.4', w: 2 }, GREEN, { seam: 0.4 }); foil(c, 'M3 15.6H25V18Q25 21 22 21H6Q3 21 3 18Z', '#c87a34'); } else if (i === 1) { foil(c, star(11), GOLD); } else { foil(c, 'M6 23C1 18 2 9 7 6C5 2 9 -1 13 2C20 0 26 5 25 12C24.6 20 14 26 6 23Z', PINK, { print(q) { q.fillStyle = '#ffd0e4'; q.fill(oval(18, 16, 6, 5)); } }); eyes(c, 10, 9, 2.4, 1.5); } });
    scenery(g, s.dist * 0.45, 126, 3, (x, i) => { const y = -36 + Math.sin(s.time * 1.3 + i * 2) * 1.4; for (const d of [-7, 0, 7]) cord(g, `M${x + d * 0.6} ${y + 10}L${x + d * 1.4} -7`, 0.25); if (i === 1) at(g, x, y + 2, () => { g.rotate(Math.sin(s.time + i) * 0.08); g.translate(-14 + 14, 0); g.translate(-14, -12); lay(g, thing(k, 'floatstar', 28, 24, (c) => at(c, 14, 12, () => foil(c, star(12), GOLD)))); }); else put(g, big(i), x, y, [14, 12], Math.sin(s.time + i) * 0.06); });
    // The crowd, mostly hats.
    for (let r = 0; r < 2; r++) for (let i = 0; i < 17; i++) { const x = -40 + wrap(i * 5 + r * 2.5 - s.dist * (0.7 + r * 0.12), 85); const y = -6.4 + r * 2.4 - Math.max(0, Math.sin(s.time * 6 + i * 1.7 + r)) * 1.2; const col = RAINBOW[(i + r * 2) % 6]; g.fillStyle = css(col, 0.75); g.fill(P(`M${x - 2.2} ${y + 8}V${y + 1.6}Q${x} ${y} ${x + 2.2} ${y + 1.6}V${y + 8}Z`)); g.fillStyle = ['#ffd8b0', '#c88a5a', '#8a5a3a'][(i + r) % 3]; g.fill(oval(x, y, 1.5)); g.fillStyle = col; g.fill(P(`M${x - 1.7} ${y - 0.4}H${x + 1.7}Q${x + 1.4} ${y - 2.2} ${x} ${y - 2.1}T${x - 1.7} ${y - 0.4}Z`)); }
    for (let i = 0; i < 26; i++) { const q = wrap(s.time * (0.12 + hash(i, 1) * 0.08) + hash(i, 2), 1); at(g, -38 + wrap(hash(i, 3) * 78 - s.dist * 0.5, 78), -46 + q * 50, () => { g.rotate(s.time * 3 + i); g.fillStyle = RAINBOW[i % 6]; g.fillRect(-0.7, -0.4, 1.4, 0.8 * Math.abs(Math.sin(s.time * 5 + i)) + 0.2); }); }
    roll(g, strip(k, 'street', 28, 4, (c) => { c.fillStyle = '#6a6a88'; c.fillRect(-4, 0.6, 40, 9); c.fillStyle = '#ffe08a'; c.fillRect(4, 2, 9, 0.8); c.fillRect(18, 2, 9, 0.8); }), 28, -3.2, s.dist);
  }, { trim: GREEN });

  scene('slowleak', (g, s, k) => {
    // The shop. Everything's under pressure.
    putBack(g, back(k, 'shop', ['#2a3a78', '#4a5ab0', '#8a90d8'], (c) => { ink(c, P('M-38 -30H38M-38 -16H38'), 1.2, 'rgba(20, 24, 70, 0.5)'); }));
    const shelf = (i) => thing(k, `shelf${i}`, 30, 13, (c) => { const p = [['star', GOLD], ['heart', RED], ['round', TEAL], ['star', PINK], ['round', PURPLE], ['heart', PINK]]; for (let n = 0; n < 3; n++) at(c, 5 + n * 10, 6, () => { const [kind, col] = p[(i * 3 + n) % 6]; foil(c, kind === 'star' ? star(5.6) : kind === 'heart' ? heart(5) : oval(0, 0, 4.8), col, { seam: 0.5 }); }); foil(c, { line: 'M0 12.4H30', w: 1.4 }, SILVER, { seam: 0.3 }); });
    scenery(g, s.dist * 0.24, 108, 3, (x, i) => put(g, shelf(i), x, -44 + (i % 2) * 1, [15, 0]));
    scenery(g, s.dist * 0.24, 112, 3, (x, i) => put(g, shelf(i + 1), x + 12, -30.6, [15, 0]));
    const tank = (i) => thing(k, `tank${i}`, 14, 30, (c) => { const col = [ORANGE, BLUE, GREEN][i]; foil(c, 'M1 30V9C1 4 13 4 13 9V30Z', col, { print(q) { words(q, 'He', 7, 18, 7, '#ffffff', 10); } }); foil(c, { line: 'M7 5V2.4', w: 2.4 }, SILVER, { seam: 0.35 }); foil(c, { line: 'M4 1.6H10', w: 1.8 }, RED, { seam: 0.35 }); });
    scenery(g, s.dist * 0.58, 102, 4, (x, i) => { put(g, tank(i % 3), x, -3, [7, 30]); const q = wrap(s.time * 0.34 + i * 0.29, 1.25); const z = Math.min(1, q); at(g, x, -34 - z * 6, () => { g.save(); g.globalAlpha *= q > 1 ? Math.max(0, 1 - (q - 1) * 8) : 1; g.translate(0, 5 * (1 - z)); small(g, k, ['round', 'star', 'heart'][i % 3], RAINBOW[i], 0.15 + z * 1.05); g.restore(); if (q > 1 && q < 1.12) for (let n = 0; n < 9; n++) { const a = (n / 9) * TAU; ink(g, P(`M${Math.cos(a) * (4 + (q - 1) * 40)} ${Math.sin(a) * (4 + (q - 1) * 40)}l${Math.cos(a) * 2.4} ${Math.sin(a) * 2.4}`), 0.7, '#fff2a8'); } }); });
    const pump = thing(k, 'footpump', 18, 12, (c) => { foil(c, 'M1 9H17V11.6H1Z', RED, { seam: 0.4 }); foil(c, 'M3 8L14 1L16 3L5 9.6Z', SILVER, { seam: 0.4 }); });
    scenery(g, s.dist * 0.84, 116, 2, (x) => put(g, pump, x, -3, [9, 11]));
    roll(g, strip(k, 'lino', 24, 6, (c) => { for (let i = -1; i < 4; i++) { c.fillStyle = i % 2 ? '#e8e8f8' : '#9a9ad0'; c.fill(P(`M${i * 12 + 3} 0.6h12l-3 7h-12Z`)); } }), 24, -4.4, s.dist);
  }, { trim: SILVER });
  Object.assign(Styles.foil, { cloud });
})();
