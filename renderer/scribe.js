// Medieval manuscript: ink, a few dear paints and gold leaf, cut out of parchment and jointed like puppets.
// The style itself and its eight bodies. Scenery is in scribescenes.js, moves in scribemoves.js.
(() => {
  const { STYLES, add, baked, lay } = Styles;
  const { P, oval, ink, inside, hash, noise, TAU, at } = Styles.tools;
  const { sheet, down, edge, hex, mix, clamp01 } = Workshop;
  const [INK, VERM, BLUE, GREEN, GOLD, PARCH, FLESH, WHITE, GREY, PINK, SKY, BROWN] = ['#2c1a12', '#c8341f', '#2447a0', '#4f8a3c', '#d9a017', '#efdfb6', '#d9b483', '#f7edd2', '#b9bfc6', '#d98a8a', '#8fb4cc', '#8a5a30'];
  const PAINTS = [INK, VERM, BLUE, GREEN, GOLD, PARCH, FLESH, WHITE, GREY, PINK, SKY, BROWN, '#7a4a86', '#e07a2a', '#8ab06a'].map(hex);
  const FONT = '"Old English Text MT", "Blackadder ITC", "Palatino Linotype", Georgia, serif';

  // The skin it's all painted on: flecks, and a few darker patches.
  let skin;
  const parchment = () => {
    if (skin) return skin;
    skin = Sprites.canvas(256, 256);
    const q = skin.getContext('2d');
    const d = q.createImageData(256, 256);
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      const n = (hash(x, y) - 0.5) * 34 + (noise(x / 23, y / 23) - 0.5) * 30;
      d.data.set([n > 0 ? 255 : 60, n > 0 ? 240 : 30, n > 0 ? 200 : 10, Math.abs(n) * 1.5], (y * 256 + x) * 4);
    }
    q.putImageData(d, 0, 0);
    return skin;
  };
  // Everything painted by draw, on its own bit of parchment, cut out just outside the lines.
  function leaf(c, draw, wide = 0.6) {
    const t = sheet(c, draw);
    const q = t.getContext('2d');
    q.setTransform(1, 0, 0, 1, 0, 0);
    q.globalCompositeOperation = 'source-atop';
    q.globalAlpha = 0.6;
    q.fillStyle = q.createPattern(parchment(), 'repeat');
    q.fillRect(0, 0, t.width, t.height);
    if (wide) {
      edge(c, t, '#4a2f1c', wide + 0.22);
      edge(c, t, PARCH, wide);
    }
    down(c, t);
  }
  const cut = (id, w, h, k, draw, wide) => baked(`scribe.${id}`, w, h, k, (c) => leaf(c, draw, wide));
  const path = (d) => (typeof d === 'string' ? P(d) : d);
  const ill = (g, d, fill, w = 0.42) => { const p = path(d); if (fill) { g.fillStyle = fill; g.fill(p); } if (w) ink(g, p, w, INK); };
  const line = (g, d, w = 0.32, color = INK) => ink(g, path(d), w, color);
  const hatch = (g, d, color = '#6a3a1a', gap = 0.75, a = 0.45) => inside(g, path(d), () => { g.globalAlpha *= a; g.strokeStyle = color; g.lineWidth = 0.2; g.beginPath(); for (let x = -30; x < 130; x += gap) { g.moveTo(x, -30); g.lineTo(x - 26, 60); } g.stroke(); });
  // Gold leaf, burnished at one corner.
  const gold = (g, d, w = 0.36, [x, y, r] = [0, 0, 60]) => { const f = g.createLinearGradient(x, y, x + r, y + r * 0.6); for (let i = 0; i <= 8; i++) f.addColorStop(i / 8, i % 2 ? '#ffe98a' : GOLD); ill(g, d, f, w); };
  // The light going over it as it moves.
  const glint = (g, d, s, span = 60, every = 3.2) => { const x = ((s.time * (22 + s.speed * 60)) % (span * every)) - 14; inside(g, path(d), () => { g.fillStyle = 'rgba(255, 252, 214, 0.85)'; g.fill(P(`M${x} -30h5l-12 90h-5Z`)); }); };
  const eye = (g, x, y, r = 1, look = 1, mood = 'ok') => { if (mood === 'blink') return void line(g, `M${x - r} ${y}Q${x} ${y + r * 0.7} ${x + r} ${y}`, 0.4); ill(g, oval(x, y, r, r * 0.9), '#fffaea', 0.3); g.fillStyle = INK; g.fill(oval(x + look * r * 0.35, y + 0.1, r * (mood === 'scared' ? 0.25 : 0.45))); };
  // A curling stem with leaves on it, the way they filled up a margin.
  const vine = (g, x, y, z = 1, flip = 1, bits = 3) => at(g, x, y, () => { g.scale(z * flip, z); line(g, 'M0 0C-5 -1 -8 -4 -6 -7C-4 -9 -1 -7 -3 -5', 0.7, GREEN); line(g, 'M-2 -0.6C-4 3 -8 3 -9 1C-9.6 -1 -7 -1.6 -6.6 0', 0.55, GREEN); if (bits > 0) ill(g, 'M-6.4 -5C-10 -5 -10 -8 -8.6 -9C-6.6 -8.6 -6 -7 -6.4 -5Z', VERM, 0.28); if (bits > 1) ill(g, 'M-5 2C-5 5 -8 6 -9 5C-9 3 -7 2 -5 2Z', GREEN, 0.28); if (bits > 2) ill(g, oval(-3, -5, 0.9), GOLD, 0.28); });
  const roundel = (g, r, a, colors = [PARCH, BLUE], rim = VERM) => { gold(g, oval(0, 0, r), 0.45, [-r, -r, r * 1.6]); ill(g, oval(0, 0, r * 0.8), rim, 0.28); at(g, 0, 0, () => { g.rotate(a); for (let i = 0; i < 8; i++) { g.rotate(TAU / 8); ill(g, `M0 0C${r * 0.22} ${-r * 0.2} ${r * 0.2} ${-r * 0.5} 0 ${-r * 0.68}C${-r * 0.2} ${-r * 0.5} ${-r * 0.22} ${-r * 0.2} 0 0Z`, colors[i % 2], 0.2); } ill(g, oval(0, 0, r * 0.18), GOLD, 0.22); }); };
  const letters = (g, text, x, y, size, color = INK, max) => { g.font = `700 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(text, x, y, max); };
  // A few lines of something nobody has ever read.
  const script = (g, x, y, w, rows, gap = 1.6, color = INK) => { for (let i = 0; i < rows; i++) { const p = new Path2D(); for (let q = 0; q < w * (i === rows - 1 ? 0.6 : 1); q += 0.75) { const up = hash(q + i * 3, i) > 0.8 ? 1 : 0.55; if (hash(i * 7, q) < 0.14) continue; p.moveTo(x + q, y + i * gap); p.lineTo(x + q, y + i * gap - up); } ink(g, p, 0.32, color); } };

  STYLES.scribe = {
    fps: 10, takes: 1, sculpted: true, line: INK, lined: false,
    // Moved a tenth of a second at a time, like a puppet with string knees.
    pose(g, s, { size: [w, h] }) {
      const t = Math.floor(Sprites.pace(s, 7, 11) * 1.4) / 1.4;
      g.translate(w / 2, h);
      g.rotate(Math.sin(t) * (0.012 + s.speed * 0.022));
      g.translate(-w / 2, -h - Math.abs(Math.sin(t)) * (0.2 + s.speed * 0.8));
    },
    frog(c, x, y, look, mood) {
      leaf(c, (g) => {
        ill(g, `M${x - 4.4} ${y + 0.6}C${x - 4.8} ${y - 1.4} ${x - 4.2} ${y - 2.4} ${x - 3.4} ${y - 2.8}C${x - 3.2} ${y - 4.8} ${x - 0.8} ${y - 4.8} ${x - 0.5} ${y - 3.1}L${x + 0.5} ${y - 3.1}C${x + 0.8} ${y - 4.8} ${x + 3.2} ${y - 4.8} ${x + 3.4} ${y - 2.8}C${x + 4.2} ${y - 2.4} ${x + 4.8} ${y - 1.4} ${x + 4.4} ${y + 0.6}C${x + 4} ${y + 4} ${x - 4} ${y + 4} ${x - 4.4} ${y + 0.6}Z`, '#5a9a44');
        hatch(g, oval(x, y + 1.6, 3.8, 1.5), '#1f4a1a');
        for (const d of [-1, 1]) eye(g, x + d * 1.9, y - 2.7, 1.25, look, mood);
        line(g, mood === 'scared' ? `M${x - 1.2} ${y + 1.8}Q${x} ${y + 0.6} ${x + 1.2} ${y + 1.8}` : `M${x - 2.8} ${y + 0.7}Q${x} ${y + 1.9} ${x + 2.8} ${y + 0.5}`, 0.45);
      }, 0.35);
    },
    coat(g, p, box, c) { g.fillStyle = PARCH; g.fill(p); g.globalAlpha *= 0.92; g.fillStyle = `rgb(${dear(hex(c)).map(Math.round)})`; g.fill(p); g.globalAlpha = 1; hatch(g, p, INK, 0.7, 0.18); ink(g, p, 0.4, INK); },
    turn(g, angle, s, k) {
      const a = Math.round(angle * 4) / 4;
      g.save();
      g.translate(-7, -7);
      lay(g, cut('hub', 14, 14, k, (c) => { c.translate(7, 7); roundel(c, 4.6, 0); }, 0.4));
      g.restore();
      g.save();
      g.rotate(a);
      for (let i = 0; i < 8; i++) { g.rotate(TAU / 8); ill(g, 'M0 0C1 -0.9 0.9 -2.2 0 -3.1C-0.9 -2.2 -1 -0.9 0 0Z', i % 2 ? PARCH : BLUE, 0.2); }
      ill(g, oval(0, 0, 0.85), GOLD, 0.22);
      g.restore();
    },
    // A capital letter's worth of curl.
    puff(c, n) { leaf(c, (g) => { line(g, ['M-2 1.6C-3 -2 2 -3 2 0C2 2 -0.6 1.6 -0.2 0.2', 'M2 2C-2 2.4 -2.6 -2 0.4 -2C2.4 -1.8 1.6 0.6 0.2 0.2', 'M-2 -1.4C1 -3 3 0 1 1.6C-0.6 2.4 -1.6 0.6 0 0'][n], 0.75, [GREEN, BLUE, VERM][n]); ill(g, oval([2, -1.6, -1.8][n], [1.6, 1.6, 0.8][n], 0.75), GOLD, 0.25); }, 0.4); },
    // Any part from anywhere else: its colours swapped for the nearest paint they had, hatched and inked.
    remake(g, s, { put, M }) {
      leaf(g, (c) => {
        const { width: W, height: H } = s.flat;
        const t = Sprites.canvas(W, H);
        const img = t.getContext('2d').createImageData(W, H);
        const m = s.mask.getContext('2d').getImageData(0, 0, W, H).data;
        const deep = Styles.blurred(Float32Array.from({ length: W * H }, (_, i) => m[i * 4 + 3] / 255), W, H, M * 0.42);
        const small = s.w * s.h < 90;
        for (let i = 0; i < W * H; i++) {
          if (!m[i * 4 + 3]) continue;
          const [x, y] = [i % W, Math.floor(i / W)];
          const c0 = dear([s.rgb[i * 3], s.rgb[i * 3 + 1], s.rgb[i * 3 + 2]]);
          const low = clamp01((y / H - 0.45) * 2.2);
          const stroke = Math.abs(((x + y * 0.55) / (M * 0.62)) % 1 - 0.5) < 0.17 ? low * 0.34 : 0;
          const lit = c0[0] > 200 && c0[1] > 140 && c0[2] < 60 ? 0.5 + 0.5 * Math.sin((x + y * 0.6) / (M * 0.9)) : 0; // gold is never flat
          const join = clamp01((0.6 - s.best[i]) * 8) * (small ? 0.4 : 0.85);
          const rim = clamp01((0.8 - deep[i]) * 6) * (small ? 0.7 : 1);
          for (let n = 0; n < 3; n++) img.data[i * 4 + n] = mix(mix(mix(c0[n], [255, 236, 150][n], lit * 0.6), 40, stroke), [44, 26, 18][n], Math.max(join, rim));
          img.data[i * 4 + 3] = m[i * 4 + 3] * s.solid[i];
        }
        t.getContext('2d').putImageData(img, 0, 0);
        put(c, s, t);
      }, 0.45);
    },
  };
  // What a colour turns into when there are only fifteen pots.
  const known = new Map();
  function dear(c) {
    const id = c.map((v) => v >> 3).join();
    if (!known.has(id)) {
      let [best, far] = [PAINTS[0], Infinity];
      for (const p of PAINTS) { const d = (p[0] - c[0]) ** 2 * 0.8 + (p[1] - c[1]) ** 2 * 1.2 + (p[2] - c[2]) ** 2 * 0.8; if (d < far) [best, far] = [p, d]; }
      known.set(id, best.map((v, i) => mix(v, c[i], 0.25)));
    }
    return known.get(id);
  }
  Object.assign((Styles.scribe = {}), { leaf, cut, ill, line, hatch, gold, glint, eye, vine, roundel, letters, script, INK, VERM, BLUE, GREEN, GOLD, PARCH, FLESH, WHITE, GREY, PINK, SKY, BROWN, FONT });

  // ---------- a very large capital letter ----------
  add('body.dropcap', {
    style: 'scribe', size: [50, 27], axles: [12, 38], rise: 9, seat: [23, 11.4], window: P('M16 4.6H26C31 4.6 31 17.4 26 17.4H16Z'), top: [23, -2], nose: [49, 20], pipe: [0, 21],
    draw(c) {
      leaf(c, (g) => {
        ill(g, 'M4 -1H46V23H4Z', BLUE, 0.55); ill(g, 'M5.4 0.4H44.6V21.6H5.4Z', null, 0.3);
        g.fillStyle = '#6a86cc'; for (let y = 2; y < 21; y += 3.4) for (let x = 7 + ((y * 5) % 3); x < 44; x += 3.6) g.fill(oval(x, y, 0.35));
        ill(g, 'M16 4.6H26C31 4.6 31 17.4 26 17.4H16Z', '#27406e');
        gold(g, 'M9 1.4H27C37 1.4 36.6 10 31.4 10.8C38.4 11.6 38 20.6 27.4 20.6H9L11.6 18.4V3.6ZM16 4.6V9.4H25C28.6 9.4 28.6 4.6 25 4.6ZM16 12.4V17.4H25.6C30 17.4 30 12.4 25.6 12.4Z'.replace('M16 4.6V9.4H25C28.6 9.4 28.6 4.6 25 4.6Z', 'M16 4.6V17.4H26C31 17.4 31 4.6 26 4.6Z').replace('M16 12.4V17.4H25.6C30 17.4 30 12.4 25.6 12.4Z', ''), 0.5, [6, 0, 30]);
        line(g, 'M13.4 4.4V17.6M32.8 5V8M33.4 13.4V17.4', 0.4, VERM);
        vine(g, 45, 20, 1, 1); vine(g, 45, 10, 0.8, 1, 2);
        ill(g, 'M1 22.6H49V27H1Z', VERM, 0.5); gold(g, 'M1 23.6H49V25H1Z', 0.2);
      });
      leaf(c, (g) => { vine(g, 1, 24, 0.9, 1, 3); vine(g, 45.6, 0, 0.7, -1, 2); }, 0.4);
    },
    live(g, s) { glint(g, 'M9 1.4H27C37 1.4 36.6 10 31.4 10.8C38.4 11.6 38 20.6 27.4 20.6H16V17.4H26C31 17.4 31 4.6 26 4.6H16V20.6H9L11.6 18.4V3.6Z', s, 50); },
  });

  // ---------- a lion, by someone who'd heard about lions ----------
  add('body.oddlion', {
    style: 'scribe', size: [56, 26], axles: [14, 38], rise: 9, seat: [23, 3.6], open: true, top: [23, -1], nose: [55, 9], pipe: [0, 17],
    behind(g, s, size, k) {
      const w = Math.floor(Sprites.pace(s, 4, 9) * 2) / 2;
      at(g, 4, 15, () => { g.rotate(Math.sin(w) * 0.16); g.translate(-13, -20); lay(g, cut('liontail', 16, 24, k, (c) => { line(c, 'M13 20C5 20 2 15 5 11C8 8 9 5 6 3', 2, INK); line(c, 'M13 20C5 20 2 15 5 11C8 8 9 5 6 3', 1.3, '#dba24a'); ill(c, 'M6 4C1 4 0 0 3 -2C4 0 5 -1 5.4 -3C8 -2 9 2 6 4Z', VERM, 0.35); })); });
    },
    draw(c) {
      leaf(c, (g) => {
        for (const [x, d] of [[9, 0], [17, 1], [33, 0], [40, 1]]) { ill(g, `M${x} 18L${x + 1} 27C${x + 1} 28.6 ${x + 7} 28.6 ${x + 6.6} 27L${x + 6} 18Z`, d ? '#dba24a' : '#b9812f'); for (const e of [2.4, 4, 5.6]) line(g, `M${x + e} 28.2V26.8`, 0.28); }
        ill(g, 'M3 13C5 7 16 6.6 26 8C34 8.6 40 9 42 14C43 21 38 24 24 23.4C10 23.6 1 21 3 13Z', '#dba24a', 0.55); hatch(g, 'M3 18C14 22 32 21 42 16C42 22 36 24 24 23.4C10 23.6 3 22 3 18Z');
        for (let i = 0; i < 5; i++) line(g, `M${9 + i * 5} ${11 + (i % 2)}q1.2 -1 2.4 0`, 0.3, '#8a5a30');
        // A mane, or possibly petals.
        for (let i = 0; i < 13; i++) { const a = (i / 13) * TAU; ill(g, oval(45 + Math.cos(a) * 8.4, 8 + Math.sin(a) * 8.4, 3.6, 2.2, a), i % 2 ? VERM : '#e07a2a', 0.35); }
        ill(g, 'M39 6C38.6 0 51.4 0 51.4 6C52 12 50 16 45 16.4C40 16 38.6 12 39 6Z', '#e6c08a', 0.5);
        ill(g, 'M39.6 2.6L38.4 -1L42 0.8ZM50.6 2.6L52 -1L48.4 0.8Z', '#dba24a', 0.35);
        // It has the face of a man who has been asked to be a lion.
        line(g, 'M41 4.2Q42.6 3.2 44 4M46.8 4Q48.4 3.2 49.8 4.2', 0.45); line(g, 'M45.4 6V9.6Q46.8 10.6 47.6 9.4', 0.38); line(g, 'M42.6 12.6Q45.6 11.8 48.6 12.8', 0.5); line(g, 'M44 14.4Q45.6 15 47 14.4', 0.3);
        line(g, 'M41 10.6L37.6 10M41 11.6L37.8 12M50 10.6L53.6 10M50 11.6L53.4 12', 0.25);
        g.fillStyle = 'rgba(200, 52, 31, 0.4)'; g.fill(oval(42, 9.6, 1.3, 0.9)); g.fill(oval(49.4, 9.6, 1.3, 0.9));
      });
    },
    live(g, s) { const m = s.time % 3.8 < 0.2 ? 'blink' : s.mood; for (const x of [42.6, 48.4]) eye(g, x, 6.4, 1.25, s.look, m); },
  });

  // ---------- hay cart ----------
  add('body.catapult', {
    style: 'scribe', size: [56, 20], axles: [12, 42], rise: 9, seat: [40, 1.4], open: true, top: [40, -3], nose: [55, 14], pipe: [0, 14],
    behind(g, s, size, k) {
      // The arm nods as it goes. There's a cow in it.
      const w = Math.sin(Math.floor(Sprites.pace(s, 5, 12) * 2) / 2);
      at(g, 25, 2, () => { g.rotate(-0.5 + w * 0.05 - s.speed * 0.12); g.translate(-28, -6); lay(g, cut('cowarm', 40, 14, k, (c) => {
        ill(c, 'M0 5L38 6.6V9L0 8.6Z', BROWN, 0.45); hatch(c, 'M0 7L38 8V9L0 8.6Z'); ill(c, 'M33 4H39V12H33Z', GREY, 0.45); for (const x of [8, 16, 24]) line(c, `M${x} 5.4L${x + 1.4} 8.6`, 0.7, VERM);
        ill(c, 'M-5 5.6C-5 10 7 10 7 5.6Z', '#a8763f', 0.45);
        ill(c, 'M-5 -0.6C-4 -3.4 5 -3.4 6 -1C7 1.6 6.4 4.6 5 6H-3.6C-5.4 4 -5.6 1.6 -5 -0.6Z', WHITE, 0.45); g.fillStyle = INK; c.fillStyle = INK; c.fill(oval(0, 0.6, 1.8, 1.4)); c.fill(oval(4, 3, 1.2, 1.5));
        ill(c, 'M-8.6 -3.6C-9 -6.6 -4 -6.8 -3.6 -3.6C-3 0 -4.4 2 -6 2C-7.8 2 -8.4 -0.6 -8.6 -3.6Z', WHITE, 0.45); line(c, 'M-8.4 -5L-9.8 -6.8M-4 -5L-2.8 -6.8', 0.55); eye(c, -7.2, -3.2, 0.7, -1); eye(c, -4.9, -3.2, 0.7, 1); ill(c, oval(-6, 0.6, 1.5, 1), PINK, 0.3);
      })); });
    },
    draw(c) {
      leaf(c, (g) => {
        ill(g, 'M14 14L24 0H27.4L36 14H31L25.8 5.4L19.4 14Z', '#a8763f', 0.5); hatch(g, 'M14 14L24 0H27.4L19.4 14Z');
        ill(g, 'M1 13H53V18.6H1Z', '#a8763f', 0.55); hatch(g, 'M1 16H53V18.6H1Z'); for (const x of [6, 18, 30, 48]) { ill(g, `M${x} 12.4H${x + 2.6}V19.2H${x}Z`, GREY, 0.35); g.fillStyle = INK; g.fill(oval(x + 1.3, 14, 0.35)); g.fill(oval(x + 1.3, 17.4, 0.35)); }
        ill(g, 'M33 13C33 7 47 7 47 13Z', VERM, 0.45); gold(g, 'M33 12H47V13.4H33Z', 0.25);
        ill(g, oval(25.7, 2.4, 1.7), GREY, 0.4);
        ill(g, 'M53 9L58 7.4V20L53 18.6Z', '#a8763f', 0.45); gold(g, oval(55.4, 13.4, 1.6), 0.3);
        for (const [x, y] of [[4, 11], [7.6, 11.2], [5.8, 8.6]]) { ill(g, oval(x + 4, y, 2), GREY, 0.4); line(g, `M${x + 3} ${y - 0.8}q0.8 -0.6 1.6 0`, 0.25, WHITE); }
      });
    },
    live() {},
  });

  // ---------- whale, taken for an island ----------
  add('body.haycart', {
    style: 'scribe', size: [54, 26], axles: [12, 41], rise: 9, seat: [38, 8], open: true, top: [38, 3.6], nose: [53, 20], pipe: [0, 20],
    draw(c) {
      leaf(c, (g) => {
        const hay = 'M2 16C-2 10 4 8 4 5C6 -1 14 1 16 -2C22 -4 26 -1 28 2C33 4 31 9 33 12L32 18H4Z';
        ill(g, hay, '#e2b84a', 0.55); hatch(g, hay, '#9a6a1a', 0.9, 0.7);
        for (let i = 0; i < 26; i++) { const [x, y] = [3 + hash(i, 1) * 27, 2 + hash(i, 2) * 13]; line(g, `M${x} ${y}l${(hash(i, 3) - 0.5) * 6} ${-1.4 - hash(i, 4) * 2}`, 0.32, i % 3 ? '#9a6a1a' : '#fff0b0'); }
        // Somebody's asleep in it, and there's a snail on him.
        line(g, 'M4 12L-3 14.6', 1.9); line(g, 'M4 12L-3 14.6', 1.3, BLUE); ill(g, 'M-3 13C-6 12 -6.4 15.4 -4.6 16.4L-2 15.6Z', BROWN, 0.35);
        line(g, 'M5 14L-1 18.4', 1.9); line(g, 'M5 14L-1 18.4', 1.3, BLUE); ill(g, 'M-1 17C-4 16.6 -4 20 -2.2 20.4L0.4 19Z', BROWN, 0.35);
        ill(g, 'M2 15H51L53 24H1Z', '#a8763f', 0.55); for (const y of [18, 21]) line(g, `M1.4 ${y}H52`, 0.32); hatch(g, 'M2 21H52.6L53 24H1Z'); for (const x of [8, 20, 32, 45]) ill(g, `M${x} 13.6H${x + 2}V25H${x}Z`, BROWN, 0.35);
        ill(g, 'M33 14C33 11 44 11 44 14V16H33Z', GREEN, 0.4);
      });
    },
    live(g, s, k) {
      // The pitchfork somebody will want back.
      const w = Math.sin(Math.floor(Sprites.pace(s, 6, 13) * 2) / 2);
      at(g, 20, 0, () => { g.rotate(0.24 + w * 0.05); g.translate(-3, -13); lay(g, cut('fork', 6, 16, k, (c) => { line(c, 'M3 15V5', 1.2); line(c, 'M3 15V5', 0.7, BROWN); line(c, 'M0.8 0V3.4C0.8 5.4 5.2 5.4 5.2 3.4V0M3 0V5', 0.55); }, 0.4)); });
      if (s.speed > 0.1) for (let i = 0; i < 3; i++) { const q = (s.time * 1.4 + i / 3) % 1; g.save(); g.globalAlpha *= 1 - q; line(g, `M${-2 - q * 12} ${6 + i * 3 + q * 6}l2.4 ${i - 1}`, 0.7, '#9a6a1a'); line(g, `M${-2 - q * 12} ${6 + i * 3 + q * 6}l2.4 ${i - 1}`, 0.4, '#f0cc60'); g.restore(); }
    },
  });

  // ---------- the scribe's dragon ----------
  add('body.knotdragon', {
    style: 'scribe', size: [62, 26], axles: [16, 42], rise: 9, seat: [27, 4], open: true, top: [27, -0.6], nose: [61, 8], pipe: [-3, 14],
    behind(g, s, size, k) {
      const f = Math.sin(Math.floor(Sprites.pace(s, 5, 12) * 1.6) / 1.6);
      at(g, 20, 10, () => { g.rotate(-0.3 + f * 0.24); g.scale(1, 0.9 + f * 0.1); g.translate(-20, -20); lay(g, cut('knotwing', 26, 24, k, (c) => { ill(c, 'M20 22C14 10 8 4 -2 -2C0 3 -1 6 -4 8C1 8 2 11 1 14C5 13 7 15 7 18C11 17 15 19 20 22Z', VERM, 0.5); line(c, 'M19 21C12 12 6 6 -1 -1M18 20C11 14 4 10 -3 8M18 21C12 17 7 15 2 14', 0.4, GOLD); hatch(c, 'M20 22C11 18 5 16 1 14C5 13 7 15 7 18C11 17 15 19 20 22Z', INK); })); });
    },
    draw(c) {
      leaf(c, (g) => {
        // One long tail, over and under itself until the page ran out.
        const cord = (d) => { line(g, d, 4.6); line(g, d, 3.7, GREEN); g.save(); g.setLineDash([0.4, 1]); line(g, d, 0.55, '#d8e89a'); g.restore(); };
        cord('M16 17C6 21 -4 18 -4 11C-4 5 5 4 7 10C8.4 15 2 17 -1 14'); cord('M-1 14C-5 10 1 3 8 4C13 5 12 11 8 13'); 
        ill(g, 'M8 11.4L4.6 14.6L9.6 15.2Z', VERM, 0.35);
        ill(g, 'M10 18C10 9.6 22 8 32 9.6C40 10.8 44 6 46 1C50 -5 57 -4 58 1C58.6 5 54 7 52.6 10C51 18 46 24 34 24.4C20 25 10 25 10 18Z', GREEN, 0.6);
        ill(g, 'M14 22C24 25.6 40 24 46 17C49 13 50 9 53 6C53 14 50 20 44 23C34 26 20 25.6 14 22Z', PARCH, 0.35); for (let i = 0; i < 8; i++) line(g, `M${19 + i * 4} ${23.6 - i * i * 0.08}l1.6 ${-2.2 - i * 0.05}`, 0.28);
        for (let i = 0; i < 15; i++) line(g, `M${15 + (i % 8) * 4 + (i > 7 ? 2 : 0)} ${13 + (i > 7 ? 3.4 : 0)}q1.2 1.4 2.4 0`, 0.3, '#1f4a1a');
        for (let i = 0; i < 6; i++) ill(g, `M${18 + i * 4.4 + (i > 2 ? 6 : 0)} ${9.4}l1.4 -3.2l1.8 3.2Z`, GOLD, 0.3);
        ill(g, 'M50 -2C54 -5.6 61 -3 66 0.4C67.4 1.6 66.4 3 65 2.8L58 3.6L65 5.4C63 8 55 8 52 5Z', GREEN, 0.5); ill(g, 'M58.4 3.4L66 6.6L64.8 8.2L56.6 5.6Z', VERM, 0.3);
        ill(g, 'M51 -2.6C49 -7 44 -7.4 43 -5C46 -5 47 -3 49 -0.6Z', GOLD, 0.4); ill(g, oval(65, 0.4, 0.5), INK, 0);
        for (const x of [20, 38]) { ill(g, `M${x} 20C${x - 3} 24 ${x - 1} 27 ${x + 3} 27.4L${x + 8} 27C${x + 7} 25 ${x + 6} 24 ${x + 6.6} 20Z`, GREEN, 0.45); }
      });
    },
    live(g, s) {
      eye(g, 55.4, -0.8, 1.2, 1, s.time % 3.3 < 0.2 ? 'blink' : s.mood);
      // Fire, as understood by the person drawing it.
      const f = Math.floor(s.time * 7) % 3;
      if (s.speed > 0.25 || s.time % 4 < 1.2) { ill(g, `M66 4.6C70 ${2 + f} 72 ${5 - f} 77 ${3 + f}C75 5 76 6 79 ${7 - f}C74 7 72 ${9 + f * 0.4} 66 6Z`, VERM, 0.35); ill(g, `M66.6 5C69 ${4 + f * 0.4} 71 5 73 ${5 + f * 0.3}C71 6.4 69 6.8 66.6 5.8Z`, GOLD, 0.2); }
    },
  });

  // ---------- the island that isn't ----------
  add('body.islandwhale', {
    style: 'scribe', size: [64, 27], axles: [15, 45], rise: 9, seat: [32, 2.6], open: true, top: [32, -2], nose: [62, 16], pipe: [-2, 14],
    behind(g, s, size, k) {
      const w = Math.sin(Math.floor(Sprites.pace(s, 4, 9) * 2) / 2);
      at(g, 6, 12, () => { g.rotate(w * 0.14); g.translate(-14, -16); lay(g, cut('fluke', 18, 20, k, (c) => { ill(c, 'M17 18C10 17 7 12 6 8C1 9 -3 6 -3 1C1 3 4 2 7 4C8 0 12 -2 16 -1C13 1 12 4 11 7C12 10 15 12 18 12Z', SKY, 0.5); hatch(c, 'M17 18C10 17 7 12 6 8L11 7C12 10 15 12 18 12Z', BLUE); })); });
    },
    draw(c) {
      leaf(c, (g) => {
        // Trees, a church, and a campfire. Nobody has checked underneath.
        for (const [x, z] of [[12, 1], [17, 0.8], [45, 0.9]]) at(g, x, 7, () => { g.scale(z, z); ill(g, 'M-0.7 0V-4H0.7V0Z', BROWN, 0.35); for (const [a, b, r] of [[0, -8, 2.6], [-2, -5.4, 2.2], [2, -5.4, 2.2]]) ill(g, oval(a, b, r), GREEN, 0.38); });
        ill(g, 'M21 7V0.6H27V7Z', PARCH, 0.4); ill(g, 'M20.2 0.8L24 -5L27.8 0.8Z', VERM, 0.4); ill(g, 'M23 7V4C23 2.6 25 2.6 25 4V7Z', INK, 0);
        const body = 'M3 12C8 5 24 4.6 36 5.4C50 6 62 9 63 16C63.6 22 58 25.6 46 26C28 27 12 26.6 6 21C3 18 1 15 3 12Z';
        ill(g, body, SKY, 0.6); ill(g, 'M5 9.6C14 5 28 4.8 38 5.6C46 6 52 7.4 55 9.4C46 8.6 40 10.4 32 9.4C22 8.4 14 11 5 11.6Z', GREEN, 0.35);
        hatch(g, 'M4 18C20 23 44 23 62 16C63 23 56 25.6 46 26C28 27 12 26.6 6 21Z', BLUE, 0.8, 0.6);
        for (let r = 0; r < 3; r++) for (let i = 0; i < 9 - r; i++) line(g, `M${9 + i * 4 + r * 2} ${13 + r * 3}q1.6 1.8 3.2 0`, 0.3, BLUE);
        // Teeth it has no business having.
        ill(g, 'M62.8 17.4C56 20.6 50 20.4 45 18.6L46 22C52 24.4 59 23 62.4 19.4Z', '#7a2418', 0.45); for (let i = 0; i < 6; i++) ill(g, `M${47 + i * 2.6} ${19.2 + (i < 4 ? 0.7 : 0.2)}l1.1 2.2l1.2 -2.2Z`, '#fffaea', 0.25);
        ill(g, 'M28 21C24 22 22 26 23.6 29C28 28 32 25 33 22Z', SKY, 0.45);
      });
    },
    live(g, s) {
      const m = s.time % 4.4 < 0.22 ? 'blink' : s.mood;
      eye(g, 52.6, 13.4, 1.9, s.look, m); line(g, 'M50 10.8Q52.6 9.4 55 10.6', 0.5);
      const f = Math.floor(s.time * 6) % 3;
      ill(g, 'M37.4 5.6L41.4 4.8M37.4 4.8L41.4 5.6', null, 0.7); ill(g, `M37.8 4.6C37 ${1 + f * 0.4} 39 1.6 39 ${-1.4 - f * 0.4}C41 1 41.6 2.6 41 4.6Z`, VERM, 0.3); ill(g, `M38.6 4.6C38.4 3 39.4 3 39.6 ${1.4 - f * 0.2}C40.4 3 40.6 3.6 40.2 4.6Z`, GOLD, 0.15);
      // It breathes out now and then.
      const q = (s.time * (0.35 + s.speed * 0.4)) % 1.6;
      if (q < 1) { g.save(); g.globalAlpha *= Math.min(1, (1 - q) * 3); const h = 3 + Math.min(1, q * 3) * 6; for (const d of [-1, 0, 1]) line(g, `M57 9.6Q${57 + d} ${9 - h} ${57 + d * 4.4} ${9.4 - h * (d ? 0.7 : 1.1)}`, 1, BLUE); for (const d of [-1, 0, 1]) line(g, `M57 9.6Q${57 + d} ${9 - h} ${57 + d * 4.4} ${9.4 - h * (d ? 0.7 : 1.1)}`, 0.55, '#dcecf4'); g.restore(); }
    },
  });

  // ---------- the jousting snail ----------
  const SHELL = oval(24, 9, 13);
  add('body.joustsnail', {
    style: 'scribe', size: [60, 27], axles: [17, 42], rise: 9, seat: [41.4, 0.6], open: true, top: [41.4, -4.6], nose: [57, 9], pipe: [-3, 22],
    behind(g, s, size, k) {
      const w = Math.floor(s.time * 6) / 6;
      for (const [i, y] of [21, 15].entries()) at(g, 0, y, () => { g.rotate(Math.sin(w * 3 + i) * 0.1); g.translate(-12, -11); lay(g, cut(`margin${i}`, 14, 17, k, (c) => vine(c, 12, 11, 0.95, 1, 3 - i), 0.4)); });
    },
    draw(c) {
      leaf(c, (g) => {
        const body = 'M0 24C6 22 10 20.6 14 20L36 20C41 19 43 14 43.6 9.6C44.4 4 49 2 53 4C57 6 56.6 10.6 54 13C52 18 51 24 45 25.4L6 26.4C3 26.4 -0.4 25.6 0 24Z';
        ill(g, body, FLESH, 0.6); hatch(g, 'M0 24L14 22.4L40 22.4C47 21 51 16 54 13C52 19 50 24 45 25.4L6 26.4C2 26.4 0 25.6 0 24Z');
        for (let i = 0; i < 8; i++) line(g, `M${5 + i * 4} 26q1.4 -1.8 2.8 0`, 0.3);
        ill(g, SHELL, BLUE, 0.7);
        const sp = new Path2D(); for (let i = 0; i <= 80; i++) { const a = (i / 80) * TAU * 2.35 + 0.6; const r = 1 + (i / 80) * 11; sp.lineTo(24.6 + Math.cos(a) * r, 9 + Math.sin(a) * r); }
        ink(g, sp, 2.1, INK); const f = g.createLinearGradient(10, -4, 40, 20); for (let i = 0; i <= 8; i++) f.addColorStop(i / 8, i % 2 ? '#ffe98a' : GOLD); ink(g, sp, 1.45, f);
        for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU * 2.1 + 0.5; const r = 3 + (i / 20) * 7.6; g.fillStyle = i % 2 ? WHITE : VERM; g.fill(oval(24.4 + Math.cos(a) * r, 9 + Math.sin(a) * r, 0.5)); }
        ill(g, 'M34.6 20.6L43.4 18.6L45 11L38.6 9.6Z', VERM, 0.4); gold(g, 'M34.4 20.8L43.6 18.8L43.2 17.4L34.8 19.4Z', 0.22, [30, 10, 14]); for (const [x, y] of [[38.6, 12.6], [41.4, 13.4], [38, 16], [40.8, 15.6]]) { g.fillStyle = '#ffe98a'; g.fill(oval(x, y, 0.45)); }
        line(g, 'M51 12Q53 10.8 55 11.8', 0.45); g.fillStyle = 'rgba(200, 52, 31, 0.45)'; g.fill(oval(51, 9, 1.2, 0.8));
      });
    },
    live(g, s, k) {
      glint(g, SHELL, s, 50, 4);
      const w = Math.floor(s.time * 8) / 8;
      const sw = Math.sin(w * 4) * 0.8;
      for (const [x, y, tx, ty] of [[50.4, 4.6, 49.8 + sw, -2.4], [53.6, 5.6, 55.6 + sw * 0.6, -0.6]]) { line(g, `M${x} ${y}L${tx} ${ty}`, 1.4); line(g, `M${x} ${y}L${tx} ${ty}`, 0.8, FLESH); eye(g, tx, ty - 0.8, 1.35, 1, s.time % 3 < 0.18 ? 'blink' : s.mood); line(g, `M${tx - 1.3} ${ty - 1.9}L${tx + 1.3} ${ty - 1.5}`, 0.5); }
      // The lance, held by whoever's driving.
      const up = Math.sin(w * 5) * 0.02 - s.speed * 0.05;
      at(g, 40, 9.6, () => {
        g.rotate(up); g.translate(-10, -6);
        lay(g, cut('lance', 44, 14, k, (c) => {
          ill(c, 'M7 5H13.4V11.4H7Z', GREY, 0.45); line(c, 'M7.4 7H13M7.4 9H13', 0.25);
          const l = 'M-1 7L44 5.4L-1 6Z'; ill(c, 'M-1 5.4L43.6 5L-1 7.4Z', PARCH, 0.35); inside(c, P('M-1 5.4L43.6 5L-1 7.4Z'), () => { c.fillStyle = VERM; for (let x = -2; x < 44; x += 3.4) c.fill(P(`M${x} 3h1.7l-1.4 6h-1.7Z`)); }); void l;
          gold(c, 'M12.6 2.8C15 4 15 7.4 13.8 9.2L12 8.8C13 7.4 12.8 5.6 11.8 4Z', 0.35, [10, 0, 8]); ill(c, oval(11.2, 6.6, 1.5), '#5a9a44', 0.4);
        }, 0.45));
      });
      const fl = (x) => Math.sin(w * 9 - x * 0.5) * 0.7;
      at(g, 40, 9.6, () => { g.rotate(up); ill(g, `M24 -0.8V${-6.4 + fl(0)}C21 ${-7 + fl(3)} 19 ${-5 + fl(5)} 15.6 ${-6 + fl(8)}L17.2 ${-4 + fl(7)}L15.6 ${-1.6 + fl(8)}C19 ${-1 + fl(5)} 21 ${-2.6 + fl(3)} 24 -0.8Z`, BLUE, 0.35); ill(g, oval(21, -3.8 + fl(3), 0.9), GOLD, 0.2); });
    },
  });

  // ---------- the rabbits' revenge ----------
  const rabbit = (g, x, y, { flip = 1, coat = VERM, hop = 0, arm = null } = {}) => at(g, x, y - hop, () => {
    g.scale(flip, 1);
    ill(g, 'M-1.6 -4C-2.4 -2 -2 0 -1 0H2C3 -1 2.6 -3.4 1.6 -4.6Z', coat, 0.35); ill(g, 'M-1 0L-1.6 1.6H0.4L0.6 0ZM1.2 0L1.6 1.6H3.2L2.4 0Z', FLESH, 0.28);
    ill(g, 'M0.2 -8C-0.8 -11 0.2 -13 1 -12.2C1.8 -11 1.4 -9.4 1 -8ZM1.6 -7.8C1.6 -11 3.2 -12.6 3.8 -11.4C4 -10 3 -8.4 2.6 -7.4Z', WHITE, 0.32); ill(g, 'M-2 -5.6C-2.4 -7.6 -0.6 -8.8 1.2 -8.4C3.2 -8 3.2 -5.4 1.8 -4.6C0.2 -3.6 -1.6 -4 -2 -5.6Z', WHITE, 0.35);
    g.fillStyle = INK; g.fill(oval(-0.4, -6.4, 0.4, 0.5)); line(g, 'M-1.4 -7.4L0.2 -7', 0.3); line(g, 'M-2 -5.4L-1.2 -5', 0.25);
    if (arm) arm(g);
  });
  add('body.rabbitsiege', {
    style: 'scribe', size: [49, 27], axles: [11, 37], rise: 9, seat: [24, -8.4], open: true, top: [24, -12.8], nose: [48, 20], pipe: [0, 22],
    behind(g, s, size, k) {
      g.save(); g.scale(0.85, 0.85);
      const w = Math.floor(s.time * 7) / 7;
      at(g, 16, -9, () => { ink(g, P('M0 4V-9'), 1.1, INK); ink(g, P('M0 4V-9'), 0.6, GOLD); const f = (x) => Math.sin(w * 8 - x) * 0.8; const d = `M0 -9C-4 ${-10 + f(1)} -6 ${-8 + f(2)} -10 ${-9 + f(3)}L-8 ${-6.4 + f(3)}L-10 ${-3.6 + f(3)}C-6 ${-3 + f(2)} -4 ${-5 + f(1)} 0 -3.6Z`; ink(g, P(d), 1.4, PARCH); ill(g, d, VERM, 0.35); ill(g, `M-6.4 ${-5 + f(2)}C-6 ${-7.6 + f(2)} -3 ${-7.6 + f(1)} -3.4 ${-5.4 + f(1)}L-3 ${-4.6 + f(1)}H-6Z`, WHITE, 0.2); });
      g.restore(); void k;
    },
    draw(c) {
      c.scale(0.85, 0.85);
      leaf(c, (g) => {
        // A tower on wheels, three floors, all of them rabbits.
        const wall = 'M7 -4H43V26H5Z'; ill(g, wall, '#b98a52', 0.6); for (let y = 0; y < 26; y += 4) line(g, `M6.4 ${y}H43`, 0.3); for (let i = 0; i < 24; i++) line(g, `M${8 + ((i * 7) % 34)} ${(i % 7) * 4}v4`, 0.28); hatch(g, 'M7 -4H16V26H5Z');
        ill(g, 'M5 -4V-8.6H9.4V-6H13V-8.6H17.4V-6H33V-8.6H37.4V-6H41V-8.6H45V-4Z', '#a8763f', 0.45);
        for (const [x, y] of [[10, 1], [10, 13], [34, 13]]) { ill(g, `M${x} ${y + 9}V${y + 3}C${x} ${y - 0.6} ${x + 7} ${y - 0.6} ${x + 7} ${y + 3}V${y + 9}Z`, '#3a2418', 0.4); }
        ill(g, 'M22 24V11C22 7.6 32 7.6 32 11V24Z', '#3a2418', 0.45); for (const x of [24.4, 27, 29.6]) line(g, `M${x} 9V24`, 0.5, GREY); for (const y of [13, 17, 21]) line(g, `M22 ${y}H32`, 0.5, GREY);
        for (const [x, y, c1] of [[13.4, 21.4, BLUE], [37.4, 21.4, GREEN], [13.4, 9.6, VERM]]) inside(g, P(`M${x - 3.4} ${y + 0.6}V${y - 6}C${x - 3.4} ${y - 9.6} ${x + 3.6} ${y - 9.6} ${x + 3.6} ${y - 6}V${y + 0.6}Z`), () => at(g, x, y + 1.4, () => { g.scale(0.8, 0.8); rabbit(g, 0, 0, { flip: -1, coat: c1 }); }));
        ill(g, 'M3 24H56V31.6H3Z', '#a8763f', 0.55); hatch(g, 'M3 28H56V31.6H3Z'); gold(g, 'M3 25.4H56V27H3Z', 0.25); 
        ill(g, 'M43 24L45 18H50L53 24Z', GREY, 0.4); 
      });
    },
    live(g, s, k) {
      g.save(); g.scale(0.85, 0.85);
      const w = Math.floor(Sprites.pace(s, 8, 16));
      // One on lookout, one with a carrot, one with an opinion.
      at(g, 40.4, -7.4, () => { g.translate(-6, -16); lay(g, cut(`lookout${w % 2}`, 14, 20, k, (c) => rabbit(c, 6, 15, { flip: -1, coat: BLUE, hop: w % 2 ? 0.5 : 0, arm: (q) => { line(q, 'M-1 -3L-4.4 -5.4', 0.9); line(q, 'M-1 -3L-4.4 -5.4', 0.5, WHITE); line(q, 'M-4.4 2V-13', 0.8); line(q, 'M-4.4 2V-13', 0.4, BROWN); ill(q, 'M-4.4 -15L-3.4 -12.6L-4.4 -11.8L-5.4 -12.6Z', GREY, 0.28); } }), 0.4)); });
      at(g, 49, 18.4, () => { const kick = Math.sin(Math.floor(s.time * 9)) * 0.08; g.rotate(kick); g.translate(-7, -17); lay(g, cut('gunner', 24, 20, k, (c) => { ill(c, 'M7 11C6 7.6 10 6.6 12 8L22 5.6L23 8L13 13C11 15 7.6 14 7 11Z', '#e07a2a', 0.4); for (const x of [13, 16, 19]) line(c, `M${x} ${9.4 - (x - 13) * 0.3}l0.6 1.4`, 0.28); line(c, 'M7.4 10L4 7M7 11.4L3 11M7.6 12.4L4.6 14.4', 0.7, GREEN); }, 0.4)); });
      g.restore();
    },
  });
  Object.assign(Styles.scribe, { rabbit, SHELL });
})();
