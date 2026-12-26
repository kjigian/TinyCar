// Scenery for the woodblock cars: one print each, from a series that never got finished.
// Same rules as the scenes in moreskins.js: 0,0 is the road under the middle of the car, y goes up to -44.
(() => {
  const { P, oval, ink, inside, hash, rng, wrap, scenery, TAU, at } = Styles.tools;
  const { STYLES, BODIES, baked, lay } = Styles;
  const { SUMI, PAPER, INDIGO, BLUE, PALE, RED, ROSE, GOLD, GREEN, MOSS, BROWN, TAN, grain, flat, key, block, cut, pattern, curl, cloud, seal, crest, bolt, lamp } = Styles.print;

  const thing = (k, id, w, h, draw) => cut(`thing.${id}`, w, h, k, draw);
  // Sky: paper, with colour wiped in from the top (and sometimes the bottom).
  const back = (k, id, base, [top, reach], [low, from] = [], more) => thing(k, `back.${id}`, 74, 44, (c) => {
    c.translate(37, 44);
    const d = 'M-37 -44H37V0H-37Z';
    c.fillStyle = base; c.fill(P(d));
    const f = c.createLinearGradient(0, -44, 0, reach); f.addColorStop(0, top); f.addColorStop(1, `${top}00`); c.fillStyle = f; c.fill(P(d));
    if (low) { const q = c.createLinearGradient(0, 0, 0, from); q.addColorStop(0, low); q.addColorStop(1, `${low}00`); c.fillStyle = q; c.fill(P(d)); }
    c.fillStyle = grain(c, 'wood'); c.fill(P(d));
    c.fillStyle = grain(c, 'paper'); c.fill(P(d));
    if (more) more(c);
  });
  const putBack = (g, img) => at(g, -37, -44, () => lay(g, img));
  const put = (g, img, x, y, [ox, oy] = [0, 0], turn = 0, z = 1) => at(g, x, y, () => { if (turn) g.rotate(turn); if (z !== 1) g.scale(z, z); g.translate(-ox, -oy); lay(g, img); });
  const strip = (k, id, w, h, draw) => thing(k, `strip.${id}`, w, h, (c) => { c.beginPath(); c.rect(0, -9, w + 0.05, h + 18); c.clip(); draw(c); });
  const roll = (g, img, w, y, offset) => { for (let x = -37 - wrap(offset, w); x < 38; x += w) at(g, x, y, () => lay(g, img)); };
  // Land that joins up with itself.
  const land = (k, id, w, h, tops, color, fade, more) => strip(k, id, w, h, (c) => {
    const n = tops.length;
    const spot = (i) => [(i / n) * w, tops[wrap(i, n)]];
    let d = `M${spot(-1)[0]} ${h + 6}L${spot(-1).join(' ')}`;
    for (let i = -1; i <= n; i++) { const [a, b] = [spot(i), spot(i + 1)]; const m = (a[0] + b[0]) / 2; d += `C${m} ${a[1]} ${m} ${b[1]} ${b.join(' ')}`; }
    d += `L${spot(n + 1)[0]} ${h + 6}Z`;
    block(c, d, color, { edge: 0, w: 0.7, slip: 0.1, fade });
    if (more) more(c);
  });
  // Bands of mist, for when the artist didn't fancy drawing the middle.
  const mist = (k, w = 40, color = PAPER) => thing(k, `mist.${w}.${color}`, w, 6, (c) => { const d = `M3 0H${w - 8}Q${w - 4} 0 ${w - 4} 1.6T${w - 8} 3H${w - 2}Q${w} 3 ${w} 4.4T${w - 3} 6H9Q6 6 6 4.6T9 3H3Q0 3 0 1.5T3 0Z`; c.fillStyle = color; c.fill(P(d)); c.fillStyle = grain(c, 'paper'); c.fill(P(d)); });

  STYLES.print.set = (g, s, k, name, { id, draw, trim = INDIGO }) => {
    g.save();
    g.shadowColor = 'rgba(0, 0, 0, 0.5)';
    g.shadowBlur = 9;
    g.shadowOffsetY = 3;
    g.fillStyle = PAPER;
    g.fillRect(-38.4, -47, 76.8, 47.6);
    g.restore();
    inside(g, P('M-35.6 -44H35.6V0H-35.6Z'), () => draw(g, s, k));
    at(g, -40, -48, () => lay(g, cut(`frame.${id}`, 80, 50, k, (c) => {
      c.translate(40, 48);
      const edge = new Path2D();
      edge.rect(-38.6, -47.2, 77.2, 48);
      edge.rect(-35.4, -43.8, 70.8, 43.6);
      c.fillStyle = PAPER; c.fill(edge, 'evenodd');
      c.fillStyle = grain(c, 'paper'); c.fill(edge, 'evenodd');
      const r = rng(6);
      c.save(); c.clip(edge, 'evenodd'); for (let i = 0; i < 90; i++) { const [x, y, a] = [-38 + r() * 76, r() > 0.5 ? -47 + r() * 3 : r() * 1.4 - 0.4, r() * 3]; ink(c, P(`M${x} ${y}q${Math.cos(a)} ${Math.sin(a)} ${Math.cos(a) * 2.4} ${Math.sin(a) * 2}`), 0.1, 'rgba(120, 90, 50, 0.5)'); } c.restore();
      const line = P('M-34 -43.8H34Q35.4 -43.8 35.4 -42.4V-1.6Q35.4 -0.2 34 -0.2H-34Q-35.4 -0.2 -35.4 -1.6V-42.4Q-35.4 -43.8 -34 -43.8Z');
      ink(c, line, 1.5, PAPER); key(c, line, 0.7); ink(c, P('M-36.8 -45.4H36.8V0.4H-36.8Z'), 0.25, trim);
      seal(c, 32.4, -6.6, 0.72);
    })));
    at(g, -25, -51.4, () => lay(g, cut(`label.${name}.${trim}`, 50, 11, k, (c) => {
      c.font = 'bold 4.2px Georgia, "Yu Mincho", serif';
      const w = Math.min(44, c.measureText(name).width + 9);
      const [a, b] = [25 - w / 2, 25 + w / 2];
      const d = `M${a + 1.4} 1.6H${b - 1.4}Q${b - 1.4} 3 ${b} 3V8.4Q${b - 1.4} 8.4 ${b - 1.4} 9.8H${a + 1.4}Q${a + 1.4} 8.4 ${a} 8.4V3Q${a + 1.4} 3 ${a + 1.4} 1.6Z`;
      block(c, d, trim, { w: 0.7, edge: 0.7 });
      ink(c, P(`M${a + 2.4} 2.9H${b - 2.4}M${a + 2.4} 8.5H${b - 2.4}`), 0.25, PAPER);
      c.fillStyle = PAPER; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(name, 25, 5.9, 39);
    })));
  };
  const scene = (id, draw, more) => (BODIES[`body.${id}`].scene = { id, draw, ...more });
  const pine = (k, i = 0) => thing(k, `pine${i}`, 30, 34, (c) => { // leaning, with its needles in pads
    key(c, i ? 'M14 34C15 26 10 22 13 15C15 11 20 10 22 6' : 'M16 34C14 26 20 21 16 14C14 10 9 9 7 5', 2.6, BROWN); key(c, i ? 'M12.6 20C18 19 21 18 25 15' : 'M17 20C12 19 9 18 5 16', 1.4, BROWN);
    for (const [x, y, r] of i ? [[22, 6, 7], [12, 11, 6], [25, 15.4, 5]] : [[8, 5, 7], [19, 10, 6.4], [5, 16, 5]]) { const d = P(`M${x - r} ${y + 1.4}Q${x - r * 0.9} ${y - 2.4} ${x - r * 0.4} ${y - 2}Q${x} ${y - 4.4} ${x + r * 0.5} ${y - 2}Q${x + r} ${y - 2} ${x + r} ${y + 1.4}Q${x} ${y + 3} ${x - r} ${y + 1.4}Z`); block(c, d, MOSS, { w: 0.55, edge: 0.3, fade: [y - 3, y + 3, '#1f3a30'] }); for (let q = -2; q <= 2; q++) key(c, `M${x + q * r * 0.34} ${y + 1}l${q * 0.3} -2.2`, 0.28); }
  });
  const house = (k, i) => thing(k, `minka${i}`, 26, 22, (c) => { block(c, 'M4 11H22V22H4Z', i % 2 ? '#d8bc88' : TAN, { w: 0.6, edge: 0.3 }); for (const x of [6, 12, 17.4]) { c.fillStyle = i === 2 && x === 12 ? '#ffd98a' : '#4a3a34'; c.fill(P(`M${x} 14H${x + 3.6}V20H${x}Z`)); key(c, `M${x} 14H${x + 3.6}V20H${x}ZM${x + 1.8} 14V20M${x} 17H${x + 3.6}`, 0.35); } block(c, ['M-0.6 12.4L7 2.4H19L26.6 12.4Z', 'M-1 12C4 10 8 7 10 3H16C18 7 22 10 27 12Z', 'M0 12.4L13 1.6L26 12.4Z'][i % 3], [BROWN, '#4a6a78', '#8a6a3a'][i % 3], { w: 0.7, edge: 0.3, fade: [2, 13, SUMI] }); for (let q = 0; q < 5; q++) key(c, `M${9 + q * 2} 4L${4.4 + q * 4.4} 11.4`, 0.28); });
  const walker = (k, i) => thing(k, `walker${i}`, 14, 22, (c) => { // somebody on their way somewhere, under a hat
    const col = [INDIGO, RED, GREEN, GOLD][i % 4];
    key(c, 'M5 17L3.4 21.6M8.6 17L10.6 21.4', 1.2); block(c, 'M4 9.4Q7 8 10 9.4L11 17.8H3Z', col, { w: 0.55, edge: 0.3, fade: [10, 18, SUMI] }); if (i % 2) pattern(c, 'M4 9.4Q7 8 10 9.4L11 17.8H3Z', 'leaf', 'rgba(243, 232, 207, 0.7)', 0.5);
    c.fillStyle = '#ecc9a0'; c.fill(oval(7, 7, 2)); key(c, oval(7, 7, 2), 0.4); block(c, 'M0.6 7L7 1.6L13.4 7Q7 5.4 0.6 7Z', '#d8b878', { w: 0.55, edge: 0.3 }); key(c, 'M7 2L4 6M7 2L10 6', 0.25); key(c, 'M12 6.4V21.6', 0.6, BROWN);
  });
  const boat = (k) => thing(k, 'boat', 26, 18, (c) => { block(c, 'M12 1C18 3 19 9 17.6 13H11Z', PAPER, { w: 0.6, edge: 0.3, fade: [2, 14, '#d8c49a'] }); key(c, 'M13.4 4H17M12.6 8H18.4', 0.3); key(c, 'M11 0V14', 0.9, BROWN); block(c, 'M1 12.4C8 14.4 18 14.4 25 11.4C24 16 21 18 13 18C5 18 2 16 1 12.4Z', BROWN, { w: 0.6, edge: 0.3 }); });
  const sea = (k, id, color, deep, h = 9) => strip(k, `sea.${id}`, 24, h, (c) => { const d = 'M-6 3Q-3 -1 0 3T6 3T12 3T18 3T24 3T30 3V22H-6Z'; block(c, d, color, { w: 0.6, edge: 0, slip: 0.05, fade: [3, h + 3, deep] }); for (let i = 0; i < 4; i++) { key(c, `M${i * 6 + 1.4} 5.4Q${i * 6 + 3} 3.6 ${i * 6 + 4.6} 5.4`, 0.35, PALE); } });

  scene('rickshaw', (g, s, k) => {
    putBack(g, back(k, 'town', '#ecd9b0', ['#5a8aa8', -22], ['#d87a5a', -26]));
    at(g, 18, -33, () => { flat(g, oval(0, 0, 6), RED, { fade: [0, 7, '#e8a070'] }); });
    for (const [i, y] of [[0, -40], [1, -32]]) put(g, cloud(k), -50 + wrap(i * 52 - s.dist * 0.08 - s.time * 0.7, 100), y);
    roll(g, land(k, 'farhills', 60, 18, [8, 2, 9, 4], '#8aa8a8', [4, 16, PAPER]), 60, -20, s.dist * 0.16);
    scenery(g, s.dist * 0.4, 112, 5, (x, i) => put(g, house(k, i), x, -4, [13, 22]));
    put(g, mist(k), -56 + wrap(20 - s.dist * 0.3, 112), -11);
    scenery(g, s.dist * 0.66, 108, 6, (x, i) => put(g, walker(k, i), x, -2.4 - Math.abs(Math.sin(s.time * 3.4 + i)) * 0.7, [7, 22], Math.sin(s.time * 3.4 + i) * 0.03));
    roll(g, land(k, 'path', 40, 6, [1.4, 2.2, 1, 2], '#d8bc88', [2, 8, '#a87a4a']), 40, -4.4, s.dist);
  }, { trim: INDIGO });

  scene('teahouse', (g, s, k) => {
    // Cherry blossom. It's always the one week of the year.
    putBack(g, back(k, 'spring', '#f3dfc8', ['#6fa4b8', -18], ['#e8a8a0', -20]));
    roll(g, land(k, 'pinkhills', 58, 20, [7, 1, 9, 3], '#d8a8a0', [2, 18, PAPER]), 58, -24, s.dist * 0.14);
    roll(g, land(k, 'greenhills', 48, 14, [4, 1, 6, 2], '#8fae80', [2, 14, '#c8d0a0']), 48, -14, s.dist * 0.3);
    const cherry = thing(k, 'cherry', 34, 36, (c) => { key(c, 'M17 36C18 28 13 24 16 17C17 13 14 10 10 8M16 18C21 16 24 13 26 9M15 24C10 22 8 20 6 16', 2.2, BROWN); const r = rng(9); for (const [x, y, q] of [[10, 7, 6.4], [19, 5, 7], [27, 9, 6], [5, 15, 5], [15, 13, 5.4]]) { const d = new Path2D(); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; d.addPath(oval(x + Math.cos(a) * q * 0.62, y + Math.sin(a) * q * 0.42, q * 0.36)); } d.addPath(oval(x, y, q * 0.7, q * 0.5)); ink(c, d, 1.1, SUMI); c.fillStyle = ROSE; c.fill(d); c.fillStyle = grain(c, 'wood'); c.fill(d); for (let i = 0; i < 12; i++) { c.fillStyle = r() > 0.4 ? PAPER : RED; const [px, py] = [x + (r() - 0.5) * q * 1.6, y + (r() - 0.5) * q]; c.fill(oval(px, py, 0.45)); } } });
    scenery(g, s.dist * 0.52, 108, 4, (x, i) => put(g, cherry, x, -3, [17, 36], Math.sin(s.time * 1.2 + i) * 0.015, i % 2 ? 1 : 0.84));
    for (let i = 0; i < 16; i++) { const q = wrap(s.time * (0.1 + hash(i, 1) * 0.06) + hash(i, 2), 1); at(g, -38 + wrap(hash(i, 3) * 78 - s.dist * 0.4 + q * 14, 78), -45 + q * 46, () => { g.rotate(s.time * 1.6 + i); g.fillStyle = i % 3 ? ROSE : PAPER; g.fill(P('M-0.9 0Q0 -1 0.9 0Q0 0.8 -0.9 0Z')); ink(g, P('M-0.9 0Q0 -1 0.9 0Q0 0.8 -0.9 0Z'), 0.15, SUMI); }); }
    roll(g, land(k, 'moss', 40, 6, [1.6, 2.4, 1, 2.2], GREEN, [2, 8, MOSS]), 40, -4.6, s.dist);
  }, { trim: RED });

  scene('lanternboat', (g, s, k) => {
    putBack(g, back(k, 'riverdusk', '#8aa4b0', [INDIGO, -4], ['#e8b070', -18], (c) => { const r = rng(3); for (let i = 0; i < 26; i++) { c.fillStyle = PAPER; c.fill(oval(-36 + r() * 72, -43 + r() * 20, 0.2 + r() * 0.25)); } }));
    at(g, -18, -34, () => { flat(g, oval(0, 0, 5.4), '#f6e6b4'); key(g, oval(0, 0, 5.4), 0.4); });
    // A bridge that goes over the whole thing, eventually.
    const bridge = thing(k, 'bridge', 64, 26, (c) => { for (const x of [10, 21, 32, 43, 54]) { key(c, `M${x} ${8 + Math.abs(x - 32) * 0.24}V26`, 2.4); ink(c, P(`M${x} ${8 + Math.abs(x - 32) * 0.24}V26`), 1.3, RED); } block(c, 'M0 15Q32 -4 64 15V18.4Q32 0 0 18.4Z', RED, { w: 0.7, edge: 0.3, fade: [4, 18, '#8a2418'] }); key(c, 'M0 10.6Q32 -8.4 64 10.6', 1.2, RED); key(c, 'M0 10.6Q32 -8.4 64 10.6', 0.4); for (let x = 2; x < 64; x += 6) { const y = 15 - 9.5 * (1 - ((x - 32) / 32) ** 2); key(c, `M${x} ${y}V${y - 4.6}`, 0.8); } });
    scenery(g, s.dist * 0.34, 128, 2, (x) => { put(g, bridge, x, -6, [32, 26]); for (let i = 0; i < 4; i++) { const q = wrap(s.time * 0.05 + i * 0.27, 1); const bx = -28 + q * 56; put(g, walker(k, i), x + bx, -6 - 26 + 15 - 9.5 * (1 - (bx / 32) ** 2) - Math.abs(Math.sin(s.time * 3 + i)) * 0.4, [7, 22], 0, 0.42); } });
    const fleet = (i) => boat(k) && put(g, boat(k), 0, 0, [13, 16], Math.sin(s.time * 1.5 + i) * 0.05);
    scenery(g, s.dist * 0.5, 104, 3, (x, i) => at(g, x, -7 + Math.sin(s.time * 1.8 + i) * 0.6, () => fleet(i)));
    for (const [y, sp, c1, c2] of [[-7, 0.62, '#3a6a90', INDIGO], [-4.4, 1, INDIGO, '#0f2446']]) roll(g, sea(k, sp, c1, c2), 24, y + Math.sin(s.time * 1.6 + sp * 3) * 0.5, s.dist * sp + s.time * 1.4);
    // Paper lanterns, set on the water and let go.
    for (let i = 0; i < 6; i++) { const x = -40 + wrap(i * 14 - s.dist * 0.8, 84); const y = -6 + (i % 2) * 2 + Math.sin(s.time * 1.8 + i) * 0.5; g.fillStyle = Styles.tools.glow(g, x, y - 1.4, 5, 'rgba(255, 205, 100, 0.6)', 'rgba(255, 180, 60, 0)'); g.fill(oval(x, y - 1.4, 5)); block(g, `M${x - 1.3} ${y - 3.4}H${x + 1.3}L${x + 1.6} ${y}H${x - 1.6}Z`, '#ffd98a', { w: 0.4, edge: 0.2 }); }
  }, { trim: INDIGO });

  scene('littlemountain', (g, s, k) => {
    putBack(g, back(k, 'dawn', '#f0dcb4', ['#3f74a4', -20], ['#d8604a', -30]));
    const peak = thing(k, 'greatpeak', 72, 36, (c) => { block(c, 'M-2 36C14 30 24 16 31 4Q33 0 36 1.4T41 4C48 16 58 30 74 36Z', '#6a8aa8', { w: 0.8, edge: 0, fade: [10, 36, '#c8604a'] }); block(c, 'M31 4Q33 0 36 1.4T41 4L46 13L43 11.6L42 17L38.6 12.6L36.4 19L33.8 12.4L30.6 17.4L29.6 11.6L25.6 13.4Z', PAPER, { w: 0.5, edge: 0 }); });
    put(g, peak, 6 - wrap(s.dist * 0.03, 10) + 5, -2, [36, 36]);
    for (const [i, y] of [[0, -29], [1, -22], [2, -16]]) put(g, mist(k, 40, i % 2 ? '#f3e8cf' : '#ecd8b0'), -58 + wrap(i * 40 - s.dist * (0.1 + i * 0.05) - s.time * (0.6 + i * 0.3), 118), y);
    // Cranes, in a line, because they've been told.
    for (let i = 0; i < 5; i++) { const f = Math.sin(s.time * 3.4 + i * 0.7); const x = -46 + wrap(i * 8 + s.time * 3 - s.dist * 0.1, 96); at(g, x, -38 + i * 1.7 + Math.abs(i - 2), () => { const d = `M-4 ${-1.6 * f}Q-1.6 ${-1.6 - f} 0 0Q1.6 ${-1.6 - f} 4 ${-1.6 * f}Q1.8 0.8 0 1.2Q-1.8 0.8 -4 ${-1.6 * f}Z`; ink(g, P(d), 0.8, SUMI); g.fillStyle = PAPER; g.fill(P(d)); key(g, 'M0.4 0.6L4.4 -0.4', 0.5); g.fillStyle = RED; g.fill(oval(4.4, -0.5, 0.45)); }); }
    roll(g, land(k, 'tea', 50, 14, [4, 1, 6, 2], '#8fae70', [2, 14, GREEN], (c) => { for (let j = 0; j < 4; j++) key(c, `M0 ${7 + j * 2.6}Q12 ${4 + j * 2.6} 25 ${7.6 + j * 2.6}T50 ${7 + j * 2.6}`, 0.35, MOSS); }), 50, -13, s.dist * 0.42);
    scenery(g, s.dist * 0.66, 104, 4, (x, i) => put(g, pine(k, i % 2), x, -3, [15, 34], Math.sin(s.time + i) * 0.012, 0.86));
    roll(g, land(k, 'ridge', 40, 6, [1.4, 2.6, 1, 2.2], MOSS, [2, 8, '#1f3a30']), 40, -4.6, s.dist);
  }, { trim: RED });

  scene('rollingwave', (g, s, k) => {
    putBack(g, back(k, 'offshore', '#ead8b0', ['#7a94a0', -10], ['#c8b490', -16]));
    at(g, -16, -31, () => { flat(g, oval(0, 0, 7), RED); });
    put(g, thing(k, 'smallpeak', 26, 12, (c) => { block(c, 'M0 12C6 10 9 5 12 1H15C18 5 21 10 26 12Z', '#5a7a94', { w: 0.5, edge: 0 }); block(c, 'M12 1H15L17 4.4L15 3.8L13.4 5.6L12 3.8L10 4.4Z', PAPER, { w: 0.35, edge: 0 }); }), 20 - s.dist * 0.0, -20, [13, 6]);
    // Two sizes of trouble.
    scenery(g, s.dist * 0.3 + s.time * 2, 96, 3, (x, i) => at(g, x, -8 + Math.sin(s.time * 1.4 + i * 2) * 1.6, () => { g.scale(0.4, 0.4); g.translate(-30, -40); crest(g, k, 'far', ['#6f9ab0', '#3f74a4']); }));
    roll(g, sea(k, 'far', '#5a8aa8', BLUE), 24, -10, s.dist * 0.36 + s.time * 2);
    scenery(g, s.dist * 0.5, 110, 3, (x, i) => put(g, boat(k), x, -8 + Math.sin(s.time * 1.8 + i * 2) * 1.6, [13, 16], Math.sin(s.time * 1.8 + i * 2 + 1) * 0.2, 0.9));
    scenery(g, s.dist * 0.7 + s.time * 3, 120, 3, (x, i) => at(g, x, -4 + Math.sin(s.time * 1.7 + i * 2) * 2, () => { g.scale(0.62, 0.62); g.translate(-30, -40); crest(g, k, 'near', [BLUE, INDIGO]); }));
    roll(g, sea(k, 'near', BLUE, INDIGO), 24, -6, s.dist + s.time * 3);
  }, { trim: INDIGO });

  const reedman = (g, x, y, s, i) => at(g, x, y, () => { // running, with an umbrella that has given up
    const w = Math.sin(s.time * 11 + i * 2);
    key(g, `M0 -5L${2 + w * 2} -0.4M0 -5L${-2 - w * 2} -0.4`, 0.9); block(g, 'M-2 -10.4Q0.6 -11.6 2.4 -9.6L1.8 -4.6H-2.4Z', [INDIGO, RED, MOSS][i % 3], { w: 0.5, edge: 0.3 }); g.fillStyle = '#ecc9a0'; g.fill(oval(2, -11.6, 1.5)); key(g, oval(2, -11.6, 1.5), 0.35);
    at(g, 3, -13, () => { g.rotate(0.5 + w * 0.06); key(g, 'M0 3.6V-3', 0.6); block(g, 'M-6 -2.4C-4 -5.6 4 -5.6 6 -2.4Q0 -3.8 -6 -2.4Z', i % 2 ? '#d8b878' : RED, { w: 0.5, edge: 0.3 }); for (const q of [-3, 0, 3]) key(g, `M0 -4.8L${q} -2.9`, 0.25); });
  });
  scene('stormdrums', (g, s, k) => {
    const flash = Math.sin(s.time * 1.3) > 0.97 || Math.sin(s.time * 1.3 + 0.14) > 0.985;
    putBack(g, back(k, 'storm', '#8a9098', ['#1c2036', 2], ['#5a7080', -20]));
    for (const [i, y, z] of [[0, -40, 1.7], [1, -34, 1.3], [2, -41, 1.9], [3, -36, 1.4]]) at(g, -58 + wrap(i * 30 - s.dist * 0.12 - s.time * 2, 118), y, () => { g.scale(z, z); g.translate(-13, -6); lay(g, cloud(Math.ceil(k * z), '#4a5068', 'dark')); });
    if (flash) { bolt(g, -14, -25, 1.9); bolt(g, 21, -28, 1.4, PAPER); }
    roll(g, land(k, 'stormhills', 56, 16, [6, 1, 8, 3], '#4a6070', [2, 16, '#8a9ca0']), 56, -17, s.dist * 0.24);
    const span = thing(k, 'plankbridge', 60, 14, (c) => { for (const x of [4, 20, 36, 52]) { key(c, `M${x} 3V14M${x + 4} 3V14`, 1.4, BROWN); key(c, `M${x} 9L${x + 4} 6`, 0.6); } block(c, 'M-1 0H61V3.6H-1Z', TAN, { w: 0.6, edge: 0, fade: [0, 4, BROWN] }); for (let x = 2; x < 60; x += 4) key(c, `M${x} 0.4V3.2`, 0.3); });
    roll(g, span, 60, -12, s.dist * 0.56);
    scenery(g, s.dist * 0.56 - s.time * 7, 112, 4, (x, i) => reedman(g, x, -12, s, i));
    roll(g, sea(k, 'river', '#3a5a74', '#1c2c4a'), 24, -6, s.dist * 0.8 + s.time * 3);
    // Rain is just lines. That's the whole trick.
    const rain = new Path2D(); for (let i = 0; i < 46; i++) { const y = -50 + wrap(hash(i, 1) * 70 + s.time * (70 + hash(i, 2) * 30), 60); const x = -40 + wrap(hash(i, 3) * 84 - s.dist * 0.5 - y * 0.16, 84); rain.moveTo(x, y); rain.lineTo(x - 1.7, y + 9); } ink(g, rain, 0.22, 'rgba(24, 22, 34, 0.8)');
    if (flash) { g.fillStyle = 'rgba(255, 244, 200, 0.28)'; g.fillRect(-37, -45, 74, 46); }
  }, { trim: '#3a4058' });

  scene('nightpass', (g, s, k) => {
    putBack(g, back(k, 'night', '#4a6a8a', ['#141c38', -2], ['#d8a070', -14], (c) => { const r = rng(5); for (let i = 0; i < 34; i++) { c.fillStyle = PAPER; c.fill(oval(-36 + r() * 72, -43 + r() * 24, 0.18 + r() * 0.26)); } }));
    at(g, 20, -33, () => { flat(g, oval(0, 0, 7), '#f6e6b4', { fade: [0, 8, '#e8b860'] }); key(g, oval(0, 0, 7), 0.4); });
    for (const [i, y] of [[0, -35], [1, -27]]) put(g, cloud(k, '#c8c0b0', 'n'), -52 + wrap(i * 50 - s.dist * 0.08 - s.time, 104), y);
    roll(g, land(k, 'nightpeaks', 64, 24, [10, 1, 13, 5], '#2a4668', [2, 24, '#5a7a94']), 64, -27, s.dist * 0.14);
    // The road, lower down: the same corner again, with somebody else on it.
    roll(g, land(k, 'pass', 72, 18, [6, 1, 8, 3], '#24405a', [2, 18, '#16283e'], (c) => { ink(c, P('M-2 13C14 5 24 14 38 8S60 14 74 13'), 2.4, SUMI); ink(c, P('M-2 13C14 5 24 14 38 8S60 14 74 13'), 1.4, '#c8b48a'); }), 72, -18, s.dist * 0.3);
    for (let i = 0; i < 2; i++) { const x = -40 + wrap(i * 47 + s.time * 9 - s.dist * 0.3, 84); const y = -11 + Math.sin((x + s.dist * 0.3) * 0.14) * 1.4; g.fillStyle = Styles.tools.glow(g, x, y, 4, 'rgba(255, 226, 150, 0.8)', 'rgba(255, 210, 110, 0)'); g.fill(oval(x, y, 4)); g.fillStyle = '#ffe9a8'; g.fill(oval(x, y, 0.6)); }
    scenery(g, s.dist * 0.64, 100, 4, (x, i) => put(g, pine(k, i % 2), x, -3, [15, 34], 0, 0.92));
    const rail = strip(k, 'rail', 16, 8, (c) => { key(c, 'M4 1V8M12 1V8', 1.1); block(c, 'M-4 2H20V4.6H-4Z', PAPER, { w: 0.5, edge: 0, fade: [2, 6, '#b8a880'] }); c.fillStyle = RED; for (const x of [0, 8]) c.fill(P(`M${x} 2.2H${x + 4}V4.4H${x}Z`)); });
    roll(g, rail, 16, -9.6, s.dist * 0.88);
    roll(g, strip(k, 'tarmac', 28, 5, (c) => { flat(c, 'M-4 0.6H32V9H-4Z', '#3a3a4a'); key(c, 'M-4 0.6H32', 0.6); c.fillStyle = PAPER; c.fillRect(4, 2.4, 8, 0.7); c.fillRect(18, 2.4, 8, 0.7); }), 28, -4, s.dist);
  }, { trim: '#22304e' });

  scene('catfish', (g, s, k) => {
    // The town is fine. The town is fine. The town
    const quake = Math.max(0, Math.sin(s.time * 0.9)) ** 6;
    const j = Math.sin(s.time * 34) * quake * 0.5;
    putBack(g, back(k, 'calm', '#efdcb4', ['#6f9aa8', -18], ['#c89a6a', -24]));
    put(g, cloud(k), -50 + wrap(70 - s.dist * 0.1 - s.time, 100), -38);
    roll(g, land(k, 'calmhills', 60, 16, [7, 2, 8, 3], '#9ab09a', [2, 16, PAPER]), 60, -30, s.dist * 0.16);
    scenery(g, s.dist * 0.4, 108, 5, (x, i) => { const hop = quake * Math.abs(Math.sin(s.time * 13 + i * 1.7)) * 4; put(g, house(k, i), x, -14 - hop, [13, 22], j * 0.1 * (i % 2 ? 1 : -1), 0.9); });
    roll(g, land(k, 'crust', 44, 8, [1.4, 2.2, 1, 2], GREEN, [2, 6, MOSS]), 44, -16, s.dist * 0.4);
    // Underneath: earth, stones, and family.
    roll(g, strip(k, 'earth', 40, 16, (c) => { flat(c, 'M-4 0H44V24H-4Z', '#7a5238', { fade: [0, 16, '#3a241a'] }); key(c, 'M-4 0H44', 0.5); const r = rng(8); for (let i = 0; i < 16; i++) { const [x, y] = [r() * 38 + 1, 2 + r() * 11]; block(c, oval(x, y, 0.8 + r() * 1.2, 0.6 + r() * 0.7), i % 3 ? '#a8845a' : '#8a9098', { w: 0.35, edge: 0 }); } }), 40, -13, s.dist * 0.7);
    const tail = thing(k, 'cousin', 40, 12, (c) => { block(c, 'M0 1C4 4 6 5 12 4C22 0 32 1 38 6C32 11 20 12 12 8.6C6 8 4 9 0 11C2 7 2 5 0 1Z', '#4a4a62', { w: 0.6, edge: 0.2, fade: [1, 11, '#9a8a80'] }); c.fillStyle = GOLD; c.fill(oval(33, 5, 1)); c.fillStyle = SUMI; c.fill(oval(33.2, 5.1, 0.5)); key(c, 'M37 6.4Q40 4 42 5M36.6 7.4Q40 8.6 41.6 11', 0.5); });
    scenery(g, s.dist * 0.7 - s.time * 2.4, 120, 2, (x, i) => put(g, tail, x, -8 + Math.sin(s.time + i * 2), [20, 6], Math.sin(s.time * 2.4 + i) * 0.06));
    roll(g, strip(k, 'bedrock', 30, 5, (c) => { flat(c, 'M-4 1.4L3 0.6L9 1.8L15 0.4L22 1.6L27 0.8L34 1.4V10H-4Z', '#2f2a36'); key(c, 'M-4 1.4L3 0.6L9 1.8L15 0.4L22 1.6L27 0.8L34 1.4', 0.6); }), 30, -4, s.dist);
  }, { trim: BROWN });
  void PALE; void baked; void lamp; void curl;
  Object.assign(Styles.print, { mist, pine, house, walker, boat, sea, land, reedman });
})();
