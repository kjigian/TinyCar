// Scenery for the brick cars. Built on the big green board, which is glued to a table.
(() => {
  const { P, oval, ink, inside, hash, wrap, TAU, at } = Styles.tools;
  const { STYLES, lay } = Styles;
  const { cut, piece, build, shade, rr, PIECES } = Styles.studs;
  const { thing, put, flat, back, roll, passing } = Workshop.scenery(cut);
  const { scene } = Workshop;
  const V = 2; // these are built smaller than the cars

  STYLES.studs.set = (g, s, k, name, { id, draw, trim = '#d42a22' }) => {
    g.save(); g.shadowColor = 'rgba(20, 20, 40, 0.55)'; g.shadowBlur = 10; g.shadowOffsetY = 3; g.fillStyle = shade(trim, 0.6); g.fillRect(-39, -47, 78, 47.4); g.restore();
    inside(g, P('M-35.4 -43.4H35.4V0H-35.4Z'), () => draw(g, s, k));
    at(g, -42, -51, () => lay(g, cut(`frame.${id}`, 84, 53, k, (c) => { c.translate(42, 51); const u = 3.25; const b = shade(trim, 0.82); for (let i = 0; i < 8; i++) at(c, -39 + i * u * 3, -3 + 0.1, () => piece(c, 3, i % 2 ? b : trim, { u, studs: false })); for (let j = 13; j >= 0; j--) for (const d of [0, 1]) at(c, d ? 39 - u : -39, -47 + j * u * 0.985 + 0.3, () => piece(c, 1, (j + d) % 2 ? trim : b, { u, studs: j === 0 })); for (let i = 0; i < 8; i++) at(c, -39 + i * u * 3, -47, () => piece(c, 3, i % 2 ? trim : b, { u })); })));
    at(g, -27, -53, () => lay(g, cut(`label.${name}`, 54, 11, k, (c) => { c.font = '900 4.2px "Arial Black", system-ui, sans-serif'; const u = 2.6; const n = Math.ceil(Math.min(46, c.measureText(name).width * 1 + 5) / u); at(c, 27 - (n * u) / 2, 2, () => piece(c, n, '#f5c518', { u, h: 7.4 })); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#16181d'; c.fillText(name, 27, 5.9, n * u - 3); })));
  };
  const tile = (k, id, w, h, draw) => flat(k, `strip.${id}`, w, h, draw);
  const sky = (g, k, id, color, more) => back(g, k, id, [color, shade(color, 1.3)], more);
  // rows of letters as a thing. Bottom row stands on the board.
  const model = (k, id, rows, o = {}) => thing(k, `m.${id}`, rows[0].length * V, rows.length * V + 1, (c) => build(c, rows, { u: V, y: 1, longest: 3, ...o }));
  const stand = (g, k, id, rows, x, y = -4, o) => put(g, model(k, id, rows, o), x, y, [(rows[0].length * V) / 2, rows.length * V + 1]);
  const baseplate = (g, s, k, color = '#43a53b', id = 'green') => roll(g, tile(k, `base.${id}`, 16, 7, (c) => { c.fillStyle = shade(color, 0.72); c.fillRect(-1, 0, 18, 8); c.fillStyle = color; c.fillRect(-1, 1.4, 18, 8); for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const [x, y] = [i * 3.2 - (r % 2) * 0 + 1.6, 1.3 + r * 2]; c.fillStyle = shade(color, 0.78); c.fill(oval(x + 0.1, y + 0.2, 1.05, 0.62)); c.fillStyle = shade(color, 1.16); c.fill(oval(x, y, 1.05, 0.6)); } }), 16, -6.4, s.dist);
  const cloud = (g, s, k, n = 3, color = 'w') => { const PIECE = [['  www   ', ' wwwwww ', 'wwwwwwww'], ['   ww  ', ' wwwwww'], [' wwww   ', 'wwwwwwww']]; for (let i = 0; i < n; i++) { const x = -48 + wrap(hash(i, 1) * 96 - s.dist * 0.08 - s.time * 0.8, 96); stand(g, k, `cloud${i % 3}${color}`, PIECE[i % 3].map((r) => r.replaceAll('w', color)), x, -29 - hash(i, 2) * 8); } };
  const TREE = ['  gg  ', ' gdgg ', 'gggdgg', ' ggg g', '  nn  ', '  nn  '];
  const PINE = ['  d  ', ' ddd ', ' ddd ', 'ddddd', 'ddddd', '  n  '];
  const HOUSE = ['   rrrr   ', '  rrrrrr  ', ' rrrrrrrr ', 'yyyyyyyyyy', 'ycyyyyyycy', 'ycyynnyycy', 'yyyynnyyyy'];

  scene('firstbuild', (g, s, k) => {
    sky(g, k, 'day', '#7ec8f0'); cloud(g, s, k); passing(g, s.dist * 0.5, 120, 4, (x, i) => stand(g, k, ['house', 'tree', 'wonky', 'pine'][i], [HOUSE, TREE, ['  b   ', 'rrbb  ', ' yyyrr', ' gg oo', 'bb  oo', 'bb  yy'], PINE][i], x)); baseplate(g, s, k);
  }, { trim: '#1f6fd0' });
  scene('digger', (g, s, k) => {
    sky(g, k, 'site', '#f0c890'); cloud(g, s, k, 2);
    const jib = Math.sin(s.time * 0.5) * 3; at(g, 6 - wrap(s.dist * 0.08, 10) + 5, 0, () => { stand(g, k, 'mast', Array.from({ length: 16 }, (_, i) => (i % 2 ? 'yk' : 'ky')), 0); stand(g, k, 'jib', ['yykyykyykyykyykyyk'], 8, -36); ink(g, P(`M${18 + jib} -36V-22`), 0.4, '#34383f'); at(g, 16 + jib, -22, () => piece(g, 2, '#d42a22', { u: 2 })); });
    passing(g, s.dist * 0.5, 104, 3, (x, i) => stand(g, k, ['heap', 'cones', 'wall'][i], [['    tt    ', '  tttttt  ', ' tttttttt ', 'tttttttttt'], ['o   o', 'w   w', 'o   o'], ['rrrr      ', 'rrrrrrr   ', 'rrrrrrrrrr', 'rrrrrrrrrr']][i], x)); baseplate(g, s, k, '#c8a060', 'sand');
  }, { trim: '#f5c518' });
  scene('brickrocket', (g, s, k) => {
    sky(g, k, 'space', '#1c2350', (c) => { for (let i = 0; i < 34; i++) { c.fillStyle = '#ffffff'; const r = 0.2 + hash(i, 3) * 0.35; c.fillRect(-37 + hash(i, 1) * 74, -43 + hash(i, 2) * 32, r, r); } });
    at(g, 20 - wrap(s.dist * 0.02, 60), -34, () => stand(g, k, 'planet', ['  oooo  ', ' oytoto ', 'oooyyooo', 'ttttyyoo', 'oooooooo', ' otooto ', '  oooo  '], 0, 7)); passing(g, s.dist * 0.45, 110, 3, (x, i) => stand(g, k, ['dome', 'lander', 'flag'][i], [['   cccc   ', ' cccccccc ', 'cccccccccc', 'ssssssssss'], ['  ss  ', ' yyyy ', 'yykkyy', 's    s', 's    s'], ['srrr', 'srrr', 's   ', 's   ', 's   ']][i], x)); baseplate(g, s, k, '#9aa2ad', 'moon');
  }, { trim: '#6a727e' });
  scene('brickdino', (g, s, k) => {
    sky(g, k, 'jungle', '#ffb070'); at(g, 14 - wrap(s.dist * 0.05, 20) + 6, 0, () => { stand(g, k, 'volcano', ['      oo      ', '     nrrn     ', '    nnrnnn    ', '   nnnnrnnn   ', '  nnnnnnnnnn  ', ' nnnnnnnnnnnn ', 'nnnnnnnnnnnnnn', 'nnnnnnnnnnnnnn'], 0, -4); for (let i = 0; i < 4; i++) { const q = wrap(s.time * 0.6 + i / 4, 1); at(g, -1 + Math.sin(i * 4) * 9 * q, -20 - Math.sin(q * 2.6) * 14, () => { g.rotate(q * 5 + i); piece(g, 1, i % 2 ? '#f58220' : '#d42a22', { u: 1.8 }); }); } });
    passing(g, s.dist * 0.5, 104, 4, (x, i) => stand(g, k, ['fern', 'longneck', 'jtree', 'egg'][i], [['g  g  g', ' g g g ', '  ggg  '], ['            ll ', '            lll', '            l  ', '   lllll   ll  ', ' llllllllllll  ', 'lllllllllll    ', '  ll    ll     ', '  ll    ll     '], ['gg ggg gg', ' ggggggg ', '   gng   ', '    n    ', '    n    ', '    n    '], [' ww ', 'wtww', 'wwtw', ' ww ']][i], x)); baseplate(g, s, k, '#6a9a3a', 'jungle');
  }, { trim: '#1f7a34' });
  scene('brickpirate', (g, s, k) => {
    sky(g, k, 'sea', '#5ac0f0'); cloud(g, s, k, 2); const wave = (n, c0) => tile(k, `wave${n}`, 16, 10, (c) => build(c, ['  ww    ', ' bbbb   ', 'bbbbbbbb', 'bbbbbbbb', 'bbbbbbbb'].map((r) => r.replaceAll('b', c0)), { u: V }));
    passing(g, s.dist * 0.3, 118, 3, (x, i) => stand(g, k, ['isle', 'fin', 'fort'][i], [['  gggg    ', ' gg ngg   ', '    n     ', '    n     ', '  tttttt  ', ' tttttttt ', 'tttttttttt'], ['  a ', ' aa ', 'aaaa'], ['s s s s', 'sssssss', 'ssskkss', 'sssssss', 'sssssss']][i], x, i === 1 ? -8 : -7)); roll(g, wave(0, 'b'), 16, -11 + Math.sin(s.time * 1.4) * 0.5, s.dist * 0.6 + 5); roll(g, wave(1, 'T'), 16, -7 + Math.sin(s.time * 1.4 + 2) * 0.5, s.dist);
  }, { trim: '#8a5230' });
  scene('brickracer', (g, s, k) => {
    sky(g, k, 'circuit', '#90d0f4'); cloud(g, s, k, 2);
    // Everybody in the stand came out of the same bag.
    const crowd = tile(k, 'crowd', 30, 25, (c) => { build(c, ['aaaaaaaaaaaaaaa', '               ', '               ', 'sssssssssssssss', '               ', 'sssssssssssssss', '               ', 'sssssssssssssss', 'kkkkkkkkkkkkkkk', 'wwwwwrrrrrwwwww'], { u: V, y: 3 }); for (const [y, o] of [[9, 0], [13, 2], [17, 0]]) for (let i = 0; i < 7; i++) at(c, 1 + i * 4.2 + o, y - 1.8, () => { piece(c, 1, '#f5c518', { u: 1.8 }); c.fillStyle = '#16181d'; c.fillRect(0.45, 0.6, 0.28, 0.4); c.fillRect(1.1, 0.6, 0.28, 0.4); at(c, -0.2, 1.8, () => piece(c, 1, PIECES['rbgovT'[(i + y) % 6]], { u: 2.2, h: 1.2, studs: false })); }); });
    roll(g, crowd, 30, -29, s.dist * 0.35); passing(g, s.dist * 0.7, 88, 2, (x, i) => stand(g, k, ['gantry', 'marshal'][i], [['swkwkwkwks', 'skwkwkwkws', 's        s', 's        s', 's        s', 's        s', 's        s', 's        s', 's        s'], ['  yy', 'kwyy', 'wkoo', ' soo', '  bb']][i], x)); roll(g, tile(k, 'track', 24, 7, (c) => { c.fillStyle = '#4a4f59'; c.fillRect(-1, 0, 26, 8); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#d42a22' : '#f2f2ee'; c.fillRect(i * 4, 0, 4.05, 1.5); } c.fillStyle = '#f2f2ee'; c.fillRect(2, 4, 8, 0.6); c.fillRect(14, 4, 8, 0.6); }), 24, -6, s.dist);
  });
  scene('rescue', (g, s, k) => {
    sky(g, k, 'town', '#8ad0f0'); cloud(g, s, k, 2); const fire = Math.floor(s.time * 7) % 3;
    passing(g, s.dist * 0.4, 132, 4, (x, i) => { stand(g, k, ['flat', 'cattree', 'shop', 'hyd'][i], [['kkkkkkkkkk', 'oooooooooo', 'occooooccc', 'occooooccc', 'oooooooooo', 'occooooccc', 'occooooccc', 'oooooooooo', 'ooonnnoooo', 'ooonnnoooo'], TREE, ['rwrwrwrwrw', 'bbbbbbbbbb', 'bccccccbbb', 'bccccccbnb', 'bbbbbbbbnb'], [' r ', 'rrr', ' r ']][i], x); if (i === 0) for (const [n, dx] of [-6, 4, 7].entries()) at(g, x + dx, -23 - n * 0.1, () => { for (let q = 0; q < 2 + ((n + fire) % 2); q++) at(g, 0, -q * 1.8, () => piece(g, 1, ['#f5c518', '#f58220', '#d42a22'][(q + fire + n) % 3], { u: 1.8, studs: q === 1 })); }); if (i === 1) at(g, x - 1.4, -17.6, () => { piece(g, 1, '#f58220', { u: 2 }); g.fillStyle = '#16181d'; g.fillRect(0.4, 0.7, 0.3, 0.4); g.fillRect(1.2, 0.7, 0.3, 0.4); }); }); baseplate(g, s, k);
  });
  scene('switcher', (g, s, k) => {
    // The bedroom floor, from down here. The other two sets are in the box.
    back(g, k, 'room', ['#c8d8b0', '#dce8c4'], (c) => { c.fillStyle = 'rgba(255, 255, 255, 0.35)'; for (let x = -36; x < 37; x += 8) c.fillRect(x, -44, 3, 44); c.fillStyle = '#f4f0e4'; c.fillRect(-37, -11, 74, 5); c.fillStyle = '#d0c8b4'; c.fillRect(-37, -11.4, 74, 0.6); });
    const PLANE = [' b            ', ' bb    cc     ', ' bbbbbbbbbbbb ', 'wwwbbbbbbbbbby', '    yyyyyy    ']; const DUCK = ['    yyyy ', '    ykyoo', 'y   yyyy ', 'yyyyyyyy ', ' yyyyyy  ']; const BOX = ['bbbbbbbbbbbbbb', 'byybbwwwwwwbbb', 'byybbwrrrrwbbb', 'bbbbbwwwwwwbbb', 'bbbbbbbbbbbbbb', 'yyyyyyyyyyyyyy'];
    passing(g, s.dist * 0.45, 126, 3, (x, i) => { if (i === 0) stand(g, k, 'plane', PLANE, x, -18 + Math.sin(s.time * 1.5) * 1.6); else stand(g, k, i === 1 ? 'setbox' : 'duck', i === 1 ? BOX : DUCK, x, -5); }); roll(g, tile(k, 'carpet', 20, 7, (c) => { c.fillStyle = '#b8845a'; c.fillRect(-1, 0, 22, 8); for (let i = 0; i < 40; i++) { c.fillStyle = i % 2 ? '#c89468' : '#a8744c'; c.fillRect(hash(i, 1) * 20, hash(i, 2) * 7, 0.9, 0.35); } }), 20, -6, s.dist); passing(g, s.dist, 60, 4, (x, i) => at(g, x, -2.6 + (i % 2), () => { g.rotate(i); piece(g, 1 + (i % 2), Object.values(PIECES)[i * 2], { u: 1.7 }); }));
  }, { trim: '#1f6fd0' });
  void rr; void TAU;
})();
