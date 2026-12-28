// Toy bricks. Everything is built on a grid out of studded pieces, so nothing has a curve it didn't pay for.
// The style itself and its eight bodies. Scenery is in studsscenes.js, moves in studsmoves.js.
(() => {
  const { STYLES, add, baked, lay } = Styles;
  const { P, oval, ink, inside, hash, TAU, at } = Styles.tools;
  const { hex, mix, shade } = Workshop;
  const U = 2.5; // one stud across, and one brick high
  const PIECES = { r: '#d42a22', y: '#f5c518', w: '#f2f2ee', k: '#34383f', s: '#a3abb6', g: '#43a53b', b: '#1f6fd0', c: '#8fd6f5', o: '#f58220', l: '#a9d92f', n: '#8a5230', t: '#dcc48e', p: '#f29ac0', v: '#7a4ab8', d: '#1f7a34', a: '#6a727e', T: '#1aa8a0' };
  const rr = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };

  // One piece, its top left at 0,0. n: studs across. o.kind: slope, back (a slope the other way), round, flat, eye, light.
  function piece(g, n, color, { kind = '', studs = true, u = U, h = u, clear = 0 } = {}) {
    const w = n * u;
    if (studs && kind !== 'flat') for (let i = kind === 'back' ? n - 1 : 0; i < (kind === 'slope' ? 1 : n); i++) {
      const x = i * u;
      g.fillStyle = shade(color, 0.8); g.fill(rr(x + u * 0.18, -u * 0.26, u * 0.64, u * 0.4, u * 0.08));
      g.fillStyle = shade(color, 1.2); g.fillRect(x + u * 0.24, -u * 0.24, u * 0.5, u * 0.09);
      ink(g, rr(x + u * 0.18, -u * 0.26, u * 0.64, u * 0.4, u * 0.08), u * 0.055, shade(color, 0.4));
    }
    const p = kind === 'slope' ? P(`M0 0H${u * 0.9}L${w} ${h * 0.76}V${h}H0Z`) : kind === 'back' ? P(`M${w} 0H${w - u * 0.9}L0 ${h * 0.76}V${h}H${w}Z`) : rr(0, 0, w, h, kind === 'round' || kind === 'light' ? u * 0.32 : u * 0.06);
    const f = g.createLinearGradient(0, 0, 0, h);
    [shade(color, 1.12), color, shade(color, 0.82)].forEach((v, i) => f.addColorStop([0, 0.35, 1][i], v));
    g.save();
    if (clear) g.globalAlpha *= clear;
    g.fillStyle = f;
    g.fill(p);
    g.restore();
    inside(g, p, () => {
      g.fillStyle = 'rgba(255, 255, 255, 0.42)'; g.fillRect(0, 0, w, h * 0.1);
      g.fillStyle = 'rgba(255, 255, 255, 0.2)'; g.fillRect(0, 0, u * 0.11, h);
      g.fillStyle = 'rgba(0, 0, 0, 0.2)'; g.fillRect(0, h * 0.88, w, h * 0.12); g.fillRect(w - u * 0.1, 0, u * 0.1, h);
      if (n > 1) { g.fillStyle = 'rgba(255, 255, 255, 0.13)'; g.fill(P(`M${w * 0.12} 0H${w * 0.34}L${w * 0.16} ${h}H${w * -0.06}Z`)); }
      if (kind === 'light') { g.fillStyle = 'rgba(255, 255, 230, 0.75)'; g.fill(oval(w / 2, h / 2, w * 0.3, h * 0.26)); }
    });
    ink(g, p, u * 0.085, shade(color, 0.36));
    if (kind === 'eye') { g.fillStyle = '#16181d'; g.fill(oval(w / 2, h * 0.52, u * 0.3)); g.fillStyle = '#ffffff'; g.fill(oval(w / 2 - u * 0.09, h * 0.4, u * 0.09)); }
  }

  // Turns rows of letters into pieces, breaking joints from one course to the next the way you're meant to.
  // Capitals mean something: > and < after nothing; see MARKS.
  const MARKS = { '/': 'back', '\\': 'slope' };
  function plan(rows, longest = 4) {
    const list = [];
    rows.forEach((row, y) => {
      let x = 0;
      while (x < row.length) {
        const ch = row[x];
        if (ch === ' ' || ch === '.') { x++; continue; }
        let n = 1;
        while (row[x + n] === ch && n < longest && !((x + n + y * 2) % longest === 0)) n++;
        list.push({ x, y, n, color: PIECES[ch] || '#ffffff', ch });
        x += n;
      }
    });
    const there = (x, y) => y >= 0 && rows[y] && rows[y][x] && rows[y][x] !== ' ' && rows[y][x] !== '.';
    for (const q of list) { q.above = Array.from({ length: q.n }, (_, i) => there(q.x + i, q.y - 1)).every(Boolean); }
    return list;
  }
  // slopes: { 'x,y': 'slope' | 'back' | 'light' | 'round' | 'flat' } by where the piece starts.
  function build(g, rows, { kinds = {}, u = U, x = 0, y = 0, longest = 4, clear = 'c' } = {}) {
    const list = plan(rows, longest);
    for (const q of [...list].sort((a, b) => b.y - a.y)) at(g, x + q.x * u, y + q.y * u, () => piece(g, q.n, q.color, { kind: kinds[`${q.x},${q.y}`] || '', studs: !q.above, u, clear: clear.includes(q.ch) ? 0.84 : 0 }));
    return list;
  }
  const cut = (id, w, h, k, draw) => baked(`studs.${id}`, w, h, k, draw);

  function tyre(g, r, a, hub = '#d9dde3') {
    g.save();
    g.rotate(a);
    const p = new Path2D();
    for (let i = 0; i < 28; i++) for (const [q, R] of [[i / 28, i % 2 ? r : r * 0.9], [(i + 1) / 28, i % 2 ? r : r * 0.9]]) p.lineTo(Math.cos(q * TAU) * R, Math.sin(q * TAU) * R);
    p.closePath();
    g.fillStyle = '#24272d'; g.fill(p); ink(g, p, r * 0.06, '#0f1114'); ink(g, oval(0, 0, r * 0.74), r * 0.07, '#444a54');
    g.fillStyle = hub; g.fill(oval(0, 0, r * 0.56)); ink(g, oval(0, 0, r * 0.56), r * 0.06, '#5c646f');
    for (let i = 0; i < 6; i++) { g.rotate(TAU / 6); g.fillStyle = '#8a929e'; g.fill(oval(0, -r * 0.36, r * 0.1)); }
    g.fillStyle = '#3b4048'; g.fillRect(-r * 0.06, -r * 0.2, r * 0.12, r * 0.4); g.fillRect(-r * 0.2, -r * 0.06, r * 0.4, r * 0.12);
    g.restore();
  }

  // A shape, filled in with one-stud pieces wherever it's more in than out.
  function tiled(g, p, [x, y, w, h], color, u = 1.55) {
    const t = Sprites.canvas(1, 1).getContext('2d');
    const [nx, ny] = [Math.ceil(w / u), Math.ceil(h / u)];
    const [ox, oy] = [x + (w - nx * u) / 2, y + (h - ny * u) / 2];
    const rows = Array.from({ length: ny }, (_, j) => Array.from({ length: nx }, (_, i) => (t.isPointInPath(p, ox + (i + 0.5) * u, oy + (j + 0.5) * u) ? 'x' : ' ')).join(''));
    for (const q of plan(rows, 3).sort((a, b) => b.y - a.y)) at(g, ox + q.x * u, oy + q.y * u, () => piece(g, q.n, color, { studs: !q.above, u }));
  }

  STYLES.studs = {
    fps: 30, takes: 1, sculpted: true, line: '#16181d', lined: false,
    // Rattles, being held together by nothing but friction.
    pose(g, s, { size: [w, h] }) { const t = Sprites.pace(s, 9, 34); g.translate(w / 2, h); g.rotate(Math.sin(t * 0.7) * s.speed * 0.012); g.translate(-w / 2, -h - Math.abs(Math.sin(t)) * (0.12 + s.speed * 0.7)); },
    frog(c, x, y, look, mood) {
      const u = 1.75;
      const G = '#43a53b';
      const [l, t] = [x - 2.5 * u, y - 2.6 * u];
      for (const [cx, cy, n, studs] of [[0, 3, 2, 0], [2, 3, 3, 0], [0, 2, 5, 0]]) at(c, l + cx * u, t + cy * u, () => piece(c, n, G, { u, studs: !!studs }));
      at(c, l + 2 * u, t + 1 * u, () => piece(c, 1, G, { u }));
      for (const cx of [0, 3]) at(c, l + cx * u, t + u, () => piece(c, 2, '#f2f2ee', { u, studs: false }));
      for (const cx of [0, 3]) at(c, l + cx * u, t + u - u * 0.55, () => piece(c, 2, G, { u, h: u * 0.6 }));
      for (const cx of [1, 4]) { c.fillStyle = '#16181d'; if (mood === 'blink') c.fillRect(l + (cx - 0.5) * u, t + u * 1.5, u, u * 0.18); else c.fill(oval(l + cx * u + look * u * 0.36, t + u * 1.55, u * (mood === 'scared' ? 0.2 : 0.36))); }
      c.fillStyle = '#1d5a1a';
      if (mood === 'scared') c.fill(oval(x, t + 3.2 * u, 0.7, 0.8)); else { c.fillRect(l + u * 0.8, t + 2.95 * u, 3.4 * u, u * 0.24); c.fillRect(l + u * 0.6, t + 2.6 * u, u * 0.3, u * 0.6); c.fillRect(l + 4.1 * u, t + 2.6 * u, u * 0.3, u * 0.6); }
    },
    coat: (g, p, box, c) => tiled(g, p, box, c),
    turn: (g, angle) => tyre(g, 4.7, angle),
    // Loose ones.
    puff(c, n) { c.rotate([0.5, -0.4, 1][n]); c.translate([-2.5, -1.25, -1.25][n], -1.2); piece(c, [2, 1, 1][n], ['#a3abb6', '#f2f2ee', '#f5c518'][n]); },
    // Any other part, rebuilt from whatever was in the box. Round things are seen from on top, so the studs face you.
    remake(g, s) {
      const u = Math.min(s.w, s.h) < 6 ? 1.25 : 1.6;
      const [nx, ny] = [Math.max(1, Math.round(s.w / u)), Math.max(1, Math.round(s.h / u))];
      const [ux, uy] = [s.w / nx, s.h / ny];
      const above = s.w === s.h && s.w >= 7; // a wheel
      const cells = Array.from({ length: ny }, (_, j) => Array.from({ length: nx }, (_, i) => {
        // The colour most of the spot is, not the average, or everything goes brown.
        const seen = new Map();
        let on = 0;
        for (let q = 0; q < 16; q++) {
          const at0 = s.spot((i + ((q % 4) + 0.5) / 4) * ux, (j + (Math.floor(q / 4) + 0.5) / 4) * uy);
          if (s.shape(at0) < 0.5 || s.solid[at0] < 0.3) continue;
          on++;
          const c = [0, 1, 2].map((n) => Math.round(s.rgb[at0 * 3 + n] / 20) * 20);
          const id = c.join();
          seen.set(id, (seen.get(id) || 0) + 1);
        }
        if (on < 7) return null;
        return [...seen].sort((a, b) => b[1] - a[1])[0][0];
      }));
      const name = (id) => `#${id.split(',').map((v) => Math.min(255, Math.max(18, +v)).toString(16).padStart(2, '0')).join('')}`;
      for (let j = ny - 1; j >= 0; j--) {
        let i = 0;
        while (i < nx) {
          const id = cells[j][i];
          if (!id) { i++; continue; }
          let n = 1;
          while (!above && i + n < nx && cells[j][i + n] === id && n < 3 && (i + n + j) % 3) n++;
          const open = above ? false : Array.from({ length: n }, (_, q) => !(j && cells[j - 1][i + q])).some(Boolean);
          at(g, i * ux, j * uy, () => {
            g.scale(1, uy / ux);
            piece(g, n, name(id), { u: ux, studs: open });
            if (above) { const c = name(id); g.fillStyle = shade(c, 0.75); g.fill(oval(ux * 0.54, ux * 0.56, ux * 0.3)); g.fillStyle = shade(c, 1.16); g.fill(oval(ux * 0.48, ux * 0.48, ux * 0.28)); }
          });
          i += n;
        }
      }
    },
  };
  Styles.studs = { U, PIECES, piece, plan, build, cut, tyre, tiled, rr, shade, mix, hex, MARKS, hash };

  // ---------- the first thing anyone builds ----------
  const FIRST = ['      cc              ', '      c  c            ', '     bb  cc           ', ' rr ybbyyybg          ', ' rrggggwwwoooyyyyrr   ', ' bbbbbbyyyyrrrrgggww  ', ' kkkkkkkkkkkkkkkkkkk  '];
  add('body.firstbuild', {
    style: 'studs', size: [52, 18], axles: [11, 39], rise: 9, seat: [20, 2.4], open: true, top: [20, -3], nose: [49, 11], pipe: [1, 13],
    draw(c) { build(c, FIRST.slice(2), { y: 5.4, kinds: { '16,2': 'slope', '18,3': 'light' }, longest: 3 }); at(c, 27.5, 2.9, () => piece(c, 1, PIECES.c, { kind: 'slope', clear: 0.8 })); at(c, 5, 2.9, () => piece(c, 1, '#f5c518')); },
    live(g, s) { const w = Math.sin(Sprites.pace(s, 6, 20)) * 0.3; at(g, 6.2, 2.4, () => { g.rotate(w - s.speed * 0.4); g.translate(-1.25, -5); at(g, 0, 2.5, () => piece(g, 1, '#a3abb6')); piece(g, 1, '#d42a22'); }); },
  });

  // ---------- digger ----------
  add('body.digger', {
    style: 'studs', size: [56, 16], axles: [12, 36], rise: 9, seat: [18, 3.4], window: P('M11 -2H25V9.4H11Z'), top: [18, -6], nose: [55, 11], pipe: [0, 11],
    draw(c) {
      c.fillStyle = '#22262d'; c.fillRect(11, -2.4, 14, 12);
      build(c, ['   yyyyyyyy          ', '   k      k          ', '   k      cc         ', '   k      yy         ', ' yyyyyyyyyyyyyyyyy   ', 'kyyyyyyyyaaaayyyyyy  ', 'kyyyykkkkkkkkkkyyyyy ', ' kkkkkkkkkkkkkkkkkk  '], { y: -5, kinds: { '16,4': 'slope', '18,5': 'light' } });
    },
    live(g, s) {
      // Up, over, down, and a bit more on the desktop each time.
      const t = Sprites.pace(s, 1.6, 5); const [a, b] = [-0.55 + Math.sin(t) * 0.18, 0.9 + Math.sin(t + 1.1) * 0.28];
      at(g, 40, 9, () => { g.rotate(a); at(g, 0, -1.6, () => { piece(g, 5, '#f5c518', { studs: false, h: 2.8 }); }); at(g, 12, 0, () => { g.rotate(b); at(g, -1, -1.2, () => piece(g, 3, '#f5c518', { studs: false, h: 2.4 })); at(g, 6, 0, () => { g.rotate(0.5 - b * 0.5); const p = 'M0 -2.6H2.4V2.6H7L5.6 6H-0.8Z'; g.fillStyle = '#a3abb6'; g.fill(P(p)); inside(g, P(p), () => { g.fillStyle = 'rgba(255, 255, 255, 0.4)'; g.fillRect(0, -2.6, 0.6, 9); }); ink(g, P(p), 0.25, '#3a4048'); for (const x of [2.8, 4.4, 6]) { g.fillStyle = '#5c646f'; g.fill(P(`M${x} 2.6l0.5 -1.3l0.5 1.3Z`)); } }); g.fillStyle = '#34383f'; g.fill(oval(0, 0, 1)); }); g.fillStyle = '#34383f'; g.fill(oval(0, 0, 1.2)); });
    },
  });

  // ---------- rocket, on the way to somewhere flat ----------
  add('body.brickrocket', {
    style: 'studs', size: [60, 18], axles: [10, 48], rise: 9, seat: [30, 5], window: oval(30, 4.6, 4.4, 4.2), top: [30, -5], nose: [59, 14], pipe: [0, 14],
    draw(c) {
      build(c, ['  r                     ', '  rr wwwwwwwwwwwwww     ', '  srrwwwwwwwwwwwwwwrrr  ', '  srrbbbbwwwwwwwwwwrrrrr', '  srrwwwwwwwwwwwwwwrrr  ', '  rr wwwwwwwwwwwwww     ', '  r  a        a         ', 'kkkkkkkkkkkkkkkkkkkkkkk ', 'kaakkaakkaakkaakkaakyyr '], { y: -5, kinds: { '19,2': 'slope', '22,3': 'slope', '20,8': 'light', '18,1': 'slope' } });
      c.fillStyle = '#0f1a2a'; c.fill(oval(30, 4.6, 4.8, 4.6)); ink(c, oval(30, 4.6, 4.8, 4.6), 1, '#a3abb6'); ink(c, oval(30, 4.6, 5.3, 5.1), 0.25, '#3a4048');
    },
    live(g, s) { const f = Math.floor(s.time * 9) % 3; for (const [i, y] of [0.4, 2.9, 5.4].entries()) at(g, 4.6 - 2.5 * (1 + ((f + i) % 3) * 0.5 + (s.speed > 0.4 ? 1 : 0)), y, () => piece(g, 1 + (s.speed > 0.4 && (f + i) % 3 ? 1 : 0), ['#f58220', '#f5c518', '#d42a22'][(i + f) % 3], { studs: false, clear: 0.9 })); g.save(); g.fillStyle = 'rgba(255, 255, 255, 0.35)'; g.fill(oval(28.4, 2.8, 1.5, 0.9, -0.6)); g.restore(); },
  });

  // ---------- blocky dinosaur ----------
  add('body.brickdino', {
    style: 'studs', size: [58, 23], axles: [18, 38], rise: 9, seat: [27, 5.6], open: true, top: [27, 1], nose: [57, 5], pipe: [0, 15], headroom: 4,
    behind(g, s) { const w = Math.sin(Sprites.pace(s, 4, 12)) * 0.1; at(g, 14, 15, () => { g.rotate(w); for (const [i, [n, h]] of [[3, 0], [2, 1], [2, 1], [1, 2]].entries()) at(g, -(i * 4.4) - n * 2.5 + 1, -2.4 - i * 1.6 + h * 0.3, () => piece(g, n, i % 2 ? '#1f7a34' : '#43a53b', { studs: true })); }); },
    draw(c) {
      build(c, ['                gggggg ', '                gggggggg', '     o  o       gggggggg', '    ooooooo   ggggwwwwww', '   gggggggggggggggg     ', '  ggggggggggggggggggggg ', '  gggllllllllllggg      ', '  ggllllllllllllg       ', '  dddddddddddddd        '], { y: 0, x: -1, kinds: { '20,0': 'slope', '5,2': 'round', '8,2': 'round' } });
      at(c, 45, 1.2, () => piece(c, 2, '#f2f2ee', { kind: 'eye', studs: false, h: 2.4 })); for (const x of [45.6, 49, 52.4]) { c.fillStyle = '#d42a22'; } c.fillStyle = '#16181d'; c.fill(oval(56, 3.4, 0.5)); for (const x of [45, 47.4, 49.8, 52.2, 54.6]) ink(c, P(`M${x} 9.9v-2.3`), 0.2, '#8a929e');
    },
    live(g, s) { const w = Sprites.pace(s, 6, 16); for (const [x, o] of [[40, 0], [43.4, 1.4]]) at(g, x, 15, () => { g.rotate(0.5 + Math.sin(w + o) * 0.35); piece(g, 1, '#1f7a34', { studs: false, h: 3.6 }); at(g, 0.6, 2.4, () => piece(g, 2, '#f2f2ee', { studs: false, u: 1.5, h: 1.2 })); }); },
  });

  // ---------- pirate ship ----------
  add('body.brickpirate', {
    style: 'studs', size: [62, 25], axles: [15, 45], rise: 9, seat: [15, 5], open: true, top: [15, 0.4], nose: [61, 12], pipe: [0, 18], headroom: 12,
    draw(c) {
      build(c, ['              n         ', '              n         ', '              n         ', '              n         ', '              n         ', '              n         ', ' yy           n         ', 'nnnnn         n       nn', 'nyynnnnnnnnnnnnnnnnnnnnn', 'nnnnnnnnnnnnnnnnnnnnnnn ', ' tttttttttttttttttttttt ', ' nnnknnnknnnknnnknnnnn  ', '  nnnnnnnnnnnnnnnnnnn   ', '   nnnnnnnnnnnnnnnn     '], { y: -10, x: 1, kinds: { '22,7': 'back' } });
      for (const x of [11, 21, 31, 41]) { c.fillStyle = '#34383f'; c.fill(rr(x - 2, 17.6, 5, 2.6, 0.5)); ink(c, rr(x - 2, 17.6, 5, 2.6, 0.5), 0.25, '#101216'); c.fillStyle = '#0a0b0e'; c.fill(oval(x + 2.6, 18.9, 0.7, 0.9)); }
    },
    live(g, s) {
      const w = Sprites.pace(s, 3, 9); const puffed = 1 + s.speed * 0.6;
      // Sails are the only cloth in the box.
      const f = (y) => Math.sin(w + y) * 0.7; const sail = `M28 -11.4C${33 * 1 + puffed * 3 + f(0)} -10 ${35 + puffed * 3 + f(1)} -2 ${31 + f(2)} 4.6L27 4.4C30 -1 30 -7 28 -11.4Z`; const p = `M30 -11.6H49C${51 + puffed * 1.6 + f(0)} -6 ${51 + puffed * 1.6 + f(1)} -1 49 4H30C${32 + puffed + f(1)} -1 ${32 + puffed + f(0)} -6 30 -11.6Z`; void sail;
      g.fillStyle = '#f2f2ee'; g.fill(P(p)); inside(g, P(p), () => { g.fillStyle = '#d42a22'; for (const x of [33, 40, 47]) g.fillRect(x, -13, 3.4, 20); g.fillStyle = 'rgba(0, 0, 0, 0.12)'; g.fillRect(28, 0, 26, 6); }); ink(g, P(p), 0.3, '#3a2a2a');
      at(g, 40.6, -4, () => { g.fillStyle = '#16181d'; g.fill(oval(0, -0.6, 2.7, 2.3)); g.fillRect(-1.4, 0.8, 2.8, 1.7); g.fillStyle = '#f2f2ee'; g.fill(oval(-1, -0.6, 0.65)); g.fill(oval(1, -0.6, 0.65)); });
      at(g, 36, -14.2, () => { piece(g, 1, '#8a5230'); at(g, -5 + Math.sin(w * 2) * 0.4, 0.2, () => piece(g, 2, '#34383f', { studs: false, h: 2.2 })); });
      // Whatever's on lookout is one piece.
      const up = Math.abs(Math.sin(w * 1.6)) * 0.6; at(g, 56.6, 4.6 - up, () => { piece(g, 1, '#f58220', { h: 2.6 }); at(g, 0, -2.3, () => piece(g, 1, '#f5c518', { kind: 'eye' })); });
    },
  });

  // ---------- grand prix winner, with instructions ----------
  const RACER = [' yyy                    ', ' k k                    ', ' rrr   kk               ', 'rrrrrr rk    cc         ', 'rrrwwrrrrr  rrrrrr      ', 'rrrwwrrrrrrrrrrrrwwrrrr ', 'krrrrrrbbbbbbbbrrrrrrrry', 'kkkkkkkkkkkkkkkkkkkkkkkkk'];
  add('body.brickracer', {
    style: 'studs', size: [63, 18], axles: [12, 48], rise: 9, seat: [26, 2.6], open: true, top: [26, -2], nose: [62, 14], pipe: [0, 11],
    draw(c) { build(c, RACER, { y: -2.6, kinds: { '16,4': 'slope', '14,3': 'slope', '21,5': 'slope', '23,6': 'light' } }); at(c, 7.6, 7.2, () => { c.fillStyle = '#16181d'; c.font = '900 5px "Arial Black", system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1', 2.4, 2.9); }); },
    live(g, s) { const f = Math.floor(s.time * 14) % 2; if (s.speed > 0.3) at(g, -4.6 - f * 1.4, 9, () => piece(g, 1 + f, f ? '#f5c518' : '#f58220', { studs: false, clear: 0.9, h: 2 })); for (const y of [6.6, 9.4]) at(g, -2, y, () => piece(g, 1, '#a3abb6', { studs: false, h: 1.8 })); },
  });

  // ---------- rescue truck, 412 pieces ----------
  const TRUCK = ['   yyyyyyyyyy            ', '   c        cc           ', '   cr       cc           ', '   rr       cc           ', 'rrrrrr     ksrrrrr       ', 'rrrrrrrrrrrrrrrrrrrrrrr  ', 'owwwwwwwwwwwwwwwwwwwwwyy ', 'rrrrrrrrrrrrrrrrrrrrssss ', ' kkkkkkkkkkkkkkkkkkkkkkk '];
  add('body.rescue', {
    style: 'studs', size: [62, 19], axles: [13, 47], rise: 9, seat: [21, 4.4], window: P('M11.6 -1.4H30.4V8.6H11.6Z'), top: [19, -6.4], nose: [61, 13], pipe: [0, 15],
    draw(c) {
      c.fillStyle = '#22262d'; c.fillRect(12, -1.4, 18.6, 10);
      build(c, TRUCK, { y: -4.4, kinds: { '12,1': 'slope', '16,4': 'slope', '20,5': 'slope', '22,6': 'light', '0,6': 'round' } });
      at(c, 12, 8.4, () => { c.fillStyle = '#d42a22'; });
    },
    live(g, s) {
      const n = Math.floor(s.time * 5) % 2;
      for (const [x, color, on] of [[12.6, '#1f6fd0', n], [21.4, '#f58220', !n]]) { if (on) { g.fillStyle = Workshop.alpha(color, 0.25); g.fill(oval(x + 2.5, -7.4, 6, 4.4)); } at(g, x, -9, () => piece(g, 2, on ? shade(color, 1.35) : color, { kind: on ? 'light' : 'round' })); } at(g, 17.6, -8.6, () => piece(g, 1.5, '#a3abb6', { kind: 'flat', h: 2.1 }));
      // The hook at the back, for whoever built theirs without reading.
      const w = Math.sin(Sprites.pace(s, 4, 14)) * 0.12; at(g, 3, 5, () => { g.rotate(-0.7 + w * 0.3); at(g, 0, -1, () => piece(g, 3, '#f5c518', { studs: false, h: 2 })); }); at(g, 8.8 - 14, -0.6, () => { g.rotate(w); });
    },
  });

  // ---------- three in one ----------
  const CARSET = ['   bb kk     c          ', ' bbbbbbbb    cbbbb      ', 'ybbbbwwwwwwwwwwwbbbbbb  ', 'rbbbbbbbbbbbbbbbbbbbbbyy', ' kkkkkkkkkkkkkkkkkkkkkk '];
  add('body.switcher', {
    style: 'studs', size: [60, 16], axles: [12, 45], rise: 9, seat: [24, 1.6], open: true, top: [24, -3], nose: [59, 11], pipe: [0, 11],
    draw(c) { build(c, CARSET, { y: 3.1, kinds: { '16,1': 'slope', '13,1': 'slope', '20,2': 'slope', '22,3': 'light', '1,1': 'back' } }); },
    live(g, s) {
      // Bits of the other two sets, bolted on where they'll be handy.
      const w = Math.sin(Sprites.pace(s, 3, 10)) * 0.05; at(g, 8, 6, () => { g.rotate(-0.12 + w - s.speed * 0.06); g.translate(-7, -4); at(g, 0, 2.4, () => piece(g, 5, '#f5c518', { h: 1.7 })); at(g, 0, 0, () => piece(g, 1, '#d42a22')); });
      at(g, 41, 5.2, () => { g.fillStyle = 'rgba(255, 255, 255, 0.3)'; }); for (const x of [45, 47.5, 50]) at(g, x, 7.8 + (x - 45) * 0.2, () => piece(g, 1, '#a3abb6', { studs: false, u: 1.6, h: 2.2 }));
    },
  });
  Object.assign(Styles.studs, { TRUCK, CARSET, RACER });
})();
