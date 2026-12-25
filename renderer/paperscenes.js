// Scenery for the origami cars: a box of cut and folded paper, one per car.
// Same rules as the scenes in moreskins.js: 0,0 is the road under the middle of the car, y goes up to -44.
(() => {
  const { P, oval, ink, inside, hash, wrap, scenery, TAU, at } = Styles.tools;
  const { STYLES, BODIES, baked, lay } = Styles;
  const { css, shade } = Styles.glass;
  const { facet, fold, print, eye, mini, tower, RED, LINING, DARK } = Styles.paper;

  // ---------- pieces ----------
  const thing = (k, id, w, h, draw) => baked(`paper.thing.${id}`, w, h, k, draw);
  // A sheet standing behind the others: a flat colour, a print, and a shadow on whatever is further back.
  function sheet(c, p, color, { pat = null, deep = 1.1, box = [0, 0, 80, 50] } = {}) {
    const k = c.getTransform().a;
    c.save();
    c.shadowColor = 'rgba(40, 10, 30, 0.45)';
    c.shadowBlur = deep * k;
    c.shadowOffsetY = -deep * 0.3 * k;
    c.fillStyle = color;
    c.fill(p);
    c.restore();
    inside(c, p, () => {
      const g = c.createLinearGradient(0, box[1], 0, box[1] + box[3]);
      g.addColorStop(0, 'rgba(255, 255, 255, 0.2)');
      g.addColorStop(1, 'rgba(40, 10, 40, 0.16)');
      c.fillStyle = g;
      c.fillRect(...box);
      for (const name of [pat, 'fibre']) if (name) { c.globalAlpha = name === 'fibre' ? 1 : 0.55; c.fillStyle = print(c, name, k); c.fillRect(...box); }
      c.globalAlpha = 1;
    });
    ink(c, p, 0.25, 'rgba(255, 255, 255, 0.6)');
  }
  const back = (k, id, colors, more) => baked(`paper.back.${id}`, 74, 44, k, (c) => {
    c.translate(37, 44);
    const g = c.createLinearGradient(0, -44, 0, 0);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    c.fillStyle = g;
    c.fillRect(-37, -44, 74, 44);
    if (more) more(c);
    c.fillStyle = print(c, 'fibre', k);
    c.fillRect(-37, -44, 74, 44);
  });
  const putBack = (g, img) => at(g, -37, -44, () => lay(g, img));
  // A strip of land that repeats. top(x) has to match at both ends.
  const strip = (id, k, w, h, top, color, o = {}) => baked(`paper.strip.${id}`, w, h, k, (c) => {
    c.beginPath();
    c.rect(0, -9, w, h + 9);
    c.clip();
    const p = P(`M-6 ${h + 2}L-6 ${top(-6)}`);
    for (let x = -5; x <= w + 6; x += o.step || 1) p.lineTo(x, top(x));
    p.lineTo(w + 6, h + 2);
    p.closePath();
    sheet(c, p, color, { ...o, box: [-6, -4, w + 12, h + 8] });
  });
  const roll = (g, img, w, y, offset) => {
    for (let x = -37 - wrap(offset, w); x < 38; x += w) at(g, x, y, () => lay(g, img));
  };
  const zig = (w, a, b) => (x) => { const q = wrap(x, w) / w; return q < 0.5 ? a + (b - a) * (1 - q * 2) : a + (b - a) * (q * 2 - 1); };
  // Mountains, folded down the middle, with snow if there's room.
  const mountain = (k, id, w, h, color, snow) => thing(k, `mountain.${id}`, w, h, (c) => {
    fold(c, [[[[0, h], [w * 0.46, 0], [w * 0.54, h]], color, 1.08, { lift: 0.8 }], [[[w * 0.46, 0], [w, h], [w * 0.54, h]], color, 0.76],
      ...(snow ? [[[[w * 0.3, h * 0.35], [w * 0.46, 0], [w * 0.485, h * 0.42]], '#ffffff', 1], [[[w * 0.46, 0], [w * 0.65, h * 0.35], [w * 0.485, h * 0.42]], '#ffffff', 0.86]] : [])], undefined, 0.5);
  });
  const cloud = (k, id, w, h, d, color = '#ffffff') => thing(k, `cloud.${id}`, w, h, (c) => sheet(c, P(d), color, { box: [0, 0, w, h] }));
  const puffy = (k, color = '#ffffff', id = 'puffy') => cloud(k, id, 20, 10, 'M3 9.4Q-0.6 9 0.6 5.6Q2 3 5 4Q6 0.4 10 0.8Q13.4 1 14 4Q18.8 3 19.4 6.4Q19.6 9.4 16.4 9.4Z', color);
  const string = (g, x, y) => ink(g, P(`M${x} -46V${y}`), 0.22, 'rgba(60, 40, 60, 0.55)');

  // ---------- the box ----------
  const TRIM = { papercrane: ['#b8232f', 'waves'], paperfox: ['#c4622a', 'leaves'], paperdragon: ['#2a2f6a', 'waves'], popup: ['#8a3a8a', 'blossom'], paperboat: ['#2f7f9a', 'waves'], paperplane: ['#3f8fd0', 'checks'], fortuneteller: ['#e0508a', 'dots'], paperfrog: ['#2f8a5a', 'leaves'] };
  STYLES.paper.set = (g, s, k, name, { id, draw }) => {
    g.save();
    g.shadowColor = 'rgba(30, 10, 20, 0.5)';
    g.shadowBlur = 10;
    g.fillStyle = '#ffffff';
    g.fillRect(-38, -46.4, 76, 46.8);
    g.restore();
    inside(g, P('M-35.4 -43.8H35.4V0H-35.4Z'), () => draw(g, s, k));
    const frame = baked(`paper.frame.${id}`, 78, 48, k, (c) => {
      c.translate(39, 47);
      const [color, pat] = TRIM[id];
      // The box is deeper than it looks.
      for (const [d, a] of [['M-35 -43.4H35V-40H-35Z', [0, -43.4, 0, -40]], ['M-35 -43.4V0H-32.6V-43.4Z', [-35, 0, -32.6, 0]], ['M35 -43.4V0H32.6V-43.4Z', [35, 0, 32.6, 0]]]) {
        const q = c.createLinearGradient(...a);
        q.addColorStop(0, 'rgba(40, 10, 30, 0.4)');
        q.addColorStop(1, 'rgba(40, 10, 30, 0)');
        c.fillStyle = q;
        c.fill(P(d));
      }
      fold(c, [
        [[[-38.4, 0.6], [38.4, 0.6], [35, -1.2], [-35, -1.2]], color, 1.1, { pat }],
        [[[-38.4, -46.6], [-38.4, 0.6], [-35, -1.2], [-35, -43.4]], color, 1.04, { pat, turn: 1.57, lift: 0.5 }],
        [[[38.4, -46.6], [38.4, 0.6], [35, -1.2], [35, -43.4]], color, 0.8, { pat, turn: 1.57, lift: 0.5 }],
        [[[-38.4, -46.6], [38.4, -46.6], [35, -43.4], [-35, -43.4]], color, 1.16, { pat, lift: 0.5 }],
      ], k, 0.6);
      for (const [x, y, dx, dy] of [[-38.6, -46.8, 1, 1], [38.6, -46.8, -1, 1], [-38.6, 0.8, 1, -1], [38.6, 0.8, -1, -1]]) {
        fold(c, [[[[x, y], [x + dx * 7.4, y], [x + dx * 3.7, y + dy * 3.7]], '#f0c04a', dy > 0 ? 1.12 : 0.96, { pat: 'waves', lift: 0.4 }], [[[x, y], [x, y + dy * 7.4], [x + dx * 3.7, y + dy * 3.7]], '#f0c04a', dx > 0 ? 0.98 : 0.78, { pat: 'waves', lift: 0.4 }]], k, 0.5);
      }
    });
    at(g, -39, -47, () => lay(g, frame));
    const label = baked(`paper.label.${name}`, 46, 8, k, (c) => {
      c.font = 'bold 3.2px "Segoe Print", "Comic Sans MS", cursive';
      const w = Math.min(36, c.measureText(name).width + 5);
      const [a, b] = [23 - w / 2, 23 + w / 2];
      fold(c, [
        [[[a - 4, 2.2], [a + 1, 2.2], [a + 1, 7], [a - 4, 7], [a - 2.2, 4.6]], LINING, 0.72], [[[b + 4, 2.2], [b - 1, 2.2], [b - 1, 7], [b + 4, 7], [b + 2.2, 4.6]], LINING, 0.72],
        [[[a, 0.8], [b, 0.8], [b, 6], [a, 6]], LINING, 1.02, { lift: 0.5 }],
      ], k, 0.5);
      c.fillStyle = DARK;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(name, 23, 3.6, 34);
    });
    at(g, -23, -48, () => lay(g, label));
  };
  const scene = (id, draw) => (BODIES[`body.${id}`].scene = { id, draw });

  // ---------- one box each ----------
  const COLORS = ['#ffffff', '#f2b91f', '#2f8fd8', '#ff8ab0'];
  scene('papercrane', (g, s, k) => {
    putBack(g, back(k, 'dawn', ['#f8d8b8', '#fbe8cc', '#fff6e4'], (c) => {
      // A sun pleated like a fan.
      for (let i = 0; i < 36; i++) { const [a, b] = [(i / 36) * TAU, ((i + 1) / 36) * TAU]; facet(c, [[12, -25], [12 + Math.cos(a) * 13, -25 + Math.sin(a) * 13], [12 + Math.cos(b) * 13, -25 + Math.sin(b) * 13]], RED, i % 2 ? 1.12 : 0.86, k); }
    }));
    scenery(g, s.dist * 0.12, 116, 3, (x, i) => at(g, x - 24, -29 + (i % 2) * 5, () => lay(g, mountain(k, `dawn${i}`, 48, 30, ['#6f8fc0', '#8a86b8', '#5a7fa8'][i], true))));
    for (const [i, y, z] of [[0, -39, 1], [1, -31, 0.8], [2, -36, 0.6]]) at(g, -46 + wrap(i * 38 - s.dist * 0.1 - s.time * 0.8, 92), y, () => { g.scale(z, z); lay(g, puffy(k)); });
    const pine = thing(k, 'pine', 14, 24, (c) => fold(c, [[[[6.2, 18], [7.8, 18], [7.8, 24], [6.2, 24]], '#8a5a3a', 0.9], ...[[12, 7, 18], [6, 5.6, 13], [0, 4.2, 8]].flatMap(([y, w, b]) => [[[[7 - w, b + 1], [7, y], [7, b + 1]], '#2f7f4a', 1.1, { lift: 0.4 }], [[[7, y], [7 + w, b + 1], [7, b + 1]], '#2f7f4a', 0.76]])], undefined, 0.5));
    scenery(g, s.dist * 0.5, 98, 5, (x, i) => at(g, x - 7, -25 + (i % 2) * 3, () => lay(g, pine)));
    for (let i = 0; i < 4; i++) {
      const x = -48 + wrap(i * 25 + s.time * (4 + i) - s.dist * 0.2, 96);
      at(g, x, -40 + i * 5 + Math.sin(s.time * 1.3 + i) * 2, () => { g.scale(0.42, 0.42); lay(g, mini(k, COLORS[i], ['waves', 'dots', 'checks', 'blossom'][i], Math.floor(s.time * 9 + i * 3) % 8)); });
    }
    roll(g, strip('sea1', k, 32, 9, (x) => 2 + Math.abs(Math.sin((x / 16) * Math.PI)) * -1.8 + 1, '#3f8fc0', { pat: 'waves', step: 0.5 }), 32, -8, s.dist * 0.75);
    roll(g, strip('sea2', k, 32, 6, (x) => 2 + Math.abs(Math.sin(((x + 5) / 16) * Math.PI)) * -1.8 + 1, '#2f6fa8', { pat: 'waves', step: 0.5 }), 32, -4.4, s.dist);
  });

  scene('paperfox', (g, s, k) => {
    putBack(g, back(k, 'autumn', ['#f0a85a', '#f8cc8a', '#fde8c4']));
    scenery(g, s.dist * 0.12, 108, 3, (x, i) => at(g, x - 24, -26 + i * 2, () => lay(g, mountain(k, `autumn${i}`, 48, 28, ['#c87858', '#a8607a', '#d89058'][i]))));
    const maple = (n) => thing(k, `maple.${n}`, 24, 34, (c) => {
      const color = ['#d8402a', '#f0902a', '#e8b83a'][n];
      const list = [[[[11, 16], [13, 16], [14, 34], [10, 34]], '#7a4a34', 0.95]];
      for (let i = 0; i < 9; i++) { const [a, b] = [(i / 9) * TAU, ((i + 1) / 9) * TAU]; const r = (j) => 9.6 + hash(j % 9, n) * 2.2; list.push([[[12, 11.4], [12 + Math.cos(a) * r(i), 11.4 + Math.sin(a) * r(i) * 0.95], [12 + Math.cos(b) * r(i + 1), 11.4 + Math.sin(b) * r(i + 1) * 0.95]], color, 0.8 + hash(i, n + 4) * 0.4, { lift: 0.3 }]); }
      fold(c, list, undefined, 0.5);
    });
    scenery(g, s.dist * 0.35, 104, 5, (x, i) => at(g, x - 12, -35 + (i % 2) * 3, () => lay(g, maple(i % 3))));
    // A path with a gate for every wish.
    const torii = thing(k, 'torii', 30, 36, (c) => fold(c, [
      [[[5, 7], [8, 7], [7.4, 36], [3.6, 36]], '#e0402a', 1.05, { lift: 0.5 }], [[[22, 7], [25, 7], [26.4, 36], [22.6, 36]], '#e0402a', 0.82, { lift: 0.5 }],
      [[[3, 11], [27, 11], [27, 13.6], [3, 13.6]], '#e0402a', 0.94, { lift: 0.5 }],
      [[[0, 2], [15, 4], [15, 7.6], [1.4, 6.4]], '#e0402a', 1.12, { lift: 0.5 }], [[[30, 2], [15, 4], [15, 7.6], [28.6, 6.4]], '#e0402a', 0.9],
      [[[-0.6, 0.4], [15, 2.4], [15, 4.4], [0, 2.4]], DARK, 1.35], [[[30.6, 0.4], [15, 2.4], [15, 4.4], [30, 2.4]], DARK, 1.1],
    ], undefined, 0.5));
    scenery(g, s.dist * 0.7, 102, 3, (x) => at(g, x - 15, -36, () => lay(g, torii)));
    roll(g, strip('leaves', k, 40, 6, (x) => 2 + Math.sin((x / 40) * TAU) * 1, '#b8562a', { pat: 'leaves' }), 40, -4.6, s.dist);
    for (let i = 0; i < 12; i++) {
      const q = (s.time * (0.1 + (i % 4) * 0.02) + i / 12) % 1;
      const x = -38 + wrap(i * 17 - s.dist * 0.5 + Math.sin(s.time + i) * 4, 76);
      at(g, x, -46 + q * 46, () => { g.rotate(s.time * 1.4 + i); g.scale(Math.cos(s.time * 2.6 + i), 1); lay(g, thing(k, `leaf.${i % 3}`, 0.1, 0.1, (c) => fold(c, [[[[-1.8, 0], [0, -1.8], [0, 1.8]], ['#d8402a', '#f0902a', '#e8b83a'][i % 3], 1.1], [[[0, -1.8], [1.8, 0], [0, 1.8]], ['#d8402a', '#f0902a', '#e8b83a'][i % 3], 0.8]], undefined, 0.4))); });
    }
  });

  // Clouds the way they're drawn on old screens: a curl and a long tail.
  const curl = (k, color, id) => thing(k, `curl.${id}`, 34, 14, (c) => {
    for (const [x, y, r, z] of [[24, 7, 5.6, 0], [10, 8, 5, 1], [17, 5.4, 5.2, 2]]) {
      sheet(c, oval(x, y, r), color, { box: [x - r, y - r, r * 2, r * 2] });
      for (const [q, w] of [[0.7, 0.7], [0.4, 0.6]]) { const p = new Path2D(); p.arc(x + z * 0.2, y, r * q, 0.4, 5.4); ink(c, p, w, 'rgba(240, 190, 80, 0.95)'); }
    }
    sheet(c, P('M0 13Q2 9.6 6 10.4H28Q32 9.6 34 13Z'), color, { box: [0, 9, 34, 5] });
  });
  scene('paperdragon', (g, s, k) => {
    putBack(g, back(k, 'storm', ['#141a44', '#2a3070', '#54488a'], (c) => {
      sheet(c, oval(-14, -30, 8), '#fff0c4', { box: [-22, -38, 16, 16], pat: 'blossom' });
      for (let i = 0; i < 26; i++) { c.fillStyle = 'rgba(255, 240, 190, 0.9)'; const [x, y] = [-36 + hash(i, 1) * 72, -43 + hash(i, 2) * 26]; c.fill(P(`M${x} ${y - 0.6}L${x + 0.2} ${y}L${x} ${y + 0.6}L${x - 0.2} ${y}Z`)); }
    }));
    const flash = Math.sin(s.time * 0.9) > 0.94 ? Math.abs(Math.sin(s.time * 40)) : 0;
    if (flash > 0.2) { g.globalAlpha = flash; fold(g, [[[[16, -44], [22, -44], [18, -34]], '#ffe58a', 1.1], [[[14, -33], [22, -35], [17, -24]], '#ffe58a', 0.94], [[[15, -26], [20, -27], [14, -12]], '#ffe58a', 1.05]], k, 0.6); g.globalAlpha = 1; }
    scenery(g, s.dist * 0.14, 112, 4, (x, i) => at(g, x - 20, -30 + (i % 2) * 6, () => lay(g, mountain(k, `storm${i % 2}`, 40, 32, ['#3a3f7a', '#4a4488'][i % 2]))));
    scenery(g, s.dist * 0.3 + s.time * 1.4, 108, 4, (x, i) => at(g, x - 17, -42 + (i % 3) * 6, () => lay(g, curl(k, ['#7a86c8', '#c86a8a', '#5a9ab0'][i % 3], i % 3))));
    for (let i = 0; i < 6; i++) { // sky lanterns
      const q = (s.time * 0.05 + i / 6) % 1;
      const x = -40 + wrap(i * 29 - s.dist * 0.35 + Math.sin(s.time * 0.6 + i) * 3, 80);
      const y = -2 - q * 44;
      const lit = g.createRadialGradient(x, y, 0, x, y, 6);
      lit.addColorStop(0, `rgba(255, 190, 90, ${0.6 + 0.15 * Math.sin(s.time * 5 + i)})`);
      lit.addColorStop(1, 'rgba(255, 170, 70, 0)');
      g.fillStyle = lit;
      g.fill(oval(x, y, 6));
      at(g, x - 2.5, y - 3, () => lay(g, thing(k, 'skylantern', 5, 6, (c) => fold(c, [[[[0.4, 1], [2.5, 0], [2.5, 6], [1, 6]], '#ff9a3a', 1.16], [[[2.5, 0], [4.6, 1], [4, 6], [2.5, 6]], '#ff9a3a', 0.9]], undefined, 0.5))));
    }
    scenery(g, s.dist * 0.75, 100, 4, (x, i) => at(g, x - 17, -12 + (i % 2) * 2, () => lay(g, curl(k, ['#e8e4f4', '#b8c4ec'][i % 2], `low${i % 2}`))));
  });

  scene('popup', (g, s, k) => {
    putBack(g, back(k, 'story', ['#8fc8f0', '#c8e8f4', '#fff4d8']));
    for (const [i, c] of [[0, '#ffd84a'], [1, '#ffffff'], [2, '#ffb8d0'], [3, '#ffd84a']]) {
      const [x, y] = [-27 + i * 18 + Math.sin(s.time * 0.8 + i) * 1.2, -35 + (i % 2) * 6];
      string(g, x, y - 2);
      at(g, x, y, () => { g.rotate(Math.sin(s.time + i) * 0.2); const list = []; for (let n = 0; n < 5; n++) { const spot = (j, r) => [Math.cos((j / 10) * TAU - Math.PI / 2) * r, Math.sin((j / 10) * TAU - Math.PI / 2) * r]; list.push([[[0, 0], spot(n * 2 - 1, 1.7), spot(n * 2, 3.6)], c, 1.1], [[[0, 0], spot(n * 2, 3.6), spot(n * 2 + 1, 1.7)], c, 0.82]); } lay(g, thing(k, `hung.${i}`, 0.1, 0.1, (q) => fold(q, list, undefined, 0.5))); });
    }
    roll(g, strip('hill1', k, 50, 16, (x) => 5 + Math.sin((x / 50) * TAU) * 4, '#9ad08a', { pat: 'dots' }), 50, -17, s.dist * 0.2);
    roll(g, strip('hill2', k, 40, 11, (x) => 3 + Math.sin((x / 40) * TAU + 1) * 2.4, '#6fb86a', { pat: 'leaves' }), 40, -10.6, s.dist * 0.45);
    // Everything here stands up as it comes onto the page and lies down as it leaves.
    const bits = [
      ['tree', 14, 20, (c) => fold(c, [[[[6, 14], [8, 14], [8, 20], [6, 20]], '#8a5a3a', 1], [[[0, 15], [7, 0], [7, 15]], '#3f9a5a', 1.1, { pat: 'dots', lift: 0.4 }], [[[7, 0], [14, 15], [7, 15]], '#3f9a5a', 0.78, { pat: 'dots' }]], undefined, 0.5)],
      ['house', 16, 17, (c) => fold(c, [[[[2, 8], [14, 8], [14, 17], [2, 17]], '#fff0d8', 1, { pat: 'checks', lift: 0.4 }], [[[0, 8.6], [8, 0], [8, 8.6]], '#d8452f', 1.1, { lift: 0.3 }], [[[8, 0], [16, 8.6], [8, 8.6]], '#d8452f', 0.8], [[[6.4, 11], [9.6, 11], [9.6, 17], [6.4, 17]], '#8a5a3a', 1]], undefined, 0.5)],
      ['toadstool', 12, 13, (c) => fold(c, [[[[4.4, 6], [7.6, 6], [8.4, 13], [3.6, 13]], '#fff4e4', 0.96], [[[0, 7], [3, 1.4], [6, 0.4], [6, 7]], '#e0402a', 1.08, { pat: 'dots', lift: 0.4 }], [[[6, 0.4], [9, 1.4], [12, 7], [6, 7]], '#e0402a', 0.82, { pat: 'dots' }]], undefined, 0.5)],
      ['tower', 14, 28, (c) => { c.translate(7, 5); fold(c, tower(0, 8, 14, '#5a7ad0'), undefined, 0.5); }],
    ];
    scenery(g, s.dist * 0.75, 112, 7, (x, i) => {
      const [id, w, h, draw] = bits[(i * 3) % 4];
      const near = Math.min(1, Math.max(0, (37 - Math.abs(x)) / 13));
      const up = near < 1 ? near * (1 + Math.sin(near * Math.PI) * 0.3) : 1;
      if (up < 0.03) return;
      at(g, x, -2, () => { g.scale(1, up); g.translate(-w / 2, -h); lay(g, thing(k, `story.${id}`, w, h, draw)); });
    });
    roll(g, strip('page', k, 74, 4, () => 0.6, '#fffaf0', { pat: 'ruled' }), 74, -3.4, 0);
    ink(g, P('M0 -2.8V0'), 0.4, 'rgba(120, 80, 70, 0.6)');
  });

  scene('paperboat', (g, s, k) => {
    putBack(g, back(k, 'rain', ['#7fa8b8', '#a8c8d0', '#d8e8e4']));
    scenery(g, s.dist * 0.08, 100, 4, (x, i) => { string(g, x, -38 + (i % 2) * 3); at(g, x - 14, -42 + (i % 2) * 3, () => { g.scale(1.4, 1.2); lay(g, puffy(k, ['#e8eef0', '#c4d4dc'][i % 2], `grey${i % 2}`)); }); });
    for (let i = 0; i < 22; i++) { // rain, folded one drop at a time
      const q = (s.time * (0.42 + (i % 4) * 0.07) + hash(i, 7)) % 1;
      const x = -37 + wrap(i * 23.7 - s.dist * 0.4 - q * 5, 74);
      at(g, x, -36 + q * 36, () => lay(g, thing(k, 'drop', 2, 4, (c) => fold(c, [[[[1, 0], [0, 2.8], [1, 4]], '#5ab0e0', 1.2], [[[1, 0], [2, 2.8], [1, 4]], '#5ab0e0', 0.82]], undefined, 0.35))));
    }
    const wave = (n, color) => strip(`rain.sea${n}`, k, 36, 12, zig(9, 3.6, 0.6), color, { pat: 'waves', step: 0.5 });
    roll(g, wave(0, '#6fb0c8'), 36, -15 + Math.sin(s.time) * 0.5, s.dist * 0.3 + s.time);
    const brolly = (n) => thing(k, `brolly.${n}`, 22, 22, (c) => {
      const color = ['#e0402a', '#f2b91f', '#8a5ac8'][n];
      const list = [];
      for (let i = 0; i < 6; i++) list.push([[[11, 1], [i * 3.67, 9 + Math.abs(i - 3) * 0.7], [(i + 1) * 3.67, 9 + Math.abs(i - 2) * 0.7]], color, i % 2 ? 0.84 : 1.12, { pat: ['blossom', 'waves', 'dots'][n], lift: i ? 0 : 0.4 }]);
      ink(c, P('M11 2V19Q11 21.6 13.4 21.2'), 0.8, '#8a5a3a');
      fold(c, list, undefined, 0.5);
    });
    scenery(g, s.dist * 0.45, 108, 3, (x, i) => at(g, x, -10, () => { g.rotate(Math.sin(s.time * 1.2 + i * 2) * 0.16 + 0.1); g.translate(-11, -21); lay(g, brolly(i)); }));
    roll(g, wave(1, '#3f90b8'), 36, -10 + Math.sin(s.time * 1.2 + 1) * 0.6, s.dist * 0.65 + s.time * 2);
    const duck = thing(k, 'duck', 13, 11, (c) => { fold(c, [[[[0, 5], [8, 5.4], [5, 11]], '#ffd23a', 1.08, { lift: 0.4 }], [[[8, 5.4], [10.4, 8], [5, 11]], '#ffd23a', 0.84], [[[7, 5.8], [7.4, 0.6], [11, 2.4], [9.4, 7]], '#ffd23a', 1], [[[10.8, 2.2], [13, 3.6], [10.6, 4.2]], '#f08a2a', 1]], undefined, 0.5); eye(c, 9, 2.6, 0.7); });
    scenery(g, s.dist * 0.65 + s.time * 2, 104, 4, (x, i) => at(g, x - 6, -15 + Math.sin(s.time * 2 + i) * 0.8, () => lay(g, duck)));
    roll(g, wave(2, '#2a6f9a'), 36, -5.4 + Math.sin(s.time * 1.5 + 2) * 0.6, s.dist + s.time * 3);
  });

  scene('paperplane', (g, s, k) => {
    // A page of an exercise book, not entirely about maths.
    putBack(g, back(k, 'homework', ['#ffffff', '#fbfaf4'], (c) => {
      for (let y = -38; y < 0; y += 4) ink(c, P(`M-37 ${y}H37`), 0.25, 'rgba(70, 140, 220, 0.55)');
      ink(c, P('M-29 -44V0'), 0.35, 'rgba(230, 70, 80, 0.7)');
      for (const y of [-34, -20, -6]) { c.fillStyle = 'rgba(70, 60, 80, 0.4)'; c.fill(oval(-32.4, y, 0.9)); }
    }));
    const PENCIL = 'rgba(70, 66, 90, 0.85)';
    const doodles = [
      (c) => { ink(c, P('M4 9Q0 9 1 6Q2 3.6 5 4.4Q6 1 9.6 1.6Q13 2 13 5Q16.6 5 16 8Q15.4 9.4 13 9Z'), 0.5, PENCIL); },
      (c) => { ink(c, oval(7, 7, 3.6), 0.5, '#e8a020'); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; ink(c, P(`M${7 + Math.cos(a) * 4.8} ${7 + Math.sin(a) * 4.8}L${7 + Math.cos(a) * 7} ${7 + Math.sin(a) * 7}`), 0.5, '#e8a020'); } ink(c, P('M5.4 7.6Q7 9.4 8.6 7.6'), 0.4, '#e8a020'); },
      (c) => { c.font = 'italic 5px "Segoe Print", "Comic Sans MS", cursive'; c.fillStyle = '#3a5ab0'; c.fillText('7 × 8 = 54', 0, 6); ink(c, P('M15 0.8L25 8M25 0.8L15 8'), 0.5, '#d8303a'); },
      (c) => { ink(c, P('M3 5Q3 1 5.4 3Q7 4 8.8 3Q11.4 1 11.2 5Q12.4 10 7 10.4Q2 10 3 5M5 7.4Q7 9 9.4 7.4'), 0.5, '#3f9a3a'); for (const x of [4.8, 9.4]) { c.fillStyle = PENCIL; c.fill(oval(x, 4.8, 0.5)); } ink(c, P('M1 14L4 10.6M13.4 14L10 10.6'), 0.5, '#3f9a3a'); },
      (c) => { ink(c, P('M1 10L4 5H11L14 10H17V13H0V10ZM5 5V10'), 0.5, '#d8303a'); for (const x of [4, 13]) ink(c, oval(x, 13, 1.8), 0.5, PENCIL); },
      (c) => { c.font = 'italic 4.6px "Segoe Print", "Comic Sans MS", cursive'; c.fillStyle = PENCIL; c.fillText('i was not', 0, 4); c.fillText('throwing it', 0, 8.4); },
    ];
    scenery(g, s.dist * 0.3, 132, 6, (x, i) => at(g, x - 9, [-37, -29, -21, -36, -20, -33][i], () => lay(g, thing(k, `doodle.${i}`, 27, 15, doodles[i]))));
    for (let i = 0; i < 3; i++) { // the rest of the class
      const lap = s.time * (0.32 + i * 0.07) + i * 0.37;
      const spot = (q) => { const x = -46 + (wrap(q, 1)) * 94; const w = wrap(q, 1); const loop = w > 0.4 && w < 0.62 ? (w - 0.4) / 0.22 : 0; return [x - Math.sin(loop * TAU) * 7, -30 + i * 9 + Math.sin(w * 7 + i) * 3 - (1 - Math.cos(loop * TAU)) * 5]; };
      const p = new Path2D();
      for (let n = 1; n < 26; n++) { const w = wrap(lap, 1) - n * 0.011; if (w < 0) break; const [x, y] = spot(w); if (n === 1) p.moveTo(x, y); else p.lineTo(x, y); }
      g.setLineDash([1.6, 1.4]);
      ink(g, p, 0.45, 'rgba(70, 66, 90, 0.7)');
      g.setLineDash([]);
      const [[x0, y0], [x1, y1]] = [spot(wrap(lap, 1) * 0.999), spot(Math.min(0.999, wrap(lap, 1) + 0.006))];
      at(g, x0, y0, () => { g.rotate(Math.atan2(y1 - y0, x1 - x0)); g.scale(0.9, 0.9); g.translate(-5.5, -3); lay(g, thing(k, `dart.${i}`, 11, 6, (c) => { const color = ['#ffb8c8', '#ffe58a', '#a8dcf4'][i]; fold(c, [[[[11, 3], [1.4, -0.6], [2.6, 2.6]], color, 0.8], [[[11, 3], [2.6, 2.6], [2.4, 6]], color, 0.7], [[[11, 3], [0, 3.2], [2.6, 2.4]], color, 1.08], [[[11, 3], [0, 3.2], [1.4, 4.6]], color, 0.98]], undefined, 0.45); })); });
    }
    // Pencils, sharpened on the way past.
    scenery(g, s.dist * 0.9, 96, 4, (x, i) => at(g, x - 20, -3.6, () => lay(g, thing(k, `pencil.${i % 2}`, 36, 4, (c) => { const color = ['#f2b91f', '#4f9fe0'][i % 2]; fold(c, [[[[0, 0], [4, 0], [4, 4], [0, 4]], '#ff8a9a', 1, { lift: 0.4 }], [[[4, 0], [30, 0], [30, 2], [4, 2]], color, 1.14, { lift: 0.4 }], [[[4, 2], [30, 2], [30, 4], [4, 4]], color, 0.86], [[[30, 0], [36, 2], [30, 4]], '#f4d8a8', 1], [[[34, 1.4], [36, 2], [34, 2.6]], DARK, 1]], undefined, 0.4); }))));
  });

  scene('fortuneteller', (g, s, k) => {
    putBack(g, back(k, 'party', ['#ffd0e0', '#ffe4d0', '#fff6e0'], (c) => { c.globalAlpha = 0.6; c.fillStyle = print(c, 'dots', k); c.fillRect(-37, -44, 74, 44); c.globalAlpha = 1; }));
    // Honeycomb balls: paper that only looks round once it's opened.
    scenery(g, s.dist * 0.25, 104, 5, (x, i) => {
      const [r, y] = [5 + (i % 3) * 1.4, -30 + (i % 2) * 7 + Math.sin(s.time * 0.9 + i) * 0.8];
      string(g, x, y - r);
      at(g, x - r, y - r, () => lay(g, thing(k, `honeycomb.${i}`, r * 2, r * 2, (c) => {
        const color = ['#e8443a', '#2f9fd0', '#f2b91f', '#8a5ac8', '#4fae4a'][i];
        sheet(c, oval(r, r, r), color, { box: [0, 0, r * 2, r * 2] });
        inside(c, oval(r, r, r), () => { for (let n = -5; n < 6; n++) { const p = new Path2D(); p.ellipse(r, r, Math.abs(n) * r * 0.2, r, 0, 0, TAU); ink(c, p, 0.4, n % 2 ? 'rgba(255, 255, 255, 0.5)' : 'rgba(60, 10, 40, 0.3)'); } });
      })));
    });
    // Paper chains across the ceiling.
    for (let n = 0; n < 4; n++) {
      const x0 = -64 + n * 34 - wrap(s.dist * 0.5, 34) + 24;
      for (let i = 0; i < 12; i++) {
        const q = (i + 0.5) / 12;
        const [x, y] = [x0 + q * 34, -41.6 + 22 * q * (1 - q)];
        const a = Math.atan2(22 * (1 - 2 * q), 34);
        const c = ['#e8443a', '#ffd84a', '#2f9fd0', '#4fae4a'][(i + n * 12) % 4];
        at(g, x, y, () => { g.rotate(a); const p = oval(0, 0, 2, i % 2 ? 0.7 : 1.5); ink(g, p, 1.2, 'rgba(54, 30, 44, 0.6)'); ink(g, p, 0.8, c); });
      }
    }
    const gift = (n) => thing(k, `gift.${n}`, 14, 16, (c) => {
      const [a, b] = [['#2f9fd0', '#ffd84a'], ['#e8443a', '#ffffff'], ['#8a5ac8', '#ff9ac0']][n];
      fold(c, [[[[0, 5], [8.4, 5], [8.4, 16], [0, 16]], a, 1.05, { pat: ['dots', 'checks', 'blossom'][n], lift: 0.5 }], [[[8.4, 5], [14, 4], [14, 14.6], [8.4, 16]], a, 0.76], [[[3.2, 5], [5.4, 5], [5.4, 16], [3.2, 16]], b, 1], [[[4.4, 5], [0.6, 0], [0, 4]], b, 1.05], [[[4.4, 5], [8, 0], [9, 4]], b, 0.85]], undefined, 0.5);
    });
    scenery(g, s.dist * 0.75, 98, 6, (x, i) => at(g, x - 7, -17 + (i % 2) * 2, () => lay(g, gift(i % 3))));
    roll(g, strip('table', k, 36, 5, zig(6, 3, 0.8), '#ffffff', { pat: 'checks', step: 0.5 }), 36, -4, s.dist);
    for (let i = 0; i < 18; i++) {
      const q = (s.time * (0.12 + (i % 5) * 0.02) + hash(i, 3)) % 1;
      const x = -37 + wrap(i * 13.3 - s.dist * 0.45 + Math.sin(s.time * 1.4 + i) * 2, 74);
      at(g, x, -46 + q * 46, () => { g.rotate(s.time * 2 + i); g.scale(1, Math.cos(s.time * 4 + i * 2)); g.fillStyle = ['#e8443a', '#2f9fd0', '#f2b91f', '#4fae4a', '#8a5ac8'][i % 5]; g.fillRect(-0.9, -0.5, 1.8, 1); });
    }
  });

  scene('paperfrog', (g, s, k) => {
    putBack(g, back(k, 'lotus', ['#b8e4d8', '#d8f0dc', '#fdf8d8'], (c) => { for (let i = 0; i < 30; i++) { const [a, b] = [(i / 30) * TAU, ((i + 1) / 30) * TAU]; facet(c, [[-15, -28], [-15 + Math.cos(a) * 9, -28 + Math.sin(a) * 9], [-15 + Math.cos(b) * 9, -28 + Math.sin(b) * 9]], '#ffd84a', i % 2 ? 1.1 : 0.9, k); } }));
    const reed = (n) => thing(k, `reed.${n}`, 16, 38, (c) => fold(c, [[4, 2, -1.6, '#5a9a4a'], [8, 10, 1.2, '#8abf5a'], [12, 5, 2, '#4a8a5a']].flatMap(([x, y, lean, color]) => [[[[x - 1.6, 38], [x + lean, y], [x, 38]], color, 1.12, { lift: 0.3 }], [[[x + lean, y], [x + 1.6, 38], [x, 38]], color, 0.76]]), undefined, 0.45));
    scenery(g, s.dist * 0.25, 100, 7, (x, i) => at(g, x, 0, () => { g.rotate(Math.sin(s.time * 0.9 + i) * 0.03); g.translate(-8, -36 + (i % 3) * 5); lay(g, reed(0)); }));
    roll(g, strip('pond1', k, 40, 14, (x) => 1.4 + Math.sin((x / 20) * TAU) * 0.6, '#7ac4b8', { pat: 'waves' }), 40, -13, s.dist * 0.4);
    const lotus = (n) => thing(k, `lotus.${n}`, 26, 16, (c) => {
      const pad = Array.from({ length: 10 }, (_, i) => { const [a, b] = [0.3 + (i / 10) * (TAU - 0.6), 0.3 + ((i + 1) / 10) * (TAU - 0.6)]; return [[[13, 11.6], [13 + Math.cos(a) * 12.4, 11.6 + Math.sin(a) * 4], [13 + Math.cos(b) * 12.4, 11.6 + Math.sin(b) * 4]], '#3f9a5a', i % 2 ? 1.1 : 0.88, { lift: i ? 0 : 0.4 }]; });
      const col = ['#ff9ac0', '#ffffff', '#ffd0a0'][n];
      const petal = (a, len, w, light) => { const [dx, dy] = [Math.sin(a), -Math.cos(a)]; const [bx, by] = [13, 10.6]; const m = [bx + dx * len * 0.5, by + dy * len * 0.5]; return [[[[bx, by], [m[0] - dy * w, m[1] + dx * w], [bx + dx * len, by + dy * len]], col, light], [[[bx, by], [m[0] + dy * w, m[1] - dx * w], [bx + dx * len, by + dy * len]], col, light * 0.82]]; };
      fold(c, [...pad, ...[-0.55, 0.55, 0].flatMap((a) => petal(a, 10, 2, 0.95)), ...[-1.15, 1.15].flatMap((a) => petal(a, 8.4, 1.8, 1.05)), ...[-0.4, 0.4].flatMap((a) => petal(a, 6.8, 1.8, 1.14))], undefined, 0.45);
    });
    scenery(g, s.dist * 0.55, 110, 4, (x, i) => at(g, x - 13, -21 + (i % 2) * 4 + Math.sin(s.time + i) * 0.4, () => lay(g, lotus(i % 3))));
    roll(g, strip('pond2', k, 40, 7, (x) => 1.4 + Math.sin((x / 20) * TAU + 1) * 0.6, '#4aa09a', { pat: 'waves' }), 40, -6, s.dist);
    for (let i = 0; i < 3; i++) { // dragonflies
      const t = s.time * (0.6 + i * 0.13) + i * 2;
      const [x, y] = [Math.sin(t) * 28, -30 + Math.sin(t * 1.7) * 9 + i * 2];
      at(g, x, y, () => {
        g.scale(Math.cos(t) > 0 ? 1 : -1, 1);
        const f = Math.sin(s.time * 30 + i) * 0.5;
        const c = ['#e8443a', '#2f8fd8', '#8a5ac8'][i];
        fold(g, [[[[0, 0], [-2.4, -4 - f * 2], [0.8, -0.4]], '#ffffff', 0.94], [[[0, 0], [2, -4.4 + f * 2], [1.6, -0.4]], '#ffffff', 1.04], [[[-6, 0.6], [1.4, -0.7], [1.4, 0.7]], c, 1], [[[1.2, -1], [3.2, 0], [1.2, 1]], c, 1.15]], k, 0.4);
      });
    }
  });
  Styles.paper.sheet = sheet;
  Styles.paper.curl = curl;
  Styles.paper.puffy = puffy;
})();
