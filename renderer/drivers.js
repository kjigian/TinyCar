// Who's at the wheel. The frog is drawn by sprites.js and by each art style; everyone else is here:
// once in pixels, and once as a few shapes that every art style fills in its own way.
const Drivers = (() => {
  const { INK, rows, canvas } = Sprites;
  const { painter, remember, PAL } = Sprites.tools;
  const { STYLES, tools } = Styles;
  const { P, oval, ink, rng } = tools;

  // ==================== pixels ====================
  // Heads without eyes. The frog's seat is 8 by 6; these are 10 wide (one spare each side) and `up`
  // rows taller for ears. Eyes go at the same two spots on every face.
  const FACES = {
    cat: { up: 2, lid: 'O', art: ['.o......o.', '.oo....oo.', '.oOooooOo.', '.oooooooo.', '.oooooooo.', '.oowppwoo.', '.owwwwwwo.', '..oooooo..'] },
    dog: { up: 1, lid: 'T', art: ['..tttttt..', '.tttttttt.', 'NNttttttNN', 'NNttttttNN', 'NNteeeetNN', 'NNeekkeeNN', '.N.eeee.N.'], eye: 2 },
    bunny: { up: 5, lid: 's', art: ['..ww..ww..', '..wp..pw..', '..wp..pw..', '..wp..pw..', '..ww..ww..', '..wwwwww..', '.wwwwwwww.', '.wwwwwwww.', '.pwwppwwp.', '.wwwwwwww.', '..wwwwww..'], eye: 6, whites: 'C' },
    bear: { up: 2, lid: 'N', art: ['.nn....nn.', '.nTn..nTn.', '.nnnnnnnn.', '.nnnnnnnn.', '.nnnnnnnn.', '.nneeeenn.', '.nneDDenn.', '..neeeen..'] },
    panda: { up: 2, lid: 'k', art: ['.kk....kk.', '.kkw..wkk.', '.wwwwwwww.', '.kkkwwkkk.', '.kkkwwkkk.', '.kwwkkwwk.', '.wwwwwwww.', '..wwwwww..'] },
    fox: { up: 3, lid: 'O', art: ['.k......k.', '.ok....ko.', '.oo....oo.', '.oooooooo.', '.oooooooo.', '.oooooooo.', '.wwooooww.', '.wwwkkwww.', '..wwwwww..'] },
    duck: { up: 2, lid: 'Y', art: ['....y.y...', '....yy....', '..yyyyyy..', '.yyyyyyyy.', '.yyyyyyyy.', '.yyyoooooo', '.yyyOOOOO.', '..yyyyyy..'] },
    penguin: { up: 1, lid: 's', art: ['...KKKK...', '..KKKKKK..', '.KwwKKwwK.', '.KwwwwwwK.', '.KwwoowwK.', '.KKwOOwKK.', '..KwwwwK..'], eye: 2, whites: 'w' },
    pig: { up: 1, lid: 'P', art: ['.PP....PP.', '.pPppppPp.', '.pppppppp.', '.pppppppp.', '.ppPPPPpp.', '.ppkPPkpp.', '..pppppp..'], eye: 2 },
    koala: { up: 1, lid: 'K', art: ['SSS....SSS', 'SpSSSSSSpS', 'SSSSSSSSSS', '.SSSSSSSS.', '.SSSkkSSS.', '.SsSkkSsS.', '..ssssss..'], eye: 2 },
    raccoon: { up: 2, lid: 'k', art: ['.S......S.', '.SK....KS.', '.SSSssSSS.', '.KKKssKKK.', '.KKKssKKK.', '.wwwkkwww.', '.SwwwwwwS.', '..SSSSSS..'] },
    axolotl: { up: 1, lid: 'P', art: ['P..pppp..P', '.PppppppP.', 'PppppppppP', '.pppppppp.', 'PppppppppP', '.ppPPPPpp.', '..pppppp..'], eye: 2 },
  };

  function pixel(who, look, mood) {
    const face = FACES[who];
    if (!face) return { img: Sprites.driver(look, mood), dx: 0, dy: 0 };
    const img = remember(`who${who}${look}${mood}`, () => {
      const c = rows(...face.art);
      const px = painter(c);
      const y = face.eye || 3;
      for (const x of [2, 6]) {
        if (mood === 'blink') {
          px(PAL[face.lid], x, y + 1, 2);
          continue;
        }
        px(PAL[face.whites || 'w'], x, y, 2, 2);
        const col = look < 0 ? 0 : look > 0 ? 1 : x === 2 ? 1 : 0;
        px(INK, x + col, y, 1, mood === 'scared' ? 1 : 2);
      }
      if (mood === 'scared') px(INK, 4, face.art.length - 2, 2);
      return c;
    });
    return { img, dx: -1, dy: -face.up };
  }

  // The same with a dark edge around it, like every other part has.
  function edged(who, look, mood) {
    const { img, dx, dy } = pixel(who, look, mood);
    return {
      img: remember(`edged${FACES[who] ? who : 'frog'}${look}${mood}`, () => {
        const c = canvas(img.width + 2, img.height + 2);
        c.getContext('2d').drawImage(img, 1, 1);
        Sprites.tools.outlineAround(c);
        return c;
      }),
      dx: dx - 1,
      dy: dy - 1,
    };
  }

  // ==================== the art styles ====================
  // [shape, colour]: o = [x, y, rx, ry, turn] from the middle of the head; t = corner points.
  const both = (x, y, rx, ry, turn, color) => [-1, 1].map((s) => [{ o: [s * x, y, rx, ry, s * turn] }, color]);
  const ears = (pts, color) => [-1, 1].map((s) => [{ t: pts.map(([x, y]) => [s * x, y]) }, color]);
  const HEAD = (color, rx = 4.2, ry = 3.6) => [{ o: [0, 0.8, rx, ry, 0] }, color];
  const SHAPES = {
    cat: { parts: [...ears([[1.1, -2.2], [3.5, -5.2], [4.1, -0.6]], '#f0913c'), HEAD('#f0913c'), [{ o: [0, 2.3, 2.1, 1.3, 0] }, '#fff6e6']], nose: '#e8788f', flat: [['#c95f12', [[-0.9, -2.6, -0.9, -1.5], [0, -2.8, 0, -1.4], [0.9, -2.6, 0.9, -1.5]]]], whiskers: true },
    dog: { parts: [HEAD('#d9a566'), [{ o: [1.9, -0.6, 1.9, 2, 0] }, '#a8703f'], ...both(4.2, 0.7, 1.35, 2.9, 0.2, '#8a5a34'), [{ o: [0, 2.3, 2.3, 1.5, 0] }, '#fff6e6']], nose: '#2b2330' },
    bunny: { parts: [...both(1.8, -5.3, 1.15, 3.2, 0.15, '#fbf6f2'), ...both(1.8, -5.1, 0.55, 2.2, 0.15, '#f7a8c0'), HEAD('#fbf6f2', 4.1, 3.5)], nose: '#f08aa8', cheeks: '#f7b8cc' },
    bear: { parts: [...both(3.2, -2.5, 1.6, 1.6, 0, '#8f5a34'), HEAD('#a56a3f'), [{ o: [0, 2.3, 2.1, 1.5, 0] }, '#e8c79a']], nose: '#3a241a' },
    panda: { parts: [...both(3.3, -2.6, 1.6, 1.6, 0, '#2b2733'), HEAD('#fdfbf8'), ...both(1.95, -0.6, 1.75, 2, 0.5, '#2b2733')], nose: '#2b2733' },
    fox: { parts: [...ears([[1, -2.2], [3.7, -5.6], [4.3, -0.4]], '#e8742c'), HEAD('#e8742c'), ...both(2.6, 2.3, 1.9, 1.6, 0.5, '#fff6ee')], nose: '#2b2330' },
    duck: { parts: [[{ o: [0.4, -3.4, 0.7, 1.5, 0.5] }, '#ffd23f'], HEAD('#ffd84f'), [{ o: [0.6, 2, 2.9, 1.2, 0] }, '#ff9420']], beak: true },
    penguin: { parts: [HEAD('#34384c', 4.3, 3.9), ...both(1.6, -0.2, 1.9, 2.2, 0, '#ffffff'), [{ o: [0, 2, 2.9, 1.9, 0] }, '#ffffff'], [{ o: [0, 1.4, 1.2, 0.85, 0] }, '#ff9420']], beak: true },
    pig: { parts: [...ears([[1.3, -2], [3.4, -4.2], [3.9, -0.8]], '#ee7f9c'), HEAD('#f7a5b8'), [{ o: [0, 1.7, 1.9, 1.35, 0] }, '#ee7f9c']], snout: true },
    koala: { parts: [...both(4.2, -1.3, 2.2, 2.2, 0, '#9aa1b5'), ...both(4.2, -1.1, 1.2, 1.2, 0, '#f0d3dc'), HEAD('#a9b0c4', 4, 3.7), [{ o: [0, 1.2, 1, 1.6, 0] }, '#2b2733']], quiet: true },
    raccoon: { parts: [...both(3.2, -2.7, 1.4, 1.5, 0, '#6a7086'), HEAD('#9aa1b5'), ...both(2.1, -0.5, 2.1, 1.6, 0.35, '#3a3548'), [{ o: [0, 2.3, 2.2, 1.4, 0] }, '#fbf9f5']], nose: '#2b2330' },
    axolotl: { parts: [...[-2.4, 0, 2].flatMap((y, i) => both(4.7, y * 0.8 - 0.4, 1.9, 0.6, [-0.6, 0, 0.5][i], '#e8568a')), HEAD('#fbb8cc', 4.2, 3.4)], cheeks: '#f58aae', wide: true },
  };

  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const mixed = (c, to, k) => `#${hex(c).map((v, i) => Math.round(v + (to[i] - v) * k).toString(16).padStart(2, '0')).join('')}`;
  const darker = (c, k = 0.4) => mixed(c, [30, 16, 40], k);
  const lighter = (c, k = 0.45) => mixed(c, [255, 255, 255], k);
  const light = (c) => { const [r, g, b] = hex(c); return (r * 0.3 + g * 0.6 + b * 0.1) / 255; };

  function outlineOf(shape, x, y) {
    if (shape.o) {
      const [ox, oy, rx, ry, turn] = shape.o;
      const r = Math.max(rx, ry) + 0.2;
      return [oval(x + ox, y + oy, rx, ry, turn), [x + ox - r, y + oy - r, r * 2, r * 2]];
    }
    const pts = shape.t.map(([px, py]) => [x + px, y + py]);
    const mid = ([a, b], [c, d]) => [(a + c) / 2, (b + d) / 2];
    // Corners slightly rounded.
    const p = new Path2D();
    const near = ([a, b], [c, d]) => [a + (c - a) * 0.18, b + (d - b) * 0.18];
    pts.forEach((pt, i) => {
      const before = pts[(i + pts.length - 1) % pts.length];
      const after = pts[(i + 1) % pts.length];
      if (i) p.lineTo(...near(pt, before));
      else p.moveTo(...near(pt, before));
      p.quadraticCurveTo(...pt, ...near(pt, after));
    });
    p.closePath();
    const xs = pts.map((q) => q[0]);
    const ys = pts.map((q) => q[1]);
    const box = [Math.min(...xs) - 0.2, Math.min(...ys) - 0.2, Math.max(...xs) - Math.min(...xs) + 0.4, Math.max(...ys) - Math.min(...ys) + 0.4];
    return [p, box, mid];
  }

  const FILL = {
    clay: (g, p, [x, y, w, h], c, n, take) => STYLES.clay.piece(g, p, c, darker(c), lighter(c), rng(take * 13 + n + 31), [x, y, w, h]),
    manga(g, p, [x, y, w, h], c) {
      const l = light(c);
      g.fillStyle = l < 0.32 ? '#14121c' : '#ffffff';
      g.fill(p);
      if (l >= 0.32 && l < 0.93) STYLES.manga.tone(g, p, [x, y, x + w, y + h], 0.62 * (1 - l) + 0.06);
      ink(g, p, 0.45);
    },
    comic(g, p, [x, y, w, h], c) {
      g.fillStyle = '#ffffff';
      g.fill(p);
      STYLES.comic.color(g, p, c);
      if (light(c) < 0.95) STYLES.comic.tint(g, p, [x, y + h * 0.45, x + w, y + h], darker(c, 0.35), 0.34);
      ink(g, p, 0.5);
    },
    marble(g, p, box, c, n) {
      STYLES.marble.stone(g, p, box, 77 + n, 0);
      const l = light(c);
      if (l > 0.55) return;
      g.fillStyle = `rgba(52, 58, 84, ${0.62 - l * 0.7})`; // darker marble for darker fur
      g.fill(p);
    },
    aero: (g, p, box, c) => STYLES.aero.gel(g, p, box, [lighter(c, 0.6), c, darker(c, 0.45)]),
    leaded(g, p, [x, y, w, h], c) { // lit from behind, with lead around it
      const lit = g.createRadialGradient(x + w / 2, y + h * 0.4, 0, x + w / 2, y + h / 2, Math.max(w, h) * 0.75);
      [lighter(c, 0.45), c, darker(c, 0.4)].forEach((v, i) => lit.addColorStop(i / 2, v));
      g.fillStyle = lit;
      g.fill(p);
      ink(g, p, 0.5, '#23222c');
    },
    paper(g, p, [x, y, w, h], c) { // folded: one side of the crease in the light, one not
      const fold = g.createLinearGradient(x, y, x + w, y + h * 0.3);
      for (const [at, k] of [[0, lighter(c, 0.25)], [0.5, c], [0.5, darker(c, 0.2)], [1, darker(c, 0.3)]]) fold.addColorStop(at, k);
      ink(g, p, 0.6, 'rgba(54, 30, 44, 0.62)');
      g.fillStyle = fold;
      g.fill(p);
      ink(g, p, 0.2, 'rgba(255, 255, 255, 0.55)');
    },
    toon(g, p, [x, y, w, h], c) { // black, white and two greys, with ink round it
      ink(g, p, 1.3, '#17141a');
      const l = light(c);
      g.fillStyle = l > 0.72 ? '#faf5e8' : l > 0.5 ? '#ddd6c6' : l > 0.24 ? '#a8a196' : '#4a454a';
      g.fill(p);
      g.save();
      g.clip(p);
      ink(g, oval(x + w * 0.38, y + h * 0.3, w * 0.72, h * 0.8), w * 0.3, 'rgba(30, 24, 34, 0.12)');
      g.restore();
    },
    print(g, p, [x, y, w, h], c) { // one flat ink, wiped darker towards the bottom
      const { block } = Styles.print;
      const [r, gr, b] = hex(c); // the inks were all plants and earth, so nothing's very bright
      const dull = (v, t) => Math.round(v * 0.78 + t * 0.22).toString(16).padStart(2, '0');
      block(g, p, `#${dull(r, 190)}${dull(gr, 160)}${dull(b, 110)}`, { w: 0.5, edge: 0.35, slip: 0.16, fade: [y + h * 0.35, y + h * 1.1, '#3a2c34'] });
    },
    foil: (g, p, box, c) => Styles.foil.foil(g, p, c.length === 7 ? c : '#cccccc', { seam: 0.32, wrinkle: 0.4, puff: 0.7 }),
    chalk(g, p, box, c) { // rubbed in with the side of the chalk, on slate
      const { slate, rub, line } = Styles.chalk;
      const l = light(c);
      slate(g, p, '#2c3d3a', 0.75);
      const [r, gr, b] = hex(lighter(c, l < 0.24 ? 0.12 : 0.3));
      const tone = `#${[r, gr, b].map((v) => Math.round(v / 16) * 16).map((v) => Math.min(255, v).toString(16).padStart(2, '0')).join('')}`; // few enough colours to keep a brush for each
      rub(g, p, tone, l < 0.24 ? 0.4 : 0.82);
      line(g, p, 0.5, l < 0.24 ? '#b8c4c0' : '#f7f6ee');
    },
    felt(g, p, [x, y, w, h], c) { // cut from felt: fuzzy round the edge, with the wool showing
      g.save();
      g.setLineDash([0.16, 0.34]);
      ink(g, p, 1.15, lighter(c, 0.12));
      g.restore();
      ink(g, p, 0.4, darker(c, 0.45));
      const lit = g.createLinearGradient(x, y, x, y + h);
      [lighter(c, 0.16), c, darker(c, 0.18)].forEach((v, i) => lit.addColorStop(i / 2, v));
      g.fillStyle = lit;
      g.fill(p);
      g.fillStyle = Styles.felt.wool(g, g.getTransform().a);
      g.fill(p);
    },
  };
  const LINE = { clay: '#33221f', manga: '#14121c', comic: '#14121c', marble: '#7b8198', aero: '#12324a', leaded: '#23222c', paper: '#2a1a22', felt: '#2b2230', toon: '#17141a', chalk: '#1f2c2a', foil: '#1c1830', print: '#231f26' };

  function paint(style, g, who, x, y, look, mood, take = 0) {
    const s = SHAPES[who];
    if (!s) return void STYLES[style].frog(g, x, y, look, mood, take);
    const line = LINE[style] || STYLES[style].line;
    s.parts.forEach(([shape, color], n) => {
      const [p, box] = outlineOf(shape, x, y);
      (FILL[style] || STYLES[style].coat)(g, p, box, color, n, take);
    });
    if (STYLES[style].face) return void STYLES[style].face(g, x, y, look, mood, s);
    for (const [color, strokes] of s.flat || []) {
      for (const [a, b, c, d] of strokes) ink(g, P(`M${x + a} ${y + b}L${x + c} ${y + d}`), 0.5, style === 'manga' || style === 'marble' || style === 'toon' ? line : color);
    }
    if (s.cheeks && style !== 'manga' && style !== 'marble' && style !== 'toon') {
      g.fillStyle = s.cheeks;
      for (const k of [-1, 1]) g.fill(oval(x + k * 3, y + 1.6, 0.8, 0.55));
    }
    // Eyes: whites, then a pupil that follows the mouse.
    for (const k of [-1, 1]) {
      const ex = x + k * 1.8;
      const ey = y - 0.5;
      if (mood === 'blink') {
        ink(g, P(`M${ex - 1} ${ey}Q${ex} ${ey + 0.7} ${ex + 1} ${ey}`), 0.5, who === 'panda' || who === 'raccoon' ? '#ffffff' : line);
        continue;
      }
      g.fillStyle = '#ffffff';
      g.fill(oval(ex, ey, 1.2, 1.3));
      if (style !== 'aero' && style !== 'clay') ink(g, oval(ex, ey, 1.2, 1.3), 0.3, line);
      g.fillStyle = line;
      g.fill(oval(ex + look * 0.4, ey + 0.1, mood === 'scared' ? 0.4 : 0.75, mood === 'scared' ? 0.4 : 0.85));
      if (mood !== 'scared' && style !== 'marble') {
        g.fillStyle = '#ffffff';
        g.fill(oval(ex + look * 0.4 + 0.25, ey - 0.3, 0.26));
      }
    }
    if (s.nose) {
      g.fillStyle = style === 'manga' || style === 'marble' ? line : s.nose;
      g.fill(oval(x, y + 1.5, 0.75, 0.5));
    }
    if (s.snout) {
      g.fillStyle = line;
      for (const k of [-0.65, 0.65]) g.fill(oval(x + k, y + 1.7, 0.3, 0.45));
    }
    if (s.whiskers) for (const k of [-1, 1]) for (const d of [-0.4, 0.5]) ink(g, P(`M${x + k * 2.6} ${y + 1.9 + d * 0.4}L${x + k * 5} ${y + 1.7 + d}`), 0.22, line);
    if (mood === 'scared') {
      g.fillStyle = line;
      g.fill(oval(x, y + (s.beak || s.snout ? 3.4 : 2.9), 0.65, 0.75));
    } else if (s.beak) ink(g, P(`M${x - 1.1} ${y + 1.7}Q${x + 0.4} ${y + 2.3} ${x + 1.9} ${y + 1.7}`), 0.3, line);
    else if (s.snout || s.quiet) ink(g, P(`M${x - 0.8} ${y + 3.5}Q${x} ${y + 3.9} ${x + 0.8} ${y + 3.5}`), 0.35, line);
    else if (s.wide) ink(g, P(`M${x - 2.2} ${y + 1.6}Q${x} ${y + 3.1} ${x + 2.2} ${y + 1.6}`), 0.4, line);
    else ink(g, P(`M${x - 1.2} ${y + 2.4}Q${x - 0.6} ${y + 3.1} ${x} ${y + 2.3}Q${x + 0.6} ${y + 3.1} ${x + 1.2} ${y + 2.4}`), 0.35, line);
  }

  // For the garage: a portrait on a canvas the size of the other pictures.
  function icon(who) {
    return remember(`portrait${who}`, () => {
      const c = canvas(Sprites.ICON.w, Sprites.ICON.h);
      const g = c.getContext('2d');
      const { img } = pixel(who, 1, 'ok');
      // An outline makes it stand up on the board.
      const big = canvas(img.width + 2, img.height + 2);
      big.getContext('2d').drawImage(img, 1, 1);
      Sprites.tools.outlineAround(big);
      const k = 2;
      g.imageSmoothingEnabled = false;
      g.drawImage(big, Math.round((c.width - big.width * k) / 2), Math.round(c.height - big.height * k), big.width * k, big.height * k);
      return c;
    });
  }

  Styles.critters = paint; // styles.js asks for it when it puts a car together
  return { pixel, edged, paint, icon };
})();
