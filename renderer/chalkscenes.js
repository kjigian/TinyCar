// Scenery for the chalk cars: a framed board each, drawn on by whoever had the chalk.
// Same rules as the scenes in moreskins.js: 0,0 is the road under the middle of the car, y goes up to -44.
(() => {
  const { P, oval, ink, inside, hash, rng, wrap, scenery, TAU, at } = Styles.tools;
  const { STYLES, BODIES, baked, lay } = Styles;
  const { WHITE, YELLOW, PINK, BLUE, GREEN, ORANGE, LILAC, SLATE, DEEP, NIGHT, PASTEL, HAND, line, slate, rub, sketch, word, drawn, cut, star, arrow, cross, chalk, eraser, twinkle, trace, stick } = Styles.chalk;

  const thing = (k, id, w, h, draw, amount) => cut(`thing.${id}`, w, h, k, draw, 0, amount);
  // The board: last week's lesson, mostly wiped off.
  const back = (k, id, [a, b], more) => baked(`chalk.back.${id}`, 74, 44, k, (c) => {
    c.translate(37, 44);
    const f = c.createLinearGradient(0, -44, 0, 0);
    f.addColorStop(0, a); f.addColorStop(1, b);
    c.fillStyle = f;
    c.fillRect(-37, -44, 74, 44);
    const r = rng(id.length * 7 + id.charCodeAt(0));
    c.lineCap = 'round';
    for (let i = 0; i < 16; i++) { const [x, y] = [-36 + r() * 72, -42 + r() * 40]; ink(c, P(`M${x} ${y}q${6 + r() * 10} ${-5 + r() * 10} ${14 + r() * 18} ${-3 + r() * 6}`), 3 + r() * 5, `rgba(236, 242, 238, ${0.015 + r() * 0.028})`); }
    if (more) drawn(c, 0, more, 0.7);
  });
  const putBack = (g, img) => at(g, -37, -44, () => lay(g, img));
  const roll = (g, img, w, y, offset) => { for (let x = -37 - wrap(offset, w); x < 38; x += w) at(g, x, y, () => lay(g, img)); };
  const strip = (k, id, w, h, draw) => baked(`chalk.strip.${id}`, w, h, k, (c) => { c.beginPath(); c.rect(0, -9, w, h + 18); c.clip(); drawn(c, 0, draw, 0.5); });
  const put = (g, img, x, y, turn = 0, [ox, oy] = [0, 0], z = 1) => at(g, x, y, () => { if (turn) g.rotate(turn); if (z !== 1) g.scale(z, z); g.translate(-ox, -oy); lay(g, img); });
  const cloud = (k, color = WHITE) => thing(k, `cloud.${color}`, 20, 10, (c) => { rub(c, 'M3 9C-1 9 0 4 4 4.6C5 0 11 0 12 3.4C16 1.6 20 5 17 9Z', color, 0.3); line(c, 'M3 9C-1 9 0 4 4 4.6C5 0 11 0 12 3.4C16 1.6 20 5 17 9Z', 0.7, color); });

  STYLES.chalk.set = (g, s, k, name, { id, draw, outside }) => {
    g.save();
    g.shadowColor = 'rgba(0, 0, 0, 0.55)';
    g.shadowBlur = 10;
    g.shadowOffsetY = 3;
    g.fillStyle = '#7a4a28';
    g.fillRect(-38, -46.4, 76, 46.8);
    g.restore();
    inside(g, P('M-35.6 -44H35.6V0H-35.6Z'), () => draw(g, s, k));
    at(g, -39, -47, () => lay(g, baked(`chalk.frame.${outside ? 'out' : 'in'}`, 78, 48, k, (c) => {
      c.translate(39, 47);
      const edge = new Path2D();
      edge.rect(-38.4, -46.8, 76.8, 47.6);
      edge.rect(-35.4, -43.8, 70.8, 43.6);
      const [dark, mid, lit] = ['#5c3419', '#a9703c', '#d9a467'];
      c.save(); c.shadowColor = 'rgba(0, 0, 0, 0.7)'; c.shadowBlur = 5; c.shadowOffsetY = 2; c.fillStyle = mid; c.fill(edge, 'evenodd'); c.restore();
      c.save(); c.clip(edge, 'evenodd');
      const r = rng(8);
      for (let i = 0; i < 70; i++) { const h = r() > 0.35; const [x, y] = [-38 + r() * 76, r() > 0.5 ? -46.6 + r() * 2.8 : r() * 0.8 - 0.3]; ink(c, P(h ? `M${x} ${y}q4 ${r() - 0.5} ${6 + r() * 12} 0` : `M${r() > 0.5 ? -38 + r() * 2.4 : 35.8 + r() * 2.4} ${-44 + r() * 40}v${4 + r() * 8}`), 0.16 + r() * 0.2, r() > 0.5 ? 'rgba(92, 52, 25, 0.5)' : 'rgba(233, 186, 128, 0.5)'); }
      c.restore();
      ink(c, P('M-38 -46.4H38'), 0.5, lit); ink(c, P('M-38 -46.4V0.4'), 0.4, lit);
      ink(c, P('M-35.4 -43.8H35.4V-0.2H-35.4Z'), 0.5, dark); ink(c, P('M-38.4 -46.8H38.4V0.8H-38.4Z'), 0.5, dark);
      for (const [x, y] of [[-38.4, -46.8], [35.4, -46.8], [-38.4, -3], [35.4, -3]]) ink(c, P(`M${x} ${y}L${x + 3} ${y + 3}`), 0.3, dark);
      // Chalk on the ledge.
      for (const [x, color] of [[-32, WHITE], [-26.4, PINK], [23, BLUE], [28, YELLOW]]) { ink(c, P(`M${x} 0.2h4`), 1.5, dark); ink(c, P(`M${x} 0h4`), 1.1, color); }
      at(c, -16, -0.9, () => eraser(c, 0.5));
    })));
    at(g, -25, -50.4, () => lay(g, baked(`chalk.label.${name}`, 50, 10, k, (c) => {
      c.font = `bold 4.2px ${HAND}`;
      const w = Math.min(42, c.measureText(name).width + 6);
      const d = P(`M${25 - w / 2} 1.8H${25 + w / 2}V8.6H${25 - w / 2}Z`);
      ink(c, P(`M${25 - w / 2 + 3} 1.6L${25 - w / 2 + 5} -0.6M${25 + w / 2 - 3} 1.6L${25 + w / 2 - 5} -0.6`), 0.4, '#e8d8b8');
      ink(c, d, 2, '#5c3419'); ink(c, d, 1.3, '#c98f52');
      c.fillStyle = DEEP; c.fill(d);
      drawn(c, 0, (q) => word(q, name, 25, 5.4, 4.2, WHITE, { max: 38 }), 0.4);
    })));
  };
  const scene = (id, draw, more) => (BODIES[`body.${id}`].scene = { id, draw, ...more });
  const GREENS = ['#2a3f3a', '#35504a'];

  scene('doodle', (g, s, k) => {
    putBack(g, back(k, 'kid', GREENS));
    put(g, thing(k, 'cornersun', 18, 18, (c) => { rub(c, 'M18 0V13C10 13 5 8 5 0Z', YELLOW, 0.6); line(c, 'M18 13C10 13 5 8 5 0', 1.1, YELLOW); for (const d of ['M3.6 4.4L0 6M6 9.6L3 13M10.6 13.4L9 17.4M15.6 14.4L15.6 18']) line(c, d, 1, YELLOW); for (const x of [11, 15]) line(c, `M${x} 4v1.6`, 1, DEEP); line(c, 'M10.4 7.6Q13 10.4 16 7.6', 0.8, DEEP); }), 18, -44.6);
    for (const [i, y] of [[0, -41], [1, -34], [2, -39]]) put(g, cloud(k, i === 1 ? BLUE : WHITE), -48 + wrap(i * 33 - s.dist * 0.12 - s.time, 96), y);
    // A V is a bird. Everyone agrees.
    for (let i = 0; i < 3; i++) { const f = Math.sin(s.time * 6 + i) * 1.1; const x = -42 + wrap(i * 26 + s.time * 4 - s.dist * 0.2, 84); line(g, `M${x - 2.4} ${-32 + i * 3 - f}L${x} ${-30.4 + i * 3}L${x + 2.4} ${-32 + i * 3 - f}`, 0.7, WHITE); }
    const house = (i) => thing(k, `house${i}`, 20, 26, (c) => { const col = [PINK, BLUE, ORANGE][i]; sketch(c, 'M2 11H18V26H2Z', WHITE, { fill: col, much: 0.35, lines: 2.2, angle: i, out: 0 }); sketch(c, 'M0 11.4L10 2L20 11.4Z', col, { fill: col, much: 0.7, out: 0 }); line(c, 'M8 26V19H12.4V26', 0.8, YELLOW); for (const x of [4, 13]) { line(c, `M${x} 13.6h3.4v3.6h-3.4ZM${x + 1.7} 13.6v3.6M${x} 15.4h3.4`, 0.5, YELLOW); } line(c, 'M14 5.4V1.6H16.6V8', 0.8, WHITE); });
    scenery(g, s.dist * 0.42, 100, 4, (x, i) => put(g, house(i % 3), x, -7, Math.sin(s.time * 2 + i) * 0.02, [10, 25]));
    const tree = thing(k, 'lolly', 14, 24, (c) => { line(c, 'M6.4 24V13M8.2 24V13', 0.9, ORANGE); rub(c, oval(7, 7.6, 6.4), GREEN, 0.7, 1.8); line(c, oval(7, 7.6, 6.4), 1, GREEN); for (const [x, y] of [[5, 5], [9.4, 7], [6, 10]]) { c.fillStyle = PINK; c.fill(oval(x, y, 0.9)); } });
    const kid = (i) => thing(k, `kid${i}`, 12, 20, (c) => { const col = [YELLOW, PINK, WHITE][i]; line(c, oval(6, 4, 2.9), 0.8, col); line(c, `M6 7V13.4L3.4 19.4M6 13.4L8.6 19.4M1.4 ${i ? 7 : 11}L6 9.4L10.6 ${i === 2 ? 11 : 6.4}`, 0.9, col); line(c, 'M4.8 3.4v0.6M7.2 3.4v0.6M4.4 5Q6 6.6 7.6 5', 0.55, WHITE); if (i === 1) line(c, 'M6 9L2.6 14.6H9.4Z', 0.8, col); });
    scenery(g, s.dist * 0.72, 104, 6, (x, i) => (i % 2 ? put(g, tree, x, -4, 0, [7, 23]) : put(g, kid(i / 2), x, -4 - Math.abs(Math.sin(s.time * 5 + i)) * 2, 0, [6, 19.6])));
    roll(g, strip(k, 'grass', 24, 7, (c) => { rub(c, 'M-4 2H28V9H-4Z', GREEN, 0.5, 1.6); const p = new Path2D(); for (let i = -1; i < 17; i++) { p.moveTo(i * 1.5, 3.4); p.lineTo(i * 1.5 + 0.5, 0.6 + hash(wrap(i, 16), 2)); p.lineTo(i * 1.5 + 1.1, 3.4); } line(c, p, 0.6, GREEN); }), 24, -5, s.dist);
  });

  scene('fossil', (g, s, k) => {
    putBack(g, back(k, 'strata', ['#2f3f42', '#3b3a3c'], (c) => { for (const [y, col, t] of [[-34, GREEN, 'topsoil'], [-22, ORANGE, 'old'], [-11, LILAC, 'very old']]) { c.globalAlpha = 0.55; line(c, `M-38 ${y}Q-20 ${y - 2} 0 ${y}T38 ${y}`, 0.6, col); c.globalAlpha = 0.9; word(c, t, -33.6, y + 2.6, 2.9, col, { align: 'left', bold: false }); } c.globalAlpha = 1; }));
    const FINDS = [
      ['ammonite', 16, 16, (c) => { const p = new Path2D(); for (let i = 0; i < 90; i++) { const a = i * 0.21; const r = 0.4 + i * 0.078; p.lineTo(8 + Math.cos(a) * r, 8 + Math.sin(a) * r); } line(c, p, 0.9, WHITE); for (let i = 40; i < 90; i += 3) { const a = i * 0.21; const r = 0.4 + i * 0.078; line(c, `M${8 + Math.cos(a) * r} ${8 + Math.sin(a) * r}L${8 + Math.cos(a) * (r - 2)} ${8 + Math.sin(a) * (r - 2)}`, 0.4, WHITE); } }],
      ['trilobite', 12, 18, (c) => { line(c, 'M6 1C10 1 11.4 4 11 8C10.6 13 8.4 17 6 17C3.6 17 1.4 13 1 8C0.6 4 2 1 6 1ZM4.4 5V15M7.6 5V15M1.4 5.4Q6 3.6 10.6 5.4', 0.7, WHITE); for (let y = 7; y < 15; y += 1.7) line(c, `M1.8 ${y + 0.6}Q6 ${y - 0.8} 10.2 ${y + 0.6}`, 0.45, WHITE); }],
      ['bigbone', 20, 10, (c) => { line(c, 'M4 6.6C2 9.6 -0.6 7.4 1.4 5.2C-0.8 3.2 2 0.8 4 3.4L16 3.4C18 0.8 20.8 3.2 18.6 5.2C20.6 7.4 18 9.6 16 6.6Z', 0.9, WHITE); rub(c, 'M4 6.6C2 9.6 -0.6 7.4 1.4 5.2C-0.8 3.2 2 0.8 4 3.4L16 3.4C18 0.8 20.8 3.2 18.6 5.2C20.6 7.4 18 9.6 16 6.6Z', WHITE, 0.3); }],
      ['skull', 20, 16, (c) => { line(c, 'M1 8C0 3 5 0.6 9 1.4C13 2 18 4 19.4 7.4L18.6 9.6L10 10L9 12.4H4C2 12 1.4 10 1 8ZM5 13.6L17.6 12.4', 0.9, WHITE); rub(c, 'M1 8C0 3 5 0.6 9 1.4C13 2 18 4 19.4 7.4L18.6 9.6L10 10L9 12.4H4C2 12 1.4 10 1 8Z', WHITE, 0.25); line(c, oval(6, 5.8, 1.7), 0.7, WHITE); for (let x = 11; x < 18.6; x += 1.5) line(c, `M${x} 9.8l0.5 1.8l0.6 -1.8`, 0.5, WHITE); }],
      ['phone', 9, 16, (c) => { line(c, 'M1.4 1H7.6V15H1.4ZM2.6 3H6.4V10H2.6Z', 0.8, WHITE); for (const y of [11.6, 13.2]) line(c, `M3 ${y}h0.2M4.4 ${y}h0.2M5.8 ${y}h0.2`, 0.8, WHITE); }],
    ];
    scenery(g, s.dist * 0.4, 130, 5, (x, i) => { const [id, w, h, d] = FINDS[i]; put(g, thing(k, id, w, h, d), x, [-37, -27, -16, -28, -40][i], [0.2, -0.3, 0.12, -0.08, 0.3][i], [w / 2, 0]); });
    // Whoever's digging has got to about here.
    const digger = -48 + wrap(80 - s.dist * 0.7, 110);
    at(g, digger, -4, () => { const d = Math.sin(s.time * 5); line(g, oval(0, -14, 2.4), 0.8, YELLOW); line(g, 'M-3.6 -15.4H3.6M-2 -15.6Q0 -19.6 2 -15.6', 0.8, YELLOW); line(g, `M0 -11.6V-5L-2.4 0M0 -5L2.6 0M0 -9.6L${5} ${-8 + d * 2}`, 0.9, YELLOW); line(g, `M${3} ${-12 + d * 2}L${8} ${-3 + d * 2}l1.6 2.4l1.4 -3.4Z`, 0.8, WHITE); });
    roll(g, strip(k, 'dig', 30, 7, (c) => { rub(c, 'M-4 1.6Q4 0.6 12 1.8T34 1.4V9H-4Z', ORANGE, 0.36, 1.4, 0.2); line(c, 'M-4 1.8Q4 0.6 12 1.8T34 1.6', 0.8, ORANGE); for (let i = 0; i < 7; i++) line(c, oval(2 + i * 4.2, 4.4 + (i % 3), 0.7, 0.5), 0.4, WHITE); }), 30, -5.4, s.dist);
  });

  scene('cafemenu', (g, s, k) => {
    putBack(g, back(k, 'street', ['#33443f', '#2a3835'], (c) => { c.globalAlpha = 0.35; for (let i = 0; i < 9; i++) { const h = 14 + hash(i, 4) * 14; line(c, `M${-38 + i * 8.6} 0V${-h - 6}L${-34 + i * 8.6} ${-h - 10}L${-30 + i * 8.6} ${-h - 6}V0`, 0.5, WHITE); } c.globalAlpha = 1; }));
    const shop = (i) => thing(k, `shop${i}`, 28, 34, (c) => {
      const col = [PINK, GREEN, YELLOW][i];
      line(c, 'M1 34V6H27V34', 0.9, WHITE); rub(c, 'M1 6H27V34H1Z', WHITE, 0.07);
      word(c, ['TEA', 'CAKE', 'BREAD'][i], 14, 8.8, 4.6, col, { max: 22 });
      for (let n = 0; n < 6; n++) { const x = 0.4 + n * 4.6; const d = `M${x + 0.6} 12.4L${x} 17.6Q${x + 2.3} 20.4 ${x + 4.6} 17.6L${x + 4.4} 12.4Z`; if (n % 2) rub(c, d, col, 0.75); line(c, d, 0.6, n % 2 ? col : WHITE); }
      line(c, 'M4 22H16V31H4ZM18.6 22H24.6V34M18.6 34V22', 0.7, WHITE); line(c, oval(20, 28.6, 0.4), 0.7, YELLOW);
      if (i === 0) line(c, 'M7 25.4H12C12 29 11 30 9.4 30C8 30 7 29 7 25.4ZM12 26Q14.4 26.4 11.6 28.4', 0.7, PINK);
      if (i === 1) { line(c, 'M6.6 30V26H13.4V30M6.6 27.8Q8 29 9.4 27.8T13.4 27.8M10 26V23.6', 0.7, PINK); line(c, oval(10, 23, 0.4), 0.8, YELLOW); }
      if (i === 2) line(c, 'M6 29Q5 25 10 25T14 29ZM8.4 25.6L9.4 28M11 25.4L12 28', 0.7, ORANGE);
    });
    scenery(g, s.dist * 0.42, 105, 3, (x, i) => put(g, shop(i), x, -5, 0, [14, 34]));
    const lamp = thing(k, 'streetlamp', 10, 32, (c) => { line(c, 'M5 32V8M3 32H7M4 20Q5 18.6 6 20', 1, WHITE); line(c, 'M2.4 7.4L3.4 1.6H6.6L7.6 7.4Z', 0.8, YELLOW); rub(c, 'M2.4 7.4L3.4 1.6H6.6L7.6 7.4Z', YELLOW, 0.8); });
    const table = thing(k, 'bistro', 26, 26, (c) => { line(c, 'M13 26V2M2 9Q13 -5 24 9Q21.6 7.4 18.6 9Q16 7.2 13 9Q10 7.2 7.4 9Q4.6 7.4 2 9Z', 0.8, ORANGE); rub(c, 'M2 9Q13 -5 24 9Q13 6 2 9Z', ORANGE, 0.55); line(c, 'M6 17.6H20M13 17.6V26M9.6 26H16.4', 0.9, WHITE); line(c, 'M7.4 14.6H10.6V17.4H7.4ZM15.4 14.6H18.6V17.4H15.4Z', 0.6, WHITE); });
    scenery(g, s.dist * 0.7, 108, 4, (x, i) => (i % 2 ? put(g, lamp, x, -4, 0, [5, 32]) : put(g, table, x, -4, Math.sin(s.time * 2 + i) * 0.015, [13, 26])));
    ink(g, P('M-37 -41Q-24 -36.6 -12 -41T12 -41T37 -41'), 0.4, stick(g, WHITE));
    for (let i = 0; i < 13; i++) { const x = -36 + i * 6; const on = Math.sin(s.time * 2 + i * 2) > -0.5; g.fillStyle = [YELLOW, PINK, BLUE][i % 3]; g.globalAlpha = on ? 1 : 0.4; g.fill(oval(x, -39.4 + Math.sin(i * 1.57) * 1.2, 0.9, 1.2)); g.globalAlpha = 1; }
    roll(g, strip(k, 'cobbles', 24, 7, (c) => { rub(c, 'M-4 1H28V9H-4Z', WHITE, 0.14); for (let j = 0; j < 2; j++) for (let i = -1; i < 7; i++) line(c, `M${i * 4 + j * 2 + 0.6} ${4 + j * 2.6}Q${i * 4 + j * 2 + 2} ${0.8 + j * 2.6} ${i * 4 + j * 2 + 3.6} ${4 + j * 2.6}`, 0.6, WHITE); }), 24, -5.4, s.dist);
  });

  scene('gameplan', (g, s, k) => {
    putBack(g, back(k, 'field', ['#24483a', '#2f5a46'], (c) => { word(c, 'BIG GAME', -21, -39, 5, YELLOW, { max: 26 }); line(c, 'M-34 -35.8Q-21 -37 -8.6 -35.6', 0.6, YELLOW); }));
    // Yard lines, and a plan that covers every possibility.
    scenery(g, s.dist * 0.5, 96, 6, (x, i) => { const y0 = -30; line(g, `M${x + 3} ${y0}L${x - 5} 0`, 0.6, WHITE); word(g, ['10', '20', '30', '40', '50', '40'][i], x + 7, -24, 5, WHITE, { turn: 0 }); });
    line(g, 'M-38 -30H38M-38 -4.4H38', 0.6, WHITE);
    const PLAYS = [['M0 0C3 -8 10 -8 12 -2S20 4 24 -6', [24, -6, -1.1], YELLOW], ['M0 0H9L16 -10', [16, -10, -1], PINK], ['M0 0C8 2 6 -10 14 -10S22 -2 14 -1S4 -4 10 -14', [10, -14, -1.1], BLUE], ['M0 0L8 -9L14 -2L22 -11', [22, -11, -0.9], ORANGE]];
    scenery(g, s.dist * 0.5, 120, 4, (x, i) => {
      const [d, tip, col] = PLAYS[i];
      at(g, x, -9 - (i % 2) * 7, () => {
        const q = wrap(s.time * 0.4 + i * 0.25, 1);
        line(g, oval(-2, 1, 2), 0.9, col);
        trace(g, d, 52, Math.min(1, q * 1.5), 0.85, col);
        if (q > 0.62) { const [a, b, t] = tip; line(g, `M${a - Math.cos(t - 0.6) * 3} ${b - Math.sin(t - 0.6) * 3}L${a} ${b}L${a - Math.cos(t + 0.6) * 3} ${b - Math.sin(t + 0.6) * 3}`, 0.85, col); }
        for (const [cx, cy] of [[9, -5.4], [17, 2]]) line(g, cross(cx + Math.sin(s.time * 3 + i) * 0.6, cy, 1.7), 0.95, WHITE);
      });
    });
    const posts = thing(k, 'posts', 22, 34, (c) => line(c, 'M11 34V20M1 20H21M1 20V1M21 20V1', 1.5, YELLOW));
    at(g, -52 + wrap(84 - s.dist * 0.7, 124), -3, () => put(g, posts, 0, 0, 0, [11, 34]));
    roll(g, strip(k, 'turf', 24, 6, (c) => { rub(c, 'M-4 1.4H28V9H-4Z', GREEN, 0.45, 1.3, 1.4); line(c, 'M-4 1.4H28', 0.9, WHITE); }), 24, -4.6, s.dist);
  });

  const SKY = [
    ['The Spoon', LILAC, [[2, 3], [5, 1], [8, 3], [7, 7], [4, 7], [12, 10], [17, 13]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [3, 5], [5, 6]]],
    ['Big Fish', BLUE, [[2, 2], [2, 11], [6, 6.6], [12, 2], [18, 6.6], [12, 11]], [[0, 2], [1, 2], [2, 3], [3, 4], [4, 5], [5, 2], [0, 1]]],
    ['A Chair', PINK, [[4, 0], [4, 7], [12, 7], [4, 14], [12, 14]], [[0, 1], [1, 2], [1, 3], [2, 4]]],
    ['Probably a Dog', GREEN, [[1, 4], [4, 7], [13, 7], [15, 3], [19, 4], [4, 13], [13, 13]], [[0, 1], [1, 2], [2, 3], [3, 4], [1, 5], [2, 6]]],
  ];
  scene('starchart', (g, s, k) => {
    putBack(g, back(k, 'cosmos', ['#141c3a', '#27356a'], (c) => { const r = rng(6); for (let i = 0; i < 120; i++) { c.globalAlpha = 0.3 + r() * 0.7; c.fillStyle = [WHITE, BLUE, YELLOW][i % 3]; c.fill(oval(-37 + r() * 74, -44 + r() * 42, 0.12 + r() * 0.26)); } c.globalAlpha = 0.28; rub(c, 'M-38 -16C-20 -30 4 -24 38 -44L38 -34C10 -16 -10 -18 -38 -6Z', LILAC, 0.8); c.globalAlpha = 0.35; c.setLineDash([1, 1.3]); for (const r2 of [16, 27, 38]) line(c, oval(0, -4, r2 * 1.2, r2), 0.35, BLUE); c.setLineDash([]); }));
    scenery(g, s.dist * 0.25, 132, 4, (x, i) => {
      const [name, col, dots, joins] = SKY[i];
      at(g, x - 10, -40 + (i % 2) * 6, () => {
        lay(g, thing(k, `sky${i}`, 22, 20, (c) => { c.setLineDash([1.3, 0.8]); for (const [a, b] of joins) line(c, `M${dots[a].join(' ')}L${dots[b].join(' ')}`, 0.5, col); c.setLineDash([]); word(c, name, 10, 17.6, 3.1, col, { bold: false, max: 22 }); }));
        dots.forEach(([a, b], n) => twinkle(g, a, b, 1 + 0.4 * Math.sin(s.time * 3 + n * 2 + i), YELLOW));
      });
    });
    const saturn = thing(k, 'saturn', 22, 14, (c) => { rub(c, oval(11, 7, 5.4), ORANGE, 0.7, 1.7, 0.1); line(c, oval(11, 7, 5.4), 0.8, ORANGE); line(c, 'M5.8 8.6C-1 12 0 13 6 11.4C13 9.6 21 5 21.6 2.6C22 1 19 1.4 16.4 3', 0.8, YELLOW); });
    put(g, saturn, -50 + wrap(76 - s.dist * 0.12, 112), -20, -0.1, [11, 7]);
    const scope = thing(k, 'telescope', 24, 24, (c) => { line(c, 'M10 12L4 24M10 12L16 24M10 12V24', 0.9, WHITE); at(c, 10, 11, () => { c.rotate(-0.6); sketch(c, 'M-9 -1.4H0V1.6H-9ZM0 -2.2H8V2.4H0ZM8 -3H12V3.2H8Z', BLUE, { fill: BLUE, much: 0.5, w: 0.7, out: 0, tone: NIGHT }); }); });
    scenery(g, s.dist * 0.7, 110, 2, (x, i) => put(g, scope, x, -4, 0, [10, 24], i ? 0.8 : 1));
    const q = wrap(s.time * 0.3, 1) * 3;
    if (q < 1) { const [x, y] = [30 - q * 60, -42 + q * 20]; line(g, `M${x} ${y}l${10 * (1 - q)} ${-3.4 * (1 - q)}`, 0.6, WHITE); twinkle(g, x, y, 1.6, WHITE); }
    roll(g, strip(k, 'hill', 40, 8, (c) => { slate(c, 'M-4 3Q8 0 20 3T44 3V12H-4Z', '#141c3a', 0); rub(c, 'M-4 3Q8 0 20 3T44 3V12H-4Z', LILAC, 0.3, 1.5, 0.3); line(c, 'M-4 3Q8 0 20 3T44 3', 0.8, LILAC); }), 40, -6, s.dist);
  });

  scene('sciencefair', (g, s, k) => {
    putBack(g, back(k, 'gym', ['#3a4240', '#2f3a3a'], (c) => { word(c, 'SCIENCE FAIR!', 0, -39.4, 5.4, YELLOW, { max: 56 }); line(c, 'M-27 -36Q0 -38 27 -35.8', 0.6, PINK); }));
    for (let i = 0; i < 12; i++) { const x = -36 + i * 6.6; const y = -33.6 + Math.sin(i * 1.4) * 0.8; const c = [PINK, YELLOW, BLUE, GREEN][i % 4]; rub(g, `M${x - 2} ${y}h4l-2 4Z`, c, 0.8); }
    const board = (i) => thing(k, `project${i}`, 34, 34, (c) => {
      const col = [BLUE, GREEN, LILAC][i];
      line(c, 'M2 34V27H32V34M1 27H33', 1, ORANGE);
      line(c, 'M4 8L10 5V26.4H4ZM10 5H24V26.4H10M24 5L30 8V26.4H24', 0.8, WHITE); rub(c, 'M4 8L10 5H24L30 8V26.4H4Z', col, 0.16);
      word(c, ['PLANETS', 'POTATO?', 'ROBOT'][i], 17, 8, 3.2, col, { max: 13 });
      if (i === 0) { for (const [a, r, q] of [[0.4, 9, 1.4], [2.4, 6, 1.1], [4.4, 9, 1.7]]) { line(c, oval(17, 19, r, r * 0.42), 0.4, WHITE); rub(c, oval(17 + Math.cos(a) * r, 19 + Math.sin(a) * r * 0.42, q), [PINK, GREEN, BLUE][Math.round(q * 2) % 3], 1); } rub(c, oval(17, 19, 2.4), YELLOW, 1); }
      if (i === 1) { rub(c, oval(17, 21.6, 5, 3.4), ORANGE, 0.7); line(c, oval(17, 21.6, 5, 3.4), 0.8, ORANGE); line(c, 'M14 18.6V14Q14 12 17 12M20 18.6V14', 0.6, PINK); line(c, oval(18.6, 12.4, 1.8), 0.7, YELLOW); }
      if (i === 2) { sketch(c, 'M12.6 13H21.4V19H12.6ZM13.6 19H20.4V26H13.6Z', BLUE, { fill: BLUE, much: 0.4, w: 0.7, out: 0 }); for (const x of [15, 19]) rub(c, oval(x, 15.6, 1), YELLOW, 1); line(c, 'M17 13V10.4M10.6 20L13.6 21M20.4 21L23.4 18', 0.8, BLUE); rub(c, star(3, 0.8, 9), YELLOW, 0); at(c, 27, 24, () => { rub(c, star(3.4, 0.8, 9), YELLOW, 1); word(c, '1', 0, 0.2, 4, DEEP); }); }
    });
    scenery(g, s.dist * 0.5, 114, 3, (x, i) => put(g, board(i), x, -4, 0, [17, 34]));
    const judge = thing(k, 'judge', 14, 26, (c) => { line(c, oval(7, 4.6, 3.2), 0.8, WHITE); line(c, 'M5 4.4h1.6M7.6 4.4h1.6M5.6 6.6H8.6', 0.6, WHITE); line(c, 'M7 8V17L4 26M7 17L10 26M7 10.4L2 14L5 16M7 10.4L11.6 13.6', 0.9, WHITE); sketch(c, 'M2.6 12.4H8V18H2.6Z', YELLOW, { w: 0.6, out: 0.2 }); });
    scenery(g, s.dist * 0.82, 120, 2, (x, i) => put(g, judge, x, -3, Math.sin(s.time * 2 + i) * 0.03, [7, 26]));
    roll(g, strip(k, 'gymfloor', 30, 6, (c) => { rub(c, 'M-4 1H34V9H-4Z', ORANGE, 0.3, 1.6, 0.02); line(c, 'M-4 1H34', 0.8, ORANGE); line(c, 'M6 1V7M21 1V7', 0.4, ORANGE); }), 30, -4.4, s.dist);
  });

  const WORK = [
    ['graph', 26, 22, (c) => { arrow(c, 'M3 21V1', [3, 0.6, -Math.PI / 2], 0.6, WHITE); arrow(c, 'M1 19H25', [25.4, 19, 0], 0.6, WHITE); line(c, 'M4 17C8 16 8 3 12 3S16 17 24 6', 0.9, PINK); c.setLineDash([0.8, 0.8]); line(c, 'M12 3V19', 0.4, YELLOW); }],
    ['triangle', 24, 20, (c) => { line(c, 'M2 18H21V3Z', 0.9, BLUE); rub(c, 'M2 18H21V3Z', BLUE, 0.25); line(c, 'M18.4 18V15.4H21', 0.6, WHITE); word(c, 'a', 22.6, 11, 3.6, YELLOW); word(c, 'b', 12, 20.4, 3.6, YELLOW); word(c, 'c', 9.6, 8.6, 3.6, YELLOW); }],
    ['sum', 34, 14, (c) => { line(c, 'M8 1.6H1.6L5 6.6L1.6 11.6H8', 0.9, WHITE); word(c, 'n² + 3n', 17, 5, 4.4, WHITE, { max: 15 }); line(c, 'M10 8H25', 0.6, WHITE); word(c, 'frogs', 17.6, 11, 4, GREEN, { max: 13 }); word(c, '= ?', 30, 8, 5, PINK); }],
    ['circle', 22, 22, (c) => { line(c, oval(11, 11, 9.4), 0.9, GREEN); line(c, 'M11 11L18 4.8M11 11H20.4', 0.7, WHITE); word(c, 'r', 13.4, 6, 3.8, YELLOW); word(c, 'πr²', 9, 15, 4.4, WHITE); }],
    ['flask', 16, 22, (c) => { line(c, 'M6 1H10V8L15 19Q15.4 21 13.6 21H2.4Q0.6 21 1 19L6 8Z', 0.9, WHITE); rub(c, 'M4 13H12L15 19V21H1.4L1 19Z', LILAC, 0.8); for (const [x, y] of [[6, 16], [9.6, 14.6], [8, 11]]) line(c, oval(x, y, 0.8), 0.5, WHITE); }],
    ['wave', 32, 14, (c) => { line(c, 'M1 7H31', 0.4, WHITE); line(c, 'M1 7Q4.8 -5 8.6 7T16 7T23.6 7T31 7', 0.9, ORANGE); word(c, 'sin(honk)', 17, 12.6, 3.4, ORANGE, { max: 20 }); }],
  ];
  scene('equation', (g, s, k) => {
    putBack(g, back(k, 'proof', ['#26383a', '#304a48'], (c) => { c.globalAlpha = 0.16; for (let i = 0; i < 6; i++) word(c, ['∴ x > 4 lanes', '∫ road dx', 'let v = fast', '∀ frogs ∃ fly', 'lim → lunch', '(see over)'][i], -30 + (i % 2) * 34, -40 + i * 6.6, 4.6, WHITE, { align: 'left', bold: false, turn: -0.03 }); c.globalAlpha = 1; }));
    scenery(g, s.dist * 0.3, 156, 6, (x, i) => { const [id, w, h, d] = WORK[i]; put(g, thing(k, `work.${id}`, w, h, d), x, -42 + (i % 2) * 3, 0, [w / 2, 0]); });
    scenery(g, s.dist * 0.55, 144, 6, (x, i) => { const [id, w, h, d] = WORK[(i + 3) % 6]; put(g, thing(k, `work.${id}`, w, h, d), x, -20 + (i % 2) * 2, 0, [w / 2, 0], 0.72); });
    // Still working on it.
    const q = wrap(s.time * 0.22, 1);
    const [cx, cy] = [-28 + q * 56, -21.6];
    g.save(); g.globalAlpha *= Math.min(1, (1 - q) * 8); trace(g, 'M-28 -21Q-14 -22 0 -21T28 -21', 57, q, 0.8, YELLOW); g.restore();
    chalk(g, cx, cy + Math.sin(s.time * 30) * 0.5, YELLOW, -0.8, 0.8);
    roll(g, strip(k, 'ruler', 32, 6, (c) => { slate(c, 'M-4 1H36V9H-4Z', '#7a5a2a', 0); rub(c, 'M-4 1H36V9H-4Z', YELLOW, 0.75); const p = new Path2D(); for (let i = -2; i < 34; i++) { p.moveTo(i, 1); p.lineTo(i, i % 8 ? (i % 4 ? 2.2 : 3) : 4); } ink(c, p, 0.3, DEEP); for (let i = 0; i < 4; i++) { c.fillStyle = DEEP; c.font = `bold 2.6px ${HAND}`; c.fillText(String(i + 1), 0.6 + i * 8, 6); } }), 32, -5.4, s.dist);
  });

  scene('sidewalk', (g, s, k) => {
    // Outdoors: a brick wall, and a pavement someone's been busy on.
    putBack(g, baked('chalk.back.wall', 74, 44, k, (c) => { c.fillStyle = '#6a3a38'; c.fillRect(0, 0, 74, 44); }));
    roll(g, baked('chalk.bricks', 24, 32, k, (c) => { c.beginPath(); c.rect(0, 0, 24.05, 32); c.clip(); c.fillStyle = '#5a3034'; c.fillRect(0, 0, 25, 33); for (let j = 0; j < 9; j++) for (let i = -1; i < 4; i++) { const x = i * 8 + (j % 2) * 4; const h = hash(wrap(i, 3) + (j % 2) * 9, j); c.fillStyle = `rgb(${142 + h * 36}, ${74 + h * 20}, ${64 + h * 16})`; c.fillRect(x + 0.3, j * 3.6 + 0.3, 7.4, 3); c.fillStyle = 'rgba(255, 220, 190, 0.14)'; c.fillRect(x + 0.3, j * 3.6 + 0.3, 7.4, 0.5); } }), 24, -44, s.dist * 0.5);
    const mural = (i) => thing(k, `mural${i}`, 34, 24, (c) => {
      if (i === 0) for (const [n, col] of PASTEL.entries()) { const p = new Path2D(); p.arc(17, 24, 20 - n * 2.4, Math.PI, TAU); ink(c, p, 2.3, stick(c, col, true)); ink(c, p, 1.2, stick(c, col)); }
      if (i === 1) { for (let n = 0; n < 9; n++) { const a = (n / 9) * TAU; rub(c, oval(17 + Math.cos(a) * 6.6, 11 + Math.sin(a) * 6.6, 4, 2.4, a), '#ff8ab0', 0.95); line(c, oval(17 + Math.cos(a) * 6.6, 11 + Math.sin(a) * 6.6, 4, 2.4, a), 0.5, WHITE); } rub(c, oval(17, 11, 3.6), YELLOW, 1); line(c, 'M17 20V25', 1.4, GREEN); }
      if (i === 2) { const f = 'M3 13C8 3 20 3 26 12L32 6V19L26 14C20 23 8 22 3 13Z'; rub(c, f, '#4aa8ff', 0.95); rub(c, 'M8 9C13 5 19 6 23 10C17 9 12 9 8 9Z', WHITE, 0.6); line(c, f, 0.8, WHITE); line(c, oval(8.6, 11.6, 1.2), 1, DEEP); line(c, 'M14 8Q17 13 14 18M19 8Q21.6 13 19 17.6', 0.7, WHITE); }
    });
    scenery(g, s.dist * 0.5, 126, 3, (x, i) => put(g, mural(i), x, -17, 0, [17, 24]));
    roll(g, baked('chalk.kerb', 40, 14, k, (c) => {
      c.beginPath(); c.rect(0, -1, 40.05, 16); c.clip();
      const f = c.createLinearGradient(0, 0, 0, 14); f.addColorStop(0, '#8f8c9a'); f.addColorStop(1, '#b4b0ba'); c.fillStyle = f; c.fillRect(0, 0, 41, 15);
      const r = rng(14); for (let i = 0; i < 260; i++) { c.fillStyle = r() > 0.5 ? 'rgba(255, 255, 255, 0.24)' : 'rgba(50, 46, 66, 0.24)'; c.fill(oval(r() * 40, r() * 14, 0.12 + r() * 0.2)); }
      ink(c, P('M0 0H40'), 0.8, '#55505f'); ink(c, P('M14 0L6 14M34 0L26 14'), 0.6, '#6a6674'); ink(c, P('M14.5 0L6.5 14M34.5 0L26.5 14'), 0.25, 'rgba(255, 255, 255, 0.5)');
    }), 40, -14, s.dist);
    const hop = thing(k, 'pavehop', 40, 9, (c) => { for (let i = 0; i < 4; i++) { const x = 2 + i * 9; line(c, `M${x + 3} 1H${x + 11.4}L${x + 8.6} 8H${x}Z`, 0.8, PASTEL[i]); rub(c, `M${x + 3} 1H${x + 11.4}L${x + 8.6} 8H${x}Z`, PASTEL[i], 0.4); word(c, String(i + 1), x + 5.8, 4.8, 5, WHITE); } });
    at(g, -60 + wrap(60 - s.dist, 160), -11.6, () => lay(g, hop));
    // Somebody's bucket of chalks, left out.
    const bucket = thing(k, 'bucket', 14, 16, (c) => { PASTEL.forEach((col, i) => { ink(c, P(`M${3.4 + i * 1.5} 8L${2 + i * 2} ${2 + (i % 3)}`), 1.7, col); }); sketch(c, 'M1.6 7H12.4L11 15.6H3Z', '#4aa8ff', { fill: '#4aa8ff', much: 0.9, w: 0.7, out: 0.4, tone: '#4c4a58' }); });
    at(g, -44 + wrap(18 - s.dist, 118), -15, () => lay(g, bucket));
  }, { outside: true });
  void SLATE;
})();
