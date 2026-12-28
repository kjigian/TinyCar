// Ice sculptures: carved with a chisel, clear in the middle, bright where they bend the sky, and always a little wet.
// The style itself and its eight bodies. Scenery is in frozenscenes.js, moves in frozenmoves.js.
(() => {
  const { STYLES, add, baked, lay } = Styles;
  const { P, oval, ink, inside, hash, noise, TAU, at } = Styles.tools;
  const { sheet, down, tinted, hex, mix, clamp01 } = Workshop;
  const path = (d) => (typeof d === 'string' ? P(d) : d);
  const EDGE = '#1e5482';

  // What the chisel left: flat faces, every one tilted its own way.
  const face = (u, v, cell) => {
    const [cx, cy] = [Math.floor(u / cell), Math.floor(v / cell)];
    let [best, h] = [1e9, 0];
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
      const [sx, sy] = [(cx + i + hash(cx + i, cy + j)) * cell, (cy + j + hash(cy + j, cx + i + 40)) * cell];
      const d = (u - sx) ** 2 + (v - sy) ** 2;
      if (d < best) { best = d; const a = hash(cx + i + 7, cy + j + 3) * TAU; h = ((u - sx) * Math.cos(a) + (v - sy) * Math.sin(a)); }
    }
    return h;
  };
  // shape: a path, { line, w }, or a function that paints it. print(g): whatever got frozen inside.
  // melt: 0 is fresh off the chisel, 1 is mostly a puddle. tint: a colour the water had in it.
  function ice(c, shape, { print = null, melt = 0, tint = null, chisel = 1, cell = 4.4, rim = 0.4, clear = 0.86 } = {}) {
    const k = c.getTransform().a;
    const fill = (q) => {
      q.fillStyle = q.strokeStyle = '#ffffff';
      if (typeof shape === 'function') shape(q);
      else if (shape.line) { q.lineWidth = shape.w; q.lineCap = q.lineJoin = 'round'; q.stroke(path(shape.line)); } else q.fill(path(shape));
    };
    let mask = sheet(c, fill, true);
    let all = mask.getContext('2d').getImageData(0, 0, mask.width, mask.height);
    const words = new Uint32Array(all.data.buffer);
    let [x0, y0, x1, y1] = [mask.width, mask.height, 0, 0];
    for (let y = 0, i = 0; y < mask.height; y++) for (let x = 0; x < mask.width; x++, i++) if (words[i]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < x0) return;
    const pad = Math.ceil(4 * k);
    x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(mask.width - 1, x1 + pad); y1 = Math.min(mask.height - 1, y1 + pad);
    const [W, H] = [x1 - x0 + 1, y1 - y0 + 1];
    let m = new Float32Array(W * H);
    const read = () => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) m[y * W + x] = all.data[((y + y0) * mask.width + x + x0) * 4 + 3] / 255; };
    read();
    if (melt > 0) { // thin bits go first
      const r = 0.25 + melt * 1.7;
      const soft = Styles.blurred(m, W, H, r * k);
      for (let i = 0; i < m.length; i++) m[i] = clamp01((soft[i] - 0.5 - melt * 0.05) * r * k * 1.6 + 0.5);
    }
    const soft = [0.6, 1.5, 3.4].map((r) => Styles.blurred(m, W, H, r * k));
    const rise = (v) => Math.sqrt(Math.max(0, v - 0.42));
    const h = new Float32Array(W * H);
    const T = c.getTransform();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (m[i]) h[i] = rise(soft[0][i]) * 0.5 + rise(soft[1][i]) * 0.95 + rise(soft[2][i]) * 1.6 + face((x + x0 - T.e) / k + 60, (y + y0 - T.f) / k + 60, cell) * 0.1 * chisel * (1 - melt); }
    const art = print ? sheet(c, print, true).getContext('2d').getImageData(x0, y0, W, H).data : null;
    const dye = tint ? hex(tint) : null;
    const out = Sprites.canvas(W, H);
    const g = out.getContext('2d');
    const img = g.createImageData(W, H);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      if (!m[i]) continue;
      const gx = (h[i - 1] - h[i + 1]) * k * 0.62; const gy = (h[i - W] - h[i + W]) * k * 0.62;
      const nz = 1 / Math.sqrt(1 + gx * gx + gy * gy);
      const [nx, ny] = [gx * nz, gy * nz];
      const sky = clamp01(0.5 - ny * 0.75 - nx * 0.25);
      const spec = clamp01(-nx * 0.45 - ny * 0.72 + nz * 0.55) ** 22 * 1.5;
      const bend = (1 - nz) ** 1.5;
      const deep = clamp01(soft[2][i] * 1.15 - 0.25) * (1 - sky * 0.6);
      const lit = 0.74 + sky * 0.53;
      let c0 = [mix(214, 92, deep) * lit, mix(243, 176, deep) * lit, mix(255, 228, deep) * lit];
      if (dye) c0 = c0.map((v, n) => mix(v, v * (dye[n] / 210), 0.72));
      if (art && art[i * 4 + 3]) { const a = (art[i * 4 + 3] / 255) * 0.74; c0 = c0.map((v, n) => mix(v, (art[i * 4 + n] * 0.86 + 32) * (0.72 + sky * 0.45), a)); }
      const e = bend * (ny > 0 ? 0.75 : 0.2);
      for (let n = 0; n < 3; n++) img.data[i * 4 + n] = mix(c0[n], [40, 110, 176][n], e) + spec * 255;
      img.data[i * 4 + 3] = m[i] * clamp01(clear + bend * 0.4 + spec) * 255;
    }
    g.putImageData(img, 0, 0);
    if (rim) { // a hard edge, so it shows on anything
      const flat = Sprites.canvas(W, H);
      const q = flat.getContext('2d');
      const d = q.createImageData(W, H);
      const [R, G, B] = hex(EDGE);
      for (let i = 0; i < m.length; i++) d.data.set([R, G, B, m[i] * 255], i * 4);
      q.putImageData(d, 0, 0);
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
      for (let i = 0; i < 12; i++) c.drawImage(flat, x0 + Math.cos((i / 12) * TAU) * rim * k, y0 + Math.sin((i / 12) * TAU) * rim * k);
      c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 0.35; c.drawImage(flat, x0, y0); c.restore();
    }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(out, x0, y0); c.restore();
  }
  // Scratched in with something sharp.
  const etch = (g, d, w = 0.35, a = 1) => { const p = path(d); g.save(); g.globalAlpha *= a; g.translate(0.13, 0.16); ink(g, p, w, 'rgba(36, 104, 160, 0.75)'); g.translate(-0.13, -0.16); ink(g, p, w * 0.72, 'rgba(255, 255, 255, 0.95)'); g.restore(); };
  const bubbles = (g, n, [x, y, w, h], seed = 0) => { for (let i = 0; i < n; i++) { g.fillStyle = 'rgba(255, 255, 255, 0.75)'; g.fill(oval(x + hash(i, seed) * w, y + hash(seed + 5, i) * h, 0.14 + hash(i, seed + 9) * 0.26)); } };
  const DROP = P('M0 -1C0.2 -0.5 0.55 -0.1 0.55 0.3C0.55 0.95 -0.55 0.95 -0.55 0.3C-0.55 -0.1 -0.2 -0.5 0 -1Z');
  const drop = (g, x, y, z = 1) => at(g, x, y, () => { g.scale(z, z * 1.1); g.fillStyle = 'rgba(38, 110, 165, 0.85)'; g.fill(DROP); g.scale(0.68, 0.7); g.fillStyle = '#e6fbff'; g.fill(DROP); });
  // Runs down from top, hangs on, and lets go. spots: [x, top, bottom]. road: where it lands.
  const drips = (g, s, spots, road, much = 1) => spots.forEach(([x, top, bot], i) => { const per = 1.5 + hash(i, 1) * 1.6; const u = (s.time / per + hash(i, 2)) % 1; if (hash(i, 3) > much) return; drop(g, x, u < 0.62 ? mix(top, bot, u / 0.62) : mix(bot, road, ((u - 0.62) / 0.38) ** 2), 0.9); });
  const star = (g, x, y, r) => { g.fillStyle = '#ffffff'; g.fill(P(`M${x} ${y - r}L${x + r * 0.18} ${y - r * 0.18}L${x + r} ${y}L${x + r * 0.18} ${y + r * 0.18}L${x} ${y + r}L${x - r * 0.18} ${y + r * 0.18}L${x - r} ${y}L${x - r * 0.18} ${y - r * 0.18}Z`)); };
  const glints = (g, s, spots) => spots.forEach(([x, y], i) => star(g, x, y, Math.sin(((s.time * 0.55 + i * 0.29) % 1) * Math.PI) * 1.3));
  const cut = (id, w, h, k, draw) => baked(`frozen.${id}`, w, h, k, draw);
  const flake = (r, arms = 6) => { const p = new Path2D(); for (let i = 0; i < arms; i++) { const a = (i / arms) * TAU; const [c, s] = [Math.cos(a), Math.sin(a)]; p.moveTo(0, 0); p.lineTo(c * r, s * r); for (const q of [0.5, 0.76]) for (const d of [-0.6, 0.6]) { p.moveTo(c * r * q, s * r * q); p.lineTo(c * r * q + Math.cos(a + d) * r * 0.27, s * r * q + Math.sin(a + d) * r * 0.27); } } return p; };

  STYLES.frozen = {
    fps: 30, takes: 1, sculpted: true, line: '#16405e', lined: false,
    pose(g, s, { size: [w, h] }) { const t = Sprites.pace(s, 3, 10); g.translate(w / 2, h); g.rotate(Math.sin(t) * (0.003 + s.speed * 0.01)); g.translate(-w / 2, -h); },
    frog(c, x, y, look, mood) {
      ice(c, `M${x - 4.4} ${y + 1}C${x - 4.7} ${y - 1.4} ${x - 4.2} ${y - 2.4} ${x - 3.6} ${y - 2.8}C${x - 3.6} ${y - 5} ${x - 0.6} ${y - 5} ${x - 0.4} ${y - 3.2}H${x + 0.4}C${x + 0.6} ${y - 5} ${x + 3.6} ${y - 5} ${x + 3.6} ${y - 2.8}C${x + 4.2} ${y - 2.4} ${x + 4.7} ${y - 1.4} ${x + 4.4} ${y + 1}C${x + 4} ${y + 4.2} ${x - 4} ${y + 4.2} ${x - 4.4} ${y + 1}Z`, { tint: '#5fe08a', chisel: 0.5, cell: 2.6, rim: 0.3, clear: 0.95 });
      for (const d of [-1, 1]) { const ex = x + d * 1.95; if (mood === 'blink') { etch(c, `M${ex - 1} ${y - 2.6}Q${ex} ${y - 2} ${ex + 1} ${y - 2.6}`, 0.5); continue; } c.fillStyle = '#ffffff'; c.fill(oval(ex, y - 2.8, 1.15)); ink(c, oval(ex, y - 2.8, 1.15), 0.24, '#16405e'); c.fillStyle = '#16405e'; c.fill(oval(ex + look * 0.4, y - 2.7, mood === 'scared' ? 0.35 : 0.62)); }
      ink(c, P(mood === 'scared' ? `M${x - 1.6} ${y + 1.4}q0.8 -1 1.6 0t1.6 0` : `M${x - 2.4} ${y + 0.6}Q${x} ${y + 2.2} ${x + 2.4} ${y + 0.6}`), 0.45, '#16405e');
    },
    coat(g, p, box, c) { const v = hex(c); ice(g, p, { tint: `#${v.map((q) => Math.round(mix(q, 235, 0.22)).toString(16).padStart(2, '0')).join('')}`, chisel: 0.5, cell: 2.6, rim: 0.26, clear: 0.95 }); },
    turn(g, angle, s, k) {
      g.save(); g.translate(-7, -7); lay(g, cut('hub', 14, 14, k, (c) => ice(c, oval(7, 7, 4.4), { chisel: 0.35, rim: 0.4, clear: 0.94 }))); g.restore();
      g.save(); g.rotate(angle); etch(g, flake(3.5), 0.42); etch(g, oval(0, 0, 3.9), 0.3); g.restore();
    },
    // Cold breath.
    puff(c, n) { const r = 1.6 + n * 0.5; const f = c.createRadialGradient(0, 0, 0, 0, 0, r * 1.5); f.addColorStop(0, 'rgba(255, 255, 255, 0.95)'); f.addColorStop(0.55, 'rgba(214, 240, 252, 0.6)'); f.addColorStop(1, 'rgba(190, 226, 246, 0)'); c.fillStyle = f; c.fill(oval(0, 0, r * 1.5)); etch(c, flake(1.1 + n * 0.25), 0.3); },
    // Any other part, frozen solid with its colours still in it.
    remake(g, s, { put, plain }) { const small = Math.min(1, Math.min(s.w, s.h) / 12); ice(g, (q) => put(q, s, plain(s.mask, '#ffffff')), { print: (q) => put(q, s, s.flat), chisel: 0.3 + small * 0.4, cell: 3.2, rim: 0.36, clear: 0.94 }); },
  };
  void tinted; void down; void noise; void inside;
  Styles.frozen = { ice, etch, bubbles, drop, drips, star, glints, flake, cut, EDGE };

  // ---------- ice cubes, on a tray ----------
  add('body.icecubes', {
    style: 'frozen', size: [52, 20], headroom: 3, axles: [11, 40], rise: 9, seat: [25, 1.6], window: P('M18 -5H33V9H18Z'), top: [25, -5], nose: [51, 15], pipe: [0, 15],
    draw(c) {
      ice(c, 'M1 13H51L48 20H4Z', { chisel: 0.5 });
      ice(c, 'M4 1L15 -0.4L16.4 11.4L5 12.6Z', { cell: 6 }); ice(c, 'M36 0L47 1.6L46 13L35 12Z', { cell: 6 }); ice(c, 'M18 -5.4Q17.4 -6 19 -6H32Q33.6 -6 33.4 -4.6V10Q33.6 11.8 32 11.8H19.4Q17.8 11.8 18 10Z', { cell: 7, chisel: 0.6, clear: 0.6 });
      ice(c, 'M9 -9.4L18.6 -7.4L16.4 0.6L7 -1.4Z', { cell: 5 }); etch(c, 'M4 15.6H48M7 3.6L9 9M38 3L38.6 8M12 -7L15 -6.2'); bubbles(c, 12, [5, 1, 40, 11], 3);
    },
    live(g, s) { inside(g, P('M18 -5H33V11H18Z'), () => { g.fillStyle = 'rgba(200, 238, 255, 0.28)'; g.fillRect(18, -6, 16, 18); g.fillStyle = 'rgba(255, 255, 255, 0.55)'; g.fill(P('M20 -5L24 -5L20 4Z')); }); drips(g, s, [[6, 5, 19], [44, 6, 19], [31, 6, 19], [20, 4, 19]], 23.6, 0.8); glints(g, s, [[8, 1.6], [31, -4], [45, 3]]); },
  });

  // ---------- lolly ----------
  add('body.icelolly', {
    style: 'frozen', size: [60, 19], axles: [13, 41], rise: 9, seat: [27, -2.6], open: true, top: [27, -7.2], nose: [50, 12], pipe: [0, 10],
    behind(g) { const p = P('M46 6.6H61Q64.4 6.6 64.4 9.6T61 12.6H46Z'); ink(g, p, 0.9, '#7a5a34'); g.fillStyle = '#e0bd84'; g.fill(p); ink(g, P('M50 8.4H61M52 10.6H60'), 0.24, '#b08a54'); g.font = '700 2.6px system-ui, sans-serif'; g.fillStyle = '#8a6234'; g.textAlign = 'center'; g.fillText('BRRR', 56.4, 10.4); },
    draw(c) {
      ice(c, 'M9 0H46Q49 0 49 3V16Q49 19 46 19H9C-2 19 -2 0 9 0Z', { cell: 6, chisel: 0.7, print(g) { [['#ff4f6a', -4, 17], ['#ffb03a', 15, 17], ['#7ad84a', 32, 20]].forEach(([c0, x, w]) => { g.fillStyle = c0; g.fill(P(`M${x} -2H${x + w}q2 6 0 11t0 12H${x}q2 -6 0 -11t0 -12Z`)); }); } });
      for (const y of [6, 12.4]) etch(c, `M9 ${y}H43`, 0.7, 0.8); bubbles(c, 16, [4, 2, 42, 15], 8);
      // Somebody's had a go.
      c.save(); c.globalCompositeOperation = 'destination-out'; for (const [x, y] of [[1.4, -0.4], [4.4, 2], [8, 0.2]]) c.fill(oval(x, y, 2.6)); c.restore();
    },
    live(g, s) { drips(g, s, [[9, 14, 19], [20, 14, 19], [31, 14, 19], [44, 13, 19]], 22.6, 1); glints(g, s, [[14, 3], [38, 2.6]]); },
  });

  // ---------- polar bear ----------
  add('body.icebear', {
    style: 'frozen', size: [58, 25], axles: [14, 41], rise: 9, seat: [23, 4], open: true, top: [23, -0.6], nose: [57, 9], pipe: [0, 14],
    draw(c) {
      ice(c, 'M9 14L8 25H16L18 18ZM34 16L34 25H42L43 15Z', { tint: '#b8d8f0' });
      ice(c, 'M2 14C3 7 12 6 22 7.4C30 8 34 5 38 3.4C40 0 43 -0.6 44 1.4C48 0.6 51 3 52 5.4L57.4 8.4C58.6 10 57 12.4 54.4 12.2C51 13.4 48 13.6 46 14.6C46 19 44 21.4 40 22H10C4 22 1 18.6 2 14Z', { cell: 5 });
      ice(c, 'M20 16L19.4 25H27L28 18ZM42 14L43 25H50L49 14Z', {});
      etch(c, 'M8 12Q16 9.4 24 11M12 16Q20 14 28 15.6M34 10Q37 8 40 8'); etch(c, 'M21 24V22.6M23.4 24V22.6M45 24V22.6M47.4 24V22.6', 0.4); c.fillStyle = '#16405e'; c.fill(oval(57, 8.8, 1, 0.8));
    },
    live(g, s) { const b = s.time % 4 < 0.14 || s.mood === 'blink'; if (b) etch(g, 'M47.8 6.2H50', 0.5); else { g.fillStyle = '#16405e'; g.fill(oval(49 + s.look * 0.2, 6, 0.75)); g.fillStyle = '#ffffff'; g.fill(oval(49.2 + s.look * 0.2, 5.7, 0.24)); } ink(g, P('M52 11.4Q54 12 55.6 11'), 0.4, '#16405e'); const q = (s.time * 0.5) % 1.8; if (q < 1) { g.fillStyle = `rgba(240, 250, 255, ${0.8 * (1 - q)})`; for (const i of [0, 1]) g.fill(oval(59 + q * 7 + i * 2, 11 - q * 2 - i, 1 + q * 1.8)); } drips(g, s, [[5, 18, 22], [32, 19, 22], [38, 19, 22]], 28.6, 0.8); glints(g, s, [[12, 8.6], [30, 9], [44, 2.4]]); },
  });

  // ---------- bobsled ----------
  add('body.bobsled', {
    style: 'frozen', size: [62, 18], axles: [13, 45], rise: 9, seat: [36, 0.8], open: true, top: [36, -3.8], nose: [61, 11], pipe: [0, 11],
    behind(g, s) { for (const [i, x] of [9, 18, 27].entries()) { const lean = Math.sin(Sprites.pace(s, 3, 9) - i * 0.3) * 0.12 + s.speed * 0.25; at(g, x, 5, () => { g.rotate(lean); const c0 = ['#ff5a6a', '#ffc23a', '#4aa8ff'][i]; const p = P('M-3 2V-2Q-3 -5 0 -5T3 -2V2Z'); ink(g, p, 0.7, '#16405e'); g.fillStyle = c0; g.fill(p); g.fillStyle = '#ffffff'; g.fillRect(-0.5, -5, 1, 4); g.fillStyle = '#16405e'; g.fillRect(0, -2.6, 3, 1.7); }); } },
    draw(c) {
      ice(c, 'M1 4H6V7H42C50 5 58 7 61.6 11C61 14.6 56 16.6 50 16.6H5C1 16.6 0 10 1 4Z', { cell: 5, print(g) { g.fillStyle = '#ff5a6a'; g.fill(P('M0 10H62V12.4H0Z')); g.fillStyle = '#ffffff'; g.fill(oval(24, 11, 3.6)); g.fillStyle = '#16405e'; g.font = '900 5px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('8', 24, 12.8); } });
      ice(c, { line: 'M4 18H50Q58 18 60 14', w: 1.5 }, { chisel: 0.2 }); etch(c, 'M8 8.6H40M44 8.6Q52 7.4 57 10');
    },
    live(g, s) { if (s.speed > 0.15) for (let i = 0; i < 6; i++) { const q = (s.time * 3 + i / 6) % 1; g.fillStyle = `rgba(255, 255, 255, ${1 - q})`; g.fill(oval(4 - q * 14, 18 - Math.sin(q * 3) * (2 + i % 3 * 1.6), 0.7 + (1 - q) * 0.6)); } glints(g, s, [[12, 8], [52, 9]]); drips(g, s, [[22, 13, 17], [40, 13, 17]], 21, 0.9); },
  });

  // ---------- narwhal ----------
  add('body.narwhal', {
    style: 'frozen', size: [64, 23], axles: [16, 41], rise: 9, seat: [25, 1.4], open: true, top: [25, -3.2], nose: [57, 11], pipe: [-3, 12],
    behind(g, s, size, k) { const w = Math.sin(Sprites.pace(s, 3, 11)) * 0.13; at(g, 7, 12, () => { g.rotate(w); g.translate(-12, -14); lay(g, cut('narfluke', 16, 20, k, (c) => ice(c, 'M15 17C9 17 6 14 5.4 10C1 10 -3 7 -3 2C0 3.6 4 3.4 6 6C7 2 11 0 14.6 0.6C12 3 11 6 10 8.6C11 11 13 13 16 13Z', { cell: 3.6 }))); }); },
    draw(c) {
      ice(c, 'M54 8L74 -4.6L55.6 11Z', { chisel: 0.2, cell: 3, rim: 0.35, clear: 0.95 }); for (let i = 0; i < 6; i++) etch(c, `M${56.4 + i * 2.7} ${7.6 - i * 1.7}l1.4 1.5`, 0.42);
      ice(c, 'M3 12C8 5 20 5.4 32 5.6C44 5 56 5.6 58 12C58.6 18 52 21.6 44 22.4C30 24 14 23.4 7 18C4 16 1.6 14 3 12Z', { cell: 5.4, print(g) { g.fillStyle = 'rgba(70, 120, 190, 0.75)'; for (let i = 0; i < 26; i++) g.fill(oval(6 + hash(i, 4) * 46, 5 + hash(i, 5) * 8, 0.4 + hash(i, 6) * 0.9)); } });
      ice(c, 'M34 18C31 19 28 22 28.4 26C33 25.6 38 23 40 19Z', {}); etch(c, 'M12 17Q28 21 46 18', 0.4);
    },
    live(g, s) { const b = s.time % 3.6 < 0.14 || s.mood === 'blink'; if (b) etch(g, 'M48 11.4Q49.4 12.4 50.8 11.4', 0.5); else { g.fillStyle = '#16405e'; g.fill(oval(49.4, 11, 1.15, 1.3)); g.fillStyle = '#ffffff'; g.fill(oval(49.8 + s.look * 0.2, 10.5, 0.4)); } ink(g, P('M51 16.4Q54.6 16.6 56.4 14'), 0.45, '#16405e'); drips(g, s, [[12, 15, 20.6], [24, 17, 23], [47, 16, 22]], 26.6, 0.8); glints(g, s, [[74, -4.6], [20, 7.4], [52, 7.6]]); },
  });

  // ---------- one ice skate ----------
  add('body.iceskate', {
    style: 'frozen', size: [58, 25], axles: [12, 44], rise: 9, seat: [15.4, -11.2], open: true, top: [15.4, -15.8], nose: [57, 15], pipe: [1, 12], headroom: 6,
    draw(c) {
      ice(c, 'M4 21.4H50Q56 21.4 58.4 17.4Q60 21 57.4 24.8H4Z', { tint: '#a8c4e0', chisel: 0.3, clear: 0.96 }); ice(c, 'M9 17.6H15V22H9ZM38 17.6H45V22H38Z', { chisel: 0.2 });
      ice(c, 'M7 -9C11 -7 19 -7 23.6 -9L25 5C31 8 41 7.6 47 11C51 13 52 16.6 51 18.6H6C8 10 8.6 0 7 -9Z', { cell: 5.6 });
      for (let i = 0; i < 5; i++) etch(c, `M${20.4 + i * 1.4} ${-5.6 + i * 2.7}l5 1.6`, 0.6); etch(c, 'M10 -4Q14 -2.4 18 -3.4M9.6 12Q20 9.6 30 12T48 14.6', 0.4); etch(c, 'M15 5.4m-2.8 0a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0 -5.6 0', 0.3, 0.001);
      at(c, 14.6, 6, () => etch(c, flake(3), 0.4));
    },
    live(g, s) { const w = Math.sin(Sprites.pace(s, 4, 13)); at(g, 26, -4.6, () => { for (const d of [-1, 1]) { const p = P(`M0 0C${3 * d} ${-3 + w * 0.4} ${5 * d} ${-1 + w * 0.6} ${1 * d} 0.6ZM0 0.4Q${1.6 * d} 3 ${2.6 * d + w * 0.6} 5`); ink(g, p, 1, '#a8283a'); ink(g, p, 0.55, '#ff6a7a'); } }); if (s.speed > 0.2) for (let i = 0; i < 5; i++) { const q = (s.time * 3 + i / 5) % 1; star(g, 6 - q * 13, 24 - q * (3 + (i % 3) * 2), (1 - q) * 1.2); } drips(g, s, [[20, 14, 18.6], [33, 14, 18.6], [49, 15, 18.6]], 28, 0.7); glints(g, s, [[9, -6], [44, 10.6], [56, 20]]); },
  });

  // ---------- cold case: somebody was already in the block ----------
  const COUPE = 'M3 20C2 16 4 13 9 12L22 10.6C27 4 32 0 39 0C46 0 50 3.6 53 9.6C59 10.4 64 12.4 65.4 16.4C66 19.4 65 21 63 21.6H5C4 21.4 3.2 21 3 20Z';
  add('body.coldcase', {
    style: 'frozen', size: [67, 22], axles: [16, 53], rise: 8, seat: [38, 6], window: P('M24 10.4C28.6 4.4 32.6 1.4 39 1.4C45 1.4 48.6 4.6 51 10Z'), top: [39, -1], nose: [66, 16], pipe: [0, 16],
    draw(c) {
      ice(c, 'M6 13L1.4 6.6L10 9.6L14 12.6Z', { chisel: 0.4 });
      ice(c, COUPE, { cell: 5.6, print(g) { at(g, 56, 15.4, () => { g.rotate(-0.16); g.fillStyle = '#ff8a3a'; g.fill(P('M-3.6 0C-2 -2.2 1.8 -2 3.4 0C1.8 2 -2 2.2 -3.6 0ZM-3 0L-5.6 -1.7L-5 0L-5.6 1.7Z')); g.fillStyle = '#7a3010'; g.fill(oval(1.8, -0.4, 0.4)); }); } });
      etch(c, 'M22 10.8C27 9.4 47 9.4 53 10.2M27.6 10.4V19M46 10V19M6 16.6H63M30 13.4H33', 0.4); etch(c, 'M14 14l3.4 2l-1.4 2.6M34 18l2.6 -2l3.2 1.4M50 13l2 2.6l-0.8 2.4', 0.24, 0.7); bubbles(c, 14, [10, 12, 50, 8], 2);
    },
    // The driver's in there with it.
    live(g, s) { inside(g, this.window, () => { g.fillStyle = 'rgba(186, 230, 250, 0.32)'; g.fillRect(20, 0, 36, 12); g.fillStyle = 'rgba(255, 255, 255, 0.5)'; g.fill(P('M30 9L36 1.6H38.4L32.6 9Z')); }); drips(g, s, [[9, 14, 21], [27, 14, 21], [38, 13, 21], [62, 15, 21]], 25, 0.9); glints(g, s, [[12, 11.6], [35, 1.6], [58, 11], [4, 8]]); },
  });

  // ---------- mammoth, thawing ----------
  add('body.mammoth', {
    style: 'frozen', size: [50, 28], axles: [11, 38], rise: 9, seat: [15.5, -6.4], open: true, top: [15.5, -10.6], nose: [49, 21], pipe: [0, 22],
    draw(c) {
      c.save(); c.scale(0.86, 0.86);
      ice(c, 'M4 -2L20 -4L38 -3L54 -1.6L57 10L56 26L48 32H8L1.6 25L1 9Z', {
        cell: 9, chisel: 0.8, clear: 0.9,
        print(g) {
          // Found it like this.
          const fur = '#8a5230'; g.fillStyle = fur; g.fill(P('M8 27C5 18 7 9 16 7C22 5.6 26 7 30 4.6C35 0 44 1 46 8C47 13 45 16 43 18L42 28H36L35 21H20L19 28H12L12 22L11 28Z'));
          g.strokeStyle = '#5e3318'; g.lineWidth = 0.5; g.beginPath(); for (let i = 0; i < 26; i++) { const [x, y] = [10 + hash(i, 1) * 32, 9 + hash(i, 2) * 12]; g.moveTo(x, y); g.lineTo(x - 0.6, y + 2.6); } g.stroke();
          g.lineCap = 'round'; g.strokeStyle = fur; g.lineWidth = 3.4; g.stroke(P('M45 9C50 12 50 19 47 24')); g.fillStyle = '#6e3f22'; g.fill(P('M31 7C27 9 27 16 31 18C35 17 36 10 34 7Z')); g.fillStyle = '#6e3f22'; g.fill(P('M36 2C38 -1 43 -1 44 2L42 4H37Z'));
          g.strokeStyle = '#fff4d8'; g.lineWidth = 1.7; g.stroke(P('M43 14C46 22 52 22 54 16'));
        },
      });
      etch(c, 'M10 2l6 5l-2 6M50 4l-4 4M6 20l5 3', 0.35, 0.8); bubbles(c, 18, [4, -1, 50, 30], 6); ice(c, 'M2 27H56L53 32.4H5Z', { chisel: 0.6 });
      c.restore();
    },
    live(g, s) {
      g.save(); g.scale(0.86, 0.86);
      // One eye keeps up with you.
      const b = s.time % 5.2 < 0.18; if (!b) { g.fillStyle = '#fff4d8'; g.fill(oval(40.4, 8, 1.3)); g.fillStyle = '#20140c'; g.fill(oval(40.4 + s.look * 0.5, 8.1, 0.7)); } else ink(g, P('M39 8H41.8'), 0.5, '#3a2010');
      const tag = P('M4 13H13V19H4Z'); at(g, 0, Math.sin(Sprites.pace(s, 4, 12)) * 0.3, () => { ink(g, P('M8.5 13L8.5 9.6'), 0.35, '#7a5a34'); ink(g, tag, 0.5, '#7a5a34'); g.fillStyle = '#fff4d8'; g.fill(tag); g.fillStyle = '#7a3a1a'; g.font = '700 2.3px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('DO NOT', 8.5, 15.6, 8); g.fillText('THAW', 8.5, 18, 8); });
      drips(g, s, [[6, 8, 32], [15, 14, 32], [28, 10, 32], [37, 16, 32], [52, 9, 32]], 35.6, 1); glints(g, s, [[8, 0], [30, -2], [54, 4]]);
      g.restore();
    },
  });
  Object.assign(Styles.frozen, { COUPE });
})();
