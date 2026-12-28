// Scenery for the manuscript cars: mostly margin.
(() => {
  const { P, oval, ink, inside, hash, wrap, TAU, at } = Styles.tools;
  const { STYLES, lay } = Styles;
  const { cut, leaf, ill, line, hatch, gold, vine, letters, script, rabbit, eye, INK, VERM, BLUE, GREEN, GOLD, PARCH, FLESH, WHITE, GREY, SKY, BROWN, FONT } = Styles.scribe;
  const { thing, put, flat, back, roll, passing } = Workshop.scenery(cut);
  const { scene } = Workshop;

  STYLES.scribe.set = (g, s, k, name, { id, draw, trim = VERM }) => {
    g.save(); g.shadowColor = 'rgba(40, 20, 10, 0.6)'; g.shadowBlur = 10; g.shadowOffsetY = 3; g.fillStyle = PARCH; g.fillRect(-39, -47, 78, 47.4); g.restore();
    inside(g, P('M-35 -43.4H35V0H-35Z'), () => draw(g, s, k));
    at(g, -42, -50, () => lay(g, flat(k, `frame.${id}`, 84, 52, (c) => {
      c.translate(42, 50);
      const rim = new Path2D(); rim.rect(-39, -47, 78, 47.4); rim.rect(-35, -43.4, 70, 43.4);
      c.fillStyle = PARCH; c.fill(rim, 'evenodd');
      for (const [r, w, col] of [[0.7, 0.5, INK], [3.4, 0.4, INK]]) { const p = new Path2D(); p.rect(-39 + r, -47 + r * 0.92, 78 - r * 2, 47.4 - r * 1.5); ink(c, p, w, col); }
      for (let x = -36; x < 37; x += 4) { vine(c, x + 1, -44.6, 0.22, x % 8 ? 1 : -1, 3); }
      for (let y = -41; y < -1; y += 4) for (const d of [-1, 1]) vine(c, d * 37.4 + 0.6, y + 2, 0.24, d, 3);
      for (const [x, y] of [[-37, -45.2], [37, -45.2], [-37, -1.2], [37, -1.2]]) { ill(c, `M${x - 2} ${y - 1.8}H${x + 2}V${y + 1.8}H${x - 2}Z`, trim, 0.35); gold(c, oval(x, y, 1.15), 0.25, [x - 1, y - 1, 2]); }
    })));
    at(g, -27, -52, () => lay(g, cut(`label.${name}`, 54, 11, k, (c) => {
      c.font = `700 5px ${FONT}`; const w = Math.min(42, c.measureText(name).width + 8); const [a, b] = [27 - w / 2, 27 + w / 2];
      ill(c, `M${a - 4} 3.4H${a + 1}V10.4H${a - 4}L${a - 2.4} 7ZM${b + 4} 3.4H${b - 1}V10.4H${b + 4}L${b + 2.4} 7Z`, trim, 0.4); ill(c, `M${a} 1.6Q27 0.4 ${b} 1.6V8.8Q27 7.6 ${b} 8.8H${a}Z`.replace(`V8.8Q27 7.6 ${b} 8.8H${a}Z`, `V8.8Q27 7.6 ${a} 8.8Z`), WHITE, 0.45); letters(c, name, 27, 5, 5, trim === VERM ? VERM : trim, 38);
    }, 0.4)));
  };
  // A sky, the way they did them: one flat blue, and gold stars in rows.
  const heaven = (g, k, id, color = BLUE, more) => back(g, k, id, [color, color], (c) => { c.fillStyle = '#ffe98a'; for (let y = -42; y < -8; y += 5) for (let x = -36 + ((y / 5) % 2 ? 0 : 3); x < 37; x += 6) c.fill(oval(x, y, 0.32)); if (more) more(c); });
  const tile = (k, id, w, h, draw) => flat(k, `strip.${id}`, w, h, (c) => { draw(c); });
  const hill = (k, id, color, w = 40) => tile(k, `hill${id}`, w, 18, (c) => { ill(c, `M-2 20V8Q${w * 0.25} -4 ${w * 0.5} 8T${w + 2} 8V20Z`, color, 0.45); hatch(c, `M-2 20V13Q${w * 0.25} 2 ${w * 0.5} 13T${w + 2} 13V20Z`, INK, 0.9, 0.3); });
  const grass = (k) => tile(k, 'grass', 24, 7, (c) => { ill(c, 'M-2 3Q4 1.6 12 3T26 3V9H-2Z', GREEN, 0.45); for (let i = 0; i < 9; i++) line(c, `M${1 + i * 2.7} ${4.6 + (i % 2)}l0.6 -1.3l0.6 1.3`, 0.26); });
  const flower = (k, i) => thing(k, `flower${i}`, 6, 12, (c) => { line(c, 'M3 12C2.4 9 3.4 7 3 4', 0.6, GREEN); ill(c, 'M3 9C1 9 0 7.6 0.4 6.6C2 6.8 3 8 3 9Z', GREEN, 0.25); for (let q = 0; q < 5; q++) { const a = (q / 5) * TAU - 1.57; ill(c, oval(3 + Math.cos(a) * 1.5, 3 + Math.sin(a) * 1.5, 1.05), [VERM, BLUE, WHITE][i % 3], 0.25); } ill(c, oval(3, 3, 0.8), GOLD, 0.22); });
  const tree = (k, i) => thing(k, `tree${i}`, 14, 22, (c) => { ill(c, 'M6 22L6.4 11H8L8.4 22Z', BROWN, 0.4); for (const [x, y, r] of i ? [[7.2, 5.4, 5.4]] : [[4, 9, 3.4], [10.4, 9, 3.4], [7.2, 4, 3.8]]) { ill(c, oval(x, y, r), GREEN, 0.42); for (let q = 0; q < 4; q++) ill(c, oval(x + (hash(q, i) - 0.5) * r * 1.2, y + (hash(i + 4, q) - 0.5) * r * 1.2, 0.55), i ? VERM : GOLD, 0.2); } });

  scene('dropcap', (g, s, k) => {
    // The page the letter fell off.
    back(g, k, 'page', ['#f3e6c2', '#e6d2a0'], (c) => { for (const x of [-16, 1, 18]) script(c, x - 15, -36, 12, 13, 2.2); for (const [x, y] of [[-31, -36], [-14, -22], [3, -29]]) { ill(c, `M${x} ${y - 2}h4v4.4h-4Z`, [VERM, BLUE, GREEN][Math.abs(x) % 3], 0.3); letters(c, 'AQE'[Math.abs(x) % 3], x + 2, y + 0.4, 4, '#ffe98a'); } });
    const mouse = thing(k, 'quillmouse', 20, 16, (c) => { ill(c, 'M3 14C2 9 6 7 9 9C10 6 14 6.4 14 9.4C14.6 11 13 14 11 14Z', GREY, 0.4); ill(c, oval(9.6, 6.6, 1.6), GREY, 0.35); eye(c, 12, 9, 0.6); line(c, 'M3 13C-1 14 0 9 2 10', 0.45); line(c, 'M14 11L19 0', 0.5); ill(c, 'M15 9L19.6 -2C21 2 19 6 15 9Z', WHITE, 0.3); });
    passing(g, s.dist * 0.5, 104, 2, (x, i) => (i ? put(g, mouse, x, -3.6, [10, 14]) : at(g, x, -3, () => vine(g, 6, 0, 1.5, 1, 3))));
    roll(g, tile(k, 'rule', 24, 6, (c) => { c.fillStyle = '#dcc48e'; c.fillRect(-1, 2, 26, 6); line(c, 'M-1 2H25', 0.6); line(c, 'M-1 3.4H25', 0.3, VERM); script(c, 0, 5.6, 22, 1); }), 24, -5, s.dist);
  }, { trim: BLUE });

  scene('haycart', (g, s, k) => {
    back(g, k, 'harvest', ['#cfe0e6', '#f3e6c2', '#f0d890'], (c) => { gold(c, (() => { const p = new Path2D(); for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU; const r = i % 2 ? 6.4 : 9.4; p.lineTo(-20 + Math.cos(a) * r, -33 + Math.sin(a) * r); } p.closePath(); return p; })(), 0.35, [-28, -40, 16]); ill(c, oval(-20, -33, 5), '#ffe98a', 0.35); eye(c, -21.8, -34, 0.8); eye(c, -18.2, -34, 0.8); line(c, 'M-22 -31Q-20 -29.6 -18 -31', 0.4); });
    roll(g, hill(k, 'wheat', '#e2b84a'), 40, -17, s.dist * 0.25);
    const stook = thing(k, 'stook', 10, 13, (c) => { ill(c, 'M1 13L3 5L0 0L4 2L5 -1L6 2L10 0L7 5L9 13Z', '#e2b84a', 0.4); line(c, 'M2.6 6H7.4', 0.9, BROWN); for (const x of [3, 5, 7]) line(c, `M${x} 12L${x * 0.6 + 2} 7`, 0.25); });
    passing(g, s.dist * 0.5, 84, 4, (x, i) => put(g, stook, x, -3.4, [5, 13], 0, 0.9 + (i % 2) * 0.25)); roll(g, grass(k), 24, -6, s.dist);
  }, { trim: '#b8781a' });

  scene('oddlion', (g, s, k) => {
    heaven(g, k, 'savanna', '#8fb4cc'); roll(g, hill(k, 'sand', '#d9b483', 52), 52, -16, s.dist * 0.2);
    // Other animals, from the same description.
    const beast = (i) => thing(k, `beast${i}`, 24, 26, (c) => {
      if (i === 0) { ill(c, 'M3 16C4 12 14 12 16 14L18 3L21 3.4L20 17C18 19 6 19 3 16Z', '#e2b84a', 0.45); for (const x of [5, 8, 14, 17]) ill(c, `M${x} 17L${x + 0.4} 25H${x + 2}L${x + 2} 17Z`, '#e2b84a', 0.35); ill(c, 'M17 4C16 0 23 -1 24 2C24 4 20 5 17 4Z', FLESH, 0.4); eye(c, 21, 1.6, 0.7); for (let q = 0; q < 8; q++) ill(c, oval(5 + q * 1.6, 14.6 + (q % 2) * 2, 0.7), BROWN, 0); }
      else if (i === 1) { ill(c, 'M2 14C2 6 16 5 19 11C20 17 18 20 12 20H6C3 20 2 18 2 14Z', GREY, 0.5); for (const x of [4, 13]) ill(c, `M${x} 18V25H${x + 4}V18Z`, GREY, 0.4); line(c, 'M19 12C24 13 22 20 25 19', 2.4); line(c, 'M19 12C24 13 22 20 25 19', 1.6, GREY); ill(c, 'M13 7C11 9 11 14 14 15C16 13 16 9 13 7Z', '#a4abb4', 0.4); eye(c, 17.6, 10.6, 0.8); }
      else { ill(c, 'M2 14H18L20 10L23 12L21 18H4C2 18 1 16 2 14Z', GREEN, 0.45); ill(c, 'M17 9C18 4 24 5 24 9C24 12 18 12 17 9Z', FLESH, 0.4); eye(c, 21.6, 8.2, 0.7); for (const x of [5, 9, 13, 17]) line(c, `M${x} 18L${x - 1} 24`, 0.9, GREEN); for (let q = 0; q < 6; q++) ill(c, `M${4 + q * 2.4} 14l1 -2.4l1 2.4Z`, VERM, 0.24); }
    });
    passing(g, s.dist * 0.45, 126, 3, (x, i) => put(g, beast(i), x, -3.6, [12, 25])); roll(g, grass(k), 24, -6, s.dist);
  });

  scene('catapult', (g, s, k) => {
    back(g, k, 'dusk', ['#e6b48a', '#f3e0b6'], (c) => { for (const [x, y] of [[-18, -36], [12, -39], [24, -31]]) line(c, `M${x} ${y}q1.6 -1.6 3 0q1.6 -1.6 3 0`, 0.5); });
    const keep = thing(k, 'keep', 56, 36, (c) => { ill(c, 'M4 36V12H52V36Z', GREY, 0.5); for (const x of [0, 22, 46]) { ill(c, `M${x} 36V4H${x + 11}V36Z`, '#c8cdd2', 0.5); ill(c, `M${x - 1} 4.4V0H${x + 2}V2H${x + 4}V0H${x + 7}V2H${x + 9}V0H${x + 12}V4.4Z`, GREY, 0.4); ill(c, `M${x + 4.4} 13V9.6C${x + 4.4} 8 ${x + 6.6} 8 ${x + 6.6} 9.6V13Z`, INK, 0); } for (let i = 0; i < 26; i++) line(c, `M${5 + hash(i, 1) * 44} ${14 + hash(i, 2) * 20}h2.6`, 0.26); ill(c, 'M23 36V26C23 21.6 32 21.6 32 26V36Z', BROWN, 0.45); for (const [x, y] of [[8, 7], [38, 10], [49, 7]]) { ill(c, oval(x, y, 1.7), FLESH, 0.3); eye(c, x - 0.6, y - 0.2, 0.5, -1); eye(c, x + 0.7, y - 0.2, 0.5, -1); } });
    put(g, keep, 10 - wrap(s.dist * 0.05, 8) + 4, -5, [28, 36]);
    // They're all in the air at once. It's a system.
    for (let i = 0; i < 3; i++) { const q = wrap(s.time * 0.22 + i / 3, 1); at(g, -30 + q * 62, -14 - Math.sin(q * Math.PI) * 24, () => { g.rotate(q * 7 + i); g.translate(-6, -5); lay(g, thing(k, 'aircow', 12, 10, (c) => { ill(c, 'M1 3C2 0.6 9 0.6 10 3C10.6 5.6 9 7 6 7C3 7 0.6 6 1 3Z', WHITE, 0.4); ill(c, oval(3.6, 3.6, 1.1), INK, 0); ill(c, oval(10.6, 2.6, 1.7), WHITE, 0.35); eye(c, 11, 2.2, 0.6); for (const [x, d] of [[2.6, -1], [4.4, 0.4], [7, -0.6], [8.6, 1]]) line(c, `M${x} 6.6l${d} 2.6`, 0.6); })); }); }
    roll(g, grass(k), 24, -6, s.dist);
  }, { trim: BROWN });

  scene('knotdragon', (g, s, k) => {
    heaven(g, k, 'night', '#27305e', (c) => { gold(c, 'M20 -40C14 -38 14 -28 21 -27C11 -25 9 -38 20 -40Z', 0.35, [10, -40, 12]); });
    roll(g, tile(k, 'crag', 44, 26, (c) => { ill(c, 'M-2 28V16L5 3L9 12L15 -1L22 14L28 6L35 16L40 8L46 16V28Z', '#7a86a8', 0.5); for (const x of [5, 15, 28, 40]) line(c, `M${x} ${x === 15 ? 2 : 9}l-2 7M${x + 0.6} ${x === 15 ? 3 : 10}l2 8`, 0.3); }), 44, -25, s.dist * 0.2);
    const hoard = thing(k, 'hoard', 24, 12, (c) => { ill(c, 'M0 12C3 5 9 2 13 2C18 2 22 7 24 12Z', GOLD, 0.45); for (let i = 0; i < 22; i++) ill(c, oval(3 + hash(i, 1) * 18, 6 + hash(i, 2) * 5.4, 0.9), i % 5 ? '#ffe98a' : [VERM, BLUE][i % 2], 0.22); ill(c, 'M10 3L9 -1.6L11.4 0.4L13 -2.4L14.6 0.4L17 -1.6L16 3Z', GOLD, 0.35); });
    const knight = thing(k, 'latecomer', 12, 17, (c) => { ill(c, 'M3 16V9C3 6 9 6 9 9V16Z', GREY, 0.4); ill(c, 'M2.6 6C2.4 1 9.6 1 9.4 6V7.4H2.6Z', GREY, 0.4); line(c, 'M4 4.6H9', 0.7); line(c, 'M11 16V1', 0.8); line(c, 'M11 16V1', 0.4, BROWN); ill(c, 'M10 2.4L11 -1L12 2.4Z', WHITE, 0.25); ill(c, 'M5 1.6C3 -2 0 -1 -0.6 0.6C2 0.4 3 1.6 5 2.4Z', VERM, 0.3); });
    passing(g, s.dist * 0.5, 120, 3, (x, i) => put(g, i === 1 ? knight : hoard, x, -3, i === 1 ? [6, 16] : [12, 12])); roll(g, grass(k), 24, -6, s.dist);
  }, { trim: GREEN });

  scene('islandwhale', (g, s, k) => {
    back(g, k, 'chart', ['#f3e6c2', '#ead6a4'], (c) => { at(c, -22, -31, () => { for (let i = 0; i < 16; i++) line(c, `M0 0L${Math.cos((i / 16) * TAU) * 60} ${Math.sin((i / 16) * TAU) * 60}`, 0.14, BROWN); for (let i = 0; i < 8; i++) { c.save(); c.rotate((i / 8) * TAU); ill(c, 'M0 -7L1.4 -1.4L0 0L-1.4 -1.4Z', i % 2 ? BLUE : VERM, 0.25); c.restore(); } ill(c, oval(0, 0, 1.2), GOLD, 0.25); }); letters(c, 'here be frogs', 17, -37, 4, BROWN, 30); });
    const ship = thing(k, 'cog', 24, 24, (c) => { ill(c, 'M1 15C3 22 20 22 23 14L19 15.6H4Z', BROWN, 0.45); line(c, 'M12 16V0', 0.9); line(c, 'M12 16V0', 0.45, BROWN); ill(c, 'M4 2H20C22 6 21 9 19 12H5C6.6 9 6 5 4 2Z', WHITE, 0.4); ill(c, 'M11 3H13V11H11ZM7 6H17V8H7Z', VERM, 0.2); ill(c, 'M12 0L6 -1.6L12 -3Z', VERM, 0.25); });
    const serpent = thing(k, 'serpent', 34, 14, (c) => { for (const x of [0, 10, 20]) { line(c, `M${x} 14C${x + 1} 3 ${x + 7} 3 ${x + 8} 14`, 3.4); line(c, `M${x} 14C${x + 1} 3 ${x + 7} 3 ${x + 8} 14`, 2.5, GREEN); } ill(c, 'M28 14C28 6 29 1 33 1C38 1 38 5 34 5.4C32 7 32 10 32 14Z', GREEN, 0.45); eye(c, 33.4, 2.8, 0.7); ill(c, 'M37 4L41 5L37 5.4Z', VERM, 0.25); });
    const sea = (n, color) => tile(k, `sea${n}`, 24, 12, (c) => { ill(c, `M-6 ${3}Q-3 0 0 3T6 3T12 3T18 3T24 3T30 3V14H-6Z`, color, 0.45); for (let i = 0; i < 4; i++) line(c, `M${i * 6 + n * 2} ${7 + n}q1.5 -1.4 3 0`, 0.3, '#f7edd2'); });
    roll(g, sea(0, SKY), 24, -15, s.dist * 0.2 + s.time * 1.4); passing(g, s.dist * 0.3, 108, 2, (x, i) => put(g, i ? ship : serpent, x, -7 + Math.sin(s.time * 1.6 + i) * 0.8, i ? [12, 21] : [17, 13], Math.sin(s.time * 1.3 + i) * 0.05)); roll(g, sea(1, '#5a82b8'), 24, -10, s.dist * 0.5 - s.time); roll(g, sea(2, BLUE), 24, -6, s.dist);
  }, { trim: BLUE });

  scene('joustsnail', (g, s, k) => {
    heaven(g, k, 'lists', BLUE);
    // The crowd paid for this.
    roll(g, tile(k, 'stand', 36, 27, (c) => { ill(c, 'M-2 28V10H38V28Z', WHITE, 0.4); for (let x = -2; x < 38; x += 6) ill(c, `M${x} 28V17H${x + 3}V28Z`, VERM, 0); line(c, 'M-2 17H38', 0.5); ill(c, 'M-2 4H38L36 9.6L32 6.6L28 9.6L24 6.6L20 9.6L16 6.6L12 9.6L8 6.6L4 9.6L0 6.6Z', VERM, 0.45); gold(c, 'M-2 2H38V4.6H-2Z', 0.3, [0, 0, 20]); for (const x of [0, 18]) line(c, `M${x} 5V17`, 1, GOLD); for (let i = 0; i < 6; i++) { const x = 3 + i * 5.6; ill(c, oval(x, 13.4, 1.9, 2.2), [FLESH, GREEN, WHITE][i % 3], 0.35); eye(c, x - 0.6, 13, 0.5); eye(c, x + 0.8, 13, 0.5); line(c, `M${x - 0.6} 14.6h1.4`, 0.28); ill(c, `M${x - 2} 17.4C${x - 2} 15 ${x + 2} 15 ${x + 2} 17.4Z`, [BLUE, VERM, GOLD][(i * 2) % 3], 0.3); } }), 36, -30, s.dist * 0.3);
    const pole = (i) => thing(k, `standard${i}`, 14, 36, (c) => { line(c, 'M3 36V0', 1.1); line(c, 'M3 36V0', 0.6, GOLD); ill(c, 'M3 2H14L11.4 6L14 10H3Z', [VERM, GREEN][i], 0.4); if (i) ill(c, 'M6 6C5 4 9 3 9.4 5.4C9 8 6 8 6 6Z', GOLD, 0.25); else rabbit(c, 7, 8.4, {}); });
    passing(g, s.dist * 0.6, 92, 3, (x, i) => put(g, pole(i % 2), x, -3, [3, 36], Math.sin(s.time * 2 + i) * 0.02));
    roll(g, tile(k, 'barrier', 18, 11, (c) => { ill(c, 'M-1 2H19V5H-1Z', WHITE, 0.4); for (let x = 0; x < 18; x += 6) ill(c, `M${x} 2H${x + 3}L${x + 2} 5H${x - 1}Z`, VERM, 0); ill(c, 'M7 0H10V12H7Z', BROWN, 0.4); }), 18, -11, s.dist * 0.85); roll(g, grass(k), 24, -4, s.dist);
  });

  scene('rabbitsiege', (g, s, k) => {
    back(g, k, 'uprising', ['#a83a2a', '#e0925a', '#f3dca0'], (c) => { for (let i = 0; i < 7; i++) line(c, `M${-34 + i * 11} -44Q${-30 + i * 11} -30 ${-36 + i * 11} -16`, 1.6, 'rgba(60, 20, 20, 0.35)'); });
    const town = thing(k, 'village', 60, 26, (c) => { for (const [x, h, col] of [[2, 12, PARCH], [18, 15, FLESH], [34, 11, PARCH], [47, 14, FLESH]]) { ill(c, `M${x} 26V${26 - h}H${x + 11}V26Z`, col, 0.42); ill(c, `M${x - 1.6} ${26.4 - h}L${x + 5.5} ${17 - h}L${x + 12.6} ${26.4 - h}Z`, VERM, 0.42); ill(c, `M${x + 4} ${31 - h}h3v3.4h-3Z`, INK, 0.25); line(c, `M${x + 2} 26V${28 - h}M${x + 9} 26V${28 - h}`, 0.4, BROWN); } });
    roll(g, tile(k, 'villagerow', 60, 27, (c) => at(c, 0, 1, () => lay(c, town))), 60, -30, s.dist * 0.2);
    // The rest of the army. That dog has been arrested.
    const troop = (i, f) => thing(k, `troop${i}${f}`, 16, 20, (c) => { if (i === 2) { ill(c, 'M3 16C2 11 9 10 12 12C15 9 17 12 15 14C14 17 6 18 3 16Z', '#b9812f', 0.42); eye(c, 13.4, 12, 0.6, 1, 'scared'); line(c, 'M2 16L1 19M12 16L13 19M5 17V19.6', 0.8); line(c, 'M16 13L20 10', 0.4); } else rabbit(c, 8, 17, { flip: -1, coat: [VERM, BLUE, 0, GREEN][i], hop: f, arm: (q) => { line(q, 'M-1 -3L-4 -4.4', 0.8); line(q, 'M-1 -3L-4 -4.4', 0.45, WHITE); line(q, 'M-4 3V-12', 0.75); line(q, 'M-4 3V-12', 0.4, BROWN); ill(q, i ? 'M-4 -14L-3 -11.6L-4 -10.8L-5 -11.6Z' : 'M-5.4 -14V-11.4H-2.6V-14M-4 -14.6V-11.4', i ? GREY : null, 0.3); } }); });
    passing(g, s.dist * 0.5, 104, 8, (x, i) => { const f = Math.floor(s.time * 5 + i) % 2; put(g, troop(i % 4, f), x, -4 - (i % 2) * 2, [8, 18.6]); }); roll(g, grass(k), 24, -6, s.dist);
  });
  void leaf; void flower; void tree;
})();
