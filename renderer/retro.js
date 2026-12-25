// Early 3D: a small software renderer that makes the same mistakes the first 3D consoles did. Few pixels,
// corners that snap to them (so everything wobbles), textures that bend, and too few colours, hidden with
// dither. The engine, the style and its eight bodies. Scenery is in retroscenes.js, moves in retromoves.js.
(() => {
  const { STYLES, add, tools } = Styles;
  const { P, oval, ink, hash, rng, TAU, at } = tools;
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const clamp01 = (v) => Math.min(1, Math.max(0, v));

  // ==================== the engine ====================
  const BAYER = Float32Array.from([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.5) * 20 + 8.5));
  const texture = (w, h, draw) => {
    const c = Sprites.canvas(w, h);
    const g = c.getContext('2d', { willReadFrequently: true });
    draw(g, w, h);
    return { w, h, data: g.getImageData(0, 0, w, h).data };
  };
  const shelf = {};
  const tex = (id, w, h, draw) => (shelf[id] = shelf[id] || texture(w, h, draw));
  const plain = (color) => tex(color, 1, 1, (g) => ((g.fillStyle = color), g.fillRect(0, 0, 1, 1)));

  const screens = new Map();
  function screen(key, W, H) {
    let s = screens.get(key);
    if (!s || s.W !== W || s.H !== H) {
      const c = Sprites.canvas(W, H);
      const g = c.getContext('2d');
      s = { W, H, c, g, z: new Float32Array(W * H), img: g.createImageData(W, H) };
      s.data = s.img.data;
      screens.set(key, s);
    }
    return s;
  }
  // One triangle. Corners are [x, y, nearness, u, v] with whole x and y. Textures aren't corrected for
  // perspective, because they never were. fog: [r, g, b, amount].
  function tri(s, A, B, C, t, lit, fog) {
    const area = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]);
    if (!area) return;
    const { W, H, z, data } = s;
    const x0 = Math.max(0, Math.min(A[0], B[0], C[0]));
    const x1 = Math.min(W - 1, Math.max(A[0], B[0], C[0]));
    const y0 = Math.max(0, Math.min(A[1], B[1], C[1]));
    const y1 = Math.min(H - 1, Math.max(A[1], B[1], C[1]));
    if (x0 > x1 || y0 > y1) return;
    const bx = (C[1] - A[1]) / area;
    const by = -(C[0] - A[0]) / area;
    const cx = -(B[1] - A[1]) / area;
    const cy = (B[0] - A[0]) / area;
    const dz = bx * (B[2] - A[2]) + cx * (C[2] - A[2]);
    const du = (bx * (B[3] - A[3]) + cx * (C[3] - A[3])) * t.w;
    const dv = (bx * (B[4] - A[4]) + cx * (C[4] - A[4])) * t.h;
    const [fr, fg, fb, fk] = fog || [0, 0, 0, 0];
    const k = lit * (1 - fk);
    const [ar, ag, ab] = [fr * fk, fg * fk, fb * fk];
    const { data: px, w: tw, h: th } = t;
    for (let y = y0; y <= y1; y++) {
      let b = (x0 + 0.5 - A[0]) * bx + (y + 0.5 - A[1]) * by;
      let c = (x0 + 0.5 - A[0]) * cx + (y + 0.5 - A[1]) * cy;
      let q = A[2] + b * (B[2] - A[2]) + c * (C[2] - A[2]);
      let u = (A[3] + b * (B[3] - A[3]) + c * (C[3] - A[3])) * tw;
      let v = (A[4] + b * (B[4] - A[4]) + c * (C[4] - A[4])) * th;
      let o = y * W + x0;
      const row = (y & 3) * 4;
      for (let x = x0; x <= x1; x++, o++, b += bx, c += cx, q += dz, u += du, v += dv) {
        if (b < 0 || c < 0 || b + c > 1 || q <= z[o]) continue;
        const i = (Math.min(th - 1, Math.max(0, v | 0)) * tw + Math.min(tw - 1, Math.max(0, u | 0))) * 4;
        const a = px[i + 3];
        if (a < 40 || (a < 200 && (x + y) & 1)) continue; // glass is every other pixel
        z[o] = q;
        const d = BAYER[row + (x & 3)];
        const p = o * 4;
        data[p] = (((px[i] * k + ar + d) / 17) | 0) * 17;
        data[p + 1] = (((px[i + 1] * k + ag + d) / 17) | 0) * 17;
        data[p + 2] = (((px[i + 2] * k + ab + d) / 17) | 0) * 17;
        data[p + 3] = 255;
      }
    }
  }
  const LIGHT = [-0.35, -0.8, 0.5];
  function shine(p, glow) {
    if (glow) return 1.12;
    const [a, b, c] = p;
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let [x, y, z] = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
    const len = Math.hypot(x, y, z) * (z < 0 ? -1 : 1) || 1;
    x /= len; y /= len; z /= len;
    return 0.62 + 0.62 * Math.max(0, x * LIGHT[0] + y * LIGHT[1] + z * LIGHT[2]);
  }

  // A model on its own, for cars. Each face is { p: corners [x, y, z], uv, tex }; y goes down and z comes toward
  // you. The side facing you, at z = near, stays lined up with the wheels.
  function render(key, faces, { w, h, k, yaw, pitch, cx, cy, near = 0, wide = Math.cos(0.5), wire = 0 }) {
    const px = Math.max(1, Math.round(k / 2.2)); // screen pixels per fat pixel
    const R = k / px;
    const pad = 16;
    const s = screen(key, Math.ceil((w + pad * 2) * R), Math.ceil((h + pad * 2) * R));
    s.data.fill(0);
    s.z.fill(-1e9);
    const [sy, cyw, sp, cp] = [Math.sin(yaw), Math.cos(yaw), Math.sin(pitch), Math.cos(pitch)];
    const turn = (x, y, z) => {
      const z1 = -x * sy + z * cyw;
      return [x * cyw + z * sy, y * cp + z * cyw * sp, z1 * cp - y * sp]; // the road stays level however far it's turned
    };
    const stretch = wide / Math.cos(0.5); // turned away it would be shorter than its wheelbase
    const [ox, oy] = turn(0, 0, near);
    for (const { p, uv, tex: t, glow } of faces) {
      const v = p.map(([x, y, z], i) => {
        const [a, b, c] = turn((x - cx) * stretch, y - cy, z);
        const f = 1 + c * 0.007;
        return [Math.round(((a - ox) * f + cx + pad) * R), Math.round(((b - oy) * f + cy + pad) * R), c, uv[i][0], uv[i][1]];
      });
      if (wire) { lines(s, v, wire); continue; }
      const lit = shine([p[0], p[1], p[2]].map((q) => turn(...q)), glow);
      for (let i = 1; i + 1 < v.length; i++) tri(s, v[0], v[i], v[i + 1], t, lit);
    }
    s.g.putImageData(s.img, 0, 0);
    return (g, dx = 0, dy = 0) => {
      const before = g.imageSmoothingEnabled;
      g.imageSmoothingEnabled = false;
      g.drawImage(s.c, dx - pad, dy - pad, s.W / R, s.H / R);
      g.imageSmoothingEnabled = before;
    };
  }
  // Just the edges, for when the textures have gone.
  function lines(s, v, [r, g, b]) {
    for (let i = 0; i < v.length; i++) {
      const [A, B] = [v[i], v[(i + 1) % v.length]];
      const n = Math.max(1, Math.abs(B[0] - A[0]), Math.abs(B[1] - A[1]));
      for (let j = 0; j <= n; j++) {
        const [x, y] = [Math.round(A[0] + ((B[0] - A[0]) * j) / n), Math.round(A[1] + ((B[1] - A[1]) * j) / n)];
        if (x < 0 || y < 0 || x >= s.W || y >= s.H) continue;
        const o = (y * s.W + x) * 4;
        s.data[o] = r; s.data[o + 1] = g; s.data[o + 2] = b; s.data[o + 3] = 255;
      }
    }
  }

  // A whole place, w by h art pixels. The camera is `far` back from the car and `high` up; at z = 0 one unit is one
  // art pixel and the ground (y = 0) is the bottom edge. sky: colours from the top down. floor: { t, size }.
  // fog: [colour, where it starts, where nothing is left]. shift: how far everything has gone past.
  function place(key, faces, { w, h, k, far = 60, high = 15, look = 0, sky, floor, fog, shift = 0, rough = 1, wire = null, tilt = 0 }) {
    const px = Math.max(1, Math.round((k / 1.6) * rough));
    const R = k / px;
    const s = screen(key, Math.ceil(w * R), Math.ceil(h * R));
    const { W, H, data, z } = s;
    z.fill(-1e9);
    const f = far * R;
    const hor = (h - high) * R + look;
    const stops = sky.map(hex);
    const mist = fog ? hex(fog[0]) : null;
    const top = Math.min(H, Math.max(0, Math.ceil(hor)));
    for (let y = 0; y < top; y++) {
      const q = (y / Math.max(1, top - 1)) * (stops.length - 1);
      const i = Math.min(stops.length - 2, q | 0);
      const [a, b] = [stops[i], stops[i + 1]];
      const m = q - i;
      const c = [a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m, a[2] + (b[2] - a[2]) * m];
      for (let x = 0, o = y * W * 4; x < W; x++, o += 4) {
        const d = BAYER[(y & 3) * 4 + (x & 3)];
        data[o] = (((c[0] + d) / 17) | 0) * 17; data[o + 1] = (((c[1] + d) / 17) | 0) * 17; data[o + 2] = (((c[2] + d) / 17) | 0) * 17; data[o + 3] = 255;
      }
    }
    for (let y = top; y < H; y++) {
      const deep = (high * f) / Math.max(0.5, y + 0.5 - hor);
      const m = mist ? clamp01((deep - fog[1]) / (fog[2] - fog[1])) : 0;
      const { t, size } = floor;
      const v = (((((far - deep) / size) % 1) + 1) % 1) * t.h | 0;
      const step = deep / f / size;
      let u = ((0.5 - W / 2) * deep) / f / size + shift / size;
      u -= Math.floor(u);
      for (let x = 0, o = y * W * 4; x < W; x++, o += 4, u += step) {
        if (u >= 1) u -= Math.floor(u);
        const i = (Math.min(t.h - 1, v) * t.w + ((u * t.w) | 0)) * 4;
        const d = BAYER[(y & 3) * 4 + (x & 3)];
        for (let n = 0; n < 3; n++) data[o + n] = (((t.data[i + n] * (1 - m) + (mist ? mist[n] * m : 0) + d) / 17) | 0) * 17;
        data[o + 3] = 255;
      }
    }
    const [sn, cs] = [Math.sin(tilt), Math.cos(tilt)];
    for (const { p, uv, tex: t, glow } of faces) {
      let out = false;
      let sum = 0;
      const v = p.map(([x, y, q], i) => {
        const d = far - q;
        if (d < 8) out = true; // too close: gone. Nobody had time to cut it properly
        sum += d;
        const [a, b] = [((x) * f) / d, ((y + high) * f) / d];
        return [Math.round(W / 2 + a * cs - b * sn), Math.round(hor + a * sn + b * cs), 1000 / d, uv[i][0], uv[i][1]];
      });
      const deep = sum / p.length;
      if (out || (fog && deep > fog[2])) continue;
      if (wire) { lines(s, v, wire); continue; }
      const m = fog && !(glow > 1) ? clamp01((deep - fog[1]) / (fog[2] - fog[1])) : 0;
      const lit = shine(p, glow);
      const air = m ? [...mist, m] : null;
      for (let i = 1; i + 1 < v.length; i++) tri(s, v[0], v[i], v[i + 1], t, lit, air);
    }
    s.g.putImageData(s.img, 0, 0);
    return (g, x, y) => {
      const before = g.imageSmoothingEnabled;
      g.imageSmoothingEnabled = false;
      g.drawImage(s.c, x, y, W / R, H / R);
      g.imageSmoothingEnabled = before;
    };
  }

  // ---------- shapes ----------
  const FULL = [[0, 0], [1, 0], [1, 1], [0, 1]];
  const quad = (t, a, b, c, d, uv = FULL, glow = false) => ({ tex: t, p: [a, b, c, d], uv, glow });
  const three = (t, a, b, c, glow = false) => ({ tex: t, p: [a, b, c], uv: [[0, 1], [0.5, 0], [1, 1]], glow });
  // front: the end facing right. face: the side facing you.
  const box = (t, x0, y0, z0, x1, y1, z1, front = t, face = t, lid = t) => [
    quad(face, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]),
    quad(t, [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]),
    quad(lid, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]),
    quad(front, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]),
    quad(t, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]),
  ];
  // A flat shape (no dents) given thickness. The texture is stretched over its whole outline.
  const slab = (face, side, pts, z0, z1) => {
    const [xs, ys] = [pts.map((p) => p[0]), pts.map((p) => p[1])];
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const uv = pts.map(([x, y]) => [(x - x0) / (x1 - x0), (y - y0) / (y1 - y0)]);
    return [
      { tex: face, uv, p: pts.map(([x, y]) => [x, y, z1]) }, { tex: face, uv, p: pts.map(([x, y]) => [x, y, z0]) },
      ...pts.map(([x, y], i) => { const [a, b] = pts[(i + 1) % pts.length]; return quad(side, [x, y, z0], [a, b, z0], [a, b, z1], [x, y, z1]); }),
    ];
  };
  // A tube around z, with as many sides as anyone could afford.
  const drum = (t, side, x, y, z0, z1, r, angle = 0, n = 8) => {
    const spot = (i) => [x + Math.cos(angle + (i / n) * TAU) * r, y + Math.sin(angle + (i / n) * TAU) * r];
    const uv = Array.from({ length: n }, (_, i) => [0.5 + Math.cos((i / n) * TAU) / 2, 0.5 + Math.sin((i / n) * TAU) / 2]);
    return [{ tex: t, uv, p: uv.map((_, i) => [...spot(i), z1]) }, ...uv.map((_, i) => quad(side, [...spot(i), z0], [...spot(i + 1), z0], [...spot(i + 1), z1], [...spot(i), z1]))];
  };
  // A body blown up along x: each ring is [x, y, up, across]. The texture's top edge is the back, its bottom the belly.
  const loft = (t, rings, n = 8) => {
    const [first, last] = [rings[0][0], rings[rings.length - 1][0]];
    const spot = ([x, y, ry, rz], i) => [x, y - Math.cos((i / n) * TAU) * ry, Math.sin((i / n) * TAU) * rz];
    const out = [];
    const v = (i) => 1 - Math.abs(1 - (i / n) * 2);
    for (let r = 0; r + 1 < rings.length; r++) for (let i = 0; i < n; i++) {
      const [u0, u1] = [(rings[r][0] - first) / (last - first), (rings[r + 1][0] - first) / (last - first)];
      out.push({ tex: t, p: [spot(rings[r], i), spot(rings[r + 1], i), spot(rings[r + 1], i + 1), spot(rings[r], i + 1)], uv: [[u0, v(i)], [u1, v(i)], [u1, v(i + 1)], [u0, v(i + 1)]] });
    }
    return out;
  };
  const spike = (t, x, y, z, w, h, d = w) => { // a pyramid standing on y
    const [a, b, c, e, top] = [[x - w, y, z + d], [x + w, y, z + d], [x + w, y, z - d], [x - w, y, z - d], [x, y - h, z]];
    return [three(t, a, top, b), three(t, b, top, c), three(t, c, top, e), three(t, e, top, a)];
  };
  const gem = (t, x, y, z, r, tall, a = 0, glow = false) => { // two pyramids, base to base
    const rim = [0, 1, 2, 3].map((i) => [x + Math.cos(a + (i / 4) * TAU) * r, y, z + Math.sin(a + (i / 4) * TAU) * r]);
    return rim.flatMap((p, i) => [three(t, p, [x, y - tall, z], rim[(i + 1) % 4], glow), three(t, p, [x, y + tall, z], rim[(i + 1) % 4], glow)]);
  };
  const map = (faces, f) => faces.map((q) => ({ ...q, p: q.p.map((v) => f(v)) }));
  const move = (faces, dx, dy = 0, dz = 0, z = 1) => map(faces, ([x, y, q]) => [x * z + dx, y * z + dy, q * z + dz]);
  const spin = (faces, a, cx = 0, cz = 0) => { const [s, c] = [Math.sin(a), Math.cos(a)]; return map(faces, ([x, y, z]) => [cx + (x - cx) * c + (z - cz) * s, y, cz - (x - cx) * s + (z - cz) * c]); };
  // Flat pictures that always face you: most of the trees in the world, for a while.
  const card = (t, x, y, z, w, h, glow = false) => quad(t, [x - w / 2, y - h, z], [x + w / 2, y - h, z], [x + w / 2, y, z], [x - w / 2, y, z], FULL, glow);
  // Everyone sees a car from here. It drifts, which is what makes the corners wobble.
  const view = (s) => ({ yaw: -0.5 + Math.sin(s.time * 1.1) * 0.1, pitch: 0.3 + Math.sin(s.time * 0.8 + 1) * 0.05 });

  // Letters with depth, one block per pixel. Standing on y = 0, middle at x = 0.
  const signs = {};
  const words = (str, color, side, size = 1, deep = 1.6) => (signs[`${str}${color}${size}`] = signs[`${str}${color}${size}`] || (() => {
    const c = Sprites.text(str, '#ffffff');
    const { data } = c.getContext('2d').getImageData(0, 0, c.width, c.height);
    const on = (x, y) => x >= 0 && y >= 0 && x < c.width && y < c.height && data[(y * c.width + x) * 4 + 3] > 90;
    const out = [];
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      if (!on(x, y)) continue;
      const [x0, y0, x1, y1] = [(x - c.width / 2) * size, (y - c.height) * size, (x + 1 - c.width / 2) * size, (y + 1 - c.height) * size];
      const [z0, z1] = [-deep / 2, deep / 2];
      out.push(quad(plain(color), [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], FULL, true));
      if (!on(x, y - 1)) out.push(quad(plain(side), [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]));
      if (!on(x, y + 1)) out.push(quad(plain(side), [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]));
      if (!on(x + 1, y)) out.push(quad(plain(side), [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]));
      if (!on(x - 1, y)) out.push(quad(plain(side), [x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1]));
    }
    return out;
  })());

  // The driver is a box with a picture of a face on it. That's how it was done.
  const heads = {};
  function face(who, look, mood) {
    const id = `${who}${look}${mood}`;
    if (!heads[id]) {
      const { img } = Drivers.pixel(who, look, mood);
      const t = texture(img.width, img.height, (c) => c.drawImage(img, 0, 0));
      const q = (Math.floor(img.height * 0.62) * img.width + 2) * 4;
      heads[id] = { t, fur: plain(`#${[0, 1, 2].map((i) => t.data[q + i].toString(16).padStart(2, '0')).join('')}`), w: img.width, h: img.height };
    }
    return heads[id];
  }
  function head(s, x, bottom, z = 0, size = 1, who = Styles.wheelhouse.who) {
    const { t, fur, w, h } = face(who, s.look, s.mood);
    const hw = ((w - 2) / 2) * size;
    return [
      ...box(fur, x - hw + 0.6, bottom - 5.4 * size, z - 3.4, x + hw - 0.6, bottom, z + 3),
      quad(t, [x - (w / 2) * size, bottom - h * size, z + 3.3], [x + (w / 2) * size, bottom - h * size, z + 3.3], [x + (w / 2) * size, bottom, z + 3.3], [x - (w / 2) * size, bottom, z + 3.3]),
    ];
  }
  Styles.retro = { tex, texture, plain, render, place, quad, three, box, slab, drum, loft, spike, gem, map, move, spin, card, words, head, view, clamp01, FULL };

  // ==================== the style ====================
  const TYRE = '#26242e';
  const hub = () => tex('hub', 16, 16, (c) => {
    c.fillStyle = TYRE; c.fillRect(0, 0, 16, 16);
    c.fillStyle = '#d8dbe6'; c.beginPath(); c.arc(8, 8, 5, 0, TAU); c.fill();
    c.fillStyle = TYRE; for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; c.fillRect(Math.round(7 + Math.cos(a) * 3.2), Math.round(7 + Math.sin(a) * 3.2), 2, 2); }
    c.fillStyle = '#ff4f9a'; c.fillRect(7, 7, 2, 2);
    c.fillStyle = '#8d90a3'; c.fillRect(7, 0, 2, 2);
  });
  const far = (h, ...axles) => axles.flatMap((x) => drum(plain(TYRE), plain('#3b3846'), x, h - 1, -8, -5, 4.8)); // the wheels on the other side
  let slot = 0;
  STYLES.retro = {
    fps: 30, takes: 1,
    frog() {}, wheel() {},
    turn(g, angle, s, k) {
      slot = (slot + 1) % 8;
      render(`wheel${slot}`, drum(hub(), plain('#3b3846'), 5, 5, -4, 0, 5, angle), { w: 10, h: 10, k, ...view(s), cx: 5, cy: 5 })(g, -5, -5);
    },
    puff(g, n) { // smoke you can count
      g.fillStyle = ['#b4b4c8', '#8e8ea6', '#d0d0de'][n];
      for (let y = -3; y < 3; y++) for (let x = -3; x < 3; x++) if (Math.hypot(x + 0.5, y + 0.5) < 2 + n * 0.4 && (x + y) & 1) g.fillRect(x * 0.8, y * 0.8, 0.8, 0.8);
    },
  };
  // A body drawn fresh every frame. build(s) returns its faces.
  const model = (id, o, build) => add(`body.${id}`, {
    style: 'retro', ...o,
    draw() {},
    behind(g, s, [w, h], k) {
      const bob = Math.sin(s.time * 9) * 0.35 * (0.3 + s.speed);
      render(id, build(s, bob), { w, h, k, ...view(s), cx: w / 2 - 0.5, cy: h * 0.62 + bob, near: 8.4, wide: 1, ...(o.eye ? o.eye(s) : {}) })(g);
    },
  });
  const once = (make) => { let m = null; return () => (m = m || make()); };
  const stripes = (c, w, h, a, b, step) => { for (let i = 0; i < w; i += step) { c.fillStyle = (i / step) % 2 ? a : b; c.fillRect(i, 0, step, h); } };

  // ---------- the racer ----------
  const racer = once(() => {
    const [TEAL, PLUM, SUN, PINK] = ['#14b8ae', '#4b2a9e', '#ffd93a', '#ff4f9a'];
    const side = texture(88, 24, (c) => {
      c.fillStyle = TEAL; c.fillRect(0, 0, 88, 24);
      c.fillStyle = PLUM; c.beginPath(); c.moveTo(0, 24); c.lineTo(0, 13); c.lineTo(30, 15); c.lineTo(52, 9); c.lineTo(88, 14); c.lineTo(88, 24); c.fill();
      c.fillStyle = PINK; c.beginPath(); c.moveTo(0, 13); c.lineTo(30, 15); c.lineTo(52, 9); c.lineTo(88, 14); c.lineTo(88, 11); c.lineTo(52, 6); c.lineTo(30, 12); c.lineTo(0, 10); c.fill();
      c.fillStyle = SUN; c.beginPath(); c.moveTo(30, 22); c.lineTo(42, 12); c.lineTo(41, 17); c.lineTo(52, 15); c.lineTo(39, 24); c.lineTo(40, 20); c.fill();
      c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(30, 2, 1, 17); c.fillRect(56, 2, 1, 15); c.fillRect(33, 6, 5, 1);
      c.fillStyle = '#17141f'; for (const x of [19, 67]) { c.beginPath(); c.arc(x, 23, 11, 0, TAU); c.fill(); }
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(43, 7, 6.4, 0, TAU); c.fill(); c.drawImage(Sprites.text('64', PLUM), 39, 4);
      c.fillStyle = 'rgba(255,255,255,0.55)'; c.fillRect(0, 0, 88, 1);
    });
    const top = texture(88, 32, (c) => {
      c.fillStyle = TEAL; c.fillRect(0, 0, 88, 32);
      c.fillStyle = PINK; c.fillRect(0, 11, 88, 10); c.fillStyle = '#ffffff'; c.fillRect(0, 13, 88, 2); c.fillRect(0, 17, 88, 2);
      c.fillStyle = '#17141f'; c.fillRect(24, 4, 26, 24); c.fillStyle = PLUM; c.fillRect(26, 6, 8, 20);
      c.fillStyle = '#17141f'; for (let i = 0; i < 4; i++) c.fillRect(8 + i * 3, 8, 1, 16);
      for (const z of [5, 23]) c.fillRect(64, z, 8, 4);
    });
    const nose = texture(32, 12, (c) => {
      c.fillStyle = TEAL; c.fillRect(0, 0, 32, 12); c.fillStyle = '#17141f'; c.fillRect(8, 5, 16, 5);
      c.fillStyle = '#fff3b0'; c.fillRect(1, 2, 6, 4); c.fillRect(25, 2, 6, 4); c.fillStyle = PINK; c.fillRect(13, 0, 6, 4);
    });
    const tail = texture(32, 12, (c) => { c.fillStyle = PLUM; c.fillRect(0, 0, 32, 12); c.fillStyle = '#ff3b3b'; c.fillRect(1, 2, 9, 3); c.fillRect(22, 2, 9, 3); });
    const cuts = [[0, 7.4, 14.5, 7.4], [3, 6.2, 16.8, 8.4], [13, 6.6, 17, 8.6], [25, 6.6, 17, 8.6], [30, 7, 17, 8.6], [40, 10.4, 16.8, 8.4], [45, 12.6, 15.4, 7]];
    const faces = [];
    const u = ([x, y]) => [x / 45, (y - 5.5) / 11.5];
    const t = ([x, , z]) => [x / 45, (z + 8.6) / 17.2];
    for (let i = 0; i + 1 < cuts.length; i++) {
      const [[a, a0, a1, ah], [b, b0, b1, bh]] = [cuts[i], cuts[i + 1]];
      for (const d of [1, -1]) { const p = [[a, a0, ah * d], [b, b0, bh * d], [b, b1, bh * d], [a, a1, ah * d]]; faces.push({ tex: side, p, uv: p.map(u) }); }
      const p = [[a, a0, -ah], [b, b0, -bh], [b, b0, bh], [a, a0, ah]];
      faces.push({ tex: top, p, uv: p.map(t) });
    }
    const [e, f] = [cuts[cuts.length - 1], cuts[0]];
    faces.push(quad(nose, [e[0], e[1], e[3]], [e[0], e[1], -e[3]], [e[0], e[2], -e[3]], [e[0], e[2], e[3]], FULL, true));
    faces.push(quad(tail, [f[0], f[1], -f[3]], [f[0], f[1], f[3]], [f[0], f[2], f[3]], [f[0], f[2], -f[3]]));
    faces.push(quad(GLASS(), [25.5, 1.4, 6.2], [25.5, 1.4, -6.2], [31, 7, -7.4], [31, 7, 7.4]));
    faces.push(...box(plain(PLUM), 1.5, 2.6, -6.4, 3, 7, -5.4), ...box(plain(PLUM), 1.5, 2.6, 5.4, 3, 7, 6.4), ...box(plain(PINK), -1.5, 1.2, -8.6, 4.5, 2.6, 8.6), ...far(18, 9.5, 34.5));
    return faces;
  });
  const GLASS = () => tex('glass', 16, 8, (c) => {
    const d = c.createLinearGradient(0, 0, 0, 8); d.addColorStop(0, 'rgba(90, 170, 255, 0.5)'); d.addColorStop(1, 'rgba(220, 245, 255, 0.5)'); c.fillStyle = d; c.fillRect(0, 0, 16, 8);
    c.fillStyle = 'rgba(255, 255, 255, 1)'; c.fillRect(0, 0, 16, 1); c.fillRect(0, 0, 1, 8); c.fillRect(15, 0, 1, 8);
  });
  model('polygon', { size: [45, 18], axles: [9, 34], rise: 3, jut: 8, head: [17.6, 3.4], top: [17.6, 0], nose: [42, 12], pipe: [0, 15] }, (s) => [...racer(), ...head(s, 19, 7.6)]);

  // ---------- the kart ----------
  const kart = once(() => {
    const [RED, CREAM] = ['#e8342f', '#fff0d0'];
    const nose = texture(32, 16, (c) => { c.fillStyle = RED; c.fillRect(0, 0, 32, 16); c.fillStyle = CREAM; c.fillRect(0, 10, 32, 3); c.beginPath(); c.arc(11, 6, 5.4, 0, TAU); c.fill(); c.fillStyle = '#20304a'; c.fillRect(10, 3, 3, 7); c.fillRect(9, 4, 1, 2); });
    const pod = texture(32, 10, (c) => { c.fillStyle = RED; c.fillRect(0, 0, 32, 10); c.fillStyle = CREAM; c.fillRect(0, 3, 32, 3); c.fillStyle = '#ffc83a'; c.fillRect(22, 2, 6, 5); });
    const engine = texture(16, 12, (c) => { c.fillStyle = '#8d94a8'; c.fillRect(0, 0, 16, 12); c.fillStyle = '#4a4e60'; for (let i = 0; i < 5; i++) c.fillRect(1, 1 + i * 2, 14, 1); c.fillStyle = '#ffc83a'; c.fillRect(6, 3, 4, 5); });
    const floor = plain('#3a3f55');
    return [
      ...box(floor, 2, 13, -6.4, 42, 15.4, 6.4),
      ...slab(nose, plain(RED), [[30, 8], [38, 9], [46, 12.6], [46, 15.4], [30, 15.4]], -5.6, 5.6),
      ...box(plain(RED), 13, 10, 6, 29, 15, 9.4, plain('#b0221f'), pod), ...box(plain(RED), 13, 10, -9.4, 29, 15, -6),
      ...box(plain('#8d94a8'), 1, 5.4, -4.6, 9.4, 13, 4.6, engine, engine),
      ...drum(plain('#c8ccd8'), plain('#8d94a8'), 2.6, 4.4, -1.6, 1.6, 1.7), ...box(plain('#c8ccd8'), 45, 13, -7.4, 47.6, 15, 7.4),
      ...box(plain('#20304a'), 9.6, 3.4, -4, 11.6, 13, 4), ...box(plain('#2f8fd8'), 12, 7.4, -3.4, 19, 13, 3.4),
      ...box(plain('#20304a'), 26, 5.4, -3, 27.2, 9.4, 3), ...box(plain('#c8ccd8'), 27, 8, -0.6, 30, 9.4, 0.6),
      ...far(17, 9.5, 35.5),
    ];
  });
  model('blockykart', { size: [46, 17], axles: [9, 35], rise: 9, jut: 8, head: [15, -0.6], top: [15, -5], nose: [44, 12], pipe: [0, 11] }, (s, bob) => {
    const flag = Math.sin(Sprites.pace(s, 5, 13));
    return [...kart(), ...head(s, 16, 7.4 + bob * 0.8, 0, 1.12), ...box(plain('#e8e8f0'), 4, -6, -4.4, 4.6, 6, -3.8), quad(plain('#ffc83a'), [4, -6, -4], [-4, -5 + flag, -4 + flag * 2], [-4, -2 + flag, -4 + flag * 2], [4, -2, -4])];
  });

  // ---------- the dolphin ----------
  const skin = () => tex('dolphin', 64, 32, (c) => {
    const d = c.createLinearGradient(0, 0, 0, 32); d.addColorStop(0, '#2a5fc0'); d.addColorStop(0.5, '#4f9fe8'); d.addColorStop(0.62, '#8fd0f8'); d.addColorStop(0.7, '#f4fbff'); c.fillStyle = d; c.fillRect(0, 0, 64, 32);
    c.fillStyle = '#ffffff'; c.fillRect(50, 13, 5, 6); c.fillStyle = '#14203c'; c.fillRect(52, 14, 3, 5); c.fillStyle = '#ffffff'; c.fillRect(53, 14, 1, 2);
    c.fillStyle = '#2a4a80'; c.fillRect(55, 20, 9, 1); c.fillRect(54, 19, 1, 1);
  });
  const dolphin = once(() => {
    const [blue, dark] = [plain('#3a78d0'), plain('#2a5fc0')];
    return [
      ...loft(skin(), [[1, 12.4, 1, 0.9], [7, 11, 2.8, 2.2], [15, 9.8, 5.6, 4.8], [25, 10, 7.4, 6.4], [34, 10.8, 7, 6], [40, 11.8, 5.6, 4.8], [43, 13.8, 2.6, 2.4], [49.6, 14.6, 1.4, 1.5]]),
      ...slab(blue, dark, [[15, 5], [12.6, -4], [24, 3.4]], -0.7, 0.7),
      ...[1, -1].map((d) => ({ tex: dark, p: [[33, 14, 4.6 * d], [26, 14.6, 5.6 * d], [20, 20, 11 * d]], uv: [[0, 0], [1, 0], [1, 1]] })),
      ...[1, -1].map((d) => ({ tex: blue, p: [[4, 12.2, 0], [-1, 12 + 4.4 * d, 8.4 * d], [-6, 12.4 + 4.4 * d, 7.4 * d], [0.6, 12.6, 0]], uv: FULL })),
    ];
  });
  model('lowdolphin', { size: [51, 19], axles: [16, 35], rise: 6, jut: 8, head: [30.4, 0.2], top: [30.4, -4], nose: [49, 13], pipe: [2, 13] }, (s, bob) => {
    const swim = Sprites.pace(s, 3.4, 11);
    const bend = (x) => Math.sin(swim - x * 0.05) * (Math.max(0, 24 - x) / 24) ** 1.6 * 5.5;
    return [...map(dolphin(), ([x, y, z]) => [x, y + bend(x), z]), ...box(plain('#ffc83a'), 27, 3.2, -4, 35.6, 5.2, 4), ...head(s, 31.4, 4.2 + bob * 0.5)];
  });

  // ---------- the tank ----------
  const camo = (id, a, b, c2) => tex(id, 48, 24, (c) => { c.fillStyle = a; c.fillRect(0, 0, 48, 24); for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? b : c2; const [x, y] = [hash(i, 3) * 44, hash(i, 4) * 20]; c.fillRect(x | 0, y | 0, 5 + hash(i, 5) * 7 | 0, 3 + hash(i, 6) * 4 | 0); } c.fillStyle = 'rgba(0,0,0,0.3)'; for (let x = 2; x < 48; x += 8) c.fillRect(x, 21, 1, 1); });
  const hull = once(() => {
    const paint = camo('camo', '#6f8a3a', '#4f6a2a', '#a8a050');
    const track = tex('track', 48, 10, (c) => { stripes(c, 48, 10, '#2e2c38', '#4a4858', 2); c.fillStyle = '#17141f'; c.fillRect(0, 2, 48, 6); c.fillStyle = '#8d90a3'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(4 + i * 8, 5, 2.4, 0, TAU); c.fill(); } });
    return [
      ...slab(paint, plain('#5a7430'), [[1, 9.4], [36, 9.4], [46, 13], [43, 19], [4, 19]], -7, 7),
      ...[7, -9.8].flatMap((z) => slab(track, plain('#3a3846'), [[0, 14], [4, 11.6], [42, 11.6], [47.4, 14], [43, 20.4], [4, 20.4]], z, z + 2.8)),
      ...box(plain('#fff3b0'), 44, 12, 3, 46, 14, 5.4), ...box(plain('#8a6a3a'), -1, 6.4, -5, 5, 10, 5),
    ];
  });
  const turret = once(() => {
    const paint = tex('turret', 32, 16, (c) => { c.fillStyle = '#7f9a44'; c.fillRect(0, 0, 32, 16); c.fillStyle = '#4f6a2a'; c.fillRect(2, 9, 9, 5); c.fillRect(22, 2, 8, 5); c.fillStyle = '#ffffff'; const p = new Path2D(); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU - Math.PI / 2; p.lineTo(14 + Math.cos(a) * (i % 2 ? 2.4 : 6), 8.4 + Math.sin(a) * (i % 2 ? 2.4 : 6)); } c.fill(p); });
    return [...slab(paint, plain('#6f8a3a'), [[12, 2.6], [28, 2.6], [33, 9.6], [8, 9.6]], -5.6, 5.6)];
  });
  model('lowtank', { size: [47, 20], axles: [10, 36], rise: 9, jut: 12, head: [18, -2.2], top: [18, -6], nose: [45, 13], pipe: [0, 9] }, (s, bob) => {
    const kick = Math.max(0, 1 - ((Sprites.pace(s, 0.5, 2.6) % 1) * 5)) * (s.speed > 0.2 ? 1 : 0);
    const gun = [...box(plain('#5a7430'), 31 - kick * 3, 4.8, -1.3, 48 - kick * 3, 7.2, 1.3), ...box(plain('#3f5420'), 47 - kick * 3, 4, -2, 51 - kick * 3, 8, 2), ...(kick > 0.4 ? gem(plain('#ffd93a'), 55, 6, 0, 4 * kick, 4 * kick, s.time * 9, true) : [])];
    return [...hull(), ...spin([...turret(), ...gun, ...box(plain('#4f6a2a'), 14, 1.4, -4.4, 24, 3, 4.4), ...head(s, 19, 2.4 + bob * 0.5)], Math.sin(s.time * 0.7) * 0.16 + s.look * 0.06, 20, 0)];
  });

  // ---------- the mimic ----------
  const wood = () => tex('wood', 40, 16, (c) => {
    c.fillStyle = '#8a4f26'; c.fillRect(0, 0, 40, 16);
    c.fillStyle = '#6a3818'; for (const y of [4, 9, 14]) c.fillRect(0, y, 40, 1);
    c.fillStyle = '#a8683a'; for (const y of [1, 6, 11]) c.fillRect(0, y, 40, 1);
    c.fillStyle = '#f0b83a'; for (const x of [0, 9, 28, 37]) c.fillRect(x, 0, 3, 16);
    c.fillStyle = '#b07a1a'; for (const x of [1, 10, 29, 38]) for (const y of [2, 8, 13]) c.fillRect(x, y, 1, 1);
  });
  const gold = () => tex('gold', 24, 16, (c) => { c.fillStyle = '#e8a820'; c.fillRect(0, 0, 24, 16); for (let i = 0; i < 50; i++) { c.fillStyle = ['#ffe98a', '#c47f10', '#fff6c8', '#ffc83a'][i % 4]; c.fillRect(hash(i, 1) * 23 | 0, hash(i, 2) * 15 | 0, 2, 1); } c.fillStyle = '#e8342f'; c.fillRect(5, 6, 2, 2); c.fillStyle = '#3fc0f0'; c.fillRect(16, 9, 2, 2); });
  const chest = once(() => {
    const [t, end, tooth] = [wood(), plain('#7a4420'), plain('#fff6e0')];
    return [
      ...box(t, 4, 13, -8, 40, 23.4, 8, end, t, plain('#2a0f1a')),
      ...box(plain('#f0b83a'), 19, 14, 8, 25, 19, 9.2),
      ...Array.from({ length: 8 }, (_, i) => three(tooth, [4.6 + i * 4.4, 13, 8], [6.8 + i * 4.4, 8.6, 8.4], [9 + i * 4.4, 13, 8])),
      ...spike(gold(), 22, 13.4, -1, 15, 4.6, 6),
      ...far(24, 10, 34),
    ];
  });
  const lid = once(() => {
    const [t, end, tooth] = [wood(), plain('#7a4420'), plain('#fff6e0')];
    const arch = Array.from({ length: 6 }, (_, i) => { const a = (i / 5) * Math.PI; return [13 - Math.sin(a) * 7, Math.cos(a) * 8]; }); // [y, z] from the front edge to the hinge
    return [
      ...arch.slice(0, -1).map(([y, z], i) => quad(t, [4, y, z], [40, y, z], [40, arch[i + 1][0], arch[i + 1][1]], [4, arch[i + 1][0], arch[i + 1][1]], [[0, i / 5], [1, i / 5], [1, (i + 1) / 5], [0, (i + 1) / 5]])),
      ...[4, 40].map((x) => ({ tex: end, uv: arch.map((_, i) => [i / 5, 0]), p: arch.map(([y, z]) => [x, y, z]) })),
      quad(plain('#5a1228'), [4, 12.8, 8], [40, 12.8, 8], [40, 12.8, -8], [4, 12.8, -8]),
      ...Array.from({ length: 8 }, (_, i) => three(tooth, [4.6 + i * 4.4, 13, 8], [6.8 + i * 4.4, 17, 8.4], [9 + i * 4.4, 13, 8])),
      ...[13, 31].flatMap((x) => [quad(tex('mimiceye', 8, 8, (c) => { c.fillStyle = '#ffe04a'; c.beginPath(); c.arc(4, 4, 4, 0, TAU); c.fill(); c.fillStyle = '#2a0f1a'; c.fillRect(3, 1, 2, 6); }), [x - 3, 13.2, 5.4], [x + 3, 13.2, 5.4], [x + 3, 13.2, -0.6], [x - 3, 13.2, -0.6], FULL, true)]),
    ];
  });
  model('mimic', { size: [45, 24], axles: [10, 34], rise: 7, head: [22.4, 6], top: [22.4, 2], nose: [40, 18], pipe: [2, 20] }, (s, bob) => {
    const chew = Math.sin(Sprites.pace(s, 2.6, 13));
    const a = 1.06 + chew * (0.12 + s.speed * 0.2); // never past upright, or the teeth end up on the far side
    const [sn, cs] = [Math.sin(a), Math.cos(a)];
    const open = map(lid(), ([x, y, z]) => { const [dy, dz] = [y - 13, z + 8]; return [x, 13 + dy * cs - dz * sn, -8 + dz * cs + dy * sn]; });
    const lick = Array.from({ length: 5 }, (_, i) => [[8.4 + Math.sin(s.time * 3 + i * 0.7) * i * 0.5, 13 + Math.max(0, i - 1) * 2.8, 4 + Math.min(i, 1) * 5 + Math.sin(s.time * 4 - i) * i * 0.35]]).map(([[x, y, z]]) => [x + 3, y, z]);
    return [...chest(), ...open, ...lick.slice(0, -1).map(([x, y, z], i) => { const [a2, b, c] = lick[i + 1]; return quad(plain('#ff5a7a'), [x - 2.6, y, z], [x + 2.6, y, z], [a2 + 2.6 - i * 0.2, b, c], [a2 - 2.6 + i * 0.2, b, c]); }), ...head(s, 23, 12.4 + bob * 0.5, 1)];
  });

  // ---------- the haunted manor ----------
  const siding = (lit) => tex(`siding${lit}`, 56, 40, (c) => {
    c.fillStyle = '#5a4a78'; c.fillRect(0, 0, 56, 40);
    c.fillStyle = '#4a3a66'; for (let y = 2; y < 40; y += 3) c.fillRect(0, y, 56, 1);
    c.fillStyle = '#6a5a8a'; for (let i = 0; i < 9; i++) c.fillRect(hash(i, 1) * 50 | 0, (hash(i, 2) * 12 | 0) * 3 + 1, 5, 1);
    const window = (x, y, w, h, on) => { c.fillStyle = '#2a1f40'; c.fillRect(x - 1, y - 1, w + 2, h + 2); c.fillStyle = on ? '#ffd04a' : '#1c1630'; c.fillRect(x, y, w, h); c.fillStyle = '#2a1f40'; c.fillRect(x + (w >> 1), y, 1, h); c.fillRect(x, y + (h >> 1), w, 1); };
    window(37, 4, 7, 10, lit !== 1); window(48, 4, 6, 10, lit === 1);
    window(37, 22, 7, 11, lit === 2); window(3, 24, 6, 9, lit !== 2);
    c.fillStyle = '#17102a'; c.fillRect(7, 2, 24, 19); // the big window, where somebody is always looking out
    c.fillStyle = '#ffb83a'; c.fillRect(8, 3, 22, 17);
    c.fillStyle = '#7a4a2a'; c.fillRect(17, 25, 10, 15); c.fillStyle = '#3a2016'; c.fillRect(17, 25, 1, 15); c.fillRect(22, 25, 1, 15); c.fillStyle = '#ffd04a'; c.fillRect(24, 32, 1, 2);
  });
  const slate = () => tex('slate', 24, 12, (c) => { c.fillStyle = '#33304f'; c.fillRect(0, 0, 24, 12); for (let y = 0; y < 12; y += 3) for (let x = (y / 3) % 2 ? 0 : 2; x < 24; x += 4) { c.fillStyle = hash(x, y) > 0.8 ? '#1c1a30' : '#4a466c'; c.fillRect(x, y, 3, 2); } });
  const towerSkin = (lit) => tex(`towerskin${lit}`, 20, 48, (c) => { c.fillStyle = '#6a5888'; c.fillRect(0, 0, 20, 48); c.fillStyle = '#564672'; for (let y = 2; y < 48; y += 3) c.fillRect(0, y, 20, 1); for (const [y, on] of [[5, true], [20, lit], [34, !lit]]) { c.fillStyle = '#2a1f40'; c.fillRect(5, y, 10, 10); c.fillStyle = on ? '#ffd04a' : '#1c1630'; c.fillRect(6, y + 1, 8, 8); c.fillStyle = '#2a1f40'; c.fillRect(9, y, 1, 10); c.fillRect(5, y + 4, 10, 1); } });
  const manor = (lit) => {
    const [t, w, dark] = [siding(lit), towerSkin(lit === 1), plain('#4a3a66')];
    const gable = (x) => ({ tex: dark, uv: [[0, 1], [0.5, 0], [1, 1]], p: [[x, 10, 8], [x, 0, 0], [x, 10, -8]] });
    return [
      ...box(dark, 3, 10, -8, 34, 30, 8, dark, t),
      gable(3), gable(34),
      quad(slate(), [1.4, 11, 9.6], [35.6, 11, 9.6], [34, -0.6, 0], [3, -0.6, 0]), quad(slate(), [1.4, 11, -9.6], [35.6, 11, -9.6], [34, -0.6, 0], [3, -0.6, 0]),
      ...box(plain('#7a4a4a'), 8, -5, -4, 11.4, 5, -1), ...box(w, 33, 2, -5.4, 45, 30, 6.4, w, w),
      ...move(spike(slate(), 0, 0, 0, 8, 13), 39, 2.4, 0.5), ...box(plain('#ffd04a'), 38.7, -13.4, 0.2, 39.3, -10, 0.8),
      ...box(plain('#3a2f58'), 1, 28.4, -9, 47, 31, 9.6),
    ];
  };
  const ghost = () => tex('ghost', 16, 20, (c) => { c.fillStyle = 'rgba(230, 245, 255, 0.6)'; c.beginPath(); c.arc(8, 8, 7.4, Math.PI, TAU); c.fill(); c.fillRect(1, 8, 14, 8); for (let i = 0; i < 4; i++) c.fillRect(1 + i * 4, 16, 2, 3); c.fillStyle = '#1c1630'; c.fillRect(4, 7, 3, 4); c.fillRect(9, 7, 3, 4); c.fillRect(7, 12, 2, 2); });
  Styles.retro.ghost = ghost;
  const manors = [];
  model('manor', { size: [48, 31], axles: [11, 37], rise: 13, top: [18, -1], nose: [46, 26], pipe: [2, 28] }, (s, bob) => {
    const lit = Math.floor(s.time * 0.8) % 3;
    manors[lit] = manors[lit] || manor(lit);
    const lean = Math.sin(Sprites.pace(s, 1.6, 9)) * (0.03 + s.speed * 0.05);
    const list = map([...manors[lit], ...head(s, 13.6, 20, 7.6)], ([x, y, z]) => [x + (30 - y) * lean, y, z]);
    for (let i = 0; i < 2; i++) {
      const a = Sprites.pace(s, 0.9, 3) + i * 3.3;
      const [x, y, z] = [24 + Math.cos(a) * 27, 4 + i * 9 + Math.sin(a * 2.3) * 3, Math.sin(a) * 17];
      const d = Math.sin(a) > 0 ? -1 : 1;
      list.push(quad(ghost(), [x - 3.6 * d, y - 5, z], [x + 3.6 * d, y - 5, z], [x + 3.6 * d, y + 4, z], [x - 3.6 * d, y + 4, z], FULL, true));
    }
    return list;
  });

  // ---------- the titan ----------
  const plate = (id, a, b, more) => tex(`plate${id}`, 24, 24, (c) => { c.fillStyle = a; c.fillRect(0, 0, 24, 24); c.fillStyle = b; c.fillRect(0, 21, 24, 3); c.fillRect(21, 0, 3, 24); c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillRect(0, 0, 24, 2); c.fillRect(0, 0, 2, 24); c.fillStyle = 'rgba(0,0,0,0.4)'; for (const [x, y] of [[3, 3], [19, 3], [3, 18], [19, 18]]) c.fillRect(x, y, 2, 2); if (more) more(c); });
  const [CREAMY, ORANGE, STEEL] = ['#f4ead0', '#f07a28', '#5a6a88'];
  const armour = () => plate('cream', CREAMY, '#c8b890');
  const hot = () => plate('orange', ORANGE, '#a84a14');
  const steel = () => plate('steel', STEEL, '#3a4660');
  // Standing on y = 0 and facing you, 60 tall, in parts, so the move can use him at full height.
  const bust = once(() => {
    const chestPlate = plate('chest', CREAMY, '#c8b890', (c) => { c.fillStyle = ORANGE; c.fillRect(0, 0, 24, 3); c.fillStyle = '#20304a'; c.fillRect(5, 5, 14, 13); c.fillStyle = '#3f6fa8'; c.fillRect(6, 6, 12, 11); });
    const visor = tex('visor', 20, 14, (c) => { c.fillStyle = CREAMY; c.fillRect(0, 0, 20, 14); c.fillStyle = '#20304a'; c.fillRect(1, 3, 18, 6); c.fillStyle = '#5affc8'; c.fillRect(3, 4, 5, 4); c.fillRect(12, 4, 5, 4); c.fillStyle = ORANGE; c.fillRect(8, 0, 4, 3); c.fillStyle = '#8a7a5a'; for (let i = 0; i < 4; i++) c.fillRect(4 + i * 3, 11, 2, 2); });
    return { chestPlate, visor };
  });
  const torso = (x, y) => { // chest and head; x is the middle, y the waist
    const { chestPlate, visor } = bust();
    const a = armour();
    return [
      ...box(steel(), x - 6, y - 3, -4, x + 6, y + 2, 4),
      ...box(a, x - 11, y - 18, -6, x + 11, y - 2, 6.4, a, chestPlate),
      ...box(hot(), x - 13, y - 19.4, -5, x + 13, y - 16, 5),
      ...box(a, x - 5.4, y - 28, -4.4, x + 5.4, y - 19.4, 5, a, visor),
      ...[-1, 1].flatMap((d) => [...box(hot(), x + d * 6 - 0.9, y - 33, -1, x + d * 6 + 0.9, y - 22, 1), ...box(plain('#ffd93a'), x + d * 2 - 0.8, y - 30.4, 3, x + d * 2 + 0.8, y - 27, 5.4)]),
    ];
  };
  const arm = (x, y, swing, fist = 1) => { // hangs from its shoulder and swings toward you
    const [s, c] = [Math.sin(swing), Math.cos(swing)];
    const list = [...box(hot(), x - 5, y - 4, -5, x + 5, y + 4, 5), ...box(steel(), x - 2.4, y + 3, -2.4, x + 2.4, y + 10, 2.4), ...box(armour(), x - 4, y + 9, -4, x + 4, y + 17, 4), ...box(hot(), x - 4.8 * fist, y + 17, -4.8 * fist, x + 4.8 * fist, y + 17 + 8 * fist, 4.8 * fist)];
    return map(list, ([a, b, z]) => [a, y + (b - y) * c - z * s, z * c + (b - y) * s]);
  };
  Object.assign(Styles.retro, { torso, arm, armour, hot, steel, plate });
  model('titan', { size: [48, 32], axles: [10, 37], rise: 12, head: [23.6, -2.6], top: [23.6, -6], nose: [46, 28], pipe: [2, 26] }, (s, bob) => {
    const swing = Math.sin(Sprites.pace(s, 2, 9));
    const y = 25 + bob;
    const treads = tex('treads', 48, 10, (c) => { stripes(c, 48, 10, '#2e2c38', '#565468', 3); c.fillStyle = '#17141f'; c.fillRect(0, 3, 48, 4); });
    return [
      ...box(steel(), 2, 25, -8, 46, 31, 8.4, plate('front', STEEL, '#3a4660', (c) => { c.fillStyle = '#fff3b0'; c.fillRect(4, 7, 6, 6); c.fillRect(14, 7, 6, 6); }), treads),
      ...box(hot(), 5, 23.4, -7, 43, 25.4, 7),
      ...torso(24, y - 1), ...arm(7, y - 14, 0.25 + swing * (0.1 + s.speed * 0.5), 0.9), ...arm(41, y - 14, 0.25 - swing * (0.1 + s.speed * 0.5), 0.9),
      ...head(s, 24, y - 6.4, 4.4),
      quad(tex('glint', 12, 10, (c) => { c.fillStyle = '#c8f0ff'; c.fillRect(8, 1, 2, 1); c.fillRect(9, 2, 1, 2); c.fillRect(1, 7, 1, 2); }), [18, y - 15.4, 8.6], [30, y - 15.4, 8.6], [30, y - 6, 8.6], [18, y - 6, 8.6]),
      ...far(32, 10, 37),
    ];
  });

  // ---------- the glitched car ----------
  const lost = () => tex('lost', 8, 8, (c) => { c.fillStyle = '#ff2ae0'; c.fillRect(0, 0, 8, 8); c.fillStyle = '#16121c'; for (let y = 0; y < 8; y += 2) for (let x = (y / 2) % 2 ? 2 : 0; x < 8; x += 4) c.fillRect(x, y, 2, 2); });
  const junk = (n) => tex(`junk${n}`, 24, 16, (c) => { const r = rng(n + 3); for (let y = 0; y < 16; y++) for (let x = 0; x < 24; x += 1 + ((r() * 3) | 0)) { c.fillStyle = ['#2affd0', '#ff2ae0', '#16121c', '#f4f4ff', '#3a5aff', '#ffe02a'][(r() * 6) | 0]; c.fillRect(x, y, 3, 1); } });
  const plainCar = once(() => {
    const paint = texture(48, 20, (c) => { c.fillStyle = '#4a7ae8'; c.fillRect(0, 0, 48, 20); c.fillStyle = '#2f55b8'; c.fillRect(0, 13, 48, 7); c.fillStyle = '#ffffff'; c.fillRect(0, 11, 48, 1); c.fillStyle = 'rgba(0,0,0,0.4)'; c.fillRect(24, 2, 1, 14); c.fillRect(27, 7, 4, 1); });
    const front = texture(20, 10, (c) => { c.fillStyle = '#4a7ae8'; c.fillRect(0, 0, 20, 10); c.fillStyle = '#fff3b0'; c.fillRect(1, 2, 4, 4); c.fillRect(15, 2, 4, 4); c.fillStyle = '#16121c'; c.fillRect(6, 4, 8, 3); });
    return [
      ...box(plain('#4a7ae8'), 0.6, 8, -8, 14, 16.4, 8, plain('#4a7ae8'), paint), ...box(plain('#4a7ae8'), 14, 8, -8, 30, 16.4, 8, plain('#4a7ae8'), paint), ...box(plain('#4a7ae8'), 30, 9, -8, 45, 16.4, 8, front, paint),
      ...slab(plain('#4a7ae8'), plain('#6a94f4'), [[5, 8.2], [9, 0.6], [12, 0.6], [11, 8.2]], -6.8, 6.8),
      ...slab(plain('#4a7ae8'), plain('#6a94f4'), [[9, 1.6], [9, 0], [27, 0], [28, 1.6]], -6.8, 6.8),
      quad(GLASS(), [27, 1, 6.6], [27, 1, -6.6], [33, 8.6, -7.2], [33, 8.6, 7.2]),
      ...far(18, 9.5, 35.5),
    ];
  });
  // How broken it is right now, from 0 to 1. Comes in bursts.
  const fault = (s) => { const beat = Math.floor(s.time * 7); return hash(Math.floor(s.time / 1.7), 9) > 0.45 && s.time % 1.7 < 0.55 ? 0.4 + hash(beat, 1) * 0.6 : 0.08 + s.speed * 0.3 * hash(beat, 2); };
  Object.assign(Styles.retro, { lost, junk, fault });
  model('glitch', { size: [46, 18], axles: [9, 35], rise: 5, jut: 8, top: [17, -2], nose: [44, 12], pipe: [0, 14], eye: (s) => ({ wide: 1 + fault(s) * 0.06 }) }, (s) => {
    const beat = Math.floor(s.time * 7);
    const bad = fault(s);
    const out = plainCar().map((q, i) => {
      const n = hash(i, 17);
      const t = n > 0.84 ? lost() : hash(i, beat) < bad * 0.34 ? junk((i + beat) % 5) : q.tex;
      return { ...q, tex: t, glow: q.glow || t !== q.tex, p: q.p.map(([x, y, z], j) => {
        const loose = hash(i * 7 + j, beat) < bad * 0.09; // this corner has forgotten where it lives
        const off = x < 15 ? -1.6 - bad * 5 : 0; // the back never quite finished loading
        return loose ? [x + (hash(j, beat) - 0.5) * 34, y - hash(i, beat) * 15, z] : [x + off * 0.4, y + off * 0.5, z];
      }) };
    });
    const h = head(s, 18 + (bad > 0.5 ? 3 : 0), 7.8 - bad * 3);
    if (bad > 0.4) h.push(...head(s, 30, 5 - bad * 6, -4));
    return [...out, ...h, ...Array.from({ length: 5 }, (_, i) => { const a = s.time * (1 + i * 0.2) + i * 1.3; return box(i % 2 ? lost() : junk(i), 6 + i * 8, -3 + Math.sin(a) * 3 - i % 2 * 3, -6 + i * 3, 7.6 + i * 8, -1.4 + Math.sin(a) * 3 - i % 2 * 3, -4.4 + i * 3); }).flat()];
  });
})();
