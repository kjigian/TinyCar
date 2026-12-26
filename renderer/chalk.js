// Chalkboard: chalk on slate, by several people of varying ability. The style itself and its eight bodies.
// Scenery is in chalkscenes.js, moves in chalkmoves.js. Same rules as styles.js and the skins files.
(() => {
  const { STYLES, add, baked, lay, tools } = Styles;
  const { P, oval, ink, inside, hash, rng, TAU, at, wrap } = tools;
  const [WHITE, YELLOW, PINK, BLUE, GREEN, ORANGE, LILAC] = ['#f7f6ee', '#ffe06a', '#ff96b4', '#84ccff', '#9fe68e', '#ffab5c', '#cfaeff'];
  const SLATE = '#2c3d3a';
  const DEEP = '#1f2c2a';
  const HAND = '"Segoe Print", "Bradley Hand", "Comic Sans MS", cursive';
  const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));

  // ---------- drawing ----------
  // Chalk skips over the bumps in the board. A small tile of that, per colour, used as a brush.
  const sticks = new Map();
  function stick(g, color, soft = false) {
    const k = Math.max(1, Math.min(10, g.getTransform().a));
    const id = `${color}.${soft}`;
    if (!sticks.has(id)) {
      const n = 96;
      const c = Sprites.canvas(n, n);
      const q = c.getContext('2d');
      const img = q.createImageData(n, n);
      const [r, gr, b] = rgb(color);
      const rand = rng(soft ? 9 : 4);
      const big = Float32Array.from({ length: 24 * 24 }, () => rand());
      for (let i = 0; i < n * n; i++) {
        const [x, y] = [i % n, Math.floor(i / n)];
        const lump = big[Math.floor(y / 4) * 24 + Math.floor(x / 4)];
        const v = rand() * 0.7 + lump * 0.3;
        img.data[i * 4] = r;
        img.data[i * 4 + 1] = gr;
        img.data[i * 4 + 2] = b;
        img.data[i * 4 + 3] = soft ? 255 * Math.min(1, 0.25 + v * 0.85) : v < 0.17 ? 60 : 200 + rand() * 55;
      }
      q.putImageData(img, 0, 0);
      sticks.set(id, c);
    }
    const p = g.createPattern(sticks.get(id), 'repeat');
    p.setTransform(new DOMMatrix().scale(Math.max(1, k / 3) / k)); // the bumps don't get finer than the screen
    return p;
  }
  const path = (d) => (typeof d === 'string' ? P(d) : d);
  // A chalk line.
  const line = (g, d, w = 0.8, color = WHITE) => { const p = path(d); ink(g, p, w, stick(g, color)); };
  // The board behind a drawing, a bit past its edge so the lines read on any window.
  const slate = (g, d, tone = SLATE, out = 1.5) => { const p = path(d); ink(g, p, out * 2, tone); g.fillStyle = tone; g.fill(p); };
  // The side of the chalk, rubbed over an area.
  function rub(g, d, color, much = 0.5, lines = 0, angle = -0.7) {
    const p = path(d);
    g.save();
    g.globalAlpha *= much;
    g.fillStyle = stick(g, color, true);
    g.fill(p);
    if (lines) inside(g, p, () => {
      g.globalAlpha = Math.min(1, much * 1.7);
      const h = new Path2D();
      const [c, s] = [Math.cos(angle), Math.sin(angle)];
      for (let i = -90; i < 90; i += lines) { const o = i + (hash(i, 3) - 0.5) * lines * 0.7; h.moveTo(o * -s - c * 90, o * c - s * 90); h.lineTo(o * -s + c * 90, o * c + s * 90); }
      ink(g, h, lines * 0.5, stick(g, color, true));
    });
    g.restore();
  }
  // Board, colour and outline in one go.
  function sketch(g, d, color = WHITE, { fill = null, much = 0.4, w = 0.9, lines = 0, tone = SLATE, out = 1.5, twice = true, angle } = {}) {
    const p = path(d);
    slate(g, p, tone, out);
    if (fill) rub(g, p, fill, much, lines, angle);
    line(g, p, w, color);
    if (twice) at(g, 0.35, -0.25, () => { g.globalAlpha *= 0.4; line(g, p, w * 0.6, color); }); // nobody gets it in one line
  }
  function word(g, text, x, y, size, color = WHITE, { align = 'center', max, turn = 0, bold = true } = {}) {
    at(g, x, y, () => {
      g.rotate(turn);
      g.font = `${bold ? 'bold ' : ''}${size}px ${HAND}`;
      g.textAlign = align;
      g.textBaseline = 'middle';
      g.fillStyle = stick(g, color);
      g.fillText(text, 0, 0, max);
    });
  }
  // A hand isn't a ruler: push every pixel about a little. Three goes at each drawing, so it wobbles.
  function shaky(c, take, amount = 1) {
    const { width: W, height: H } = c;
    const k = c.getContext('2d').getTransform().a;
    const q = c.getContext('2d');
    const from = q.getImageData(0, 0, W, H);
    const to = q.createImageData(W, H);
    const [a, b] = [new Uint32Array(from.data.buffer), new Uint32Array(to.data.buffer)];
    const cell = 4.2 * k;
    const [gw, gh] = [Math.ceil(W / cell) + 2, Math.ceil(H / cell) + 2];
    const push = [0, 1].map((n) => Float32Array.from({ length: gw * gh }, (_, i) => ((hash(i % gw, Math.floor(i / gw) + n * 57) - 0.5) * 0.75 + (hash(i + take * 31, n * 13 + take) - 0.5) * 0.34) * k * amount * 0.72));
    for (let y = 0; y < H; y++) {
      const gy = y / cell; const iy = Math.floor(gy); const fy = gy - iy;
      for (let x = 0; x < W; x++) {
        const gx = x / cell; const ix = Math.floor(gx); const fx = gx - ix;
        const i = iy * gw + ix;
        const [p, r] = push;
        const dx = (p[i] * (1 - fx) + p[i + 1] * fx) * (1 - fy) + (p[i + gw] * (1 - fx) + p[i + gw + 1] * fx) * fy;
        const dy = (r[i] * (1 - fx) + r[i + 1] * fx) * (1 - fy) + (r[i + gw] * (1 - fx) + r[i + gw + 1] * fx) * fy;
        const sx = Math.round(x + dx); const sy = Math.round(y + dy);
        if (sx >= 0 && sy >= 0 && sx < W && sy < H) b[y * W + x] = a[sy * W + sx];
      }
    }
    q.putImageData(to, 0, 0);
  }
  // Draw on a loose sheet, shake it, and put it down on c.
  function drawn(c, take, draw, amount) {
    const t = Sprites.canvas(c.canvas.width, c.canvas.height);
    const q = t.getContext('2d', { willReadFrequently: true });
    q.setTransform(c.getTransform());
    draw(q);
    shaky(t, take, amount);
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(t, 0, 0);
    c.restore();
  }
  const takeOf = (s) => Math.floor(s.time * 6) % 3;
  const cut = (id, w, h, k, draw, take = 0, amount = 1) => baked(`chalk.${id}.${take}`, w, h, k, (c) => drawn(c, take, draw, amount));
  // A line that draws itself: q goes from 0 to 1.
  const trace = (g, d, long, q, w, color) => { if (q <= 0) return; g.save(); g.setLineDash([long * Math.min(1, q), long * 2]); line(g, d, w, color); g.restore(); };
  // The chalk itself. The writing end is at 0,0.
  const chalk = (g, x, y, color = WHITE, turn = 0.7, z = 1) => at(g, x, y, () => {
    g.rotate(turn);
    g.scale(z, z);
    ink(g, P('M0.9 -1.6L10 -1.6V1.6H0.9L0 0.7V-0.9Z'), 1.6, DEEP);
    g.fillStyle = color;
    g.fill(P('M0.9 -1.6L10 -1.6V1.6H0.9L0 0.7V-0.9Z'));
    g.fillStyle = 'rgba(20, 30, 40, 0.22)';
    g.fill(P('M0.4 0.3H10V1.6H0.9L0 0.7Z'));
    g.fillStyle = 'rgba(255, 255, 255, 0.6)';
    g.fill(P('M1.4 -1.2H9.6V-0.5H1.4Z'));
  });
  const eraser = (g, z = 1) => { g.save(); g.scale(z, z); ink(g, P('M-7 -4H7V0H-7Z'), 1.2, DEEP); g.fillStyle = '#b5793f'; g.fill(P('M-7 -4H7V-1H-7Z')); g.fillStyle = 'rgba(255, 255, 255, 0.3)'; g.fill(P('M-6.6 -3.7H6.6V-3H-6.6Z')); g.fillStyle = '#6d7488'; g.fill(P('M-7 -1.2H7V1.4H-7Z')); g.fillStyle = 'rgba(240, 240, 250, 0.7)'; g.fill(P('M-7 0.6H7V1.6H-7Z')); g.restore(); };
  const star = (r, inner = 0.45, n = 5, turn = -Math.PI / 2) => { const p = new Path2D(); for (let i = 0; i < n * 2; i++) { const a = turn + (i / (n * 2)) * TAU; const q = i % 2 ? r * inner : r; p.lineTo(Math.cos(a) * q, Math.sin(a) * q); } p.closePath(); return p; };
  const arrow = (g, d, tip, w, color) => { line(g, d, w, color); const [x, y, a] = tip; line(g, P(`M${x - Math.cos(a - 0.6) * w * 3.4} ${y - Math.sin(a - 0.6) * w * 3.4}L${x} ${y}L${x - Math.cos(a + 0.6) * w * 3.4} ${y - Math.sin(a + 0.6) * w * 3.4}`), w, color); };
  const cross = (x, y, r) => `M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`;

  Styles.chalk = { WHITE, YELLOW, PINK, BLUE, GREEN, ORANGE, LILAC, SLATE, DEEP, HAND, stick, line, slate, rub, sketch, word, shaky, drawn, cut, trace, chalk, eraser, star, arrow, cross, takeOf };

  // ---------- the style ----------
  STYLES.chalk = {
    fps: 6, takes: 3,
    frog(g, x, y, look, mood) {
      sketch(g, `M${x - 4.4} ${y + 1}C${x - 4.8} ${y - 1.6} ${x - 4.4} ${y - 4.4} ${x - 2.2} ${y - 4.4}C${x - 0.8} ${y - 4.4} ${x - 0.6} ${y - 2.8} ${x} ${y - 2.8}C${x + 0.6} ${y - 2.8} ${x + 0.8} ${y - 4.4} ${x + 2.2} ${y - 4.4}C${x + 4.4} ${y - 4.4} ${x + 4.8} ${y - 1.6} ${x + 4.4} ${y + 1}C${x + 4} ${y + 4.6} ${x - 4} ${y + 4.6} ${x - 4.4} ${y + 1}Z`, GREEN, { fill: GREEN, much: 0.5, w: 0.7, out: 0.9, twice: false });
      for (const d of [-1, 1]) {
        const ex = x + d * 2.1;
        if (mood === 'blink') { line(g, `M${ex - 1.1} ${y - 2.3}Q${ex} ${y - 1.6} ${ex + 1.1} ${y - 2.3}`, 0.55); continue; }
        g.fillStyle = WHITE;
        g.fill(oval(ex, y - 2.4, 1.35, 1.5));
        g.fillStyle = DEEP;
        g.fill(oval(ex + look * 0.45, y - 2.3, mood === 'scared' ? 0.4 : 0.72, mood === 'scared' ? 0.4 : 0.85));
      }
      if (mood === 'scared') line(g, oval(x, y + 1.7, 1, 1.1), 0.6);
      else line(g, `M${x - 2.4} ${y + 1}Q${x} ${y + 3.4} ${x + 2.4} ${y + 1}`, 0.6);
    },
    // Set out properly, with a compass and a centre mark.
    wheel(c, take) {
      drawn(c, take, (g) => {
        g.fillStyle = DEEP;
        g.fill(oval(0, 0, 5.2));
        line(g, oval(0, 0, 4.2), 1.05, WHITE);
        at(g, 0.3, 0.2, () => { g.globalAlpha *= 0.45; line(g, oval(0, 0, 4.4), 0.45, WHITE); });
        line(g, oval(0, 0, 2.2), 0.55, BLUE);
        g.save(); g.setLineDash([0.9, 0.7]); line(g, 'M-4 0H4M0 -4V4', 0.4, WHITE); g.restore();
        line(g, 'M0 0L2.9 -2.9', 0.65, YELLOW);
        g.fillStyle = stick(g, PINK);
        g.fill(oval(0, 0, 0.75));
      }, 0.5);
    },
    puff(g, n) {
      const spots = [[[-1, 0.6, 2.4], [1.2, -0.4, 2]], [[-0.6, 0, 2.6], [1.6, 0.8, 1.6], [0.8, -1.6, 1.4]], [[0, 0, 2.8], [-1.8, -1, 1.5]]][n];
      const color = [WHITE, '#dfe6ea', [WHITE, PINK, BLUE][n]][n];
      for (const [x, y, r] of spots) {
        const f = g.createRadialGradient(x, y, 0, x, y, r * 1.35);
        f.addColorStop(0, 'rgba(70, 84, 88, 0.55)'); f.addColorStop(1, 'rgba(70, 84, 88, 0)');
        g.fillStyle = f; g.fill(oval(x, y, r * 1.35));
      }
      const r = rng(n + 3);
      for (const [x, y, q] of spots) {
        g.save(); g.globalAlpha = 0.6; g.fillStyle = stick(g, color, true); g.fill(oval(x, y, q * 0.8)); g.restore();
        g.fillStyle = color;
        for (let i = 0; i < 26; i++) { const [a, d] = [r() * TAU, q * (0.4 + r() * 0.8)]; g.globalAlpha = 0.5 + r() * 0.5; g.fill(oval(x + Math.cos(a) * d, y + Math.sin(a) * d, 0.1 + r() * 0.22)); }
        g.globalAlpha = 1;
      }
    },
  };

  // ---------- the kid's drawing ----------
  add('body.doodle', {
    style: 'chalk', size: [54, 22], axles: [6, 16, 26, 36, 46], rise: 9, seat: [27, 1.4], window: P('M20 -6.4L36 -5.4L36.6 7.4L19.4 7.8Z'), top: [28, -8], nose: [53, 13], pipe: [0, 16],
    draw(c, take) {
      drawn(c, take, (g) => {
        // A wheel for everybody. The house is also a car.
        sketch(g, 'M1 8.6C8 7.4 13 8 18.4 7.6L19 -7.6L37 -6.4L37.4 7.6C43 7 48 7.4 53 9L52 20.4C36 21.6 18 20.6 1.6 21Z', PINK, { fill: PINK, much: 0.34, lines: 2.6, angle: -0.5, w: 1.2 });
        slate(g, 'M20 -6.4L36 -5.4L36.6 7.4L19.4 7.8Z', DEEP, 0);
        line(g, 'M20 -6.4L36 -5.4L36.6 7.4L19.4 7.8Z', 0.9, BLUE);
        rub(g, 'M20 -6.4L36 -5.4L36.6 7.4L19.4 7.8Z', BLUE, 0.16);
        // A door with a handle, a flower, and a name with one letter the right way round.
        line(g, 'M39 9.6H46.4L46 19M39 9.6L39.4 19', 0.8, YELLOW); line(g, oval(44.4, 14, 0.5), 0.8, YELLOW);
        for (const [i, t] of ['M', 'Y', ' ', 'C', 'A'].entries()) word(g, t, 4.6 + i * 3.5, 11.6 + (i % 2) * 0.9, 5.4, [YELLOW, GREEN, WHITE, ORANGE, BLUE][i], { turn: (i % 2 ? 0.16 : -0.14) });
        at(g, 22.4, 12, () => { g.scale(-1, 1); word(g, 'R', 0, 0, 5.4, YELLOW, { turn: 0.1 }); });
        for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; line(g, oval(31.6 + Math.cos(a) * 1.7, 11.4 + Math.sin(a) * 1.7, 1), 0.6, WHITE); }
        line(g, oval(31.6, 11.4, 0.6), 1, YELLOW); line(g, 'M31.6 13.8V18M31.6 16.8Q33.6 15.8 34 14.4', 0.7, GREEN);
        line(g, oval(51, 11.8, 1.5), 0.8, YELLOW); line(g, 'M53.6 10.4L57 8.6M53.8 11.8H57.6M53.6 13.4L57 15', 0.7, YELLOW);
      });
    },
    live(g, s) {
      // Smoke, as understood by a five year old.
      const w = Sprites.pace(s, 5, 14);
      const p = new Path2D();
      const n = 26 + s.speed * 26;
      for (let i = 0; i <= n; i++) { const q = i / 26; const a = q * 15 - w; const r = 0.8 + q * 2; p.lineTo(-0.4 - q * 11 + Math.cos(a) * r, 12 - q * 5 + Math.sin(a) * r); }
      ink(g, p, 1.9, 'rgba(44, 61, 58, 0.8)');
      line(g, p, 0.7, WHITE);
    },
  });

  // ---------- the fossil ----------
  const boneLine = (g, d, w = 1.5) => { ink(g, P(d), w + 0.9, DEEP); line(g, d, w, WHITE); };
  add('body.fossil', {
    style: 'chalk', size: [60, 24], axles: [15, 41], rise: 9, seat: [25, 4.6], open: true, top: [25, 0.4], nose: [60, 15], pipe: [0, 12],
    draw(c, take) {
      drawn(c, take, (g) => {
        // A slab with a three-horned somebody in it.
        sketch(g, 'M2 12C5 7 11 6 16 7.6C20 9 30 8.6 33 5.6C35 -3.6 44 -6.6 49 -2C53 1 57 6 60 12C62 17 58 21 52 21.6L6 23C1 22.6 0 16 2 12Z', '#9aa8a2', { fill: '#c9b48c', much: 0.17, w: 0.5, twice: false });
        rub(g, 'M4 20C16 17 36 21 56 18L54 22H6Z', '#c9b48c', 0.24, 1.4, 0.05);
        // Tail, spine, ribs, legs, frill and skull.
        for (let i = 0; i < 17; i++) { const q = i / 16; const x = 3 + q * 32; const y = 14.6 - Math.sin(q * 2.4) * 5 + q * 1.4; const z = 0.5 + q * 0.8; g.save(); g.translate(x, y); g.rotate(-0.5 + q * 0.5); line(g, P(`M${-z} ${-z}H${z}V${z}H${-z}Z`), 0.6, WHITE); if (q > 0.35) line(g, `M0 ${-z}V${-z * 2.5}`, 0.6, WHITE); g.restore(); }
        for (let i = 0; i < 7; i++) line(g, `M${17.6 + i * 2.4} ${10.8 - i * 0.1}Q${21.4 + i * 2.4} ${15} ${18 + i * 2.2} ${18.6 - Math.abs(i - 3) * 0.6}`, 0.8, WHITE);
        boneLine(g, 'M15.4 11L11.6 15L14 18.6', 1.4); boneLine(g, 'M33.6 11.6L36.8 15.4L34.4 19', 1.4);
        sketch(g, 'M38 13C33 9 33.4 0.4 38 -3.4C42 -6 47 -3.6 47.6 1.6L45 11Z', WHITE, { fill: WHITE, much: 0.22, w: 0.9, out: 0.4 });
        for (const [x, y] of [[35, 8], [34.8, 4], [36.4, 0], [39.4, -3.4], [43.4, -4]]) line(g, oval(x, y, 0.9), 0.6, WHITE);
        slate(g, oval(40.6, 2.4, 1.8, 2.8, 0.3), DEEP, 0); line(g, oval(40.6, 2.4, 1.8, 2.8, 0.3), 0.5);
        sketch(g, 'M44 3.4C49 1 53 4.6 56 9.4C58.4 12 59.6 13.6 58 15.6L54.4 14.6C50 15.6 45 14.4 43 11.6Z', WHITE, { fill: WHITE, much: 0.4, w: 0.9, out: 0.3 });
        boneLine(g, 'M47.4 3.4Q51 -2.6 57.4 -5', 1.7); boneLine(g, 'M54.8 7.6Q56.4 5 58.6 4.6', 1.2);
        slate(g, oval(49.6, 7.6, 1.6, 1.3), DEEP, 0); line(g, oval(49.6, 7.6, 1.6, 1.3), 0.6);
        slate(g, oval(55.4, 11, 0.8, 0.6), DEEP, 0);
        // Fig. 3, with everything important labelled.
        slate(g, 'M-0.6 1.6H13V6.6H-0.6Z', DEEP, 0.3); word(g, 'Fig. 3', 6.2, 4.3, 3.7, YELLOW, { turn: -0.04 });
      });
    },
    live(g, s) {
      // The jaw works. The labels are doing their best.
      const chew = Math.max(0, Math.sin(Sprites.pace(s, 4, 16))) * (0.08 + s.speed * 0.22);
      at(g, 45, 13, () => { g.rotate(chew); sketch(g, 'M0 0C4 2.4 9 2.4 12 1.4L11.4 3.6C7 5.4 2 4.4 0 0Z', WHITE, { fill: WHITE, much: 0.4, w: 0.7, out: 0.4, twice: false }); });
      const w = Math.sin(s.time * 3) * 0.3;
      ink(g, P(`M50 7.4L62 ${-8 + w}`), 1.6, 'rgba(31, 44, 42, 0.55)');
      line(g, `M50.6 6.4L61 ${-7.4 + w}`, 0.45, PINK);
      const tag = (x, y, t, color) => { const wide = t.length * 2.1 + 2; slate(g, P(`M${x - wide / 2} ${y - 2.2}h${wide}v4.4h${-wide}Z`), 'rgba(31, 44, 42, 0.92)', 0.2); word(g, t, x, y + 0.2, 3.4, color, { max: wide - 1 }); };
      tag(60, -9.6 + w, 'EYE?', PINK);
      line(g, `M4 15L1 ${22 - w}`, 0.45, BLUE);
      tag(3.4, 23.4 - w, 'TAILPIPE', BLUE);
    },
  });

  // ---------- the cafe menu ----------
  add('body.cafemenu', {
    style: 'chalk', size: [58, 24], axles: [11, 45], rise: 9, seat: [12.4, 0.6], open: true, top: [12.4, -3.6], nose: [57, 16], pipe: [-1, 18],
    draw(c, take) {
      // The board's a proper one, with a wooden frame, so that part isn't chalk.
      const FRAME = 'M24 -3.6Q27 -9 40 -9Q53 -9 56 -3.6V21H24Z';
      ink(c, P(FRAME), 3.4, '#4a2c1c');
      ink(c, P(FRAME), 2.4, '#a8683a');
      ink(c, P('M23.4 -3.8Q26.6 -9.8 40 -9.8Q53.4 -9.8 56.6 -3.8'), 0.5, '#d89a5c');
      c.fillStyle = SLATE; c.fill(P(FRAME));
      drawn(c, take, (g) => {
        rub(g, FRAME, WHITE, 0.07, 3, 0.4);
        word(g, 'Today', 40, -5, 5.6, YELLOW, { turn: -0.05, max: 22 });
        line(g, 'M29 -1.6Q34.6 -0.1 40 -1.4T51 -1.8', 0.5, PINK);
        for (const [i, [what, cost]] of [['Fly pie', '3'], ['Pond', '4'], ['Soup', '2']].entries()) { const y = 1.8 + i * 4; word(g, what, 26.4, y, 4, WHITE, { align: 'left', max: 17, bold: false }); g.save(); g.setLineDash([0.4, 1.3]); line(g, `M44 ${y + 1}H49`, 0.5, WHITE); g.restore(); word(g, cost, 52, y, 4.2, GREEN); }
        line(g, 'M27 13H53', 0.4, WHITE);
        word(g, 'no lily pads', 40, 15.6, 3.5, PINK, { max: 26 });
        // A cup big enough to drive.
        sketch(g, 'M1 3.4H23.6C23.8 12 21.6 18.6 17.6 21H7C3 18.6 0.8 12 1 3.4Z', WHITE, { fill: WHITE, much: 0.26, w: 1.1 });
        line(g, 'M0.8 6.4C-5 5.4 -5.6 14.6 3 15.4', 1.5, WHITE);
        rub(g, 'M1.4 7.6H23.4L22.9 11.6H2Z', ORANGE, 0.7, 1.6, 0.9);
        line(g, 'M1.4 7.6H23.4M2 11.6H22.9', 0.5, ORANGE);
        sketch(g, 'M-3 20.4H58.4L56.4 23.8H-0.6Z', BLUE, { fill: BLUE, much: 0.35, w: 0.8 });
      });
    },
    live(g, s) {
      const w = Sprites.pace(s, 2.6, 8);
      for (const [x, o] of [[3.8, 0], [21, 2]]) {
        const p = new Path2D();
        for (let i = 0; i <= 12; i++) p.lineTo(x + Math.sin(w - i * 0.55 + o) * (0.4 + i * 0.14) - i * i * 0.05 * s.speed, 1 - i * 1.05);
        ink(g, p, 1.7, 'rgba(44, 61, 58, 0.7)');
        line(g, p, 0.75, WHITE);
      }
      // OPEN, on a string.
      at(g, 57.2, 2, () => { g.rotate(Math.sin(w * 1.4) * 0.16 - s.speed * 0.4); line(g, 'M0 0L-0.4 3M0 0L4.4 3', 0.5, WHITE); sketch(g, 'M-2.4 3H8V8H-2.4Z', YELLOW, { w: 0.7, out: 0.5, twice: false }); word(g, 'OPEN', 2.8, 5.8, 3.3, YELLOW, { max: 9 }); });
    },
  });

  // ---------- the game plan ----------
  add('body.gameplan', {
    style: 'chalk', size: [60, 22], axles: [15, 45], rise: 9, seat: [27, -4.4], open: true, top: [27, -8.6], nose: [60, 11], pipe: [0, 12],
    draw(c, take) {
      drawn(c, take, (g) => {
        // The ball. The rest is strategy.
        const ball = 'M0.6 11.4C6 1.6 18 -2 30 -2C42 -2 54 1.6 59.6 11.4C54 18.6 44 21.4 30 21.4C16 21.4 6 18.6 0.6 11.4Z';
        sketch(g, ball, WHITE, { fill: '#e08848', much: 0.62, lines: 2.4, angle: 0.25, w: 1.2 });
        for (const d of ['M9.4 4.4Q12.6 11 9.6 17.6M12 3.2Q15.4 11 12.2 18.8', 'M50.6 4.4Q47.4 11 50.4 17.6M48 3.2Q44.6 11 47.8 18.8']) line(g, d, 0.9, WHITE);
        line(g, 'M34 1.4H45', 0.9, WHITE);
        for (let i = 0; i < 5; i++) line(g, `M${35 + i * 2.2} -0.4V3.4`, 0.9, WHITE);
        // Somebody has explained the whole thing on the side of it.
        for (const [x, y] of [[18, 13.4], [23, 16.4], [28.6, 13.4]]) line(g, oval(x, y, 1.4), 0.75, YELLOW);
        for (const [x, y] of [[20.4, 8.8], [35, 9.4], [40.6, 14.6]]) line(g, cross(x, y, 1.2), 0.85, DEEP);
        // One bar, for the face.
        sketch(g, 'M18.6 2C17.6 -3 18.6 -6.4 21.4 -8.4L22.6 -6C21.2 -4 20.8 -1.6 22 1.4Z', BLUE, { fill: BLUE, much: 0.6, w: 0.8, out: 0.6 });
      });
    },
    live(g, s) {
      // The play, over and over, until everyone gets it.
      const q = (s.time * (0.35 + s.speed * 0.5)) % 1;
      const e = Math.min(1, q * 1.5);
      const route = 'M23 14.8C24 9 31 6.6 34 11.8S42 9 44 6.6';
      g.save(); g.globalAlpha *= Math.min(1, (1 - q) * 5);
      g.setLineDash([26 * e, 60]); ink(g, P(route), 0.9, YELLOW); g.setLineDash([]);
      if (e >= 1) line(g, 'M41 7L44 6.6L43.6 9.6', 0.9, YELLOW);
      g.restore();
      // A flag at each end of the field.
      for (const [x, y, o] of [[3, 8, 0], [56, 6, 1]]) { const f = Math.sin(Sprites.pace(s, 5, 14) + o); ink(g, P(`M${x} ${y}L${x + 0.6} ${y - 10}`), 1.7, SLATE); line(g, `M${x} ${y}L${x + 0.6} ${y - 10}`, 0.7); sketch(g, `M${x + 0.4} ${y - 10}Q${x - 2} ${y - 9.6 + f} ${x - 5.6} ${y - 8.6 - f * 0.6}L${x + 0.3} ${y - 6}Z`, ORANGE, { fill: ORANGE, much: 0.7, w: 0.6, out: 0.5, twice: false }); }
    },
  });

  // ---------- the star chart ----------
  const NIGHT = '#1c2647';
  const BEAR = 'M3 12C1 10.6 1.2 8.4 3 8C4 3 11 1.6 18 2.6C25 3.6 31 4.6 36.6 1.4C38.6 -0.6 40 -2.6 42 -3.8C40.4 -7 43.4 -9 46 -7Q49 -8 51.6 -6.6C53.4 -8.6 56.2 -6.6 54.8 -3.8C56 -2.4 56.6 -0.8 57 0.8C60.8 1.2 62.2 3 61.4 5.2C60.4 7.6 56.6 7.8 53.6 8.2C52 10 50.6 12 50 14.4V22.6H38.6V17.4H21V22.6H7.4C7 18.6 4.6 15.6 3 12Z';
  const DOTS = [[3.6, 9.6], [11, 5], [23, 5.8], [35, 6], [43.6, -5.4], [53.6, -5], [59.6, 4], [48, 9.6], [43, 19], [31, 15], [15, 14], [10, 20]];
  const JOINS = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [3, 7], [7, 9], [9, 10], [10, 11], [10, 1], [2, 9]];
  const twinkle = (g, x, y, r, color = WHITE) => { g.fillStyle = color; at(g, x, y, () => { g.fill(star(r, 0.24, 4)); }); };
  add('body.starchart', {
    style: 'chalk', size: [62, 23], axles: [14, 44], rise: 9, seat: [24, -1.4], open: true, top: [24, -5.8], nose: [61, 6], pipe: [1, 12],
    draw(c, take) {
      drawn(c, take, (g) => {
        sketch(g, BEAR, LILAC, { fill: '#5a78d8', much: 0.42, w: 0.8, tone: NIGHT, lines: 3, angle: 0.5 });
        rub(g, 'M8 14C16 9 30 13 40 7L44 10C34 17 18 14 10 18Z', '#e8a0ff', 0.36);
        const p = P(BEAR);
        inside(g, p, () => { const r = rng(12); for (let i = 0; i < 80; i++) { g.fillStyle = [WHITE, BLUE, PINK][i % 3]; g.globalAlpha = 0.4 + r() * 0.6; g.fill(oval(r() * 58, -3 + r() * 26, 0.12 + r() * 0.24)); } });
        // Rings, in degrees.
        inside(g, p, () => { g.globalAlpha = 0.5; for (const r of [14, 24, 34]) { g.setLineDash([0.8, 1]); line(g, oval(30, 30, r), 0.35, BLUE); } g.setLineDash([]); });
        g.save(); g.setLineDash([1.5, 0.8]);
        for (const [a, b] of JOINS) line(g, `M${DOTS[a].join(' ')}L${DOTS[b].join(' ')}`, 0.6, YELLOW);
        g.restore();
        // As bears go.
        g.fillStyle = WHITE; g.fill(oval(52.4, -1, 1, 1.2)); g.fillStyle = DEEP; g.fill(oval(52.7, -0.9, 0.6, 0.8)); g.fill(oval(60.6, 2.8, 1.4, 1)); line(g, 'M59.6 5.4Q56.6 6.8 54.6 5.4', 0.6, WHITE); line(g, 'M43.4 -5.2Q44 -6.4 45.2 -5.8', 0.5, LILAC);
      });
    },
    live(g, s) {
      for (const [i, [x, y]] of DOTS.entries()) { const b = 0.7 + 0.3 * Math.sin(s.time * 3 + i * 2.1); const r = (i % 3 ? 1.5 : 2.2) * b; g.save(); g.globalAlpha *= 0.4; g.fillStyle = tools.glow(g, x, y, r * 2, '#fff6c8', 'rgba(255, 246, 200, 0)'); g.fill(oval(x, y, r * 2)); g.restore(); twinkle(g, x, y, r); }
      // One keeps falling off the back.
      const q = (s.time * (0.5 + s.speed)) % 1;
      const [x, y] = [2 - q * 16, 4 + q * 7];
      g.save(); g.globalAlpha *= Math.min(1, (1 - q) * 2, q * 6); ink(g, P(`M${x} ${y}L${x + 9 * (1 - q)} ${y - 4 * (1 - q)}`), 1.6, NIGHT); line(g, `M${x} ${y}L${x + 9 * (1 - q)} ${y - 4 * (1 - q)}`, 0.7, YELLOW); twinkle(g, x, y, 2.2, YELLOW); g.restore();
    },
  });

  // ---------- the science fair ----------
  const CONE = 'M25.6 18.6C31 13 34 5 36.4 -5.4C38 -7.4 44 -7.4 45.6 -5.4C48 5 51.6 13 57 18.6Z';
  add('body.sciencefair', {
    style: 'chalk', size: [60, 24], axles: [12, 47], rise: 9, seat: [15, 5.4], open: true, top: [15, 1.4], nose: [59, 20], pipe: [0, 21],
    behind(g, s, size, k) {
      // The poster stands behind him.
      const t = takeOf(s);
      at(g, -2, -14, () => lay(g, cut('fair.poster', 36, 34, k, (q) => {
        sketch(q, 'M1 5L8 1V32L1 34Z', WHITE, { fill: WHITE, much: 0.12, w: 0.8 });
        sketch(q, 'M26 1L33 5V34L26 32Z', WHITE, { fill: WHITE, much: 0.12, w: 0.8 });
        sketch(q, 'M8 1H26V33H8Z', WHITE, { fill: WHITE, much: 0.2, w: 0.9 });
        word(q, 'WHY', 17, 5, 5, YELLOW, { max: 16 }); word(q, 'LAVA?', 17, 10, 5, PINK, { max: 16 });
        line(q, 'M3 11L6.6 9.6M3 14L6.6 12.6M3 17L6.4 15.6M28 10L31.4 11.6M28 13L31.4 14.6', 0.5, BLUE);
        line(q, 'M10.4 25V15M10.4 25H24', 0.5, WHITE);
        line(q, 'M11.4 24L14.4 21L17 22L23 14.6', 0.7, GREEN);
      }, t)));
    },
    draw(c, take) {
      drawn(c, take, (g) => {
        // The volcano, in cross-section, because that was worth extra.
        sketch(g, CONE, ORANGE, { fill: '#c07848', much: 0.5, lines: 2.6, angle: 1.1, w: 1.1 });
        inside(g, P(CONE), () => {
          rub(g, 'M39.4 -8H42.8C43 2 44 6 46 10C49 14 34 15 36.6 9.6C39 6 39.2 2 39.4 -8Z', '#ff5a5a', 0.95);
          line(g, 'M39.4 -8C39.2 2 39 6 36.6 9.6C34 15 49 14 46 10C44 6 43 2 42.8 -8', 0.6, YELLOW);
          line(g, 'M28 15.6Q32 13 35 14.6M48.6 14.8Q52 12.8 54.6 15M33.6 7.6L36.4 6.4M46 4L48.4 5', 0.5, WHITE);
        });
        // The table: a door on two chairs.
        sketch(g, 'M-1 14.6H25L26 18.4H60V23.6H0Z', BLUE, { fill: BLUE, much: 0.42, w: 0.9, lines: 2, angle: 1.4 });
        // Second.
        sketch(g, 'M5.4 20L3.6 26L6.2 25L7.4 27L8.6 21Z', PINK, { fill: PINK, much: 0.8, w: 0.5, out: 0.4 });
        sketch(g, 'M10 20L12 26L9.6 25L8.2 27L7 21Z', PINK, { fill: PINK, much: 0.8, w: 0.5, out: 0.4 });
        at(g, 7.6, 18.6, () => sketch(g, star(4, 0.8, 9), PINK, { fill: PINK, much: 0.85, w: 0.6, out: 0.4 }));
        slate(g, oval(7.6, 18.6, 2.2), DEEP, 0);
        word(g, '2nd', 7.6, 18.8, 2.9, WHITE, { max: 4.2 });
        word(g, 'DO NOT DRINK', 29.6, 21, 3.3, WHITE, { max: 23 });
      });
    },
    live(g, s, k) {
      // Vinegar meets baking soda. It never gets old.
      const t = s.time * (1 + s.speed * 1.6);
      for (let i = 0; i < 9; i++) {
        const q = (t * 0.8 + i / 9) % 1;
        const d = (hash(i, 4) - 0.5) * 2;
        const [x, y] = [41 + d * q * 13 - s.speed * q * q * 12, -7 - Math.sin(q * Math.PI * 0.86) * (8 + hash(i, 5) * 5) + q * q * 12];
        g.save(); g.globalAlpha *= Math.min(1, (1 - q) * 3); ink(g, oval(x, y, 1.1 + hash(i, 6)), 1.7, SLATE); g.fillStyle = [PINK, ORANGE, YELLOW][i % 3]; g.fill(oval(x, y, 0.8 + hash(i, 6) * 0.9)); g.restore();
      }
      for (const [i, x] of [36.6, 40, 43.4, 46].entries()) { const b = Math.sin(t * 5 + i * 1.7) * 0.5; const y = -5.6 + (i % 2) * 0.9 - b; ink(g, oval(x, y, 2.4 + b * 0.4), 1.2, SLATE); g.fillStyle = Styles.chalk.stick(g, [PINK, WHITE, PINK, ORANGE][i]); g.fill(oval(x, y, 2.3 + b * 0.4)); }
      for (const [x0, y0, x1, y1, o] of [[36.4, -4, 32.6, 7, 0], [46, -4, 50, 9, 0.5]]) { const q = 0.55 + 0.45 * Math.sin(t * 1.3 + o * 6); const [x, y] = [x0 + (x1 - x0) * q, y0 + (y1 - y0) * q]; const d = P(`M${x0} ${y0}Q${(x0 + x) / 2 + 0.6} ${(y0 + y) / 2} ${x} ${y}`); ink(g, d, 3, SLATE); ink(g, d, 2, stick(g, PINK)); }
      void k;
    },
  });

  // ---------- the equation ----------
  const SUMS = ['X = HONK', 'X = 12?', 'X = FROG', 'X = X', 'X = 3 LEFT', 'X = LATER'];
  add('body.equation', {
    style: 'chalk', size: [66, 26], axles: [14, 51], rise: 9, seat: [32, 1.8], window: P('M24.4 6.6C25.6 0 26 -5.8 28 -5.8H36.4C39 -5.8 39.6 0 40.8 6.6Z'), top: [32, -9.4], nose: [65, 14], pipe: [0, 20],
    draw(c, take) {
      drawn(c, take, (g) => {
        // Plotted, not drawn: the car is under the curve.
        const curve = 'M2 12C6 9 12 9 17 9C21 9 22 -8.6 27 -8.6H37C43 -8.6 43 9 48 9C54 9 60 9.6 63 14';
        const area = `${curve}C65 17 65 21 64 24.4H1.6C0.6 20 0.6 15 2 12Z`;
        slate(g, area);
        inside(g, P(area), () => { g.globalAlpha = 0.34; const grid = new Path2D(); for (let x = 0; x < 70; x += 3) { grid.moveTo(x, -10); grid.lineTo(x, 26); } for (let y = -9; y < 27; y += 3) { grid.moveTo(0, y); grid.lineTo(68, y); } line(g, grid, 0.28, BLUE); });
        rub(g, area, BLUE, 0.13, 2, -0.8);
        slate(g, 'M23.6 6.6C25 0 25.4 -6 27.6 -6H36.4C39.4 -6 39.8 0 41.4 6.6Z', DEEP, 0);
        // Pi holds the roof up.
        const pi = 'M21.4 -5.4Q23 -8.8 27 -8.8H44M29 -8.4C28.6 -1 28 4 25.4 8.4M37.4 -8.4C37 -1 37.4 5.6 40.4 8.2';
        void pi;
        line(g, `${curve}C65 17 65 21 64 24.4H1.6C0.6 20 0.6 15 2 12Z`, 1.2, YELLOW);
        line(g, 'M24 8L26.4 -5.4M41 8L38.6 -5.4M22.6 -6.4H42.6', 1.3, WHITE); line(g, 'M42.6 -6.4Q44.4 -6.4 44.6 -8.4M22.6 -6.4Q21.4 -5.8 21 -4.2', 0.9, WHITE);
        // The working.
        line(g, 'M12.6 11.4H5L9 16.4L5 21.4H12.6M12.6 11.4V12.8M12.6 21.4V20', 1.1, PINK);
        word(g, 'n', 9, 9, 2.8, WHITE); word(g, 'i=0', 9.2, 23.4, 2.4, WHITE);
        line(g, 'M16.6 17L18.2 16.4L20 20.6L22.2 11.8H33', 0.9, WHITE);
        word(g, 'a²+b²', 27.6, 15.6, 4.2, GREEN, { max: 10.6 });
        line(g, 'M22.6 19H33', 0.6, WHITE); word(g, '2π', 27.8, 21.6, 3.6, ORANGE);
        word(g, '=', 36, 17, 5, WHITE);
        line(g, 'M62.4 11.8C60.6 10.4 59.6 12 59.6 14.4V19.6C59.6 22 58.4 23.4 56.8 22', 1.1, PINK);
        word(g, 'dx', 63, 20.6, 2.6, WHITE);
      });
    },
    live(g, s) {
      // The answer changes. It has been peer reviewed each time.
      const n = Math.floor(s.time / 1.7);
      const q = (s.time / 1.7) % 1;
      const say = SUMS[n % SUMS.length];
      g.save(); g.globalAlpha *= Math.min(1, (1 - q) * 6);
      g.beginPath(); g.rect(37, 9, 21 * Math.min(1, q * 2.6), 12); g.clip();
      word(g, say, 47.6, 15.4, 4.4, YELLOW, { max: 17 });
      line(g, 'M39.6 18.6Q48 17.4 56 18.8', 0.7, PINK);
      g.restore();
      if (q < 0.42) chalk(g, 38 + q * 46, 16 + Math.sin(s.time * 34) * 1.2, WHITE, -0.7, 0.62);
      // Axes, and the point that rides along the curve.
      ink(g, P('M-1 25V-13M-3 25H69'), 1.9, 'rgba(44, 61, 58, 0.75)');
      arrow(g, 'M-1 25.4V-12.6', [-1, -13, -Math.PI / 2], 0.6, WHITE);
      arrow(g, 'M-3 25H68.6', [69, 25, 0], 0.6, WHITE);
      for (let i = 0; i < 3; i++) {
        const a = Sprites.pace(s, 1.5, 6) + (i / 3) * TAU;
        const [x, y] = [32 + Math.cos(a) * 25, -10 + Math.sin(a) * 4.6 - 1];
        const z = 0.8 + Math.sin(a) * 0.24;
        at(g, x, y, () => { g.scale(z, z); g.rotate(Math.sin(a * 2) * 0.2); slate(g, oval(0, 0, 3.4), 'rgba(44, 61, 58, 0.72)', 0.4); word(g, ['∞', '±', '%'][i], 0, 0.2, 6.4, [BLUE, PINK, GREEN][i]); });
      }
    },
  });

  // ---------- the sidewalk masterpiece ----------
  const GT = 'M1.6 13.6C2.6 9.4 7 7.6 13 6.8C18 2.6 23 -3.4 32 -3.8C39 -4 44 1.6 48 6.6C56 7.4 62 10 64.4 14.4C65.4 17 64.6 20.6 62.4 22H3C0.8 20 0.8 16.6 1.6 13.6Z';
  const PASTEL = ['#ff5a8a', '#ff8a4a', '#ffd24a', '#5ae0b0', '#4aa8ff', '#a878ff'];
  add('body.sidewalk', {
    style: 'chalk', size: [66, 24], axles: [14, 51], rise: 8, seat: [30, 1.6], window: P('M20 6.4C24 1.4 27 -1.8 32.4 -2C38 -2 42 2.4 45 6.6Z'), top: [31, -4.8], nose: [65, 15], pipe: [0, 18],
    draw(c, take) {
      drawn(c, take, (g) => {
        // On the pavement, with a border of tape and two hours before it rains.
        slate(g, GT, '#4c4a58', 1.7);
        const p = P(GT);
        inside(g, p, () => {
          // Colour laid on thick, then smudged with a thumb.
          const f = g.createLinearGradient(0, -4, 6, 23);
          [['#ffe07a', 0], ['#ff9a4a', 0.32], ['#ff4a86', 0.58], ['#8a48d8', 0.82], ['#3a2a88', 1]].forEach(([v, q]) => f.addColorStop(q, v));
          g.fillStyle = f; g.fillRect(-4, -8, 76, 34);
          rub(g, 'M0 8C20 4 44 5 66 12L66 14C44 9 20 9 0 12Z', '#fff2c8', 0.75);
          rub(g, 'M2 15C20 11.6 46 12 64 17L64 18.6C46 15 20 14.6 2 17.4Z', '#ff96d0', 0.8, 0.8, 0.06);
          rub(g, 'M0 19H66V24H0Z', '#241a5a', 0.7);
          for (const x of [14, 51]) { g.fillStyle = tools.glow(g, x, 23, 9.4, '#120e2c', '#120e2c', 'rgba(18, 14, 44, 0)'); g.fill(oval(x, 23, 9.4)); }
          const r = rng(21); g.lineCap = 'round';
          for (let i = 0; i < 150; i++) { const [x, y] = [r() * 66, -4 + r() * 27]; g.globalAlpha = 0.16 + r() * 0.24; ink(g, P(`M${x} ${y}l${2 + r() * 4} ${-0.6 + r()}`), 0.22 + r() * 0.3, stick(g, r() > 0.5 ? '#fff2dc' : PASTEL[Math.floor(r() * 6)])); }
          // Slabs: you can always see the joins.
          g.globalAlpha = 0.5; ink(g, P('M22 -8L19 26M44 -8L47 26M-4 11.4H72'), 0.5, '#2a2440'); g.globalAlpha = 0.25; ink(g, P('M22.6 -8L19.6 26M44.6 -8L47.6 26'), 0.3, WHITE); g.globalAlpha = 1;
        });
        const glass = 'M20 6.4C24 1.4 27 -1.8 32.4 -2C38 -2 42 2.4 45 6.6Z';
        slate(g, glass, '#1c2a5a', 0); rub(g, glass, '#6ac8ff', 0.55); rub(g, 'M23 5L29 -1.2L31 -1.4L26 5.6Z', WHITE, 0.6);
        line(g, glass, 0.8, '#fff6dc');
        line(g, GT, 0.9, '#fff6dc');
        line(g, 'M19.6 7.2L17 20M45.6 7.4L46.6 20', 0.45, '#5a1c50');
        rub(g, 'M57 11.4C60.6 11.4 63 13 63.6 14.8L58.6 14.4Z', WHITE, 1); line(g, 'M57 11.4C60.6 11.4 63 13 63.6 14.8L58.6 14.4Z', 0.4, '#5a1c50');
        rub(g, 'M1.6 13C4 11.8 6 12 7 13L6 15H1.4Z', '#ff3a4a', 1);
        for (let i = 0; i < 3; i++) line(g, `M${8 + i * 1.8} 11.4L${7 + i * 1.8} 14.6`, 0.6, '#3a1a50');
      }, 0.6);
    },
    live(g, s, k) {
      // Sunlight that isn't there, going over the paint.
      const q = (s.time * (0.28 + s.speed * 0.5)) % 1.5;
      if (q < 1) inside(g, P(GT), () => { const x = -14 + q * 96; g.globalAlpha *= 0.5; g.fillStyle = stick(g, '#ffffff', true); g.fill(P(`M${x} -6h6l-8 32h-6Z`)); });
      // The box of chalks on the back deck, none of them its own length.
      at(g, 8.6, 8, () => {
        const b = Math.abs(Math.sin(Sprites.pace(s, 6, 20))) * (0.4 + s.speed * 2);
        PASTEL.forEach((color, i) => { ink(g, P(`M${-4 + i * 1.6} 0L${-4.6 + i * 1.7} ${-3.6 - (i * 37 % 5) * 0.6 - (i % 2 ? b : b * 0.4)}`), 2, '#2a2440'); ink(g, P(`M${-4 + i * 1.6} 0L${-4.6 + i * 1.7} ${-3.6 - (i * 37 % 5) * 0.6 - (i % 2 ? b : b * 0.4)}`), 1.3, color); });
        lay(g, cut('stubs.box', 1, 1, k, (c) => sketch(c, 'M-6 -1.6H6L5.4 2.4H-5.4Z', '#fff6dc', { fill: '#ffd24a', much: 0.9, w: 0.5, out: 0.5, tone: '#4c4a58' }), 0, 0.4));
      });
      // Running a little at the bottom. It did rain, a bit.
      for (const [i, x] of [6, 24, 30, 38, 61].entries()) { const l = 1.6 + Math.sin(s.time * 0.8 + i * 2) * 1.1 + 1; ink(g, P(`M${x} 21.6V${22 + l}`), 1.5, '#4c4a58'); ink(g, P(`M${x} 21.6V${22 + l}`), 0.9, stick(g, PASTEL[(i * 2) % 6])); }
    },
  });
  Object.assign(Styles.chalk, { BEAR, DOTS, JOINS, CONE, NIGHT, PASTEL, GT, twinkle, wrap });
})();
