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
  function baked(key, w, h, k, draw) {
    const id = `${key}@${k}`;
    if (!cache.has(id)) {
      if (cache.size > 260) cache.clear();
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

  // ---------- 1. claymation ----------
  // Lumpy, lit from above, covered in fingerprints, and re-posed twelve times a second.
  const clay = {
    fps: 12,
    takes: 4,
    piece(g, path, color, dark, light, rand, box) {
      const [x, y, w, h] = box;
      g.save();
      g.shadowColor = 'rgba(40, 20, 10, 0.35)';
      g.shadowBlur = 3;
      g.shadowOffsetY = 1.5;
      g.fillStyle = color;
      g.fill(path);
      g.restore();
      inside(g, path, () => {
        g.fillStyle = glow(g, x + w * 0.35, y + h * 0.12, Math.max(w, h) * 0.85, light, color, dark);
        g.fillRect(x - 2, y - 2, w + 4, h + 4);
        // Fingerprints: patches of close, bent ridges.
        for (let i = 0; i < Math.max(1, Math.round((w * h) / 130)); i++) {
          const cx = x + rand() * w;
          const cy = y + rand() * h;
          const turn = rand() * TAU;
          for (let r = 0.5; r < 2.6; r += 0.42) {
            g.beginPath();
            g.ellipse(cx, cy, r, r * 1.35, turn, 0, TAU);
            g.lineWidth = 0.14;
            g.strokeStyle = 'rgba(60, 25, 10, 0.2)';
            g.stroke();
          }
        }
        for (let i = 0; i < (w * h) / 10; i++) {
          g.fillStyle = rand() < 0.5 ? 'rgba(255, 255, 255, 0.14)' : 'rgba(50, 20, 10, 0.12)';
          g.beginPath();
          g.ellipse(x + rand() * w, y + rand() * h, 0.2 + rand() * 0.7, 0.15 + rand() * 0.3, rand() * 3, 0, TAU);
          g.fill();
        }
      });
      g.lineWidth = 0.35;
      g.strokeStyle = 'rgba(60, 25, 15, 0.4)';
      g.stroke(path);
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
    OFF: [0.55, 0.45],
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
      dots(g, box, 1.35, size, color);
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
    stone(g, path, box, seed, gold = 1) {
      const [x, y, w, h] = box;
      const rand = rng(seed);
      g.save();
      g.shadowColor = 'rgba(40, 45, 70, 0.4)';
      g.shadowBlur = 2.5;
      g.shadowOffsetY = 1;
      g.fillStyle = '#efeee9';
      g.fill(path);
      g.restore();
      inside(g, path, () => {
        g.fillStyle = down(g, y, y + h, '#ffffff', '#f1efea', '#c5c8d3');
        g.fillRect(x - 1, y - 1, w + 2, h + 2);
        g.globalAlpha = 0.5;
        g.filter = 'blur(1px)';
        for (let i = 0; i < 3; i++) marble.vein(g, rand, x + rand() * w * 0.7 - 2, y + rand() * h * 0.3 - 2, 26, 1.5, '#9da3b5');
        g.filter = 'none';
        g.globalAlpha = 0.65;
        for (let i = 0; i < 4; i++) marble.vein(g, rand, x + rand() * w * 0.9 - 3, y - 1 + rand() * h * 0.4, 20, 0.26, '#7d8499');
        g.globalAlpha = 1;
        for (let i = 0; i < gold; i++) {
          const gx = x + w * (0.2 + rand() * 0.6);
          marble.vein(g, rng(seed + i + 9), gx, y - 0.5, 9, 0.5, '#b8862b', 1.1);
          marble.vein(g, rng(seed + i + 9), gx - 0.1, y - 0.6, 9, 0.24, '#ffe08a', 1.1);
        }
      });
      g.lineWidth = 0.55; // light carried through thin stone at the edge
      g.strokeStyle = 'rgba(255, 232, 214, 0.85)';
      g.stroke(path);
      g.lineWidth = 0.25;
      g.strokeStyle = 'rgba(70, 75, 100, 0.65)';
      g.stroke(path);
    },
    gilt(g, path, y0, y1) {
      g.fillStyle = down(g, y0, y1, '#fff0b8', '#e0ac3c', '#9a6a1c', '#f2cf73');
      g.fill(path);
      g.lineWidth = 0.2;
      g.strokeStyle = 'rgba(90, 55, 10, 0.7)';
      g.stroke(path);
    },
    frog(g, x, y, look, mood) {
      const head = P(`M${x - 4.3} ${y + 2.4}C${x - 5} ${y - 0.6} ${x - 4.2} ${y - 1.6} ${x - 3.7} ${y - 2}C${x - 3.8} ${y - 4.7} ${x - 0.7} ${y - 4.8} ${x - 0.4} ${y - 2.6}L${x + 0.4} ${y - 2.6}C${x + 0.7} ${y - 4.8} ${x + 3.8} ${y - 4.7} ${x + 3.7} ${y - 2}C${x + 4.2} ${y - 1.6} ${x + 5} ${y - 0.6} ${x + 4.3} ${y + 2.4}C${x + 3} ${y + 5} ${x - 3} ${y + 5} ${x - 4.3} ${y + 2.4}Z`);
      marble.stone(g, head, [x - 5, y - 5, 10, 10], 77, 0);
      for (const side of [-1, 1]) {
        const ex = x + side * 2;
        if (mood === 'blink') ink(g, P(`M${ex - 1.1} ${y - 2}h2.2`), 0.4, '#8389a0');
        else {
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
      marble.gilt(g, oval(0, 0, 1.2), -1.2, 1.2);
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
    fps: 30,
    takes: 1,
    gel(g, path, box, [light, mid, dark], seed = 0) {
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

  // ---------- the ten bodies ----------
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
      for (const [width, color] of [[2.3, 'rgba(80, 20, 45, 0.55)'], [1.5, '#f0a3bd']]) {
        g.beginPath();
        for (let a = 0; a < 15; a += 0.25) {
          const r = 0.5 + a * 0.55;
          g.lineTo(13.6 + Math.cos(a + 0.4) * r + (rand() - 0.5) * 0.12, 10.2 + Math.sin(a + 0.4) * r);
        }
        g.lineWidth = width;
        g.strokeStyle = color;
        g.lineCap = 'round';
        g.stroke();
      }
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
      const flap = (k) => Math.sin(s.time * (5 + s.speed * 9) - k * 4) * (1.4 + k * 3.2) * (0.6 + s.speed * 0.5);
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
      marble.gilt(g, P('M24.6 7.6L27.4 1.6L28.4 2L26.4 7.4Z'), 1, 8); // windscreen frame
      // Fenders, like everything else, are part of the same block.
      for (const ax of [9.5, 34.5]) marble.stone(g, P(`M${ax - 8} 16.4C${ax - 7} 10 ${ax - 4} 8.4 ${ax} 8.4C${ax + 4} 8.4 ${ax + 7} 10.4 ${ax + 8.6} 16.4H${ax + 5.6}A5.6 5.6 0 0 0 ${ax - 5.6} 16.4Z`), [ax - 8, 8, 17, 9], ax, 1);
      marble.gilt(g, P('M17.6 14.6H26V16.4H17.6Z'), 14.4, 16.6);
      marble.gilt(g, P('M41.6 8.6C43.4 9.6 44 11.6 43.4 14.6L41.8 14.6C42.2 12 42 10 41.6 8.6Z'), 8, 15);
      marble.gilt(g, oval(39.4, 8.8, 1.9), 7, 10.8);
      marble.stone(g, oval(39.4, 8.8, 1.2), [38, 7.4, 2.6, 2.6], 9, 0);
      ink(g, P('M17.2 9.4L17.6 13.8M25.6 9.4L25.8 13.8'), 0.35, '#9298ac');
      ink(g, P('M28 9.2H36M28 10.6H34.4M28 12H31'), 0.35, '#9298ac');
    },
  };

  BODIES['body.bust'] = {
    style: 'marble', size: [36, 28], axles: [8, 28], seat: null, top: [18, -0.6], nose: [25, 9], pipe: [2, 24],
    draw(g) {
      const drape = P('M7 21C7.4 16.6 11 14.4 14 13.8L22 13.8C25.4 14.4 28.8 16.6 29 21Z');
      marble.stone(g, drape, [7, 13, 22, 8], 21, 1);
      for (const d of ['M10 20.6C11 17.6 14 16 17 15.4', 'M13 20.8C14 18.6 17.6 17 22 16', 'M17.6 20.8C19 19 22.6 17.8 26 17.6']) ink(g, P(d), 0.35, '#9298ac');
      const head = P('M7.6 11C6.4 7 7.4 4.6 9.4 3.4C9 -0.6 16 -1.4 17 2.2L19 2.2C20 -1.4 27 -0.6 26.6 3.4C28.6 4.6 29.6 7 28.4 11C26.6 15.8 9.4 15.8 7.6 11Z');
      marble.stone(g, head, [7, -1, 22, 16], 33, 2);
      ink(g, P('M10.4 10.4C13 13 23 13 25.6 10.4'), 0.6, '#7f869c');
      for (const x of [16.6, 19.4]) ink(g, P(`M${x} 7.4v0.6`), 0.5, '#8f95aa');
      const block = P('M4.6 21H31.4V22.8H33V25.4H34.6V28H1.4V25.4H3V22.8H4.6Z');
      marble.stone(g, block, [1.4, 21, 33.2, 7], 41, 2);
      marble.gilt(g, P('M3 22.8H33V23.5H3Z'), 22.6, 23.6);
      marble.gilt(g, P('M1.4 25.4H34.6V26.1H1.4Z'), 25.2, 26.2);
    },
    // Carved eyes that follow the mouse, and a wreath on top.
    live(g, s) {
      for (const x of [13.2, 22.8]) {
        ink(g, oval(x, 3, 2.7), 0.35, '#a0a6ba');
        if (s.mood === 'blink') ink(g, P(`M${x - 2.3} 3.2h4.6`), 0.5, '#7f869c');
        else {
          ink(g, oval(x + s.look * 0.9, 3.1, s.mood === 'scared' ? 0.6 : 1.3), 0.45, '#7f869c');
          g.fillStyle = '#7f869c';
          g.fill(oval(x + s.look * 0.9, 3.1, 0.45));
        }
      }
      marble.laurel(g, 18, 0, 10);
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
    live(g, s) {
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
      aero.frog(g, 22, 9.4 + Math.sin(time * 1.7) * 0.8, s.look, s.mood);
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
  for (const [id, b] of Object.entries(BODIES)) {
    Object.assign(b, { id, hd: true, front: { width: b.size[0], height: b.size[1] }, back: null, frog: [20, 0] });
  }

  // ---------- putting a car together ----------
  // Draws body, driver and (unless other wheels are fitted) wheels. The canvas is already moved so
  // that 0,0 is the body's top left corner and one unit is one art pixel.
  function paint(g, body, s, k) {
    const style = STYLES[body.style];
    const [w, h] = body.size;
    const take = Math.floor(s.time * style.fps) % style.takes;
    const shape = baked(`${body.id}.${take}`, w, h, k, (c) => body.draw(c, take));
    const driver = () => body.seat && style.frog(g, body.seat[0], body.seat[1], s.look, s.mood, take);
    if (body.behind) body.behind(g, s, body.size);
    if (body.open) driver();
    lay(g, shape);
    if (body.window) inside(g, body.window, driver);
    if (body.live) body.live(g, s);
  }

  function wheel(g, name, angle, s, k) {
    const style = STYLES[name];
    const fast = name === 'manga' && s.speed > 0.35;
    const take = Math.floor(s.time * style.fps) % style.takes;
    const img = baked(`${name}.wheel.${fast}.${take}`, 10, 10, k, (c) => {
      c.translate(5, 5);
      style.wheel(c, take, fast);
    });
    g.save();
    g.rotate(name === 'aero' ? 0 : style.fps < 30 ? Math.floor(angle * 2.5) / 2.5 : angle);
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
    const fit = Math.min(1.12, (size.w - 3) / w, (size.h - 2) / (h + 4.5));
    g.setTransform(k * fit, 0, 0, k * fit, ((size.w - w * fit) / 2) * k, ((size.h - (h + 4.5) * fit) / 2) * k);
    const s = { time: 0.6, speed: 0, look: 1, mood: 'ok' };
    paint(g, body, s, k * 2);
    for (const ax of body.axles) {
      g.save();
      g.translate(ax + 0.5, h - 0.5);
      wheel(g, body.style, 0.4, s, k * 2);
      g.restore();
    }
    c.k = k;
    return c;
  }

  return { BODIES, STYLES, paint, wheel, puff, icon, fish, baked, lay, tools: { P, oval, ink, dots, inside, down, glow, rng, lump, TAU } };
})();
