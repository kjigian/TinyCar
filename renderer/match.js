// Pixel parts on a car that isn't made of pixels. A donut wheel on a clay car should be a clay donut, so any
// pixel part is given smooth edges and then made again out of whatever the car is made of.
// It is slow, so every picture is kept, and only a little of it happens per frame.
const Match = (() => {
  const { STYLES, tools, sculpt } = Styles;
  const { hash, noise } = tools;
  const M = 6; // how much finer than the pixels the smooth version is worked out
  const PAD = 3; // spare room around it, for edges and shadows
  const light = (r, g, b) => (r * 0.3 + g * 0.59 + b * 0.11) / 255;
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));

  // Every colour is spread out a little, and each spot goes to the colour that is strongest there. That rounds
  // the corners off without blurring anything together. `lined` keeps the dark outline; clay, stone and glass
  // don't have one, so theirs takes on the colour next to it.
  function smooth(img, lined) {
    const w = img.width + PAD * 2;
    const h = img.height + PAD * 2;
    const c = Sprites.canvas(w, h);
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, PAD, PAD);
    const { data } = g.getImageData(0, 0, w, h);
    const at = (x, y) => (y * w + x) * 4;
    const cells = [];
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = at(x, y);
        if (data[i + 3] < 12) continue;
        let color = [data[i], data[i + 1], data[i + 2]];
        const edge = [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)].some((j) => data[j + 3] < 12);
        if (!lined && edge && light(...color) < 0.3) {
          const near = [];
          for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) {
            const j = at(x + p, y + q);
            if (data[j + 3] > 200 && light(data[j], data[j + 1], data[j + 2]) > 0.2) near.push([data[j], data[j + 1], data[j + 2]]);
          }
          if (near.length) color = near.sort((a, b) => near.filter((n) => `${n}` === `${b}`).length - near.filter((n) => `${n}` === `${a}`).length)[0];
        }
        cells.push({ x, y, color, alpha: data[i + 3] / 255 });
      }
    }
    // Art with lots of close shades is rounded to fewer, or this would take all day.
    let step = 1;
    const name = (color) => color.map((v) => Math.round(v / step)).join();
    while (new Set(cells.map((o) => name(o.color))).size > 18) step = step === 1 ? 12 : step * 1.6;
    const groups = new Map();
    for (const o of cells) {
      const id = name(o.color);
      if (!groups.has(id)) groups.set(id, { color: o.color, list: [] });
      groups.get(id).list.push(o);
    }

    const W = w * M;
    const H = h * M;
    const cover = new Float32Array(W * H);
    const solid = new Float32Array(W * H);
    const sum = new Float32Array(W * H);
    const best = new Float32Array(W * H);
    const rgb = new Float32Array(W * H * 3);
    for (const { color, list } of groups.values()) {
      const spots = new Float32Array(W * H);
      let opaque = 0;
      for (const { x, y, alpha } of list) {
        opaque += alpha / list.length;
        for (let j = y * M; j < (y + 1) * M; j++) spots.fill(1, j * W + x * M, j * W + (x + 1) * M);
      }
      const soft = Styles.blurred(spots, W, H, M / 2);
      for (let i = 0; i < soft.length; i++) {
        const v = soft[i];
        if (v < 0.01) continue;
        cover[i] += v;
        solid[i] += v * opaque;
        const v2 = v * v;
        const p = v2 * v2 * v2;
        sum[i] += p;
        if (v > best[i]) best[i] = v;
        rgb[i * 3] += color[0] * p;
        rgb[i * 3 + 1] += color[1] * p;
        rgb[i * 3 + 2] += color[2] * p;
      }
    }
    const ring = circle(img, data, at);
    const flat = Sprites.canvas(W, H);
    const mask = Sprites.canvas(W, H);
    const a = flat.getContext('2d').createImageData(W, H);
    const b = mask.getContext('2d').createImageData(W, H);
    for (let i = 0; i < cover.length; i++) {
      if (!sum[i]) continue;
      let shape = clamp01((cover[i] - 0.5) * 5 + 0.5);
      if (ring) { // a wheel that was as round as pixels get is now properly round
        const away = Math.hypot((i % W) + 0.5 - (PAD + img.width / 2) * M, Math.floor(i / W) + 0.5 - (PAD + img.height / 2) * M);
        shape = away > ring * M - 4 ? clamp01(ring * M - away + 0.5) : shape;
      }
      solid[i] /= cover[i];
      best[i] /= cover[i];
      for (let n = 0; n < 3; n++) {
        rgb[i * 3 + n] /= sum[i];
        a.data[i * 4 + n] = rgb[i * 3 + n];
      }
      a.data[i * 4 + 3] = shape * solid[i] * 255;
      b.data[i * 4 + 3] = shape * 255;
    }
    flat.getContext('2d').putImageData(a, 0, 0);
    mask.getContext('2d').putImageData(b, 0, 0);
    const spot = (x, y) => Math.min(H - 1, Math.max(0, Math.round((y + PAD) * M))) * W + Math.min(W - 1, Math.max(0, Math.round((x + PAD) * M)));
    return { w: img.width, h: img.height, flat, mask, rgb, solid, best, spot, shape: (i) => b.data[i * 4 + 3] / 255 };
  }

  // The radius of a round thing, or 0 if it isn't one.
  function circle(img, data, at) {
    if (img.width !== img.height || img.width < 7) return 0;
    const n = img.width;
    const full = n / 2;
    let wrong = 0;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const away = Math.hypot(x + 0.5 - full, y + 0.5 - full);
        const there = data[at(x + PAD, y + PAD) + 3] > 100;
        if (there ? away > full + 0.45 : away < full - 0.75) wrong += 1;
      }
    }
    return wrong > n / 6 ? 0 : full;
  }

  // Lay one of those canvases down in art pixels.
  const put = (g, s, c, dx = 0, dy = 0) => g.drawImage(c, dx - PAD, dy - PAD, s.w + PAD * 2, s.h + PAD * 2);
  const plain = (c, color) => {
    const t = Sprites.canvas(c.width, c.height);
    const g = t.getContext('2d');
    g.fillStyle = color;
    g.fillRect(0, 0, t.width, t.height);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(c, 0, 0);
    return t;
  };
  // The white edge that manga and comic cars have, so ink still reads over a dark window.
  function sticker(g, s, wide) {
    const white = plain(s.mask, '#ffffff');
    for (let i = 0; i < 16; i++) put(g, s, white, Math.cos((i / 8) * Math.PI) * wide, Math.sin((i / 8) * Math.PI) * wide);
  }
  // Even dots, with a size that depends on what is under each one.
  function dots(g, s, gap, size, color) {
    g.fillStyle = color;
    g.beginPath();
    for (let y = -1, row = 0; y <= s.h + 1; y += gap / 2, row++) {
      for (let x = -1 + ((row % 2) * gap) / 2; x <= s.w + 1; x += gap) {
        const i = s.spot(x, y);
        const r = size(s.rgb[i * 3], s.rgb[i * 3 + 1], s.rgb[i * 3 + 2], x, y);
        if (r < 0.06) continue;
        g.moveTo(x + r, y);
        g.arc(x, y, r, 0, Math.PI * 2);
      }
    }
    g.fill();
  }
  const only = (g, s, draw) => {
    const t = Sprites.canvas(g.canvas.width, g.canvas.height);
    const q = t.getContext('2d');
    q.setTransform(g.getTransform());
    draw(q);
    q.globalCompositeOperation = 'destination-in';
    put(q, s, s.flat);
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(t, 0, 0);
    g.restore();
  };

  // Relief: the shape of the whole thing, plus a groove wherever two colours meet.
  function relief(g, s, o) {
    const groove = o.groove || 0;
    sculpt(g, (q) => put(q, s, s.mask), [0, 0, s.w, s.h], {
      ...o,
      bump: (x, y) => s.best[s.spot(x, y)] * groove + (o.rough ? o.rough(x, y) : 0),
      paint(x, y, out, nx, ny, nz) {
        const i = s.spot(x, y);
        out[3] = s.solid[i];
        o.color(out, s.rgb[i * 3], s.rgb[i * 3 + 1], s.rgb[i * 3 + 2], x, y, nx, ny, nz);
      },
    });
  }

  // Walks round the outside of the biggest thing above `level`, and gives back every step.
  function around(map, W, H, level) {
    const WAYS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
    const on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && map[y * W + x] > level;
    const done = new Uint8Array(W * H);
    let best = [];
    for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x++) {
      if (!on(x, y) || on(x - 1, y) || done[y * W + x]) continue;
      const line = [[x, y]];
      let [cx, cy, way] = [x, y, 6];
      for (let n = 0; n < 6000; n++) {
        let turn = 0;
        for (; turn < 8; turn++) { const [dx, dy] = WAYS[(way + 6 + turn) % 8]; if (on(cx + dx, cy + dy)) break; }
        if (turn === 8) break;
        way = (way + 6 + turn) % 8;
        cx += WAYS[way][0];
        cy += WAYS[way][1];
        done[cy * W + cx] = 1;
        line.push([cx, cy]);
        if (cx === x && cy === y) break;
      }
      if (line.length > best.length) best = line;
    }
    return best;
  }

  const MADE = {
    clay(g, s) {
      const small = Math.min(s.w, s.h);
      relief(g, s, {
        round: Math.min(1.7, small * 0.3), dome: Math.min(2.4, small * 0.22), dark: 0.42, wrap: 0.35, gloss: 0.2, shine: 12, groove: 1.1,
        rough: (x, y) => (noise(x * 0.5 + 7, y * 0.5) - 0.5) * 0.9 + (noise(x * 1.7 + 3, y * 1.7) - 0.5) * 0.22,
        color(out, r, gr, b, x, y) {
          const streak = (noise(x * 0.5, y * 1.4) - 0.5) * 22 + (hash(Math.floor(x * 7), Math.floor(y * 7)) - 0.5) * 9;
          const lift = light(r, gr, b) < 0.25 ? 18 : 0; // black clay is really dark brown
          out[0] = mix(r, 235, 0.05) + streak + lift;
          out[1] = mix(gr, 215, 0.05) + streak + lift * 0.85;
          out[2] = mix(b, 190, 0.05) + streak + lift * 0.9;
        },
      });
    },
    marble(g, s) {
      const small = Math.min(s.w, s.h);
      relief(g, s, {
        round: Math.min(1.3, small * 0.28), dome: Math.min(2, small * 0.22), dark: 0.46, wrap: 0.35, gloss: 0.42, shine: 34, warm: 0.3, groove: 1.3,
        shadowColor: 'rgba(30, 34, 60, 0.45)',
        color(out, r, gr, b, x, y, nx, ny) {
          const top = Math.max(r, gr, b);
          const rich = top ? (top - Math.min(r, gr, b)) / top : 0;
          const l = light(r, gr, b);
          if (r > 170 && r >= gr && gr > b * 1.35 && gr > r * 0.52 && rich > 0.45) { // yellow and orange are gold leaf
            const sky = 0.76 + 0.36 * Math.sin(ny * 5 + nx * 2);
            out[0] = 255 * sky;
            out[1] = mix(170, 205, l) * sky;
            out[2] = mix(50, 96, l) * sky;
            return;
          }
          // Everything else is stone, with only a breath of its old paint left on it.
          const along = x * 0.2 - y * 0.3 + noise(x * 0.16, y * 0.16) * 5;
          const vein = (1 - Math.abs(noise(along + 11, 3) * 2 - 1)) ** 10 * 0.6;
          const deep = clamp01((0.62 - l) * 1.9) * (rich > 0.42 ? 0.4 : 0.92);
          const hue = [r, gr, b].map((v) => (top ? (v / top) * 235 : 60));
          const stone = [244, 241, 235].map((v, n) => mix(v, [88, 90, 106][n], Math.min(0.9, deep + vein)));
          for (let n = 0; n < 3; n++) out[n] = mix(stone[n], hue[n], rich * 0.34);
        },
      });
    },
    aero(g, s) {
      const small = Math.min(s.w, s.h);
      relief(g, s, {
        round: Math.min(2.4, small * 0.36), dome: Math.min(3, small * 0.3), dark: 0.66, wrap: 0.5, gloss: 1, shine: 50, groove: 0.7,
        shadowColor: 'rgba(0, 60, 120, 0.5)',
        color(out, r, gr, b, x, y, nx, ny, nz) {
          const l = light(r, gr, b) * 255;
          const t = clamp01(y / s.h);
          const c = [r, gr, b].map((v) => mix(l, v, 1.22) * mix(1.08, 0.94, t) + (l < 60 ? 34 : 8)); // brighter than life
          if (l < 60) c[2] += 16;
          const shine = ny < -0.12 ? clamp01(0.2 - ny * 0.6) : 0;
          const rim = Math.max(0, 0.55 - nz) * 0.9;
          for (let n = 0; n < 3; n++) out[n] = mix(mix(c[n], 255, shine), 255, rim);
        },
      });
    },
    leaded(g, s) {
      // Every patch of colour is its own pane, with lead where they meet.
      only(g, s, (q) => {
        const { width: W, height: H } = s.flat;
        const t = Sprites.canvas(W, H);
        const img = t.getContext('2d').createImageData(W, H);
        const shape = s.mask.getContext('2d').getImageData(0, 0, W, H).data;
        const deep = Styles.blurred(Float32Array.from({ length: W * H }, (_, i) => shape[i * 4 + 3] / 255), W, H, M * 0.7);
        const dim = Float32Array.from({ length: W * H }, (_, i) => (shape[i * 4 + 3] > 20 && light(s.rgb[i * 3], s.rgb[i * 3 + 1], s.rgb[i * 3 + 2]) < 0.2 ? 1 : 0));
        const thick = Styles.blurred(dim, W, H, M * 0.7); // a dark line is lead, a dark patch is dark glass
        for (let i = 0; i < W * H; i++) {
          const [x, y] = [i % W, Math.floor(i / W)];
          const c = [s.rgb[i * 3], s.rgb[i * 3 + 1], s.rgb[i * 3 + 2]];
          let l = light(...c) * 255;
          if (dim[i] && thick[i] > 0.72) { // a black hat is really very dark violet glass
            c.splice(0, 3, 78, 58, 128);
            l = 68;
          }
          const inner = clamp01((s.best[i] - 0.5) * 2); // 1 in the middle of a pane, 0 on the lead
          const isLead = l < 52 ? 1 : Math.max(clamp01((0.2 - inner) * 8), clamp01((0.84 - deep[i]) * 9));
          const streak = (noise(x * 0.05 + noise(x * 0.03, y * 0.03) * 4, y * 0.16) - 0.5) * 70;
          const lit = 0.74 + inner * 0.42;
          const shine = noise(x * 0.2, y * 0.2) * 26;
          for (let n = 0; n < 3; n++) img.data[i * 4 + n] = mix((mix(l, c[n], 1.4) + 8) * lit + streak, [35, 34, 44][n] + shine, isLead);
          img.data[i * 4 + 3] = 255;
        }
        t.getContext('2d').putImageData(img, 0, 0);
        put(q, s, t);
      });
    },
    paper(g, s) {
      // Each colour is its own sheet, creased into triangles that catch the light differently.
      only(g, s, (q) => {
        const { width: W, height: H } = s.flat;
        const t = Sprites.canvas(W, H);
        const img = t.getContext('2d').createImageData(W, H);
        const shape = s.mask.getContext('2d').getImageData(0, 0, W, H).data;
        const deep = Styles.blurred(Float32Array.from({ length: W * H }, (_, i) => shape[i * 4 + 3] / 255), W, H, M * 0.5);
        const cell = Math.min(5, Math.max(2.6, Math.min(s.w, s.h) * 0.36)) * M;
        const skew = 0.5774;
        for (let i = 0; i < W * H; i++) {
          const [x, y] = [i % W, Math.floor(i / W)];
          // Which triangle, and how far from its nearest edge.
          const v = y / (cell * 0.866);
          const u = (x - y * skew) / cell;
          const [iu, iv] = [Math.floor(u), Math.floor(v)];
          const [fu, fv] = [u - iu, v - iv];
          const upper = fu + fv > 1;
          const near = Math.min(fu, fv, 1 - fu, 1 - fv, Math.abs(fu + fv - 1) * 0.7) * cell;
          const tone = 0.84 + hash(iu * 2 + (upper ? 1 : 0), iv + 3) * 0.3 + (upper ? 0.05 : -0.05);
          const crease = clamp01(1.1 - near) * 26;
          const cut = clamp01((0.66 - s.best[i]) * 5) * 0.34 + clamp01((0.78 - deep[i]) * 5) * 0.5; // edges of sheets, and the rim
          const fibre = (noise(x * 0.9, y * 0.22) - 0.5) * 13;
          for (let n = 0; n < 3; n++) img.data[i * 4 + n] = mix((mix(s.rgb[i * 3 + n], 250, 0.06) + 10) * tone + crease + fibre, [54, 30, 44][n], cut);
          img.data[i * 4 + 3] = 255;
        }
        t.getContext('2d').putImageData(img, 0, 0);
        put(q, s, t);
      });
    },
    print(g, s) {
      // Paper cut to shape, inks from the period, colours a little out of register, and a carved line on top.
      const sheet = plain(s.mask, '#f3e8cf');
      for (let i = 0; i < 16; i++) put(g, s, sheet, Math.cos((i / 8) * Math.PI) * 0.72, Math.sin((i / 8) * Math.PI) * 0.72);
      const line = plain(s.mask, '#231f26');
      for (let i = 0; i < 12; i++) put(g, s, line, Math.cos((i / 6) * Math.PI) * 0.26 + 0.06, Math.sin((i / 6) * Math.PI) * 0.26 + 0.1);
      only(g, s, (q) => {
        const { width: W, height: H } = s.flat;
        const t = Sprites.canvas(W, H);
        const img = t.getContext('2d').createImageData(W, H);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
          const i = y * W + x;
          const j = Math.min(H - 1, Math.max(0, y - 1)) * W + Math.max(0, x - 2); // the colour block slipped
          const c = [s.rgb[j * 3], s.rgb[j * 3 + 1], s.rgb[j * 3 + 2]];
          const l = light(...c);
          const wiped = 1 - 0.3 * clamp01((y / H - 0.35) * 1.5);
          const wood = 1 + (Math.sin(y * 1.1 + noise(x * 0.04, y * 0.09) * 7) * 0.035 + (hash(x, y) - 0.5) * 0.06);
          const edge = clamp01((0.6 - s.best[i]) * 7) * (s.w * s.h < 90 ? 0.4 : 0.85);
          for (let n = 0; n < 3; n++) {
            const soft = mix(c[n], [243, 232, 207][n], l > 0.85 ? 0.75 : 0.2) * (l < 0.2 ? 1 : 0.94);
            img.data[i * 4 + n] = mix(soft * wiped * wood, [35, 31, 38][n], edge);
          }
          img.data[i * 4 + 3] = 255;
        }
        t.getContext('2d').putImageData(img, 0, 0);
        put(q, s, t);
      });
    },
    foil(g, s) {
      // Blown up like everything else, with the colours printed on.
      const mean = [0, 0, 0, 0];
      for (let i = 0; i < s.solid.length; i += 7) if (s.shape(i) > 0.9) { for (let n = 0; n < 3; n++) mean[n] += s.rgb[i * 3 + n]; mean[3] += 1; }
      const rim = `#${mean.slice(0, 3).map((v) => Math.round(mix(v / Math.max(1, mean[3]), 215, 0.35)).toString(16).padStart(2, '0')).join('')}`;
      const small = Math.min(1, Math.min(s.w, s.h) / 14);
      Styles.foil.foil(g, (q) => put(q, s, plain(s.mask, '#ffffff')), rim, { seam: 0.35 + small * 0.2, puff: small, wrinkle: 0.3 + small * 0.2, print: (q) => put(q, s, s.flat) });
    },
    chalk(g, s) {
      // Slate cut to shape, each colour rubbed on, and a white line round everything.
      const board = plain(s.mask, '#2c3d3a');
      for (let i = 0; i < 12; i++) put(g, s, board, Math.cos((i / 6) * Math.PI) * 0.75, Math.sin((i / 6) * Math.PI) * 0.75);
      const chalked = plain(s.mask, '#f7f6ee');
      for (let i = 0; i < 12; i++) put(g, s, chalked, Math.cos((i / 6) * Math.PI) * 0.22, Math.sin((i / 6) * Math.PI) * 0.22);
      only(g, s, (q) => {
        const { width: W, height: H } = s.flat;
        const t = Sprites.canvas(W, H);
        const img = t.getContext('2d').createImageData(W, H);
        const shape = s.mask.getContext('2d').getImageData(0, 0, W, H).data;
        const deep = Styles.blurred(Float32Array.from({ length: W * H }, (_, i) => shape[i * 4 + 3] / 255), W, H, M * 0.5);
        for (let i = 0; i < W * H; i++) {
          const [x, y] = [i % W, Math.floor(i / W)];
          const c = [s.rgb[i * 3], s.rgb[i * 3 + 1], s.rgb[i * 3 + 2]];
          const l = clamp01(light(...c));
          const grain = hash(x, y) * 0.5 + noise(x * 0.35, y * 0.35) * 0.5;
          const stroke = 0.75 + 0.25 * Math.sin((x * 0.8 + y) * 0.42 + noise(x * 0.07, y * 0.07) * 5);
          const much = clamp01((0.1 + clamp01(l * 1.5) * 0.95) * stroke * (grain > 0.27 ? 1 : 0.45));
          // White where it starts, and a thinner white where one colour meets another.
          const edge = Math.max(clamp01((0.8 - deep[i]) * 6), clamp01((0.62 - s.best[i]) * 6) * 0.55) * (grain > 0.24 ? 1 : 0.4);
          for (let n = 0; n < 3; n++) img.data[i * 4 + n] = mix(mix([44, 61, 58][n], mix(c[n], 255, 0.2), much), [247, 246, 238][n], edge);
          img.data[i * 4 + 3] = 255;
        }
        t.getContext('2d').putImageData(img, 0, 0);
        put(q, s, t);
      });
    },
    toon(g, s) {
      // Four tones of film, a heavy ink line, and a shine top left.
      sticker(g, s, 0.9);
      const line = plain(s.mask, '#17141a');
      for (let i = 0; i < 12; i++) put(g, s, line, Math.cos((i / 6) * Math.PI) * 0.34, Math.sin((i / 6) * Math.PI) * 0.34);
      only(g, s, (q) => {
        const { width: W, height: H } = s.flat;
        const t = Sprites.canvas(W, H);
        const img = t.getContext('2d').createImageData(W, H);
        const shape = s.mask.getContext('2d').getImageData(0, 0, W, H).data;
        const deep = Styles.blurred(Float32Array.from({ length: W * H }, (_, i) => shape[i * 4 + 3] / 255), W, H, M * 1.3);
        const TONES = [[26, 23, 29], [92, 87, 84], [160, 153, 143], [216, 209, 194], [252, 247, 234]];
        // Film saw red as dark and blue as pale. Then each part gets the full range, or a mint wheel is just a white one.
        const seen = Float32Array.from({ length: W * H }, (_, i) => clamp01((s.rgb[i * 3] * 0.2 + s.rgb[i * 3 + 1] * 0.6 + s.rgb[i * 3 + 2] * 0.2) / 255));
        const order = [];
        for (let i = 0; i < W * H; i += 5) if (shape[i * 4 + 3] > 200 && seen[i] > 0.15) order.push(seen[i]);
        order.sort((a, b) => a - b);
        const below = (v) => { let [a, b] = [0, order.length]; while (a < b) { const m = (a + b) >> 1; if (order[m] < v - 0.004) a = m + 1; else b = m; } return a / Math.max(1, order.length); };
        const rank = Float32Array.from({ length: 256 }, (_, v) => below(v / 255));
        for (let i = 0; i < W * H; i++) {
          const plainly = clamp01((seen[i] - 0.14) / 0.76);
          const l = clamp01(seen[i] < 0.15 ? 0 : plainly * 0.6 + (0.12 + rank[Math.round(seen[i] * 255)] * 0.95) * 0.4) * 4;
          const join = clamp01((0.6 - s.best[i]) * 7) * (s.w * s.h < 90 ? 0.3 : 0.8); // a line of ink where two colours meet
          const n = Math.min(3, Math.floor(l));
          const f = clamp01((l - n - 0.5) * 5 + 0.5); // steps, with the corners rubbed off
          const y = Math.floor(i / W) / H;
          const spray = l < 0.6 ? 1 : 1 - clamp01((0.94 - deep[i]) * 1.1) * 0.5 * clamp01(y * 1.7 - 0.2);
          for (let c = 0; c < 3; c++) img.data[i * 4 + c] = mix(mix(TONES[n][c], TONES[n + 1][c], f) * spray, [26, 23, 29][c], join);
          img.data[i * 4 + 3] = 255;
        }
        t.getContext('2d').putImageData(img, 0, 0);
        put(q, s, t);
      });
    },
    felt(g, s) {
      // Every patch of colour is cut from its own felt and sewn down along its edge.
      const tint = Sprites.canvas(s.flat.width, s.flat.height);
      {
        const q = tint.getContext('2d');
        q.drawImage(s.flat, 0, 0);
        q.globalCompositeOperation = 'source-atop';
        q.fillStyle = 'rgba(40, 14, 40, 0.42)';
        q.fillRect(0, 0, tint.width, tint.height);
      }
      for (let i = 0; i < 12; i++) put(g, s, tint, Math.cos((i / 6) * Math.PI) * 0.3, Math.sin((i / 6) * Math.PI) * 0.3 + 0.1);
      // Loose fibres round the outside, in the colour of whatever they came off.
      const { width: W, height: H } = s.flat;
      const on = s.mask.getContext('2d').getImageData(0, 0, W, H).data;
      g.lineCap = 'round';
      g.lineWidth = 0.13;
      for (let y = 1; y < H - 1; y += 2) for (let x = 1; x < W - 1; x += 2) {
        const i = y * W + x;
        if (on[i * 4 + 3] < 128) continue;
        const [gx, gy] = [on[(i - 1) * 4 + 3] - on[(i + 1) * 4 + 3], on[(i - W) * 4 + 3] - on[(i + W) * 4 + 3]];
        const far = Math.hypot(gx, gy);
        if (far < 60) continue;
        const r = hash(x, y);
        const [px, py] = [x / M - PAD, y / M - PAD];
        const l = 0.35 + r * 0.6;
        g.strokeStyle = `rgba(${[0, 1, 2].map((n) => Math.round(mix(s.rgb[i * 3 + n], 255, r * 0.25))).join()}, 0.75)`;
        g.beginPath();
        g.moveTo(px, py);
        g.lineTo(px - (gx / far) * l * -1 + (r - 0.5) * 0.7, py - (gy / far) * l * -1 + (hash(y, x) - 0.5) * 0.7);
        g.stroke();
      }
      only(g, s, (q) => {
        const t = Sprites.canvas(W, H);
        const img = t.getContext('2d').createImageData(W, H);
        const deep = Styles.blurred(Float32Array.from({ length: W * H }, (_, i) => on[i * 4 + 3] / 255), W, H, M * 0.7);
        for (let i = 0; i < W * H; i++) {
          const [x, y] = [i % W, Math.floor(i / W)];
          const inner = clamp01((s.best[i] - 0.5) * 2);
          const seam = clamp01((0.34 - inner) * 4) * 0.34 + clamp01((0.86 - deep[i]) * 3) * 0.32;
          const lit = 0.88 + inner * 0.16 - (y / H - 0.5) * 0.24;
          const speck = (noise(x * 0.75, y * 0.75) - 0.5) * 24 + (noise(x * 0.24 + 9, y * 0.24) - 0.5) * 16;
          const c = [s.rgb[i * 3], s.rgb[i * 3 + 1], s.rgb[i * 3 + 2]];
          const up = light(...c) < 0.2 ? 26 : 6; // black felt is never quite black
          for (let n = 0; n < 3; n++) img.data[i * 4 + n] = mix((c[n] + up) * lit + speck, [44, 20, 44][n], seam);
          img.data[i * 4 + 3] = 255;
        }
        t.getContext('2d').putImageData(img, 0, 0);
        put(q, s, t);
        q.fillStyle = Styles.felt.wool(q, q.getTransform().a);
        q.fillRect(-1, -1, s.w + 2, s.h + 2);
      });
      // Running stitches, just inside the outline, if there's room for any.
      if (Math.min(s.w, s.h) < 6) return;
      const room = Styles.blurred(Float32Array.from({ length: W * H }, (_, i) => (on[i * 4 + 3] > 128 ? 1 : 0)), W, H, M * 0.95);
      const line = around(room, W, H, 0.93);
      const long = M * 1.05;
      let [run, from] = [0, 0];
      for (let i = 1, n = 0; i < line.length; i++) {
        run += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
        if (run < (n % 2 ? long * 0.75 : long)) continue;
        if (n % 2 === 0) Styles.felt.tick(g, line[from][0] / M - PAD, line[from][1] / M - PAD, line[i][0] / M - PAD, line[i][1] / M - PAD, undefined, 0.36);
        [run, from, n] = [0, i, n + 1];
      }
    },
    retro(g, s) {
      // The picture as a texture on a thin slab, seen from the same angle as the car.
      const { width: W, height: H } = s.flat;
      const n = Math.max(1, Math.round(g.getTransform().a / 2.2)) / g.getTransform().a; // one fat pixel
      const deep = Math.min(4, Math.max(1.6, Math.min(s.w, s.h) * 0.3));
      const [w, h] = [Math.ceil((s.w + PAD * 2) / n), Math.ceil((s.h + PAD * 2) / n)];
      const low = (dim, dither) => {
        const c = Sprites.canvas(w, h);
        const img = c.getContext('2d').createImageData(w, h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const i = s.spot((x + 0.5) * n - PAD, (y + 0.5) * n - PAD);
          if (s.solid[i] < 0.35 || s.shape(i) < 0.5) continue;
          const d = dither ? ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 24 : 0;
          const lit = dim * (dither ? 1.1 - (y / h) * 0.22 : 1);
          for (let q = 0; q < 3; q++) img.data[(y * w + x) * 4 + q] = Math.round((s.rgb[i * 3 + q] * lit + (dither ? 8 : 4) + d) / 17) * 17;
          img.data[(y * w + x) * 4 + 3] = 255;
        }
        c.getContext('2d').putImageData(img, 0, 0);
        return c;
      };
      const [side, front] = [low(0.52, false), low(1, true)];
      g.imageSmoothingEnabled = false;
      const steps = Math.ceil(deep / n);
      for (let i = steps; i > 0; i--) g.drawImage(side, Math.round(i * 0.46) * n - PAD, -Math.round(i * 0.24) * n - PAD, w * n, h * n);
      g.drawImage(front, -PAD, -PAD, w * n, h * n);
      g.imageSmoothingEnabled = true;
    },
    manga(g, s) {
      sticker(g, s, 0.75);
      only(g, s, (q) => {
        // White paper, and black where it was dark. Everything between is dots.
        const { width: W, height: H } = s.flat;
        const t = Sprites.canvas(W, H);
        const img = t.getContext('2d').createImageData(W, H);
        for (let i = 0; i < W * H; i++) {
          const l = light(s.rgb[i * 3], s.rgb[i * 3 + 1], s.rgb[i * 3 + 2]);
          const v = mix(20, 255, clamp01((l - 0.27) * 9));
          img.data.set([v, v * 0.995, Math.min(255, v + 6), 255], i * 4);
        }
        t.getContext('2d').putImageData(img, 0, 0);
        put(q, s, t);
        dots(q, s, 0.95, (r, gr, b, x, y) => {
          const l = light(r, gr, b);
          return l < 0.3 ? 0 : l > 0.8 ? clamp01(y / s.h - 0.6) * 0.42 : 0.12 + (0.8 - l) * 0.5;
        }, '#14121c');
      });
    },
    comic(g, s) {
      sticker(g, s, 0.75);
      only(g, s, (q) => {
        const { width: W, height: H } = s.flat;
        const t = Sprites.canvas(W, H);
        const img = t.getContext('2d').createImageData(W, H);
        for (let i = 0; i < W * H; i++) {
          const c = [s.rgb[i * 3], s.rgb[i * 3 + 1], s.rgb[i * 3 + 2]];
          const l = light(...c) * 255;
          // Four inks, so a few strong flat colours.
          for (let n = 0; n < 3; n++) img.data[i * 4 + n] = l < 62 ? [20, 18, 28][n] : Math.round(clamp01(mix(l, c[n], 1.3) / 255) * 6) * 42.5;
          img.data[i * 4 + 3] = 255;
        }
        t.getContext('2d').putImageData(img, 0, 0);
        put(q, s, t);
        dots(q, s, 1.6, (r, gr, b, x, y) => (light(r, gr, b) < 0.27 ? 0 : clamp01((x / s.w) * 0.35 + (y / s.h) * 0.95 - 0.5) * 0.85), 'rgba(28, 40, 120, 0.42)');
      });
    },
  };

  const shapes = new WeakMap(); // art -> its smooth version, with and without the outline
  const made = new WeakMap(); // art -> style -> the finished picture at the size last asked for
  const last = new Map(); // what a part looked like a moment ago, for when there's no time to make the next picture
  let spent = 0;
  let tick = -1;
  const LIMIT = 9; // ms per frame

  // `slot` says whose picture this is, so an animated part can hold its last pose while the next is being made.
  function art(img, style, unit, slot) {
    const k = Math.min(8, Math.max(2, Math.ceil(unit)));
    if (!made.has(img)) made.set(img, {});
    const mine = made.get(img);
    const id = slot === 'bit' ? null : `${slot}.${style}`; // loose bits come in all sorts, so there's no last pose to hold
    if (!mine[style] || mine[style].k !== k) {
      const now = performance.now();
      if (now - tick > 14) {
        tick = now;
        spent = 0;
      }
      const old = id && last.get(id);
      if (spent > LIMIT && old && old.k === k && old.w === img.width && old.h === img.height) return old;
      const lined = STYLES[style].lined ?? (!STYLES[style].sculpted && style !== 'leaded' && style !== 'paper' && style !== 'retro' && style !== 'felt' && style !== 'chalk' && style !== 'print'); // their edges are thinner than a pixel, so they're added later
      if (!shapes.has(img)) shapes.set(img, {});
      const s = (shapes.get(img)[lined] = shapes.get(img)[lined] || smooth(img, lined));
      const c = Sprites.canvas((img.width + PAD * 2) * k, (img.height + PAD * 2) * k);
      const g = c.getContext('2d');
      g.setTransform(k, 0, 0, k, PAD * k, PAD * k);
      g.imageSmoothingQuality = 'high';
      if (MADE[style]) MADE[style](g, s);
      else STYLES[style].remake(g, s, { put, plain, only, PAD, M }); // the newer styles bring their own
      Object.assign(c, { k, w: img.width, h: img.height });
      mine[style] = c;
      spent += performance.now() - now;
    }
    if (last.size > 200) last.clear();
    if (id) last.set(id, mine[style]);
    return mine[style];
  }

  // Draw it with its top left corner at x, y. `unit` is canvas pixels per art pixel.
  function stamp(g, img, style, x, y, unit, slot) {
    const c = art(img, style, unit, slot);
    const before = g.imageSmoothingEnabled;
    g.imageSmoothingEnabled = true;
    g.drawImage(c, x - PAD * unit, y - PAD * unit, (c.width / c.k) * unit, (c.height / c.k) * unit);
    g.imageSmoothingEnabled = before;
  }

  // A loose speck: a spark, a crumb, a bubble. r is half its width in canvas pixels.
  const specks = new Map();
  function speck(g, style, x, y, r, color, ring) {
    const id = `${style}${color}`;
    if (!specks.has(id)) {
      if (specks.size > 400) specks.clear();
      const t = Sprites.canvas(1, 1).getContext('2d', { willReadFrequently: true });
      t.fillStyle = color;
      t.fillRect(0, 0, 1, 1);
      let c = [...t.getImageData(0, 0, 1, 1).data].slice(0, 3);
      const l = light(...c);
      if (style === 'toon' || style === 'manga') c = style === 'manga' ? (l > 0.4 ? [255, 255, 255] : [20, 18, 28]) : [[58, 54, 58], [168, 161, 150], [221, 214, 198], [255, 250, 240]][Math.min(3, Math.floor(l * 4))];
      if (style === 'chalk') c = c.map((v) => mix(v, 255, 0.25));
      const inked = style === 'toon' || style === 'manga' || style === 'comic';
      specks.set(id, { fill: `rgb(${c.map(Math.round)})`, edge: inked ? '#17141a' : style === 'chalk' ? 'rgba(44, 61, 58, 0.8)' : `rgb(${c.map((v) => Math.round(v * 0.62))})`, thick: inked ? 0.5 : 0.28 });
    }
    const { fill, edge, thick } = specks.get(id);
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    if (ring) {
      g.lineWidth = Math.max(1, r * 0.3);
      g.strokeStyle = fill;
      g.stroke();
      return;
    }
    if (r > 2.2) {
      g.lineWidth = Math.min(r * thick, 3);
      g.strokeStyle = edge;
      g.stroke();
    }
    g.fillStyle = fill;
    g.fill();
  }

  return { art, stamp, speck, PAD };
})();
