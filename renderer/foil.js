// Foil balloons: shiny, overfilled, and wrinkled where they're sealed. The style itself and its eight bodies.
// Scenery is in foilscenes.js, moves in foilmoves.js. Same rules as styles.js and the skins files.
(() => {
  const { STYLES, add, baked, lay, tools } = Styles;
  const { P, oval, ink, inside, noise, TAU, at } = tools;
  const [GOLD, SILVER, PINK, RED, BLUE, GREEN, PURPLE, TEAL, WHITE, ORANGE] = ['#f2b52c', '#cfd6e4', '#ff6fb0', '#e8232f', '#2f7df0', '#3fc060', '#9a5af0', '#1fc0c8', '#f4f4fb', '#ff8a2a'];
  const RAINBOW = ['#ff4a5a', '#ff9a2a', '#ffd83a', '#4fd070', '#3fa8ff', '#a86aff'];
  const FONT = '"Arial Rounded MT Bold", "Nunito", "Trebuchet MS", system-ui, sans-serif';
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const css = (c, k = 1, a = 1) => `rgba(${rgb(c).map((v) => Math.round(Math.min(255, v * k))).join()}, ${a})`;

  // What the foil can see: a bright ceiling, a dark wall, and a floor. v runs from straight up to straight down.
  const ROOM = [[-1, 0.62], [-0.82, 0.8], [-0.62, 1.5], [-0.46, 1.42], [-0.34, 1.05], [-0.06, 0.92], [0.1, 0.5], [0.24, 0.46], [0.36, 0.82], [0.56, 1.12], [0.74, 0.78], [1, 0.42]];
  const LOOK = Float32Array.from({ length: 401 }, (_, i) => {
    const v = i / 200 - 1;
    const n = Math.max(1, ROOM.findIndex(([x]) => x >= v));
    const [[x0, y0], [x1, y1]] = [ROOM[n - 1], ROOM[n]];
    const q = clamp((v - x0) / (x1 - x0));
    return y0 + (y1 - y0) * q * q * (3 - 2 * q);
  });

  const ROOT = Float32Array.from({ length: 1001 }, (_, i) => Math.sqrt(i / 1000));

  // ---------- drawing ----------
  // One balloon. shape: a path, { line: path, w } for a tube, or a function that paints it.
  // print(g): anything printed on the foil before it was blown up.
  function foil(c, shape, color, { print = null, puff = 1, wrinkle = 1, seam = 0.75, chrome = 0 } = {}) {
    const k = c.getTransform().a;
    const sheet = (draw) => {
      const t = Sprites.canvas(c.canvas.width, c.canvas.height);
      const q = t.getContext('2d', { willReadFrequently: true });
      q.setTransform(c.getTransform());
      draw(q);
      return t;
    };
    const fill = (q) => {
      q.fillStyle = q.strokeStyle = '#ffffff';
      if (typeof shape === 'function') shape(q);
      else if (shape.line) { q.lineWidth = shape.w; q.lineCap = q.lineJoin = 'round'; q.stroke(P(shape.line)); } else q.fill(typeof shape === 'string' ? P(shape) : shape);
    };
    const mask = sheet(fill);
    const all = mask.getContext('2d').getImageData(0, 0, mask.width, mask.height);
    // Only the part of the sheet that has anything on it.
    const words = new Uint32Array(all.data.buffer);
    let [x0, y0, x1, y1] = [mask.width, mask.height, 0, 0];
    for (let y = 0, i = 0; y < mask.height; y++) for (let x = 0; x < mask.width; x++, i++) if (words[i]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < x0) return;
    const pad = Math.ceil(5 * k);
    x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(mask.width - 1, x1 + pad); y1 = Math.min(mask.height - 1, y1 + pad);
    const [W, H] = [x1 - x0 + 1, y1 - y0 + 1];
    const m = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) m[y * W + x] = all.data[((y + y0) * mask.width + x + x0) * 4 + 3] / 255;
    const soft = [0.8, 2, 4.2].map((r) => Styles.blurred(m, W, H, r * k));
    // Square roots are slow in bulk, so they're looked up.
    const rise = (v) => ROOT[v <= 0.42 ? 0 : v >= 1 ? 1000 : ((v - 0.42) * 1724) | 0];
    const h = new Float32Array(W * H);
    for (let i = 0; i < h.length; i++) if (m[i]) h[i] = (rise(soft[0][i]) * 0.55 + rise(soft[1][i]) * 1.5 + rise(soft[2][i]) * 2.4) * puff;
    const deep = Styles.blurred(h, W, H, 0.35 * k);
    const art = sheet((q) => { q.fillStyle = color; q.fillRect(-60, -60, 400, 300); if (print) print(q); }).getContext('2d').getImageData(x0, y0, W, H).data;
    const out = Sprites.canvas(W, H);
    const g = out.getContext('2d');
    const img = g.createImageData(W, H);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      if (!m[i]) continue;
      const [ax, ay] = [x / k, y / k];
      let gx = (deep[i + 1] - deep[i - 1]) * 0.5 * k;
      let gy = (deep[i + W] - deep[i - W]) * 0.5 * k;
      // Creases run in from the seal, square to it.
      const s1 = soft[1];
      const [ex, ey] = [s1[i + 1] - s1[i - 1], s1[i + W] - s1[i - W]];
      const el = Math.hypot(ex, ey) || 1;
      const [tx, ty] = [-ey / el, ex / el];
      const near = clamp(1.25 - (s1[i] - 0.5) * 2.5);
      const along = ax * tx + ay * ty;
      const crease = Math.sin(along * 3.4 + noise(ax * 0.5, ay * 0.5) * 7) * near * near * 0.95 * wrinkle * Math.min(1, el * k * 5);
      const lump = (noise(ax * 0.32 + 7, ay * 0.32) - 0.5) * 0.34 * wrinkle;
      gx += tx * crease + lump;
      gy += ty * crease + lump * 0.6;
      const nz = 1 / Math.sqrt(1 + gx * gx + gy * gy);
      const [nx, ny] = [-gx * nz, -gy * nz];
      const v = Math.max(-1, Math.min(1, ny * 1.08 + nx * 0.2 + 0.02));
      const pale = clamp((art[i * 4] * 0.3 + art[i * 4 + 1] * 0.59 + art[i * 4 + 2] * 0.11 - 190) / 50) * 0.45 * (1 - chrome); // white foil still looks white
      const seen = LOOK[Math.round((v + 1) * 200)];
      const lit = seen < 1 ? seen + (1 - seen) * pale - chrome * (1 - seen) * 0.35 : seen + chrome * 0.12;
      const lamp = Math.exp(-((nx + 0.4) ** 2 * 26 + (ny + 0.56) ** 2 * 60)) * 1.15 + Math.exp(-((nx - 0.55) ** 2 * 40 + (ny - 0.5) ** 2 * 60)) * 0.4;
      const hot = Math.max(0, lit - 1) * 0.9 + lamp;
      const j = i * 4;
      for (let n = 0; n < 3; n++) {
        const base = art[j + n];
        const rich = base * Math.min(1, lit) * (0.8 + 0.2 * Math.min(1, lit)) + (lit < 0.6 ? base * base * 0.0007 : 0);
        img.data[j + n] = rich + (255 - rich) * Math.min(0.96, hot);
      }
      img.data[j + 3] = m[i] * 255;
    }
    g.putImageData(img, 0, 0);
    // The flat edge where the two sheets are sealed.
    const rim = Sprites.canvas(W, H);
    const r = rim.getContext('2d');
    r.drawImage(mask, -x0, -y0);
    r.globalCompositeOperation = 'source-in';
    r.fillStyle = css(color, 0.5);
    r.fillRect(0, 0, rim.width, rim.height);
    const lip = Sprites.canvas(W, H);
    const l = lip.getContext('2d');
    l.drawImage(mask, -x0, -y0);
    l.globalCompositeOperation = 'source-in';
    l.fillStyle = css(color, 0.94);
    l.fillRect(0, 0, lip.width, lip.height);
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (seam) {
      for (let i = 0; i < 16; i++) c.drawImage(rim, x0 + Math.cos((i / 16) * TAU) * (seam + 0.3) * k, y0 + Math.sin((i / 16) * TAU) * (seam + 0.3) * k);
      for (let i = 0; i < 12; i++) c.drawImage(lip, x0 + Math.cos((i / 12) * TAU) * seam * 0.8 * k, y0 + Math.sin((i / 12) * TAU) * seam * 0.8 * k);
    }
    c.drawImage(out, x0, y0);
    c.restore();
  }
  const cut = (id, w, h, k, draw) => baked(`foil.${id}`, w, h, k, draw);
  const star = (r, inner = 0.52, n = 5, turn = -Math.PI / 2) => { const p = new Path2D(); for (let i = 0; i < n * 2; i++) { const a = turn + (i / (n * 2)) * TAU; const q = i % 2 ? r * inner : r; p.lineTo(Math.cos(a) * q, Math.sin(a) * q); } p.closePath(); return p; };
  const heart = (r) => P(`M0 ${r * 0.9}C${-r * 1.5} ${-r * 0.1} ${-r * 0.9} ${-r * 1.1} 0 ${-r * 0.42}C${r * 0.9} ${-r * 1.1} ${r * 1.5} ${-r * 0.1} 0 ${r * 0.9}Z`);
  // Small ones, for bunches, crowds and confetti. About 12 across, middle at 0,0.
  const SHAPES = { star: () => star(6), heart: () => heart(5.6), round: () => oval(0, 0, 5.2), oval: () => oval(0, 0, 4.6, 5.6) };
  const small = (g, k, kind, color, z = 1) => { const f = Math.max(2, Math.min(10, Math.ceil(k * z))); g.save(); g.scale(z, z); g.translate(-7, -7); lay(g, cut(`small.${kind}.${color}`, 14, 14, f, (c) => { c.translate(7, 7); foil(c, SHAPES[kind](), color, { seam: 0.6 }); })); g.restore(); };
  const cord = (g, d, w = 0.35, color = '#f6f2ff') => { const p = typeof d === 'string' ? P(d) : d; ink(g, p, w + 0.5, 'rgba(50, 40, 80, 0.55)'); ink(g, p, w, color); };
  const words = (g, text, x, y, size, color, max, turn = 0) => at(g, x, y, () => { g.rotate(turn); g.font = `900 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(text, 0, 0, max); });
  const eyes = (g, x, y, gap, r, look = 1, mood = 'ok') => { for (const d of [-1, 1]) { const ex = x + d * gap; if (mood === 'blink') { ink(g, P(`M${ex - r} ${y}Q${ex} ${y + r * 0.9} ${ex + r} ${y}`), r * 0.45, '#1c1830'); continue; } g.fillStyle = '#ffffff'; g.fill(oval(ex, y, r, r * 1.12)); g.fillStyle = '#1c1830'; g.fill(oval(ex + look * r * 0.24, y + r * 0.08, r * (mood === 'scared' ? 0.32 : 0.6), r * (mood === 'scared' ? 0.34 : 0.7))); g.fillStyle = '#ffffff'; g.fill(oval(ex + look * r * 0.24 + r * 0.18, y - r * 0.2, r * 0.2)); } };
  Styles.foil = { foil, cut, star, heart, small, cord, words, eyes, css, GOLD, SILVER, PINK, RED, BLUE, GREEN, PURPLE, TEAL, WHITE, ORANGE, RAINBOW, FONT };

  // ---------- the style ----------
  STYLES.foil = {
    fps: 30, takes: 1, sculpted: true,
    // Lighter than it looks: it bobs, leans back when it gets going, and bulges on the bumps.
    pose(g, s, { size: [w, h] }) {
      const t = Sprites.pace(s, 2.6, 8);
      const b = Math.sin(t);
      const by = 0.012 + s.speed * 0.014;
      g.translate(w / 2, h);
      g.rotate(-s.speed * 0.025 + Math.sin(t * 0.5) * 0.008);
      g.scale(1 - b * by, 1 + b * by);
      g.translate(-w / 2, -h);
    },
    frog(c, x, y, look, mood) {
      foil(c, `M${x - 4.4} ${y + 0.8}C${x - 4.6} ${y - 1.6} ${x - 4.4} ${y - 4.4} ${x - 2.2} ${y - 4.4}C${x - 0.8} ${y - 4.4} ${x - 0.7} ${y - 3} ${x} ${y - 3}C${x + 0.7} ${y - 3} ${x + 0.8} ${y - 4.4} ${x + 2.2} ${y - 4.4}C${x + 4.4} ${y - 4.4} ${x + 4.6} ${y - 1.6} ${x + 4.4} ${y + 0.8}C${x + 4} ${y + 4.6} ${x - 4} ${y + 4.6} ${x - 4.4} ${y + 0.8}Z`, '#4fd05a', { seam: 0.4, wrinkle: 0.6, puff: 0.8 });
      eyes(c, x, y - 2.2, 2.1, 1.5, look, mood);
      ink(c, P(mood === 'scared' ? `M${x - 1.2} ${y + 2.2}Q${x} ${y + 0.8} ${x + 1.2} ${y + 2.2}` : `M${x - 2.4} ${y + 1.1}Q${x} ${y + 3.3} ${x + 2.4} ${y + 1.1}`), 0.6, '#14502a');
    },
    // The star goes round; the light doesn't.
    turn(g, angle, s, k) {
      g.save();
      g.translate(-7, -7);
      lay(g, cut('wheel', 14, 14, k, (c) => foil(c, oval(7, 7, 4.4), '#d9deea', { seam: 0.55, wrinkle: 1.3 })));
      g.restore();
      g.save();
      g.globalCompositeOperation = 'multiply';
      g.rotate(angle);
      g.fillStyle = '#ff5a9a';
      g.fill(oval(0, 0, 4.1));
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha *= 0.92;
      g.fillStyle = '#ffe58a';
      g.fill(star(3.5, 0.5));
      ink(g, star(3.5, 0.5), 0.35, '#c02a6a');
      g.restore();
      g.save();
      g.translate(-7, -7);
      lay(g, cut('wheelshine', 14, 14, k, (c) => { const h = c.createRadialGradient(5.4, 5, 0.2, 7, 7, 4.8); h.addColorStop(0, 'rgba(255, 255, 255, 0.9)'); h.addColorStop(0.22, 'rgba(255, 255, 255, 0.1)'); h.addColorStop(0.62, 'rgba(60, 10, 60, 0)'); h.addColorStop(1, 'rgba(60, 10, 60, 0.42)'); c.fillStyle = h; c.fill(oval(7, 7, 4.5)); ink(c, P('M4 9.6Q7 11.8 10 9.6'), 0.45, 'rgba(255, 255, 255, 0.65)'); }));
      g.restore();
    },
    // One got away.
    puff(g, n) {
      ink(g, P('M0 2.4Q1 3 0 3.6T0.4 4.6'), 0.3, 'rgba(90, 70, 130, 0.9)');
      foil(g, n === 1 ? heart(2.5) : n === 2 ? star(3) : oval(0, -0.4, 2.3, 2.7), [BLUE, PINK, GOLD][n], { seam: 0.35, wrinkle: 0.7, puff: 0.6 });
    },
  };

  // ---------- letter balloons ----------
  add('body.letters', {
    style: 'foil', size: [58, 22], axles: [12, 46], rise: 9, seat: [20, 0], open: true, top: [20, -4.6], nose: [57, 13], pipe: [0, 18],
    draw(c) {
      foil(c, { line: 'M2 20H56', w: 4 }, SILVER, { wrinkle: 1.4 });
      foil(c, { line: 'M16.6 5.4C10 0.6 4 4 4 10.4C4 16.6 10 19.4 16.6 15.6', w: 5.4 }, GOLD);
      foil(c, { line: 'M22.4 17.4L30 1.6L37.6 17.4M26.4 12.4H33.6', w: 5.2 }, GOLD);
      foil(c, { line: 'M43.4 17.6V2.8H48.6C55.4 2.8 55.4 11 48.6 11H43.6M48.4 11L54 17.6', w: 5.2 }, GOLD);
    },
    live(g, s, k) {
      // Three on strings at the back, for confidence.
      const w = Sprites.pace(s, 2, 5);
      for (const [i, [x, y, kind, color]] of [[-1, -13, 'heart', PINK], [-7, -9, 'star', BLUE], [4, -10, 'round', PURPLE]].entries()) {
        const [ax, ay] = [x + Math.sin(w + i * 2) * 1.2 - s.speed * 9, y + Math.cos(w * 0.8 + i) * 0.8 + s.speed * 5];
        cord(g, `M3 18Q${ax * 0.3} ${ay + 14} ${ax} ${ay + 5}`);
        at(g, ax, ay, () => { g.rotate(Math.sin(w + i * 2) * 0.12 - s.speed * 0.4); small(g, k, kind, color, 0.92); });
      }
    },
  });

  // ---------- the big heart ----------
  add('body.heartballoon', {
    style: 'foil', size: [54, 25], axles: [14, 38], rise: 9, seat: [20, -6.4], open: true, top: [20, -10.6], nose: [53, 14], pipe: [0, 15],
    behind(g) {
      ink(g, P('M-6 21L60 3'), 1.7, '#7a4a10'); ink(g, P('M-6 21L60 3'), 1.1, GOLD);
      g.fillStyle = '#fff4d0'; for (const o of [0, 2.4]) { const d = P(`M${-6 + o} ${21 - o * 0.27}l-3.4 -1.4l3 -2.2l3 1.2Z`); ink(g, d, 0.5, '#a03a5a'); g.fillStyle = '#ffb0c8'; g.fill(d); }
      const tip = P('M59 1.4L65.4 1.4L60.6 5.8Z'); ink(g, tip, 0.9, '#7a4a10'); g.fillStyle = GOLD; g.fill(tip);
    },
    draw(c) {
      foil(c, 'M54 13C45 24 29 28.4 15 26.6C-1 24.6 -4 13.6 11.4 11.4C-2.4 7.6 1 -5 16 -4C32 -3 46 4 54 13Z', RED, {
        print(g) {
          const lace = new Path2D(); for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU; lace.addPath(oval(28 + Math.cos(a) * 17.4, 11.6 + Math.sin(a) * 7.8, 0.5)); }
          g.fillStyle = '#ff9ab4'; g.fill(lace);
          words(g, 'U R OK', 28, 12, 8.4, '#ffffff', 27);
        },
      });
    },
    live(g, s, k) {
      const b = Math.max(0, Math.sin(Sprites.pace(s, 5, 14)));
      for (const [i, [x, y, z]] of [[-3, 2, 0.55], [-8, 9, 0.4], [-10, -3, 0.34]].entries()) at(g, x - s.speed * (4 + i * 3), y - b * 0.8 + Math.sin(s.time * 2 + i * 2) * 1.4, () => { g.rotate(-0.3 + i * 0.3); small(g, k, 'heart', [PINK, RED, WHITE][i], z + b * 0.06); });
    },
  });

  // ---------- the flamingo ----------
  add('body.flamingo', {
    style: 'foil', size: [54, 26], axles: [13, 37], rise: 9, seat: [21, 3.6], open: true, top: [21, -0.8], nose: [51, 14], pipe: [0, 14],
    draw(c) {
      foil(c, 'M-3 9C2 7 5 9 8 11L6 18C2 18 -2 14 -3 9Z', '#ff4f8a');
      foil(c, 'M3 16C3 7.6 16 5.4 26 7C36 8 45 11 46 17C46.4 23 38 26 25 26C12 26 3 23.6 3 16Z', PINK, { print(g) { g.fillStyle = '#ffa0cc'; g.fill(oval(24, 24, 24, 5)); } });
      foil(c, 'M12 13C18 9.6 30 11 35 15.6C31 21 20 22.6 13 19.6C15 18.4 14 17.4 11 17.6C13 16 13.4 15 12 13Z', '#ff4f8a', { print(g) { ink(g, P('M18 14.6Q26 14 31 16.4M17 18Q24 18.6 29 17.8'), 0.9, '#ffb8d8'); } });
      foil(c, { line: 'M41 17C48.6 14 46.6 8.6 43 5.4C38.6 1.4 40 -5 45.6 -5', w: 5 }, PINK);
      foil(c, 'M46 -7.4C50.4 -7.8 54.4 -4.6 54.6 -0.8C54.4 1.4 52.4 2.4 51.2 1C50.4 -0.8 48.6 -1.8 46 -1.6Z', '#fff0f4', { seam: 0.5, print(g) { g.fillStyle = '#28203a'; g.fillRect(51.4, -8, 6, 14); } });
    },
    live(g, s) {
      eyes(g, 45.4, -5.6, 0, 1.3, s.look, s.time % 4.2 < 0.13 ? 'blink' : 'ok');
      ink(g, P('M44 -7.4Q45.6 -8.6 47 -7.6'), 0.5, '#a02a5a');
    },
  });

  // ---------- the unicorn ----------
  add('body.unicorn', {
    style: 'foil', size: [56, 36], axles: [13, 37], rise: 9, seat: [22, 13.4], open: true, top: [22, 9], nose: [55, 20], pipe: [0, 25],
    behind(g, s, size, k) {
      const w = Sprites.pace(s, 3, 10);
      at(g, 3, 23, () => { g.rotate(Math.sin(w) * 0.1 + s.speed * 0.4); g.translate(-16, -12); lay(g, cut('unitail', 20, 26, k, (c) => RAINBOW.slice(0, 5).forEach((color, i) => foil(c, { line: `M17 ${10 + i * 1.2}C${10 - i} ${5 + i * 3} ${7 - i * 0.6} ${10 + i * 3} ${2 + i * 1.4} ${7 + i * 4}`, w: 3.2 }, color, { seam: 0.35, wrinkle: 0.6 })))); });
    },
    draw(c) {
      c.translate(0, 10);
      foil(c, { line: 'M44.4 -7.6L50.4 -17', w: 2.6 }, GOLD, { seam: 0.5, print(g) { ink(g, P('M43 -9L49 -8M45 -12L50 -11M47 -15L52 -14'), 0.7, '#b06a10'); } });
      foil(c, 'M2 16C2 8 14 6.6 25 8C33 8.6 35.6 3 38 -3C40 -8 46 -9.6 49.4 -5.6C52 -2 56.6 0.4 56.6 4.4C56.6 8.4 51 9 47.6 7.8C46 14 47 19 43 23C36 27 14 27 6 24C3 22.4 2 19.4 2 16Z', '#f6f2ff', { print(g) { g.fillStyle = '#ffc4e0'; g.fill(oval(55, 5, 4, 5)); g.fillStyle = '#d8c8ff'; g.fill(oval(24, 27, 26, 5)); } });
      foil(c, 'M40.6 -5.4L39.6 -11.4L44.6 -8.2Z', '#f6f2ff', { seam: 0.4 });
      RAINBOW.forEach((color, i) => foil(c, oval(42.4 - i * 1.9 - (i > 3 ? 1 : 0), -8 + i * 3, 3.1, 2.5, -0.7), color, { seam: 0.4, wrinkle: 0.7 }));
      at(c, 13, 16, () => foil(c, star(4.6), '#ffd83a', { seam: 0.4, puff: 0.6 }));
    },
    live(g, s) {
      g.save();
      g.translate(0, 10);
      const blink = s.time % 3.4 < 0.15;
      if (blink) ink(g, P('M47 -1.4Q48.6 -0.2 50.2 -1.4'), 0.6, '#3a2a5a');
      else { g.fillStyle = '#2a1c48'; g.fill(oval(48.6, -1.8, 1.3, 1.8)); g.fillStyle = '#ffffff'; g.fill(oval(49, -2.5, 0.5)); ink(g, P('M47.4 -3.6L46.2 -4.8M48.6 -3.9L48.2 -5.4'), 0.35, '#3a2a5a'); }
      ink(g, P('M51.4 5.4Q53.4 7 55 5.4'), 0.5, '#a05a8a');
      for (let i = 0; i < 4; i++) { const q = (s.time * 0.7 + i / 4) % 1; at(g, 51 + Math.sin(i * 9) * 5, -15 + Math.cos(i * 5) * 5, () => { const r = Math.sin(q * Math.PI) * 1.7; g.rotate(q * 2); g.fillStyle = '#ffffff'; ink(g, star(r, 0.3, 4), 0.5, 'rgba(160, 90, 200, 0.7)'); g.fill(star(r, 0.3, 4)); }); }
      g.restore();
    },
  });

  // ---------- the lobster ----------
  const claw = (k) => cut('claw', 22, 24, k, (c) => { foil(c, 'M8 23C1 20 -1 11 3 5C5 1.4 8.6 0 10 1C8.4 5 9 8.6 10.6 10.6C12 7.4 13 3.6 16.4 3C20 6 19 14 15 19.4C13.4 22 11 23.6 8 23Z', RED, { print(g) { g.fillStyle = '#ff7a5a'; g.fill(oval(5, 14, 3, 7)); } }); });
  add('body.lobster', {
    style: 'foil', size: [62, 24], axles: [17, 43], rise: 9, seat: [30, 3], open: true, top: [30, -1.4], nose: [60, 14], pipe: [-2, 16],
    behind(g, s, size, k) {
      // Feelers, and the claw on the far side.
      const w = Sprites.pace(s, 4, 11);
      for (const i of [0, 1]) cord(g, `M52 9Q${60 + i * 2} ${-8 + Math.sin(w + i) * 2} ${46 + i * 7 - s.speed * 10} ${-15 + i * 3 + Math.sin(w + i * 2) * 2}`, 0.8, '#ff5a4a');
      this.arm(g, s, k, 49, 11, -0.1, 0.84, 1.6);
    },
    arm(g, s, k, x, y, a, z, o) {
      const w = Math.sin(Sprites.pace(s, 3.4, 12) + o);
      at(g, x, y, () => { g.rotate(a + w * 0.12 + 0.3); g.scale(z, z); lay(g, cut('arm', 14, 7, k, (c) => foil(c, { line: 'M2 3.4H12', w: 4.4 }, '#c81824', { seam: 0.5 }))); at(g, 12, 2, () => { g.rotate(0.5 + w * 0.2); g.translate(-8, -22); lay(g, claw(k)); }); });
    },
    draw(c) {
      foil(c, 'M4 10C-4 5 -10 7 -8.4 11C-7.8 12.4 -7.4 13.6 -8.6 15.4C-10.4 20 -4 21.4 4 17Z', '#c81824');
      for (let i = 0; i < 5; i++) foil(c, oval(6 + i * 6, 14.4 - i * 0.4, 4.8, 6 + i * 0.75), i % 2 ? '#d81c28' : RED);
      foil(c, 'M30 6C40 3.4 52 5.4 57 11C59 14 58 17.6 55 19.6C48 23.6 36 24 30 22.4C27 18 27 10 30 6Z', RED, { print(g) { g.fillStyle = '#ff8a5a'; g.fill(oval(44, 24, 16, 4)); g.fillStyle = '#ff7a5a'; for (const [x, y] of [[36, 9], [41, 7.6], [46, 8.6]]) g.fill(oval(x, y, 0.8)); } });
      for (const x of [22, 28, 34]) foil(c, { line: `M${x} 20L${x - 2} 23.6`, w: 1.8 }, '#c81824', { seam: 0.35 });
    },
    live(g, s, k) {
      for (const d of [0, 1]) { cord(g, `M${50 + d * 3.4} 8L${51 + d * 4.4} 3`, 1.4, '#e8232f'); eyes(g, 51 + d * 4.4, 2, 0, 1.9, s.look, s.time % 3.6 < 0.13 ? 'blink' : s.mood === 'scared' ? 'scared' : 'ok'); }
      ink(g, P('M52 15Q55 17.4 57 14.6'), 0.7, '#7a0a18');
      this.arm(g, s, k, 47, 14, 0.1, 1, 0);
    },
  });

  // ---------- the fizzy bottle ----------
  add('body.popbottle', {
    style: 'foil', size: [64, 22], axles: [13, 41], rise: 9, seat: [18, -3], open: true, top: [18, -7.4], nose: [66, 12], pipe: [0, 12],
    draw(c) {
      foil(c, 'M3 3C8 -0.6 24 -0.6 34 0.6C42 1.6 44 6 50 7H56V16H50C44 17 42 21.4 34 22C24 23 8 23 3 20C-0.4 17 -0.4 6 3 3Z', '#1f8a4a', { print(g) { g.fillStyle = '#ffd24a'; g.fillRect(50, 0, 12, 24); for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(200, 255, 210, 0.7)'; g.fill(oval(36 + (i * 7) % 12, 5 + (i * 5) % 14, 0.6 + (i % 3) * 0.3)); } } });
      foil(c, 'M6 4.4H32V18.6H6Z', '#fff4dc', { seam: 0.3, puff: 0.5, wrinkle: 1.5, print(g) { g.fillStyle = '#e8232f'; g.fillRect(4, 3, 30, 3.6); g.fillRect(4, 16.6, 30, 3); words(g, 'FIZZ', 19, 11.8, 8.6, '#1f5aa8', 22); } });
      foil(c, { line: 'M56 11.5H59', w: 9.6 }, GOLD, { seam: 0.5 });
      foil(c, 'M60 7.6H65C68 7.6 68 15.4 65 15.4H60Z', '#d8a870', { seam: 0.45 });
    },
    live(g, s) {
      // The cork isn't going to last.
      const t = s.time * (1 + s.speed * 2);
      for (let i = 0; i < 6; i++) { const q = (t * 0.9 + i / 6) % 1; const a = -0.9 + (i % 3) * 0.7; g.save(); g.globalAlpha *= 1 - q; const [x, y] = [60 + Math.cos(a) * q * 11, 11.5 + (i % 2 ? 4 : -4) + Math.sin(a) * q * 8 - q * 3]; ink(g, oval(x, y, 0.7 + q), 0.4, 'rgba(40, 90, 120, 0.7)'); g.fillStyle = 'rgba(255, 255, 255, 0.85)'; g.fill(oval(x, y, 0.7 + q)); g.restore(); }
    },
  });

  // ---------- the parade frog ----------
  const FROG = 'M3 13C1 6 10 1.4 20 2C28 2.4 32 0.6 36 -3C38 -8.4 45.4 -9 47.6 -4C50 -8 56.6 -7 57 -1.6C62 2 63 9.6 58 13.4C52 18 44 18 38 17C28 20.4 8 21 3 13Z';
  const HANDLERS = [[7, '#ff4a5a'], [20, '#3fa8ff'], [33, '#ffd83a'], [46, '#a86aff']];
  add('body.paradefrog', {
    style: 'foil', size: [62, 32], axles: [12, 50], rise: 9, seat: [22, -8.4], open: true, top: [22, -12.8], nose: [61, 25], pipe: [0, 28],
    rideHeight: (s) => Math.sin(Sprites.pace(s, 1.7, 5)) * 1.2,
    draw(c) {
      // The float the ropes are tied to.
      foil(c, 'M1 24H61L59 31.6H3Z', '#7a3ad8', { print(g) { g.fillStyle = '#ffd83a'; for (let i = 0; i < 11; i++) g.fill(P(`M${1 + i * 5.8} 23h5.8l-2.9 5Z`)); } });
    },
    live(g, s, k) {
      const up = this.rideHeight(s);
      const lean = Math.sin(Sprites.pace(s, 1.7, 5) + 1) * 0.02 - s.speed * 0.05;
      const w = Sprites.pace(s, 4, 13);
      // Handlers, who are doing their best.
      for (const [i, [x, color]] of HANDLERS.entries()) {
        const hop = Math.abs(Math.sin(w + i * 1.3)) * (0.5 + s.speed * 2);
        const pull = -up * 0.5;
        cord(g, `M${x + 2.4} ${19.6 - hop + pull}L${x + 7 + i} ${5 + up}`, 0.5, '#fff6d0');
        at(g, x, 24 - hop, () => { ink(g, P('M-1.2 0V-2.4M1.2 0V-2.4'), 1.3, '#2a2048'); const d = P('M-2.2 -2.2V-5.4Q0 -7.4 2.2 -5.4V-2.2Z'); ink(g, d, 0.9, '#2a2048'); g.fillStyle = color; g.fill(d); ink(g, P(`M1 -4.6L2.6 ${-5 + pull}`), 1.1, color); ink(g, oval(0, -7.6, 1.8), 0.8, '#2a2048'); g.fillStyle = '#ffd8b0'; g.fill(oval(0, -7.6, 1.8)); g.fillStyle = color; g.fill(P('M-2 -8H2.2Q1.8 -10.4 0 -10.2T-2 -8Z')); g.fillStyle = '#2a2048'; g.fill(oval(0.9, -7.4, 0.28)); });
      }
      at(g, 31, 2.4 + up, () => {
        g.rotate(lean);
        g.translate(-31, -8);
        const leg = Math.sin(w * 0.5) * 0.08;
        at(g, 10, 14, () => { g.rotate(leg); g.translate(-14, -5); lay(g, cut('frogleg', 22, 14, k, (c) => { foil(c, { line: 'M17 4C10 10 6 10 2 7', w: 4.6 }, '#2fa84a'); foil(c, 'M4 9.4C0 12 -6 11 -8 7.6C-5 7.6 -4.6 6 -7 4C-3 2.6 2 4 4 6.4Z', '#2fa84a', { seam: 0.5 }); })); });
        lay(g, cut('frogbody', 64, 22, k, (c) => foil(c, FROG, '#3fc85a', { print(q) { q.fillStyle = '#d8f8a0'; q.fill(oval(34, 20, 26, 6)); q.fillStyle = '#2a9a44'; for (const [x, y, r] of [[12, 6, 2.6], [20, 5, 1.8], [27, 8, 2.4], [16, 10, 1.4]]) q.fill(oval(x, y, r)); } })));
        eyes(g, 42.2, -3.4, 0, 3.4, s.look, s.time % 5 < 0.16 ? 'blink' : 'ok'); eyes(g, 52.4, -2.6, 0, 3.2, s.look, s.time % 5 < 0.16 ? 'blink' : 'ok');
        ink(g, P('M39.6 8.4Q49 14.6 59 7.4'), 1.1, '#14602a');
        for (const x of [38.4, 59]) { g.fillStyle = 'rgba(255, 120, 150, 0.75)'; g.fill(oval(x, 6.4, 1.8, 1.2)); }
        at(g, 44, 14, () => { g.rotate(-leg * 1.4 + 0.1); g.translate(-3, -3); lay(g, cut('frogarm', 24, 12, k, (c) => { foil(c, { line: 'M3 3C8 8 13 8 17 5', w: 4.2 }, '#2fa84a'); foil(c, 'M16 2.6C20 0.4 24 1 25 3.4C23 3.6 23 5 25 6.6C22 9 18 8.4 16 6.6Z', '#2fa84a', { seam: 0.5 }); })); });
      });
    },
  });

  // ---------- the slow leak ----------
  const COUPE = 'M1 13.6C2 9.6 8 8.4 14 7.4C19 2.4 25 -3 34 -3C42 -3 47 2.6 51 7C58 8 64 10.4 65 15C65.4 18.6 63 21.6 59 21.8H6C2 21.6 0.2 17.6 1 13.6Z';
  add('body.slowleak', {
    style: 'foil', size: [66, 22], axles: [14, 52], rise: 8, seat: [32, 2], window: P('M20.4 6.6C24.4 1.6 28.4 -1 34 -1C40.4 -1 44.4 3 47 6.8Z'), top: [33, -4], nose: [65, 15], pipe: [-1, 16],
    draw(c) {
      foil(c, COUPE, '#d6d2ee', {
        wrinkle: 1, puff: 1.15, chrome: 1,
        print(g) {
          const f = g.createLinearGradient(0, -4, 66, 20);
          [['#e8b8f0', 0], ['#a8c0ff', 0.28], ['#98f0e8', 0.5], ['#ffe08a', 0.74], ['#ff9ac8', 1]].forEach(([v, q]) => f.addColorStop(q, v));
          g.fillStyle = f; g.fillRect(-4, -8, 78, 40);
          ink(g, P('M0 13.4C20 10 46 10.6 66 15.6'), 1.4, '#ff4fa0');
        },
      });
      const glass = 'M20.4 6.6C24.4 1.6 28.4 -1 34 -1C40.4 -1 44.4 3 47 6.8Z';
      foil(c, glass, '#3a4a8a', { seam: 0.35, puff: 0.5, wrinkle: 0.4 });
      ink(c, P('M33.6 -1V6.6'), 0.9, '#8a84b0');
      foil(c, 'M57 12.4C61 12 63.6 13.6 63.8 15.6L58.4 15.4Z', '#fff2a8', { seam: 0.3, puff: 0.4 });
      foil(c, 'M1.6 13C4 12 6 12.6 6.6 14L5 15.8H1.4Z', '#ff3a4a', { seam: 0.3, puff: 0.4 });
      // It's been patched before.
      at(c, 24.6, 15.4, () => { c.rotate(-0.4); for (const [d, color] of [['M-5 -1.6H5V1.6H-5Z', '#f0c49a']]) { ink(c, P(d), 0.8, '#a06a4a'); c.fillStyle = color; c.fill(P(d)); } c.fillStyle = '#ffe4c8'; c.fillRect(-1.6, -1.5, 3.2, 3); c.fillStyle = '#b07a5a'; for (const x of [-3.8, -2.8, 2.8, 3.8]) for (const y of [-0.7, 0.7]) c.fill(oval(x, y, 0.22)); });
      foil(c, { line: 'M0 15.6H-3', w: 2.6 }, '#b8b4d8', { seam: 0.4 });
    },
    live(g, s) {
      // Pffffff.
      const t = s.time * (1.4 + s.speed);
      for (let i = 0; i < 5; i++) { const q = (t + i / 5) % 1; g.save(); g.globalAlpha *= (1 - q) * 0.9; const y = 15.6 + Math.sin(i * 2.4 + t * 7) * q * 3.4; const d = P(`M${-5 - q * 9} ${y}q-1.6 ${Math.sin(i) * 1.2} -${3 + q * 2} 0`); ink(g, d, 1.2, 'rgba(70, 60, 120, 0.6)'); ink(g, d, 0.7, '#ffffff'); g.restore(); }
      const f = Math.sin(t * 22) * 0.6;
      ink(g, P(`M-4.4 14.6Q-6 ${14 + f} -7 ${15 + f}`), 0.9, '#9a94c4'); ink(g, P(`M-4.4 16.6Q-6 ${17.2 - f} -7 ${16.2 - f}`), 0.9, '#9a94c4');
      const q = (s.time * (0.3 + s.speed * 0.5)) % 1.6;
      if (q < 1) inside(g, P(COUPE), () => { const x = -14 + q * 96; g.globalAlpha *= 0.4; g.fillStyle = '#ffffff'; g.fill(P(`M${x} -6h5l-8 32h-5Z`)); });
    },
  });
  Object.assign(Styles.foil, { claw, FROG, COUPE });
})();
