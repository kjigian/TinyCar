// Felt and yarn: soft shapes, fuzzy edges and visible stitches. The style itself and its eight bodies.
// Scenery is in feltscenes.js, moves in feltmoves.js. Same rules as styles.js and the skins files.
(() => {
  const { STYLES, add, baked, lay, tools } = Styles;
  const { P, oval, ink, inside, hash, rng, TAU, at } = tools;
  const { css, shade } = Styles.glass;
  const THREAD = '#fff4de';
  const DARK = '#2b2230';

  // ---------- thread ----------
  // Points along an outline, evenly spaced, each with the way in. Stitches need to know where the edge is.
  const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  function walk(d, step) {
    probe.setAttribute('d', d);
    const len = probe.getTotalLength();
    const n = Math.max(2, Math.round(len / step));
    const pts = Array.from({ length: n }, (_, i) => probe.getPointAtLength((i / n) * len));
    let area = 0;
    pts.forEach((a, i) => { const b = pts[(i + 1) % n]; area += a.x * b.y - b.x * a.y; });
    const side = area > 0 ? 1 : -1;
    return pts.map((p, i) => {
      const [a, b] = [pts[(i + n - 1) % n], pts[(i + 1) % n]];
      const far = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const [tx, ty] = [(b.x - a.x) / far, (b.y - a.y) / far];
      return { x: p.x, y: p.y, tx, ty, nx: -ty * side, ny: tx * side };
    });
  }
  const box = (d) => {
    const pts = walk(d, 1.5);
    const [xs, ys] = [pts.map((p) => p.x), pts.map((p) => p.y)];
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  };
  // One stitch: a shadow, the thread, and the light on it.
  function tick(g, x0, y0, x1, y1, color = THREAD, w = 0.5) {
    ink(g, P(`M${x0} ${y0 + 0.2}L${x1} ${y1 + 0.2}`), w + 0.15, 'rgba(30, 14, 30, 0.45)');
    ink(g, P(`M${x0} ${y0}L${x1} ${y1}`), w, color);
  }
  const running = (g, d, color, deep = 1, long = 1.15) => {
    for (const [i, p] of walk(d, long * 0.92).entries()) if (i % 2) tick(g, p.x + p.nx * deep - p.tx * long * 0.42, p.y + p.ny * deep - p.ty * long * 0.42, p.x + p.nx * deep + p.tx * long * 0.42, p.y + p.ny * deep + p.ty * long * 0.42, color, 0.42);
  };
  const blanket = (g, d, color, long = 1.3, step = 1.7) => { for (const p of walk(d, step)) tick(g, p.x - p.nx * 0.1, p.y - p.ny * 0.1, p.x + p.nx * long, p.y + p.ny * long, color, 0.42); };
  const crosses = (g, d, color = THREAD) => { for (const p of walk(d, 2).slice(0, -1)) { tick(g, p.x - 0.7, p.y - 0.7, p.x + 0.7, p.y + 0.7, color, 0.4); tick(g, p.x + 0.7, p.y - 0.7, p.x - 0.7, p.y + 0.7, color, 0.4); } };

  // ---------- cloth ----------
  const bolts = new Map();
  function cloth(g, id, size, k, draw) { // a square that repeats
    const key = `${id}@${k}`;
    if (!bolts.has(key)) {
      if (bolts.size > 80) bolts.clear();
      const px = Math.max(4, Math.round(size * k));
      const c = Sprites.canvas(px, px);
      const q = c.getContext('2d');
      q.scale(px / size, px / size);
      draw(q, size);
      bolts.set(key, [g.createPattern(c, 'repeat'), size / px]);
    }
    const [p, z] = bolts.get(key);
    p.setTransform(new DOMMatrix().scale(z));
    return p;
  }
  // Short curled fibres, going every way.
  const wool = (g, k) => cloth(g, 'wool', 16, k, (c, n) => {
    const rand = rng(5);
    const strands = Array.from({ length: 6 }, () => new Path2D());
    for (let i = 0; i < 520; i++) {
      const [x, y, a, l] = [rand() * n, rand() * n, rand() * TAU, 0.6 + rand() * 1.3];
      const [dx, dy, bx, by] = [Math.cos(a) * l, Math.sin(a) * l, (rand() - 0.5) * 1.2, (rand() - 0.5) * 1.2];
      for (const [ox, oy] of [[0, 0], [n, 0], [-n, 0], [0, n], [0, -n]]) {
        if (x + ox < -2 || y + oy < -2 || x + ox > n + 2 || y + oy > n + 2) continue;
        strands[i % 6].moveTo(x + ox, y + oy);
        strands[i % 6].quadraticCurveTo(x + ox + dx / 2 + bx, y + oy + dy / 2 + by, x + ox + dx, y + oy + dy);
      }
    }
    strands.forEach((p, i) => ink(c, p, 0.09 + (i % 3) * 0.035, i < 4 ? 'rgba(255, 255, 255, 0.2)' : 'rgba(24, 8, 24, 0.2)'));
  });
  // Rows of little Vs.
  const knitted = (g, color, k, z = 1.7) => cloth(g, `knit${color}${z}`, z, k, (c) => {
    c.fillStyle = css(shade(color, 0.6));
    c.fillRect(0, 0, z, z);
    for (const dy of [-z, 0, z]) for (const s of [-1, 1]) {
      c.fillStyle = css(shade(color, s < 0 ? 1.06 : 0.92));
      c.fill(oval(z / 2 + s * z * 0.235, dy + z * 0.5, z * 0.2, z * 0.56, s * 0.42));
      c.fillStyle = 'rgba(255, 255, 255, 0.16)';
      c.fill(oval(z / 2 + s * z * 0.27, dy + z * 0.4, z * 0.07, z * 0.34, s * 0.42));
    }
  });

  // One piece of felt. thread: the colour it's sewn on with. stitch: running, blanket, or none.
  // knit: how big the loops are, for wool instead of felt. lift: how far it stands off what's behind.
  function patch(g, d, color, { thread = THREAD, stitch = 'running', lift = 0.6, knit = 0, tone = 1, print = null, fuzz = 1 } = {}) {
    const k = g.getTransform().a;
    const p = P(d);
    const [x0, y0, x1, y1] = box(d);
    g.save();
    g.shadowColor = 'rgba(30, 12, 30, 0.6)';
    g.shadowBlur = lift * 1.3 * k;
    g.shadowOffsetY = lift * 0.55 * k;
    g.fillStyle = css(shade(color, 0.8 * tone));
    if (lift) g.fill(p);
    g.restore();
    ink(g, p, 0.55, css(shade(color, 0.5 * tone), 0.85));
    if (fuzz) { // loose fibres standing off the edge
      g.save();
      const rand = rng(Math.abs(Math.round(x0 * 7 + y0 * 3 + x1)));
      const strands = Array.from({ length: 5 }, () => new Path2D());
      for (const q of walk(d, 0.45)) {
        const [l, a, p2] = [0.35 + rand() * 0.75 * fuzz, (rand() - 0.5) * 1.6, strands[Math.floor(rand() * 5)]];
        p2.moveTo(q.x + q.nx * 0.3, q.y + q.ny * 0.3);
        p2.lineTo(q.x - q.nx * l + q.tx * a, q.y - q.ny * l + q.ty * a);
      }
      strands.forEach((p2, i) => ink(g, p2, 0.13, css(shade(color, (0.8 + i * 0.11) * tone), 0.75)));
      g.restore();
    }
    const lit = g.createLinearGradient(x0 + (x1 - x0) * 0.35, y0, x0 + (x1 - x0) * 0.6, y1);
    lit.addColorStop(0, css(shade(color, 1.14 * tone)));
    lit.addColorStop(0.55, css(shade(color, tone)));
    lit.addColorStop(1, css(shade(color, 0.76 * tone)));
    g.fillStyle = lit;
    g.fill(p);
    inside(g, p, () => {
      if (knit) {
        g.fillStyle = knitted(g, color, k, knit);
        g.globalAlpha *= 0.92;
        g.fillRect(x0, y0, x1 - x0, y1 - y0);
        g.globalAlpha /= 0.92;
        const round = g.createLinearGradient(0, y0, 0, y1);
        round.addColorStop(0, 'rgba(255, 255, 255, 0.2)');
        round.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
        round.addColorStop(1, 'rgba(30, 6, 30, 0.36)');
        g.fillStyle = round;
        g.fillRect(x0, y0, x1 - x0, y1 - y0);
      }
      if (print) print(g, x0, y0, x1, y1);
      if (!knit) { g.fillStyle = wool(g, k); g.fillRect(x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2); }
      ink(g, p, 1.5, css(shade(color, 0.5 * tone), 0.3)); // it rounds off at the edge
    });
    if (stitch === 'running') running(g, d, thread);
    else if (stitch === 'blanket') blanket(g, d, thread);
  }
  // A strand of yarn: a line with a twist in it.
  function yarn(g, d, w, color) {
    const p = P(d);
    ink(g, p, w + 0.5, css(shade(color, 0.45), 0.85));
    ink(g, p, w, css(shade(color, 0.96)));
    for (const q of walk(d, w * 0.75).slice(0, -1)) {
      ink(g, P(`M${q.x - q.nx * w * 0.36 - q.tx * w * 0.24} ${q.y - q.ny * w * 0.36 - q.ty * w * 0.24}L${q.x + q.nx * w * 0.36 + q.tx * w * 0.24} ${q.y + q.ny * w * 0.36 + q.ty * w * 0.24}`), w * 0.2, css(shade(color, 0.66), 0.8));
    }
    ink(g, p, w * 0.16, 'rgba(255, 255, 255, 0.28)');
  }
  function button(g, x, y, r, color, thread = THREAD) {
    const k = g.getTransform().a;
    g.save();
    g.shadowColor = 'rgba(20, 8, 20, 0.6)';
    g.shadowBlur = 0.6 * k;
    g.shadowOffsetY = 0.35 * k;
    g.fillStyle = css(shade(color, 0.85));
    g.fill(oval(x, y, r));
    g.restore();
    const lit = g.createLinearGradient(x - r, y - r, x + r, y + r);
    lit.addColorStop(0, css(shade(color, 1.3)));
    lit.addColorStop(1, css(shade(color, 0.7)));
    g.fillStyle = lit;
    g.fill(oval(x, y, r));
    ink(g, oval(x, y, r * 0.72), r * 0.13, css(shade(color, 0.62), 0.9));
    ink(g, oval(x, y + r * 0.04, r * 0.64), r * 0.08, css(shade(color, 1.35), 0.7));
    const h = r * 0.26;
    g.fillStyle = css(shade(color, 0.35));
    for (const [a, b] of [[-h, -h], [h, -h], [-h, h], [h, h]]) g.fill(oval(x + a, y + b, r * 0.13));
    if (thread) for (const s of [-1, 1]) ink(g, P(`M${x - h} ${y - h * s}L${x + h} ${y + h * s}`), r * 0.15, thread);
  }
  // A ball of fluff.
  function pom(g, x, y, r, color, seed = 1) {
    const rand = rng(seed);
    g.fillStyle = css(shade(color, 0.72));
    g.fill(oval(x, y, r * 0.86));
    for (let i = 0; i < 150; i++) {
      const a = rand() * TAU;
      const [q, l] = [Math.sqrt(rand()) * r * 0.72, r * (0.2 + rand() * 0.2)];
      const lift = 1.12 - ((Math.sin(a) * q) / r) * 0.36 + (rand() - 0.5) * 0.26;
      ink(g, P(`M${x + Math.cos(a) * q} ${y + Math.sin(a) * q}l${Math.cos(a + (rand() - 0.5)) * l} ${Math.sin(a + (rand() - 0.5)) * l}`), r * 0.09, css(shade(color, lift)));
    }
  }
  // A round thing as a path, so it can be walked round.
  const ring = (x, y, rx, ry = rx) => `M${x - rx} ${y}A${rx} ${ry} 0 0 1 ${x + rx} ${y}A${rx} ${ry} 0 0 1 ${x - rx} ${y}Z`;
  Styles.felt = { walk, tick, running, blanket, crosses, patch, yarn, button, pom, ring, wool, knitted, THREAD, DARK };

  // ---------- the style ----------
  STYLES.felt = {
    fps: 30, takes: 1,
    frog(g, x, y, look, mood) {
      patch(g, `M${x - 4.5} ${y + 0.6}Q${x - 4.6} ${y - 2.6} ${x} ${y - 2.6}Q${x + 4.6} ${y - 2.6} ${x + 4.5} ${y + 0.6}Q${x + 4.2} ${y + 4.4} ${x} ${y + 4.4}Q${x - 4.2} ${y + 4.4} ${x - 4.5} ${y + 0.6}Z`, '#6cbb4e', { stitch: null, lift: 0.3, fuzz: 0.6 });
      for (const d of [-1, 1]) {
        patch(g, ring(x + d * 2.2, y - 2.3, 1.9), '#6cbb4e', { stitch: null, lift: 0, fuzz: 0.5 });
        g.fillStyle = '#fffdf6';
        g.fill(oval(x + d * 2.2, y - 2.3, 1.55));
        if (mood === 'blink') tick(g, x + d * 2.2 - 0.9, y - 2.2, x + d * 2.2 + 0.9, y - 2.2, DARK, 0.4);
        else {
          g.fillStyle = DARK;
          g.fill(oval(x + d * 2.2 + look * 0.5, y - 2.2, mood === 'scared' ? 0.5 : 0.85));
          g.fillStyle = '#ffffff';
          g.fill(oval(x + d * 2.2 + look * 0.5 - 0.25, y - 2.55, 0.28));
        }
        g.fillStyle = 'rgba(255, 130, 130, 0.6)';
        g.fill(oval(x + d * 3.1, y + 1.2, 0.75, 0.55));
      }
      if (mood === 'scared') { g.fillStyle = '#5a2030'; g.fill(oval(x, y + 2, 0.8, 0.9)); } else ink(g, P(`M${x - 1.9} ${y + 1}Q${x} ${y + 2.8} ${x + 1.9} ${y + 1}`), 0.4, '#2c5a1e');
    },
    // Six slices sewn together, held on with a button.
    wheel(g) {
      patch(g, ring(0, 0, 4.7), '#4a3a5a', { stitch: null, lift: 0.2, fuzz: 0.7 });
      for (let i = 0; i < 6; i++) {
        const [a, b] = [(i / 6) * TAU, ((i + 1) / 6) * TAU];
        g.fillStyle = ['#e8604e', '#ffd070', '#5ab4a4'][i % 3];
        g.fill(P(`M0 0L${Math.cos(a) * 3.8} ${Math.sin(a) * 3.8}A3.8 3.8 0 0 1 ${Math.cos(b) * 3.8} ${Math.sin(b) * 3.8}Z`));
      }
      inside(g, oval(0, 0, 3.8), () => { g.fillStyle = wool(g, g.getTransform().a); g.fillRect(-4, -4, 8, 8); });
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; for (const r of [2.1, 3.1]) tick(g, Math.cos(a) * r - Math.sin(a) * 0.45, Math.sin(a) * r + Math.cos(a) * 0.45, Math.cos(a) * r + Math.sin(a) * 0.45, Math.sin(a) * r - Math.cos(a) * 0.45, THREAD, 0.3); }
      for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; tick(g, Math.cos(a) * 3.6, Math.sin(a) * 3.6, Math.cos(a) * 4.5, Math.sin(a) * 4.5, THREAD, 0.32); }
      button(g, 0, 0, 1.6, '#fff4de', '#e8604e');
    },
    // A tuft of stuffing.
    puff(g, n) { pom(g, 0, 0, 2.4 + n * 0.5, ['#fffaf0', '#f4ecf8', '#fff2dc'][n], n + 3); },
  };

  // ---------- the lost mitten ----------
  const HAND = 'M8 6.6C14 5 17 5.4 19.6 5.2C17 0 17.4 -6 22 -6.6C27.4 -7.2 28.4 -1.6 29.6 3.8C41 1.4 50.6 5 50.4 14C50.2 21.6 44 24.4 34 24.4H8Z';
  add('body.mitten', {
    style: 'felt', size: [51, 24], axles: [15, 37], rise: 8, seat: [36, 0.4], open: true, top: [36, -3.6], nose: [49, 13], pipe: [1, 17],
    draw(g) {
      patch(g, HAND, '#d8374a', { knit: 1.7, stitch: null, lift: 0.7, print(c) {
        // Two white stripes and a snowflake, knitted in.
        c.fillStyle = knitted(c, '#fff4e6', c.getTransform().a, 1.7);
        for (const x of [13.6, 42.5]) c.fillRect(x, -8, 1.7, 40);
        for (const [dx, dy] of [[0, 0], [0, -1], [0, 1], [-1, 0], [1, 0], [0, -2], [0, 2], [-2, 0], [2, 0], [-2, -2], [2, -2], [-2, 2], [2, 2], [0, -3], [0, 3], [-3, 0], [3, 0]]) c.fillRect(28.9 + dx * 1.7, 13.6 + dy * 1.7, 1.7, 1.7);
      } });
      // The cuff, in ribs.
      for (let i = 0; i < 5; i++) patch(g, `M${0.6 + i * 2} 5.6Q${1.8 + i * 2} 4.4 ${3 + i * 2} 5.6V24Q${1.8 + i * 2} 25.4 ${0.6 + i * 2} 24Z`, '#fff4e6', { knit: 1.2, stitch: null, lift: 0.35, tone: i % 2 ? 0.93 : 1, fuzz: 0.6 });
      yarn(g, 'M2.4 4.6C1 0 -3 1 -4 -2.6', 0.8, '#d8374a'); // whatever it was tied to
    },
    live(g, s) { // the thumb's up. It's having a good time
      const w = Math.sin(Sprites.pace(s, 3, 12)) * (0.6 + s.speed * 1.4);
      yarn(g, `M-4 -2.6C-5.6 ${-5 + w} -8 ${-3.4 - w} -9.6 ${-5.6 + w}`, 0.8, '#d8374a');
    },
  });

  // ---------- the pincushion ----------
  const PINS = [[9, -2, -0.5, '#ffd84a'], [15, -5.6, -0.24, '#5ac8f0'], [35, -5, 0.3, '#ff8ab8'], [41, -1.4, 0.55, '#8be06a'], [30.6, -7, 0.12, '#ffffff']];
  const pin = (g, x, y, a, color) => at(g, x, y, () => {
    g.rotate(a);
    ink(g, P('M0 0V9'), 0.75, 'rgba(50, 50, 70, 0.8)');
    ink(g, P('M0 0V9'), 0.4, '#e4e8f0');
    g.fillStyle = css(shade(color, 0.6));
    g.fill(oval(0, 0, 1.75));
    g.fillStyle = color;
    g.fill(oval(-0.1, -0.1, 1.45));
    g.fillStyle = 'rgba(255, 255, 255, 0.8)';
    g.fill(oval(-0.5, -0.6, 0.42));
  });
  add('body.pincushion', {
    style: 'felt', size: [50, 23], axles: [13, 37], rise: 10, seat: [23, 0.2], open: true, top: [23, -3.8], nose: [48, 11], pipe: [1, 15],
    behind(g, s) {
      for (const [i, [x, y, a, c]] of PINS.entries()) pin(g, x, y, a + Math.sin(Sprites.pace(s, 4, 22) + i) * (0.03 + s.speed * 0.1), c);
    },
    draw(g) {
      patch(g, 'M1 13C1 5 9 1.6 25 1.6C41 1.6 49.4 5 49.2 13C49 21 41 23.6 25 23.6C9 23.6 1 21 1 13Z', '#dc3a30', { stitch: null, lift: 0.7 });
      // Pulled tight at the seams, which is what makes it a tomato.
      for (const d of ['M25 2C14 5 8 12 9.4 22', 'M25 2C20 7 18 14 18.6 23.6', 'M25 2C30 7 32 14 31.4 23.6', 'M25 2C36 5 42 12 40.6 22']) { ink(g, P(d), 1.6, 'rgba(110, 10, 20, 0.35)'); ink(g, P(d), 0.5, '#8a1420'); }
      // The leaves on top.
      for (const [a, l] of [[2.75, 12], [2.1, 8.6], [1.05, 8.6], [0.4, 12]]) at(g, 25, 2.4, () => { g.rotate(a); patch(g, `M0 -1.8Q${l * 0.5} -3 ${l} 0Q${l * 0.5} 3 0 1.8Z`, '#4f9e4a', { thread: '#c8f0a0', lift: 0.5 }); });
      // The strawberry on a string, for sharpening.
      yarn(g, 'M46 17C50 18 50.4 14 52.6 14.6', 0.6, '#4f9e4a');
      patch(g, 'M50 14.6Q53 12.4 56 14.6Q56.4 18.6 53 21Q49.6 18.6 50 14.6Z', '#dc3a30', { stitch: null, lift: 0.4, fuzz: 0.5 });
      for (const [x, y] of [[51.8, 16], [54.2, 16], [53, 18]]) tick(g, x, y, x, y + 0.6, '#ffe58a', 0.35);
      patch(g, 'M50 14.8L51.4 12.8L53 13.8L54.6 12.8L56 14.8Q53 15.6 50 14.8Z', '#4f9e4a', { stitch: null, lift: 0.2, fuzz: 0.4 });
      // It has a face. Pins and all, it's fine.
      for (const x of [36, 43]) button(g, x, 12, 1.5, '#3a2430');
      ink(g, P('M37.6 15.4Q39.6 17.6 41.6 15.4'), 0.7, '#5a0f1c');
    },
  });

  // ---------- the woolly sheep ----------
  const curl = (g, x, y, r, turn, color) => {
    const p = new Path2D();
    for (let i = 0; i <= 22; i++) { const q = i / 22; const a = turn + q * TAU * 1.35; const f = r * (1 - q * 0.8); p.lineTo(x + Math.cos(a) * f, y + Math.sin(a) * f); }
    ink(g, p, r * 0.62, css(shade(color, 0.62)));
    ink(g, p, r * 0.42, color);
    ink(g, p, r * 0.1, 'rgba(255, 255, 255, 0.7)');
  };
  add('body.woolly', {
    style: 'felt', size: [52, 25], axles: [14, 34], rise: 4, seat: [20, 0.6], open: true, top: [20, -3.4], nose: [51, 12], pipe: [0, 14],
    behind(g, s) { // a tail with opinions
      at(g, 2.6, 12, () => { g.rotate(-0.5 + Math.sin(Sprites.pace(s, 7, 20)) * (0.2 + s.speed * 0.3)); pom(g, -2.6, 0, 3, '#fbf4e6', 9); });
    },
    draw(g) {
      patch(g, 'M4 13C2 8 6 4 10 5C12 1 18 1 20 3.6C24 0.8 30 1.4 32 4.4C37 2.6 41.6 6 40.4 10.6C43.4 15 41 21 36 21.4C33 25 27 25 24 23C20 25.6 14 25.4 12 22.4C6.4 23.4 2 18.4 4 13Z', '#f2e8d6', { stitch: null, lift: 0.7 });
      const rand = rng(12);
      for (let row = 0; row < 5; row++) for (let i = 0; i < 10; i++) {
        const [x, y] = [6 + i * 3.7 + (row % 2) * 1.8 + (rand() - 0.5), 5.2 + row * 3.9 + (rand() - 0.5)];
        if (((x - 22) / 18.4) ** 2 + ((y - 13) / 10.6) ** 2 < 1) curl(g, x, y, 2.5 + rand() * 0.4, rand() * TAU, ['#fffaf0', '#f8efe0', '#fff6e6'][i % 3]);
      }
      // Head: black felt, soft ears, half asleep.
      patch(g, 'M37 7.4Q31 5.6 31.6 9.6Q32.6 12.6 38 11.4Z', '#4a3c48', { stitch: null, lift: 0.4 });
      patch(g, 'M37 6C39 2.4 46 2.6 48 6.6C50.6 11 52.6 15 50.6 18C48.4 21 42 20.6 39.4 16.6C37 13 35.6 8.8 37 6Z', '#4a3c48', { thread: '#a898a8', lift: 0.6 });
      for (const [x, y, r] of [[39, 4.6, 2.2], [42.4, 3, 2.5], [45.6, 4.4, 2]]) curl(g, x, y, r, x, '#fffaf0');
      for (const x of [42, 47]) { g.fillStyle = '#fffaf0'; g.fill(oval(x, 9.6, 1.5, 1.7)); g.fillStyle = DARK; g.fill(oval(x + 0.4, 10, 0.75)); ink(g, P(`M${x - 1.6} 8.8Q${x} 7.6 ${x + 1.6} 8.8`), 0.8, '#4a3c48'); }
      ink(g, P('M46.6 15.4Q48 16.6 49.6 15.2'), 0.45, '#e8b0b8');
      g.fillStyle = '#e8a0b0';
      g.fill(oval(48.6, 13.4, 1.1, 0.7));
    },
    live(g, s) { // a bell, because someone lost it once
      at(g, 40.6, 18, () => { g.rotate(Math.sin(Sprites.pace(s, 4, 18)) * (0.15 + s.speed * 0.5)); button(g, 0, 2.4, 1.9, '#f0b83a', null); ink(g, P('M-1 2.8H1'), 0.45, '#6a4410'); });
    },
  });

  // ---------- the bumblebee ----------
  const lace = (g, s, far) => {
    const beat = Math.sin(s.time * (22 + s.speed * 26));
    at(g, far ? 17 : 14, 3.8, () => {
      g.rotate((far ? 0.34 : -0.12) + beat * 0.2);
      g.scale(1, 0.86 + beat * 0.14);
      g.globalAlpha *= far ? 0.75 : 0.95;
      for (const [d, x, y, r] of [['M0 0C-7 -4 -13 -12 -7 -16C0 -19 4 -8 0 0Z', -5.6, -10.6, 1.1], ['M0 0C0 -8 6 -15 11 -12C15 -8 8 -1 0 0Z', 6.8, -8, 0.9]]) {
        const p = P(d);
        g.fillStyle = 'rgba(250, 252, 255, 0.78)';
        g.fill(p);
        ink(g, p, 0.9, 'rgba(110, 120, 160, 0.75)');
        ink(g, p, 0.5, '#ffffff');
        ink(g, P(`M${x} ${y}m${-r * 2} 0a${r * 2} ${r * 2} 0 1 0 ${r * 4} 0a${r * 2} ${r * 2} 0 1 0 ${-r * 4} 0M${x} ${y}m${-r} 0a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0M0 0L${x} ${y}`), 0.32, 'rgba(130, 145, 190, 0.8)');
      }
    });
  };
  add('body.bumblebee', {
    style: 'felt', size: [50, 24], axles: [14, 36], rise: 14, seat: [30, 0.4], open: true, top: [30, -3.6], nose: [49, 12], pipe: [0, 13],
    behind(g, s) { lace(g, s, true); },
    draw(g) {
      patch(g, 'M4 9.4L-3 13.4L4 16Z', '#3a3040', { stitch: null, lift: 0.3 });
      patch(g, 'M2 13C2 5 11 1.4 25 1.4C40 1.4 49 5 49 13.4C49 21.4 40 24.4 25 24.4C11 24.4 2 21 2 13Z', '#ffc62e', { knit: 2, stitch: null, lift: 0.7, print(c) {
        c.fillStyle = knitted(c, '#463a4c', c.getTransform().a, 2);
        for (const x of [6, 16, 26]) c.fillRect(x, -2, 6, 30);
      } });
      patch(g, 'M37 3.4C44 4 49.4 8 49.4 13.4C49.4 19.4 44.6 23 37.4 23.6C34.6 17 34.6 10 37 3.4Z', '#ffd968', { lift: 0.4 });
      for (const [x, y] of [[41, 11], [46.4, 11]]) { g.fillStyle = '#fffaf0'; g.fill(oval(x, y, 1.9, 2.2)); button(g, x + 0.4, y + 0.3, 1.2, '#3a3040', null); }
      ink(g, P('M42 15.8Q44.2 18.2 46.6 15.8'), 0.55, '#7a4a10');
      g.fillStyle = 'rgba(255, 110, 100, 0.55)';
      for (const x of [39.4, 48]) g.fill(oval(x, 14.8, 1.2, 0.8));
    },
    live(g, s) {
      const w = Math.sin(Sprites.pace(s, 3, 14)) * 0.8;
      for (const [x, d] of [[40, -1], [44.6, 1]]) { yarn(g, `M${x} 4.6Q${x + d} 0 ${x + 2 + d * 2 + w} -3`, 0.65, '#463a4c'); pom(g, x + 2 + d * 2 + w, -3.6, 1.7, '#463a4c', x); }
      lace(g, s, false);
    },
  });

  // ---------- the sock puppet ----------
  const SOCK = '#8a62c4';
  function jaw(s) { return Math.max(0, Math.sin(Sprites.pace(s, 3.4, 13))) * (0.3 + s.speed * 0.5) + 0.12; }
  add('body.sockpuppet', {
    style: 'felt', size: [54, 26], axles: [13, 33], rise: 8, seat: [18, 3.4], open: true, top: [18, -0.8], nose: [53, 10], pipe: [0, 18],
    behind(g, s, size, k) {
      at(g, 35, 15, () => { // the bottom half of the mouth
        g.rotate(jaw(s) * 0.7);
        g.translate(-35, -15);
        lay(g, baked('sock.jaw', 60, 30, k, (c) => {
          patch(c, 'M30 13.6C38 13 48 13.4 53.6 14.6C55.4 18 51 21.8 44 21.8H30Z', SOCK, { knit: 1.6, stitch: null, tone: 0.85 });
          patch(c, 'M34 14C41 13.2 48 13.6 52 15C50.6 17.6 46 18.6 34 18.4Z', '#e84a68', { stitch: null, lift: 0.2 });
          patch(c, 'M41 14.8C45 13.4 50 14.6 50.4 16.4C49 18 44 18 41 17.2Z', '#ff94a8', { stitch: null, lift: 0.3 });
        }));
      });
    },
    draw(g) {
      patch(g, 'M1.4 9.6C8 6.4 16 6 23 6.4C27 3 33 0.4 40 1C49 1.8 56 6 55.4 12.6C52 14.6 44 14.6 36 14.4C35.6 18 36.6 22 34 25.4H3C0 21 -0.4 14 1.4 9.6Z', SOCK, { knit: 1.6, stitch: null, lift: 0.7, print(c) {
        c.fillStyle = knitted(c, '#5ad0b8', c.getTransform().a, 1.6);
        for (const x of [4.8, 9.6]) c.fillRect(x, 0, 3.2, 30);
        c.fillStyle = knitted(c, '#ffb84a', c.getTransform().a, 1.6);
        c.fillRect(46.4, 0, 12, 18); // the toe
      } });
      patch(g, 'M15 13L24 12.4L25 21.6L16 22.4Z', '#ffb84a', { stitch: 'blanket', thread: '#7a3a5a', lift: 0.4 });
      // Yarn hair, straight up.
      for (let i = 0; i < 7; i++) { const [x, y] = [27 + i * 1.9, 3.4 - Math.sin((i / 6) * Math.PI) * 2]; yarn(g, `M${x} ${y}q${-2.4 + i * 0.3} -3 ${-1 + i * 0.5} ${-5 - (i % 2) * 1.6}`, 0.75, '#ff6a5a'); }
      button(g, 38.6, 5, 2.9, '#fff4de', '#d8374a');
      button(g, 45.6, 4.8, 2.3, '#5ad0f0', '#2b2230');
      for (const x of [51, 53]) { g.fillStyle = '#5a3a80'; g.fill(oval(x, 9, 0.55)); }
      for (const x of [42, 47]) patch(g, `M${x} 14L${x + 1.5} 17.2L${x + 3} 14Z`, '#fffaf0', { stitch: null, lift: 0.3, fuzz: 0.3 });
    },
  });

  // ---------- the patchwork bear ----------
  const PATCHES = [['#c98a52', 'M4 9L15 7V17L3.4 18Z', null], ['#e8b04a', 'M15 7L25 6.4V16L15 17Z', 'dots'], ['#6aa4c8', 'M3.4 18L15 17V25H8Q3 23 3.4 18Z', 'check'], ['#d86a6a', 'M15 17L25 16V25H15Z', null], ['#8ab86a', 'M25 6.4L33 7.4V16.6L25 16Z', 'check'], ['#c98a52', 'M25 16L33 16.6V25H25Z', 'dots']];
  const prints = {
    dots: (c, x0, y0, x1, y1) => { c.fillStyle = 'rgba(255, 255, 255, 0.8)'; for (let y = y0, r = 0; y < y1; y += 1.9, r++) for (let x = x0 + (r % 2) * 1.3; x < x1; x += 2.6) c.fill(oval(x, y, 0.5)); },
    check: (c, x0, y0, x1, y1) => { c.fillStyle = 'rgba(255, 255, 255, 0.4)'; for (let x = x0; x < x1; x += 2.8) c.fillRect(x, y0, 1.3, y1 - y0); for (let y = y0; y < y1; y += 2.8) c.fillRect(x0, y, x1 - x0, 1.3); },
    stars: (c, x0, y0, x1, y1) => { c.fillStyle = '#ffe58a'; for (let y = y0 + 1, r = 0; y < y1; y += 2.8, r++) for (let x = x0 + 1 + (r % 2) * 1.7; x < x1; x += 3.4) c.fill(P(`M${x} ${y - 0.9}L${x + 0.3} ${y - 0.3}L${x + 0.9} ${y}L${x + 0.3} ${y + 0.3}L${x} ${y + 0.9}L${x - 0.3} ${y + 0.3}L${x - 0.9} ${y}L${x - 0.3} ${y - 0.3}Z`)); },
    stripes: (c, x0, y0, x1, y1) => { c.fillStyle = 'rgba(255, 255, 255, 0.45)'; for (let x = x0; x < x1; x += 2.2) c.fillRect(x, y0, 1, y1 - y0); },
  };
  add('body.patchbear', {
    style: 'felt', size: [53, 26], axles: [13, 34], rise: 7, seat: [18, 2.2], open: true, top: [18, -2], nose: [52, 12], pipe: [0, 18],
    draw(g) {
      pom(g, 3, 9.4, 3, '#b8743e', 4);
      patch(g, 'M4 9.6C10 5.4 26 5 34 7.6V25.4H8C1 24 0.6 14 4 9.6Z', '#c98a52', { stitch: null, lift: 0.6 });
      for (const [color, d, pat] of PATCHES) patch(g, d, color, { stitch: 'running', lift: 0, fuzz: 0, print: pat && prints[pat] });
      for (const d of ['M15 7V25', 'M25 6.4V25', 'M3.8 18L15 17L25 16L33 16.6']) crosses(g, d);
      // Head.
      for (const [x, y] of [[35, 0.6], [47.6, 0.2]]) { patch(g, ring(x, y, 3.9), '#b8743e', { stitch: null, lift: 0.4 }); patch(g, ring(x, y + 0.4, 2.1), '#f0c8a0', { stitch: null, lift: 0, fuzz: 0.3 }); }
      patch(g, 'M31 10.6C31 3.4 36 0.4 41.6 0.4C48 0.4 53 4 53 11C53 18 48 21.6 41.6 21.6C35 21.6 31 17.6 31 10.6Z', '#c98a52', { stitch: null, lift: 0.7 });
      patch(g, 'M31.6 7.6C32.4 3 36 0.8 40.4 0.4L40 9.4L31.2 11Z', '#e8b04a', { stitch: 'blanket', lift: 0.2, fuzz: 0, print: prints.dots });
      patch(g, ring(45, 14.4, 5, 4.2), '#f0d0a8', { lift: 0.4 });
      patch(g, 'M42.6 11.6Q45.4 10.4 48 11.6Q47.4 14 45.2 14.2Q43 14 42.6 11.6Z', '#4a3040', { stitch: null, lift: 0.3, fuzz: 0.3 });
      ink(g, P('M45.2 14.2V15.8M42.6 15.6Q43.8 17.4 45.2 15.8Q46.8 17.4 48 15.6'), 0.5, '#4a3040');
      button(g, 38.6, 8, 1.7, '#3a3040');
      for (const s of [-1, 1]) tick(g, 47, 7.6 - s, 49.4, 7.6 + s, '#3a3040', 0.6); // the other one's in a drawer somewhere
      // Front paw.
      patch(g, 'M28 17C32 14.6 38 17 38.4 20.6C38.4 24.4 34 26 29 25.4Z', '#6aa4c8', { lift: 0.6, print: prints.check });
    },
  });

  // ---------- the ball of yarn ----------
  // Bands wound over each other, each leaning its own way. `r` is the radius.
  const REDS = ['#f0487a', '#e83a6c', '#ff6a94', '#d62e62'];
  const windings = (g, r, seed = 2, colors = REDS) => {
    const rand = rng(seed);
    g.fillStyle = css(shade(colors[1], 0.55));
    g.fill(oval(0, 0, r));
    inside(g, oval(0, 0, r), () => {
      for (let b = 0; b < 9; b++) {
        const turn = b * 2.1 + rand() * 0.6;
        const off = (rand() - 0.5) * r * 0.9;
        const c = colors[b % colors.length];
        g.save();
        g.rotate(turn);
        for (let i = -3; i <= 3; i++) {
          const y = off + i * r * 0.088;
          const p = P(`M${-r * 1.1} ${y + r * 0.28}Q0 ${y - r * 0.4} ${r * 1.1} ${y + r * 0.28}`);
          ink(g, p, r * 0.098, css(shade(c, 0.5)));
          ink(g, p, r * 0.076, css(shade(c, 1.04 - Math.abs(i) * 0.05)));
          g.setLineDash([r * 0.02, r * 0.045]);
          ink(g, p, r * 0.05, css(shade(c, 0.78), 0.7));
          g.setLineDash([]);
          ink(g, P(`M${-r * 1.1} ${y + r * 0.26}Q0 ${y - r * 0.42} ${r * 1.1} ${y + r * 0.26}`), r * 0.014, 'rgba(255, 255, 255, 0.4)');
        }
        g.restore();
      }
    });
  };
  const roundness = (g, r) => { // light from above, whichever way it has rolled
    const lit = g.createRadialGradient(-r * 0.3, -r * 0.45, r * 0.1, 0, 0, r * 1.02);
    lit.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
    lit.addColorStop(0.45, 'rgba(255, 255, 255, 0)');
    lit.addColorStop(1, 'rgba(60, 0, 40, 0.58)');
    g.fillStyle = lit;
    g.fill(oval(0, 0, r));
  };
  const ball = (g, k, r, turn, id = 'ball', colors = REDS) => {
    g.save();
    g.save();
    g.rotate(turn);
    g.translate(-r, -r);
    lay(g, baked(`felt.${id}.${r}`, r * 2, r * 2, k, (c) => { c.translate(r, r); ink(c, oval(0, 0, r), 0.6, css(shade(colors[1], 0.4))); windings(c, r, r + id.length, colors); }));
    g.restore();
    roundness(g, r);
    g.restore();
  };
  const needle = (g, x, y, a, l, color) => at(g, x, y, () => {
    g.rotate(a);
    ink(g, P(`M0 0V${-l}`), 1.7, 'rgba(60, 30, 20, 0.8)');
    ink(g, P(`M0 0V${-l}`), 1.15, '#e8c088');
    ink(g, P(`M-0.25 0V${-l}`), 0.3, '#fff0d0');
    g.fillStyle = css(shade(color, 0.6));
    g.fill(oval(0, -l, 2));
    g.fillStyle = color;
    g.fill(oval(-0.1, -l - 0.1, 1.6));
    g.fillStyle = 'rgba(255, 255, 255, 0.7)';
    g.fill(oval(-0.6, -l - 0.6, 0.45));
  });
  add('body.yarnball', {
    style: 'felt', size: [56, 31], axles: [13, 43], rise: 16, seat: [28, -4.4], open: true, top: [28, -8.6], nose: [54, 22], pipe: [2, 24],
    behind(g, s) {
      const click = Math.sin(Sprites.pace(s, 4, 16)) * (0.05 + s.speed * 0.1);
      needle(g, 34, 12, 0.8 + click, 29, '#5ad0f0');
      needle(g, 22, 12, -0.8 - click, 29, '#ffd84a');
    },
    draw() {},
    live(g, s, k) {
      // The big one rolls in its basket. Two small ones come along for the ride.
      at(g, 28, 13.6, () => ball(g, k, 14.6, s.run * 2.4 + s.time * 0.15));
      at(g, 8.4, 19, () => ball(g, k, 5.4, s.run * 5 + 1, 'mint', ['#5ad0b8', '#48bca4', '#7ae4cc']));
      at(g, 47.6, 18.6, () => ball(g, k, 5.8, s.run * 5 + 2, 'gold', ['#ffc84a', '#f0b432', '#ffdc7a']));
      lay(g, baked('yarnball.basket', 56, 31, k, (c) => {
        const d = 'M1 20.6H55L51 31.4H5Z';
        patch(c, d, '#b87a42', { stitch: null, lift: 0.9 });
        inside(c, P(d), () => {
          for (let row = 0; row < 4; row++) for (let i = -1; i < 15; i++) {
            const [x, y] = [i * 4 + (row % 2) * 2, 21.2 + row * 2.9];
            c.fillStyle = css(shade('#d89a5a', 0.86 + ((i + row) % 3) * 0.12));
            c.fill(oval(x + 2, y + 1.1, 2.1, 1.2));
            ink(c, oval(x + 2, y + 1.1, 2.1, 1.2), 0.3, '#7a4a22');
          }
        });
        for (let i = 0; i < 14; i++) { ink(c, P(`M${0.6 + i * 4} 21.6Q${2.6 + i * 4} 18.4 ${4.6 + i * 4 - 0.6} 20.6`), 1.9, '#7a4a22'); ink(c, P(`M${0.6 + i * 4} 21.4Q${2.6 + i * 4} 18.4 ${4.6 + i * 4 - 0.6} 20.4`), 1.3, '#e8b070'); }
        patch(c, 'M23 24L28 21.8L33 24L32 29L28 27.4L24 29Z', '#f0487a', { lift: 0.4, print: prints.dots });
      }));
      const w = Math.sin(Sprites.pace(s, 3, 13));
      yarn(g, `M40.6 6.4C47 ${-1 + w} 52 ${8 - w} 57 ${4 + w}S63 ${6 - w} 65 ${2 + w * 2}`, 0.9, '#f0487a');
    },
  });

  // ---------- the quilt whale ----------
  const SKY = ['#2c3f86', '#4a5cb0', '#22306a', '#6a7cd0', '#3a4c9c'];
  const WHALE = 'M3 10C6 3 16 0 28 0.4C44 1 58 6 58 15.6C58 22.4 50 26.6 36 26.6C20 26.6 6 22 3 10Z';
  const fluke = (g, k, s) => {
    const beat = Math.sin(Sprites.pace(s, 2.2, 8));
    at(g, 7, 12, () => {
      g.rotate(0.12 + beat * (0.12 + s.speed * 0.16));
      g.translate(-20, -20);
      lay(g, baked('whale.fluke', 30, 32, k, (c) => {
        patch(c, 'M23 22C17 21 12 18 9 13L12.6 10C15 13.6 19 15.6 24 15.6Z', SKY[0], { stitch: null });
        patch(c, 'M12.6 12.6C6 13.6 0.6 9.6 -0.6 3C5 2 9.6 4.4 11.6 8C12 3.6 15.4 0.6 20 0.4C20.4 6.6 17.6 11.4 12.6 12.6Z', SKY[3], { lift: 0.6, print: prints.stars });
      }));
    });
  };
  const fin = (g, k, s) => at(g, 29, 20, () => {
    g.rotate(0.25 + Math.sin(Sprites.pace(s, 2.2, 8) - 1) * (0.2 + s.speed * 0.3));
    g.translate(-10, -3);
    lay(g, baked('whale.fin', 20, 18, k, (c) => patch(c, 'M6 2C10 0.4 14.6 1.6 15.4 4.4C14 10 8.6 14 1.4 14.6C1 10 2.6 5 6 2Z', SKY[3], { lift: 0.8, print: prints.stripes })));
  });
  add('body.quiltwhale', {
    style: 'felt', size: [60, 27], axles: [18, 42], rise: 16, seat: [27, -1.4], open: true, top: [27, -5.6], nose: [58, 13], pipe: [2, 15],
    behind(g, s, size, k) { fluke(g, k, s); },
    draw(g) {
      const k = g.getTransform().a;
      patch(g, WHALE, SKY[0], { stitch: null, lift: 0.8 });
      inside(g, P(WHALE), () => {
        for (let row = 0; row < 4; row++) for (let i = 0; i < 9; i++) {
          const [x, y] = [i * 7 - 1, row * 6.4 - 1.4];
          patch(g, `M${x} ${y}H${x + 7}V${y + 6.4}H${x}Z`, SKY[(i * 2 + row * 3) % 5], { lift: 0, fuzz: 0, stitch: 'running', thread: 'rgba(200, 214, 255, 0.75)', print: [prints.stars, null, prints.dots, null, prints.check, null, prints.stripes][(i + row * 2) % 7] });
        }
        const round = g.createLinearGradient(0, 0, 0, 27);
        round.addColorStop(0, 'rgba(190, 210, 255, 0.22)');
        round.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
        round.addColorStop(1, 'rgba(6, 8, 40, 0.5)');
        g.fillStyle = round;
        g.fillRect(0, -1, 60, 30);
        patch(g, 'M22 27.6C28 21 42 18.4 58.6 17.4L58 30H22Z', '#f4ead8', { lift: 0.5 });
        for (let i = 0; i < 6; i++) ink(g, P(`M${30 + i * 4.6} ${26.6 - i * 0.6}Q${41 + i * 3} ${22 - i * 0.3} 57 ${20.4 + i * 0.4}`), 0.35, 'rgba(120, 90, 110, 0.6)');
      });
      // A moon, sewn on the side.
      patch(g, 'M16 6.4C11.6 8 10.6 14 14.6 16.8C18 19 22 17.4 23 14.4C19 15.4 15 11.6 16 6.4Z', '#ffe08a', { lift: 0.5, stitch: 'blanket', thread: '#c88a2a' });
      for (const [x, y, r] of [[24, 7, 1.7], [32, 11, 1.3], [38, 4.6, 1.5]]) patch(g, Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i / 10) * TAU; const q = i % 2 ? r * 0.45 : r; return `${i ? 'L' : 'M'}${x + Math.cos(a) * q} ${y + Math.sin(a) * q}`; }).join('') + 'Z', '#ffe08a', { stitch: null, lift: 0.3, fuzz: 0.3 });
      button(g, 48, 13, 1.9, '#fff4de', '#2c3f86');
      ink(g, P('M46 9.6Q48.4 8.4 50.6 9.8'), 0.6, '#1a2452');
      ink(g, P('M44.6 18.6Q51 20.6 57 16.6'), 0.7, '#1a2452');
    },
    live(g, s, k) {
      fin(g, k, s);
      // The spout is thread, with a bobble on each end.
      const up = 0.75 + 0.25 * Math.sin(Sprites.pace(s, 2.6, 9));
      for (const [i, dx] of [-6, -2.6, 2.6, 6].entries()) {
        const [x, y] = [41 + dx * up, -9 * up + Math.abs(dx) * 0.55 + Math.sin(s.time * 3 + i) * 0.4];
        yarn(g, `M41 2.6C41 ${-6 * up} ${41 + dx * 0.4} ${-12 * up} ${x} ${y}`, 0.6, ['#a8d8ff', '#ffffff'][i % 2]);
        pom(g, x, y, 1.3, ['#ffffff', '#a8d8ff'][i % 2], i + 2);
      }
    },
  });
  Object.assign(Styles.felt, { ball, needle, pin, curl, lace, prints, REDS, SKY, WHALE, fluke, fin });
})();
