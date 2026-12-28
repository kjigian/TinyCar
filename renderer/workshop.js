// What the newer art styles share: a scrap sheet to paint on, and helpers for scenery and signature moves.
// Same units as styles.js.
const Workshop = (() => {
  const { P, oval, ink, inside, hash, wrap, TAU, at } = Styles.tools;
  const { baked, lay, BODIES } = Styles;

  // A clean sheet the size of c, painted on with the same measurements.
  function sheet(c, draw, read = false) {
    const t = Sprites.canvas(c.canvas.width, c.canvas.height);
    const q = t.getContext('2d', { willReadFrequently: read });
    q.setTransform(c.getTransform());
    draw(q);
    return t;
  }
  // Lays a sheet back down, moved by dx, dy art pixels.
  function down(c, t, dx = 0, dy = 0) {
    const k = c.getTransform().a;
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(t, dx * k, dy * k);
    c.restore();
  }
  const tinted = (t, color) => {
    const o = Sprites.canvas(t.width, t.height);
    const q = o.getContext('2d');
    q.drawImage(t, 0, 0);
    q.globalCompositeOperation = 'source-in';
    q.fillStyle = color;
    q.fillRect(0, 0, o.width, o.height);
    return o;
  };
  // An edge of one colour all the way round whatever is on the sheet.
  function edge(c, t, color, wide, n = 16) {
    const flat = tinted(t, color);
    for (let i = 0; i < n; i++) down(c, flat, Math.cos((i / n) * TAU) * wide, Math.sin((i / n) * TAU) * wide);
  }

  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const shade = (c, k) => `#${hex(c).map((v) => Math.round(k < 1 ? v * k : mix(v, 255, k - 1)).toString(16).padStart(2, '0')).join('')}`;
  const blend = (a, b, t) => { const [x, y] = [hex(a), hex(b)]; return `#${x.map((v, i) => Math.round(mix(v, y[i], t)).toString(16).padStart(2, '0')).join('')}`; };
  const alpha = (c, a) => `rgba(${hex(c).join()}, ${a})`;

  // Everything a style's scenes need. cut(id, w, h, k, draw) is the style's own way of making a piece.
  // 0,0 is the road under the middle of the car, and y goes up to -44.
  function scenery(cut) {
    const thing = (k, id, w, h, draw) => cut(`thing.${id}`, w, h, k, draw);
    const put = (g, img, x, y, [ox, oy] = [0, 0], turn = 0, z = 1) => at(g, x, y, () => { if (turn) g.rotate(turn); if (z !== 1) g.scale(z, z); g.translate(-ox, -oy); lay(g, img); });
    // Straight onto the canvas, without the style's edges, for skies and roads.
    const flat = (k, id, w, h, draw) => baked(`flat.${id}`, w, h, k, (c) => { c.beginPath(); c.rect(0, -9, w + 0.05, h + 18); c.clip(); draw(c); });
    const back = (g, k, id, colors, more) => at(g, -37, -44, () => lay(g, flat(k, `back.${id}`, 74, 44, (c) => {
      c.translate(37, 44);
      const f = c.createLinearGradient(0, -44, 0, 0);
      colors.forEach((v, i) => f.addColorStop(colors.length > 1 ? i / (colors.length - 1) : 0, v));
      c.fillStyle = f;
      c.fillRect(-37, -44, 74, 44);
      if (more) more(c);
    })));
    const roll = (g, img, w, y, offset) => { for (let x = -37 - wrap(offset, w); x < 38; x += w) at(g, x, y, () => lay(g, img)); };
    // Things that go by. draw(x, i) for each one that can be seen.
    const passing = (g, dist, span, count, draw) => Styles.tools.scenery(g, dist, span, count, draw);
    return { thing, put, flat, back, roll, passing };
  }
  const scene = (id, draw, more) => (BODIES[`body.${id}`].scene = { id, draw, ...more });

  return { sheet, down, tinted, edge, hex, mix, clamp01, shade, blend, alpha, scenery, scene, tools: { P, oval, ink, inside, hash, wrap, TAU, at } };
})();
