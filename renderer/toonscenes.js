// Scenery for the 1930s cars: one reel of film per car, slightly scratched.
// Same rules as the scenes in moreskins.js: 0,0 is the road under the middle of the car, y goes up to -44.
(() => {
  const { P, oval, ink, inside, hash, rng, wrap, scenery, TAU, at } = Styles.tools;
  const { STYLES, BODIES, baked, lay } = Styles;
  const { INK, WHITE, PALE, GREY, DIM, DARK, CREAM, cel, pie, smile, hose, glove, note, bone, starry } = Styles.toon;

  const thing = (k, id, w, h, draw) => baked(`toon.thing.${id}`, w, h, k, draw);
  const back = (k, id, colors, more) => thing(k, `back.${id}`, 74, 44, (c) => {
    c.translate(37, 44);
    const g = c.createLinearGradient(0, -44, 0, 0);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    c.fillStyle = g;
    c.fillRect(-37, -44, 74, 44);
    if (more) more(c);
  });
  const putBack = (g, img) => at(g, -37, -44, () => lay(g, img));
  // A soft-edged shape with no ink: painted backgrounds had none.
  const wash = (c, d, tone, dark = 0.35, [y0, y1] = [0, 30]) => { const p = P(d); c.fillStyle = tone; c.fill(p); inside(c, p, () => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(255, 252, 240, 0.25)'); g.addColorStop(1, `rgba(23, 20, 26, ${dark})`); c.fillStyle = g; c.fillRect(-20, y0 - 20, 140, y1 - y0 + 60); }); };
  const land = (k, id, w, h, tops, tone, more) => thing(k, `land.${id}`, w, h, (c) => {
    c.beginPath(); c.rect(0, -9, w, h + 9); c.clip();
    const n = tops.length;
    const spot = (i) => [(i / n) * w, tops[wrap(i, n)]];
    let d = `M${spot(-1)[0]} ${h + 4}L${spot(-1).join(' ')}`;
    for (let i = -1; i <= n; i++) { const [a, b] = [spot(i), spot(i + 1)]; const m = (a[0] + b[0]) / 2; d += `C${m} ${a[1]} ${m} ${b[1]} ${b.join(' ')}`; }
    wash(c, `${d}L${spot(n + 1)[0]} ${h + 4}Z`, tone, 0.35, [0, h]);
    if (more) more(c);
  });
  const roll = (g, img, w, y, offset) => { for (let x = -37 - wrap(offset, w); x < 38; x += w) at(g, x, y, () => lay(g, img)); };
  const cloud = (k, tone = WHITE, id = '') => thing(k, `cloud${id}`, 22, 11, (c) => wash(c, 'M4 10C-1 10 0 5 4 5C4.6 0.6 10 0 12 3C15 0.6 19 3 18 6C22 6 22 10 18 10Z', tone, 0.25, [0, 11]));
  // Whole tree or lamp or tombstone, bending in time with everything else.
  const dance = (g, x, y, s, o, img, [ox, oy], big = 1) => at(g, x, y, () => {
    const b = Math.sin(s.time * 6.4 + o);
    g.imageSmoothingEnabled = true;
    g.transform(1, 0, Math.sin(s.time * 3.2 + o) * 0.16 * big, 1 + b * 0.05 * big, 0, 0);
    g.translate(-ox, -oy);
    lay(g, img);
  });
  const face = (c, x, y, z, open = 0.5) => { for (const d of [-1, 1]) pie(c, x + d * 1.5 * z, y - 1.4 * z, 0.95 * z, 1.4 * z); smile(c, x, y + 0.7 * z, 1.7 * z, 0.9 * z, open); };

  STYLES.toon.set = (g, s, k, name, { id, draw }) => {
    g.save();
    g.shadowColor = 'rgba(0, 0, 0, 0.6)';
    g.shadowBlur = 10;
    g.fillStyle = INK;
    g.fillRect(-38, -46.4, 76, 46.8);
    g.restore();
    // The film never sits quite straight in the gate. Only just, though.
    const tick = Math.floor(s.time * 12);
    inside(g, P('M-35.4 -43.8H35.4V0H-35.4Z'), () => {
      at(g, 0, (hash(tick, 1) - 0.5) * 0.12, () => draw(g, s, k));
      // Dust, hairs, a scratch down one side, and the lamp flickering.
      const lit = 0.03 + hash(tick, 2) * 0.05;
      g.fillStyle = `rgba(255, 250, 235, ${lit})`;
      g.fillRect(-36, -45, 72, 46);
      const sx = -30 + hash(Math.floor(tick / 9), 3) * 60;
      ink(g, P(`M${sx} -45L${sx + 0.3} 0`), 0.14, 'rgba(255, 252, 240, 0.5)');
      for (let i = 0; i < 4; i++) { if (hash(tick, i + 10) > 0.45) continue; const [x, y] = [-35 + hash(tick, i + 20) * 70, -43 + hash(tick, i + 30) * 42]; g.fillStyle = i % 2 ? 'rgba(255, 252, 240, 0.8)' : 'rgba(20, 16, 24, 0.7)'; g.fill(oval(x, y, 0.2 + hash(tick, i) * 0.35)); }
    });
    at(g, -39, -47, () => lay(g, thing(k, 'frame', 78, 48, (c) => {
      c.translate(39, 47);
      const v = c.createRadialGradient(0, -23, 22, 0, -23, 46);
      v.addColorStop(0, 'rgba(10, 8, 14, 0)');
      v.addColorStop(1, 'rgba(10, 8, 14, 0.7)');
      c.fillStyle = v;
      c.fillRect(-35.4, -43.8, 70.8, 43.8);
      const edge = new Path2D();
      edge.rect(-38.6, -46.8, 77.2, 47.8);
      edge.addPath(P('M-30 -43.8H30Q35.2 -43.8 35.2 -38.6V-5Q35.2 -0.2 30 -0.2H-30Q-35.2 -0.2 -35.2 -5V-38.6Q-35.2 -43.8 -30 -43.8Z'));
      c.fillStyle = '#1b181f';
      c.fill(edge, 'evenodd');
      ink(c, P('M-30 -44.4H30Q35.9 -44.4 35.9 -38.6V-5Q35.9 0.3 30 0.3H-30Q-35.9 0.3 -35.9 -5V-38.6Q-35.9 -44.4 -30 -44.4Z'), 0.4, CREAM);
      // Sprocket holes.
      c.fillStyle = CREAM;
      for (let i = 0; i < 12; i++) for (const x of [-37.9, 36.7]) c.fill(P(`M${x} ${-44.6 + i * 3.9}h1.2v1.9h-1.2Z`));
    })));
    at(g, -25, -50, () => lay(g, thing(k, `label.${name}`, 50, 10, (c) => {
      c.font = 'bold italic 4px Georgia, "Times New Roman", serif';
      const w = Math.min(40, c.measureText(name).width + 7);
      const [a, b] = [25 - w / 2, 25 + w / 2];
      cel(c, `M${a} 2H${b}L${b + 1.6} 5L${b} 8H${a}L${a - 1.6} 5Z`, CREAM, { w: 0.7, shade: 0 });
      ink(c, P(`M${a + 1} 2.9H${b - 1}M${a + 1} 7.1H${b - 1}`), 0.25, INK);
      c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(name, 25, 5.2, 38);
    })));
  };
  const scene = (id, draw) => (BODIES[`body.${id}`].scene = { id, draw });

  const tree = (k) => thing(k, 'tree', 20, 32, (c) => {
    cel(c, 'M8 31.6C9 24 8 20 7.6 17H12.4C12 20 11 24 12.4 31.6Z', DIM, { w: 0.7, shade: 0 });
    cel(c, 'M4 17C-1 16 0 9 4 8.6C4 2 14 -0.6 16 6C21 7 20.6 16 16 16.6C13 20 7 20 4 17Z', GREY, { w: 0.8, box: [0, 0, 20, 19] });
    face(c, 10, 10.4, 1.7);
  });

  scene('jalopy', (g, s, k) => {
    putBack(g, back(k, 'noon', ['#8f897f', '#c9c2b3', '#ebe5d6']));
    at(g, 20, -34, () => { g.rotate(Math.sin(s.time * 3.2) * 0.12); g.scale(1 + Math.sin(s.time * 6.4) * 0.03, 1); g.translate(-10, -10); lay(g, thing(k, 'sunface', 20, 20, (c) => { for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; cel(c, `M${10 + Math.cos(a - 0.18) * 6.6} ${10 + Math.sin(a - 0.18) * 6.6}L${10 + Math.cos(a) * 9.6} ${10 + Math.sin(a) * 9.6}L${10 + Math.cos(a + 0.18) * 6.6} ${10 + Math.sin(a + 0.18) * 6.6}Z`, WHITE, { w: 0.45, shade: 0 }); } cel(c, oval(10, 10, 6.2), WHITE, { w: 0.6, shade: 0 }); face(c, 10, 9.6, 1.7, 0.7); })); });
    for (const [i, y] of [[0, -40], [1, -34], [2, -38]]) at(g, -50 + wrap(i * 34 - s.dist * 0.1 - s.time, 100), y, () => lay(g, cloud(k)));
    roll(g, land(k, 'hillsfar', 66, 22, [6, 2, 7, 3], '#b4ada0'), 66, -22, s.dist * 0.2);
    // Telegraph poles, hopping.
    scenery(g, s.dist * 0.4, 96, 4, (x, i) => dance(g, x, -8, s, i, thing(k, 'pole', 12, 22, (c) => { ink(c, P('M6 22V2M1.4 4.6H10.6M2.6 8H9.4'), 1.3, DARK); for (const q of [1.6, 10.4]) { c.fillStyle = CREAM; c.fill(oval(q, 3.6, 0.8)); } }), [6, 22], 0.6));
    roll(g, land(k, 'hillsnear', 52, 14, [4, 1, 5, 2], '#8d867b'), 52, -14, s.dist * 0.5);
    scenery(g, s.dist * 0.68, 100, 5, (x, i) => dance(g, x, -2 + (i % 2) * 1.4, s, i * 1.7, tree(k), [10, 31]));
    roll(g, land(k, 'lane', 44, 6, [1.6, 2.2, 1.2, 2.4], '#d8d1c1', (c) => { for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(60, 54, 58, 0.5)'; c.fill(oval(3 + i * 7.4, 4 + (i % 2), 1, 0.4)); } }), 44, -4.6, s.dist);
  });

  scene('gramophone', (g, s, k) => {
    putBack(g, back(k, 'parlour', ['#6e6861', '#a39c90', '#c4bcad'], (c) => { c.fillStyle = 'rgba(255, 252, 240, 0.12)'; for (let i = -9; i < 10; i++) for (let j = 0; j < 8; j++) c.fill(P(starry(1.1), 0), 'nonzero'), at(c, i * 4 + (j % 2) * 2, -42 + j * 5, () => { c.fill(P(starry(1.1))); }); }));
    const frame = thing(k, 'portrait', 18, 20, (c) => { cel(c, 'M1 1H17V19H1Z', DARK, { w: 0.7, shade: 0 }); cel(c, oval(9, 10, 6, 7.4), PALE, { w: 0.5, shade: 0 }); face(c, 9, 9.6, 1.5, 0); ink(c, P('M4.6 5.6Q9 1 13.4 5.6'), 1.4, INK); });
    scenery(g, s.dist * 0.25, 108, 4, (x, i) => at(g, x, -41, () => { g.rotate(Math.sin(s.time * 3.2 + i) * 0.1); g.translate(-9, 0); lay(g, frame); }));
    const lamp = thing(k, 'lamp', 20, 36, (c) => { ink(c, P('M10 12V33'), 1.5, INK); cel(c, 'M5 35Q10 31 15 35Z', DARK, { w: 0.6, shade: 0 }); cel(c, 'M5.6 1H14.4L19 13.4H1Z', WHITE, { w: 0.8, box: [1, 1, 18, 13] }); face(c, 10, 8, 1.7); for (let i = 0; i < 6; i++) ink(c, P(`M${2.4 + i * 3} 13.6v2`), 0.5, INK); });
    const chair = thing(k, 'armchair', 28, 26, (c) => { cel(c, 'M4 20V7C4 0 24 0 24 7V20Z', GREY, { box: [4, 1, 20, 19] }); for (const d of ['M0.6 11C0.6 7 7 7 7 11V23H0.6Z', 'M21 11C21 7 27.4 7 27.4 11V23H21Z']) cel(c, d, DIM, { shade: 0 }); cel(c, 'M6 15H22V21H6Z', PALE, { w: 0.7, shade: 0 }); face(c, 14, 7.6, 1.8, 0.8); ink(c, P('M3 23V25.6M25 23V25.6'), 1.6, INK); });
    const vase = thing(k, 'fern', 24, 34, (c) => { for (let i = -3; i <= 3; i++) { ink(c, P(`M12 20Q${12 + i * 3} ${8 + Math.abs(i)} ${12 + i * 3.6} ${6 + Math.abs(i) * 4}`), 1.2, INK); for (let q = 0.3; q < 1; q += 0.16) cel(c, oval(12 + i * 3.4 * q, 20 - (14 - Math.abs(i) * 4) * q, 1.4, 0.7, i), GREY, { w: 0.25, shade: 0 }); } cel(c, 'M7 20H17L15 33H9Z', PALE, { w: 0.8, shade: 0 }); });
    scenery(g, s.dist * 0.6, 114, 5, (x, i) => { const [img, o] = [[lamp, [10, 35]], [chair, [14, 26]], [vase, [12, 33]], [lamp, [10, 35]], [chair, [14, 26]]][i]; dance(g, x, -4, s, i * 1.3, img, o, 0.9); });
    roll(g, land(k, 'boards', 40, 7, [2, 2, 2, 2], '#8d867b', (c) => { for (let i = 0; i < 5; i++) ink(c, P(`M${i * 8} 2L${i * 8 - 3} 9`), 0.3, 'rgba(23, 20, 26, 0.6)'); }), 40, -5, s.dist);
  });

  const tower = (k, i) => thing(k, `tower${i}`, 22, 40, (c) => {
    const w = [14, 18, 12][i];
    const x = 11 - w / 2;
    const d = [`M${x} 40V10H${x + 3}V5H${11 - 1.5}V0H${11 + 1.5}V5H${x + w - 3}V10H${x + w}V40Z`, `M${x} 40V8L11 1L${x + w} 8V40Z`, `M${x} 40V6Q11 -2 ${x + w} 6V40Z`][i];
    cel(c, d, [GREY, PALE, DIM][i], { w: 0.7, box: [x, 0, w, 40], shade: 0.2 });
    for (let y = 21; y < 38; y += 4) for (let q = x + 2; q < x + w - 2; q += 3.2) { c.fillStyle = hash(q, y) > 0.4 ? CREAM : INK; c.fillRect(q, y, 1.7, 2.3); }
    face(c, 11, 14, 1.7, 0.4);
  });
  scene('steamshovel', (g, s, k) => {
    putBack(g, back(k, 'city', ['#7b746b', '#bab2a4', '#e6dfcf'], (c) => { for (let i = 0; i < 15; i++) { const h = 9 + hash(i, 2) * 14; c.fillStyle = 'rgba(80, 74, 72, 0.4)'; c.fillRect(-38 + i * 5.2, -h - 6, 4.8, h + 6); } }));
    at(g, -46 + wrap(30 - s.dist * 0.1 - s.time, 92), -41, () => lay(g, cloud(k)));
    scenery(g, s.dist * 0.3, 104, 5, (x, i) => dance(g, x, 0, s, i * 1.1, tower(k, i % 3), [11, 40], 0.7));
    // Someone's walking a girder. Everyone's watching.
    const beam = thing(k, 'girder', 34, 7, (c) => { cel(c, 'M0 1H34V6H0Z', DARK, { w: 0.6, shade: 0 }); for (let i = 0; i < 6; i++) ink(c, P(`M${1 + i * 5.6} 5.6L${3.8 + i * 5.6} 1.4L${6.6 + i * 5.6} 5.6`), 0.55, GREY); });
    const bx = -60 + wrap(s.time * 6 - s.dist * 0.4, 120);
    at(g, bx, -31 + Math.sin(s.time * 1.6) * 1.5, () => { ink(g, P('M0 0L10 -16L20 0M10 -16V-30'), 0.4, INK); at(g, -7, 0, () => lay(g, beam)); });
    roll(g, land(k, 'dirtfar', 40, 12, [5, 1, 6, 3], '#a39c90'), 40, -11, s.dist * 0.6);
    scenery(g, s.dist * 0.8, 88, 3, (x) => at(g, x, -9, () => lay(g, thing(k, 'barrier', 16, 9, (c) => { ink(c, P('M3 3V9M13 3V9'), 1, INK); cel(c, 'M0 1H16V5H0Z', CREAM, { w: 0.5, shade: 0 }); c.fillStyle = INK; for (let i = 0; i < 4; i++) c.fill(P(`M${1 + i * 4} 5L${3 + i * 4} 1h1.6L${2.6 + i * 4} 5Z`)); }))));
    roll(g, land(k, 'dirt', 36, 7, [2, 3.4, 1.6, 3], '#6a655f'), 36, -5, s.dist);
  });

  scene('cuckooclock', (g, s, k) => {
    putBack(g, back(k, 'alps', ['#8f897f', '#cfc8b9', '#f0eada']));
    const peak = (i) => thing(k, `peak${i}`, 40, 32, (c) => { cel(c, 'M0 32L17 3Q20 -1 23 3L40 32Z', GREY, { w: 0.8, box: [0, 0, 40, 32] }); cel(c, 'M11 13.4L17 3Q20 -1 23 3L29 13.4L25 11.4L22 15L18.4 11.4L15 15Z', WHITE, { w: 0.5, shade: 0 }); face(c, 20, 21, 2.3, i * 0.5); });
    scenery(g, s.dist * 0.18, 108, 3, (x, i) => dance(g, x, 0, s, i * 2, peak(i % 2), [20, 32], 0.5));
    for (const [i, y] of [[0, -40], [1, -33]]) at(g, -50 + wrap(i * 50 - s.dist * 0.1 - s.time, 100), y, () => lay(g, cloud(k)));
    roll(g, land(k, 'alpfar', 50, 14, [5, 1, 6, 2], '#a39c90'), 50, -14, s.dist * 0.4);
    const pine = thing(k, 'pine', 14, 24, (c) => { ink(c, P('M7 18V24'), 1.6, INK); cel(c, 'M7 0L11 7H9L13 14H10L14 20H0L4 14H1L5 7H3Z', DIM, { w: 0.7, box: [0, 0, 14, 20] }); });
    const chalet = thing(k, 'chalet', 24, 20, (c) => { cel(c, 'M3 8H21V20H3Z', PALE, { w: 0.7, shade: 0 }); cel(c, 'M12 -0.6L25 8.6L23 11L12 4L1 11L-1 8.6Z', DARK, { w: 0.6, shade: 0 }); for (const x of [6, 15]) { cel(c, `M${x} 11H${x + 3.4}V15H${x}Z`, INK, { w: 0.3, shade: 0 }); } cel(c, 'M10.4 13H13.6V20H10.4Z', DIM, { w: 0.4, shade: 0 }); });
    scenery(g, s.dist * 0.6, 108, 6, (x, i) => (i % 3 ? dance(g, x, -5, s, i, pine, [7, 24]) : at(g, x - 12, -24, () => lay(g, chalet))));
    // Yodelling, by the look of it.
    for (let i = 0; i < 3; i++) { const q = wrap(s.time * 0.35 + i / 3, 1); g.save(); g.globalAlpha *= Math.min(1, (1 - q) * 3, q * 5); note(g, -26 + i * 24 + q * 6, -20 - q * 18, 0.8, i % 2, Math.sin(s.time * 4 + i) * 0.3); g.restore(); }
    roll(g, land(k, 'alp', 44, 7, [2, 3.4, 1.4, 3], '#8d867b'), 44, -5.6, s.dist);
  });

  const grave = (k, i) => thing(k, `grave${i}`, 16, 20, (c) => { cel(c, ['M2 20V7C2 -0.6 14 -0.6 14 7V20Z', 'M2 20V4L8 0L14 4V20Z', 'M5.6 20V11H1V6.6H5.6V1H10.4V6.6H15V11H10.4V20Z'][i], [PALE, GREY, PALE][i], { w: 0.8, box: [1, 0, 14, 20] }); if (i < 2) face(c, 8, 8.4, 1.6, i); });
  scene('bonerattler', (g, s, k) => {
    putBack(g, back(k, 'midnight', ['#1c1920', '#3a363e', '#6a655f'], (c) => { const r = rng(5); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255, 252, 240, ${0.3 + r() * 0.6})`; c.fill(oval(-36 + r() * 72, -43 + r() * 28, 0.15 + r() * 0.3)); } }));
    at(g, 16, -31, () => lay(g, thing(k, 'fullmoon', 1, 1, (c) => { const h = c.createRadialGradient(0, 0, 6, 0, 0, 9); h.addColorStop(0, 'rgba(255, 252, 240, 0.4)'); h.addColorStop(1, 'rgba(255, 252, 240, 0)'); c.fillStyle = h; c.fill(oval(0, 0, 9)); cel(c, oval(0, 0, 6.6), WHITE, { w: 0.5, shade: 0 }); for (const [x, y, r] of [[-2, -2, 1.2], [2.4, 1, 1.5], [-1.4, 3, 0.8]]) { c.fillStyle = 'rgba(120, 112, 104, 0.4)'; c.fill(oval(x, y, r)); } })));
    for (let i = 0; i < 4; i++) { const f = Math.sin(s.time * 15 + i * 2); at(g, -44 + wrap(i * 23 + s.time * (6 + i) - s.dist * 0.15, 88), -37 + i * 4 + Math.sin(s.time * 2 + i) * 2, () => { const d = `M0 1Q-2 ${-2 - f} -5 ${-1 - f * 2}Q-4 1 -2 1.4Q-1 3 0 2.4Q1 3 2 1.4Q4 1 5 ${-1 - f * 2}Q2 ${-2 - f} 0 1Z`; ink(g, P(d), 0.6, 'rgba(255, 252, 240, 0.35)'); g.fillStyle = INK; g.fill(P(d)); }); }
    const bare = thing(k, 'bare', 28, 38, (c) => { for (const [d, w] of [['M14 38C15 28 13 22 14 14', 3.4], ['M14 22C9 20 6 16 3 10M14 18C19 16 22 12 25 5M14 14C12 8 13 5 11 0M14 14C17 9 17 5 19 2M5 14L0 13M22 11L27 12', 1.5]]) { ink(c, P(d), w + 0.7, 'rgba(255, 252, 240, 0.4)'); ink(c, P(d), w, INK); } face(c, 14.2, 27, 1.1, 0.8); });
    scenery(g, s.dist * 0.32, 108, 3, (x, i) => dance(g, x, -2, s, i * 2, bare, [14, 38], 0.7));
    roll(g, land(k, 'yardfar', 50, 14, [5, 1, 6, 2], '#4a454a'), 50, -13, s.dist * 0.4);
    scenery(g, s.dist * 0.62, 100, 5, (x, i) => { const hop = Math.abs(Math.sin(s.time * 6.4 + i * 1.57)) * 3; dance(g, x, -4 - hop, s, i, grave(k, i % 3), [8, 20], 1.2); });
    const rail = thing(k, 'railings', 20, 12, (c) => { ink(c, P('M0 4H20M0 10H20'), 0.8, INK); for (let i = 0; i < 5; i++) { ink(c, P(`M${2 + i * 4} 2V12`), 0.9, INK); c.fillStyle = INK; c.fill(P(`M${1 + i * 4} 2.6L${2 + i * 4} -0.4L${3 + i * 4} 2.6Z`)); } });
    roll(g, rail, 20, -10.6, s.dist * 0.85);
    roll(g, land(k, 'yard', 44, 6, [1.4, 2.6, 1, 2.4], '#2a262d'), 44, -4.6, s.dist);
  });

  scene('papermoon', (g, s, k) => {
    putBack(g, back(k, 'evening', ['#1c1920', '#48434a', '#8d867b'], (c) => { const r = rng(8); for (let i = 0; i < 46; i++) { c.fillStyle = `rgba(255, 252, 240, ${0.3 + r() * 0.6})`; c.fill(oval(-36 + r() * 72, -43 + r() * 34, 0.15 + r() * 0.3)); } }));
    for (let i = 0; i < 9; i++) { const x = -46 + wrap(i * 10.6 - s.dist * 0.16, 95); const y = -40 + hash(i, 4) * 17; const w = Math.sin(s.time * 2 + i) * 1.2; ink(g, P(`M${x} -46L${x + w} ${y}`), 0.2, 'rgba(255, 252, 240, 0.6)'); at(g, x + w, y, () => { g.rotate(w * 0.15); g.translate(-4, -4); lay(g, thing(k, `hung${i % 3}`, 8, 8, (c) => { c.translate(4, 4); cel(c, starry(2.4 + (i % 3) * 0.7, 0.5), WHITE, { w: 0.4, shade: 0 }); })); }); }
    // The town, asleep. Mostly.
    const house = (i) => thing(k, `row${i}`, 18, 30, (c) => { cel(c, [`M1 30V10L9 2L17 10V30Z`, 'M1 30V6H17V30Z', 'M1 30V12Q9 0 17 12V30Z'][i], [DARK, DIM, DARK][i], { w: 0.6, shade: 0 }); for (const [x, y] of [[4, 14], [10.6, 14], [4, 21.6], [10.6, 21.6]]) { c.fillStyle = hash(x + i, y) > 0.5 ? CREAM : INK; c.fillRect(x, y, 3.4, 4.4); ink(c, P(`M${x + 1.7} ${y}v4.4M${x} ${y + 2.2}h3.4`), 0.3, INK); } if (i === 1) cel(c, 'M12 6V2H15V6Z', GREY, { w: 0.5, shade: 0 }); });
    scenery(g, s.dist * 0.4, 102, 6, (x, i) => dance(g, x, 2, s, i * 1.9, house(i % 3), [9, 30], 0.35));
    for (const [i, y, z] of [[0, -13, 1.2], [1, -9, 1.5], [2, -14, 1]]) at(g, -56 + wrap(i * 38 - s.dist * 0.6 - s.time * 2, 112), y, () => { g.scale(z, z); lay(g, cloud(k, PALE, 'dusk')); });
    roll(g, thing(k, 'cloudfloor', 34, 12, (c) => { c.beginPath(); c.rect(0, -9, 34, 21); c.clip(); for (let i = -1; i < 5; i++) { const p = oval(i * 8.5 + 3, 8, 6.4, 6 - (i & 1)); c.fillStyle = i & 1 ? PALE : WHITE; c.fill(p); ink(c, P(`M${i * 8.5 - 2} 5A6.4 6 0 0 1 ${i * 8.5 + 6} 3.4`), 0.5, 'rgba(23, 20, 26, 0.5)'); } }), 34, -8, s.dist);
  });

  scene('bigband', (g, s, k) => {
    putBack(g, back(k, 'ballroom', ['#2a262d', '#6a655f', '#a39c90'], (c) => { for (let i = 0; i < 16; i++) { const a = Math.PI + (i / 16) * Math.PI; c.fillStyle = i % 2 ? 'rgba(255, 252, 240, 0.16)' : 'rgba(23, 20, 26, 0.18)'; c.beginPath(); c.moveTo(0, -4); c.lineTo(Math.cos(a) * 70, -4 + Math.sin(a) * 70); c.lineTo(Math.cos(a + 0.2) * 70, -4 + Math.sin(a + 0.2) * 70); c.fill(); } }));
    for (let i = 0; i < 10; i++) { const x = -45 + wrap(i * 9 - s.dist * 0.2, 90); g.fillStyle = `rgba(255, 252, 240, ${0.3 + 0.5 * Math.abs(Math.sin(s.time * 3 + i))})`; g.fill(oval(x, -40 + Math.sin(i * 0.9) * 2, 1.1)); }
    const palm = thing(k, 'palm', 30, 40, (c) => { ink(c, P('M15 40C17 30 15 20 15 13'), 3, INK); ink(c, P('M15 40C17 30 15 20 15 13'), 1.8, GREY); for (let i = 0; i < 7; i++) { const a = Math.PI * (1.08 + i * 0.14); const [x, y] = [15 + Math.cos(a) * 14, 12 + Math.sin(a) * 9 + Math.abs(i - 3) * 2.4]; cel(c, `M15 13Q${(15 + x) / 2} ${y - 5} ${x} ${y}Q${(15 + x) / 2} ${y - 0.4} 15 13Z`, i % 2 ? DIM : GREY, { w: 0.5, shade: 0 }); } });
    scenery(g, s.dist * 0.36, 112, 4, (x, i) => dance(g, x, -1, s, i * 1.7, palm, [15, 40], 0.7));
    // Couples, in top hats and out of time.
    const pair = (i) => thing(k, `pair${i}`, 20, 24, (c) => { c.fillStyle = 'rgba(23, 20, 26, 0.9)'; c.fill(P('M6 8C9 8 9.6 13 9 17L8.4 23.6H6.6L6 18L5 23.6H3.2L3.4 14C3 10 4 8 6 8Z')); c.fill(oval(6, 5.6, 2.2, 2.6)); c.fill(P('M3.2 4.4H8.8V3.4H7.8V-0.6H4.2V3.4H3.2Z')); c.fillStyle = 'rgba(250, 245, 232, 0.92)'; c.fill(P('M13.4 8C16 8 15.6 12 15 13.4L19 22.6H9.6L12 13.4C11 11 11.4 8 13.4 8Z')); c.fill(oval(13.4, 5.6, 2, 2.4)); ink(c, P('M7.6 10.4Q10 8 12 10.4M8 9Q10.4 5 13 9'), 1, INK); });
    scenery(g, s.dist * 0.6, 96, 5, (x, i) => at(g, x, -4 - Math.abs(Math.sin(s.time * 6.4 + i)) * 1.4, () => { g.scale(Math.sin(s.time * 1.6 + i * 1.4) > 0 ? 1 : -1, 1); g.rotate(Math.sin(s.time * 3.2 + i) * 0.14); g.translate(-10, -23.6); lay(g, pair(0)); }));
    roll(g, thing(k, 'dancefloor', 24, 8, (c) => { c.fillStyle = CREAM; c.fillRect(0, 0, 24, 8); c.fillStyle = '#4a454a'; for (const [a, b, y0, y1] of [[0, 6, 0, 2.6], [12, 18, 0, 2.6]]) c.fill(P(`M${a} ${y0}H${b}L${b - 1.6} ${y1}H${a - 1.6}Z`)); for (const x of [4.4, 16.4]) c.fill(P(`M${x} 2.6H${x + 6}L${x + 3.4} 8H${x - 2.6}Z`)); }), 24, -7, s.dist);
  });

  scene('bigtop', (g, s, k) => {
    putBack(g, back(k, 'fairnight', ['#2a262d', '#5c5850', '#b0a99c']));
    // Searchlights, a wheel, tents, and one elephant who isn't in the parade.
    for (const [x, o] of [[-22, 0], [24, 2]]) { const a = Math.sin(s.time * 0.8 + o) * 0.5; g.fillStyle = 'rgba(255, 252, 240, 0.16)'; g.beginPath(); g.moveTo(x, -4); g.lineTo(x + Math.sin(a - 0.13) * 60, -4 - Math.cos(a - 0.13) * 60); g.lineTo(x + Math.sin(a + 0.13) * 60, -4 - Math.cos(a + 0.13) * 60); g.fill(); }
    const wx = -52 + wrap(70 - s.dist * 0.22, 104);
    at(g, wx, -20, () => { ink(g, P('M0 0L-8 20M0 0L8 20'), 1.3, INK); g.save(); g.rotate(s.time * 0.5); g.translate(-17, -17); lay(g, thing(k, 'wheel', 34, 34, (c) => { ink(c, oval(17, 17, 14), 1.7, INK); ink(c, oval(17, 17, 14), 0.6, PALE); ink(c, oval(17, 17, 9), 0.6, INK); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; ink(c, P(`M17 17L${17 + Math.cos(a) * 14} ${17 + Math.sin(a) * 14}`), 0.6, INK); } })); g.restore(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + s.time * 0.5; cel(g, `M${Math.cos(a) * 14 - 2} ${Math.sin(a) * 14}h4l-0.6 2.6h-2.8Z`, i % 2 ? CREAM : DIM, { w: 0.4, shade: 0 }); } });
    const booth = (i) => thing(k, `booth${i}`, 26, 26, (c) => { cel(c, 'M3 12H23V26H3Z', PALE, { w: 0.7, shade: 0 }); c.fillStyle = INK; for (let q = 0; q < 4; q++) c.fillRect(4.4 + q * 5, 12, 2.4, 14); cel(c, 'M13 0Q16 8 26 12H0Q10 8 13 0Z', i ? CREAM : DIM, { w: 0.7, shade: 0 }); inside(c, P('M13 0Q16 8 26 12H0Q10 8 13 0Z'), () => { c.fillStyle = INK; for (let q = -2; q < 3; q += 2) c.fill(P(`M13 0L${13 + q * 5.2 - 2.6} 13H${13 + q * 5.2 + 2.6}Z`)); }); });
    scenery(g, s.dist * 0.5, 104, 4, (x, i) => dance(g, x, -3, s, i, booth(i % 2), [13, 26], 0.4));
    const jumbo = thing(k, 'jumbo', 26, 22, (c) => { cel(c, 'M3 9C5 2 16 2 19 6V21H15V15H9V21H4.6Z', GREY, { w: 0.8, box: [2, 2, 18, 20] }); cel(c, 'M15 4C20 0 26 3 25 9C24.6 12 26 15 24 18C22.6 18 22 16 22.4 12.6C19 13 15 10 15 4Z', GREY, { w: 0.8, shade: 0 }); cel(c, 'M15.4 4.4C11 3 10 10 14 12C17 11 17 7 15.4 4.4Z', PALE, { w: 0.6, shade: 0 }); pie(c, 20.6, 5.8, 1.2, 1.7); });
    scenery(g, s.dist * 0.72, 110, 2, (x, i) => dance(g, x, -3, s, i * 2, jumbo, [12, 22], 1.1));
    // Bunting along the top.
    ink(g, P('M-37 -42Q-18 -34 0 -41Q18 -34 37 -42'), 0.5, INK);
    for (let i = 0; i < 18; i++) { const x = -36 + i * 4.2; const q = Math.abs((wrap(x + 37, 37) / 37) * 2 - 1); cel(g, `M${x - 1.5} ${-37.8 - q * q * 3.6}h3l-1.5 3.6Z`, i % 2 ? CREAM : DARK, { w: 0.3, shade: 0 }); }
    roll(g, land(k, 'sawdust', 44, 6, [1.6, 2.2, 1.2, 2.4], '#c4bcad'), 44, -4.8, s.dist);
  });
  void hose; void glove; void bone; void DARK;
  Object.assign(Styles.toon, { cloud, land, roll, dance, face, grave, tower });
})();
