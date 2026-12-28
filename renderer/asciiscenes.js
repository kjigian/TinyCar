// Scenery for the terminal cars. Drawn a character at a time, at two frames a second if you're lucky.
(() => {
  const { P, oval, ink, inside, hash, wrap, TAU, at } = Styles.tools;
  const { STYLES, lay } = Styles;
  const { CW, CH, GLASS, INKS, put: letter, say, middle, scan, glass, type, cut } = Styles.ascii;
  const { thing, put, flat, back, roll, passing } = Workshop.scenery(cut);
  const { scene, alpha } = Workshop;

  STYLES.ascii.set = (g, s, k, name, { id, draw, trim = 'g' }) => {
    const color = INKS[trim];
    g.save(); g.shadowColor = alpha(color, 0.5); g.shadowBlur = 12; g.fillStyle = '#04100a'; g.beginPath(); g.roundRect(-39, -47, 78, 47.4, 2); g.fill(); g.restore();
    inside(g, P('M-36 -44H36V0H-36Z'), () => { back(g, k, 'glass', [GLASS, '#0a1c13']); draw(g, s, k); const y = -44 + wrap(s.time * 9, 60); const f = g.createLinearGradient(0, y, 0, y + 7); f.addColorStop(0, alpha(color, 0)); f.addColorStop(0.5, alpha(color, 0.1)); f.addColorStop(1, alpha(color, 0)); g.fillStyle = f; g.fillRect(-36, y, 72, 7); });
    at(g, -42, -51, () => lay(g, cut(`frame.${id}`, 84, 53, k, (c) => {
      c.translate(42, 51); inside(c, P('M-36 -44H36V0H-36Z'), () => { c.fillStyle = 'rgba(0, 0, 0, 0.16)'; for (let y = -44; y < 0; y += 0.8) c.fillRect(-36, y, 72, 0.28); });
      const r = new Path2D(); r.roundRect(-39, -47, 78, 47.4, 2); r.rect(-36, -44, 72, 44); c.fillStyle = '#0a1c13'; c.fill(r, 'evenodd'); const o = new Path2D(); o.roundRect(-39, -47, 78, 47.4, 2); ink(c, o, 0.6, alpha(color, 0.8));
      for (let i = 0; i < 40; i++) for (const y of [-45.4, 0]) letter(c, '=', -37 + i * 1.9, y - (y ? 0 : 0.6) + 0.2, color, 0.62, false); for (let j = 0; j < 16; j++) for (const x of [-37.5, 37.5]) letter(c, '|', x, -42.6 + j * 2.8, color, 0.72, false); for (const x of [-37.5, 37.5]) for (const y of [-45.4, -0.4]) letter(c, '+', x, y, INKS.w, 0.85, false);
    })));
    at(g, -30, -52, () => lay(g, cut(`label.${name}`, 60, 9, k, (c) => { const text = `[ ${name.toUpperCase()} ]`; const z = Math.min(1.05, 50 / (text.length * CW)); const w = text.length * CW * z + 3; const p = new Path2D(); p.roundRect(30 - w / 2, 1.6, w, 6, 1); glass(c, p, '#04100a', color); middle(c, text, 30, 4.6, color, z); })));
  };
  // Letters as a thing, standing on the ground. colours: one letter for all of it, or a row each.
  const art = (k, id, rows, colors, z = 0.8) => thing(k, `a.${id}`, rows[0].length * CW * z, rows.length * CH * z, (c) => { c.scale(z, z); rows.forEach((row, j) => [...row].forEach((ch, i) => { const q = colors.length === 1 ? colors : (colors[j] || '')[i] || 'g'; letter(c, ch, (i + 0.5) * CW, (j + 0.52) * CH, INKS[q] || INKS.g); })); });
  const stand = (g, k, id, rows, colors, x, y = -4, z = 0.8) => put(g, art(k, id, rows, colors, z), x, y, [(rows[0].length * CW * z) / 2, rows.length * CH * z]);
  // Moves a whole letter at a time, because that's how far things can move here.
  const snap = (v, by = CW) => Math.round(v / by) * by;
  const ground = (g, s, k, id, rows, color, z = 0.9) => { const w = rows[0].length * CW * z; roll(g, flat(k, `gr.${id}`, w, 7, (c) => { c.scale(z, z); rows.forEach((row, j) => [...row].forEach((ch, i) => letter(c, ch, (i + 0.5) * CW, (j + 0.5) * CH * 0.8, INKS[j ? 'd' : color], 1, false))); }), w, -5.6, snap(s.dist)); };
  const stars = (g, s, n = 30, chars = '.+*') => { for (let i = 0; i < n; i++) letter(g, chars[i % chars.length], snap(-36 + wrap(hash(i, 1) * 74 - s.dist * 0.06, 74)), snap(-43 + hash(i, 2) * 26, CH * 0.8), hash(i, Math.floor(s.time * 2)) > 0.2 ? INKS.d : INKS.w, 0.7, false); };

  scene('helloworld', (g, s, k) => {
    const LINES = ['10 PRINT "HOP"', '20 GOTO 10', 'RUN']; LINES.forEach((l, i) => say(g, l, -34, -42 + i * 3, i === 2 ? INKS.y : INKS.g, 0.85)); const n = Math.floor(s.time * 5); for (let i = 0; i < 9; i++) say(g, 'HOP', -34 + (i % 3) * 0, -33 + i * 2.7, i === 8 - 0 ? INKS.w : INKS.d, 0.85);
    // One for every time you've hopped, or so it claims.
    for (let i = 0; i < 9; i++) say(g, 'HOP HOP HOP HOP HOP HOP HOP HOP HOP'.slice(0, 4 * (1 + ((n + i * 3) % 9))), -34, -33 + i * 2.7, INKS.d, 0.85); passing(g, s.dist * 0.5, 96, 2, (x, i) => stand(g, k, `cup${i}`, i ? [' ( ( ', '  ) )', '.---.', '|   |]', '`---` '].map((r) => r.padEnd(6)) : ['  _____ ', ' |.---.|', ' ||>_ ||', ' |`---`|', ' `-----`', ' [_====]'], i ? 'w' : 'c', x)); ground(g, s, k, 'dash', ['____________', ' .   .    . '], 'g');
  });
  scene('folder', (g, s, k) => {
    // A forest, by which I mean a tree, by which I mean every folder.
    passing(g, s.dist * 0.3, 112, 4, (x, i) => stand(g, k, `dir${i}`, [['C:\\           ', '+-- PONDS     ', '|   +-- BIG   ', '|   +-- SMALL ', '+-- TAXES     ', '|   +-- (none)', '+-- MISC      ', '    +-- MISC2 '], ['    ^    ', '   /*\\   ', '  /**o\\  ', ' /o****\\ ', '/***o***\\', '   |_|   ']][i % 2], i % 2 ? 'g' : 'd', x, -4, 0.8)); passing(g, s.dist * 0.6, 90, 3, (x, i) => stand(g, k, `file${i}`, [[' .--. ', ' |  |\\', ' |   |', ' |TXT|', " '---'"], [' \\_____/', '  |x|x| ', '  |x|x| ', "  '---' "], [' .--. ', ' |  |\\', ' |   |', ' |ZIP|', " '---'"]][i], 'ywc'[i], x)); ground(g, s, k, 'root', ['+---+---+---', '|   |   |   '], 'y');
  }, { trim: 'y' });
  scene('worm', (g, s, k) => {
    // Somewhere under the lawn, inside an apple, inside a computer.
    for (let j = 0; j < 9; j++) for (let i = 0; i < 38; i++) { const q = Math.sin(i * 0.31 + j * 0.9 + snap(s.dist * 0.1) * 0.13) + Math.sin(j * 1.3 - i * 0.12); if (Math.abs(q) > 0.5) letter(g, q > 0 ? '#' : ':', -36 + i * CW + 1, -42 + j * 4.2, q > 0 ? '#3a5a2a' : '#2a4438', 0.95, false); } passing(g, s.dist * 0.5, 104, 3, (x, i) => stand(g, k, `soil${i}`, [['   __  ', ' ./  `.', '|  _/  |', '|      |', ' \\_/\\_/ '].map((r) => r.padEnd(8)), [' o--o ', 'o=  =o', ' o--o '], ['  @@  ', ' @@@@ ', '@@@@@@', '  ||  ']][i], 'rwo'[i], x)); ground(g, s, k, 'dirt', ['~-~~-~~~-~-~', '. o  .  . o '], 'o');
  }, { trim: 'o' });
  scene('invader', (g, s, k) => {
    stars(g, s, 40); const step = Math.floor(s.time * 1.6); const dx = [0, 2, 4, 6, 4, 2][step % 6]; const f = step % 2;
    for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { if (hash(i, j) < 0.12) continue; put(g, art(k, `bug${j}${f}`, [['/oo\\', '|/\\|'], ['<==>', '/  \\'], ['(**)', ' )( ']][j].map((r) => (f ? r : r.replace('/  \\', '\\  /').replace(' )( ', ' () '))), 'mcy'[j], 0.75), -33 + i * 11 + dx, -42 + j * 6.4); }
    const b = wrap(s.time * 1.2, 1); letter(g, '|', snap(-14 + hash(Math.floor(s.time * 1.2), 2) * 30), -8 - b * 34, INKS.w, 1); passing(g, s.dist * 0.5, 72, 3, (x, i) => stand(g, k, 'bunker', [' .####. ', '########', '##    ##'], 'g', x, -5, 0.8)); say(g, `SCORE ${String(Math.floor(s.dist * 10)).padStart(5, '0')}`, 12, -43.4, INKS.w, 0.7); ground(g, s, k, 'floor', ['============', '            '], 'g');
  }, { trim: 'm' });
  scene('installer', (g, s, k) => {
    // Every window it opened while you weren't looking.
    for (let i = 0; i < 5; i++) { const q = Math.floor(s.time * 0.7) - i; const [x, y] = [-34 + hash(q, 3) * 38, -43 + hash(q, 7) * 20]; put(g, thing(k, `win${((q % 5) + 5) % 5}`, 32, 15, (c) => { const n = ((q % 5) + 5) % 5; const p = P('M0 0H31V14H0Z'); glass(c, p, '#0a1428', '#3a6ac0'); c.fillStyle = '#2a4a9a'; c.fillRect(0, 0, 31, 2.8); say(c, ['README', 'LICENSE', 'TOOLBAR?', 'RESTART?', 'WHY'][n], 0.8, 0, INKS.w, 0.82); say(c, 'x', 28.6, 0, INKS.r, 0.82); say(c, ['no.', 'I agree', '[x] yes', '[later]', ':/'][n], 9, 7, INKS.b, 0.95); }), x, y); } ground(g, s, k, 'bar', ['[####======]', '            '], 'b');
  }, { trim: 'b' });
  scene('fortune', (g, s, k) => {
    // Its pond.
    stars(g, s, 18); at(g, 22, -34, () => { ['  _.._ ', ' /   .\'', '|   (  ', ' \\   `.', "  `--' "].forEach((r, j) => say(g, r, -6, -7 + j * 2.7, INKS.y, 0.85)); }); passing(g, s.dist * 0.45, 96, 4, (x, i) => stand(g, k, `pond${i}`, [['  |  | ', ' [#]| ', '  | [#]', '  |  | ', ' \\|/ |/'].map((r) => r.padEnd(7)), ['   _   ', ' _(*)_ ', '(_____)'], ['  \\ | / ', ' --(@)--', '   \\|/  ', '    |   '], [' .-"-. ', '(     )', " `---' "]][i], 'ogmc'[i], x, -5)); for (let j = 0; j < 2; j++) for (let i = 0; i < 40; i++) letter(g, '~-~ '[(i + j * 2 + Math.floor(s.time * 2 + s.dist * 0.5)) % 4], -36 + i * CW, -3.8 + j * 2.6, j ? INKS.b : INKS.c, 0.9, false);
  }, { trim: 'c' });
  scene('frogexe', (g, s, k) => {
    // You've seen this one. Everybody has seen this one.
    for (let i = 0; i < 20; i++) { const speed = 7 + hash(i, 1) * 12; const y = wrap(hash(i, 2) * 70 + s.time * speed, 70) - 48; for (let j = 0; j < 9; j++) { const n = Math.floor((y - j * 2.7) / 2.7); const yy = snap(y, 2.7) - j * 2.7; if (yy < -46 || yy > 0) continue; g.globalAlpha = 1 - j / 10; letter(g, '01HOPFLY{}<>'[Math.floor(hash(i, n) * 12)], -35 + i * 3.7, yy, j ? INKS.d : INKS.w, 0.9, false); } g.globalAlpha = 1; } passing(g, s.dist * 0.5, 100, 3, (x, i) => stand(g, k, `city${i}`, [['   |    ', ' ._|_.  ', ' |::|.-.', ' |::|:: |', ' |::|:: |'].map((r) => r.padEnd(9)), [' .---. ', ' |:::| ', ' |:::| ', ' |:::| ', ' |:::| ', ' |:::| '], ['.-----.', '|: : :|', '|: : :|', '|: : :|']][i], 'g', x)); ground(g, s, k, 'road', ['____________', '  --    --  '], 'g');
  });
  scene('mainframe', (g, s, k) => {
    // The room it's in, which is the building.
    const n = Math.floor(s.time * 4); passing(g, s.dist * 0.35, 96, 4, (x, i) => { stand(g, k, `rack${i % 2}`, i % 2 ? ['.------.', '|      |', '|      |', '|      |', '|======|', '|======|', '|======|', "'------'"] : ['.-------.', '| .---. |', '| ( o ) |', "| '---' |", '| .---. |', '| ( o ) |', "| '---' |", "'-------'"], 'cg'[i % 2], x, -4, 0.95); if (i % 2) for (let q = 0; q < 12; q++) if (hash(q + i, n >> (q % 2)) > 0.5) letter(g, 'o', x - 4.4 + (q % 4) * 3, -23.4 + Math.floor(q / 4) * 3, [INKS.r, INKS.y, INKS.g][q % 3], 0.8, false); }); for (let i = 0; i < 40; i++) letter(g, '=', -36 + i * CW, -42, INKS.k, 0.9, false); passing(g, s.dist * 0.7, 120, 2, (x, i) => (i ? stand(g, k, 'tech', ['  _  ', ' (_) ', '/[_]\\', ' | | ', ' " " '], 'w', x) : stand(g, k, 'mop', ['    |', '    |', '___ |', '|__||', 'o  o#'], 'y', x))); ground(g, s, k, 'tiles', ['|___|___|___', '__|___|___|_'], 'c');
  }, { trim: 'c' });
  void scan; void type; void oval; void TAU; void P;
})();
