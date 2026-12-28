// An old computer terminal: cars typed out in green letters on a strip of dark glass.
// The style itself and its eight bodies. Scenery is in asciiscenes.js, moves in asciimoves.js.
(() => {
  const { STYLES, add, baked, lay } = Styles;
  const { P, oval, ink, inside, hash, TAU, at } = Styles.tools;
  const { hex, mix, clamp01, alpha } = Workshop;
  const CW = 1.86; // one letter
  const CH = 3.1;
  const GLASS = '#07130d';
  // The whole palette. It came with the machine.
  const INKS = { g: '#4dff88', d: '#1f9d55', y: '#ffc23a', w: '#f2fff6', r: '#ff5a4a', b: '#5aa8ff', m: '#ff7ad8', c: '#4af0ff', o: '#ff9a3a', k: '#4f6a5c' };
  const FONT = '"Cascadia Mono", Consolas, "Lucida Console", "DejaVu Sans Mono", monospace';

  // One letter in the middle of its cell. z: how many times bigger than usual.
  const put = (g, ch, cx, cy, color, z = 1, glow = true) => {
    if (ch === ' ') return;
    g.font = `700 ${CH * 0.98 * z}px ${FONT}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    if (glow) { g.lineJoin = 'round'; g.lineWidth = 0.9 * z; g.strokeStyle = alpha(color, 0.24); g.strokeText(ch, cx, cy); }
    g.fillStyle = color;
    g.fillText(ch, cx, cy);
  };
  const say = (g, text, x, y, color = INKS.g, z = 1) => { [...text].forEach((ch, i) => put(g, ch, x + (i + 0.5) * CW * z, y + CH * 0.52 * z, color, z)); };
  const middle = (g, text, x, y, color, z = 1) => say(g, text, x - (text.length * CW * z) / 2, y - (CH * z) / 2, color, z);
  const scan = (g, p, k = 0.2) => inside(g, p, () => { g.fillStyle = `rgba(0, 0, 0, ${k})`; for (let y = -60; y < 60; y += 0.7) g.fillRect(-40, y, 200, 0.24); });

  // The strip of glass behind each row, joined up: from its first letter to its last.
  function pane(rows, pad = 0.7) {
    const p = new Path2D();
    rows.forEach((row, y) => {
      const from = row.search(/\S/);
      if (from < 0) return;
      const to = row.trimEnd().length;
      p.roundRect(from * CW - pad, y * CH - (y ? 0.2 : pad * 0.8), (to - from) * CW + pad * 2, CH + (y === rows.length - 1 ? pad * 0.8 : 0.45), 0.8);
    });
    return p;
  }
  const glass = (g, p, color = GLASS, rim = '#2f7a50') => { ink(g, p, 0.95, rim); g.fillStyle = color; g.fill(p); };
  // rows of letters and rows of colours, laid down from x, y.
  function type(g, rows, inks, { x = 0, y = 0, back = true, color = GLASS, rim, only = null } = {}) {
    at(g, x, y, () => {
      const p = pane(rows);
      if (back) glass(g, p, color, rim);
      rows.forEach((row, j) => [...row].forEach((ch, i) => { const q = typeof inks === 'string' ? inks : (inks[j] || '')[i] || 'g'; if (ch === ' ' || (only && !only(i, j, ch))) return; put(g, ch, (i + 0.5) * CW, (j + 0.52) * CH, INKS[q] || INKS.g); }));
      if (back) scan(g, p);
    });
  }
  const cut = (id, w, h, k, draw) => baked(`ascii.${id}`, w, h, k, draw);
  // The nearest thing the palette has.
  const near = new Map();
  function inkFor(r, gr, b) {
    const id = `${r >> 4},${gr >> 4},${b >> 4}`;
    if (!near.has(id)) {
      const top = Math.max(r, gr, b, 1);
      const grey = (top - Math.min(r, gr, b)) / top < 0.2;
      let out;
      if (grey) out = top > 200 ? [242, 255, 246] : top > 120 ? [150, 190, 168] : [79, 106, 92];
      else out = [r, gr, b].map((v) => Math.min(255, Math.round(30 + (v / top) ** 1.25 * 225)));
      near.set(id, out);
    }
    return near.get(id);
  }

  STYLES.ascii = {
    fps: 30, takes: 1, sculpted: true, line: '#04100a', lined: false,
    // Moves half a letter at a time, or not at all.
    pose(g, s, { size: [w, h] }) { const t = Sprites.pace(s, 5, 15); g.translate(0, Math.round(Math.sin(t)) * (s.speed > 0.05 ? -0.5 : 0)); void w; void h; },
    frog(c, x, y, look, mood) {
      const p = P(`M${x - 4.4} ${y + 1}C${x - 4.6} ${y - 1.6} ${x - 4} ${y - 2.4} ${x - 3.6} ${y - 2.8}C${x - 3.6} ${y - 5.2} ${x - 0.5} ${y - 5.2} ${x - 0.4} ${y - 3.2}H${x + 0.4}C${x + 0.5} ${y - 5.2} ${x + 3.6} ${y - 5.2} ${x + 3.6} ${y - 2.8}C${x + 4} ${y - 2.4} ${x + 4.6} ${y - 1.6} ${x + 4.4} ${y + 1}C${x + 4} ${y + 4} ${x - 4} ${y + 4} ${x - 4.4} ${y + 1}Z`);
      ink(c, p, 1.1, '#07130d'); this.coat(c, p, [x - 4.6, y - 5, 9.2, 9], '#4dff60');
      for (const d of [-1, 1]) { c.fillStyle = GLASS; c.fill(oval(x + d * 1.9, y - 2.8, 1.45)); put(c, mood === 'blink' ? '-' : mood === 'scared' ? 'O' : 'o', x + d * 1.9 + look * 0.3, y - 2.9, INKS.w, 0.95, false); }
      c.fillStyle = GLASS; c.fillRect(x - 3, y - 0.1, 6, 2.2);
      if (mood === 'scared') put(c, 'o', x, y + 0.9, INKS.w, 0.8, false); else for (const [i, ch] of [...'\\__/'].entries()) put(c, ch, x - 2.1 + i * 1.4, y + 0.6, INKS.w, 0.72, false);
    },
    face(c, x, y, look, mood) {
      for (const d of [-1, 1]) { c.fillStyle = GLASS; c.fill(oval(x + d * 1.9, y - 0.6, 1.5)); put(c, mood === 'blink' ? '-' : mood === 'scared' ? 'O' : 'o', x + d * 1.9 + look * 0.3, y - 0.7, INKS.w, 0.9, false); }
      put(c, mood === 'scared' ? 'o' : 'v', x, y + 2.2, INKS.w, 0.7, false);
    },
    coat(g, p, [x, y, w, h], c) {
      const v = inkFor(...hex(c)); const color = `#${v.map((q) => q.toString(16).padStart(2, '0')).join('')}`;
      g.fillStyle = GLASS; g.fill(p); g.fillStyle = alpha(color, 0.34); g.fill(p);
      inside(g, p, () => { for (let j = 0; j * 1.9 < h + 1; j++) for (let i = 0; i * 1.25 < w + 1; i++) put(g, '#%=+'[(i + j * 3) % 4], x + i * 1.25 + 0.5, y + j * 1.9 + 0.9, alpha(color, 0.62), 0.6, false); });
      ink(g, p, 0.5, color);
    },
    // Loading.
    turn(g, angle, s, k) {
      g.save(); g.translate(-7, -7); lay(g, cut('hub', 14, 14, k, (c) => { c.translate(7, 7); glass(c, oval(0, 0, 4.3)); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; at(c, Math.cos(a) * 3.45, Math.sin(a) * 3.45, () => { c.rotate(a + Math.PI / 2); put(c, '-', 0, 0.1, INKS.g, 0.8); }); } })); g.restore();
      const n = ((Math.floor(angle * 1.3) % 4) + 4) % 4;
      put(g, '|/-\\'[n], 0, 0.1, INKS.y, 1.25);
    },
    puff(c, n) { const ch = ['%', '0', '~'][n]; c.font = `700 5px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 1.5; c.strokeStyle = GLASS; c.strokeText(ch, 0, 0); put(c, ch, 0, 0, [INKS.g, INKS.d, INKS.y][n], 1.5); },
    // Any other part, retyped. Each cell gets a tint of its colour and a letter about as busy as it is.
    remake(g, s, { M }) {
      const [cw, ch] = Math.min(s.w, s.h) < 6 ? [1.25, 1.7] : [1.5, 2.1];
      const [nx, ny] = [Math.max(1, Math.round(s.w / cw)), Math.max(1, Math.round(s.h / ch))];
      const [ux, uy] = [s.w / nx, s.h / ny];
      const cell = (i, j) => {
        const c = [0, 0, 0]; let on = 0;
        for (let q = 0; q < 12; q++) { const a = s.spot((i + ((q % 3) + 0.5) / 3) * ux, (j + (Math.floor(q / 3) + 0.5) / 4) * uy); if (s.shape(a) < 0.5) continue; on++; for (let n = 0; n < 3; n++) c[n] += s.rgb[a * 3 + n]; }
        return on < 5 ? null : c.map((v) => v / on);
      };
      const grid = Array.from({ length: ny }, (_, j) => Array.from({ length: nx }, (_, i) => cell(i, j)));
      const on = (i, j) => !!(grid[j] && grid[j][i]);
      const rgb = (v, a = 1) => `rgba(${v.map(Math.round).join()}, ${a})`;
      for (const pass of [0, 1, 2]) grid.forEach((row, j) => row.forEach((c, i) => {
        if (!c) return;
        const [x, y] = [i * ux, j * uy];
        const v = inkFor(...c);
        if (pass === 0) { g.fillStyle = '#2f7a50'; g.fillRect(x - 0.42, y - 0.42, ux + 0.84, uy + 0.84); return; }
        const l = (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255;
        if (pass === 1) { g.fillStyle = GLASS; g.fillRect(x - 0.05, y - 0.05, ux + 0.1, uy + 0.1); g.fillStyle = rgb(v, l < 0.18 ? 0.04 : 0.42); g.fillRect(x - 0.05, y - 0.05, ux + 0.1, uy + 0.1); return; }
        const [L, R, U, D] = [on(i - 1, j), on(i + 1, j), on(i, j - 1), on(i, j + 1)];
        const mark = !U && !L ? '/' : !U && !R ? '\\' : !D && !L ? '\\' : !D && !R ? '/' : !L || !R ? '|' : !U ? '-' : !D ? '_' : l < 0.18 ? '.' : ':+=*%#@'[Math.min(6, Math.floor(l * 7.4))];
        g.font = `700 ${uy * 1.02}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = rgb(l < 0.18 ? [79, 106, 92] : v); g.fillText(mark, x + ux / 2, y + uy * 0.54);
      }));
      void M;
    },
  };
  Styles.ascii = { CW, CH, GLASS, INKS, FONT, put, say, middle, scan, pane, glass, type, cut };
  // The highlight that keeps going along the code.
  const sweepAt = (time, i, long, speed = 12) => ((time * speed - i) % long + long) % long < 2.4;

  // ---------- hello, world ----------
  add('body.helloworld', {
    style: 'ascii', size: [54, 19], axles: [12, 41], rise: 9, seat: [27, -4], open: true, top: [27, -8.6], nose: [53, 12], pipe: [0, 13],
    draw(c) { type(c, ['.---------------------------.', '|                           |', '|  print("hello, world")    |', '|                           |', '|      > hello, world       |', "'---------------------------'"], ['ggggggggggggggggggggggggggggg', 'g                           g', 'g  cccccwyyyyyyyyyyyyyyw    g', 'g                           g', 'g      d wwwwwwwwwwwww      g', 'ggggggggggggggggggggggggggggg']); },
    live(g, s) { if (Math.floor(s.time * 2.4) % 2) { g.fillStyle = INKS.w; g.fillRect(23 * CW, 4 * CH + 0.3, CW * 0.9, CH * 0.8); } },
  });

  // ---------- my folder ----------
  add('body.folder', {
    style: 'ascii', size: [54, 23], axles: [12, 42], rise: 9, seat: [40, 0.4], open: true, top: [40, -4], nose: [53, 16], pipe: [0, 16],
    draw(c) { type(c, [' .--------.                   ', '/          \\_________________ ', '|  C:\\FROG                   |', '|   +-- flies.txt       12K  |', '|   +-- flies(2).txt    12K  |', '|   +-- final_FINAL.txt  0K  |', "'----------------------------'"], [' yyyyyyyyyy                   ', 'yyyyyyyyyyyyyyyyyyyyyyyyyyyyy ', 'y  wwwwwww                   y', 'y   ddd ggggggggg       ccc  y', 'y   ddd gggggggggggg    ccc  y', 'y   ddd ggggggggggggggg  cc  y', 'yyyyyyyyyyyyyyyyyyyyyyyyyyyyyy'], { rim: '#a07a1a' }); },
    live(g, s) { const n = Math.floor(s.time * 1.1) % 3; const y = (3 + n) * CH; g.save(); g.globalAlpha *= 0.28; g.fillStyle = INKS.g; g.fillRect(7.6 * CW, y + 0.1, 19.6 * CW, CH - 0.2); g.restore(); put(g, '>', 2.4 * CW, y + CH * 0.52, INKS.w); },
  });

  // ---------- a worm, as they used to come ----------
  add('body.worm', {
    style: 'ascii', size: [56, 16], axles: [11, 42], rise: 9, seat: [23, 0], open: true, top: [23, -4.4], nose: [55, 6], pipe: [0, 10],
    draw() {},
    live(g, s) {
      // Six o's in a trench coat.
      const w = Sprites.pace(s, 4, 15);
      for (let i = 5; i >= 0; i--) { const y = 9 - Math.max(0, Math.sin(w - i * 0.95)) * (1.6 + s.speed * 3); at(g, 6 + i * 7.2, y, () => { glass(g, oval(0, 0, 5)); ink(g, oval(0, 0, 4.1), 0.4, INKS.g); put(g, '@%8&0#'[i], 0, 0.2, [INKS.g, INKS.y, INKS.c, INKS.m, INKS.o, INKS.b][i], 1.7); for (const d of [-1.6, 1.6]) put(g, Math.sin(w * 2 + i) * d > 0 ? '/' : '\\', d, 5.9, INKS.d, 0.8); }); }
      const y = 5 - Math.max(0, Math.sin(w - 6 * 0.95)) * 2; at(g, 49.6, y, () => { put(g, '\\', -1.6, -7.4 + Math.sin(w) * 0.3, INKS.g, 1.1); put(g, '/', 1.8, -7.4 - Math.sin(w) * 0.3, INKS.g, 1.1); glass(g, oval(0, 0, 6)); ink(g, oval(0, 0, 5.1), 0.45, INKS.g); const b = s.time % 3.4 < 0.15 || s.mood === 'blink'; for (const d of [-1.7, 1.7]) put(g, b ? '-' : s.mood === 'scared' ? 'O' : 'o', d + s.look * 0.4, -1, INKS.w, 1.1); put(g, s.mood === 'scared' ? 'o' : 'u', 0, 1.9, INKS.y, 1.1); });
    },
  });

  // ---------- the invader ----------
  const INVADER = [['  *      *  ', '   *    *   ', '  ********  ', ' ** **** ** ', '************', '* ******** *', '* *      * *', '   **  **   '], ['  *      *  ', '*  *    *  *', '* ******** *', '*** **** ***', '************', ' ********** ', '  *      *  ', ' *        * ']];
  add('body.invader', {
    style: 'ascii', size: [52, 25], axles: [13, 39], rise: 9, seat: [26, 15], open: true, foremost: true, top: [26, 0], nose: [50, 14], pipe: [2, 16],
    draw() {},
    live(g, s, k) { const n = Math.floor(Sprites.pace(s, 2.4, 9)) % 2; const dx = [0, 0.8, 0, -0.8][Math.floor(s.time * 2) % 4]; at(g, dx, 0, () => lay(g, cut(`invader${n}`, 52, 26, k, (c) => { c.scale(1.24 * 1.86 / CW, 1); type(c, INVADER[n].map((r) => [...r].map((q) => (q === '*' ? '##' : '  ')).join('')), INVADER[n].map((r) => [...r].map((q) => 'mm').join(''))); }))); if (s.speed > 0.3) { const q = (s.time * 2) % 1; g.save(); g.globalAlpha *= 1 - q; put(g, '|', 58 + q * 12, 13, INKS.y, 1.3); g.restore(); } },
  });

  // ---------- installer, nearly ----------
  add('body.installer', {
    style: 'ascii', size: [58, 22], axles: [13, 45], rise: 9, seat: [45, -2.4], open: true, top: [45, -7], nose: [57, 15], pipe: [0, 15],
    draw(c) { type(c, ['.=======[ SETUP ]=========.', '|                          |___ ', '|  Installing hop.exe      |   |', '|  [                    ]  |   |', '|                          |[O]|', '|        [ Cancel? ]       |   |', "'=========================='---'"], ['bbbbbbbbbwwwwwbbbbbbbbbbbbb', 'b                          bbbb ', 'b  wwwwwwwwwwwwwwwwww      b   b', 'b  d                    d  b   b', 'b                          byyyb', 'b        yyyyyyyyyyy       b   b', 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb'], { rim: '#3a6ac0' }); },
    live(g, s) {
      // Goes up fast, slows down, and spends the rest of its life on ninety-nine.
      const t = (s.time * (0.12 + s.speed * 0.1)) % 1; const q = t > 0.96 ? 0 : 0.99 * (1 - (1 - Math.min(1, t * 1.9)) ** 3); const n = Math.floor(q * 20);
      for (let i = 0; i < 20; i++) put(g, i < n ? '#' : '.', (4.5 + i) * CW, 3.52 * CH, i < n ? INKS.g : INKS.k); say(g, `${String(Math.floor(q * 100)).padStart(2)}%`, 12.4 * CW, 4 * CH, INKS.y); put(g, '|/-\\'[Math.floor(s.time * 8) % 4], 22.6 * CW, 2.52 * CH, INKS.y);
    },
  });

  // ---------- a frog that has something to say ----------
  const WISDOM = ['hop first.', 'eat the fly.', 'ribbit.', 'log off.', 'be the pond.', '404: legs'];
  add('body.fortune', {
    style: 'ascii', size: [58, 25], axles: [13, 44], rise: 9, seat: [28, 1], open: true, top: [28, -3.6], nose: [57, 13], pipe: [0, 18],
    draw(c) { type(c, ['   .-.       .-.     ', '  ( @ )_____( @ )    ', ' /               \\   ', '(    \\_______/    )--.', ' \\  \\         /  /   |', '--)--)-------(--(----|', "'--------------------'"], ['   ggg       ggg     ', '  gwwwggggggggwwwg    ', ' g               g   ', 'g    ggggggggg    gggg', ' g  g         g  g   g', 'gggggggggggggggggggggg', 'dddddddddddddddddddddd'], { x: 15, y: 3 }); },
    live(g, s) {
      const n = Math.floor(s.time / 4.2) % WISDOM.length; const t = s.time % 4.2; const text = WISDOM[n].slice(0, Math.floor(t * 14)); if (t < 3.9 && text) { const w = WISDOM[n].length * CW * 0.86 + 3; const p = P(`M${1.6} -12H${w}Q${w + 1.6} -12 ${w + 1.6} -10.4V-7.4Q${w + 1.6} -5.8 ${w} -5.8H15L17.4 -1L10.6 -5.8H1.6Q0 -5.8 0 -7.4V-10.4Q0 -12 1.6 -12Z`); glass(g, p, GLASS, INKS.y); say(g, text, 1.6, -10.2, INKS.y, 0.86); }
      const b = s.time % 3.7 < 0.14; if (b) for (const x of [4.5, 14.5]) { g.fillStyle = GLASS; g.fillRect(15 + (x - 0.5) * CW, 3 + CH + 0.2, CW, CH - 0.4); put(g, '-', 15 + x * CW, 3 + 1.52 * CH, INKS.w); }
    },
  });

  // ---------- frog.exe ----------
  const CAR = [['         .---------------.        ', '        /   [=]  |        \\       ', '       /    [=]  |         \\      ', ' .----/__________|__________\\---. ', '[##]  01101000 01101111 01110000 O>', '[##]____________________________#]', " '-----------------------------'  "], ['         ggggggggggggggggg        ', '        g   ddd  g        g       ', '       g    ddd  g         g      ', ' ggggggggggggggggggggggggggggggg  ', 'rrrr  dddddddd dddddddd dddddddd yy', 'rrrrggggggggggggggggggggggggggggyy', ' ggggggggggggggggggggggggggggggg  ']];
  add('body.frogexe', {
    style: 'ascii', size: [64, 22], axles: [14, 49], rise: 9, seat: [41, 6.6], open: true, foremost: true, top: [33, -1], nose: [64, 14], pipe: [0, 14],
    draw(c) { type(c, CAR[0], CAR[1]); },
    live(g, s) {
      const bits = CAR[0][4]; for (let i = 6; i < 32; i++) if (bits[i] !== ' ' && sweepAt(s.time, i, 34, 12 + s.speed * 20)) put(g, bits[i], (i + 0.5) * CW, 4.52 * CH, INKS.w);
      const on = Math.floor(s.time * 6) % 3; for (const y of [1, 2]) { g.fillStyle = GLASS; g.fillRect(13 * CW, y * CH + 0.3, CW, CH - 0.6); put(g, '=-~'[(on + y) % 3], 13.5 * CW, (y + 0.52) * CH, INKS.d); }
    },
  });

  // ---------- the mainframe ----------
  add('body.mainframe', {
    style: 'ascii', size: [60, 31], axles: [13, 46], rise: 9, seat: [46, 15], window: P(`M${20 * CW} ${3.1 * CH}H${30 * CW}V${7 * CH}H${20 * CW}Z`), top: [46, 4.4], nose: [59, 24], pipe: [0, 24],
    draw(c) { type(c, ['.-----------------.             ', '|  .---.   .---.  |             ', '| (     ) (     ) |-----------. ', "|  '---'   '---'  |           |", '|  =============  |           |', '| :............:  |           |', '| :............:  |           |', '|  TAPE 1  TAPE 2 |___________|', '|_________________|           |', "'-----------------'-----------'"], ['ccccccccccccccccccc             ', 'c  ggggg   ggggg  c             ', 'c g     g g     g cggggggggggggg ', 'c  ggggg   ggggg  g           g', 'c  ddddddddddddd  g           g', 'c dkkkkkkkkkkkkd  g           g', 'c dkkkkkkkkkkkkd  g           g', 'c  yyyyyy  yyyyyy gggggggggggggg', 'cccccccccccccccccccc           g', 'ggggggggggggggggggggggggggggggg'], { rim: '#2a7a8a' }); },
    live(g, s) {
      const a = Sprites.pace(s, 3, 13); for (const [i, x] of [5.5, 13.5].entries()) at(g, x * CW, 2.55 * CH, () => { ink(g, oval(0, 0, 3.4, 3), 0.3, INKS.g); g.rotate(i ? a : a * 0.8); for (let q = 0; q < 3; q++) { g.rotate(TAU / 3); put(g, '|', 0, -1.7, INKS.y, 0.55, false); } put(g, 'o', 0, 0, INKS.w, 0.7, false); });
      const n = Math.floor(s.time * 7); for (let j = 0; j < 2; j++) for (let i = 0; i < 12; i++) if (hash(i + j * 12, n >> (i % 3)) > 0.55) put(g, 'o', (3.5 + i) * CW, (5.52 + j) * CH, [INKS.r, INKS.y, INKS.g][(i + j) % 3], 0.9);
    },
  });
  Object.assign(Styles.ascii, { CAR, INVADER, sweepAt });
})();
