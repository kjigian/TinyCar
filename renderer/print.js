// Woodblock prints: a carved line block first, then one flat colour at a time, on paper you can see the fibres of.
// The style itself and its eight bodies. Scenery is in printscenes.js, moves in printmoves.js.
(() => {
  const { STYLES, add, baked, lay, tools } = Styles;
  const { P, oval, ink, inside, rng, noise, TAU, at } = tools;
  const [SUMI, PAPER, INDIGO, BLUE, PALE, RED, ROSE, GOLD, GREEN, MOSS, BROWN, TAN] = ['#231f26', '#f3e8cf', '#1d3c6e', '#3f74a4', '#a9cbd4', '#c8402c', '#e79a8a', '#dfa63e', '#6f9468', '#3f6450', '#7a4a30', '#cfa878'];

  // ---------- ink and paper ----------
  // A tile of the wood's grain and the paper's fibres, laid over every colour.
  const tiles = new Map();
  function grain(g, kind) {
    const k = Math.max(1, Math.min(10, g.getTransform().a));
    if (!tiles.has(kind)) {
      const [W, H] = [160, 120];
      const c = Sprites.canvas(W, H);
      const q = c.getContext('2d');
      const img = q.createImageData(W, H);
      const wood = kind === 'wood';
      // Wraps round, so the tile has no edge.
      const soft = (x, y, px, py) => { const [fx, fy] = [x / px, y / py]; const [nx, ny] = [W / px, H / py]; const h = (a, b) => tools.hash(((a % nx) + nx) % nx + (wood ? 3 : 41), ((b % ny) + ny) % ny); const [ix, iy] = [Math.floor(fx), Math.floor(fy)]; const [u, v] = [fx - ix, fy - iy]; const [a, b] = [u * u * (3 - 2 * u), v * v * (3 - 2 * v)]; return (h(ix, iy) * (1 - a) + h(ix + 1, iy) * a) * (1 - b) + (h(ix, iy + 1) * (1 - a) + h(ix + 1, iy + 1) * a) * b; };
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4;
        let v;
        if (wood) { const bend = soft(x, y, 40, 30) * 9; v = Math.sin((y + bend) * (TAU / 5)) * 0.5 + (soft(x, y, 20, 2) - 0.5) * 1.3; } else v = (tools.hash(x, y) - 0.5) * 1.1 + (soft(x, y, 5, 4) - 0.5) * 0.8;
        const light = v > 0;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = light ? 255 : 40;
        img.data[i + 3] = Math.min(255, Math.abs(v) * (wood ? (light ? 46 : 26) : (light ? 40 : 24)));
      }
      q.putImageData(img, 0, 0);
      tiles.set(kind, c);
    }
    const p = g.createPattern(tiles.get(kind), 'repeat');
    p.setTransform(new DOMMatrix().scale(1 / 5.5));
    void k;
    return p;
  }
  const path = (d) => (typeof d === 'string' ? P(d) : d);
  // One colour block. fade: [y0, y1, colour], wiped by hand so it goes from one to the other.
  function flat(g, d, color, { fade = null, sideways = false, wood = true } = {}) {
    const p = path(d);
    g.fillStyle = color;
    g.fill(p);
    if (fade) { const [a, b, to] = fade; const f = sideways ? g.createLinearGradient(a, 0, b, 0) : g.createLinearGradient(0, a, 0, b); f.addColorStop(0, `${to}00`); f.addColorStop(1, to); g.fillStyle = f; g.fill(p); }
    g.fillStyle = grain(g, wood ? 'wood' : 'paper');
    g.fill(p);
  }
  // The carved line. It's thicker on the underside, because a knife was holding it.
  function key(g, d, w = 0.8, color = SUMI) { const p = path(d); ink(g, p, w, color); g.save(); g.globalAlpha *= 0.8; g.translate(w * 0.16, w * 0.22); ink(g, p, w * 0.7, color); g.restore(); }
  // Colour and line together, with a paper edge so it reads on a dark window. The colour never lines up perfectly.
  function block(g, d, color, { w = 0.8, edge = 0.7, slip = 0.28, ...o } = {}) {
    const p = path(d);
    if (edge) ink(g, p, w + edge * 2, PAPER);
    g.save();
    g.fillStyle = PAPER;
    g.fill(p);
    inside(g, p, () => { g.translate(slip, slip * 0.6); flat(g, d, color, o); });
    g.restore();
    key(g, p, w);
  }
  const cut = (id, w, h, k, draw) => baked(`print.${id}`, w, h, k, draw);
  // Patterns that were on everything: waves, hemp leaves, checks and arrow feathers.
  const pattern = (g, d, kind, color, z = 1) => inside(g, path(d), () => {
    const p = new Path2D();
    if (kind === 'waves') for (let j = -4; j < 26; j++) for (let i = -4; i < 30; i++) { const [x, y] = [(i * 4 + (j % 2) * 2) * z, j * 1.5 * z]; for (const r of [1.9, 1.25, 0.6]) { p.moveTo(x - r * z, y); p.arc(x, y, r * z, Math.PI, TAU); } }
    if (kind === 'checks') { g.fillStyle = color; for (let j = -4; j < 30; j++) for (let i = -4; i < 40; i++) if ((i + j) % 2) g.fillRect(i * 2 * z, j * 2 * z, 2 * z, 2 * z); return; }
    if (kind === 'leaf') for (let j = -3; j < 16; j++) for (let i = -3; i < 26; i++) { const [x, y] = [(i * 4 + (j % 2) * 2) * z, j * 3.4 * z]; for (let a = 0; a < 6; a++) { p.moveTo(x, y); p.lineTo(x + Math.cos(a * 1.0472) * 2.2 * z, y + Math.sin(a * 1.0472) * 2.2 * z); } }
    if (kind === 'feather') for (let i = -4; i < 40; i++) for (let j = -4; j < 24; j++) { const [x, y] = [i * 3 * z, j * 2 * z + (i % 2) * z]; p.moveTo(x, y); p.lineTo(x + 1.5 * z, y + 1.2 * z); p.lineTo(x + 3 * z, y); }
    ink(g, p, 0.3 * z, color);
  });
  // A curly bit of cloud or foam. Round lobes along the top, flat at the bottom.
  const curl = (g, x, y, r, w = 0.6, color = SUMI, turn = 1) => { const p = new Path2D(); for (let i = 0; i <= 22; i++) { const q = i / 22; const a = turn * (q * 5.6 - 2.2); const s = r * (1 - q * 0.86); p.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); } ink(g, p, w, color); };
  const CLOUD = 'M2 11C-1 10.6 -1 7 2.4 6.8C2.4 2.4 8 1 10.4 4C12.6 0 19 1 19.4 5C23 4 26 7.4 24 10.4C23.4 11.4 22 11.4 21 11Z';
  const cloud = (k, color = PAPER, id = 'a') => cut(`cloud.${id}.${color}`, 26, 13, k, (g) => { block(g, CLOUD, color, { w: 0.6, fade: [5, 12, parseInt(color.slice(1, 3), 16) < 140 ? '#23263a' : '#c8b898'] }); curl(g, 6.4, 7.6, 2.4, 0.5); curl(g, 14.6, 6.4, 3, 0.5, SUMI, -1); curl(g, 20.4, 8.4, 1.9, 0.5); });
  // The red seal in the corner. It says who did it.
  const seal = (g, x, y, z = 1, text = 'カエル') => at(g, x, y, () => {
    g.scale(z, z);
    g.fillStyle = RED;
    g.fill(P('M-2.6 -4.4Q-2.8 -4.8 -2 -4.8L2.2 -4.6Q2.8 -4.6 2.6 -4L2.8 4.2Q2.8 4.9 2 4.7L-2.2 4.9Q-2.8 4.8 -2.7 4Z'));
    g.fillStyle = PAPER;
    g.font = 'bold 2.7px "Yu Mincho", "MS Mincho", "Hiragino Mincho ProN", "Noto Serif CJK JP", serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    [...text].forEach((c, i) => g.fillText(c, 0, -2.9 + i * 2.95));
  });
  const face = (g, x, y, look, mood) => { // painted eyes, half asleep
    for (const d of [-1, 1]) {
      const ex = x + d * 2.1;
      if (mood === 'blink') { ink(g, P(`M${ex - 1.2} ${y}Q${ex} ${y + 0.8} ${ex + 1.2} ${y}`), 0.55, SUMI); continue; }
      g.fillStyle = PAPER; g.fill(oval(ex, y, 1.4, 1.2)); g.fillStyle = SUMI; g.fill(oval(ex + look * 0.45, y + 0.1, mood === 'scared' ? 0.35 : 0.68, mood === 'scared' ? 0.35 : 0.8));
      ink(g, P(mood === 'scared' ? `M${ex - 1.4} ${y}A1.4 1.4 0 0 1 ${ex + 1.4} ${y}` : `M${ex - 1.5} ${y - 0.3}Q${ex} ${y - 1.5} ${ex + 1.5} ${y - 0.5}`), 0.6, SUMI);
    }
  };
  Styles.print = { SUMI, PAPER, INDIGO, BLUE, PALE, RED, ROSE, GOLD, GREEN, MOSS, BROWN, TAN, grain, flat, key, block, cut, pattern, curl, cloud, CLOUD, seal, face, noise };

  // ---------- the style ----------
  STYLES.print = {
    fps: 30, takes: 1,
    frog(g, x, y, look, mood) {
      block(g, `M${x - 4.4} ${y + 0.8}C${x - 4.8} ${y - 1.6} ${x - 4.4} ${y - 4.4} ${x - 2.2} ${y - 4.4}C${x - 0.8} ${y - 4.4} ${x - 0.7} ${y - 3} ${x} ${y - 3}C${x + 0.7} ${y - 3} ${x + 0.8} ${y - 4.4} ${x + 2.2} ${y - 4.4}C${x + 4.4} ${y - 4.4} ${x + 4.8} ${y - 1.6} ${x + 4.4} ${y + 0.8}C${x + 4} ${y + 4.6} ${x - 4} ${y + 4.6} ${x - 4.4} ${y + 0.8}Z`, '#8fae5a', { w: 0.55, edge: 0.4, fade: [y - 1, y + 5, '#4f7440'] });
      face(g, x, y - 2.2, look, mood);
      ink(g, P(mood === 'scared' ? `M${x - 1.4} ${y + 2.4}Q${x} ${y + 1} ${x + 1.4} ${y + 2.4}` : `M${x - 2.8} ${y + 1.3}Q${x} ${y + 2.9} ${x + 2.8} ${y + 1.1}`), 0.55, SUMI);
    },
    // An ox-cart's: a thick rim in sections, and more spokes than it needs.
    wheel(g) {
      g.fillStyle = PAPER; g.fill(oval(0, 0, 5.3));
      const ring = new Path2D(); ring.addPath(oval(0, 0, 4.7)); ring.addPath(oval(0, 0, 3));
      g.save(); g.beginPath(); g.fillStyle = '#a8653a'; g.fill(ring, 'evenodd'); g.fillStyle = grain(g, 'wood'); g.fill(ring, 'evenodd'); g.restore();
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; ink(g, P(`M0 0L${Math.cos(a) * 3.1} ${Math.sin(a) * 3.1}`), 1, SUMI); ink(g, P(`M0 0L${Math.cos(a) * 3.1} ${Math.sin(a) * 3.1}`), 0.45, TAN); ink(g, P(`M${Math.cos(a + 0.39) * 3} ${Math.sin(a + 0.39) * 3}L${Math.cos(a + 0.39) * 4.7} ${Math.sin(a + 0.39) * 4.7}`), 0.4, SUMI); }
      ink(g, oval(0, 0, 4.7), 0.65, SUMI); ink(g, oval(0, 0, 3), 0.5, SUMI);
      g.fillStyle = RED; g.fill(oval(0, 0, 1.4)); ink(g, oval(0, 0, 1.4), 0.5, SUMI); g.fillStyle = GOLD; g.fill(oval(0, 0, 0.55));
    },
    puff(g, n) {
      const d = ['M-3.4 1.8C-4.4 1 -3.6 -0.8 -2.2 -0.6C-2 -3 1 -3.4 1.6 -1.4C3.4 -2 4.4 0.6 3 1.8Z', 'M-3 2C-4.6 1.4 -3.6 -1 -1.8 -0.6C-1.2 -2.8 2 -2.8 2.2 -0.6C4 -0.6 4 1.8 2.6 2Z', 'M-2.6 1.6C-4 0.6 -2.6 -1.4 -1.2 -0.8C-0.2 -2.6 2.6 -1.8 2.4 0C3.8 0.4 3.2 1.8 2.2 1.8Z'][n];
      block(g, d, [PAPER, PALE, '#e4d8bc'][n], { w: 0.5, edge: 0.35 });
      curl(g, n ? 0.4 : -0.4, 0.2, 1.3, 0.4, SUMI, n % 2 ? 1 : -1);
    },
  };

  // ---------- the rickshaw ----------
  const lamp = (g, x, y, s, r = 2.4, color = RED) => at(g, x, y, () => { g.rotate(Math.sin(Sprites.pace(s, 3, 9)) * 0.14 - s.speed * 0.3); key(g, 'M0 0V1.4', 0.5); g.translate(0, 1.4 + r); g.fillStyle = tools.glow(g, 0, 0, r * 2.4, 'rgba(255, 200, 90, 0.5)', 'rgba(255, 180, 60, 0)'); g.fill(oval(0, 0, r * 2.4)); block(g, oval(0, 0, r * 0.86, r), color, { w: 0.5, edge: 0.3 }); for (const q of [-0.5, 0, 0.5]) ink(g, P(`M${-r * 0.8} ${q * r}Q0 ${q * r + 0.4} ${r * 0.8} ${q * r}`), 0.25, SUMI); g.fillStyle = SUMI; g.fillRect(-r * 0.42, -r - 0.4, r * 0.84, 0.8); g.fillRect(-r * 0.42, r - 0.4, r * 0.84, 0.8); });
  add('body.rickshaw', {
    style: 'print', size: [56, 24], axles: [16, 42], rise: 9, seat: [18.6, 2.6], open: true, top: [18.6, -8], nose: [55, 14], pipe: [1, 17],
    draw(g) {
      // Shafts out to nobody, then the seat, then the hood.
      key(g, 'M24 18.6C36 18.4 44 16 56 13.4', 2.6, PAPER); key(g, 'M24 18.6C36 18.4 44 16 56 13.4', 1.7); ink(g, P('M24 18.4C36 18.2 44 15.8 55.6 13.2'), 0.8, TAN);
      block(g, 'M6 11C6 9.6 8 9.4 9.4 9.4H27.6C29.6 9.4 30 10.4 30 12L31.4 20.6C31 22.4 29 22.6 27 22.6H9C5 22.6 4.4 19 4.8 16Z', INDIGO, { fade: [12, 23, '#0f1f3c'] });
      pattern(g, 'M6.6 11.6H29.4L30.4 20H5.6Z', 'waves', 'rgba(243, 232, 207, 0.8)', 0.8);
      block(g, 'M9.6 8H27.4V11H9.6Z', RED, { w: 0.6 });
      block(g, 'M39 18.6H52L51 22.6H40Z', BROWN, { w: 0.6 });
      seal(g, 26.6, 17, 0.62);
    },
    foremost: false,
    live(g, s) {
      // The hood, which has opinions about wind.
      const w = Math.sin(Sprites.pace(s, 2.6, 9)) * 0.03 + s.speed * -0.06;
      at(g, 8, 11, () => {
        g.rotate(w);
        g.translate(-8, -11);
        const hood = 'M4.4 12.6C1 4 5 -6.6 16 -7.6C22 -8 27.6 -5.4 30 -1C25 -2.6 18 -2.6 14 1.4C11 4.6 11 9 11.6 12.6Z';
        block(g, hood, '#3a3440', { fade: [-6, 12, '#17141c'] });
        for (const d of ['M14 1.4C10 -1 6 -2 3.6 -0.6', 'M14 1.4C12.6 -2.6 10.6 -5.6 8.4 -5.8', 'M14 1.4C16.6 -2.4 18 -5.4 17.4 -7.6']) key(g, d, 0.5, PAPER);
      });
      lamp(g, 54.6, 13.6, s);
    },
  });

  // ---------- the tea house ----------
  add('body.teahouse', {
    style: 'print', size: [58, 25], axles: [13, 45], rise: 9, seat: [22, 12.6], window: P('M13.6 5H31V19H13.6Z'), top: [28, -7.2], nose: [57, 20], pipe: [0, 21],
    draw(g) {
      block(g, 'M8 3H50V20H8Z', '#e8d4a8', { fade: [4, 20, '#c8a468'] });
      g.fillStyle = '#4a3a30'; g.fill(P('M13.6 5H31V19H13.6Z')); flat(g, 'M13.6 5H31V19H13.6Z', '#5a4638'); key(g, 'M13.6 5H31V19H13.6Z', 0.7);
      // Paper screens, one with a branch on it.
      for (const x of [33, 41]) { block(g, `M${x} 5H${x + 7.4}V19H${x}Z`, PAPER, { w: 0.6, edge: 0 }); key(g, `M${x + 2.5} 5V19M${x + 5} 5V19M${x} 9.6H${x + 7.4}M${x} 14.4H${x + 7.4}`, 0.32); }
      key(g, 'M33 17C36 14 38 14 40.4 8M36.6 14L36 10', 0.5, BROWN); g.fillStyle = ROSE; for (const [x, y] of [[36, 9.6], [38.6, 11.6], [40, 7.6], [34.8, 13]]) g.fill(oval(x, y, 0.8));
      // Two roofs' worth of roof.
      const roof = 'M-3 5.4C3 4.4 9 1 13 -4.6H43C47 1 54 4.4 60.6 5.4L58.8 7.4C54 6.2 50 6 46 6H11C6 6 2 6.6 -1.4 7.4Z';
      block(g, roof, '#4a6a78', { w: 0.9, fade: [-5, 7, '#24384a'] });
      const tiles_ = new Path2D(); for (let i = 0; i < 15; i++) { const q = i / 14; tiles_.moveTo(13.6 + q * 28.6, -4.2); tiles_.lineTo(2 + q * 54, 5.6); } inside(g, P(roof), () => key(g, tiles_, 0.35));
      block(g, 'M11.6 -6.6H44.6L46 -4.2H10Z', SUMI, { w: 0.4 });
      block(g, 'M-1 20H58.6L56.6 24.4H1Z', BROWN, { fade: [20, 25, '#4a2818'] });
      key(g, 'M8 22.2H50', 0.35, TAN);
    },
    live(g, s) {
      // Half a curtain, and steam.
      const w = Sprites.pace(s, 3, 11);
      for (let i = 0; i < 4; i++) { const x = 13.8 + i * 4.3; const f = Math.sin(w + i * 0.9) * 0.7 - s.speed * 1.6; block(g, `M${x} 4.4H${x + 4.1}L${x + 4 + f} 9.4H${x + 0.1 + f}Z`, INDIGO, { w: 0.4, edge: 0, slip: 0.1 }); at(g, x + 2.05 + f * 0.6, 7, () => { g.fillStyle = PAPER; g.font = 'bold 2.6px "Yu Mincho", "MS Mincho", "Hiragino Mincho ProN", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(['お', '茶', 'で', 'す'][i], 0, 0.1); }); }
      lamp(g, 8, 6.4, s, 2.2); lamp(g, 51.4, 6.4, s, 2.2, GOLD);
      for (let i = 0; i < 2; i++) { const q = (s.time * 0.5 + i / 2) % 1; g.save(); g.globalAlpha *= Math.min(1, (1 - q) * 2, q * 5); curl(g, 47 - q * (3 + s.speed * 12), -9 - q * 8, 1.6 + q * 1.4, 1.3, PAPER, i ? 1 : -1); curl(g, 47 - q * (3 + s.speed * 12), -9 - q * 8, 1.6 + q * 1.4, 0.5, SUMI, i ? 1 : -1); g.restore(); }
    },
  });

  // ---------- the lantern boat ----------
  add('body.lanternboat', {
    style: 'print', size: [62, 24], axles: [16, 45], rise: 9, seat: [16, 6.6], open: true, top: [16, 2.2], nose: [61, 8], pipe: [0, 12],
    draw(g) {
      // A roof on four posts, and a long nose.
      for (const x of [26, 45]) { key(g, `M${x} -1V13`, 1.6); ink(g, P(`M${x} -1V13`), 0.7, TAN); }
      block(g, 'M21 -2C28 -6.4 43 -6.4 50 -2L48.4 0.6C42 -2 29 -2 22.6 0.6Z', RED, { fade: [-5, 1, '#8a2418'] });
      const hull = 'M-3 7.4C1 10 4 10.6 9 11H46C53 10.6 58 7.6 63 1.6C64 7 60 16 53 20C46 23 14 23 8 20C2 17 -2 12 -3 7.4Z';
      block(g, hull, BROWN, { w: 0.95, fade: [10, 23, '#43210f'] });
      key(g, 'M1 13.4C14 16.4 46 16.4 58 9.6M5 17C16 19.6 44 19.6 54.6 15', 0.45);
      inside(g, P(hull), () => { const d = 'M-4 17.4H70V26H-4Z'; flat(g, d, INDIGO); });
      key(g, hull, 0.95);
      for (let i = 0; i < 9; i++) { const x = 6 + i * 6; key(g, `M${x - 2.6} 20.6A2.8 2.4 0 0 1 ${x + 2.6} 20.6`, 0.5, PAPER); }
      block(g, 'M24 9.4H47V12.4H24Z', GREEN, { w: 0.5 });
    },
    live(g, s) {
      for (const [i, x] of [28.6, 35.6, 42.6].entries()) lamp(g, x, -1.6 - (i === 1 ? 0.6 : 0), s, 2.6, [GOLD, RED, GOLD][i]);
      // The pole, and the ripples off the back.
      const w = Math.sin(Sprites.pace(s, 2.2, 7));
      at(g, 8, 8, () => { g.rotate(-0.5 + w * 0.14); ink(g, P('M0 -17V15'), 2, PAPER); key(g, 'M0 -17V15', 1.1); ink(g, P('M0 -17V15'), 0.4, TAN); });
      for (let i = 0; i < 3; i++) { const q = (s.time * (0.5 + s.speed) + i / 3) % 1; g.save(); g.globalAlpha *= 1 - q; const d = P(`M${-2 - q * 13} ${20.6 + (i % 2)}q-2 -1.6 -4 0t-4 0`); ink(g, d, 1.4, PAPER); ink(g, d, 0.6, BLUE); g.restore(); }
    },
  });

  // ---------- the little mountain ----------
  add('body.littlemountain', {
    style: 'print', size: [58, 30], axles: [13, 45], rise: 9, seat: [12, 15.4], open: true, top: [12, 11], nose: [57, 22], pipe: [0, 24],
    draw(g) {
      const hill = 'M10 23C18 17 24 7 29.6 -5C30.6 -7 32 -6.2 33 -6.8C34 -7.4 35.6 -7 36.6 -5C42 7 48 17 58 23Z';
      block(g, hill, '#4a7a9a', { w: 0.95, fade: [6, 24, '#c8604a'] });
      // Snow, with drips.
      block(g, 'M29.6 -5C30.6 -7 32 -6.2 33 -6.8C34 -7.4 35.6 -7 36.6 -5L41.4 5L38.6 3.4L38 8L35.4 4.4L33.8 9.6L31.6 4.6L29.4 8.4L28.4 4L25.4 5.6Z', PAPER, { w: 0.6, edge: 0 });
      for (const d of ['M22.4 13L20 17.6M27 11L25.6 17M42.6 11.4L45.6 17M38 12.6L39 18.4']) key(g, d, 0.4, '#1d3c5a');
      // Pines at the bottom, and a car's worth of ground.
      for (const [x, z] of [[21, 1], [26, 0.8], [43, 1.05], [48.6, 0.85]]) at(g, x, 23, () => { g.scale(z, z); block(g, 'M0 -8.4L2 -5.4H1L3.2 -2.6H1.8L4 0.4H-4L-1.8 -2.6H-3.2L-1 -5.4H-2Z', MOSS, { w: 0.5, edge: 0.3 }); });
      block(g, 'M-1 20C4 18.6 10 19.4 16 21.4H44C50 20.4 55 20 59 21.4L57.6 29H1.4Z', GREEN, { w: 0.9, fade: [20, 30, '#34503a'] });
      key(g, 'M4 24.4H20M26 26H42M46 24H54', 0.4);
      // A red gate.
      for (const x of [50, 55]) { key(g, `M${x} 14V21.4`, 1.6); ink(g, P(`M${x} 14V21.4`), 0.9, RED); } key(g, 'M47.6 13.4H57.4M49 16H56', 1.6); ink(g, P('M47.6 13.4H57.4M49 16H56'), 0.9, RED);
    },
    live(g, s, k) {
      // The cloud goes round it. It has nowhere else to be.
      const t = Sprites.pace(s, 0.7, 2);
      for (let i = 0; i < 2; i++) { const a = t + i * Math.PI; const [x, y] = [33 + Math.cos(a) * 21, 2 + i * 7 + Math.sin(a) * 1.4]; const z = 0.5 + Math.sin(a) * 0.12; if (Math.sin(a) < -0.25) continue; g.save(); g.globalAlpha *= Math.min(1, (Math.sin(a) + 0.25) * 4); at(g, x, y, () => { g.scale(z, z); g.translate(-13, -6); lay(g, cloud(k)); }); g.restore(); }
    },
  });

  // ---------- the rolling wave ----------
  // A crest that curls over to the right. Ours breaks into round buds, like a cauliflower.
  function crest(g, k, id, [deep, mid], z = 1) {
    void z;
    lay(g, cut(`crest.${id}`, 64, 40, k, (c) => {
      const wave = 'M-2 40C4 30 8 18 18 9C27 1 41 -1 49 6C54 10.6 54.6 17 50.4 20.6C49.4 15 45 12.6 40.4 14.4C33 17.4 33 28 42 34C50 38.6 58 38 66 40Z';
      block(c, wave, deep, { w: 1, fade: [8, 40, mid] });
      inside(c, P(wave), () => {
        for (const [i, d] of ['M3 40C9 29 14 19 23 12C30 7 39 6 45 9.6', 'M9 40C14 31 18 23 26 16.4C31 12.6 37 11 42 12', 'M16 40C20 33 23 27 28.6 21.6', 'M24 40C26 36 28 32 31 29'].entries()) { ink(c, P(d), 2.1, i % 2 ? '#7fb0c4' : PAPER); key(c, d, 0.4); }
      });
      key(c, wave, 1);
      // Foam: buds in threes, all the way along the lip.
      const buds = [[20, 6.4, 2.6], [25, 2.8, 3], [31, 0, 3.2], [37.4, -1.4, 3.3], [43.6, 0.2, 3.3], [49, 4, 3.3], [52.6, 9.4, 3.2], [53.6, 15.2, 2.9], [51, 20.4, 2.6]];
      for (const [x, y, r] of buds) block(c, oval(x, y, r), PAPER, { w: 0.6, edge: 0.4 });
      for (const [i, [x, y, r]] of buds.entries()) curl(c, x, y, r * 0.62, 0.4, SUMI, i % 2 ? 1 : -1);
      for (const [x, y, r] of [[46.6, 23.6, 1.2], [55.6, 22, 1], [57.6, 12.6, 1.3], [54.6, 26, 0.9], [57, 5, 1]]) block(c, oval(x, y, r), PAPER, { w: 0.45, edge: 0.3 });
    }));
  }
  add('body.rollingwave', {
    style: 'print', size: [62, 28], axles: [13, 46], rise: 9, seat: [20, -7], open: true, top: [20, -11.4], nose: [61, 22], pipe: [0, 22],
    draw(g) {
      // The sea he brought with him.
      const sea = 'M-1 22C4 18.6 9 19.6 13 21.6C18 18.6 24 19 28 21.6C33 18.8 39 19 43 21.6C48 19 55 18.6 61.6 22L60 28H1Z';
      block(g, sea, INDIGO, { fade: [20, 29, '#0f2446'] });
      for (let i = 0; i < 4; i++) key(g, `M${5 + i * 15} 25q3 -2 6 0t6 0`, 0.5, PALE);
    },
    behind(g, s, size, k) {
      const b = Math.sin(Sprites.pace(s, 2.4, 8));
      at(g, 1, 24, () => { g.transform(1, 0, b * 0.05 - s.speed * 0.06, 0.8 + b * 0.02, 0, 0); g.scale(0.86, 1); g.translate(0, -40); crest(g, k, 'car', [BLUE, INDIGO]); });
    },
    live(g, s) {
      // A board under him, and spray.
      at(g, 20, -2.4, () => { g.rotate(-0.42 + Math.sin(Sprites.pace(s, 2.4, 8)) * 0.05); block(g, 'M-8 0.4C-5 -1.2 5 -1.2 9 -0.8C6 1.6 -5 1.8 -8 0.4Z', TAN, { w: 0.55, edge: 0.4 }); });
      const t = s.time * (0.9 + s.speed);
      for (let i = 0; i < 6; i++) { const q = (t + i / 6) % 1; const [x, y] = [46 + i * 1.6 + q * (5 + (i % 3) * 3), 2 + (i % 3) * 3 - Math.sin(q * Math.PI) * 6 + q * q * 15]; g.save(); g.globalAlpha *= Math.min(1, (1 - q) * 3); block(g, oval(x, y, 0.7 + (i % 3) * 0.25), PAPER, { w: 0.4, edge: 0.3 }); g.restore(); }
    },
  });

  // ---------- the storm drums ----------
  const drum = (k) => cut('drum', 14, 14, k, (g) => { block(g, oval(7, 7, 6), RED, { w: 0.8 }); block(g, oval(7, 7, 4.5), PAPER, { w: 0.5, edge: 0 }); for (let i = 0; i < 3; i++) at(g, 7, 7, () => { g.rotate(i * 2.094); g.fillStyle = SUMI; g.fill(P('M0 -0.6C1.8 -0.4 2.6 -2 1.6 -3.4C0 -3.8 -1.6 -2.6 -1.2 -1C-0.8 -0.8 -0.4 -0.6 0 -0.6Z')); }); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; g.fillStyle = GOLD; g.fill(oval(7 + Math.cos(a) * 5.2, 7 + Math.sin(a) * 5.2, 0.35)); } });
  const bolt = (g, x, y, z = 1, color = GOLD) => at(g, x, y, () => { g.scale(z, z); block(g, 'M1 -7L-3.6 0.4L-0.6 0.2L-2 7L4 -1.4L0.8 -1.2L3.4 -7Z', color, { w: 0.6 }); });
  add('body.stormdrums', {
    style: 'print', size: [58, 27], axles: [13, 45], rise: 9, seat: [28, 5], open: true, top: [28, 0.4], nose: [57, 18], pipe: [0, 19],
    behind(g, s, size, k) {
      // The ring of them goes round behind him, and each gets hit in turn.
      const a = Sprites.pace(s, 1, 4);
      ink(g, oval(28, 8, 18, 15), 2, PAPER); key(g, oval(28, 8, 18, 15), 1.1); ink(g, oval(28, 8, 18, 15), 0.45, GOLD);
      for (let i = 0; i < 7; i++) { const q = a * 0.35 + (i / 7) * TAU; const hit = Math.max(0, Math.sin(a * 3 - i * 0.9)) ** 8; at(g, 28 + Math.cos(q) * 18, 8 + Math.sin(q) * 15, () => { const z = 0.78 * (1 + hit * 0.16); g.scale(z, z); g.translate(-7, -7); lay(g, drum(k)); }); }
    },
    draw(g) {
      // A cloud with a lot of weather in it.
      const d = 'M4 24C-2 23 -3 15.6 3 14.6C3 9.4 10 7.6 13.4 11.4C17 7.4 23 9 24 13.4H33C34 8.6 41 7.6 44 11.6C48.6 8.6 55 11.6 54.4 16C59.4 17 59 24 53 25C46 27.4 10 27.4 4 24Z';
      block(g, d, '#5a6078', { w: 0.95, fade: [10, 27, '#262a40'] });
      for (const [x, y, r, t] of [[8.6, 17.6, 4, 1], [18.6, 15.6, 4.2, -1], [28.6, 19.6, 3.6, 1], [39.6, 15.4, 4.4, -1], [50, 18.6, 3.8, 1]]) { curl(g, x, y, r, 1.2, '#8a90a8', t); curl(g, x, y, r, 0.5, SUMI, t); }
    },
    live(g, s) {
      const w = Sprites.pace(s, 5, 14);
      for (const d of [-1, 1]) { const h = Math.abs(Math.sin(w + (d > 0 ? 1.57 : 0))); const p = P(`M${28 + d * 4} 9L${28 + d * 9} ${3 - h * 7}`); ink(g, p, 1.9, PAPER); key(g, p, 1.1, BROWN); block(g, oval(28 + d * 9, 2.6 - h * 7, 1.2), RED, { w: 0.45, edge: 0.3 }); }
      // Now and then it goes off.
      const q = (s.time * (0.6 + s.speed * 1.2)) % 1;
      if (q < 0.3) { g.save(); g.globalAlpha *= q < 0.08 || q > 0.14 ? 1 : 0.35; bolt(g, 12 + (Math.floor(s.time * (0.6 + s.speed * 1.2)) % 3) * 16, 28, 0.8); g.restore(); }
    },
  });

  // ---------- the night pass ----------
  const COUPE = 'M1 13.6C1.4 10.6 5 9.8 11 9.2L15.4 8.8C20 4.6 25 1 33 0.6C39.6 0.4 43.4 3.4 47.4 7.6C54 8.2 61.6 9.6 65 12.4C66.4 14.4 66 17.6 64.4 19.4H3C0.8 18.4 0.4 15.6 1 13.6Z';
  add('body.nightpass', {
    style: 'print', size: [67, 20], axles: [14.6, 52], rise: 7, low: 2, seat: [31, 6], window: P('M19.6 8.6C23.6 5 27.6 2.6 33 2.4C38 2.4 41 4.6 44 7.8Z'), top: [31, -0.4], nose: [66, 14], pipe: [0, 17],
    draw(g) {
      // Low, long, and tattooed by a man who does waves.
      block(g, 'M-1.4 4.4H9.4L10 6.4H-1.8Z', INDIGO, { w: 0.6 }); key(g, 'M2.4 6.4L3 9.6M7 6.4L7.4 9.2', 0.9);
      block(g, COUPE, PAPER, { w: 1, fade: [10, 20, '#d8c49a'] });
      inside(g, P(COUPE), () => {
        // The whole sea goes along the side, and there's a red sun on the door.
        flat(g, oval(29.4, 12.6, 4.4), RED); key(g, oval(29.4, 12.6, 4.4), 0.5);
        const sea = 'M-2 14C4 9.4 9 12 12 14.6C16 11.6 21 13 24 16.4C28 17 32 17 35 16.4C38 13 41 13.4 43 15.4C48 11.4 55 12 58 15C61 13 65 13.4 69 15V22H-2Z';
        flat(g, sea, INDIGO, { fade: [12, 20, BLUE] }); key(g, sea, 0.6);
        for (const [x, y] of [[4, 14.4], [18, 14.6], [33.6, 15], [49, 14.6], [62, 16]]) { curl(g, x, y, 2.4, 1, PAPER); curl(g, x, y, 2.4, 0.4); }
        for (const [x, y] of [[9.6, 11.8], [21, 12], [39.6, 12.4], [54, 11.6]]) { g.fillStyle = PAPER; g.fill(oval(x, y, 1)); ink(g, oval(x, y, 1), 0.35, SUMI); }
      });
      key(g, COUPE, 1);
      const glass = 'M19.6 8.6C23.6 5 27.6 2.6 33 2.4C38 2.4 41 4.6 44 7.8Z';
      flat(g, glass, '#2a3a5a', { fade: [2, 9, '#5a7a94'] }); key(g, glass, 0.8); key(g, 'M32 2.4L31.4 8.4', 1);
      key(g, 'M19 9.4L20.4 18.6M43.6 8.4L42.6 18.6M37 11.6H39.6', 0.45);
      block(g, 'M57.6 11.4L64.6 12.8L64 14.6L58.6 13.6Z', '#ffe9a8', { w: 0.5, edge: 0 }); block(g, 'M1.4 12.4H6.4V14.4H1Z', RED, { w: 0.5, edge: 0 });
      block(g, 'M2 18.4H65.4L64 21H3.4Z', SUMI, { w: 0.5, edge: 0.6 });
    },
    live(g, s) {
      // Lanterns for headlights, and a charm off the back.
      const lit = g.createLinearGradient(64, 0, 92, 0); lit.addColorStop(0, 'rgba(255, 220, 130, 0.55)'); lit.addColorStop(1, 'rgba(255, 220, 130, 0)'); g.fillStyle = lit; g.fill(P('M64.4 12.4L92 5V25L64.4 14.8Z'));
      const w = Math.sin(Sprites.pace(s, 5, 16)) * 0.3 - s.speed * 0.7;
      at(g, 1, 17, () => { g.rotate(0.5 - w); key(g, 'M0 0V3', 0.5); block(g, 'M-1.6 3H1.6V7.4H-1.6Z', RED, { w: 0.45, edge: 0.3 }); key(g, 'M-0.8 7.4V9.6M0 7.4V10M0.8 7.4V9.6', 0.35, RED); });
      // Smoke, printed.
      const t = s.time * (0.7 + s.speed * 1.6);
      for (let i = 0; i < 4; i++) { const q = (t + i / 4) % 1; const r = 1.3 + q * (2 + s.speed * 3); g.save(); g.globalAlpha *= Math.min(1, (1 - q) * 2); const [x, y] = [-1 - q * (6 + s.speed * 13), 18 - q * 5 + (i % 2) * 1.6]; block(g, oval(x, y, r, r * 0.86), PAPER, { w: 0.5, edge: 0.3 }); curl(g, x, y, r * 0.62, 0.4, SUMI, i % 2 ? 1 : -1); g.restore(); }
    },
  });

  // ---------- the earthshaker ----------
  const CATFISH = 'M4 13C6 7.6 14 4 24 3.4C36 2.6 46 -1.6 56 1.4C63.4 3.6 67.4 9 66 14.6C64.8 19.6 58 22.4 50 22.4C40 22.6 30 24.6 20 23C11 21.6 3 18.6 4 13Z';
  function catfish(g, s, k, { open = 0, eyes = 1 } = {}) { // the front end of it, which is most of it
    const w = Sprites.pace(s, 2.6, 8);
    lay(g, cut('catbody', 70, 26, k, (c) => {
      block(c, CATFISH, '#5a5a72', { w: 1.1, fade: [2, 22, '#c8b89a'] });
      inside(c, P(CATFISH), () => { const r = rng(7); for (let i = 0; i < 46; i++) { const [x, y] = [8 + r() * 46, 3 + r() * 11]; c.fillStyle = i % 3 ? 'rgba(35, 31, 38, 0.55)' : 'rgba(169, 203, 212, 0.7)'; c.fill(oval(x, y, 0.5 + r() * 1.1, 0.4 + r() * 0.7)); } });
      key(c, CATFISH, 1.1);
      key(c, 'M45 6C42.6 10 43 16 46 20', 0.8);
      block(c, 'M22 3.6C24 -2.4 30 -4 34 -2.6C33 0 33.4 1.6 35 2.6Z', '#4a4a62', { w: 0.8 }); key(c, 'M26 1.6L28.6 -2M29.6 1L31.6 -2', 0.45);
    }));
    // Fin, mouth, whiskers, and an eye that has seen several centuries.
    at(g, 37, 18, () => { g.rotate(Math.sin(w * 1.6) * 0.16 + 0.1); block(g, 'M-1 -2C-6 0 -10 4 -13 8.4C-7 9 -1 6 2.6 1Z', '#4a4a62', { w: 0.8 }); key(g, 'M-2 1L-8 6M-0.4 2L-5 7', 0.4); });
    if (open > 0.05) { const m = P(`M52 14.6Q60 ${12 - open * 2} 66 13.4Q${65} ${15 + open * 8} 57 ${16 + open * 8}Q52 ${16 + open * 4} 52 14.6Z`); g.fillStyle = '#7a2a28'; g.fill(m); key(g, m, 1); inside(g, m, () => { g.fillStyle = ROSE; g.fill(oval(58, 18 + open * 7, 5, 3)); }); } else key(g, 'M51 15.6C56 17.6 62 17 66 13.6', 1.1);
    for (const [x, y, d, l] of [[62, 11.6, -1, 15], [64.6, 14.6, 1, 12], [57, 17, 1, 9]]) { const f = Math.sin(w + x) * 2; const p = P(`M${x} ${y}C${x + 5} ${y + d * 3 + f} ${x + l * 0.6 - s.speed * 8} ${y + d * 9} ${x + l - s.speed * 16} ${y + d * 6 + f * 1.4}`); ink(g, p, 2, PAPER); key(g, p, 1); }
    const blink = eyes < 0.2 || s.time % 6 < 0.18;
    g.fillStyle = GOLD; if (blink) { g.fillStyle = '#5a5a72'; g.fill(oval(55.6, 7, 2.6, 2.2)); key(g, 'M53 7Q55.6 9 58.2 7', 0.9); } else { g.fill(oval(55.6, 6.6, 2.6, 2.4)); ink(g, oval(55.6, 6.6, 2.6, 2.4), 0.7, SUMI); g.fillStyle = SUMI; g.fill(oval(56 + s.look * 0.6, 6.8, 1.1, 1.3)); key(g, 'M52.6 5.2Q55.6 2.4 58.8 5', 0.9); }
  }
  add('body.catfish', {
    style: 'print', size: [68, 26], axles: [16, 48], rise: 9, seat: [27, -2.4], open: true, top: [27, -6.8], nose: [67, 14], pipe: [0, 16],
    behind(g, s) {
      const w = Sprites.pace(s, 2.6, 8);
      at(g, 6, 13, () => { g.rotate(Math.sin(w) * 0.2); block(g, 'M2 -3C-4 -4 -8 -8 -13 -9.6C-11 -5 -11 -2 -12.6 1C-11 3 -10.6 7 -12 10C-7 8 -3 4 2 4Z', '#4a4a62', { w: 0.9, fade: [-8, 9, '#8a7a78'] }); for (const y of [-5, -2, 1.4, 5]) key(g, `M-1 ${y * 0.3}L-10 ${y}`, 0.4); });
    },
    draw(g) {
      // The rope that's meant to be holding him down.
      void g;
    },
    live(g, s, k) {
      catfish(g, s, k, { open: Math.max(0, Math.sin(Sprites.pace(s, 1.3, 9))) * (0.05 + s.speed * 0.5) });
      const rope = (d) => { ink(g, P(d), 2.6, PAPER); key(g, d, 2); ink(g, P(d), 1.2, TAN); g.save(); g.setLineDash([0.5, 1.1]); ink(g, P(d), 1.3, SUMI); g.restore(); };
      rope('M17.6 4.4C20 10 20 17 17.6 22.6'); rope('M40 1.6C42.4 8 42.6 16 40.4 22.4');
      const f = Math.sin(Sprites.pace(s, 4, 13)) * 0.2;
      for (const [x, y] of [[19.6, 11], [42.2, 10]]) at(g, x, y, () => { g.rotate(f); for (const d of ['M0 0L-1.6 2.4L0 2.6L-1.4 5.4', 'M0 0L2 2.2L0.8 2.8L2.4 5.2']) { ink(g, P(d), 1.7, SUMI); ink(g, P(d), 1, PAPER); } });
    },
  });
  Object.assign(Styles.print, { lamp, crest, drum, bolt, catfish, COUPE, CATFISH });
})();
