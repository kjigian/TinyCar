// Origami: flat sheets with sharp creases. The style itself and its eight bodies.
// Scenery is in paperscenes.js, moves in papermoves.js. Same rules as styles.js and the skins files.
(() => {
  const { STYLES, add, baked, lay, tools } = Styles;
  const { P, oval, ink, hash, rng, TAU, at } = tools;
  const { css, shade } = Styles.glass;
  const RED = '#d6202f';
  const LINING = '#fbf3e2'; // the white back of every sheet
  const DARK = '#2a1a22';
  const clamp01 = (v) => Math.min(1, Math.max(0, v));

  // ---------- printed paper ----------
  // Each print is a small square that repeats. size: how wide one is. strong: how well it shows on a small car.
  const PRINTS = {
    fibre: { size: 24, strong: 1, draw(c, n) {
      const rand = rng(8);
      for (let i = 0; i < 420; i++) {
        const [x, y, a] = [rand() * n, rand() * n, rand() * TAU];
        c.strokeStyle = i % 2 ? 'rgba(255, 255, 255, 0.13)' : 'rgba(60, 20, 20, 0.08)';
        c.lineWidth = 0.1;
        for (const [dx, dy] of [[0, 0], [n, 0], [0, n], [-n, 0], [0, -n]]) c.stroke(P(`M${x + dx} ${y + dy}l${Math.cos(a) * 1.6} ${Math.sin(a) * 1.6}`));
      }
    } },
    waves: { size: 3.2, draw(c) { // overlapping waves, in gold
      c.lineWidth = 0.26;
      c.strokeStyle = 'rgba(255, 214, 120, 0.85)';
      for (let row = -1; row < 5; row++) for (let i = -1; i < 3; i++) for (const r of [1.55, 1, 0.45]) { c.beginPath(); c.arc(i * 3.2 + (row % 2) * 1.6, row * 1.6, r, Math.PI, TAU); c.stroke(); }
    } },
    dots: { size: 2.6, strong: 0.5, draw(c, n) { c.fillStyle = 'rgba(255, 255, 255, 0.75)'; for (const [x, y] of [[0, 0], [n, 0], [0, n], [n, n], [n / 2, n / 2]]) c.fill(oval(x, y, 0.42)); } },
    checks: { size: 4, strong: 0.7, draw(c) { c.fillStyle = 'rgba(255, 255, 255, 0.3)'; c.fillRect(0, 0, 2, 2); c.fillRect(2, 2, 2, 2); } },
    blossom: { size: 9, strong: 0.7, draw(c, n) {
      for (const [x, y, r, a] of [[2.4, 2.6, 1.5, 0.2], [6.8, 6.6, 1.15, 0.9], [7, 1.6, 0.7, 0], [2, 7, 0.8, 0.5]]) {
        c.fillStyle = 'rgba(255, 246, 236, 0.85)';
        for (let i = 0; i < 5; i++) c.fill(oval(x + Math.cos(a + (i / 5) * TAU) * r * 0.62, y + Math.sin(a + (i / 5) * TAU) * r * 0.62, r * 0.46));
        c.fillStyle = 'rgba(255, 196, 90, 0.95)';
        c.fill(oval(x, y, r * 0.26));
      }
    } },
    news: { size: 14, strong: 0.6, draw(c, n) {
      c.fillStyle = 'rgba(40, 36, 48, 0.5)';
      for (const x of [0.6, 7.6]) for (let y = 0.6, i = 0; y < n; y += 1.05, i++) {
        if (x > 1 && i > 3 && i < 8) { if (i === 4) { c.fillStyle = 'rgba(40, 36, 48, 0.28)'; c.fillRect(x, y, 5.8, 3.8); c.fillStyle = 'rgba(40, 36, 48, 0.5)'; } continue; }
        c.fillRect(x, y, i === 0 ? 5.8 : 4 + hash(i, x) * 1.8, i === 0 ? 0.75 : 0.36);
      }
    } },
    ruled: { size: 8, strong: 0.9, draw(c, n) { c.fillStyle = 'rgba(70, 140, 220, 0.6)'; for (let y = 1; y < n; y += 2) c.fillRect(0, y, n, 0.24); } },
    leaves: { size: 6, strong: 0.5, draw(c) { // hemp leaves: triangles all the way down
      c.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      c.lineWidth = 0.22;
      c.stroke(P('M0 0L6 6M6 0L0 6M0 3H6M3 0V6M0 0L3 1.2L6 0M0 6L3 4.8L6 6M0 0L1.2 3L0 6M6 0L4.8 3L6 6'));
    } },
  };
  const rolls = new Map();
  function print(g, name, k, turn = 0, [ax, ay] = [0, 0]) {
    const id = `${name}@${k}`;
    if (!rolls.has(id)) {
      if (rolls.size > 60) rolls.clear();
      const { size, draw } = PRINTS[name];
      const px = Math.max(4, Math.round(size * k));
      const c = Sprites.canvas(px, px);
      const q = c.getContext('2d');
      q.scale(px / size, px / size);
      draw(q, size);
      rolls.set(id, { p: q.createPattern(c, 'repeat'), z: size / px });
    }
    const { p, z } = rolls.get(id);
    p.setTransform(new DOMMatrix().translate(ax, ay).rotate((turn * 180) / Math.PI).scale(z));
    return p;
  }

  // ---------- folding ----------
  // One flat piece of a sheet. light: how much it catches. pat and turn: its print, which turns with the fold.
  // lift: how far it stands off whatever is behind it.
  function facet(g, pts, color, light, k, { pat = null, turn = 0, lift = 0, edge = true } = {}) {
    const p = new Path2D();
    pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
    p.closePath();
    const c = shade(color, light);
    const [[ax, ay], [bx, by], [cx, cy]] = pts;
    const grad = g.createLinearGradient((ax + bx) / 2, (ay + by) / 2, cx, cy);
    grad.addColorStop(0, css(shade(c, 1.1)));
    grad.addColorStop(1, css(shade(c, 0.9)));
    if (lift) {
      g.save();
      g.shadowColor = 'rgba(50, 10, 20, 0.5)';
      g.shadowBlur = lift * k;
      g.shadowOffsetY = lift * 0.5 * k;
      g.fillStyle = grad;
      g.fill(p);
      g.restore();
    } else {
      g.fillStyle = grad;
      g.fill(p);
    }
    const before = g.globalAlpha;
    if (pat) {
      const { strong = 0 } = PRINTS[pat];
      const show = Math.max(strong, clamp01((k - 1.5) / 5)) * (light < 0.85 ? 0.6 : 0.95); // too fine to see when the car is small
      if (show > 0.1) {
        g.globalAlpha = before * show;
        g.fillStyle = print(g, pat, k, turn, pts[0]);
        g.fill(p);
      }
    }
    g.globalAlpha = before;
    g.fillStyle = print(g, 'fibre', k);
    g.fill(p);
    if (!edge) return;
    g.lineJoin = 'round';
    g.lineWidth = 0.22;
    g.strokeStyle = css(shade(c, light > 0.95 ? 1.5 : 1.28), 0.9); // the crease catches light
    g.stroke(p);
  }
  // A whole model: [points, colour, light, options] for each piece, back to front.
  // A faint dark line goes round everything first, so white paper still shows on a white window.
  function fold(g, list, k = g.getTransform().a, rim = 0.9) {
    if (rim) {
      const all = new Path2D();
      for (const [pts] of list) { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); all.addPath(p); }
      ink(g, all, rim, 'rgba(54, 30, 44, 0.62)');
    }
    for (const [pts, color, light = 1, o] of list) facet(g, pts, color, light, k, o);
  }
  const eye = (g, x, y, r, look = 0) => {
    g.fillStyle = '#ffffff';
    g.fill(oval(x, y, r));
    g.fillStyle = DARK;
    g.fill(oval(x + r * 0.25 + look, y, r * 0.62));
  };
  Styles.paper = { facet, fold, print, eye, RED, LINING, DARK, PRINTS };

  // ---------- the style ----------
  STYLES.paper = {
    fps: 30, takes: 1,
    frog(g, x, y, look, mood) {
      const k = g.getTransform().a;
      fold(g, [
        [[[x - 4.4, y + 0.4], [x, y - 2.6], [x, y + 4.6]], '#5fb548', 1.08],
        [[[x + 4.4, y + 0.4], [x, y - 2.6], [x, y + 4.6]], '#5fb548', 0.8],
        [[[x - 3.9, y - 1.4], [x - 2, y - 4.4], [x - 0.4, y - 1.6]], '#5fb548', 1.2],
        [[[x + 3.9, y - 1.4], [x + 2, y - 4.4], [x + 0.4, y - 1.6]], '#5fb548', 0.92],
      ], k, 0.6);
      for (const d of [-1, 1]) {
        g.fillStyle = LINING;
        g.fill(oval(x + d * 2.05, y - 1.9, 1.15));
        g.fillStyle = DARK;
        if (mood === 'blink') g.fillRect(x + d * 2.05 - 0.9, y - 2, 1.8, 0.4);
        else g.fill(oval(x + d * 2.05 + look * 0.4, y - 1.85, mood === 'scared' ? 0.4 : 0.65));
      }
      ink(g, P(`M${x - 1.6} ${y + 1.5}L${x} ${y + 2.3}L${x + 1.6} ${y + 1.5}`), 0.4, '#2f5f21');
    },
    // A rosette: a pleated strip pulled round into a circle.
    wheel(g) {
      const k = g.getTransform().a;
      const n = 16;
      const spot = (i, r) => [Math.cos((i / n) * TAU) * r, Math.sin((i / n) * TAU) * r];
      ink(g, oval(0, 0, 4.8), 0.8, 'rgba(54, 30, 44, 0.7)');
      for (let i = 0; i < n; i++) facet(g, [spot(i, 4.9), spot(i + 1, 4.9), [0, 0]], i % 4 < 2 ? RED : LINING, i % 2 ? 0.8 : 1.05, k);
      for (let i = 0; i < 8; i++) facet(g, [spot(i * 2, 2), spot(i * 2 + 2, 2), [0, 0]], '#e9b53c', i % 2 ? 0.82 : 1.1, k);
    },
    // A little dart, thrown out of the back.
    puff(g, n) {
      const k = g.getTransform().a;
      const c = ['#ffffff', '#ffd45a', '#8fd0f0'][n];
      g.rotate([-0.5, 0.2, -0.1][n]);
      fold(g, [[[[-3.4, 0], [2.6, -1.9], [2, 0.2]], c, 1.06], [[[-3.4, 0], [2, 0.2], [1.4, 1.9]], c, 0.74], [[[-3.4, 0], [2, 0.2], [2.7, 1.3]], c, 0.94]], k, 0.55);
    },
  };

  // ---------- the paper boat ----------
  const NEWS = '#f2ecdf';
  add('body.paperboat', {
    style: 'paper', size: [48, 24], axles: [13, 35], rise: 4, seat: [35, 7.6], open: true, top: [35, 3.6], nose: [46, 9], pipe: [3, 16],
    draw(g) {
      fold(g, [
        [[[23, -3.6], [12.4, 15], [23, 15]], NEWS, 1.06, { pat: 'news', turn: 0.1, lift: 0.4 }],
        [[[23, -3.6], [33.6, 15], [23, 15]], NEWS, 0.82, { pat: 'news', turn: -0.1 }],
        [[[0.4, 6], [13, 14], [9.6, 24]], '#d8452f', 0.8, { lift: 0.5 }],
        [[[47.6, 6], [33, 14], [37.6, 24]], '#d8452f', 0.92, { lift: 0.5 }],
        [[[0.4, 6], [23, 15.4], [9.6, 24]], NEWS, 1.08, { pat: 'news', turn: 0.36, lift: 0.7 }],
        [[[47.6, 6], [23, 15.4], [37.6, 24]], NEWS, 0.94, { pat: 'news', turn: -0.38 }],
        [[[23, 15.4], [9.6, 24], [37.6, 24]], NEWS, 1.02, { pat: 'news', turn: 0 }],
        [[[23, 15.4], [16.3, 19.7], [30.3, 19.7]], '#d8452f', 1.05, { lift: 0.3 }],
      ]);
      fold(g, [[[[22.6, -4], [22.6, -0.8], [18, -2.6]], '#d8452f', 1.1]], undefined, 0.6);
    },
  });

  // ---------- the paper plane ----------
  const SHEET = '#fdfdfb';
  add('body.paperplane', {
    style: 'paper', size: [54, 19], axles: [16, 35], rise: 6, seat: [17, 1.6], open: true, top: [17, -2.4], nose: [51, 9], pipe: [3, 14],
    behind(g, s, size, k) {
      const flap = Math.sin(Sprites.pace(s, 2.4, 11)) * (0.4 + s.speed * 0.8);
      fold(g, [[[[54, 9], [3, -5 + flap], [12, 6]], SHEET, 0.78, { pat: 'ruled', turn: 0.24 }]], k);
    },
    draw(g) {
      const k = g.getTransform().a;
      fold(g, [
        [[[54, 9], [11, 5.4], [9, 19]], SHEET, 0.7, { pat: 'ruled', turn: -0.1 }],
        [[[54, 9], [9, 19], [18, 19]], SHEET, 0.84, { pat: 'ruled', turn: -0.16 }],
        [[[54, 9], [-1, 9.4], [11, 5.4]], SHEET, 1.02, { pat: 'ruled', turn: 0.04, lift: 0.5 }],
        [[[54, 9], [-1, 9.4], [6, 14.8]], SHEET, 0.94, { pat: 'ruled', turn: 0.02, lift: 0.8 }],
      ], k);
      // It used to be somebody's homework.
      ink(g, P('M9 6.4L8.2 14'), 0.3, 'rgba(230, 70, 80, 0.75)');
      at(g, 14, 12.6, () => {
        g.rotate(-0.08);
        g.font = 'italic bold 5px "Segoe Print", "Comic Sans MS", cursive';
        g.fillStyle = '#d8303a';
        g.textAlign = 'left';
        g.fillText('A+', 0, 0);
        ink(g, P('M-1 -1.4C-2 -6.4 9 -7 8.8 -1.6C8.6 2.2 -0.6 2.2 -0.6 -1.8'), 0.4, '#d8303a');
      });
    },
  });

  // ---------- the fortune teller ----------
  // Four pockets round one point. Fingers not included.
  const FLAPS = ['#e8443a', '#f2b91f', '#2f8fd8', '#4fae4a'];
  const pocket = (tip, a, b, color, light, dot, k) => {
    const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    return [[[tip, a, mid], color, light * 1.08, { pat: dot, lift: 0.4 }], [[tip, b, mid], color, light * 0.86, { pat: dot }]];
  };
  function teller(g, s, k, front) {
    const open = 0.5 + 0.5 * Math.sin(Sprites.pace(s, 2.2, 10));
    const w = 17 + open * 4.4;
    const up = 2.6 - open * 2.4;
    const foot = [23, 23.6];
    if (!front) {
      fold(g, [
        ...pocket([23 - w * 0.62, up - 4.4], [23, 9], [7, 12], FLAPS[2], 0.82, 'leaves', k),
        ...pocket([23 + w * 0.62, up - 4.4], [23, 9], [39, 12], FLAPS[3], 0.82, 'dots', k),
        [[[7, 12], [23, 9], [39, 12], foot], LINING, 0.74],
      ], k);
      return;
    }
    const [l, r] = [[23 - w - 1.6, up + 3], [23 + w + 1.6, up + 3]];
    fold(g, [
      [[l, [23, 13.6], foot], FLAPS[0], 1.06, { pat: 'checks', turn: 0.5, lift: 0.8 }],
      [[l, foot, [23 - w * 0.66, 18.6]], FLAPS[0], 0.8, { pat: 'checks', turn: 0.5 }],
      [[r, [23, 13.6], foot], FLAPS[1], 1.04, { pat: 'blossom', turn: -0.4, lift: 0.8 }],
      [[r, foot, [23 + w * 0.66, 18.6]], FLAPS[1], 0.82, { pat: 'blossom', turn: -0.4 }],
    ], k);
    g.font = 'bold 4.6px "Segoe Print", "Comic Sans MS", cursive';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (const [x, n] of [[23 - w * 0.5, 3], [23 + w * 0.5, 8]]) {
      g.fillStyle = LINING;
      g.fill(oval(x, 13.4, 2.7));
      g.fillStyle = DARK;
      g.fillText(n, x, 13.7);
    }
  }
  add('body.fortuneteller', {
    style: 'paper', size: [46, 24], axles: [13, 33], rise: 5, seat: [23, 8.4], open: true, top: [23, 4.4], nose: [42, 14], pipe: [6, 19],
    behind(g, s, size, k) { teller(g, s, k, false); },
    draw() {},
    live(g, s, k) { teller(g, s, k, true); },
  });

  // ---------- the paper frog ----------
  const [LEAF, LIME] = ['#3f9a3a', '#7cc242'];
  add('body.paperfrog', {
    style: 'paper', size: [48, 20], axles: [13, 35], rise: 5, seat: [16.4, 3.2], open: true, top: [16.4, -0.8], nose: [46, 9], pipe: [1, 15],
    draw(g) {
      fold(g, [
        // Back leg, pleated like a spring, which is what it is.
        [[[1, 19.6], [2, 14.6], [13, 14]], LEAF, 0.72, { lift: 0.4 }],
        [[[1, 19.6], [13, 14], [15, 17]], LEAF, 0.95],
        [[[2, 14.6], [5.4, 10.4], [15, 12]], LEAF, 1.1],
        [[[2, 14.6], [15, 12], [13, 14.4]], LEAF, 0.8],
        // The body: a long wedge with its nose in the air.
        [[[4.6, 11], [22, 4.4], [24, 18.6]], LIME, 0.92, { pat: 'leaves', turn: 0.1, lift: 0.6 }],
        [[[4.6, 11], [24, 18.6], [12, 18.8]], LEAF, 0.86],
        [[[22, 4.4], [34, 1.4], [24, 18.6]], LIME, 1.1, { pat: 'leaves', turn: 0.5 }],
        [[[34, 1.4], [47.6, 9.4], [37, 17.4]], LIME, 1.02, { pat: 'leaves', turn: -0.4 }],
        [[[34, 1.4], [37, 17.4], [24, 18.6]], LIME, 0.84, { pat: 'leaves', turn: 0.5 }],
        [[[47.6, 9.4], [37, 17.4], [38.6, 11.6]], LINING, 0.98],
        // Front leg.
        [[[28, 15], [36, 14.4], [39.6, 20]], LEAF, 1, { lift: 0.4 }],
        [[[28, 15], [39.6, 20], [30, 20]], LEAF, 0.76],
        // The eye is a corner folded up.
        [[[31, 3.8], [35.4, -4.4], [40, 5.2]], LIME, 1.16, { lift: 0.4 }],
        [[[35.4, -4.4], [40, 5.2], [38.6, 0.4]], LEAF, 0.9],
      ]);
      eye(g, 35.4, 1.4, 1.7);
      ink(g, P('M38.6 11.8L46.4 9.8'), 0.4, '#2f5f21');
    },
  });

  // ---------- the paper crane ----------
  const wingOf = (g, k, s, far) => {
    // One hinge along the back, one crease down the middle. The tip lags behind the beat.
    const beat = Math.sin(Sprites.pace(s, 3.2, 9));
    const lag = Math.sin(Sprites.pace(s, 3.2, 9) - 0.8);
    const open = s.fly ? 0.36 : 0.46;
    const up = open + (0.16 + s.speed * 0.2) * beat;
    const tipUp = open + (0.2 + s.speed * 0.26) * lag;
    const [dx, dy, dim] = far ? [3.2, -1.2, 0.74] : [0, 0, 1];
    const rootA = [12 + dx, 19.6 + dy];
    const rootB = [26 + dx, 17 + dy];
    const hinge = [18.5 + dx, 18.4 + dy];
    const elbow = [15.4 + dx - up * 2, 18 + dy - 13 * Math.min(1, up + 0.45)];
    const tip = [7 + dx - tipUp * 3, 14 + dy - 27 * Math.min(1, tipUp + 0.22)];
    const back = [rootA[0] + (tip[0] - rootA[0]) * 0.55 - 1.5, rootA[1] + (tip[1] - rootA[1]) * 0.55];
    const front = [rootB[0] + (tip[0] - rootB[0]) * 0.5 + 1, rootB[1] + (tip[1] - rootB[1]) * 0.5 - 0.6];
    fold(g, [
      [[rootA, back, elbow, hinge], RED, (0.72 + up * 0.2) * dim, { pat: 'waves', turn: -1.2, lift: far ? 0 : 0.7 }],
      [[hinge, elbow, front, rootB], RED, (1 + up * 0.18) * dim, { pat: 'waves', turn: -0.7 }],
      [[back, tip, elbow], RED, 0.86 * dim, { pat: 'waves', turn: -1.2 }],
      [[elbow, tip, front], RED, 1.14 * dim, { pat: 'waves', turn: -0.7 }],
      [[front, tip, [front[0] + (tip[0] - front[0]) * 0.3 - 1.4, front[1] + (tip[1] - front[1]) * 0.3 + 1.2]], LINING, 1 * dim],
    ], k, 0.7);
  };
  add('body.papercrane', {
    style: 'paper', size: [52, 27], axles: [15, 35], rise: 8, seat: [31, 12.4], open: true, top: [31, 8], nose: [49, 10], pipe: [8, 20],
    behind(g, s, size, k) {
      wingOf(g, k, s, true);
      facet(g, [[36, 18], [25, 13.4], [15, 18.6]], RED, 0.62, k); // the far side of the pocket the driver sits in
    },
    draw(g) {
      fold(g, [
        // Tail, then neck: long spikes folded down the middle.
        [[[0.4, 3.4], [9, 15], [17, 25]], RED, 1.12, { pat: 'waves', turn: 0.8, lift: 0.4 }],
        [[[0.4, 3.4], [17, 25], [8, 20.4]], RED, 0.72],
        [[[44.6, 2.6], [36.6, 15], [33, 25]], RED, 0.78, { lift: 0.5 }],
        [[[44.6, 2.6], [33, 25], [42.4, 17.6]], RED, 1.14, { pat: 'waves', turn: 1.2 }],
        [[[44.6, 2.6], [51.6, 9], [43.4, 8.4]], RED, 0.95, { lift: 0.4 }],
        [[[44.6, 2.6], [51.6, 9], [46, 4.4]], LINING, 1],
        // The body, a diamond closed over itself.
        [[[11.6, 18], [25, 16.4], [24, 27]], RED, 0.94, { pat: 'waves', turn: 0.1, lift: 0.8 }],
        [[[25, 16.4], [39.6, 17.4], [24, 27]], RED, 1.12, { pat: 'waves', turn: -0.25 }],
        [[[11.6, 18], [24, 27], [13, 23.4]], RED, 0.7],
        [[[39.6, 17.4], [24, 27], [38, 23]], RED, 0.86],
        [[[11.6, 18], [25, 16.4], [39.6, 17.4], [25, 18.8]], LINING, 0.98],
      ], undefined, 0.7);
      g.fillStyle = DARK;
      g.fill(oval(46.2, 6.2, 0.6));
    },
    live(g, s, k) { wingOf(g, k, s, false); },
  });

  // ---------- the paper fox ----------
  const FUR = '#e8702a';
  add('body.paperfox', {
    style: 'paper', size: [52, 24], axles: [17, 35], rise: 6, seat: [25, 5.6], open: true, top: [25, 1.6], nose: [50, 13], pipe: [8, 20],
    behind(g, s, size, k) {
      // Nine tails, if you count them quickly.
      const wave = Sprites.pace(s, 1.9, 7);
      const spread = 1 - s.speed * 0.55;
      for (const row of [2, 1, 0]) for (let i = 0; i < 3; i++) {
        const n = row * 3 + i;
        const a = -0.95 + (i - 1) * 0.62 * spread + (row - 1) * 0.2 * spread + Math.sin(wave + n * 0.7) * 0.09 - s.speed * 0.28;
        at(g, 13.4, 18, () => {
          g.rotate(a);
          const z = 1 - row * 0.09;
          g.scale(z, z);
          g.translate(-6, -25);
          lay(g, baked('fox.tail', 12, 26, k, (c) => {
            c.translate(6, 25);
            fold(c, [
              [[[0, 0], [-4.6, -13], [0, -15]], FUR, 1.1, { pat: 'blossom', turn: 0.4, lift: 0.3 }], [[[0, 0], [4.6, -13], [0, -15]], FUR, 0.78],
              [[[-4.6, -13], [0, -15], [0, -24.6]], LINING, 1.02], [[[4.6, -13], [0, -15], [0, -24.6]], LINING, 0.84],
            ], undefined, 0.7);
          }));
        });
      }
    },
    draw(g) {
      fold(g, [
        [[[11, 12], [24, 9], [18, 23.6]], FUR, 0.9, { pat: 'blossom', turn: 0.2, lift: 0.6 }],
        [[[11, 12], [18, 23.6], [10.6, 23.6]], FUR, 0.72],
        [[[24, 9], [37, 10.4], [30, 23.6]], FUR, 1.06, { pat: 'blossom', turn: -0.2 }],
        [[[24, 9], [30, 23.6], [18, 23.6]], FUR, 0.98, { pat: 'blossom' }],
        [[[37, 10.4], [40, 23.6], [30, 23.6]], FUR, 0.8],
        [[[33, 15], [40.6, 17], [36, 23.6]], LINING, 1],
        // The head, all points.
        [[[31.4, 9.6], [33.4, -3.4], [39.4, 4.4]], FUR, 0.8, { lift: 0.5 }],
        [[[33, 6], [34, -0.6], [37.4, 4.4]], DARK, 1.3],
        [[[41, 3.4], [47, -4], [47.4, 8]], FUR, 1.14, { lift: 0.5 }],
        [[[43, 3], [46.2, -1], [46.2, 5.6]], DARK, 1.3],
        [[[31.4, 9.6], [40.4, 2.8], [47.4, 8], [42.4, 13.6]], FUR, 1.06, { pat: 'blossom', turn: 0.1, lift: 0.5 }],
        [[[31.4, 9.6], [42.4, 13.6], [37, 18]], LINING, 1.04],
        [[[47.4, 8], [51.8, 14], [42.4, 13.6]], FUR, 0.92],
        [[[42.4, 13.6], [51.8, 14], [37, 18]], LINING, 0.88],
      ]);
      facet(g, [[49.4, 12.4], [52.4, 14.4], [49.8, 15.4]], DARK, 1, g.getTransform().a);
      ink(g, P('M36.6 10.2L39.6 9L41.4 10.6'), 0.8, DARK); // eyes shut. It knows something
      ink(g, P('M45 10.4L46.6 9.8L47.8 11'), 0.8, DARK);
    },
  });

  // ---------- the paper dragon ----------
  const [JADE, GOLD] = ['#0f8a6a', '#f0b83a'];
  const batwing = (g, k, s, far) => {
    const beat = Math.sin(Sprites.pace(s, 2.6, 8));
    const lag = Math.sin(Sprites.pace(s, 2.6, 8) - 0.9);
    const up = (s.fly ? 0.62 : 0.72) + beat * (0.16 + s.speed * 0.2);
    const tip = (s.fly ? 0.6 : 0.74) + lag * (0.2 + s.speed * 0.24);
    const [dx, dy, dim] = far ? [5, -1.4, 0.72] : [0, 0, 1];
    const root = [27 + dx, 14 + dy];
    const wrist = [21 + dx, 14 + dy - 17 * up];
    const claws = [[9 + dx, 8 + dy - 20 * tip], [1 + dx, 13 + dy - 13 * tip], [3 + dx, 19 + dy - 7 * tip]];
    const hip = [14 + dx, 18 + dy];
    const web = [];
    const stops = [...claws, hip];
    for (let i = 0; i + 1 < stops.length; i++) {
      const [a, b] = [stops[i], stops[i + 1]];
      const dent = [(a[0] + b[0]) / 2 + (wrist[0] - (a[0] + b[0]) / 2) * 0.22, (a[1] + b[1]) / 2 + (root[1] - (a[1] + b[1]) / 2) * 0.22];
      const hub = i === stops.length - 2 ? root : wrist;
      web.push([[hub, a, dent], GOLD, (i % 2 ? 0.92 : 1.12) * dim, { pat: 'waves', turn: i, lift: far || i ? 0 : 0.8 }], [[hub, dent, b], GOLD, (i % 2 ? 1.02 : 0.8) * dim]);
    }
    fold(g, [...web, [[root, wrist, claws[2]], GOLD, 0.74 * dim], [[[root[0] + 1.6, root[1]], [wrist[0] + 0.6, wrist[1] - 1.6], [wrist[0] - 1.4, wrist[1] + 1], [root[0] - 1.6, root[1] + 1]], JADE, 1.1 * dim], [[[wrist[0] + 0.6, wrist[1] - 1.6], claws[0], [wrist[0] - 1, wrist[1] + 1]], JADE, 0.9 * dim]], k, 0.75);
  };
  add('body.paperdragon', {
    style: 'paper', size: [58, 28], axles: [19, 39], rise: 12, seat: [34, 9.4], open: true, top: [34, 5.4], nose: [55, 6], pipe: [6, 23],
    behind(g, s, size, k) {
      batwing(g, k, s, true);
      // A tail like a run of paper boats.
      const wave = Sprites.pace(s, 2.2, 8);
      let [x, y] = [15, 20];
      const list = [];
      for (let i = 0; i < 6; i++) {
        const a = 2.95 + i * 0.12 + Math.sin(wave - i * 0.8) * 0.22 * (0.5 + i * 0.16);
        const len = 4.2;
        const w = 3.6 - i * 0.5;
        const [nx, ny] = [x + Math.cos(a) * len, y + Math.sin(a) * len];
        const [px, py] = [-Math.sin(a) * w, Math.cos(a) * w];
        list.unshift([[[x + px * 1.2, y + py * 1.2], [nx, ny], [x, y]], JADE, 1.1], [[[x - px, y - py], [nx, ny], [x, y]], JADE, 0.78], [[[x + px, y + py], [x + px * 1.9 + Math.cos(a) * 2.6, y + py * 1.9 + Math.sin(a) * 2.6], [nx, ny]], GOLD, 1]);
        [x, y] = [nx - Math.cos(a) * 0.8, ny - Math.sin(a) * 0.8];
      }
      const a = 3.6 + Math.sin(wave - 5) * 0.3;
      list.unshift([[[x, y], [x + Math.cos(a - 0.6) * 5, y + Math.sin(a - 0.6) * 5], [x + Math.cos(a) * 6.6, y + Math.sin(a) * 6.6], [x + Math.cos(a + 0.6) * 5, y + Math.sin(a + 0.6) * 5]], RED, 1]);
      fold(g, list, k, 0.7);
      // Paper fire.
      const hot = Math.max(s.speed, s.fly ? 0.8 : 0, Math.sin(s.time * 0.9) > 0.86 ? 0.5 : 0);
      if (hot > 0.15) for (let i = 0; i < 5; i++) {
        const q = (s.time * 3.4 + i / 5) % 1;
        const r = (1 - q) * 2.6 * Math.min(1, hot * 1.6);
        const [fx, fy] = [57 + q * 11, 8.6 + Math.sin(i * 2.4 + s.time * 7) * q * 2.4];
        at(g, fx, fy, () => { g.rotate(q * 3 + i); fold(g, [[[[-r, r * 0.6], [r * 1.3, 0], [-r * 0.3, -r]], ['#ff5a2a', '#ffb52e', '#ffe58a'][i % 3], 1]], k, 0.5); });
      }
    },
    draw(g) {
      fold(g, [
        // Back spikes.
        ...[[17, 15.4], [21.6, 14], [41, 11]].map(([x, y]) => [[[x - 2.4, y + 1.6], [x - 0.4, y - 3.8], [x + 2.4, y + 1.2]], RED, 1.05]),
        [[[10, 18.6], [27, 14.4], [22, 28]], JADE, 0.92, { pat: 'waves', turn: 0.2, lift: 0.7 }],
        [[[10, 18.6], [22, 28], [13, 25]], JADE, 0.7],
        [[[27, 14.4], [44, 14.6], [36, 28]], JADE, 1.1, { pat: 'waves', turn: -0.2 }],
        [[[27, 14.4], [36, 28], [22, 28]], JADE, 1, { pat: 'waves' }],
        [[[44, 14.6], [46, 23], [36, 28]], GOLD, 0.9],
        // Neck and head.
        [[[39, 15], [45.4, 3.4], [44, 14.8]], JADE, 0.8, { lift: 0.4 }],
        [[[45.4, 3.4], [50, 8.4], [46, 22]], GOLD, 1.04],
        [[[45.4, 3.4], [44, 14.8], [46, 22]], JADE, 1.06, { pat: 'waves', turn: 1.2 }],
        [[[44.4, 2.6], [38, -5.4], [47, 0.6]], GOLD, 1.12, { lift: 0.3 }],
        [[[46.6, 1], [42.6, -8], [49, 0]], GOLD, 0.92],
        [[[43.6, 3.4], [49, -1.4], [51, 5.8]], JADE, 1.14, { lift: 0.5 }],
        [[[49, -1.4], [58.2, 4.2], [51, 5.8]], JADE, 0.98],
        [[[43.6, 3.4], [51, 5.8], [47, 9.6]], JADE, 0.8],
        [[[47, 9.6], [51, 5.8], [56.4, 9.6]], RED, 0.95],
        [[[47, 9.6], [56.4, 9.6], [50, 11.4]], JADE, 0.72],
        [[[54.6, 5], [55.8, 7.4], [56.6, 4.6]], LINING, 1],
      ]);
      const k = g.getTransform().a;
      facet(g, [[48.8, 2], [52.4, 3.4], [49.6, 4.2]], '#ffe58a', 1.1, k);
      g.fillStyle = DARK;
      g.fill(oval(50.4, 3.3, 0.55));
    },
    live(g, s, k) { batwing(g, k, s, false); },
  });

  // ---------- the pop-up castle ----------
  // Everything stands on the crease and folds back a little when the book gets going.
  const STONE = '#f4e6d2';
  const tower = (x, w, h, roof, light = 1) => [
    [[[x - w / 2, 23], [x - w / 2, 23 - h], [x, 23 - h], [x, 23]], STONE, light, { pat: 'checks', lift: 0.4 }],
    [[[x, 23], [x, 23 - h], [x + w / 2, 23 - h], [x + w / 2, 23]], STONE, light * 0.82, { pat: 'checks' }],
    [[[x - w / 2 - 1.2, 23 - h], [x, 23 - h - w * 1.05], [x, 23 - h]], roof, light * 1.1],
    [[[x, 23 - h - w * 1.05], [x + w / 2 + 1.2, 23 - h], [x, 23 - h]], roof, light * 0.78],
  ];
  add('body.popup', {
    style: 'paper', size: [54, 30], axles: [12, 41], rise: 12, seat: [27, 18.2], top: [27, 1], nose: [51, 26], pipe: [2, 27],
    window: P('M21.8 23.4V16.4Q22 11.8 27 11.6Q32 11.8 32.2 16.4V23.4Z'),
    behind(g, s, size, k) {
      const up = 1 - s.speed * 0.16 + Math.sin(Sprites.pace(s, 2.6, 13)) * (0.012 + s.speed * 0.03);
      at(g, 0, 24, () => {
        g.transform(1, 0, -s.speed * 0.1, up, 0, 0);
        g.translate(0, -24);
        // Sun on a spring, clouds on tabs, and the back row of towers.
        at(g, 8, -1.4 + Math.sin(s.time * 1.7) * 0.7, () => {
          ink(g, P('M0 0L1.6 5L-1 9L1.6 13L0 24'), 0.6, '#c8b8a8');
          g.rotate(s.time * 0.4);
          fold(g, Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * TAU; return [[[Math.cos(a - 0.3) * 3.6, Math.sin(a - 0.3) * 3.6], [Math.cos(a) * 6.4, Math.sin(a) * 6.4], [Math.cos(a + 0.3) * 3.6, Math.sin(a + 0.3) * 3.6]], '#ffb52e', i % 2 ? 1.08 : 0.88]; }), k, 0.5);
          fold(g, Array.from({ length: 8 }, (_, i) => { const [a, b] = [(i / 8) * TAU, ((i + 1) / 8) * TAU]; return [[[0, 0], [Math.cos(a) * 4, Math.sin(a) * 4], [Math.cos(b) * 4, Math.sin(b) * 4]], '#ffd84a', 0.92 + (i % 3) * 0.08]; }), k, 0.5);
        });
        lay(g, baked('popup.back', 54, 30, k, (c) => {
          fold(c, [...tower(13.4, 6.4, 13, '#3f8fd0', 0.9), ...tower(40.6, 6.4, 15, '#3f8fd0', 0.9), ...tower(20.6, 6.6, 20, '#d8452f', 0.94), ...tower(33.6, 6.6, 18, '#d8452f', 0.94)]);
        }));
        for (const [x, y, z, side] of [[45, 2, 1, 1], [1, 11, 0.7, -1]]) at(g, x + Math.sin(s.time * 0.8 + x) * 1.2 * side, y, () => {
          g.scale(z, z);
          lay(g, baked('popup.cloud', 14, 8, k, (c) => {
            c.save();
            c.shadowColor = 'rgba(50, 20, 40, 0.5)';
            c.shadowBlur = 0.7 * k;
            c.shadowOffsetY = 0.4 * k;
            c.fillStyle = '#ffffff';
            const p = P('M2 7Q-0.6 6.6 0.4 4.2Q1.4 2.4 3.6 3Q4.4 0.2 7.2 0.6Q9.6 0.8 10 2.8Q13.4 2.4 13.6 4.8Q13.6 7 11.6 7Z');
            c.fill(p);
            c.restore();
            ink(c, p, 0.25, 'rgba(120, 150, 180, 0.6)');
          }));
        });
        for (const [x, y] of [[20.6, -4.2], [33.6, -2.2]]) {
          ink(g, P(`M${x} ${y + 1.2}V${y - 3}`), 0.5, '#8a6a4a');
          const w = Math.sin(Sprites.pace(s, 5, 12) + x) * 0.7;
          fold(g, [[[[x, y - 3.2], [x - 4.4, y - 2 + w], [x, y - 0.6]], '#ffd84a', 1.05]], k, 0.5);
        }
      });
    },
    draw(g) {
      const k = g.getTransform().a;
      fold(g, [ // front wall and the gatehouse
        [[[9, 24], [9, 16.4], [27, 16.4], [27, 24]], STONE, 1, { pat: 'checks', lift: 0.5 }],
        [[[27, 24], [27, 16.4], [45, 16.4], [45, 24]], STONE, 0.86, { pat: 'checks' }],
        ...Array.from({ length: 6 }, (_, i) => [[[9.6 + i * 6.4, 16.6], [9.6 + i * 6.4, 14.4], [12.4 + i * 6.4, 14.4], [12.4 + i * 6.4, 16.6]], STONE, i < 3 ? 1.05 : 0.88]),
        [[[19, 24], [19, 9.4], [27, 9.4], [27, 24]], STONE, 1.06, { pat: 'checks', lift: 0.6 }],
        [[[27, 24], [27, 9.4], [35, 9.4], [35, 24]], STONE, 0.9, { pat: 'checks' }],
        [[[17.6, 9.6], [27, 2.4], [27, 9.6]], '#7a4ab8', 1.12, { pat: 'blossom', lift: 0.4 }],
        [[[27, 2.4], [36.4, 9.6], [27, 9.6]], '#7a4ab8', 0.82, { pat: 'blossom' }],
      ], k);
      const gate = P('M21.8 23.4V16.4Q22 11.8 27 11.6Q32 11.8 32.2 16.4V23.4Z');
      g.fillStyle = '#6a3f5a';
      g.fill(gate);
      ink(g, gate, 0.6, '#c89a6a');
      // The book it all comes out of.
      fold(g, [
        [[[3, 21.6], [27, 24.4], [27, 28.4], [1, 26]], '#fffaf0', 1, { lift: 0.4 }],
        [[[51, 21.6], [27, 24.4], [27, 28.4], [53, 26]], '#fffaf0', 0.9, { lift: 0.4 }],
        [[[0, 25.4], [27, 28], [27, 30.4], [0, 28]], '#a82a3a', 1.04, { pat: 'waves', lift: 0.3 }],
        [[[54, 25.4], [27, 28], [27, 30.4], [54, 28]], '#a82a3a', 0.8, { pat: 'waves' }],
      ], k);
      for (let i = 1; i < 4; i++) ink(g, P(`M${2.6 - i * 0.4} ${21.8 + i * 1.05}L27 ${24.4 + i}L${51.4 + i * 0.4} ${21.8 + i * 1.05}`), 0.2, 'rgba(140, 110, 90, 0.6)');
      fold(g, [ // hedges on the page
        ...[[7.4, 23.4], [14.4, 24], [40, 24], [47, 23.4]].flatMap(([x, y]) => [[[[x - 3, y], [x, y - 5.4], [x, y]], '#4fae4a', 1.1], [[[x, y - 5.4], [x + 3, y], [x, y]], '#4fae4a', 0.78]]),
      ], k, 0.6);
    },
    live() {},
  });
  Styles.paper.tower = tower;
  // A small crane, 26 by 22, flapping: beat runs from 0 to 7. For flocks.
  Styles.paper.mini = (k, color, pat, beat) => baked(`mini.${color}.${pat}.${beat}`, 26, 24, k, (c) => {
    const up = Math.sin((beat / 8) * TAU);
    const wing = (dx, dim) => [
      [[[8 + dx, 15], [6 + dx, 14 - 12 * up], [12.6 + dx, 14]], color, 1.12 * dim, { pat, turn: 0.4, lift: dx ? 0 : 0.4 }],
      [[[12.6 + dx, 14], [6 + dx, 14 - 12 * up], [16 + dx, 15]], color, 0.86 * dim, { pat, turn: -0.3 }],
    ];
    fold(c, [
      ...wing(2.4, 0.76),
      [[[0, 8], [6, 14], [10, 20]], color, 0.8], [[[22, 6], [16, 14], [13, 20]], color, 0.86], [[[22, 6], [26, 9.4], [21.6, 9.2]], color, 1.1],
      [[[6, 14.6], [13, 13.6], [12, 21]], color, 0.96, { pat }], [[[13, 13.6], [20, 14.4], [12, 21]], color, 1.12, { pat }],
      ...wing(0, 1),
    ], k, 0.7);
  });
})();
