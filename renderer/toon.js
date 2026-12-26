// 1930s cartoons: black, white and everything rubber. The style itself and its eight bodies.
// Scenery is in toonscenes.js, moves in toonmoves.js. Same rules as styles.js and the skins files.
(() => {
  const { STYLES, add, baked, lay, tools } = Styles;
  const { P, oval, ink, inside, hash, TAU, at } = tools;
  const INK = '#17141a';
  const [WHITE, PALE, GREY, DIM, DARK] = ['#faf5e8', '#ddd6c6', '#a8a196', '#6a655f', '#3a363a']; // film was never really white
  const CREAM = '#fffaf0';

  // ---------- drawing ----------
  // Everything gets a pale edge outside the ink, so it still reads on a dark window.
  function halo(c, wide, draw) {
    const t = Sprites.canvas(c.canvas.width, c.canvas.height);
    const q = t.getContext('2d');
    q.setTransform(c.getTransform());
    draw(q);
    const w = Sprites.canvas(t.width, t.height);
    const u = w.getContext('2d');
    u.fillStyle = CREAM;
    u.fillRect(0, 0, w.width, w.height);
    u.globalCompositeOperation = 'destination-in';
    u.drawImage(t, 0, 0);
    const r = wide * c.getTransform().a;
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < 16; i++) c.drawImage(w, Math.cos((i / 16) * TAU) * r, Math.sin((i / 16) * TAU) * r);
    c.drawImage(t, 0, 0);
    c.restore();
  }
  const cut = (id, w, h, k, draw, wide = 0.7) => baked(`toon.${id}`, w, h, k, (c) => halo(c, wide, draw));
  // A shape: ink round it, a flat tone, a sprayed shadow underneath and a shine on top.
  function cel(g, d, tone = WHITE, { w = 1.05, shade = 0.3, shine = null, box = null } = {}) {
    const p = typeof d === 'string' ? P(d) : d;
    ink(g, p, w * 2, INK);
    g.fillStyle = tone;
    g.fill(p);
    if (shade && box) inside(g, p, () => {
      const [x, y, bw, bh] = box;
      const s = g.createRadialGradient(x + bw * 0.36, y + bh * 0.2, Math.max(bw, bh) * 0.25, x + bw * 0.42, y + bh * 0.3, Math.max(bw, bh) * 0.85);
      s.addColorStop(0, 'rgba(30, 24, 34, 0)');
      s.addColorStop(1, `rgba(30, 24, 34, ${shade * 1.7})`);
      g.fillStyle = s;
      g.fillRect(x - 2, y - 2, bw + 4, bh + 4);
    });
    if (shine) for (const [x, y, rx, ry, a = 0] of shine) { g.fillStyle = 'rgba(255, 252, 240, 0.85)'; g.fill(oval(x, y, rx, ry, a)); }
  }
  // Eyes with a slice missing.
  function pie(g, x, y, rx, ry, look = 0, mood = 'ok', angle = -0.5) {
    ink(g, oval(x, y, rx, ry), 0.9, INK);
    g.fillStyle = CREAM;
    g.fill(oval(x, y, rx, ry));
    if (mood === 'blink') { g.fillStyle = PALE; g.fill(oval(x, y, rx, ry)); ink(g, P(`M${x - rx} ${y + ry * 0.1}Q${x} ${y + ry * 0.7} ${x + rx} ${y + ry * 0.1}`), 0.6, INK); return; }
    const [px, py, r, q] = [x + look * rx * 0.26, y + ry * 0.24, rx * (mood === 'scared' ? 0.34 : 0.6), ry * (mood === 'scared' ? 0.3 : 0.62)];
    g.fillStyle = INK;
    g.beginPath();
    g.moveTo(px, py);
    g.ellipse(px, py, r, q, 0, angle + 0.32, angle + TAU - 0.32);
    g.closePath();
    g.fill();
  }
  const smile = (g, x, y, w, h, open = 0) => {
    if (open <= 0.05) { ink(g, P(`M${x - w} ${y}Q${x} ${y + h * 1.6} ${x + w} ${y}`), 0.8, INK); }
    else {
      const p = P(`M${x - w} ${y}Q${x} ${y + h * 0.5} ${x + w} ${y}Q${x + w * 0.7} ${y + h * (1 + open)} ${x} ${y + h * (1 + open)}Q${x - w * 0.7} ${y + h * (1 + open)} ${x - w} ${y}Z`);
      g.fillStyle = INK;
      g.fill(p);
      inside(g, p, () => { g.fillStyle = GREY; g.fill(oval(x, y + h * (1.1 + open), w * 0.6, h * 0.55)); });
      ink(g, p, 0.6, INK);
    }
    for (const s of [-1, 1]) ink(g, P(`M${x + s * w - s * 0.2} ${y + 0.6}Q${x + s * (w + 0.5)} ${y - 0.2} ${x + s * (w + 0.4)} ${y - 1}`), 0.6, INK);
  };
  // A rubber limb.
  function hose(g, x0, y0, x1, y1, bend = 0, w = 1.5, tone = INK) {
    const [mx, my] = [(x0 + x1) / 2 - (y1 - y0) * bend, (y0 + y1) / 2 + (x1 - x0) * bend];
    const p = P(`M${x0} ${y0}Q${mx} ${my} ${x1} ${y1}`);
    ink(g, p, w + 1.3, CREAM);
    if (tone !== INK) ink(g, p, w + 0.6, INK);
    ink(g, p, w, tone);
    if (tone === INK) ink(g, P(`M${x0 + (mx - x0) * 0.4} ${y0 + (my - y0) * 0.4 - w * 0.2}Q${mx} ${my - w * 0.2} ${mx + (x1 - mx) * 0.3} ${my + (y1 - my) * 0.3 - w * 0.2}`), w * 0.16, 'rgba(255, 252, 240, 0.7)');
  }
  // White gloves, three fingers and a thumb. The wrist is at 0,0 and the fingers point up.
  const HANDS = {
    wave: ['M-2.4 -3C-4.4 -5 -6 -6 -6.6 -4.8C-7.2 -3.4 -4.6 -1.4 -2.2 0.4H2.4C3.6 -1.6 4.6 -4.6 5 -7C5.2 -8.8 3 -9 2.6 -7.4L2 -5C2.4 -7.4 2.6 -9.2 2.4 -10.4C2 -12 -0.2 -11.8 -0.2 -10.2L-0.2 -5.2C-0.8 -7.4 -1.4 -9 -2 -9.8C-3 -11.2 -4.8 -10.2 -4.2 -8.6Z', 'M-0.2 -4.8V-2.6M2 -4.8L1.6 -2.6'],
    fist: ['M-3 0.4C-4.6 -1.6 -4.8 -4.4 -3.4 -5.8C-2.4 -6.8 -1.2 -6.4 -0.8 -6C0 -7 1.6 -6.8 2 -5.8C3.4 -6.2 4.6 -5 4.4 -3.2C4.2 -1.4 3.4 -0.2 2.6 0.4Z', 'M-0.8 -5.8V-3.4M2 -5.6L1.8 -3.4M-3.4 -2.6Q-1 -1.4 1.4 -2.4'],
    point: ['M-2.8 0.4C-4.4 -1.4 -4.6 -4 -3.2 -5L-2.6 -10C-2.4 -11.8 -0.2 -11.6 -0.2 -9.8L-0.2 -6C0.6 -6.8 2 -6.6 2.2 -5.6C3.6 -5.6 4.4 -4.4 4 -2.8C3.8 -1.2 3.2 -0.2 2.6 0.4Z', 'M-0.2 -5.6V-3.6M2 -5.2L1.8 -3.4'],
  };
  function glove(g, x, y, z, pose = 'wave', turn = 0) {
    const k = Math.max(2, Math.min(10, Math.ceil(g.getTransform().a * z)));
    at(g, x, y, () => {
      g.rotate(turn);
      g.scale(z, z);
      g.translate(-9, -14);
      lay(g, cut(`glove.${pose}`, 18, 18, k, (c) => {
        c.translate(9, 14);
        const [d, lines] = HANDS[pose];
        cel(c, d, CREAM, { w: 0.6, box: [-6, -11, 12, 12], shade: 0.16 });
        ink(c, P(lines), 0.55, INK);
        cel(c, 'M-3 0C-4 0 -4 2.4 -3 2.4H3C4 2.4 4 0 3 0Z', CREAM, { w: 0.6, shade: 0 });
      }, 0.5));
    });
  }
  // A beat: runs from 0 to 1 and back, quicker when the car is.
  const beat = (s, off = 0, rate = 6.4) => Math.abs(Math.sin(Sprites.pace(s, rate, 11) + off));
  const swing = (s, off = 0, rate = 6.4) => Math.sin(Sprites.pace(s, rate, 11) + off);
  const note = (g, x, y, z, kind = 0, turn = 0) => at(g, x, y, () => {
    g.rotate(turn);
    g.scale(z, z);
    const p = new Path2D();
    p.addPath(oval(0, 0, 1.7, 1.25, -0.35));
    if (kind) p.addPath(oval(5, -1, 1.7, 1.25, -0.35));
    const lines = P(kind ? 'M1.5 -0.3V-7L6.5 -8V-1.2M1.5 -6L6.5 -7' : 'M1.5 -0.3V-7Q4.4 -5.4 3.8 -2.8');
    ink(g, lines, 2, CREAM);
    ink(g, p, 1.3, CREAM);
    ink(g, lines, 0.85, INK);
    g.fillStyle = INK;
    g.fill(p);
  });
  Styles.toon = { INK, WHITE, PALE, GREY, DIM, DARK, CREAM, halo, cut, cel, pie, smile, hose, glove, beat, swing, note };

  // ---------- the style ----------
  STYLES.toon = {
    fps: 30, takes: 1,
    // Nothing in a cartoon ever stands still: the whole car squashes and stretches on the beat.
    pose(g, s, { size: [w, h] }) {
      const b = Math.sin(Sprites.pace(s, 6.4, 11));
      const by = 0.022 + s.speed * 0.02;
      g.translate(w / 2, h);
      g.scale(1 - b * by, 1 + b * by);
      g.translate(-w / 2, -h);
    },
    frog(g, x, y, look, mood) {
      cel(g, `M${x - 4.6} ${y + 0.8}Q${x - 4.8} ${y - 2} ${x} ${y - 2}Q${x + 4.8} ${y - 2} ${x + 4.6} ${y + 0.8}Q${x + 4.2} ${y + 4.6} ${x} ${y + 4.6}Q${x - 4.2} ${y + 4.6} ${x - 4.6} ${y + 0.8}Z`, PALE, { w: 0.5, shade: 0 });
      for (const d of [-1, 1]) { cel(g, oval(x + d * 2.2, y - 2.4, 2, 2.4), PALE, { w: 0.5, shade: 0 }); pie(g, x + d * 2.2, y - 2.5, 1.45, 1.9, look, mood, -0.6); }
      g.fillStyle = PALE;
      g.fill(oval(x, y + 1.3, 3.8, 2.4));
      smile(g, x, y + 1.1, 2.3, 1.3, mood === 'scared' ? 0.6 : 0);
    },
    puff(g, n) {
      // It has a face, and a cough.
      const p = P(['M-3 2C-5 2 -5 -1 -3 -1.2C-3 -3.6 0.4 -4 1.2 -2.2C4 -2.6 4.6 1.8 2 2Z', 'M-2.6 2.4C-5 2.4 -4.8 -0.6 -3 -1C-2.6 -3.8 1.6 -4 2 -1.6C4.8 -1.4 4.4 2.4 2 2.4Z', 'M-3.4 1.6C-5 0.8 -4 -2 -2 -1.8C-1.4 -4 2.2 -3.4 2.2 -1.4C4.8 -0.8 4 2.4 1.8 2.2C0 3.6 -2.6 3 -3.4 1.6Z'][n]);
      ink(g, p, 1.7, INK);
      g.fillStyle = [PALE, CREAM, GREY][n];
      g.fill(p);
      for (const d of [-1, 1]) ink(g, P(`M${d * 1.3 - 0.1} -0.9v0.9`), 0.6, INK);
      g.fillStyle = INK;
      g.fill(oval(0, 1, 0.6, 0.5 + n * 0.1));
    },
    // A tyre that bulges as it goes round. The shine stays where the light is.
    turn(g, angle, s, k) {
      const sq = 1 + Math.sin(angle * 2) * (0.03 + s.speed * 0.05);
      g.save();
      g.scale(sq, 2 - sq);
      ink(g, oval(0, 0, 4.7), 1.2, CREAM);
      g.fillStyle = INK;
      g.fill(oval(0, 0, 4.9));
      g.save();
      g.rotate(angle);
      g.translate(-5, -5);
      lay(g, baked('toon.wheel', 10, 10, k, (c) => {
        c.translate(5, 5);
        c.fillStyle = CREAM;
        c.fill(oval(0, 0, 3.35));
        ink(c, oval(0, 0, 3.35), 0.35, INK);
        for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; ink(c, P(`M${Math.cos(a) * 0.8} ${Math.sin(a) * 0.8}L${Math.cos(a) * 3.1} ${Math.sin(a) * 3.1}`), 0.95, INK); ink(c, P(`M${Math.cos(a) * 0.8} ${Math.sin(a) * 0.8}L${Math.cos(a) * 3.1} ${Math.sin(a) * 3.1}`), 0.35, GREY); }
        cel(c, oval(0, 0, 1.25), GREY, { w: 0.35, shade: 0 });
      }));
      g.restore();
      ink(g, P('M-3.4 -2.4A4.2 4.2 0 0 1 -0.8 -4.1'), 0.55, 'rgba(255, 252, 240, 0.85)');
      g.restore();
    },
  };

  // ---------- the jalopy ----------
  add('body.jalopy', {
    style: 'toon', size: [52, 22], axles: [12, 38], rise: 9, seat: [19, 1.8], open: true, top: [19, -2.6], nose: [50, 13], pipe: [0, 17],
    draw(c) {
      halo(c, 0.7, (g) => {
        // Spare wheel, rumble seat, body, then fenders like big shoes.
        cel(g, oval(1.6, 10.6, 3, 5), DARK, { shade: 0 });
        g.fillStyle = PALE; g.fill(oval(1.2, 10.6, 1.2, 2.4));
        cel(g, 'M3 8C6 6 9 6.4 11.4 7.6L12.6 5C13 4.2 14 4.2 14.4 5L15 8H26L25 3.6H27L28.6 8H40C46 8 49 10.6 49 15V19.6H3C1.6 15 1.6 11 3 8Z', GREY, { box: [2, 4, 47, 16], shine: [[33, 9.8, 5, 0.7, -0.03], [7, 9, 2.6, 0.6, -0.2]] });
        ink(g, P('M28.6 8.4V19M15.4 8.6V18.6H25V8.6'), 0.6, INK);
        for (const x of [31.4, 33.6, 35.8]) ink(g, P(`M${x} 11.6V16`), 0.8, INK);
        cel(g, 'M24.4 3.8L27.4 -1.4L28.6 -1L27.4 4.4Z', CREAM, { w: 0.6, shade: 0 }); // windscreen
        cel(g, 'M3.6 20.4C3.6 11.4 20 11 20.8 20H29.4C30 11 46 10.6 46.6 20.4L49.8 20.4V22H29L20.6 22H1.6V20.4Z', INK, { w: 0.5, shade: 0 });
        ink(g, P('M6 17C7.4 13.6 12 12.6 15 13.6M32.4 17C33.8 13.4 38.4 12.4 41.6 13.4'), 0.7, 'rgba(255, 252, 240, 0.8)');
        // The radiator is mostly smile.
        cel(g, 'M44.6 7.4C48 6.8 51.4 8 51.6 12C51.8 16.6 50 19 46.6 19C43.8 19 42.6 16.6 42.6 13C42.6 9.8 43 7.8 44.6 7.4Z', CREAM, { box: [42, 7, 10, 12], shade: 0.2 });
      });
    },
    live(g, s) {
      const [b, open] = [swing(s), beat(s, 0.6) * (0.25 + s.speed)];
      smile(g, 47.2, 13, 3.1, 2, open);
      for (const x of [44.6, 49.4]) pie(g, x, 5 - Math.abs(b) * 0.5, 2.3, 3.2 + b * 0.25, s.look, s.mood === 'scared' ? 'scared' : s.time % 3.7 < 0.14 ? 'blink' : 'ok', -0.7);
      for (const [x, d] of [[44.2, -1], [49.8, 1]]) ink(g, P(`M${x - 1.6} ${0.6 - b * 0.7 + (d < 0 ? 0 : 0.4)}Q${x} ${-0.6 - b * 0.7} ${x + 1.6} ${0.6 - b * 0.7 + (d < 0 ? 0.4 : 0)}`), 0.85, INK);
      // The lid on the radiator can't take much more.
      const q = (s.time * (1 + s.speed * 2)) % 1;
      at(g, 46.9, 0.4 - q * 6, () => { g.globalAlpha *= 1 - q; g.scale(0.5 + q * 0.7, 0.5 + q * 0.7); g.translate(-4, -4); lay(g, Styles.puff('toon', 4, 1)); });
    },
  });

  // ---------- the gramophone ----------
  add('body.gramophone', {
    style: 'toon', size: [50, 24], axles: [13, 37], rise: 20, seat: [14.4, -0.8], open: true, top: [14.4, -5], nose: [48, 14], pipe: [1, 18],
    draw(c) {
      halo(c, 0.7, (g) => {
        cel(g, 'M2 9.4H46V21.4H2Z', GREY, { box: [2, 9, 44, 13] });
        for (const y of [12.4, 15.4, 18.4]) ink(g, P(`M4 ${y}C12 ${y - 1} 18 ${y + 1.2} 26 ${y}S40 ${y + 0.8} 44 ${y - 0.4}`), 0.35, 'rgba(23, 20, 26, 0.55)');
        cel(g, 'M0.6 7H47.4V10H0.6Z', DARK, { w: 0.7, shade: 0 });
        cel(g, 'M0 20.6H48V24H0Z', DARK, { w: 0.7, shade: 0 });
        cel(g, oval(24, 15.4, 5.2, 4.4), CREAM, { w: 0.7, shade: 0 });
        g.font = 'bold 2.7px Georgia, serif'; g.textAlign = 'center'; g.fillStyle = INK; g.fillText('EXTRA', 24, 15); g.fillText('LOUD', 24, 17.8);
      });
    },
    live(g, s, k) {
      const [b, up] = [swing(s), beat(s)];
      // The record goes round under the driver.
      ink(g, oval(14.4, 6, 11.6, 2.2), 1.4, CREAM);
      g.fillStyle = INK; g.fill(oval(14.4, 6, 11.8, 2.3));
      for (const r of [0.86, 0.72, 0.58]) ink(g, oval(14.4, 6, 11.8 * r, 2.3 * r), 0.2, 'rgba(255, 252, 240, 0.4)');
      const a = s.time * (3 + s.speed * 8);
      for (const o of [0, Math.PI]) { g.fillStyle = 'rgba(255, 252, 240, 0.5)'; g.beginPath(); g.moveTo(14.4, 6); g.ellipse(14.4, 6, 11, 2.1, 0, a + o, a + o + 0.35); g.fill(); }
      // Crank.
      const c = s.time * (4 + s.speed * 10);
      hose(g, 46, 15.4, 49.4 + Math.cos(c) * 1, 15.4 + Math.sin(c) * 2.4, 0, 0.9);
      cel(g, oval(50.4 + Math.cos(c) * 1, 15.4 + Math.sin(c) * 2.4, 1.3), CREAM, { w: 0.4, shade: 0 });
      // The horn does the singing. It leans into it.
      at(g, 33, 7, () => {
        g.rotate(b * 0.07);
        g.scale(1 + up * 0.03, 1 + up * 0.08);
        g.translate(-22, -28);
        lay(g, cut('gramophone.horn', 40, 30, k, (q) => {
          cel(q, 'M19.6 28.6C18 22 10 23 9.4 15C9.2 11.6 11 9.6 13 8.6L17.6 11.6C16 14 17 17 19.6 18.4C24 21 24.6 25 24.4 28.6Z', DARK, { box: [9, 8, 16, 21], shine: [[12.4, 14.6, 0.7, 3.4, 0.2]] });
          cel(q, 'M10.4 13.4C11 5 18 0.6 26 -2C34 -4.4 38.4 0 39 6C39.6 13 36 19.4 30 20C22 20.6 14 16.4 10.4 13.4Z', GREY, { box: [10, -3, 29, 24], shine: [[18.6, 5.4, 4.4, 0.9, -0.62]] });
          for (const d of ['M14 10C20 6 27 2 34 -1.6', 'M13 13.6C20 11.6 29 9 38 7', 'M16 15.6C22 16.6 29 17 35 16.4']) ink(q, P(d), 0.5, INK);
        }));
      });
      at(g, 33, 7, () => {
        g.rotate(b * 0.07);
        g.scale(1 + up * 0.03, 1 + up * 0.08);
        const gape = 0.72 + up * 0.28;
        cel(g, oval(12.6, -20.6, 5.6 * gape + 1.4, 11.4, 0.22), DARK, { w: 0.8, shade: 0 });
        ink(g, oval(12.6, -20.6, 5.6 * gape + 0.2, 10, 0.22), 0.4, 'rgba(255, 252, 240, 0.6)');
        g.fillStyle = GREY; inside(g, oval(12.6, -20.6, 5.6 * gape, 10, 0.22), () => g.fill(oval(12, -11.6 + up * 0.6, 4.6, 4)));
        for (const [x, y] of [[3, -24], [6.4, -27.4]]) pie(g, x, y - up * 0.5, 1.7, 2.4, s.look, s.time % 3.1 < 0.14 ? 'blink' : 'ok', -0.6);
      });
      for (let i = 0; i < 3; i++) { const q = (s.time * (0.6 + s.speed) + i / 3) % 1; g.save(); g.globalAlpha *= Math.min(1, (1 - q) * 3) * Math.min(1, q * 6); note(g, 49 + q * 13, -13 - q * 8 + Math.sin(q * 9 + i) * 2, 0.75 + q * 0.3, i % 2, Math.sin(s.time * 5 + i) * 0.25); g.restore(); }
    },
  });

  // ---------- the steam shovel ----------
  add('body.steamshovel', {
    style: 'toon', size: [56, 26], axles: [11, 33], rise: 14, seat: [14.4, 9], top: [14, 0.6], nose: [54, 10], pipe: [0, 20],
    window: P('M8.4 5.4H20.6V14.4H8.4Z'),
    behind(g, s, size, k) {
      // Smokestack, tooting on the beat.
      const b = beat(s);
      at(g, 4.6, 2, () => { g.scale(1 - b * 0.12, 1 + b * 0.16); g.translate(-4, -10); lay(g, cut('shovel.stack', 8, 11, k, (c) => { cel(c, 'M1.4 11L2 3H6L6.6 11Z', DARK, { shade: 0 }); cel(c, 'M0.6 0.6H7.4V3.4H0.6Z', GREY, { w: 0.7, shade: 0 }); })); });
      const q = (s.time * (1.1 + s.speed * 2)) % 1;
      at(g, 4.6 - q * 3, -10 - q * 7, () => { g.globalAlpha *= 1 - q * q; g.scale(0.7 + q, 0.7 + q); g.translate(-4, -4); lay(g, Styles.puff('toon', 5, Math.floor(s.time * 1.1) % 3)); });
    },
    draw(c) {
      halo(c, 0.7, (g) => {
        cel(g, 'M2 3.4H27C28 9 28 16 27.4 22H1C0.4 15 0.8 9 2 3.4Z', GREY, { box: [1, 3, 27, 19] });
        g.fillStyle = CREAM; g.fill(P('M8.4 5.4H20.6V14.4H8.4Z')); ink(g, P('M8.4 5.4H20.6V14.4H8.4Z'), 1, INK);
        cel(g, 'M0 0.6Q14 -2.6 29 0.6L28 4H1Z', DARK, { w: 0.8, shade: 0 });
        for (let i = 0; i < 6; i++) { g.fillStyle = INK; g.fill(oval(3.4 + i * 4.5, 19.6, 0.55)); }
        cel(g, 'M-1 21H42L40 26H1Z', DARK, { w: 0.8, shade: 0, shine: [[14, 22.6, 11, 0.45]] });
        cel(g, oval(27, 18, 3.6), CREAM, { w: 0.8, shade: 0 }); // the hinge
        g.fillStyle = INK; g.fill(oval(27, 18, 1.1));
      });
    },
    live(g, s, k) {
      const [lift, gape] = [swing(s, 0, 3.2) * (0.05 + s.speed * 0.05), 0.12 + beat(s, 0.8, 3.2) * (0.3 + s.speed * 0.35)];
      at(g, 27, 18, () => {
        g.rotate(lift);
        g.translate(0, -23);
        lay(g, cut('shovel.boom', 24, 26, k, (c) => { c.translate(0, 23); cel(c, 'M-1.6 -1L13 -21.6L17.4 -22L20.4 -16.6L17 -15.6L15 -18L1.8 1Z', GREY, { box: [-2, -22, 22, 23] }); ink(c, P('M2 -4L6 -5M5.4 -9L9.6 -10M9 -14.4L13 -15'), 0.7, INK); cel(c, oval(16.4, -19.6, 2.1), CREAM, { w: 0.6, shade: 0 }); }));
      });
      const [tx, ty] = [27 + Math.cos(lift) * 18.6 + Math.sin(lift) * 17, 18 + Math.sin(lift) * 18.6 - Math.cos(lift) * 17];
      hose(g, 24, 2.4, tx - 2, ty - 3.4, -0.06, 0.5);
      at(g, tx, ty, () => {
        g.rotate(lift * 2);
        // Lower jaw hangs off the back of the bucket.
        at(g, -1, 10, () => { g.rotate(gape); g.translate(-2, -3); lay(g, cut('shovel.jaw', 20, 12, k, (c) => { cel(c, 'M1 2H18C18.6 7 14 10.4 8 10.4C3 10.4 0.6 6 1 2Z', GREY, { box: [0, 1, 19, 10] }); for (let i = 0; i < 4; i++) cel(c, `M${4 + i * 3.6} 2.6L${5.8 + i * 3.6} -1.4L${7.4 + i * 3.6} 2.6Z`, CREAM, { w: 0.5, shade: 0 }); })); });
        g.translate(-7, -3);
        lay(g, cut('shovel.bucket', 26, 18, k, (c) => { cel(c, 'M3 2C8 -1 18 -1 22 3C24.6 6 25 10 24.4 13H4C1 10 0.6 5 3 2Z', PALE, { box: [2, -1, 23, 14], shine: [[8, 3, 2.6, 0.8, -0.3]] }); for (let i = 0; i < 5; i++) cel(c, `M${6 + i * 3.7} 12.4L${7.8 + i * 3.7} 16.6L${9.6 + i * 3.7} 12.4Z`, CREAM, { w: 0.5, shade: 0 }); for (const [x, y] of [[4.4, 11], [22.6, 5]]) { c.fillStyle = INK; c.fill(oval(x, y, 0.6)); } }));
        for (const x of [11.6, 17.6]) pie(g, x, 5.4, 2.4, 3.1, s.look, s.time % 4.1 < 0.14 ? 'blink' : s.mood === 'scared' ? 'scared' : 'ok', -0.6);
        ink(g, P('M9.4 1.6Q11.4 0.2 13.6 1.4M15.8 1.2Q17.8 0 19.8 1.6'), 0.9, INK);
      });
    },
  });

  // ---------- the cuckoo clock ----------
  add('body.cuckooclock', {
    style: 'toon', size: [46, 28], axles: [11, 35], rise: 14, seat: [10.4, 16], top: [22, -6.4], nose: [44, 18], pipe: [1, 22],
    window: P('M4.6 21.6V13.6Q4.8 9.6 10.4 9.4Q16 9.6 16.2 13.6V21.6Z'),
    behind(g, s, size, k) {
      // Weights on chains, swinging behind.
      for (const [x, o] of [[1, 0], [-3.4, 1.4]]) {
        const a = 0.35 + swing(s, o, 3.2) * 0.16 + s.speed * 0.6;
        const [ex, ey] = [x + 4 - Math.sin(a) * 15, 6 + Math.cos(a) * 15];
        ink(g, P(`M${x + 4} 6L${ex} ${ey}`), 1.5, CREAM);
        g.setLineDash([0.7, 0.9]); ink(g, P(`M${x + 4} 6L${ex} ${ey}`), 0.9, INK); g.setLineDash([]);
        at(g, ex, ey, () => { g.rotate(a); g.translate(-3, 0); lay(g, cut('cuckoo.cone', 6, 9, k, (c) => { cel(c, 'M3 0C6 1 6 6 3 8.6C0 6 0 1 3 0Z', DIM, { w: 0.6, shade: 0 }); ink(c, P('M1 2.4L5 4.4M0.8 4.6L4.6 6.4M5 2.4L1 4.4M5.2 4.6L1.4 6.4'), 0.35, INK); })); });
      }
    },
    draw(c) {
      halo(c, 0.7, (g) => {
        cel(g, 'M2.4 9L22 -3L41.6 9V26H2.4Z', GREY, { box: [2, -3, 40, 29] });
        for (let i = 0; i < 8; i++) ink(g, P(`M${5 + i * 5} ${9 + Math.abs(i - 3.5) * 0.4}V25`), 0.25, 'rgba(23, 20, 26, 0.3)');
        // Roof boards, with leaves.
        cel(g, 'M22 -7.2L45.6 6.4L43 10.4L22 -1.6L1 10.4L-1.6 6.4Z', DARK, { shade: 0, shine: [[10, -0.2, 6, 0.6, -0.53]] });
        for (const [x, y, a] of [[5, 5, -0.5], [13, 0.4, -0.55], [31, 0.4, 0.55], [39, 5, 0.5]]) at(g, x, y, () => { g.rotate(a); cel(g, 'M-4 0C-3 -3.4 -1 -2.4 0 -4C1 -2.4 3 -3.4 4 0C2 1.6 -2 1.6 -4 0Z', PALE, { w: 0.6, shade: 0 }); ink(g, P('M-3 0H3'), 0.3, INK); });
        // The driver's window, and the clock.
        g.fillStyle = CREAM; g.fill(P('M4.6 21.6V13.6Q4.8 9.6 10.4 9.4Q16 9.6 16.2 13.6V21.6Z'));
        ink(g, P('M4.6 21.6V13.6Q4.8 9.6 10.4 9.4Q16 9.6 16.2 13.6V21.6Z'), 1, INK);
        cel(g, 'M3 21.4H17.8V23.6H3Z', DARK, { w: 0.5, shade: 0 });
        cel(g, oval(29.6, 15.2, 9.4), DARK, { w: 0.8, shade: 0 });
        cel(g, oval(29.6, 15.2, 7.8), CREAM, { w: 0.5, box: [21.8, 7.4, 15.6, 15.6], shade: 0.12 });
        g.fillStyle = INK; g.font = 'bold 2.6px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        [['XII', 0, -6.2], ['III', 6, 0], ['VI', 0, 6.2], ['IX', -6, 0]].forEach(([t, x, y]) => g.fillText(t, 29.6 + x, 15.4 + y));
        cel(g, 'M17.6 6.6V2Q17.8 -1.2 22 -1.2Q26.2 -1.2 26.4 2V6.6Z', INK, { w: 0.6, shade: 0 });
        cel(g, 'M0 25H44V28H0Z', DARK, { w: 0.7, shade: 0 });
      });
    },
    live(g, s, k) {
      for (const x of [26.8, 32.4]) pie(g, x, 13.2, 1.6, 2.1, s.look, s.time % 3.9 < 0.14 ? 'blink' : 'ok', -0.6);
      smile(g, 29.6, 17.8, 2.6, 1.4, beat(s, 0.4) * 0.4);
      const m = s.time * (1.4 + s.speed * 9);
      for (const [a, l, w] of [[m, 6.4, 0.6], [m / 12, 4.4, 0.85]]) { ink(g, P(`M29.6 15.2L${29.6 + Math.sin(a) * l} ${15.2 - Math.cos(a) * l}`), w, INK); }
      cel(g, oval(29.6, 15.2, 0.9), GREY, { w: 0.3, shade: 0 });
      // Every so often, and whenever it's in a hurry.
      const q = (s.time * (0.42 + s.speed * 0.6)) % 1;
      const out = q > 0.55 ? Math.sin(((q - 0.55) / 0.45) * Math.PI) ** 0.5 : 0;
      for (const d of [-1, 1]) at(g, 22 + d * 4.4, 2.6, () => { g.scale(1 - out * 1.7, 1); cel(g, `M0 4V-2.6Q${-d * 2} -3.8 ${-d * 4.2} -3.6V4Z`, PALE, { w: 0.5, shade: 0 }); });
      if (out > 0.04) {
        const x = 22 + out * 13;
        const y = 2.4 - out * 7 + Math.sin(s.time * 22) * out * 0.6;
        const p = new Path2D();
        for (let i = 0; i <= 28; i++) { const f = i / 28; p.lineTo(22 + (x - 22) * f, 3 + (y - 3) * f + Math.sin(f * 22) * 1.2 * out); }
        ink(g, p, 1.5, CREAM); ink(g, p, 0.7, INK);
        at(g, x, y, () => { g.translate(-7, -7); lay(g, cut('cuckoo.bird', 16, 14, k, (c) => { cel(c, 'M2 9L-1 6.4L1.6 6.4C2 2.6 6 1 9 2.4C12 3.6 12.4 8 10 10.4C7.4 12.6 3 12 2 9Z', PALE, { w: 0.7, shade: 0 }); cel(c, 'M3 8C5 6.4 8 7 8.4 9C7 11 4 11 3 8Z', GREY, { w: 0.5, shade: 0 }); cel(c, 'M11 4.6L16.4 3.6L11.8 6.4Z', CREAM, { w: 0.5, shade: 0 }); cel(c, 'M11.4 6.6L15.6 8.4L10.8 8Z', CREAM, { w: 0.5, shade: 0 }); ink(c, P('M7 1.6Q6 -1 7.6 -1.6M8.4 1.6Q8.6 -0.8 10 -0.8'), 0.7, INK); pie(c, 9, 4.8, 1.3, 1.7, 1, 'ok', -0.6); })); });
      }
    },
  });

  // ---------- the bone rattler ----------
  const bone = (g, x0, y0, x1, y1, w = 1.5, tone = CREAM) => {
    const a = Math.atan2(y1 - y0, x1 - x0);
    const p = new Path2D();
    for (const [x, y, d] of [[x0, y0, 1], [x1, y1, -1]]) for (const s of [-1, 1]) p.addPath(oval(x - Math.cos(a) * d * 0.2 - Math.sin(a) * s * w * 0.52, y - Math.sin(a) * d * 0.2 + Math.cos(a) * s * w * 0.52, w * 0.66));
    const shaft = P(`M${x0} ${y0}L${x1} ${y1}`);
    ink(g, p, 1.2, INK);
    ink(g, shaft, w + 1.2, INK);
    ink(g, shaft, w, tone);
    g.fillStyle = tone;
    g.fill(p);
  };
  const skull = (k) => cut('bones.skull', 26, 22, k, (c) => {
    cel(c, 'M2 9C1.6 2.6 7 -1 13 -1C20 -1 24.6 3.4 24.4 9.4C24.2 13 22.6 14.6 22 17.4H8.4C7.6 15 2.4 13.6 2 9Z', CREAM, { box: [2, -1, 23, 19], shade: 0.18 });
    c.fillStyle = INK;
    for (const [x, rx] of [[12, 3.2], [19.8, 2.7]]) c.fill(oval(x, 8, rx, 3.9));
    c.fill(P('M16 12L17.4 9.8L18.4 12Z'));
    ink(c, P('M9 17.4V15.4M11.8 17.4V15M14.6 17.4V15M17.4 17.4V15M20 17.4V15.2'), 0.5, INK);
    ink(c, P('M5 5.4L7 4L6.4 2.4'), 0.4, INK);
  });
  add('body.bonerattler', {
    style: 'toon', size: [58, 24], axles: [13, 36], rise: 9, seat: [22, -5], open: true, top: [22, -9.2], nose: [57, 10], pipe: [0, 18],
    behind(g, s) {
      // The ribs on the far side, and a tail that never got the news.
      for (let i = 0; i < 5; i++) { const x = 15 + i * 5; ink(g, P(`M${x} 1Q${x + 7} 9 ${x + 2} 18`), 2.2, INK); ink(g, P(`M${x} 1Q${x + 7} 9 ${x + 2} 18`), 1.1, DIM); }
      let [x, y, a] = [6, 6, Math.PI + 0.3];
      for (let i = 0; i < 5; i++) { a += 0.16 + swing(s, -i * 0.8) * 0.2; const [nx, ny] = [x + Math.cos(a) * 3.4, y + Math.sin(a) * 3.4]; ink(g, P(`M${x} ${y}L${nx} ${ny}`), 2.8, CREAM); bone(g, x, y, nx, ny, 1.2 - i * 0.12); [x, y] = [nx, ny]; }
    },
    draw(c) {
      halo(c, 0.7, (g) => {
        cel(g, 'M1 19H45L43 23.6H3Z', DARK, { w: 0.8, shade: 0, shine: [[16, 20.4, 11, 0.45]] });
        cel(g, 'M3 8C6 4 12 5 13.4 9C14.4 13 13 18 9 19.4H2C-0.6 16 0.6 11 3 8Z', PALE, { box: [0, 4, 14, 16], shade: 0.22 }); // hips
        g.fillStyle = INK; g.fill(oval(6.4, 13, 2.6, 3.2, 0.2));
      });
    },
    live(g, s, k) {
      // Every rib has its own idea of the beat.
      for (let i = 0; i < 5; i++) {
        const x = 13.4 + i * 5.2;
        const j = swing(s, i * 0.9) * (0.4 + s.speed * 1.2);
        const d = P(`M${x} ${0.6 - j}Q${x - 6.6} ${10 - j} ${x + 1.4} 19`);
        ink(g, d, 3.6, CREAM); ink(g, d, 2.7, INK); ink(g, d, 1.6, CREAM);
      }
      for (let i = 0; i < 8; i++) { const x = 9 + i * 4.2; const y = 1 - Math.sin((i / 7) * Math.PI) * 2.4 - swing(s, i * 0.7) * (0.3 + s.speed * 0.8); cel(g, `M${x - 2} ${y - 1}Q${x} ${y - 3} ${x + 2} ${y - 1}V${y + 1.4}Q${x} ${y + 2.4} ${x - 2} ${y + 1.4}Z`, CREAM, { w: 0.5, shade: 0 }); }
      const [nod, clack] = [swing(s, 0.5) * 0.06, beat(s) * (0.22 + s.speed * 0.4)];
      at(g, 41, 8, () => {
        g.rotate(nod);
        at(g, 1.6, 9, () => { g.rotate(clack); g.translate(-1, -2); lay(g, cut('bones.jaw', 18, 9, k, (c) => { cel(c, 'M1.4 1C2.4 4 3 5 5 5H15.6L16.6 1.4C18 5 16.6 7.8 14 8H5C1.8 8 -0.4 4.6 1.4 1Z', CREAM, { shade: 0, w: 0.8 }); for (let i = 0; i < 4; i++) cel(c, `M${5.6 + i * 2.5} 5.4V3.2H${7.4 + i * 2.5}V5.4Z`, CREAM, { w: 0.35, shade: 0 }); })); });
        g.translate(-8, -9.4);
        lay(g, skull(k));
        for (const [x, r] of [[12.6, 1.1], [20.2, 1]]) { g.fillStyle = CREAM; g.fill(oval(x + s.look * 0.9, 8.4, r, s.time % 3.3 < 0.13 ? 0.2 : r * 1.2)); }
      });
      // Dressed for dinner.
      at(g, 40, 20, () => { g.rotate(swing(s, 1) * 0.1); cel(g, 'M0 0L-5 -3V3Z', INK, { w: 0.4, shade: 0 }); cel(g, 'M0 0L5 -3V3Z', INK, { w: 0.4, shade: 0 }); cel(g, oval(0, 0, 1.2), CREAM, { w: 0.4, shade: 0 }); });
    },
  });

  // ---------- the paper moon ----------
  const starry = (r, inner = 0.45) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i / 10) * TAU; const q = i % 2 ? r * inner : r; return `${i ? 'L' : 'M'}${(Math.cos(a) * q).toFixed(2)} ${(Math.sin(a) * q).toFixed(2)}`; }).join('') + 'Z';
  const MOON = 'M27 -16C12 -16.6 0 -6 0.4 8C0.8 21 12 28.6 25 27C35 25.8 41.6 20 43.6 13C38 17 31 17.6 26.4 14.4C25 13.4 24.2 11.8 24.6 10.4L20.8 9.6C22.4 7 24.6 5.6 24.2 3.4C23.8 0.6 20.6 -0.6 20.6 -5C20.6 -9.4 23 -13.4 27 -16Z';
  add('body.papermoon', {
    style: 'toon', size: [50, 30], axles: [13, 37], rise: 24, seat: [36, 9.6], open: true, top: [36, 5.4], nose: [47, 22], pipe: [1, 24],
    behind(g, s, size, k) {
      // Strings, going up to somebody on a ladder.
      for (const [x, y] of [[27, -16], [41, 14]]) { const d = P(`M${x} ${y}L${x + swing(s, 0, 2) * 1.4} -30`); const f = g.createLinearGradient(0, -30, 0, y); f.addColorStop(0, 'rgba(23, 20, 26, 0)'); f.addColorStop(0.5, INK); const f2 = g.createLinearGradient(0, -30, 0, y); f2.addColorStop(0, 'rgba(255, 250, 240, 0)'); f2.addColorStop(0.5, CREAM); ink(g, d, 1.1, f2); ink(g, d, 0.45, f); }
      for (const [i, x, y, r] of [[0, 46, -9, 3.4], [1, 34, -15, 2.4], [2, 50, 2, 2.6]]) {
        const w = swing(s, i * 2, 2.4) * (0.8 + s.speed * 3);
        ink(g, P(`M${x} -28L${x + w} ${y}`), 0.8, 'rgba(255, 250, 240, 0.8)'); ink(g, P(`M${x} -28L${x + w} ${y}`), 0.3, INK);
        at(g, x + w, y, () => { g.rotate(w * 0.12); g.translate(-r - 1, -r - 1); lay(g, cut(`moon.star.${i}`, r * 2 + 2, r * 2 + 2, k, (c) => { c.translate(r + 1, r + 1); cel(c, starry(r, 0.5), [CREAM, PALE, CREAM][i], { w: 0.6, shade: 0 }); })); });
      }
    },
    draw(c) {
      halo(c, 0.7, (g) => {
        // It stands on a cloud, the cloud stands on wheels.
        cel(g, 'M4 29.6C-1 29.6 -1 23.4 4 23.4C5 19 12 19 14 22C17 18 25 18.6 27 22C31 19 37 20 38 23C43 20.6 48.6 23 47.6 26.6C49 29 47 30 45 29.8Z', PALE, { box: [0, 18, 49, 12], shade: 0.24 });
        ink(g, P('M8 25.6Q10 23.4 12.6 24.6M22 24.4Q25 22.6 27.6 24.6M36 26Q38.6 24.2 41 25.6'), 0.6, INK);
      });
    },
    live(g, s, k) {
      at(g, 0, -20, () => lay(g, cut('moon.face', 46, 50, k, (c) => {
        c.translate(0, 20);
        cel(c, MOON, CREAM, { box: [-4, -20, 48, 48], shade: 0.3 });
        // Craters, a cheek, and a nightcap it won't discuss.
        for (const [x, y, r] of [[7, 2, 2], [13.6, 20, 2.6], [5.6, 13, 1.3], [25, 22.6, 1.8], [13, -9.6, 1.6]]) { c.fillStyle = 'rgba(120, 112, 104, 0.45)'; c.fill(oval(x, y, r, r * 0.8)); ink(c, P(`M${x - r} ${y}A${r} ${r * 0.8} 0 0 1 ${x + r * 0.6} ${y - r * 0.6}`), 0.35, DIM); }
        c.fillStyle = 'rgba(106, 101, 95, 0.4)'; c.fill(oval(17, 10.6, 3, 2.2));
        ink(c, P('M25.4 13.4C23 14.6 20.6 14.4 18.6 13'), 0.8, INK);
      })));
      const wink = s.time % 5 < 0.5;
      if (wink) ink(g, P('M13.4 2.6Q16.6 5 19.6 2'), 0.95, INK); else pie(g, 16.4, 1.6, 2.7, 3.7, s.look, s.mood === 'scared' ? 'scared' : 'ok', -0.5);
      ink(g, P(`M12.6 ${-3.6 - beat(s) * 0.6}Q16.6 ${-6 - beat(s) * 0.6} 20 -3.4`), 1, INK);
    },
  });

  // ---------- the big band ----------
  // One place each on the stand, all of them with a beat to keep.
  const PLAYERS = {
    drum: (k) => cut('band.drum', 24, 24, k, (c) => { cel(c, oval(12, 12, 10.4), DARK, { shade: 0 }); cel(c, oval(12, 12, 8.4), CREAM, { w: 0.5, box: [3, 3, 17, 17], shade: 0.14 }); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; ink(c, P(`M${12 + Math.cos(a) * 8.6} ${12 + Math.sin(a) * 8.6}L${12 + Math.cos(a) * 10.2} ${12 + Math.sin(a) * 10.2}`), 0.8, CREAM); } }),
    bass: (k) => cut('band.bass', 18, 40, k, (c) => { cel(c, 'M7.6 16V3H10.4V16Z', INK, { w: 0.4, shade: 0 }); cel(c, 'M6.6 -1H11.4V3.6H6.6Z', DARK, { w: 0.6, shade: 0 }); cel(c, 'M9 14C13.6 14 15 18 13.4 21.6C12.4 24 16.6 25.6 16.6 31C16.6 36.4 13 38.4 9 38.4C5 38.4 1.4 36.4 1.4 31C1.4 25.6 5.6 24 4.6 21.6C3 18 4.4 14 9 14Z', GREY, { box: [1, 14, 16, 25], shine: [[4.6, 29, 0.8, 3.2, 0.2]] }); for (const x of [8.2, 9.8]) ink(c, P(`M${x} 1V35`), 0.25, CREAM); ink(c, P('M4.4 27Q3.6 29.4 5 31.4M13.6 27Q14.4 29.4 13 31.4'), 0.6, INK); }),
    trumpet: (k) => cut('band.trumpet', 28, 16, k, (c) => { cel(c, 'M1 7.4H17C21 7.4 23.6 5 25.4 1.6C27.4 5 27.4 11 25.4 14.6C23.6 11.4 21 9.4 17 9.4H1Z', PALE, { box: [0, 1, 28, 14], shade: 0.2 }); cel(c, 'M6 9.6H15C17 9.6 17 13.4 15 13.4H6C4 13.4 4 9.6 6 9.6Z', PALE, { w: 0.6, shade: 0 }); for (const x of [7, 10, 13]) cel(c, `M${x - 0.9} 7.4V3H${x + 0.9}V7.4Z`, DARK, { w: 0.4, shade: 0 }); }),
    piano: (k) => cut('band.piano', 24, 26, k, (c) => { cel(c, 'M2 1.6H20.6L22 12H24V16H22V25H2Z', DARK, { box: [2, 1, 22, 24], shade: 0, shine: [[6, 4, 0.7, 2.2, 0.1]] }); }),
  };
  add('body.bigband', {
    style: 'toon', size: [68, 30], axles: [15, 53], rise: 22, seat: [34, 6.6], open: true, foremost: false, top: [34, 2.4], nose: [66, 22], pipe: [1, 25],
    behind(g, s, size, k) {
      const b = (o) => beat(s, o);
      // Trumpets up the back, taking turns.
      for (let i = 0; i < 3; i++) {
        const up = b(i * 1.05);
        at(g, 40 + i * 5, 6 - i * 3.6 - up * 2.4, () => { g.rotate(-0.42 - up * 0.2); g.scale(0.86, 0.86 + up * 0.08); g.translate(-4, -8); lay(g, PLAYERS.trumpet(k)); });
      }
      at(g, 23, 22, () => { g.rotate(-0.12 + swing(s) * 0.09); g.translate(-9, -38.6); lay(g, PLAYERS.bass(k)); });
      at(g, 23, 22, () => { g.rotate(-0.12 + swing(s) * 0.09); for (const x of [-2.4, 2.4]) pie(g, x, -18, 1.5, 2, s.look, s.time % 3.4 < 0.13 ? 'blink' : 'ok'); smile(g, 0, -13.4, 2, 1, 0.1); });
    },
    draw(c) {
      halo(c, 0.7, (g) => {
        // The stand: three steps of it, all very modern.
        cel(g, 'M6 15H62V20H6Z', GREY, { w: 0.8, shade: 0 });
        cel(g, 'M1 19.4H67V26.6H1Z', DARK, { w: 0.8, shade: 0 });
        cel(g, 'M-0.6 26H68.6V30H-0.6Z', GREY, { w: 0.8, shade: 0 });
        for (let i = 0; i < 9; i++) { const x = 5.6 + i * 7.1; cel(g, `M${x} 25.8V22Q${x + 1.8} 19.8 ${x + 3.6} 22V25.8Z`, CREAM, { w: 0.4, shade: 0 }); }
        cel(g, 'M22 17.4L27 13.4H41L46 17.4V25.6H22Z', CREAM, { w: 0.9, box: [22, 13, 24, 13], shade: 0.14 });
        g.fillStyle = INK; g.textAlign = 'center'; g.font = 'bold italic 5.6px Georgia, serif'; g.fillText('Hopper', 34, 20.4); g.font = 'bold 2.9px Georgia, serif'; g.fillText('& HIS ELEVEN', 34, 24);
      });
    },
    live(g, s, k) {
      const b = (o) => beat(s, o);
      // Bass drum with a face and its own sticks.
      at(g, 10.4, 12, () => {
        const z = 1 + b(0) * 0.05;
        g.scale(z, 2 - z);
        g.translate(-12, -12);
        lay(g, PLAYERS.drum(k));
        for (const x of [9, 15]) pie(g, x, 9.6, 1.9, 2.6, s.look, s.time % 4.3 < 0.13 ? 'blink' : 'ok');
        smile(g, 12, 14.4, 3.4, 1.8, 0.2 + b(0) * 0.6);
      });
      for (const [d, o] of [[-1, 0], [1, 1.57]]) { const h = b(o); const [hx, hy] = [10.4 + d * 7.4, -2.6 - h * 6]; hose(g, 10.4 + d * 8.6, 8, hx, hy + 2, -d * 0.35, 1.1); ink(g, P(`M${hx} ${hy}L${hx - d * 5} ${hy + 3 - h * 4}`), 1.5, CREAM); ink(g, P(`M${hx} ${hy}L${hx - d * 5} ${hy + 3 - h * 4}`), 0.8, INK); glove(g, hx, hy + 1.6, 0.42, 'fist', d * 0.3); }
      // The piano, all teeth.
      at(g, 57, 20, () => {
        g.rotate(swing(s, 0.8) * 0.05);
        g.translate(-12, -25);
        lay(g, PLAYERS.piano(k));
        for (const x of [8.6, 14.6]) pie(g, x, 6.6, 2.1, 2.9, s.look, s.time % 3.8 < 0.13 ? 'blink' : 'ok');
        cel(g, 'M3.6 12H22V16.4H3.6Z', CREAM, { w: 0.5, shade: 0 });
        for (let i = 0; i < 9; i++) { const down = Math.sin(s.time * 9 + i * 2.3) > 0.5; g.fillStyle = down ? GREY : CREAM; g.fillRect(3.8 + i * 2, 12.2, 1.9, 4); ink(g, P(`M${5.7 + i * 2} 12V16.4`), 0.3, INK); if (i % 7 !== 2 && i % 7 !== 6) { g.fillStyle = INK; g.fillRect(5.2 + i * 2, 12, 1, 2.3); } }
      });
      // The leader gets a baton.
      const w = swing(s);
      hose(g, 38.6, 12, 45 + w * 2, 7 - Math.abs(w) * 4, -0.3, 1);
      ink(g, P(`M${45 + w * 2} ${6 - Math.abs(w) * 4}L${49 + w * 5} ${0 - Math.abs(w) * 4}`), 1.2, CREAM); ink(g, P(`M${45 + w * 2} ${6 - Math.abs(w) * 4}L${49 + w * 5} ${0 - Math.abs(w) * 4}`), 0.6, INK);
      glove(g, 45 + w * 2, 7.4 - Math.abs(w) * 4, 0.4, 'fist', 0.3);
      for (let i = 0; i < 4; i++) { const q = (s.time * (0.5 + s.speed * 0.8) + i / 4) % 1; g.save(); g.globalAlpha *= Math.min(1, (1 - q) * 3) * Math.min(1, q * 6); note(g, 62 - i * 14 + q * 6, -8 - q * 13, 0.8, i % 2, Math.sin(s.time * 5 + i) * 0.3); g.restore(); }
    },
  });

  // ---------- the big top ----------
  const TENT = 'M31 -7C26 -1.6 16 3.6 3 7.6L5 25.6H57L59 7.6C46 3.6 36 -1.6 31 -7Z';
  add('body.bigtop', {
    style: 'toon', size: [62, 30], axles: [14, 48], rise: 24, seat: [31, 15.4], top: [31, -8], nose: [60, 21], pipe: [1, 25],
    window: P('M24 25.6C24 14 26 9.4 31 9C36 9.4 38 14 38 25.6Z'),
    behind(g, s) {
      // Flags, and a pair of arms with nothing better to do than juggle.
      for (const [x, y] of [[31, -7], [5, 7], [57, 7]]) {
        const w = Sprites.pace(s, 5, 13) + x;
        ink(g, P(`M${x} ${y}V${y - 7}`), 1.6, CREAM); ink(g, P(`M${x} ${y}V${y - 7}`), 0.8, INK);
        const d = `M${x} ${y - 7}C${x - 2} ${y - 8.4 + Math.sin(w) * 0.8} ${x - 4} ${y - 5.6 - Math.sin(w) * 0.8} ${x - 7} ${y - 6 + Math.sin(w - 1.4) * 1.2}L${x} ${y - 3.2}Z`;
        ink(g, P(d), 1.9, CREAM); cel(g, d, x === 31 ? CREAM : DIM, { w: 0.45, shade: 0 });
      }
    },
    draw(c) {
      halo(c, 0.7, (g) => {
        cel(g, TENT, CREAM, { box: [3, -7, 56, 33], shade: 0 });
        inside(g, P(TENT), () => {
          g.fillStyle = DARK;
          for (let i = -4; i < 5; i += 2) { const [a, b] = [i * 6.6 - 3.3, i * 6.6 + 3.3]; g.fill(P(`M31 -7Q${31 + a * 0.36} 1 ${31 + a * 0.96} 8L${31 + a * 0.92} 27H${31 + b * 0.92}L${31 + b * 0.96} 8Q${31 + b * 0.36} 1 31 -7Z`)); }
          const s = g.createLinearGradient(3, 0, 59, 0); s.addColorStop(0, 'rgba(23, 20, 26, 0.45)'); s.addColorStop(0.35, 'rgba(23, 20, 26, 0)'); s.addColorStop(0.7, 'rgba(23, 20, 26, 0.05)'); s.addColorStop(1, 'rgba(23, 20, 26, 0.5)');
          g.fillStyle = s; g.fillRect(0, -12, 62, 40);
        });
        ink(g, P(TENT), 0.9, INK);
        // The way in, with the curtains tied back.
        g.fillStyle = INK; g.fill(P('M23 25.6C23 13 25 8.4 31 8C37 8.4 39 13 39 25.6Z'));
        g.fillStyle = GREY; g.fill(P('M24 25.6C24 14 26 9.4 31 9C36 9.4 38 14 38 25.6Z'));
        // Scallops all the way round.
        for (let i = 0; i < 9; i++) { const x = 3 + i * 6.25; cel(g, `M${x} 6.6H${x + 6.25}V9.4Q${x + 3.1} 13.4 ${x} 9.4Z`, i % 2 ? CREAM : GREY, { w: 0.5, shade: 0 }); }
        cel(g, 'M1 24.6H61L59 30H3Z', DARK, { w: 0.8, shade: 0 });
        for (let i = 0; i < 7; i++) cel(g, (() => { const p = new Path2D(); p.addPath(P(starry(1.9)), new DOMMatrix().translate(7.4 + i * 7.9, 27.4)); return p; })(), CREAM, { w: 0.3, shade: 0 });
      });
    },
    live(g, s, k) {
      for (const d of [-1, 1]) at(g, 31 + d * 7, 9.4, () => { g.scale(d, 1); lay(g, cut('top.curtain', 8, 17, k, (c) => { cel(c, 'M0.6 0C-1 6 -4 9 -0.6 13C0.4 14 0.6 16 0.4 16.6H4.4V0Z', GREY, { w: 0.6, shade: 0 }); ink(c, P('M2.2 0.6C1.4 6 -0.6 9 1 13'), 0.4, INK); }, 0)); });
      for (const x of [15, 47]) { pie(g, x, 16.4, 3, 4.2, s.look, s.time % 4.6 < 0.14 ? 'blink' : s.mood === 'scared' ? 'scared' : 'ok', -0.55); ink(g, P(`M${x - 3} ${10.6 - beat(s) * 0.5}Q${x} ${8.8 - beat(s) * 0.5} ${x + 3} ${10.6 - beat(s) * 0.5}`), 1, INK); }
      const t = s.time * (1.1 + s.speed);
      const hand = (d) => [31 + d * (23 + Math.sin(t * TAU) * 1.4), -3 - Math.max(0, Math.sin(t * TAU + (d > 0 ? 0 : Math.PI))) * 3];
      for (const d of [-1, 1]) { const [x, y] = hand(d); hose(g, 31 + d * 27, 13, x, y + 1, d * 0.5, 1.5); glove(g, x, y + 1.4, 0.56, 'wave', d * 0.5); }
      for (let i = 0; i < 4; i++) {
        const q = (t + i / 4) % 1;
        const [x, y] = [8.6 + q * 44.8, -7 - Math.sin(q * Math.PI) * 14];
        const back = [8.6 + (1 - q) * 44.8, -7 - Math.sin(q * Math.PI) * 7];
        const [bx, by] = i % 2 ? back : [x, y];
        ink(g, oval(bx, by, 2), 1.7, CREAM); cel(g, oval(bx, by, 2), i % 2 ? DARK : CREAM, { w: 0.45, shade: 0 });
        at(g, bx, by, () => { g.rotate(q * 9); inside(g, oval(0, 0, 1.9), () => { g.fillStyle = i % 2 ? CREAM : INK; g.fillRect(-2, -0.45, 4, 0.9); }); });
      }
    },
  });
  Object.assign(Styles.toon, { PLAYERS, bone, skull, starry, MOON, TENT });
  void hash;
})();
