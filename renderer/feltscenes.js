// Scenery for the felt cars: a sewn picture in a stitched frame, one per car.
// Same rules as the scenes in moreskins.js: 0,0 is the road under the middle of the car, y goes up to -44.
(() => {
  const { P, oval, ink, inside, hash, rng, wrap, scenery, TAU, at } = Styles.tools;
  const { STYLES, BODIES, baked, lay } = Styles;
  const { css, shade } = Styles.glass;
  const { patch, yarn, button, pom, ring, tick, running, blanket, wool, prints, ball, needle, curl, SKY, DARK, THREAD } = Styles.felt;

  const thing = (k, id, w, h, draw) => baked(`felt.thing.${id}`, w, h, k, draw);
  const back = (k, id, color, print, more) => baked(`felt.back.${id}`, 74, 44, k, (c) => {
    c.translate(37, 44);
    const g = c.createLinearGradient(0, -44, 0, 0);
    g.addColorStop(0, css(shade(color, 1.08)));
    g.addColorStop(1, css(shade(color, 0.94)));
    c.fillStyle = g;
    c.fillRect(-37, -44, 74, 44);
    if (print) { c.globalAlpha = 0.45; prints[print](c, -37, -44, 37, 0); c.globalAlpha = 1; }
    if (more) more(c);
    c.fillStyle = wool(c, k);
    c.fillRect(-37, -44, 74, 44);
  });
  const putBack = (g, img) => at(g, -37, -44, () => lay(g, img));
  // Hills that repeat: `tops` is a list of heights, one per step, the same at both ends.
  const land = (k, id, w, h, tops, color, o = {}) => thing(k, `land.${id}`, w, h, (c) => {
    c.beginPath();
    c.rect(0, -9, w, h + 9);
    c.clip();
    const n = tops.length;
    const spot = (i) => [(i / n) * w, tops[wrap(i, n)]];
    let d = `M${spot(-1)[0]} ${h + 4}L${spot(-1).join(' ')}`;
    for (let i = -1; i <= n; i++) { const [a, b] = [spot(i), spot(i + 1)]; const m = (a[0] + b[0]) / 2; d += `C${m} ${a[1]} ${m} ${b[1]} ${b.join(' ')}`; }
    patch(c, `${d}L${spot(n + 1)[0]} ${h + 4}Z`, color, { lift: 1, ...o });
  });
  const roll = (g, img, w, y, offset) => { for (let x = -37 - wrap(offset, w); x < 38; x += w) at(g, x, y, () => lay(g, img)); };
  const cloud = (k, color = '#ffffff', id = '') => thing(k, `cloud${id}`, 20, 11, (c) => patch(c, 'M4 10C0.4 10 0.4 5.6 3.6 5.2C4 1.6 8.6 0.4 10.6 2.8C13 0.6 16.6 2 16.4 5C19.8 5.4 19.6 10 16 10Z', color, { thread: '#a8c4dc', lift: 0.8 }));
  const string = (g, x, y) => { ink(g, P(`M${x} -46V${y}`), 0.45, 'rgba(60, 40, 60, 0.35)'); ink(g, P(`M${x} -46V${y}`), 0.25, '#fff4de'); };
  const tree = (k, id, leaf, trunk = '#9a6a48') => thing(k, `tree.${id}`, 14, 22, (c) => { patch(c, 'M6 12H8.4L9 22H5.4Z', trunk, { stitch: null }); patch(c, ring(7, 7.4, 6.2, 7), leaf, { thread: '#e8ffd0', lift: 0.7 }); });
  const star5 = (x, y, r, turn = 0) => Array.from({ length: 10 }, (_, i) => { const a = turn - Math.PI / 2 + (i / 10) * TAU; const q = i % 2 ? r * 0.46 : r; return `${i ? 'L' : 'M'}${x + Math.cos(a) * q} ${y + Math.sin(a) * q}`; }).join('') + 'Z';

  const TRIM = { mitten: ['#d8374a', '#fff4e6'], pincushion: ['#4f9e4a', '#dc3a30'], woolly: ['#e88aa0', '#fffaf0'], bumblebee: ['#ffc62e', '#463a4c'], sockpuppet: ['#8a62c4', '#ffb84a'], patchbear: ['#6aa4c8', '#e8b04a'], yarnball: ['#f0487a', '#5ad0b8'], quiltwhale: ['#3a4c9c', '#ffe08a'] };
  STYLES.felt.set = (g, s, k, name, { id, draw }) => {
    g.save();
    g.shadowColor = 'rgba(30, 10, 20, 0.5)';
    g.shadowBlur = 10;
    g.fillStyle = '#ffffff';
    g.fillRect(-38, -46.4, 76, 46.8);
    g.restore();
    inside(g, P('M-35.6 -44H35.6V0H-35.6Z'), () => draw(g, s, k));
    const [color, knob] = TRIM[id];
    at(g, -39, -47, () => lay(g, baked(`felt.frame.${id}`, 78, 48, k, (c) => {
      c.translate(39, 47);
      for (const d of ['M-38.4 -46.6H38.4V-42.4H-38.4Z', 'M-38.4 -1.2H38.4V1H-38.4Z', 'M-38.4 -46.6H-34.6V1H-38.4Z', 'M34.6 -46.6H38.4V1H34.6Z']) patch(c, d, color, { stitch: null, lift: 0.9 });
      running(c, 'M-36.5 -44.5H36.5V-0.2H-36.5Z', THREAD, 0, 1.7);
      for (const [x, y] of [[-36.4, -44.5], [36.4, -44.5], [-36.4, -1], [36.4, -1]]) button(c, x, y, 2.5, knob);
    })));
    at(g, -23, -49, () => lay(g, baked(`felt.label.${name}`, 46, 9, k, (c) => {
      c.font = 'bold 3.3px "Segoe Print", "Comic Sans MS", cursive';
      const w = Math.min(38, c.measureText(name).width + 6);
      patch(c, `M${23 - w / 2} 1H${23 + w / 2}V7.4H${23 - w / 2}Z`, '#fff8ea', { thread: color, lift: 0.7 });
      c.fillStyle = DARK;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(name, 23, 4.4, 34);
    })));
  };
  const scene = (id, draw) => (BODIES[`body.${id}`].scene = { id, draw });

  // ---------- one picture each ----------
  scene('mitten', (g, s, k) => {
    putBack(g, back(k, 'snow', '#a8cfe8', 'dots'));
    for (const [i, y] of [[0, -39], [1, -34], [2, -41]]) at(g, -48 + wrap(i * 34 - s.dist * 0.1 - s.time * 0.6, 96), y, () => lay(g, cloud(k)));
    roll(g, land(k, 'snowfar', 60, 22, [7, 2, 5, 9], '#dcebf6', { thread: '#8ab4d4' }), 60, -23, s.dist * 0.22);
    const pine = thing(k, 'pine', 14, 22, (c) => { patch(c, 'M6 18H8V22H6Z', '#8a5a3a', { stitch: null }); for (const [y, w] of [[9, 6.6], [4.6, 5.2], [0.6, 3.6]]) patch(c, `M7 ${y}L${7 + w} ${y + 9}Q7 ${y + 11} ${7 - w} ${y + 9}Z`, '#3f8a5a', { thread: '#ffffff', lift: 0.6 }); });
    scenery(g, s.dist * 0.42, 100, 5, (x, i) => at(g, x - 7, -26 + (i % 2) * 2.4, () => lay(g, pine)));
    // Everybody else's mittens, in pairs.
    const mitt = (c, color) => { patch(c, 'M2.4 3H8.6V8C10.6 6.6 12 8.4 10.8 10L8.8 12.6C8 15 3 15 2.4 12Z', color, { stitch: null, knit: 1.1, lift: 0.4 }); patch(c, 'M2 1.4H9V4H2Z', '#fff8ec', { stitch: null, knit: 0.9, lift: 0.3 }); };
    ink(g, P('M-37 -33Q0 -28 37 -33'), 0.5, '#8a5a3a');
    scenery(g, s.dist * 0.55, 88, 6, (x, i) => {
      const sag = -30.4 - ((x / 37) ** 2) * 2.4;
      at(g, x, sag, () => { g.rotate(Math.sin(s.time * 2 + i) * 0.1); at(g, -5.5, -0.6, () => lay(g, thing(k, `mitt${i % 3}`, 13, 16, (c) => mitt(c, ['#ffb84a', '#5ab4a4', '#e87aa0'][i % 3])))); });
    });
    roll(g, land(k, 'snownear', 48, 9, [3, 1, 4, 2], '#ffffff', { thread: '#a8c8e0' }), 48, -7, s.dist);
    for (let i = 0; i < 16; i++) { const x = -37 + wrap(hash(i, 1) * 74 - s.dist * (0.5 + (i % 3) * 0.2) + Math.sin(s.time + i) * 2, 74); at(g, x, -46 + wrap(hash(i, 2) * 46 + s.time * (3 + (i % 3)), 46), () => { g.translate(-2, -2); lay(g, thing(k, 'flake', 4, 4, (c) => pom(c, 2, 2, 1.1, '#ffffff', 3))); }); }
  });

  scene('pincushion', (g, s, k) => {
    putBack(g, back(k, 'sewing', '#f8dcb0', 'stripes'));
    const spool = (color, i) => thing(k, `spool${i}`, 16, 22, (c) => { patch(c, 'M1 0.6H15V4H1Z', '#d8a468', { stitch: null }); patch(c, 'M1 18H15V21.4H1Z', '#d8a468', { stitch: null }); const p = P('M2.8 4H13.2V18H2.8Z'); c.fillStyle = css(shade(color, 0.7)); c.fill(p); for (let y = 4.6; y < 18; y += 1.15) { ink(c, P(`M2.8 ${y}Q8 ${y + 0.9} 13.2 ${y}`), 0.95, color); ink(c, P(`M2.8 ${y - 0.2}Q8 ${y + 0.7} 13.2 ${y - 0.2}`), 0.2, 'rgba(255, 255, 255, 0.6)'); } });
    const scissors = thing(k, 'scissors', 18, 32, (c) => { for (const d of [-1, 1]) { at(c, 9, 14, () => { c.rotate(d * 0.2); patch(c, 'M-1.4 -14L0.6 -14Q1.8 -6 1.4 2H-1.4Z', '#c8d0dc', { stitch: null, fuzz: 0 }); ink(c, oval(d * 1.4, 8.4, 3.4, 5), 2.1, '#8a2434'); ink(c, oval(d * 1.4, 8.4, 3.4, 5), 1.4, '#e8485a'); }); } button(c, 9, 14, 1.2, '#8a90a0', null); });
    scenery(g, s.dist * 0.3, 108, 4, (x, i) => at(g, x - 8, i % 2 ? -38 : -26, () => { if (i % 2) lay(g, scissors); else { g.scale(1.1, 1.1); lay(g, spool(['#5ab4e8', '#ff8ab0'][(i / 2) % 2], i)); } }));
    scenery(g, s.dist * 0.6, 96, 4, (x, i) => at(g, x - 8, -21, () => lay(g, spool(['#ffc84a', '#8ad06a', '#b88af0', '#ff7a5a'][i], i + 4))));
    // The road is a tape measure.
    const tape = thing(k, 'tape', 40, 8, (c) => { c.fillStyle = '#ffe05a'; c.fillRect(0, 0, 40, 8); c.fillStyle = 'rgba(180, 120, 0, 0.35)'; c.fillRect(0, 6.6, 40, 1.4); c.fillStyle = '#4a3040'; for (let i = 0; i < 40; i += 2) c.fillRect(i, 0, 0.35, i % 10 ? 1.7 : 3.4); c.font = 'bold 3px Georgia, serif'; for (let i = 0; i < 4; i++) c.fillText(i + 1, i * 10 + 1, 5.6); c.fillStyle = wool(c, k); c.fillRect(0, 0, 40, 8); });
    roll(g, tape, 40, -6, s.dist);
  });

  scene('woolly', (g, s, k) => {
    putBack(g, back(k, 'meadow', '#bfe4f4', null));
    at(g, 14, -42, () => { g.translate(8, 8); g.rotate(s.time * 0.15); g.translate(-8, -8); lay(g, thing(k, 'sunny', 16, 16, (c) => { for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; tick(c, 8 + Math.cos(a) * 5.4, 8 + Math.sin(a) * 5.4, 8 + Math.cos(a) * 7.6, 8 + Math.sin(a) * 7.6, '#f0a020', 1); } button(c, 8, 8, 4.6, '#ffd44a', '#ffffff'); })); });
    for (const [i, y] of [[0, -40], [1, -34], [2, -38]]) at(g, -48 + wrap(i * 33 - s.dist * 0.1 - s.time * 0.8, 96), y, () => lay(g, cloud(k)));
    roll(g, land(k, 'far', 66, 24, [9, 2, 6, 3, 10], '#9ad07a', { thread: '#e8ffc8', print: prints.check }), 66, -24, s.dist * 0.2);
    scenery(g, s.dist * 0.32, 104, 4, (x, i) => at(g, x - 7, -29, () => lay(g, tree(k, `leaf${i % 2}`, ['#5aa850', '#78bc4a'][i % 2]))));
    roll(g, land(k, 'mid', 52, 16, [6, 3, 5, 2], '#78bc5a', { thread: '#e8ffc8' }), 52, -16, s.dist * 0.45);
    const lamb = thing(k, 'lamb', 13, 10, (c) => { for (const x of [4, 8]) ink(c, P(`M${x} 7V9.6`), 0.9, '#4a3c48'); pom(c, 6, 5, 3.6, '#fffaf0', 4); patch(c, ring(10.4, 3.8, 1.9, 1.6), '#4a3c48', { stitch: null, fuzz: 0.3, lift: 0.2 }); });
    scenery(g, s.dist * 0.52, 90, 4, (x, i) => at(g, x, -14.6 - Math.abs(Math.sin(s.time * 3 + i * 2)) * (i % 2 ? 2 : 0), () => lay(g, lamb)));
    const fence = thing(k, 'fence', 24, 10, (c) => { for (const y of [2.8, 6.2]) patch(c, `M-2 ${y}H26V${y + 1.5}H-2Z`, '#e8cfa8', { stitch: null, fuzz: 0.3, lift: 0.3 }); for (const x of [3, 15]) patch(c, `M${x} 1.4L${x + 1.4} 0.2L${x + 2.8} 1.4V10H${x}Z`, '#f4dfba', { thread: '#a87a4a', lift: 0.5, fuzz: 0.3 }); });
    roll(g, fence, 24, -13, s.dist * 0.75);
    roll(g, land(k, 'near', 44, 8, [2, 3.4, 1.6, 3], '#5aa646', { thread: '#d8ffb0' }), 44, -6, s.dist);
  });

  scene('bumblebee', (g, s, k) => {
    putBack(g, back(k, 'garden', '#c8ecd8', 'dots'));
    const flower = (i) => thing(k, `flower${i}`, 18, 34, (c) => {
      const color = ['#ff7a9a', '#ffffff', '#8a9af0', '#ff9a4a'][i];
      yarn(c, 'M9 34C7 26 11 20 9 10', 1.1, '#4f9e4a');
      patch(c, 'M9 26C13 20 17 20 17.6 22C17 26 13 28 9 28Z', '#62b45a', { thread: '#e0ffc0', lift: 0.5 });
      for (let n = 0; n < 7; n++) { const a = (n / 7) * TAU; patch(c, ring(9 + Math.cos(a) * 4.8, 9 + Math.sin(a) * 4.8, 3), color, { stitch: null, lift: 0.5, tone: 0.94 + (n % 2) * 0.1 }); }
      button(c, 9, 9, 3, i === 1 ? '#ffc62e' : '#fff0c0', '#e8604e');
    });
    scenery(g, s.dist * 0.24, 112, 5, (x, i) => at(g, x, -4, () => { g.rotate(Math.sin(s.time * 1.2 + i) * 0.04); g.translate(-9, -36 + (i % 2) * 6); g.globalAlpha *= 0.86; lay(g, flower(i % 4)); }));
    roll(g, land(k, 'hedge', 48, 16, [5, 1, 6, 2, 4], '#8acca0', { thread: '#ffffff' }), 48, -15, s.dist * 0.4);
    scenery(g, s.dist * 0.62, 100, 5, (x, i) => at(g, x, 0, () => { g.rotate(Math.sin(s.time * 1.5 + i * 2) * 0.05); g.scale(0.8, 0.8); g.translate(-9, -35 - (i % 2) * 5); lay(g, flower((i + 2) % 4)); }));
    for (let i = 0; i < 3; i++) at(g, -42 + wrap(i * 31 + s.time * (5 + i) - s.dist * 0.2, 84), -36 + i * 7 + Math.sin(s.time * 3 + i * 2) * 2, () => { g.scale(0.5, 0.5); lay(g, thing(k, 'minibee', 14, 12, (c) => { patch(c, 'M6 4C3 0 7 -2 8 4C10 -1 13 1 9 4.6Z', '#ffffff', { stitch: null, fuzz: 0.4 }); patch(c, ring(7, 7, 5.4, 3.8), '#ffc62e', { stitch: null }); for (const x of [5, 8.4]) ink(c, P(`M${x} 3.8V10.2`), 1.4, '#463a4c'); c.fillStyle = DARK; c.fill(oval(11, 6.4, 0.7)); })); });
    roll(g, land(k, 'lawn', 44, 8, [2, 3.4, 1.4, 3], '#6ab85a', { thread: '#e0ffc0' }), 44, -6, s.dist);
  });

  scene('sockpuppet', (g, s, k) => {
    putBack(g, back(k, 'laundry', '#ffe2b8', 'check'));
    const sock = (i) => thing(k, `sock${i}`, 14, 20, (c) => { const [a, b] = [['#5ab4e8', '#ffffff'], ['#ff7a7a', '#ffe08a'], ['#7ac86a', '#ffffff'], ['#b88af0', '#ffc84a'], ['#ff9a4a', '#4a5cb0']][i]; const d = 'M2.6 1.6H9.4V10.6C9.4 12 13.4 12.6 13.4 15.6C13.4 19 8 19.4 5 18.4C1.4 17 2.6 11 2.6 1.6Z'; patch(c, d, a, { stitch: null, knit: 1.1, lift: 0.6, print(q) { q.fillStyle = b; q.globalAlpha = 0.85; for (const y of [4, 7]) q.fillRect(0, y, 14, 1.4); q.globalAlpha = 1; } }); patch(c, 'M2 0.6H10V3H2Z', b, { stitch: null, knit: 0.9, lift: 0.3 }); });
    for (const [n, y, z, speed, count] of [[0, -40, 0.62, 0.2, 9], [1, -34, 1, 0.45, 6]]) {
      ink(g, P(`M-37 ${y - 2}Q0 ${y + 2} 37 ${y - 2}`), 0.5, '#8a6a5a');
      scenery(g, s.dist * speed, n ? 96 : 99, count, (x, i) => at(g, x, y + 0.6 - ((x / 37) ** 2) * 2.4, () => { g.rotate(Math.sin(s.time * 2.2 + i + n) * 0.12 - s.speed * 0.2); g.scale(z, z); at(g, 0, -1.4, () => { ink(g, P('M0 -1.6V1.8'), 1.3, '#8a5a30'); ink(g, P('M0 -1.6V1.8'), 0.8, '#e0a868'); }); g.translate(-6, -1); lay(g, sock((i + n * 2) % 5)); }));
    }
    roll(g, land(k, 'rug', 40, 14, [4, 5, 4, 5], '#e8788a', { thread: '#fff0c0', print: prints.stripes }), 40, -13, s.dist * 0.7);
    const basket = thing(k, 'laundry', 22, 14, (c) => { for (const [x, col] of [[5, '#5ab4e8'], [10, '#ffe08a'], [15, '#ff7a7a'], [18, '#ffffff']]) patch(c, ring(x, 4.6, 3.4), col, { stitch: null, lift: 0.5 }); patch(c, 'M1 4.6H21L19 14H3Z', '#d8a468', { thread: '#8a5a30' }); });
    scenery(g, s.dist * 0.8, 92, 2, (x) => at(g, x - 11, -16, () => lay(g, basket)));
    roll(g, land(k, 'floorboards', 44, 7, [2, 2.6, 2, 2.6], '#b8784a', { thread: '#ffd8a0' }), 44, -5, s.dist);
  });

  scene('patchbear', (g, s, k) => {
    putBack(g, back(k, 'nursery', '#34406e', 'stars'));
    at(g, 13, -42, () => lay(g, thing(k, 'moon', 18, 18, (c) => { patch(c, 'M12 1C5 2.4 1.6 8 4 13C6.4 17.6 13 18 16.4 14C11 13.6 8 7 12 1Z', '#ffe08a', { lift: 0.9, thread: '#c88a2a' }); ink(c, P('M7 9.4Q8 10.4 9 9.6'), 0.5, '#8a5a1a'); })));
    // The hills are the bed.
    const quilt = (id, w, h, tops, colors) => land(k, id, w, h, tops, colors[0], { stitch: null, print(c, x0, y0, x1, y1) { for (let i = 0, x = Math.floor(x0 / 6) * 6; x < x1; x += 6, i++) for (let j = 0, y = y0; y < y1; y += 6, j++) { const n = wrap(Math.round(x / 6) * 2 + j * 3, 6); c.fillStyle = colors[n % colors.length]; c.fillRect(x, y, 6, 6); const p = [null, prints.dots, null, prints.check, null, prints.stripes][n]; if (p) { c.save(); c.beginPath(); c.rect(x, y, 6, 6); c.clip(); p(c, x, y, x + 6, y + 6); c.restore(); } running(c, `M${x} ${y}H${x + 6}V${y + 6}H${x}Z`, 'rgba(255, 244, 222, 0.8)', 0.6); } } });
    roll(g, quilt('quiltfar', 60, 24, [8, 2, 6, 3, 9], ['#5a6ab0', '#7a6ac0', '#4a7ab8']), 60, -25, s.dist * 0.22);
    const block = (i) => thing(k, `block${i}`, 11, 11, (c) => { patch(c, 'M0.6 0.6H10.4V10.4H0.6Z', ['#e8604e', '#ffc84a', '#5ab4a4'][i], { lift: 0.7 }); c.fillStyle = '#fffaf0'; c.font = 'bold 7px Georgia, serif'; c.textAlign = 'center'; c.fillText('ABC'[i], 5.5, 8); });
    scenery(g, s.dist * 0.45, 100, 3, (x, i) => { at(g, x - 11, -20, () => lay(g, block(i))); at(g, x, -20, () => lay(g, block((i + 1) % 3))); at(g, x - 6, -30, () => lay(g, block((i + 2) % 3))); });
    roll(g, quilt('quiltnear', 48, 13, [4, 1, 5, 2], ['#e88aa0', '#ffc88a', '#8ac8c0']), 48, -11, s.dist * 0.7);
    roll(g, land(k, 'bed', 44, 7, [2, 3, 2, 3], '#fff4e0', { thread: '#e8a0b0' }), 44, -5, s.dist);
    for (let i = 0; i < 4; i++) { const x = -40 + wrap(i * 22 - s.dist * 0.15, 80); const y = -36 + (i % 2) * 6 + Math.sin(s.time * 1.2 + i) * 1.2; string(g, x, y - 3); at(g, x - 4, y - 4, () => lay(g, thing(k, 'hung', 8, 8, (c) => patch(c, star5(4, 4.4, 3.6), '#ffe08a', { stitch: null, lift: 0.5 })))); }
  });

  scene('yarnball', (g, s, k) => {
    putBack(g, back(k, 'parlor', '#f4c8b0', 'dots'));
    const chair = thing(k, 'chair', 30, 30, (c) => { patch(c, 'M4 8C4 0 26 0 26 8V24H4Z', '#5a8a9a', { thread: '#d8f0f0' }); patch(c, 'M7 16H23V24H7Z', '#7ab0b8', { thread: '#ffffff', print: prints.dots }); for (const d of ['M0.6 13C0.6 9.6 7 9.6 7 13V27H0.6Z', 'M23 13C23 9.6 29.4 9.6 29.4 13V27H23Z']) patch(c, d, '#6a9aa8', { thread: '#d8f0f0' }); });
    const fire = thing(k, 'hearth', 30, 32, (c) => { patch(c, 'M1 4H29V31H1Z', '#c8604a', { stitch: null }); for (let y = 0; y < 7; y++) for (let x = 0; x < 6; x++) patch(c, `M${2 + x * 4.6 - (y % 2) * 1.2} ${5.6 + y * 3.6}h4v3h-4Z`, '#d87a5a', { stitch: null, lift: 0, fuzz: 0, tone: 0.92 + hash(x, y) * 0.2 }); patch(c, 'M7 31V18C7 11 23 11 23 18V31Z', '#3a2430', { stitch: null }); patch(c, 'M-1 1.6H31V5.6H-1Z', '#a8683a', { thread: '#ffd8a0' }); });
    const flame = (n) => thing(k, `flame${n}`, 14, 14, (c) => { for (const [d, col] of [[`M1 13C0 8 4 7 ${4 + n} 1.6C8 5 8.6 3.4 ${10 - n} 5C13.4 8 13 11 12.6 13Z`, '#ff7a2a'], [`M4 13C3.6 10 6 9 ${6.6 + n * 0.5} 6C9 9 10.4 10 9.6 13Z`, '#ffd44a']]) patch(c, d, col, { stitch: null, lift: 0.3 }); });
    const cat = (i, up) => thing(k, `cat${i}${up}`, 18, 18, (c) => { const col = ['#6a5a70', '#f0a050', '#fffaf0'][i]; yarn(c, up ? 'M4 14C-1 12 1 5 -0.6 3' : 'M4 14C-1 14 0 9 -2.6 8', 1.4, col); patch(c, 'M3 17.6C2 11 6 9 10 9C14 9 15 13 14.6 17.6Z', col, { stitch: null }); patch(c, 'M6.6 6L7 1.6L10 4H13L16 1.6L16.4 6C17.4 11 14.6 12 11.6 12C8 12 5.6 11 6.6 6Z', col, { stitch: null, lift: 0.5 }); c.fillStyle = '#3a8a4a'; if (i !== 2) c.fillStyle = '#ffe08a'; for (const x of [9.4, 13.6]) c.fill(oval(x, 6.8, 1, 1.2)); c.fillStyle = DARK; for (const x of [9.6, 13.8]) c.fill(oval(x, 6.8, 0.4, 1)); c.fillStyle = '#e87a90'; c.fill(oval(11.6, 8.8, 0.6, 0.45)); if (up) patch(c, ring(15, 12.6, 1.8, 1.5), col, { stitch: null, lift: 0.4 }); });
    scenery(g, s.dist * 0.3, 116, 2, (x, i) => { if (i) at(g, x - 15, -34, () => { lay(g, fire); at(g, 8, 17, () => lay(g, flame(Math.floor(s.time * 7) % 3))); }); else at(g, x - 15, -31, () => lay(g, chair)); });
    roll(g, land(k, 'carpet', 40, 12, [3, 3.6, 3, 3.6], '#8a5a9a', { thread: '#ffd8a0', print: prints.stripes }), 40, -11, s.dist * 0.6);
    scenery(g, s.dist * 0.66, 102, 3, (x, i) => { const up = Math.sin(s.time * 5 + i * 2) > 0.2; at(g, x - 9, -20 - (up ? 1 : 0), () => lay(g, cat(i, up ? 1 : 0))); at(g, x + 12, -6.4, () => ball(g, k, 3, s.time * 1.6 + x * 0.3, 'mint', ['#5ad0b8', '#48bca4', '#7ae4cc'])); });
    roll(g, land(k, 'rugs', 44, 6, [2, 2.6, 2, 2.6], '#f0e0c0', { thread: '#e8604e' }), 44, -4.6, s.dist);
  });

  scene('quiltwhale', (g, s, k) => {
    putBack(g, back(k, 'deepnight', '#1c2660', 'stars', (c) => {
      const rand = rng(4);
      for (let i = 0; i < 26; i++) { const [x, y, r] = [-35 + rand() * 70, -42 + rand() * 26, 0.4 + rand() * 0.8]; tick(c, x - r, y, x + r, y, '#fff4c8', 0.3); tick(c, x, y - r, x, y + r, '#fff4c8', 0.3); }
    }));
    at(g, -30, -41, () => lay(g, thing(k, 'fullmoon', 20, 20, (c) => { patch(c, ring(10, 10, 8.6), '#fff0b8', { lift: 1.4, thread: '#e0b050' }); for (const [x, y, r] of [[7, 7, 1.8], [13, 11, 2.3], [8, 14, 1.3]]) patch(c, ring(x, y, r), '#f0d890', { stitch: null, lift: 0 }); })));
    for (const [i, y] of [[0, -36], [1, -29]]) at(g, -52 + wrap(i * 52 - s.dist * 0.1 - s.time * 0.7, 104), y, () => lay(g, cloud(k, '#8a9ad8', 'night')));
    const wave = (id, color, print) => land(k, `sea.${id}`, 36, 20, [6, 1, 6, 1], color, { thread: '#e0f0ff', print });
    roll(g, wave('a', '#3a4c9c', prints.dots), 36, -22 + Math.sin(s.time * 1.1) * 0.8, s.dist * 0.25 + s.time);
    const fish = thing(k, 'fish', 14, 9, (c) => { patch(c, 'M3 4.6L0 1.6V7.6Z', '#ffb84a', { stitch: null }); patch(c, 'M2.4 4.6C5 0.4 11 0.6 13.4 4.6C11 8.6 5 8.6 2.4 4.6Z', '#ff8a5a', { thread: '#fff0c0' }); button(c, 10.4, 4, 0.9, '#3a3040', null); });
    scenery(g, s.dist * 0.4, 100, 3, (x, i) => { const q = wrap(s.time * 0.5 + i / 3, 1); if (q < 0.62) at(g, x + q * 14, -16 - Math.sin((q / 0.62) * Math.PI) * 13, () => { g.rotate((q / 0.62 - 0.5) * 2); g.translate(-7, -4.5); lay(g, fish); }); });
    roll(g, wave('b', '#4a68c0', prints.stripes), 36, -16 + Math.sin(s.time * 1.3 + 2) * 0.8, s.dist * 0.5 + s.time * 2);
    roll(g, wave('c', '#5a8ad8', null), 36, -9 + Math.sin(s.time * 1.5 + 4) * 0.6, s.dist * 0.85 + s.time * 3);
  });
  Object.assign(Styles.felt, { star5, cloud, land, roll });
})();
