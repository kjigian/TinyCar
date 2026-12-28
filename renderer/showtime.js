// Helpers for the signature moves of the newer collections. Units as in stylemoves.js: art pixels from the top
// left of the strip, with the road at y = H.
const Showtime = (() => {
  const { hash, wrap, TAU, at, oval, P } = Styles.tools;
  const { stage, bit, ease, between, pop, hold } = Moves.kit;
  const { lay, baked } = Styles;
  const mix = (a, b, t) => a + (b - a) * t;
  const fine = (v) => Math.min(v.unit, 4);
  const backdrop = (g, v, on, colors, more) => { g.save(); g.globalAlpha = on * 0.96; const f = g.createLinearGradient(0, 0, 0, v.H); colors.forEach((c, i) => f.addColorStop(colors.length > 1 ? i / (colors.length - 1) : 0, c)); g.fillStyle = f; g.fillRect(0, -12, v.W, v.H + 12); if (more) more(); g.restore(); };
  // Runs do() the first time t gets past when. Moves call reset from start.
  const reset = (car) => { car.cues = new Set(); };
  const cue = (car, t, when, act) => { if (t < when || car.cues.has(when)) return; car.cues.add(when); stage(car, act); };
  const spill = (car, v, x, y, n, speed, make, o = {}) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU; const q = speed * (0.35 + Math.random() * 0.65); bit(car, v, x - 9, y + 9, { vx: Math.cos(a) * q, vy: Math.sin(a) * q + speed * 0.5, fall: 210, life: 1 + Math.random() * 0.9, art: make(v.unit, Math.floor(Math.random() * 12)), front: true, ...o }); } };
  const put = (g, img, x, y, [ox, oy] = [0, 0], turn = 0, zx = 1, zy = zx) => at(g, x, y, () => { if (turn) g.rotate(turn); if (zx !== 1 || zy !== 1) g.scale(zx, zy); g.translate(-ox, -oy); lay(g, img); });
  // Across the whole strip: draw(x, i) every gap.
  const along = (v, gap, draw, slide = 0) => { for (let x = -wrap(slide, gap), i = Math.floor(slide / gap); x < v.W + gap; x += gap, i++) draw(x, i); };
  const room = (v, most, share) => Math.min(v.W * share, most);
  return { stage, bit, ease, between, pop, hold, mix, fine, backdrop, reset, cue, spill, put, along, room, hash, wrap, TAU, at, oval, P, lay, baked };
})();
