// Skins from outside the pixel world. Each art style brings its own body, frog, wheels and smoke,
// drawn with smooth shapes at full screen resolution instead of stamped pixels.
//
// Everything is measured in the same art pixels as the rest of the car, with y going down from the
// top of the body, so toppers, trails and other wheels still fit. Shapes that don't change are
// painted once per size and reused.
const Styles = (() => {
  const EDGE = 9; // spare room around a painted body for outlines, horns and shadows
  const TAU = Math.PI * 2;

  // ---------- tools ----------
  const rng = (seed) => {
    let s = seed * 9301 + 49297;
    return () => {
      s = (s * 1103515245 + 12345) % 2147483648;
      return s / 2147483648;
    };
  };
  const P = (d) => new Path2D(d);
  const oval = (x, y, rx, ry = rx, turn = 0) => {
    const p = new Path2D();
    p.ellipse(x, y, rx, ry, turn, 0, TAU);
    return p;
  };

  // A closed curve through points, each nudged a little so no two takes are alike.
  function lump(points, wobble, rand) {
    const pts = points.map(([x, y]) => [x + (rand() - 0.5) * wobble, y + (rand() - 0.5) * wobble]);
    const n = pts.length;
    const p = new Path2D();
    p.moveTo(...pts[0]);
    for (let i = 0; i < n; i++) {
      const [a, b, c, d] = [pts[(i + n - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]];
      p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
    }
    p.closePath();
    return p;
  }

  const inside = (g, path, draw) => {
    g.save();
    g.clip(path);
    draw();
    g.restore();
  };
  const down = (g, y0, y1, ...stops) => {
    const grad = g.createLinearGradient(0, y0, 0, y1);
    stops.forEach((c, i) => grad.addColorStop(i / (stops.length - 1), c));
    return grad;
  };
  const glow = (g, x, y, r, ...stops) => {
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    stops.forEach((c, i) => grad.addColorStop(i / (stops.length - 1), c));
    return grad;
  };
  const ink = (g, path, width, color = '#14121c') => {
    g.lineWidth = width;
    g.strokeStyle = color;
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.stroke(path);
  };

  // Evenly spaced dots on a slant. `size` may be a function of position, for a fading tone.
  function dots(g, [x0, y0, x1, y1], gap, size, color) {
    g.fillStyle = color;
    g.beginPath();
    let row = 0;
    for (let y = y0; y <= y1; y += gap * 0.5, row++) {
      for (let x = x0 + (row % 2) * gap * 0.5; x <= x1; x += gap) {
        const r = typeof size === 'function' ? size(x, y) : size;
        if (r <= 0.05) continue;
        g.moveTo(x + r, y);
        g.arc(x, y, r, 0, TAU);
      }
    }
    g.fill();
  }

  const cache = new Map();
  let deadline = 0; // set while scenery is being prepared
  function baked(key, w, h, k, draw) {
    const id = `${key}@${k}`;
    if (!cache.has(id)) {
      if (deadline && performance.now() > deadline) throw NOT_YET;
      if (cache.size > 900) {
        cache.clear();
        ready.clear();
      }
      const c = Sprites.canvas(Math.ceil((w + EDGE * 2) * k), Math.ceil((h + EDGE * 2) * k));
      const g = c.getContext('2d');
      g.setTransform(k, 0, 0, k, EDGE * k, EDGE * k);
      draw(g);
      c.k = k;
      cache.set(id, c);
    }
    return cache.get(id);
  }
  const lay = (g, c) => g.drawImage(c, -EDGE, -EDGE, c.width / c.k, c.height / c.k);

  // ---------- sculpting ----------
  // Clay, marble and glass are shaped in relief and lit, pixel by pixel, instead of being filled
  // with a gradient. It is slow, so results are always baked.
  const hash = (x, y) => {
    const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  function noise(x, y) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const u = fx * fx * (3 - 2 * fx);
    const w = fy * fy * (3 - 2 * fy);
    const a = hash(ix, iy);
    const b = hash(ix + 1, iy);
    const c = hash(ix, iy + 1);
    const d = hash(ix + 1, iy + 1);
    return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w;
  }
  const layers = (x, y, n = 3) => {
    let sum = 0;
    let size = 0.5;
    for (let i = 0; i < n; i++) {
      sum += noise(x, y) * size;
      x = x * 2.03 + 17;
      y = y * 2.03 + 9;
      size *= 0.5;
    }
    return sum / (1 - 0.5 ** n);
  };

  function blurred(src, w, h, radius) {
    let from = Float32Array.from(src);
    let to = new Float32Array(src.length);
    const r = Math.max(1, Math.round(radius));
    for (let pass = 0; pass < 2; pass++) {
      for (const [n, m, step, line] of [[w, h, 1, w], [h, w, w, 1]]) {
        for (let j = 0; j < m; j++) {
          let sum = 0;
          const at = j * line;
          for (let i = -r; i <= r; i++) if (i >= 0 && i < n) sum += from[at + i * step];
          for (let i = 0; i < n; i++) {
            to[at + i * step] = sum / (r * 2 + 1);
            if (i + r + 1 < n) sum += from[at + (i + r + 1) * step];
            if (i - r >= 0) sum -= from[at + (i - r) * step];
          }
        }
        [from, to] = [to, from];
      }
    }
    return from;
  }

  const LIGHT = [-0.42, -0.66, 0.62];
  const HALF = (() => {
    const v = [LIGHT[0], LIGHT[1], LIGHT[2] + 1];
    const n = Math.hypot(...v);
    return v.map((q) => q / n);
  })();

  // round: how far in the edge curves. dome: how much the middle bulges. bump(x, y): extra height.
  // paint(x, y, out, normalY): surface colour. gloss and shine: highlight strength and tightness.
  function sculpt(g, path, [bx, by, bw, bh], o) {
    const k = g.getTransform().a || 1;
    const R = k * (k < 7 && bw * bh < 1200 ? 2 : 1); // small parts are worked out finer than they're shown
    const pad = 1.2;
    const x0 = bx - pad;
    const y0 = by - pad;
    const W = Math.ceil((bw + pad * 2) * R);
    const H = Math.ceil((bh + pad * 2) * R);
    const c = Sprites.canvas(W, H);
    const q = c.getContext('2d', { willReadFrequently: true });
    q.setTransform(R, 0, 0, R, -x0 * R, -y0 * R);
    if (typeof path === 'function') path(q); // or something that draws the shape
    else q.fill(path);
    const img = q.getImageData(0, 0, W, H);
    const px = img.data;
    const mask = new Float32Array(W * H);
    for (let i = 0; i < mask.length; i++) mask[i] = px[i * 4 + 3] / 255;
    const near = blurred(mask, W, H, o.round * R * 0.5);
    const wide = blurred(mask, W, H, Math.min(bw, bh) * R * 0.3);
    const z = new Float32Array(W * H);
    for (let j = 0, i = 0; j < H; j++) {
      for (let n = 0; n < W; n++, i++) {
        if (!mask[i]) continue;
        const edge = Math.sqrt(Math.max(0, near[i] * 2 - 1 + 0.02));
        const belly = Math.sqrt(Math.max(0, wide[i] - 0.2));
        z[i] = (edge * o.round * 0.8 + belly * o.dome + (o.bump ? o.bump(x0 + n / R, y0 + j / R) : 0)) * R;
      }
    }
    const out = [0, 0, 0, 1];
    for (let j = 0, i = 0; j < H; j++) {
      for (let n = 0; n < W; n++, i++) {
        const p = i * 4;
        if (!mask[i]) continue;
        const l = n && mask[i - 1] ? z[i - 1] : z[i];
        const rr = n < W - 1 && mask[i + 1] ? z[i + 1] : z[i];
        const u = j && mask[i - W] ? z[i - W] : z[i];
        const d = j < H - 1 && mask[i + W] ? z[i + W] : z[i];
        let nx = (l - rr) * 0.5;
        let ny = (u - d) * 0.5;
        const len = Math.hypot(nx, ny, 1);
        nx /= len;
        ny /= len;
        const nz = 1 / len;
        out[3] = 1;
        o.paint(x0 + n / R, y0 + j / R, out, nx, ny, nz);
        const face = nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2];
        const soft = o.wrap || 0;
        const lit = Math.max(0, (face + soft) / (1 + soft));
        const shade = o.dark + (1.12 - o.dark) * lit * (0.55 + 0.45 * Math.min(1, near[i] * 1.5));
        const spark = o.gloss * Math.max(0, nx * HALF[0] + ny * HALF[1] + nz * HALF[2]) ** o.shine * 255;
        const warm = o.warm ? Math.max(0, 1 - Math.abs(face - 0.15) * 3.2) * o.warm : 0; // light bleeding through
        px[p] = out[0] * shade + spark + warm * 70;
        px[p + 1] = out[1] * shade + spark + warm * 26;
        px[p + 2] = out[2] * shade + spark + warm * 6;
        px[p + 3] = mask[i] * out[3] * 255;
      }
    }
    q.setTransform(1, 0, 0, 1, 0, 0);
    q.putImageData(img, 0, 0);
    g.save();
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    if (o.shadow !== 0) {
      g.shadowColor = o.shadowColor || 'rgba(25, 14, 10, 0.5)';
      g.shadowBlur = k * 0.9;
      g.shadowOffsetX = k * 0.3;
      g.shadowOffsetY = k * 0.55;
    }
    g.drawImage(c, x0, y0, W / R, H / R);
    g.restore();
  }
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

  // ---------- 1. claymation ----------
  // Lumpy, lit from above, covered in fingerprints, and re-posed twelve times a second.
  const clay = {
    sculpted: true,
    fps: 12,
    takes: 3,
    piece(g, path, color, dark, light, rand, box) {
      const [x, y, w, h] = box;
      const base = rgb(color);
      const seed = rand() * 90;
      // Thumbprints pressed into the surface: close ridges, bent around a middle.
      const prints = Array.from({ length: Math.min(7, Math.max(1, Math.round((w * h) / 95))) }, () => ({
        x: x + (0.12 + rand() * 0.76) * w, y: y + (0.15 + rand() * 0.6) * h, r: 2 + rand() * 1.4, a: rand() * TAU,
      }));
      // A dent or two from the modelling tool.
      const cuts = Array.from({ length: Math.min(6, Math.round((w * h) / 220)) }, () => ({ x: x + rand() * w, y: y + rand() * h, a: rand() * 3 }));
      const small = Math.min(w, h);
      sculpt(g, path, box, {
        round: Math.min(2.3, small * 0.42), dome: Math.min(3.2, small * 0.3), dark: 0.36, wrap: 0.3, gloss: 0.2, shine: 12,
        bump(px, py) {
          let z = (layers(px * 0.2 + seed, py * 0.2, 2) - 0.5) * 2.6 + (noise(px * 0.95 + seed, py * 0.95) - 0.5) * 0.2;
          for (const f of prints) {
            const dx = px - f.x;
            const dy = py - f.y;
            const u = dx * Math.cos(f.a) + dy * Math.sin(f.a);
            const q = (-dx * Math.sin(f.a) + dy * Math.cos(f.a)) * 0.72;
            const d = Math.hypot(u, q);
            if (d < f.r) z += Math.sin(d * 13 + u * 1.2) * 0.048 * Math.min(1, (f.r - d) * 1.5) - 0.12 * (1 - d / f.r);
          }
          for (const c of cuts) {
            const u = (px - c.x) * Math.cos(c.a) + (py - c.y) * Math.sin(c.a);
            const q = (py - c.y) * Math.cos(c.a) - (px - c.x) * Math.sin(c.a);
            if (Math.abs(u) < 1.6 && Math.abs(q) < 0.34) z -= 0.32 * (1 - Math.abs(q) / 0.34);
          }
          return z;
        },
        paint(px, py, out) {
          // Colour that was never kneaded in completely.
          const streak = (layers(px * 0.32 + seed * 2, py * 0.9) - 0.5) * 34 + (hash(Math.floor(px * 7), Math.floor(py * 7)) - 0.5) * 9;
          for (let i = 0; i < 3; i++) out[i] = base[i] + streak;
        },
      });
    },
    ball(g, x, y, r, color, dark, light, rand) {
      const pts = Array.from({ length: 8 }, (_, i) => [x + Math.cos((i / 8) * TAU) * r, y + Math.sin((i / 8) * TAU) * r]);
      clay.piece(g, lump(pts, r * 0.16, rand), color, dark, light, rand, [x - r, y - r, r * 2, r * 2]);
    },
    frog(g, x, y, look, mood, take) {
      const rand = rng(take + 31);
      clay.ball(g, x, y + 1, 4, '#6fb84a', '#3f7d2c', '#a5dd7c', rand);
      for (const side of [-1, 1]) {
        clay.ball(g, x + side * 2.1, y - 2.1, 1.75, '#fbf6ea', '#cfc4ae', '#ffffff', rand);
        g.fillStyle = '#241c1a';
        if (mood === 'blink') g.fillRect(x + side * 2.1 - 1.2, y - 2.1, 2.4, 0.5);
        else g.fill(oval(x + side * 2.1 + look * 0.6, y - 2.1 + (mood === 'scared' ? -0.4 : 0.1), mood === 'scared' ? 0.5 : 0.8));
      }
      g.strokeStyle = '#2f5f21';
      g.lineWidth = 0.6;
      g.lineCap = 'round';
      g.beginPath();
      if (mood === 'scared') g.ellipse(x, y + 2.3, 1, 1.2, 0, 0, TAU);
      else g.arc(x, y + 0.7, 2.3, 0.4, Math.PI - 0.4);
      g.stroke();
    },
    wheel(g, take) {
      const rand = rng(take + 57);
      clay.ball(g, 0, 0, 4.5, '#4b4149', '#2a2228', '#7a6c76', rand);
      clay.ball(g, 0, 0, 2.3, '#f3dfae', '#c9ab6c', '#fff6da', rand);
      for (let i = 0; i < 5; i++) {
        g.fillStyle = 'rgba(70, 40, 20, 0.5)';
        g.fill(oval(Math.cos((i / 5) * TAU) * 1.4, Math.sin((i / 5) * TAU) * 1.4, 0.38));
      }
    },
    puff(g, n) {
      clay.ball(g, 0, 0, 1.6 + n * 0.5, '#f1e9dc', '#c9bca6', '#ffffff', rng(n + 5));
    },
  };

  // ---------- 2. manga ----------
  // Black ink on white, grey made only of dots, lines that swell and taper.
  const manga = {
    fps: 8,
    takes: 2,
    paper(g, path) {
      // A white edge keeps the ink readable over dark windows.
      ink(g, path, 2.2, '#ffffff');
      g.fillStyle = '#ffffff';
      g.fill(path);
    },
    tone(g, path, box, dark = 0.3) {
      inside(g, path, () => {
        const [, y0, , y1] = box;
        dots(g, box, 0.95, (x, y) => dark * (0.35 + (0.65 * (y - y0)) / (y1 - y0)), '#14121c');
      });
    },
    // A brush stroke: thick in the middle, thin at both ends.
    stroke(g, x0, y0, x1, y1, width) {
      const dx = x1 - x0;
      const dy = y1 - y0;
      const len = Math.hypot(dx, dy) || 1;
      const nx = (-dy / len) * width * 0.5;
      const ny = (dx / len) * width * 0.5;
      g.fillStyle = '#14121c';
      g.beginPath();
      g.moveTo(x0, y0);
      g.quadraticCurveTo(x0 + dx * 0.3 + nx, y0 + dy * 0.3 + ny, x1, y1);
      g.quadraticCurveTo(x0 + dx * 0.3 - nx, y0 + dy * 0.3 - ny, x0, y0);
      g.fill();
    },
    frog(g, x, y, look, mood) {
      const head = P(`M${x - 4.4} ${y + 2.5}C${x - 5} ${y - 0.5} ${x - 4.4} ${y - 1.5} ${x - 3.6} ${y - 2.2}C${x - 3.8} ${y - 4.6} ${x - 0.7} ${y - 4.8} ${x - 0.4} ${y - 2.7}L${x + 0.4} ${y - 2.7}C${x + 0.7} ${y - 4.8} ${x + 3.8} ${y - 4.6} ${x + 3.6} ${y - 2.2}C${x + 4.4} ${y - 1.5} ${x + 5} ${y - 0.5} ${x + 4.4} ${y + 2.5}C${x + 3} ${y + 5} ${x - 3} ${y + 5} ${x - 4.4} ${y + 2.5}Z`);
      g.fillStyle = '#ffffff';
      g.fill(head);
      manga.tone(g, head, [x - 5, y + 1, x + 5, y + 5], 0.26);
      ink(g, head, 0.5);
      for (const side of [-1, 1]) {
        const ex = x + side * 1.95;
        if (mood === 'blink') {
          manga.stroke(g, ex - 1.2, y - 1.6, ex + 1.2, y - 1.6, 0.8);
        } else if (mood === 'scared') {
          g.fillStyle = '#ffffff';
          g.fill(oval(ex, y - 1.8, 1.5));
          ink(g, oval(ex, y - 1.8, 1.5), 0.35);
          g.fillStyle = '#14121c';
          g.fill(oval(ex, y - 1.8, 0.3));
        } else {
          g.fillStyle = '#14121c';
          g.fill(oval(ex + look * 0.35, y - 1.6, 1.05, 1.5));
          g.fillStyle = '#ffffff';
          g.fill(oval(ex + look * 0.35 + 0.35, y - 2.2, 0.45, 0.6));
          manga.stroke(g, ex - side * 1.5, y - 2.4, ex + side * 1.6, y - 3.7, 0.75); // determined
        }
      }
      if (mood === 'scared') {
        const drop = P(`M${x + 5.4} ${y - 4}q1.2 1.8 0 2.4q-1.2 -0.6 0 -2.4Z`);
        g.fillStyle = '#ffffff';
        g.fill(drop);
        ink(g, drop, 0.3);
      }
      manga.stroke(g, x - 1.8, y + 1.6, x + 2, y + (mood === 'scared' ? 1.1 : 1.3), 0.5);
    },
    wheel(g, take, fast) {
      g.fillStyle = '#ffffff';
      g.fill(oval(0, 0, 5));
      g.fillStyle = '#14121c';
      g.fill(oval(0, 0, 4.6));
      g.fillStyle = '#ffffff';
      g.fill(oval(0, 0, 2.9));
      if (fast) {
        // Too quick to see spokes: arcs of ink instead.
        for (const [r, a] of [[2.2, 0.3], [1.5, 2.2], [2.5, 3.6]]) {
          const p = new Path2D();
          p.arc(0, 0, r, a, a + 1.7);
          ink(g, p, 0.3);
        }
      } else {
        for (let i = 0; i < 5; i++) manga.stroke(g, 0, 0, Math.cos((i / 5) * TAU) * 3, Math.sin((i / 5) * TAU) * 3, 1.5);
      }
      g.fillStyle = '#14121c';
      g.fill(oval(0, 0, 0.8));
      const shine = new Path2D();
      shine.arc(0, 0, 3.8, 3.6, 4.6);
      ink(g, shine, 0.35, '#ffffff');
    },
    puff(g, n) {
      const r = 1.6 + n * 0.55;
      const p = P(`M${-r} ${r * 0.5}a${r * 0.6} ${r * 0.6} 0 0 1 ${r * 0.4} ${-r}a${r * 0.75} ${r * 0.75} 0 0 1 ${r * 1.2} 0a${r * 0.6} ${r * 0.6} 0 0 1 ${r * 0.4} ${r}Z`);
      manga.paper(g, p);
      ink(g, p, 0.4);
    },
  };

  // ---------- 3. vintage comic book ----------
  // Flat inks in four colours, tints made of even dots, and colour that never quite lines up.
  const comic = {
    fps: 8,
    takes: 1,
    OFF: [0.8, 0.6],
    // Colour goes down first and slightly off; the black plate goes on top.
    color(g, path, color) {
      g.save();
      g.translate(...comic.OFF);
      g.fillStyle = color;
      g.fill(path);
      g.restore();
    },
    tint(g, path, box, color, size = 0.42) {
      g.save();
      g.translate(...comic.OFF);
      g.clip(path);
      dots(g, box, 1.75, size * 1.32, color);
      g.restore();
    },
    frog(g, x, y, look, mood) {
      const head = P(`M${x - 4.4} ${y + 2.2}C${x - 5} ${y - 0.5} ${x - 4.2} ${y - 1.5} ${x - 3.7} ${y - 2}C${x - 3.8} ${y - 4.6} ${x - 0.7} ${y - 4.8} ${x - 0.4} ${y - 2.5}L${x + 0.4} ${y - 2.5}C${x + 0.7} ${y - 4.8} ${x + 3.8} ${y - 4.6} ${x + 3.7} ${y - 2}C${x + 4.2} ${y - 1.5} ${x + 5} ${y - 0.5} ${x + 4.4} ${y + 2.2}C${x + 3} ${y + 5} ${x - 3} ${y + 5} ${x - 4.4} ${y + 2.2}Z`);
      g.fillStyle = '#ffffff';
      g.fill(head);
      comic.color(g, head, '#7ccf4e');
      comic.tint(g, head, [x - 5, y, x + 5, y + 5], '#1f8f4a');
      ink(g, head, 0.6);
      for (const side of [-1, 1]) {
        const ex = x + side * 2;
        const eye = oval(ex, y - 2, 1.5, 1.6);
        g.fillStyle = '#ffffff';
        g.fill(eye);
        ink(g, eye, 0.4);
        g.fillStyle = '#14121c';
        if (mood === 'blink') g.fillRect(ex - 1.4, y - 2.2, 2.8, 0.6);
        else g.fill(oval(ex + look * 0.55, y - 1.9, mood === 'scared' ? 0.4 : 0.75));
      }
      const mouth = new Path2D();
      if (mood === 'scared') mouth.ellipse(x, y + 2.2, 1.3, 1.1, 0, 0, TAU);
      else mouth.arc(x, y + 0.3, 2.6, 0.35, Math.PI - 0.35);
      ink(g, mouth, 0.5);
    },
    wheel(g) {
      g.fillStyle = '#14121c';
      g.fill(oval(0, 0, 4.7));
      const shine = new Path2D();
      shine.arc(0, 0, 3.9, 3.5, 4.9);
      ink(g, shine, 0.5, '#6fd3f2');
      g.fillStyle = '#ffffff';
      g.fill(oval(0, 0, 2.7));
      comic.color(g, oval(0, 0, 2.2), '#ffd91a');
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        const p = new Path2D();
        p.moveTo(Math.cos(a) * 0.7, Math.sin(a) * 0.7);
        p.lineTo(Math.cos(a) * 2.5, Math.sin(a) * 2.5);
        ink(g, p, 0.55);
      }
    },
    puff(g, n) {
      const r = 1.8 + n * 0.6;
      const p = P(`M${-r} ${r * 0.6}a${r * 0.6} ${r * 0.6} 0 0 1 ${r * 0.3} ${-r}a${r * 0.7} ${r * 0.7} 0 0 1 ${r * 1.4} 0a${r * 0.6} ${r * 0.6} 0 0 1 ${r * 0.3} ${r}Z`);
      ink(g, p, 1.8, '#ffffff');
      g.fillStyle = '#ffffff';
      g.fill(p);
      comic.tint(g, p, [-r, 0, r, r], '#6fd3f2', 0.35);
      ink(g, p, 0.5);
    },
  };

  // ---------- 4. marble ----------
  // Pale stone that glows slightly at the edges, a few big veins all drifting one way, gold in the cracks.
  const marble = {
    sculpted: true,
    fps: 30,
    takes: 1,
    vein(g, rand, x, y, len, width, color, turn = 0.55) {
      g.strokeStyle = color;
      g.lineCap = 'round';
      let a = turn;
      let w = width;
      for (let i = 0; i < len; i++) {
        a += (rand() - 0.5) * 0.7 + (turn - a) * 0.3;
        const nx = x + Math.cos(a) * 1.5;
        const ny = y + Math.sin(a) * 1.5;
        g.lineWidth = Math.max(0.08, w * (0.6 + rand() * 0.7));
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(nx, ny);
        g.stroke();
        if (rand() < 0.13 && len > 5) marble.vein(g, rand, nx, ny, len * 0.4, w * 0.5, color, turn + (rand() - 0.5) * 1.8);
        x = nx;
        y = ny;
        w *= 0.985;
      }
    },
    // One block of stone: the veins run straight through every part, as if it was all cut from it.
    stone(g, path, box, seed, gold = 1, bump = null) {
      const small = Math.min(box[2], box[3]);
      const drift = (px, py) => layers(px * 0.11 + 3, py * 0.11 + 7) * 5;
      sculpt(g, path, box, {
        round: Math.min(1.5, small * 0.3), dome: Math.min(2.6, small * 0.26), dark: 0.46, wrap: 0.35, gloss: 0.42, shine: 42, warm: 0.42,
        shadowColor: 'rgba(30, 34, 60, 0.45)',
        bump,
        paint(px, py, out) {
          const w = drift(px, py);
          const along = px * 0.16 - py * 0.24 + w; // everything leans the same way
          const big = (1 - Math.abs(noise(along * 0.9 + 11, w * 0.35 + 2) * 2 - 1)) ** 9;
          const fine = (1 - Math.abs(layers(along * 2.3 + 31, px * 0.12 + w, 2) * 2 - 1)) ** 26;
          const cloud = (layers(px * 0.13 + 40, py * 0.2 + w * 0.3) - 0.5) * 22;
          const grey = Math.min(1, big * 0.62 + fine * 0.7);
          out[0] = 243 + cloud - grey * 128;
          out[1] = 240 + cloud - grey * 122;
          out[2] = 234 + cloud - grey * 100;
          if (!gold) return;
          // Old breaks, mended with gold.
          const crack = Math.abs(layers(px * 0.17 + 71, py * 0.17 + 13, 3) - 0.5);
          const where = noise(px * 0.07 + 9, py * 0.07 + 5);
          if (crack < 0.011 * gold && where > 0.38) {
            const shine = 0.75 + hash(Math.floor(px * 3), Math.floor(py * 3)) * 0.4;
            out[0] = 246 * shine;
            out[1] = 186 * shine;
            out[2] = 66 * shine;
          }
        },
      });
    },
    gilt(g, path, y0, y1, box) {
      if (!box) {
        g.fillStyle = down(g, y0, y1, '#fff0b8', '#e0ac3c', '#9a6a1c', '#f2cf73');
        g.fill(path);
        g.lineWidth = 0.2;
        g.strokeStyle = 'rgba(90, 55, 10, 0.7)';
        g.stroke(path);
        return;
      }
      sculpt(g, path, box, {
        round: 0.8, dome: 0.8, dark: 0.3, gloss: 0.95, shine: 20, bump: (px, py) => (noise(px * 2, py * 2) - 0.5) * 0.12,
        paint(px, py, out, nx, ny) {
          const sky = 0.72 + 0.4 * Math.sin(ny * 5 + nx * 2);
          out[0] = 255 * sky;
          out[1] = 190 * sky;
          out[2] = 70 * sky;
        },
      });
    },
    frog(g, x, y, look, mood) {
      const head = P(`M${x - 4.3} ${y + 2.4}C${x - 5} ${y - 0.6} ${x - 4.2} ${y - 1.6} ${x - 3.7} ${y - 2}C${x - 3.8} ${y - 4.7} ${x - 0.7} ${y - 4.8} ${x - 0.4} ${y - 2.6}L${x + 0.4} ${y - 2.6}C${x + 0.7} ${y - 4.8} ${x + 3.8} ${y - 4.7} ${x + 3.7} ${y - 2}C${x + 4.2} ${y - 1.6} ${x + 5} ${y - 0.6} ${x + 4.3} ${y + 2.4}C${x + 3} ${y + 5} ${x - 3} ${y + 5} ${x - 4.3} ${y + 2.4}Z`);
      marble.stone(g, head, [x - 5, y - 5, 10, 10], 77, 0);
      for (const side of [-1, 1]) {
        const ex = x + side * 2;
        {
          ink(g, oval(ex, y - 2.2, 1.35), 0.25, '#a4aabd');
          ink(g, oval(ex + look * 0.4, y - 2.2, mood === 'scared' ? 0.35 : 0.65), 0.35, '#7b8198');
        }
      }
      const mouth = new Path2D();
      if (mood === 'scared') mouth.ellipse(x, y + 2, 0.9, 1, 0, 0, TAU);
      else mouth.arc(x, y - 0.2, 2.5, 0.5, Math.PI - 0.5);
      ink(g, mouth, 0.4, '#8389a0');
      marble.laurel(g, x, y - 3.6, 4.6);
    },
    laurel(g, x, y, r) {
      for (const side of [-1, 1]) {
        for (let i = 0; i < 6; i++) {
          const a = i / 5;
          marble.gilt(g, oval(x + side * r * Math.cos(a * 1.35), y + 1.2 - r * 0.42 * Math.sin(a * 1.35), r * 0.2, r * 0.085, side * (1.1 - a * 1.1)), y - r * 0.4, y + 1.6);
        }
      }
    },
    wheel(g) {
      const rim = new Path2D();
      rim.arc(0, 0, 4.6, 0, TAU);
      rim.arc(0, 0, 3, 0, TAU, true);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        const p = new Path2D();
        p.moveTo(Math.cos(a) * 0.8, Math.sin(a) * 0.8);
        p.lineTo(Math.cos(a) * 3.2, Math.sin(a) * 3.2);
        ink(g, p, 0.75, '#8a5e18');
        ink(g, p, 0.45, '#f0c458');
      }
      marble.stone(g, rim, [-4.6, -4.6, 9.2, 9.2], 12, 1);
      marble.gilt(g, oval(0, 0, 1.2), -1.2, 1.2, [-1.3, -1.3, 2.6, 2.6]);
    },
    puff(g, n) {
      const r = 1.2 + n * 0.5;
      g.fillStyle = glow(g, 0, 0, r * 1.6, 'rgba(235, 233, 228, 0.95)', 'rgba(200, 200, 210, 0)');
      g.fill(oval(0, 0, r * 1.6));
    },
  };

  // ---------- 5. glossy 2000s ----------
  // Glass and gel, a hard white shine over the top half, blue sky and green grass in every reflection.
  const aero = {
    sculpted: true,
    fps: 30,
    takes: 1,
    // Glass that reflects the place it thinks it is in: blue sky, a bright horizon, green grass.
    gel(g, path, box, [light, mid, dark], seed = 0) {
      const small = Math.min(box[2], box[3]);
      const [a, b, c] = [rgb(light), rgb(mid), rgb(dark)];
      const [, y, , h] = box;
      sculpt(g, path, box, {
        round: Math.min(3.4, small * 0.46), dome: Math.min(4.4, small * 0.42), dark: 0.62, wrap: 0.5, gloss: 1.25, shine: 70,
        shadowColor: 'rgba(0, 60, 120, 0.5)',
        paint(px, py, out, nx, ny, nz) {
          const t = clamp((py - y) / h, 0, 1);
          const lower = clamp((t - 0.62) * 2.6, 0, 1);
          const edge = 1 - nz;
          for (let i = 0; i < 3; i++) {
            let v = t < 0.5 ? b[i] + (c[i] - b[i]) * t * 1.7 : c[i] * 0.85 + b[i] * 0.15;
            v += (a[i] - v) * lower * 0.75; // light pooling at the bottom of the glass
            out[i] = v;
          }
          // The reflection: a hard-edged sky over the top half, curved with the surface.
          const horizon = ny + (px * 0.004) + 0.12;
          if (horizon < 0 && t < 0.62) {
            const s = clamp(0.34 + -ny * 0.85, 0, 0.9);
            out[0] += (255 - out[0]) * s;
            out[1] += (255 - out[1]) * s;
            out[2] += (255 - out[2]) * s;
          } else if (ny > 0.35) {
            const s = clamp((ny - 0.35) * 0.9, 0, 0.55);
            out[0] += (150 - out[0]) * s;
            out[1] += (235 - out[1]) * s;
            out[2] += (120 - out[2]) * s;
          }
          const rim = Math.max(0, edge - 0.45) * 0.9;
          for (let i = 0; i < 3; i++) out[i] += (255 - out[i]) * rim;
        },
      });
      if (!seed) return;
      // Water beads on the bodywork.
      const rand = rng(seed);
      for (let i = 0; i < 12; i++) {
        const x = box[0] + box[2] * (0.08 + rand() * 0.84);
        const q = y + h * (0.12 + rand() * 0.62);
        const rr = 0.3 + rand() * 0.55;
        if (g.isPointInPath(path, (x + EDGE) * g.getTransform().a, (q + EDGE) * g.getTransform().a)) aero.bead(g, x, q, rr);
      }
    },
    bead(g, x, y, r) {
      g.fillStyle = 'rgba(0, 50, 110, 0.35)';
      g.fill(oval(x + r * 0.2, y + r * 0.35, r, r * 1.1));
      g.fillStyle = down(g, y - r, y + r * 1.1, 'rgba(255, 255, 255, 0.35)', 'rgba(255, 255, 255, 0.85)');
      g.fill(oval(x, y, r, r * 1.12));
      g.fillStyle = '#ffffff';
      g.fill(oval(x - r * 0.3, y - r * 0.4, r * 0.3, r * 0.22, -0.6));
    },
    // The quick version, for things that change every frame.
    sheen(g, path, box, [light, mid, dark], seed = 0) {
      const [x, y, w, h] = box;
      g.save();
      g.shadowColor = 'rgba(0, 60, 120, 0.45)';
      g.shadowBlur = 4;
      g.shadowOffsetY = 1.5;
      g.fillStyle = mid;
      g.fill(path);
      g.restore();
      inside(g, path, () => {
        g.fillStyle = down(g, y, y + h, light, mid, dark, mid);
        g.fillRect(x - 1, y - 1, w + 2, h + 2);
        g.fillStyle = glow(g, x + w * 0.5, y + h * 1.02, w * 0.55, 'rgba(255, 255, 255, 0.75)', 'rgba(255, 255, 255, 0)');
        g.fillRect(x, y, w, h + 2);
        g.fillStyle = down(g, y, y + h * 0.5, 'rgba(255, 255, 255, 0.95)', 'rgba(255, 255, 255, 0.18)');
        g.beginPath();
        g.ellipse(x + w * 0.5, y + h * 0.1, w * 0.56, h * 0.4, 0, 0, TAU);
        g.fill();
      });
      g.lineWidth = 0.35;
      g.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      g.stroke(path);
      g.lineWidth = 0.18;
      g.strokeStyle = dark;
      g.stroke(path);
      if (!seed) return;
      const rand = rng(seed);
      for (let i = 0; i < 7; i++) aero.bubble(g, x + w * (0.1 + rand() * 0.8), y + h * (0.45 + rand() * 0.45), 0.35 + rand() * 0.6);
    },
    bubble(g, x, y, r) {
      g.fillStyle = glow(g, x, y, r, 'rgba(255, 255, 255, 0.05)', 'rgba(190, 240, 255, 0.25)', 'rgba(255, 255, 255, 0.85)');
      g.fill(oval(x, y, r));
      g.fillStyle = 'rgba(255, 255, 255, 0.95)';
      g.fill(oval(x - r * 0.35, y - r * 0.4, r * 0.26, r * 0.17, -0.7));
    },
    sun(g, x, y, r) {
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.fillStyle = glow(g, x, y, r, 'rgba(255, 255, 255, 1)', 'rgba(255, 255, 225, 0.75)', 'rgba(255, 250, 200, 0.28)', 'rgba(255, 255, 255, 0)');
      g.fill(oval(x, y, r));
      g.restore();
      g.lineWidth = r * 0.03;
      g.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      g.stroke(oval(x, y, r * 0.8));
    },
    flare(g, x, y, r, strength = 1) {
      g.save();
      g.globalAlpha *= strength;
      g.globalCompositeOperation = 'lighter';
      g.fillStyle = glow(g, x, y, r, 'rgba(255, 255, 255, 0.95)', 'rgba(255, 255, 220, 0.35)', 'rgba(255, 255, 255, 0)');
      g.fill(oval(x, y, r));
      g.fill(oval(x, y, r * 2.6, r * 0.13));
      g.fill(oval(x, y, r * 0.13, r * 1.8));
      g.restore();
    },
    frog(g, x, y, look, mood) {
      aero.gel(g, oval(x, y + 0.8, 4.3, 3.5), [x - 4.3, y - 2.7, 8.6, 7], ['#d8ffb0', '#6fd32c', '#2f8f1a']);
      for (const side of [-1, 1]) {
        const ex = x + side * 2.1;
        aero.gel(g, oval(ex, y - 2.2, 1.75), [ex - 1.75, y - 4, 3.5, 3.5], ['#ffffff', '#f4fbff', '#bcd8e8']);
        g.fillStyle = '#12324a';
        if (mood === 'blink') g.fillRect(ex - 1.2, y - 2.3, 2.4, 0.5);
        else {
          g.fill(oval(ex + look * 0.6, y - 2.1, mood === 'scared' ? 0.5 : 0.95));
          g.fillStyle = '#ffffff';
          g.fill(oval(ex + look * 0.6 - 0.3, y - 2.5, 0.32));
        }
      }
      const mouth = new Path2D();
      if (mood === 'scared') mouth.ellipse(x, y + 2, 0.9, 0.8, 0, 0, TAU);
      else mouth.arc(x, y + 0.5, 2.2, 0.35, Math.PI - 0.35);
      ink(g, mouth, 0.45, '#1f6b12');
    },
    wheel(g) {
      aero.gel(g, oval(0, 0, 4.5), [-4.5, -4.5, 9, 9], ['#9fb6c8', '#33485c', '#0f1c2a']);
      aero.gel(g, oval(0, 0, 2.6), [-2.6, -2.6, 5.2, 5.2], ['#ffffff', '#a8e05a', '#3f9a1c']);
    },
    puff(g, n) {
      aero.bubble(g, 0, 0, 1.2 + n * 0.8);
    },
  };

  const STYLES = { clay, manga, comic, marble, aero };

  // ---------- the set each style drives through ----------
  // 0,0 is the road under the middle of the car and y goes up as it gets smaller. The scenery slides
  // by with s.dist; the car itself is drawn on top and is free to jump out of the frame.
  const wrap = (n, span) => ((n % span) + span) % span;
  const scenery = (g, dist, span, count, draw) => {
    for (let i = 0; i < count; i++) draw(wrap((i * span) / count - dist, span) - span / 2, i);
  };

  // A skin can bring its own place: colours for the board and ground, and what stands on it.
  clay.set = (g, s, k, name, { id = '', board: sky = '#8fc7e8', ground = '#6cb046', draw } = {}) => {
    const take = Math.floor(s.time * 12) % 4;
    const board = baked(`clay.board${id}`, 78, 48, k, (c) => {
      const rand = rng(3);
      c.translate(39, 46);
      clay.piece(c, lump([[-36, -1], [-37, -20], [-35, -43], [-12, -44.4], [14, -43.6], [35, -44], [37, -22], [36, -1]], 0.5, rand), sky, '', '', rand, [-37, -45, 74, 45]);
    });
    g.save();
    g.translate(-39, -46);
    lay(g, board);
    g.restore();
    const thing = (name, w, h, make, still) => baked(`clay.${name}.${still ? 0 : take % 2}`, w, h, k, (c) => make(c, rng((still ? 0 : take % 2) * 7 + name.length)));
    const place = (img, x, y) => {
      g.save();
      g.translate(x, y);
      lay(g, img);
      g.restore();
    };
    const wobble = (i) => (hash(i, Math.floor(s.time * 12)) - 0.5) * 0.5;
    const frame = P('M-35 -2V-42.6H35V-2Z');
    inside(g, frame, () => {
      if (draw) return void draw(g, s, { thing, place, wobble });
      const cloud = thing('cloud', 16, 9, (c, rand) => clay.piece(c, lump([[1, 7], [2, 3.4], [6, 3], [8, 0.8], [11.4, 2], [12, 4], [15, 5], [15, 8], [8, 8.6]], 0.5, rand), '#fbf6ee', '', '', rand, [1, 0, 14, 9]));
      scenery(g, s.dist * 0.2, 96, 3, (x, i) => {
        ink(g, P(`M${x + 8} -46V${-37 + i * 3}`), 0.25, 'rgba(60, 60, 70, 0.7)'); // hung on a wire
        place(cloud, x, -40 + i * 3 + wobble(i));
      });
      const sun = thing('sun', 12, 12, (c, rand) => {
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * TAU + 0.2;
          clay.ball(c, 6 + Math.cos(a) * 5, 6 + Math.sin(a) * 5, 0.95, '#ffb52e', '', '', rand);
        }
        clay.ball(c, 6, 6, 3.9, '#ffd84a', '', '', rand);
      });
      place(sun, 19 + wobble(9), -42 + wobble(8));
      const hill = thing('hill', 44, 18, (c, rand) => clay.piece(c, lump([[0, 18], [6, 9], [16, 3], [27, 2.4], [37, 8], [44, 18]], 0.8, rand), '#7fbf5a', '', '', rand, [0, 2, 44, 16]), true);
      scenery(g, s.dist * 0.45, 114, 3, (x) => place(hill, x - 12, -19));
      const tree = thing('tree', 12, 18, (c, rand) => {
        clay.piece(c, lump([[5, 18], [5, 9], [7.4, 9], [7.6, 18]], 0.3, rand), '#9a6238', '', '', rand, [5, 9, 3, 9]);
        clay.ball(c, 6, 6, 5, '#4f9a3c', '', '', rand);
        for (const [x, y] of [[4, 4.6], [8, 6], [6, 8.6]]) clay.ball(c, x, y, 0.95, '#e8484f', '', '', rand);
      });
      const flower = thing('flower', 7, 12, (c, rand) => {
        clay.piece(c, lump([[3, 12], [3.1, 5], [4, 5], [4.1, 12]], 0.15, rand), '#4f9a3c', '', '', rand, [3, 5, 1.2, 7]);
        for (let i = 0; i < 5; i++) clay.ball(c, 3.5 + Math.cos((i / 5) * TAU) * 1.9, 3.6 + Math.sin((i / 5) * TAU) * 1.9, 1.3, '#f48fb8', '', '', rand);
        clay.ball(c, 3.5, 3.6, 1.1, '#ffd84a', '', '', rand);
      });
      scenery(g, s.dist * 0.8, 120, 5, (x, i) => place(i % 2 ? tree : flower, x, (i % 2 ? -20 : -14) + wobble(i)));
    });
    // Lawn along the front of the board.
    const lawn = baked(`clay.lawn${id}`, 78, 6, k, (c) => {
      const rand = rng(12);
      clay.piece(c, lump([[2, 5.6], [1.4, 2.6], [12, 1], [24, 2], [39, 0.8], [54, 2], [66, 1], [76.4, 2.4], [76, 5.6], [39, 6]], 0.5, rand), ground, '', '', rand, [1, 0.6, 76, 5.4]);
    });
    g.save();
    g.translate(-39, -5.6);
    lay(g, lawn);
    g.restore();
    // Every so often the animator is still in shot.
    const beat = Math.floor(s.time * 12);
    if (beat % 211 < 2 && s.time > 3) {
      const hand = baked('clay.hand', 30, 46, k, (c) => {
        const rand = rng(4);
        const skin = { round: 2.4, dome: 3, dark: 0.45, wrap: 0.4, gloss: 0.45, shine: 24, paint: (x, y, out) => ((out[0] = 170), (out[1] = 190), (out[2] = 235)) };
        for (const d of ['M9 30C8 36 9 42 11 45C13.4 45.6 14 43 13.4 40L14 30Z', 'M14 30C14 36 15.4 40 17.4 43C19.6 43.4 20 41 19 38L18.6 29Z', 'M19 27C21 32 23 36 25.6 38C27.6 37.6 27 35 25.6 32.6L22.4 25Z']) sculpt(c, P(d), [8, 24, 20, 22], skin);
        sculpt(c, lump([[7, -6], [6, 14], [7, 27], [11, 33], [18, 32], [23, 27], [23, 14], [21, -6]], 0.2, rand), [6, -6, 18, 40], skin);
      });
      g.save();
      g.translate(-13, -62);
      lay(g, hand);
      g.restore();
    }
  };

  const slanted = P('M-34 -44.6L38 -42.4L34.4 -0.4L-37.6 -0.4Z');
  manga.set = (g, s, k, name, { draw, calm = ['bu', 'ro', 'ro'], loud = ['go', 'o', 'o', 'o'] } = {}) => {
    const take = Math.floor(s.time * 8) % 2;
    ink(g, slanted, 4.4, '#ffffff');
    g.fillStyle = '#ffffff';
    g.fill(slanted);
    inside(g, slanted, () => {
      const fast = s.speed > 0.3;
      const sky = baked('manga.sky', 84, 46, k, (c) => dots(c, [0, 0, 84, 46], 1.25, (x, y) => 0.58 * Math.max(0, 1 - y / 30), '#14121c'));
      if (!fast && draw) draw(g, s, k);
      else if (!fast) {
        g.save();
        g.translate(-42, -45.4);
        lay(g, sky);
        g.restore();
        // A town in the distance: flat blacks, lit windows, telephone wires.
        scenery(g, s.dist * 0.35, 112, 8, (x, i) => {
          const h = 11 + hash(i, 3) * 15;
          const w = 9 + hash(i, 5) * 6;
          const p = P(`M${x} 0V${-h}H${x + w * 0.4}V${-h - 2.4}H${x + w}V0Z`);
          g.fillStyle = i % 3 ? '#ffffff' : '#14121c';
          g.fill(p);
          ink(g, p, 0.5);
          g.fillStyle = i % 3 ? '#14121c' : '#ffffff';
          for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) if (hash(i * 9 + a, b) > 0.35) g.fillRect(x + 1.6 + a * 2.8, -h + 2 + b * 3, 1.3, 1.6);
          if (i % 3) for (let q = 0; q < 6; q++) manga.stroke(g, x + w - 0.4, -h + q * 2 + 1, x + w * 0.6, -h + q * 2 + 3, 0.4); // hatching on the dark side
        });
        scenery(g, s.dist * 0.7, 92, 2, (x) => {
          manga.stroke(g, x, 0.5, x + 0.5, -39, 1.5);
          manga.stroke(g, x - 5, -34, x + 6, -34.6, 0.9);
          ink(g, P(`M${x - 46} -34Q${x - 23} -28 ${x} -34.4Q${x + 23} -28 ${x + 46} -34`), 0.35);
        });
      } else {
        // Too fast for scenery: the background turns into the motion itself.
        const rand = rng(Math.floor(s.time * 14));
        for (let i = 0; i < 46; i++) {
          const y = -45 + rand() * 45;
          const x = 42 - rand() * 14;
          manga.stroke(g, x, y, x - 46 - rand() * 50, y, 0.3 + rand() * rand() * 2.6);
        }
      }
      // The engine, spelled out: buroro when cruising, goooo at speed.
      const word = fast ? loud : s.v > 4 ? calm : [];
      word.forEach((c, i) => kana(g, c, (fast ? -35 : -33) + i * (fast ? 7.6 : 6.4), -42 + i * (fast ? 3.4 : 2.6) + (hash(i, Math.floor(s.time * 12)) - 0.5) * (fast ? 1 : 0.4), fast ? 9 : 6.2, -0.08));
    });
    ink(g, slanted, 1.15 + take * 0.12);
  };

  // Sound effects drawn as brush strokes, so they don't depend on installed fonts.
  const KANA = {
    do: [[[0.35, 0.02], [0.35, 0.98]], [[0.35, 0.34], [0.76, 0.6]], [[0.62, 0.04], [0.7, 0.22]], [[0.82, 0], [0.9, 0.18]]],
    go: [[[0.12, 0.2], [0.72, 0.2], [0.7, 0.88]], [[0.08, 0.86], [0.74, 0.86]], [[0.8, 0.0], [0.86, 0.17]], [[0.97, -0.04], [1.03, 0.13]]],
    bu: [[[0.1, 0.2], [0.74, 0.2], [0.62, 0.62], [0.26, 0.98]], [[0.8, 0.0], [0.86, 0.17]], [[0.97, -0.04], [1.03, 0.13]]],
    ga: [[[0.08, 0.32], [0.76, 0.32], [0.68, 0.92], [0.52, 0.84]], [[0.42, 0.06], [0.36, 0.55], [0.1, 0.96]], [[0.82, 0], [0.88, 0.17]], [[0.98, -0.04], [1.04, 0.13]]],
    za: [[[0.02, 0.36], [0.88, 0.36]], [[0.26, 0.12], [0.26, 0.62]], [[0.62, 0.1], [0.62, 0.54], [0.54, 0.8], [0.34, 0.98]], [[0.82, 0], [0.88, 0.17]], [[0.98, -0.04], [1.04, 0.13]]],
    zu: [[[0.12, 0.18], [0.7, 0.18], [0.5, 0.58], [0.08, 0.94]], [[0.48, 0.58], [0.84, 0.94]], [[0.82, 0], [0.88, 0.17]], [[0.98, -0.04], [1.04, 0.13]]],
    n: [[[0.1, 0.2], [0.34, 0.38]], [[0.12, 0.92], [0.52, 0.78], [0.9, 0.28]]],
    long: [[[0.04, 0.5], [0.96, 0.5]]],
    ra: [[[0.2, 0.1], [0.8, 0.1]], [[0.08, 0.38], [0.9, 0.38], [0.74, 0.72], [0.34, 0.98]]],
    me: [[[0.8, 0.06], [0.6, 0.55], [0.1, 0.96]], [[0.24, 0.3], [0.82, 0.76]]],
    ru: [[[0.3, 0.12], [0.28, 0.6], [0.06, 0.92]], [[0.58, 0.06], [0.58, 0.9], [0.96, 0.56]]],
    ki: [[[0.14, 0.32], [0.84, 0.22]], [[0.08, 0.62], [0.92, 0.5]], [[0.42, 0.04], [0.6, 0.98]]],
    shi: [[[0.12, 0.14], [0.34, 0.28]], [[0.02, 0.44], [0.24, 0.56]], [[0.12, 0.94], [0.55, 0.8], [0.92, 0.3]]],
    bo: [[[0.08, 0.32], [0.84, 0.32]], [[0.46, 0.06], [0.46, 0.96], [0.35, 0.9]], [[0.24, 0.5], [0.08, 0.8]], [[0.66, 0.5], [0.84, 0.8]], [[0.84, -0.02], [0.9, 0.15]], [[1, -0.06], [1.06, 0.11]]],
    ro: [[[0.16, 0.2], [0.84, 0.2], [0.82, 0.86], [0.18, 0.86], [0.16, 0.2]]],
    o: [[[0.08, 0.34], [0.92, 0.34]], [[0.6, 0.06], [0.6, 0.96], [0.46, 0.88]], [[0.58, 0.36], [0.12, 0.8]]],
  };
  function strokes(which, size = 1) {
    const p = new Path2D();
    for (const line of KANA[which]) line.forEach(([a, b], i) => (i ? p.lineTo(a * size, b * size) : p.moveTo(a * size, b * size)));
    return p;
  }
  function kana(g, which, x, y, size, turn = 0.12) {
    g.save();
    g.translate(x, y);
    g.rotate(turn);
    const p = strokes(which, size);
    ink(g, p, size * 0.36, '#ffffff');
    ink(g, p, size * 0.2);
    g.restore();
  }

  const CAPTIONS = [
    'MEANWHILE, ON THE TASKBAR...', 'THE FROG DROVE ON.', 'BUT WHO WAS TYPING?', 'LITTLE DID HE KNOW...', 'NO TICKET COULD STOP HIM!', 'LATER, SAME TASKBAR...',
  ];
  const skyline = (g, s, k) => {
    const moon = oval(22, -31, 7);
    comic.color(g, moon, '#ffd91a');
    comic.tint(g, moon, [15, -38, 30, -24], '#ff9a1a', 0.4);
    ink(g, moon, 0.7);
    const town = (name, color, dot, seed) => baked(`comic.${name}`, 128, 34, k, (c) => {
      let d = 'M0 34';
      let x = 0;
      const rand = rng(seed);
      const lit = [];
      while (x < 124) {
        const w = Math.min(8 + rand() * 9, 128 - x);
        const h = 10 + rand() * 19;
        d += `V${34 - h}H${x + w}`;
        for (let a = 0; a < Math.floor(w / 3); a++) for (let b = 0; b < h / 4 - 1; b++) if (rand() > 0.45) lit.push([x + 1.4 + a * 2.8, 36.6 - h + b * 4]);
        x += w;
      }
      const p = P(`${d}V34Z`);
      c.fillStyle = '#f3e3ba';
      c.fill(p);
      comic.color(c, p, color);
      comic.tint(c, p, [0, 0, 128, 34], dot, 0.5);
      c.fillStyle = '#ffe23a';
      for (const [a, b] of lit) c.fillRect(a, b, 1.5, 2.2);
      ink(c, p, 0.9);
    });
    const roll = (img, dist, y) => {
      const at = -wrap(dist, 128);
      for (const x of [at - 40, at + 88]) {
        g.save();
        g.translate(x, y);
        g.drawImage(img, EDGE * k, 0, 128 * k, img.height, 0, -EDGE, 128, img.height / k);
        g.restore();
      }
    };
    roll(town('far', '#e86aa8', '#c42a78', 5), s.dist * 0.2, -35);
    roll(town('near', '#5a3fae', '#2b1a6b', 9), s.dist * 0.5, -26);
  };
  comic.set = (g, s, k, name, { draw, shout = 'VROOOM!', captions = CAPTIONS } = {}) => {
    const card = P('M-36 -44H36V0H-36Z');
    ink(g, card, 5, '#ffffff');
    // Cheap paper: yellowed, with flecks in it.
    const paper = baked('comic.paper', 76, 46, k, (c) => {
      c.fillStyle = '#f3e3ba';
      c.fillRect(-2, -2, 80, 50);
      for (let i = 0; i < 700; i++) {
        c.fillStyle = hash(i, 1) > 0.5 ? 'rgba(120, 80, 30, 0.13)' : 'rgba(255, 255, 255, 0.25)';
        c.fillRect(hash(i, 2) * 78 - 1, hash(i, 3) * 48 - 1, 0.3 + hash(i, 4) * 0.8, 0.25);
      }
      dots(c, [-2, -2, 78, 30], 2.1, (x, y) => 0.86 * (1 - y / 44), '#35b4e8');
    });
    inside(g, card, () => {
      g.save();
      g.translate(-38, -45);
      lay(g, paper);
      g.restore();
      if (draw) draw(g, s, k);
      else skyline(g, s, k);
      g.fillStyle = '#14121c';
      g.fillRect(-40, -2.4, 80, 3);
      if (s.speed > 0.3) {
        // Say it out loud.
        const grow = 1 + Math.sin(s.time * 14) * 0.05;
        g.save();
        g.translate(-9, -32);
        g.rotate(-0.14);
        g.scale(grow, grow);
        g.font = 'italic 900 10px Impact, "Arial Black", sans-serif';
        g.textAlign = 'center';
        g.lineJoin = 'round';
        g.lineWidth = 3;
        g.strokeStyle = '#14121c';
        g.strokeText(shout, 0, 0);
        g.fillStyle = '#ffe23a';
        g.fillText(shout, 0, 0);
        g.restore();
      }
    });
    ink(g, card, 1.5);
    const turn = Math.floor(s.time / 7);
    if (s.time % 7 < 3.6 && s.speed <= 0.3) {
      const str = captions[turn % captions.length].replace(/\bFROG\b/g, wheelhouse.who.toUpperCase());
      g.font = 'bold 3px "Comic Sans MS", "Segoe UI", sans-serif';
      const w = Math.min(68, g.measureText(str).width + 4);
      const p = P(`M-37.6 -46.4h${w}v6.2h${-w}Z`);
      g.fillStyle = '#ffffff';
      g.fill(p);
      comic.color(g, p, '#ffe23a');
      ink(g, p, 0.8);
      g.fillStyle = '#14121c';
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.fillText(str, -35.6, -43.1, 64);
    }
  };

  marble.set = (g, s, k, name, { id = '', wall: paintWall, draw, label = 'PLEASE DO NOT HONK' } = {}) => {
    // A gallery at night: red walls, a spotlight, columns sliding by, and a label.
    const wall = baked(`marble.wall${id}`, 78, 46, k, (c) => {
      c.fillStyle = '#4b1420';
      const room = P('M2 1H76V46H2Z');
      c.fill(room);
      inside(c, room, () => {
        if (paintWall) return void paintWall(c);
        for (let x = 3; x < 78; x += 4) for (let y = 3; y < 36; y += 5) ink(c, P(`M${x} ${y + ((x / 4) % 2 ? 2.5 : 0)}l1.1 1.6l-1.1 1.6l-1.1 -1.6Z`), 0.25, 'rgba(255, 190, 120, 0.14)'); // damask
        c.fillStyle = glow(c, 39, 24, 34, 'rgba(255, 228, 180, 0.6)', 'rgba(255, 200, 140, 0.16)', 'rgba(20, 0, 8, 0.45)');
        c.fillRect(0, 0, 80, 48);
        c.fillStyle = 'rgba(255, 240, 205, 0.16)';
        c.fill(P('M33 0H45L64 46H14Z'));
        // Polished floor.
        c.fillStyle = down(c, 39, 46, '#2a0b12', '#6b2a34');
        c.fillRect(0, 39, 80, 8);
      });
      marble.gilt(c, P('M0 0H78V46H76V2.4H2V46H0Z'), 0, 46, [0, 0, 78, 46]);
      marble.gilt(c, P('M2 38.2H76V39.2H2Z'), 38, 39.4);
    });
    g.save();
    g.translate(-39, -46);
    lay(g, wall);
    g.restore();
    inside(g, P('M-36.6 -43.4H36.6V0H-36.6Z'), () => {
      if (draw) return void draw(g, s, k);
      const column = baked('marble.column', 12, 44, k, (c) => {
        marble.stone(c, P('M2.4 5H9.6L10 38H2Z'), [2, 5, 8, 33], 61, 1, (px) => Math.sin(px * 4.6) * 0.3);
        marble.stone(c, P('M0 0H12V2.4L10 5H2L0 2.4Z'), [0, 0, 12, 5], 62, 0);
        for (const x of [2.2, 9.8]) marble.stone(c, oval(x, 3, 1.8), [x - 1.8, 1.2, 3.6, 3.6], 63, 0);
        marble.stone(c, P('M0.6 38H11.4V44H0.6Z'), [0.6, 38, 10.8, 6], 64, 0);
      });
      scenery(g, s.dist * 0.5, 132, 4, (x) => {
        g.save();
        g.translate(x - 6, -43.6);
        lay(g, column);
        g.restore();
      });
      // Dust in the spotlight.
      for (let i = 0; i < 9; i++) {
        g.fillStyle = `rgba(255, 236, 200, ${0.25 + 0.25 * Math.sin(s.time * 1.3 + i * 2)})`;
        g.fill(oval(Math.sin(s.time * 0.22 + i * 1.9) * 21, -40 + wrap(s.time * (0.9 + (i % 3) * 0.4) + i * 7, 36), 0.35));
      }
    });
    const plate = baked(`marble.plate${id}`, 34, 6, k, (c) => {
      marble.gilt(c, P('M0 0H34V6H0Z'), 0, 6, [0, 0, 34, 6]);
      c.fillStyle = 'rgba(70, 40, 6, 0.95)';
      c.font = 'bold 2.7px Georgia, "Times New Roman", serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(label, 17, 3.2, 31.6);
    });
    g.save();
    g.translate(-17, -43);
    lay(g, plate);
    g.restore();
  };

  aero.set = (g, s, k, name, { draw } = {}) => {
    // A window on a better desktop: frosted frame, jelly buttons, endless summer inside.
    const pane = new Path2D();
    pane.roundRect(-38, -47, 76, 47.6, 3.4);
    g.save();
    g.shadowColor = 'rgba(0, 40, 90, 0.6)';
    g.shadowBlur = 14;
    g.fillStyle = 'rgba(190, 228, 250, 0.72)';
    g.fill(pane);
    g.restore();
    inside(g, pane, () => {
      g.fillStyle = down(g, -47, -38, 'rgba(255, 255, 255, 0.85)', 'rgba(255, 255, 255, 0.3)');
      g.fillRect(-38, -47, 76, 4);
      g.fillStyle = 'rgba(255, 255, 255, 0.28)';
      for (const x of [-30, -4, 16]) g.fill(P(`M${x} -47h9l-8 48h-9Z`)); // light raking across the frame
    });
    ink(g, pane, 0.45, 'rgba(255, 255, 255, 0.95)');
    ink(g, pane, 0.2, 'rgba(10, 50, 90, 0.75)');
    g.font = '3.3px "Segoe UI", Frutiger, sans-serif';
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.save();
    g.shadowColor = '#ffffff';
    g.shadowBlur = 9;
    g.fillStyle = '#0b2f50';
    for (let i = 0; i < 2; i++) g.fillText(name, -34.6, -43.3);
    g.restore();
    const buttons = baked('aero.buttons', 22, 6, k, (c) => {
      [['#dff3ff', '#7fb8dc', '#3a7fae'], ['#dff3ff', '#7fb8dc', '#3a7fae'], ['#ffd0c4', '#e8513a', '#8f1408']].forEach((color, i) => {
        const p = new Path2D();
        p.roundRect(i * 6.4 + 0.4, 0.4, i === 2 ? 8.4 : 6, 4.2, 1.1);
        aero.gel(c, p, [i * 6.4 + 0.4, 0.4, i === 2 ? 8.4 : 6, 4.2], color);
      });
      ink(c, P('M2.2 3.4H4.6M8.6 1.6H11V3.6H8.6ZM16 1.5L18.2 3.7M18.2 1.5L16 3.7'), 0.5, '#ffffff');
    });
    g.save();
    g.translate(14.4, -46.4);
    lay(g, buttons);
    g.restore();

    const view = new Path2D();
    view.roundRect(-35.6, -39.6, 71.2, 39.2, 1.4);
    inside(g, view, () => {
      if (draw) return void draw(g, s, k);
      g.fillStyle = down(g, -40, 0, '#1b7fd6', '#6cc4f7', '#d9f6ff', '#f6fff0');
      g.fillRect(-36, -40, 72, 40);
      aero.sun(g, 21, -31, 19);
      // Ribbons of light.
      for (const [y, color, speed] of [[-27, 'rgba(255, 255, 255, 0.5)', 0.9], [-31, 'rgba(150, 255, 215, 0.45)', 0.6]]) {
        const p = new Path2D();
        for (let x = -38; x <= 38; x += 4) p.lineTo(x, y + Math.sin(x * 0.07 + s.time * speed) * 4);
        for (let x = 38; x >= -38; x -= 4) p.lineTo(x, y + 3 + Math.sin(x * 0.08 + s.time * speed + 0.8) * 6);
        g.fillStyle = color;
        g.fill(p);
      }
      scenery(g, s.dist * 0.15, 100, 3, (x, i) => {
        g.fillStyle = 'rgba(255, 255, 255, 0.94)';
        for (const [a, b, rad] of [[0, 0, 4.4], [5, 1, 3.4], [-5, 1.2, 3.2], [2, -2, 3.2]]) g.fill(oval(x + a, -32 + i * 3.4 + b, rad, rad * 0.72));
      });
      for (const [base, a, b, w, rate, amp] of [[17, '#cdf48a', '#6cc832', 0.05, 0.25, 4], [10, '#a6ea48', '#36981a', 0.07, 0.55, 2.6]]) {
        const p = P('M-38 1');
        for (let x = -38; x <= 40; x += 3) p.lineTo(x, -base - Math.sin((x + s.dist * rate) * w) * amp);
        p.lineTo(40, 1);
        p.closePath();
        g.fillStyle = down(g, -base - amp, 0, a, b);
        g.fill(p);
        ink(g, p, 0.35, 'rgba(255, 255, 255, 0.75)');
      }
      // Blades of grass, dew and two butterflies up front.
      scenery(g, s.dist, 78, 26, (x, i) => {
        const h = 3 + hash(i, 1) * 5;
        const bend = Math.sin(s.time * 2 + i) * 0.7 - s.speed * 2;
        g.fillStyle = down(g, -h, 0, '#d6ff8a', '#3fa51c');
        g.fill(P(`M${x - 0.7} 1Q${x} ${-h * 0.5} ${x + bend} ${-h}Q${x + 0.9} ${-h * 0.5} ${x + 0.8} 1Z`));
        if (i % 6 === 0) aero.bead(g, x + bend, -h + 0.4, 0.6);
      });
      for (const [i, color] of [[0, '#ff9a2e'], [1, '#4fc3f7']]) {
        const x = Math.sin(s.time * 0.5 + i * 3) * 27;
        const y = -25 + Math.sin(s.time * 1.3 + i * 2) * 6;
        const flap = Math.abs(Math.sin(s.time * 11 + i));
        g.fillStyle = color;
        for (const side of [-1, 1]) {
          g.fill(oval(x + side * 1.3 * flap, y - 0.8, 1.5 * flap + 0.2, 1.5, side * 0.5));
          g.fill(oval(x + side * 1 * flap, y + 0.9, 1.05 * flap + 0.2, 1.1, -side * 0.5));
        }
        ink(g, P(`M${x} ${y - 1.6}V${y + 1.6}`), 0.4, '#12324a');
      }
      for (let i = 0; i < 8; i++) aero.bubble(g, -34 + wrap(i * 23 - s.dist * 0.3, 68), -4 - wrap(s.time * (3 + (i % 3)) + i * 9, 34), 1 + (i % 4) * 0.7);
      aero.flare(g, 21, -31, 5, 0.5);
    });
    ink(g, view, 0.4, 'rgba(10, 70, 120, 0.6)');
  };

  // ---------- the first ten bodies ----------
  // draw: the body itself, painted once per take. seat: the frog's middle. window: where it can be seen,
  // or open: true when it sits behind the body. live / behind: parts that move.
  const BODIES = {};

  BODIES['body.claybuggy'] = {
    style: 'clay', size: [40, 17], axles: [9, 31], seat: [23, 5.4], top: [18, 1], nose: [35, 10], pipe: [2, 14],
    window: P('M18.5 8.6C18.6 4.5 20 2.8 23.5 2.9C27 3 29.4 5.4 30.4 8.6Z'),
    draw(g, take) {
      const rand = rng(take + 1);
      const shell = lump([[1, 13], [1.6, 9], [5, 7.4], [9, 3], [15, 0.4], [22, 0.6], [28, 3], [32, 7.4], [37, 9], [39, 12.4], [37.6, 16], [28, 17], [12, 17], [3, 16.4]], 0.55, rand);
      clay.piece(g, shell, '#f0883a', '#b4511c', '#ffc27a', rand, [0, 0, 40, 17]);
      for (const w of [[[8.6, 8.6], [10, 5], [13.6, 3], [16.4, 3], [16.6, 8.6]], [[18.5, 8.6], [18.6, 4.4], [20.6, 2.9], [25, 3.2], [28.4, 5.6], [30.4, 8.6]]]) {
        clay.piece(g, lump(w, 0.3, rand), '#a8d8e6', '#6aa6bd', '#e2f6fb', rand, [w[0][0], 3, 12, 6]);
      }
      for (const x of [9, 31]) clay.piece(g, lump([[x - 6, 17], [x - 5, 12.6], [x, 10.6], [x + 5, 12.6], [x + 6, 17]], 0.4, rand), '#d9702a', '#94410f', '#f5a25c', rand, [x - 6, 10, 12, 7]);
      clay.ball(g, 36.6, 10.6, 1.7, '#ffe27a', '#d6a431', '#fffbd6', rand);
      clay.ball(g, 2.4, 11, 1.2, '#d8402f', '#8f1f14', '#ff8d7a', rand);
      clay.piece(g, lump([[34, 14.4], [38.6, 14], [40.2, 15], [38.6, 16.2], [34, 16]], 0.3, rand), '#efe6d6', '#b9ab92', '#ffffff', rand, [34, 14, 6, 2]);
    },
  };

  BODIES['body.claysnail'] = {
    style: 'clay', size: [43, 21], axles: [10, 31], seat: [28, 7.6], open: true, top: [13, 0], nose: [39, 8], pipe: [2, 18],
    draw(g, take) {
      const rand = rng(take + 11);
      clay.piece(g, lump([[0.6, 19.4], [6, 16.6], [16, 14.6], [27, 13], [33, 12.4], [35, 7.6], [39, 5.4], [42.4, 8], [42.4, 13], [40, 18.4], [34, 21], [14, 21], [3, 21]], 0.5, rand), '#edc667', '#b0862c', '#fff0b8', rand, [0, 5, 43, 16]);
      clay.ball(g, 13.6, 10, 10, '#c9577c', '#7e2947', '#f29cb8', rand);
      // The coil: a rolled sausage of clay wound inwards.
      const coil = new Path2D();
      const rail = (side) => Array.from({ length: 62 }, (_, i) => {
        const t = i * 0.25;
        const rad = 0.6 + t * 0.53 + side * (0.72 - (i > 56 ? (i - 56) * 0.1 : 0));
        return [13.6 + Math.cos(t + 0.4) * Math.max(0, rad), 10.2 + Math.sin(t + 0.4) * Math.max(0, rad)];
      });
      [...rail(1), ...rail(-1).reverse()].forEach(([x, y], i) => (i ? coil.lineTo(x, y) : coil.moveTo(x, y)));
      coil.closePath();
      clay.piece(g, coil, '#f2a5c0', '#7e2947', '#ffd5e2', rand, [4, 0.6, 19.6, 19.6]);
      for (const [x, y, bend] of [[37, 0.4, -0.6], [41.4, 0.9, 0.7]]) {
        clay.piece(g, lump([[38.6 + bend, 7], [x - 0.7, y + 1], [x + 0.7, y + 1], [40 + bend, 7]], 0.25, rand), '#edc667', '#b0862c', '#fff0b8', rand, [x - 2, y, 4, 7]);
        clay.ball(g, x, y, 1.6, '#fbf6ea', '#cfc4ae', '#ffffff', rand);
        g.fillStyle = '#241c1a';
        g.fill(oval(x + 0.6, y + 0.1, 0.65));
      }
      g.beginPath();
      g.arc(40, 10.4, 1.8, 0.4, 2.4);
      g.lineWidth = 0.6;
      g.strokeStyle = '#8a6218';
      g.stroke();
      // A saddle for the driver.
      clay.piece(g, lump([[22.6, 14.4], [23, 11.6], [28, 12.4], [32.6, 11.4], [33, 13.4], [28, 15]], 0.3, rand), '#5b8fd0', '#2f5a94', '#a4c8f2', rand, [22, 11, 11, 4]);
    },
  };

  // Ink lines streaming past a manga car, longer the faster it goes.
  const speedLines = (g, s, [w, h]) => {
    if (s.speed < 0.12) return;
    const rand = rng(Math.floor(s.time * 14));
    for (let i = 0; i < 9; i++) {
      const y = -2 + rand() * (h + 5);
      const x = 4 + rand() * 10;
      const len = (14 + rand() * 34) * s.speed;
      g.save();
      g.globalAlpha = 0.9;
      ink(g, P(`M${x} ${y}h${-len}`), 0.95, '#ffffff');
      g.restore();
      manga.stroke(g, x, y, x - len, y, 0.75);
    }
  };

  BODIES['body.mangaracer'] = {
    style: 'manga', size: [48, 14], axles: [10, 38], seat: [25.6, 5.6], top: [21, 0], nose: [42, 8], pipe: [1, 11],
    window: P('M19.5 6.8L22.6 1.6C25 1 28 1.3 30 2.6L35.6 6.8Z'),
    behind: speedLines,
    draw(g) {
      const shell = P('M1 6.4L0.4 4.2L3 3.4L9 5.2C13 3 17 0.4 23 0.1C28 0 31.4 1.8 36.6 5.8C41.6 6.4 46 8 47.6 10.6L47 13.4L1.6 13.6Z');
      const wing = P('M-1 0.4L7 -0.6L7.4 1L4.6 1.8L5 4.4L3.4 4.4L2.8 2L-0.8 2.2Z');
      manga.paper(g, wing);
      manga.paper(g, shell);
      g.fillStyle = '#14121c';
      g.fill(wing);
      manga.tone(g, shell, [0, 8, 48, 14], 0.44);
      ink(g, shell, 0.95);
      // Glass: solid black with two white slashes.
      const glass = P('M11.5 6.8C14 4.4 16.4 2.7 20.6 1.7L17.8 6.8ZM19.5 6.8L22.6 1.6C25 1 28 1.3 30 2.6L35.6 6.8Z');
      g.fillStyle = '#14121c';
      g.fill(glass);
      inside(g, P('M11.5 6.8C14 4.4 16.4 2.7 20.6 1.7L17.8 6.8Z'), () => {
        g.fillStyle = '#ffffff';
        g.fill(P('M14 7L17.6 1.4L18.6 1.4L15 7Z'));
      });
      inside(g, P('M19.5 6.8L22.6 1.6C25 1 28 1.3 30 2.6L35.6 6.8Z'), () => {
        g.fillStyle = '#ffffff';
        g.fillRect(18, 0, 20, 8);
        dots(g, [18, 0, 37, 8], 0.95, 0.18, '#14121c');
      });
      manga.stroke(g, 4, 8, 34, 8.6, 0.8);
      manga.stroke(g, 18.4, 7, 17.6, 13, 0.6);
      manga.stroke(g, 45.6, 10.6, 38, 8.2, 0.9);
      const lamp = P('M39.6 7.6L45.2 9.5L42.4 9.9Z');
      g.fillStyle = '#ffffff';
      g.fill(lamp);
      ink(g, lamp, 0.4);
      const badge = oval(23.6, 10.7, 2.3);
      g.fillStyle = '#ffffff';
      g.fill(badge);
      ink(g, badge, 0.45);
      ink(g, P('M22.6 9.5h2l-1.2 2.6'), 0.6);
      for (const ax of [10, 38]) {
        g.fillStyle = '#14121c';
        g.fill(P(`M${ax - 5.4} 14a5.4 5.2 0 0 1 10.8 0Z`));
      }
    },
  };

  BODIES['body.mecha'] = {
    style: 'manga', size: [46, 25], axles: [10, 35], seat: [27.4, 7.4], top: [19, 1], nose: [36, 12], pipe: [1, 19],
    window: P('M21.6 11.4L23.4 4.6L31 4L35 11.4Z'),
    behind: speedLines,
    draw(g) {
      const plate = (d, tone = 0, w = 0.75) => {
        const p = P(d);
        manga.paper(g, p);
        if (tone) manga.tone(g, p, [-6, -6, 52, 26], tone);
        ink(g, p, w);
        return p;
      };
      // Cannon over the shoulder, then the legs folded into a chassis, body and shoulder guard.
      plate('M4 1.6L34 -1.4L34.6 -4.4L46.6 -4.8L47 0.6L35 0.8L34.6 -0.4L6 4.8Z', 0.36);
      plate('M43.4 -4.6L48.2 -5.2L48.6 1L43.8 0.6Z');
      g.fillStyle = '#14121c';
      g.fill(P('M47.4 -3.6L48.4 -3.7L48.6 -0.4L47.5 -0.4Z'));
      plate('M1 16L5 13.6L40 13.2L45.4 17.6L45 24L38 25L4 25L0.6 22.4Z', 0.33);
      plate('M10 14.6L13.4 5L20.6 2.6L36 2.4L41 9.4L44.6 13L42 17L14 17.6Z');
      plate('M3 8.4L9.6 4L18.4 6.4L18.8 14L13 18.4L4.6 15.6Z', 0.24, 0.9);
      g.fillStyle = '#ffffff';
      g.fill(P('M21.6 11.4L23.4 4.6L31 4L35 11.4Z'));
      dots(g, [22, 9, 34, 11], 0.95, 0.2, '#14121c');
      ink(g, P('M21.6 11.4L23.4 4.6L31 4L35 11.4Z'), 0.7);
      plate('M36.6 6.4L48 9.8L38.4 10.4Z', 0, 0.6); // brow horn
      plate('M31 -1.8L33 4.2L28.6 4Z', 0, 0.6);
      manga.stroke(g, 14, 15.4, 42, 14.8, 0.9);
      manga.stroke(g, 5.4, 10, 17, 10.6, 0.7);
      manga.stroke(g, 6, 20, 40, 19.4, 0.8);
      for (const [x, y] of [[8, 13], [15.6, 12], [24, 20.6], [28, 20.5], [32, 20.4]]) {
        ink(g, oval(x, y, 0.75), 0.35);
        g.fillStyle = '#14121c';
        g.fill(oval(x, y, 0.28));
      }
      const mark = P('M36.4 12.6l1.1 -2.4l1.2 2.4l2.5 0.3l-1.8 1.7l0.4 2.4l-2.3 -1.2l-2.2 1.2l0.5 -2.4l-1.8 -1.7Z');
      g.fillStyle = '#14121c';
      g.fill(mark);
      for (const ax of [10, 35]) {
        g.fillStyle = '#14121c';
        g.fill(P(`M${ax - 5.4} 25a5.4 5.4 0 0 1 10.8 0Z`));
      }
    },
  };

  BODIES['body.hotrod'] = {
    style: 'comic', size: [46, 17], axles: [10, 36], seat: [17.6, 6], top: [14, 0.6], nose: [40, 10], pipe: [1, 14],
    window: P('M14.4 9L15.6 3.4L22 3.2L23.4 9Z'),
    draw(g) {
      const shell = P('M2 9.6C2 6.4 5 5.8 7 5.6L8.6 1.8C12 0.4 20 0.2 23.6 1.4L26 7.6L42.6 8.4C45.4 9.2 46 12 45.6 14.6L43 16.6L3 16.8C1.6 15 1.6 12 2 9.6Z');
      const engine = P('M28.4 8L28.6 4.6L31 4.4L31.2 2L34 1.8L34.2 4.2L38 4.2L38.4 8.4Z');
      for (const p of [shell, engine]) {
        ink(g, p, 2.4, '#ffffff');
        g.fillStyle = '#ffffff';
        g.fill(p);
      }
      comic.color(g, engine, '#cfe9f5');
      comic.tint(g, engine, [27, 1, 39, 9], '#2a8fd0', 0.35);
      ink(g, engine, 0.8);
      for (const x of [30, 32.6, 35.2]) ink(g, P(`M${x} 4.8v3`), 0.5);
      comic.color(g, shell, '#ee2a2a');
      comic.tint(g, P('M3 9C3 7 6 6.6 7.6 6.4L9.4 2.6C13 1.4 19 1.2 22.8 2.2L24 5L26 8.4L42 9.2L43 11L3 11Z'), [2, 0, 45, 6], '#ff9db0', 0.5);
      comic.tint(g, shell, [2, 13, 46, 17], '#8f0f2a', 0.5);
      const flames = P('M44.6 9.6C40 9 34 9.4 29 10.8C32 11 33 11.4 34 12C28 11.6 22 12 16.6 13.6C20 13.6 22 14 23.4 14.6C28 14 36 14.6 44.8 14Z');
      comic.color(g, flames, '#ffd91a');
      comic.tint(g, flames, [16, 12, 46, 15], '#ff8c1a', 0.45);
      ink(g, flames, 0.5);
      const glass = P('M10 8.8L11.2 3.6L13.6 3.3L13 8.9ZM14.4 9L15.6 3.4L22 3.2L23.4 9Z');
      g.fillStyle = '#ffffff';
      g.fill(glass);
      comic.tint(g, glass, [9, 3, 24, 9], '#6fd3f2', 0.45);
      ink(g, glass, 0.6);
      ink(g, shell, 1.15);
      ink(g, P('M24.4 9.4L24 16'), 0.6);
      const lamp = oval(43.4, 8.6, 1.9);
      g.fillStyle = '#ffffff';
      g.fill(lamp);
      comic.color(g, oval(43.4, 8.6, 1.4), '#ffef7a');
      ink(g, lamp, 0.65);
      const pipe = P('M27 14.8L6 16.2L-1.4 15.4L-1.4 13.8L6 14.4L26.6 13Z');
      ink(g, pipe, 1.6, '#ffffff');
      g.fillStyle = '#ffffff';
      g.fill(pipe);
      comic.tint(g, pipe, [-2, 13, 28, 17], '#8b91a6', 0.35);
      ink(g, pipe, 0.55);
    },
  };

  BODIES['body.caped'] = {
    style: 'comic', size: [46, 15], axles: [10, 36], seat: [25.6, 5.2], top: [18, 0.4], nose: [41, 9], pipe: [1, 12],
    window: P('M20.6 7.6L22 2.8C25 2.2 28.6 2.8 31.6 5L34 7.6Z'),
    // The cape catches the wind.
    behind(g, s) {
      const wind = 0.35 + s.speed * 0.9;
      const long = 15 + s.speed * 15;
      const flap = (k) => Math.sin(Sprites.pace(s, 5, 9) - k * 4) * (1.4 + k * 3.2) * (0.6 + s.speed * 0.5);
      const hang = (k) => (1 - wind) * k * 3;
      const top = [];
      const low = [];
      for (let k = 0; k <= 1.001; k += 0.125) {
        top.push([9 - k * long, 4 + flap(k) * k + hang(k)]);
        low.push([9 - k * long * 0.93, 9.5 + k * 3 + flap(k + 0.15) * k + hang(k)]);
      }
      const p = new Path2D();
      top.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
      low.reverse().forEach(([x, y]) => p.lineTo(x, y));
      p.closePath();
      ink(g, p, 2.2, '#ffffff');
      g.fillStyle = '#ffffff';
      g.fill(p);
      comic.color(g, p, '#ffcf1a');
      comic.tint(g, p, [-26, 6, 10, 22], '#ff8c1a', 0.45);
      ink(g, p, 0.9);
      for (const k of [0.35, 0.65]) {
        const x = 9 - k * long;
        ink(g, P(`M9 6.4Q${(9 + x) / 2} ${6.8 + flap(k * 0.5) * 0.4 + hang(k) * 0.4} ${x} ${7.4 + flap(k) * k + hang(k)}`), 0.45);
      }
    },
    draw(g) {
      const shell = P('M1 7L-0.6 1.6L8 5C12 2.2 17 0.2 24 0.2C30 0.4 33 3.4 36.6 6.6C41.6 7 45 8.6 46 11L45.4 14.4L2 14.8C0.6 12.4 0.4 9.6 1 7Z');
      ink(g, shell, 2.4, '#ffffff');
      g.fillStyle = '#ffffff';
      g.fill(shell);
      comic.color(g, shell, '#2456d6');
      comic.tint(g, shell, [0, 0, 46, 6], '#8fc4ff', 0.48);
      comic.tint(g, shell, [0, 11, 46, 15], '#101f6b', 0.5);
      const glass = P('M12 7.6C14 5 16.6 3.6 20 3L18.8 7.6ZM20.6 7.6L22 2.8C25 2.2 28.6 2.8 31.6 5L34 7.6Z');
      g.fillStyle = '#ffffff';
      g.fill(glass);
      comic.tint(g, glass, [11, 2, 35, 8], '#6fd3f2', 0.42);
      ink(g, glass, 0.6);
      // A mask over the headlight, because secret identities matter.
      const mask = P('M35.6 6.8C39 6.2 43.6 7.4 46 9.8C44.6 11.4 41.4 11.2 39.6 10.6C37.6 10.2 36.4 9 35.6 6.8Z');
      comic.color(g, mask, '#e02a2a');
      ink(g, mask, 0.6);
      const eye = P('M39.4 8.4C41 7.8 42.8 8.4 43.8 9.6C42 10 40.4 9.8 39.4 8.4Z');
      g.fillStyle = '#ffffff';
      g.fill(eye);
      ink(g, eye, 0.45);
      // A frog-foot emblem on the door.
      const badge = oval(15, 10.8, 3);
      comic.color(g, badge, '#ffd91a');
      ink(g, badge, 0.6);
      for (const a of [-0.7, 0, 0.7]) ink(g, P(`M15 12.4L${15 + Math.sin(a) * 2.4} ${12.4 - Math.cos(a) * 3}`), 0.75);
      ink(g, shell, 1.15);
      ink(g, P('M20 8L19.6 14.4'), 0.6);
    },
  };

  BODIES['body.roadster'] = {
    style: 'marble', size: [44, 17], axles: [9, 34], seat: [18.6, 4.4], open: true, top: [7, 6.6], nose: [38, 8], pipe: [1, 14],
    draw(g) {
      const shell = P('M0.8 12C0.6 8.6 3.4 7 8 6.6L12.4 6.2C13.6 7.6 14.6 8.4 16.4 8.4H22.6C24.2 8.4 25 7.8 25.8 6.8L38.4 7.4C42 7.8 43.6 9.8 43.4 13L42.6 16.4L2.4 16.6C1.2 15.6 0.9 14 0.8 12Z');
      marble.stone(g, shell, [0, 6, 44, 11], 4, 2);
      marble.gilt(g, P('M24.6 7.6L27.4 1.6L28.4 2L26.4 7.4Z'), 1, 8, [24, 1, 5, 7]); // windscreen frame
      // Fenders, like everything else, are part of the same block.
      for (const ax of [9.5, 34.5]) marble.stone(g, P(`M${ax - 8} 16.4C${ax - 7} 10 ${ax - 4} 8.4 ${ax} 8.4C${ax + 4} 8.4 ${ax + 7} 10.4 ${ax + 8.6} 16.4H${ax + 5.6}A5.6 5.6 0 0 0 ${ax - 5.6} 16.4Z`), [ax - 8, 8, 17, 9], ax, 1);
      marble.gilt(g, P('M17.6 14.6H26V16.4H17.6Z'), 14.4, 16.6, [17, 14, 10, 3]);
      marble.gilt(g, P('M41.6 8.6C43.4 9.6 44 11.6 43.4 14.6L41.8 14.6C42.2 12 42 10 41.6 8.6Z'), 8, 15, [41, 8, 3, 7]);
      marble.gilt(g, oval(39.4, 8.8, 1.9), 7, 10.8, [37, 6, 5, 5]);
      marble.stone(g, oval(39.4, 8.8, 1.2), [38, 7.4, 2.6, 2.6], 9, 0);
      ink(g, P('M17.2 9.4L17.6 13.8M25.6 9.4L25.8 13.8'), 0.35, '#9298ac');
      ink(g, P('M28 9.2H36M28 10.6H34.4M28 12H31'), 0.35, '#9298ac');
    },
  };

  BODIES['body.bust'] = {
    style: 'marble', size: [36, 29], axles: [8, 28], seat: null, top: [18, -1], nose: [25, 8], pipe: [2, 25],
    draw(g) {
      // Neck, then shoulders wrapped in a toga whose folds are cut into the stone.
      marble.stone(g, P('M13.4 10H22.6L23.4 17H12.6Z'), [12, 10, 12, 7], 3, 0);
      const folds = (px, py) => Math.sin((px - 18) * 1.15 + (py - 15) * 1.5 + Math.sin(py * 0.7) * 1.4) * 0.42;
      // One shoulder has been missing since 1742.
      marble.stone(g, P('M5.4 22.4C5 18.4 8 15.6 12.4 14.6C15 17.4 21 17.4 23.6 14.6C27 15.4 29.6 17 30 18.6L28.8 19.4L30.2 20.4L29 21.2L30 22.4Z'), [5, 14, 26, 9], 21, 1, folds);
      marble.stone(g, P('M9 15.8C13 16.4 20 19 25.4 22.4H19C15 20 11 18.6 7 18Z'), [7, 15, 19, 8], 22, 0, folds);
      const head = P('M7.4 9C6.6 6 7.6 4 9 3.4C9 0.6 11 -1.2 13.2 -1.2C15.4 -1.2 16.6 0 17 1.6H19C19.4 0 20.6 -1.2 22.8 -1.2C25 -1.2 27 0.6 27 3.4C28.4 4 29.4 6 28.6 9C27.4 14 23 15.6 18 15.6S8.6 14 7.4 9Z');
      marble.stone(g, head, [7, -1.4, 22, 17.2], 33, 1, (px, py) => {
        // Lips and cheeks: a groove with a soft ridge under it.
        const d = py - (9.6 + 2.6 * (1 - ((px - 18) / 8.2) ** 2));
        const wide = Math.abs(px - 18) < 8.4 ? 1 : 0;
        return wide * (-1.3 * Math.exp(-((d / 0.42) ** 2)) + 0.45 * Math.exp(-(((d - 1.3) / 0.8) ** 2)));
      });
      for (const x of [13.2, 22.8]) marble.stone(g, oval(x, 2.7, 2.9), [x - 2.9, -0.2, 5.8, 5.8], x, 0);
      ink(g, P('M10.2 9.7C13 12.6 23 12.6 25.8 9.7'), 0.35, 'rgba(70, 66, 90, 0.75)');
      for (const x of [16.7, 19.3]) g.fillStyle = 'rgba(70, 66, 90, 0.65)', g.fill(oval(x, 7, 0.34, 0.5));
      // Stepped plinth with a brass plate.
      marble.stone(g, P('M5.6 22.2H30.4V23.8H5.6Z'), [5.6, 22, 24.8, 2], 41, 0);
      marble.stone(g, P('M3.4 23.6H32.6V26.6H3.4Z'), [3.4, 23.6, 29.2, 3], 42, 1);
      marble.stone(g, P('M1.4 26.4H34.6V29H1.4Z'), [1.4, 26.4, 33.2, 2.6], 43, 1);
      marble.gilt(g, P('M13.4 24H22.6V26.2H13.4Z'), 24, 26.2, [13.4, 24, 9.2, 2.2]);
      g.fillStyle = 'rgba(80, 46, 6, 0.9)';
      g.font = 'bold 1.6px Georgia, "Times New Roman", serif';
      g.textAlign = 'center';
      g.fillText('RANA MAX', 18, 25.7);
    },
    // Carved eyes that follow the mouse. Nothing else about it moves.
    live(g, s) {
      for (const x of [13.2, 22.8]) {
        const ex = x + s.look * 1.1;
        ink(g, oval(ex, 2.9, 1.35), 0.4, 'rgba(70, 66, 90, 0.8)');
        g.fillStyle = 'rgba(70, 66, 90, 0.8)';
        g.fill(oval(ex + 0.1, 2.9, 0.5));
      }
      marble.laurel(g, 18, -0.6, 10.4);
    },
  };

  const sweep = (g, s, path, [w, h]) => {
    // A band of light that crosses the bodywork every few seconds.
    const k = (s.time % 4) / 0.9;
    if (k > 1) return;
    inside(g, path, () => {
      const x = -12 + k * (w + 24);
      g.fillStyle = 'rgba(255, 255, 255, 0.55)';
      g.fill(P(`M${x} ${h + 2}L${x + 7} -4L${x + 11} -4L${x + 4} ${h + 2}Z`));
    });
  };

  const POD = P('M1 11C1 7.4 5 6.4 9 5.8C13 1.6 18 0 23 0C29 0 34 2.4 37 6.4C41 7.2 43 9.4 43 12C43 15.6 39 17 34 17L8 17C3.4 17 1 14.8 1 11Z');
  BODIES['body.pod'] = {
    style: 'aero', size: [44, 17], axles: [10, 34], seat: [24, 5.2], top: [22, 0.4], nose: [39, 10], pipe: [1, 13],
    window: P('M11.4 8.4C14 3.4 18.4 1.4 23 1.4C28.6 1.4 32.8 4 35 8.4Z'),
    draw(g) {
      aero.gel(g, POD, [1, 0, 42, 17], ['#c9f6ff', '#28b4ee', '#0668b4'], 3);
      // Grass and sky reflected along the side.
      inside(g, POD, () => {
        g.fillStyle = down(g, 11, 16, 'rgba(180, 240, 90, 0.9)', 'rgba(60, 160, 30, 0.75)', 'rgba(60, 160, 30, 0)');
        g.fill(P('M0 13.4C6 10.8 12 13.6 19 12C27 10.2 34 13.4 45 11.4V17H0Z'));
      });
      const glass = P('M11.4 8.4C14 3.4 18.4 1.4 23 1.4C28.6 1.4 32.8 4 35 8.4Z');
      g.fillStyle = down(g, 1, 8.4, '#eafcff', '#8fdcf8', '#c8f7a0');
      g.fill(glass);
      g.lineWidth = 0.5;
      g.strokeStyle = '#ffffff';
      g.stroke(glass);
      aero.gel(g, oval(40, 10.2, 1.9, 1.5, 0.5), [38, 8.6, 4, 3.2], ['#ffffff', '#fff2a0', '#ffc21a']);
      aero.gel(g, oval(3.4, 10.4, 1.3), [2, 9, 2.8, 2.8], ['#ffd0c8', '#ff5a4a', '#b81414']);
    },
    live(g, s) {
      // Shine over the glass, so the driver looks like it's behind it.
      inside(g, P('M11.4 8.4C14 3.4 18.4 1.4 23 1.4C28.6 1.4 32.8 4 35 8.4Z'), () => {
        g.fillStyle = down(g, 1, 6, 'rgba(255, 255, 255, 0.85)', 'rgba(255, 255, 255, 0.05)');
        g.fill(oval(19, 1.6, 9, 3.6, -0.12));
      });
      sweep(g, s, POD, [44, 17]);
      aero.flare(g, 33.4, 3.6, 2.6, 0.6 + 0.4 * Math.sin(s.time * 2));
    },
  };

  const BOWL = P('M12.4 1.4C4.6 5 2.6 13.4 8.4 20.4H36.6C42.4 13.4 40.4 5 32.6 1.4Z');
  // One fish: colour, size, swimming in a lazy loop inside the bowl.
  function fish(g, x, y, size, dir, color, dark, time) {
    g.save();
    g.translate(x, y);
    g.scale(dir * size, size);
    const wag = Math.sin(time * 9) * 0.5;
    g.fillStyle = down(g, -1.6, 1.6, '#fff2c0', color, dark);
    g.fill(P(`M-1.8 0L-4 ${-1.7 + wag}C-3.4 ${wag * 0.5} -3.4 ${wag * 0.5} -4 ${1.7 + wag}Z`));
    g.fill(oval(0, 0, 2.5, 1.55));
    g.fill(P('M-0.8 -1.3Q0.4 -2.8 1.2 -1.2Z'));
    g.fillStyle = 'rgba(255, 255, 255, 0.75)';
    g.fill(oval(0.2, -0.7, 1.5, 0.45));
    g.fillStyle = '#12324a';
    g.fill(oval(1.5, -0.2, 0.35));
    g.restore();
  }
  BODIES['body.fishbowl'] = {
    style: 'aero', size: [45, 27], axles: [10, 35], seat: null, top: [22, 0], nose: [37, 12], pipe: [2, 24],
    draw(g) {
      const base = P('M2 23C2 20.6 4 19.8 7 19.6H38C41 19.8 43.4 20.6 43.4 23C43.4 26 41 27 37 27H8C4 27 2 26 2 23Z');
      aero.gel(g, base, [2, 19.6, 41.4, 7.4], ['#ffffff', '#b9ec6a', '#4aa81e']);
      for (let i = 0; i < 5; i++) aero.gel(g, oval(17 + i * 2.8, 23.8, 0.85), [16 + i * 2.8, 22.8, 1.8, 1.8], ['#ffffff', ['#6fd3f2', '#8df0a8', '#fff2a0', '#ffb35a', '#ff8fb0'][i], '#2a7fae']);
      // Water, sand and weed.
      inside(g, BOWL, () => {
        g.fillStyle = down(g, 1, 20.4, 'rgba(225, 250, 255, 0.55)', 'rgba(120, 215, 250, 0.8)', 'rgba(20, 130, 205, 0.92)');
        g.fillRect(0, 0, 45, 21);
        g.fillStyle = down(g, 17, 20.4, '#fff0c0', '#e6bf72');
        g.fill(P('M4 18.6C12 16.6 20 19 28 17.6C34 16.8 38 18 42 18.8V21H4Z'));
      });
    },
    live(g, s, k) {
      const { time } = s;
      inside(g, BOWL, () => {
        // Weed sways, fish loop, the driver snorkels.
        for (const [x, h, c] of [[11, 8, '#4fc23a'], [13, 6, '#8ae05a'], [33.6, 7, '#4fc23a']]) {
          const p = P(`M${x} 19Q${x + Math.sin(time * 1.4 + x) * 2} ${19 - h * 0.5} ${x + Math.sin(time * 1.4 + x) * 1.2} ${19 - h}`);
          ink(g, p, 1.1, c);
        }
        for (const [i, size, color, dark] of [[0, 1.05, '#ff8c2e', '#d8480f'], [1, 0.8, '#ffd91a', '#e08a0f'], [2, 0.7, '#ff6f9c', '#b82458']]) {
          const a = time * (0.7 + i * 0.22) + i * 2.1;
          fish(g, 22 + Math.cos(a) * (11 - i * 1.6), 12.4 + Math.sin(a * 1.6) * 3 + i, size, Math.sin(a) > 0 ? -1 : 1, color, dark, time + i);
        }
      });
      if (wheelhouse.who === 'frog') aero.frog(g, 22, 9.4 + Math.sin(time * 1.7) * 0.8, s.look, s.mood);
      else driverAt(g, 'aero', 22, 9.4 + Math.sin(time * 1.7) * 0.8, s, 0, k);
      ink(g, oval(22, 7 + Math.sin(time * 1.7) * 0.8, 4.8, 2.3), 0.8, '#1a4a78'); // goggles
      ink(g, P(`M27 ${7.4 + Math.sin(time * 1.7) * 0.8}Q29.4 6 28.6 -2.4`), 1.1, '#ff6a2a');
      inside(g, BOWL, () => {
        for (let i = 0; i < 6; i++) {
          const k = (time * 0.35 + i / 6) % 1;
          aero.bubble(g, 15 + ((i * 7) % 17) + Math.sin(time * 3 + i) * 0.7, 18 - k * 15, 0.4 + (i % 3) * 0.28);
        }
        const top = new Path2D();
        for (let x = 0; x <= 46; x += 2) top.lineTo(x, 3.8 + Math.sin(x * 0.4 + time * 3) * 0.35 + s.speed * Math.sin(time * 9 + x * 0.2) * 0.8);
        ink(g, top, 0.7, 'rgba(255, 255, 255, 0.9)');
        g.fillStyle = 'rgba(255, 255, 255, 0.42)';
        g.fill(P('M9 5C6 9 6 14 9 18C7.6 13 8.4 8 12 4Z'));
        g.fill(oval(17, 3.4, 7, 1.6, -0.1));
      });
      ink(g, BOWL, 0.8, 'rgba(255, 255, 255, 0.95)');
      ink(g, BOWL, 0.25, 'rgba(20, 110, 170, 0.8)');
      aero.gel(g, oval(22.5, 1.4, 10.6, 1.3), [11.9, 0.1, 21.2, 2.6], ['#ffffff', '#dff7ff', '#8fd0ec']);
      aero.flare(g, 35.4, 5.6, 3, 0.65 + 0.35 * Math.sin(time * 1.7));
    },
  };

  // The shape the rest of the game expects from a body.
  const add = (id, b) => (BODIES[id] = Object.assign(b, { id, hd: true, front: { width: b.size[0], height: b.size[1] }, back: null, frog: [20, 0] }));
  for (const [id, b] of Object.entries(BODIES)) add(id, b);

  // Whoever is driving the car being drawn right now. world.js sets it before each one.
  const wheelhouse = { who: 'frog' };
  function driverAt(g, name, x, y, s, take, k) {
    const { who } = wheelhouse;
    const head = (c, hx, hy) => (who === 'frog' ? STYLES[name].frog(c, hx, hy, s.look, s.mood, take) : api.critters(name, c, who, hx, hy, s.look, s.mood, take));
    if (!STYLES[name].sculpted) return void head(g, x, y);
    const img = baked(`${name}.${who}.${s.look}${s.mood}.${take}`, 12, 12, k, (c) => head(c, 6, 6.4));
    g.save();
    g.translate(x - 6, y - 6.4);
    lay(g, img);
    g.restore();
  }

  // ---------- putting a car together ----------
  // Draws body, driver and (unless other wheels are fitted) wheels. The canvas is already moved so
  // that 0,0 is the body's top left corner and one unit is one art pixel.
  const at = (g, x, y, draw) => { g.save(); g.translate(x, y); draw(); g.restore(); };
  function paint(g, body, s, k) {
    const style = STYLES[body.style];
    const [w, h] = body.size;
    const take = Math.floor(s.time * style.fps) % style.takes;
    const up = body.headroom || 0; // for signs, masts and hats that go up past the usual spare room
    const shape = baked(`${body.id}.${take}`, w, h + up, k, (c) => { c.translate(0, up); body.draw(c, take); });
    const driver = () => {
      if (!body.seat) return;
      driverAt(g, body.style, body.seat[0], body.seat[1], s, take, k);
    };
    g.save();
    if (style.pose) style.pose(g, s, body); // some styles never stand quite still
    if (body.behind) body.behind(g, s, body.size, k);
    if (body.open && !body.foremost) driver();
    at(g, 0, -up, () => lay(g, shape));
    if (body.window) inside(g, body.window, driver);
    if (body.live) body.live(g, s, k);
    if (body.foremost) driver();
    g.restore();
  }

  function wheel(g, name, angle, s, k) {
    const style = STYLES[name];
    if (style.turn) return void style.turn(g, angle, s, k); // drawn fresh each time
    const fast = name === 'manga' && s.speed > 0.35;
    const take = Math.floor(s.time * style.fps) % style.takes;
    const img = baked(`${name}.wheel.${fast}.${take}`, 10, 10, k, (c) => {
      c.translate(5, 5);
      style.wheel(c, take, fast);
    });
    g.save();
    g.rotate(name === 'aero' ? 0 : style.fps < 30 && s.speed < 0.15 ? Math.floor(angle * 2.5) / 2.5 : angle);
    g.translate(-5, -5);
    lay(g, img);
    g.restore();
    if (name === 'aero') {
      // Glass doesn't show a turn, so a ring of light does.
      const ring = new Path2D();
      for (let i = 0; i < 3; i++) {
        const a = angle + (i / 3) * TAU;
        ring.moveTo(Math.cos(a) * 3.5, Math.sin(a) * 3.5);
        ring.arc(0, 0, 3.5, a, a + 1.1);
      }
      ink(g, ring, 0.5, 'rgba(140, 235, 255, 0.95)');
    }
  }

  const puff = (name, k, n = Math.floor(Math.random() * 3)) =>
    baked(`${name}.puff.${n}`, 8, 8, k, (c) => {
      c.translate(4, 4);
      STYLES[name].puff(c, n);
    });

  // A picture for the garage and for reveals, four times sharper than the pixel ones.
  function icon(id, size) {
    const k = 4;
    const body = BODIES[id];
    const c = Sprites.canvas(size.w * k, size.h * k);
    const g = c.getContext('2d');
    const [w, h] = body.size;
    const s = { time: 0.6, speed: 0, look: 1, mood: 'ok' };
    wheelhouse.who = 'frog';
    // Measured from a rough copy first, so masts, tails and wings always end up in the frame.
    const pad = 40;
    const rough = Sprites.canvas(Math.ceil(w) + pad * 2, Math.ceil(h) + pad * 2);
    const m = rough.getContext('2d', { willReadFrequently: true });
    m.translate(pad, pad);
    paint(m, body, s, 1);
    const { data } = m.getImageData(0, 0, rough.width, rough.height);
    let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
    for (let i = 3, p = 0; i < data.length; i += 4, p++) {
      if (data[i] < 150) continue; // glows and light beams may run off the edge
      const x = p % rough.width;
      const y = Math.floor(p / rough.width);
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x + 1);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y + 1);
    }
    const fit = Math.min(1.12, (size.w - 2) / (x1 - x0), (size.h - 2) / (y1 - y0));
    g.setTransform(k * fit, 0, 0, k * fit, (size.w / 2 - ((x0 + x1) / 2 - pad) * fit) * k, (size.h / 2 - ((y0 + y1) / 2 - pad) * fit) * k);
    paint(g, body, s, k * 2);
    c.k = k;
    return c;
  }

  // Scenery takes a while to paint the first time, so it is prepared a little per frame on a scrap
  // canvas and only shown once every piece is there.
  const NOT_YET = new Error('still painting');
  const ready = new Set();
  function set(g, body, s, k, name) {
    const draw = (to) => STYLES[body.style].set(to, s, k, name, body.scene);
    const id = `${body.id}@${k}`;
    if (ready.has(id)) {
      draw(g);
      return true;
    }
    const scrap = Sprites.canvas(1, 1).getContext('2d');
    scrap.scale(k, k);
    deadline = performance.now() + 12;
    try {
      draw(scrap);
      ready.add(id);
    } catch (err) {
      if (err !== NOT_YET) throw err;
    } finally {
      deadline = 0;
    }
    return false;
  }

  const api = { wheelhouse, driverAt, BODIES, STYLES, add, set, kana, strokes, paint, wheel, puff, icon, fish, baked, lay, sculpt, blurred, tools: { P, oval, ink, dots, inside, down, glow, rng, lump, hash, noise, wrap, scenery, sweep, speedLines, TAU } };
  return api;
})();
