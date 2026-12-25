// Second drafts. These were some of the first cars and looked plainer than the rest of their tier, or were hard
// to make out, so they've been drawn again. What they do hasn't changed.
(() => {
  const { draw, remember, INK } = More;
  const { outlineAround } = Sprites.tools;
  const one = ([x, y]) => [x + 1, y + 1];
  // Everything one pixel in from the corner, which leaves room for an outline on every side.
  const moved = (paint) => (b) => paint({
    r: (c, x, y, ...z) => b.r(c, x + 1, y + 1, ...z),
    e: (c, x, y, ...z) => b.e(c, x + 1, y + 1, ...z),
    p: (c, ...corners) => b.p(c, ...corners.map(one)),
    s: (c, y, ...spans) => b.s(c, y + 1, ...spans.map(one)),
    d: (c, spots, ...z) => b.d(c, spots.map(one), ...z),
    a: (art, x, y) => b.a(art, x + 1, y + 1),
  });
  // The outline goes around the shape, not over its edge, and details can't spill out of the shape.
  function sketch(w, h, base, detail) {
    const shape = draw(w + 2, h + 2, null, moved(base));
    const top = draw(w + 2, h + 2, null, moved(detail));
    const g = top.getContext('2d');
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(shape, 0, 0);
    outlineAround(shape);
    shape.getContext('2d').drawImage(top, 0, 0);
    return shape;
  }
  // Like More.body, drawn that way.
  function body(id, w, h, base, detail, spots, habit) {
    const { over, win, also = {} } = spots;
    More.body(id, w + 2, h + 2, ({ a }) => a(sketch(w, h, base, detail), 0, 0), ({ a }) => a(sketch(w, h, base, detail), 0, 0), {
      ...spots,
      ...Object.fromEntries(['f', 't', 'n', 'p'].map((k) => [k, one(spots[k])])),
      x: spots.x.map((x) => x + 1),
      win: win && [win[0] + 1, win[1] + 1, ...win.slice(2)],
      over: over && ((...m) => over(...m).map((o) => ({ ...o, x: o.x + 1, y: o.y + 1 }))),
      also: { ...also, ...(also.mouth && { mouth: one(also.mouth) }) },
    }, habit);
  }
  const PARTS = (id) => Parts.body[`body.${id}`]; // the habit each one already has
  const still = (key, make) => remember(`rp${key}`, make);

  // ---------- Dragon ----------
  const SKIN = '#7a3fc4';
  const DARK = '#54278f';
  const PALE = '#a877ea';
  // Bat wings: a bony arm on top, skin between three fingers, and a ragged edge. 0 is up, 2 is down.
  const WINGS = [
    { root: [24, 22], arm: [[17, 9], [12, 3], [1, 1]], edge: [[6, 6], [3, 11], [10, 11], [8, 17], [15, 16], [17, 21]] },
    { root: [24, 20], arm: [[18, 11], [10, 6], [0, 7]], edge: [[6, 11], [2, 15], [10, 14], [8, 19], [16, 17], [18, 21]] },
    { root: [24, 11], arm: [[16, 6], [6, 8], [0, 15]], edge: [[6, 14], [4, 20], [11, 17], [11, 23], [17, 18], [20, 21]] },
  ];
  const wing = (f) => still(`wing${f}`, () => sketch(27, 25, ({ p }) => p('#ff8c2e', WINGS[f].root, ...WINGS[f].arm, ...WINGS[f].edge, [WINGS[f].root[0] + 1, WINGS[f].root[1] + 1]), ({ r }) => {
    const line = (color, [x0, y0], [x1, y1], wide = 1) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 0; i <= n; i++) r(color, Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), 1, wide);
    };
    const { root, arm, edge } = WINGS[f];
    const wrist = [arm[0][0] - 1, arm[0][1] + 2];
    for (const k of [1, 3]) line('#d9640f', wrist, [edge[k][0] + 1, edge[k][1] - 1]);
    line('#ffb45e', [wrist[0] - 2, wrist[1]], [arm[2][0] + 5, arm[2][1] + (f === 2 ? -2 : 2)]);
    line('#b8480a', [root[0] - 1, root[1] - 1], wrist, 2);
    line('#b8480a', wrist, [arm[1][0], arm[1][1] + 1], 1);
    line('#b8480a', [arm[1][0], arm[1][1] + 1], [arm[2][0] + 2, arm[2][1] + (f === 2 ? -1 : 0)]);
  }));
  body('dragon', 58, 29, ({ p, e }) => {
    p(SKIN, [2, 8], [6, 12], [12, 15], [19, 15], [19, 25], [11, 22], [4, 16], [0, 10]); // tail
    p(SKIN, [0, 1], [6, 6], [4, 11], [0, 11]);
    e(SKIN, 25, 20, 13, 7);
    p(SKIN, [29, 16], [35, 9], [38, 5], [46, 8], [43, 14], [40, 22], [33, 27], [27, 26]); // neck
    p(SKIN, [38, 4], [46, 3], [50, 7], [56, 9], [57, 13], [54, 15], [46, 15], [40, 13]); // head
    p('#ffe9b0', [41, 6], [36, 4], [31, 0], [36, 0], [44, 4]); // horns sweep back
    p('#ff8c2e', [35, 8], [31, 8], [33, 12]);
    p('#ff8c2e', [31, 12], [27, 13], [30, 16]);
    p('#ff8c2e', [14, 15], [12, 11], [18, 15]);
    p('#ff8c2e', [8, 13], [6, 9], [11, 14]);
  }, ({ r, p, d, e }) => {
    // Belly plates from throat to tail.
    p('#ffd23f', [45, 15], [41, 15], [38, 21], [32, 25], [20, 26], [12, 23], [18, 27], [32, 27], [40, 23]);
    for (const [x, y] of [[16, 24], [20, 25], [24, 25], [28, 25], [32, 24], [36, 22], [39, 19], [41, 17]]) r('#d1921a', x, y, 1, 2);
    d(PALE, [[4, 11], [9, 14], [14, 16], [20, 14], [26, 13]], 3);
    d(PALE, [[34, 11], [36, 8], [42, 5], [48, 7]], 2);
    d(DARK, [[8, 17], [13, 19], [17, 21], [21, 18], [24, 21], [28, 18], [31, 21], [33, 16], [36, 13], [35, 19], [39, 11], [3, 13]], 2);
    r(DARK, 47, 14, 8); // the jaw
    d('#ffffff', [[49, 13], [52, 13], [55, 13]]);
    r('#ffd23f', 44, 7, 4, 3); // a slit eye under a heavy brow
    r(INK, 46, 7, 1, 3);
    r(INK, 43, 6, 5);
    r(INK, 54, 10);
    d('#fff6e6', [[34, 1], [37, 2]], 2);
    d('#d1a45c', [[38, 3], [41, 4]], 2);
    e(DARK, 32, 25, 3, 2);
  }, { f: [24, 6], t: [46, 4], n: [50, 10], p: [3, 14], x: [17, 37], color: SKIN, also: { mouth: [57, 12] },
    over: (time, fast) => { const f = [0, 1, 2, 1][Math.floor(time * (fast ? 13 : 5)) % 4]; return [{ img: wing(f), x: 0, y: [-7, -5, 2][f] }]; } });

  // ---------- Flying Saucer ----------
  body('ufo', 47, 18, ({ s, e, r }) => {
    r('#8b91a6', 23, 0, 1, 3);
    e('#8fe8ff', 23, 7, 9, 5.6);
    s('#c3cbe2', 8, [9, 37], [4, 42], [1, 45], [0, 46], [0, 46], [2, 44], [8, 38], [14, 32], [18, 28]);
  }, ({ s, r, d }) => {
    s('#eef1fb', 8, [12, 34], [6, 30]);
    s('#9aa3c4', 11, [0, 46], [0, 46], [2, 44]);
    s('#5e668c', 14, [9, 37], [15, 31]);
    r('#747ca3', 1, 10, 45);
    r('#8df0a8', 19, 15, 9, 2);
    r('#d9fff0', 21, 15, 5);
    d('#ffffff', [[8, 9], [11, 9], [14, 9]], 2);
    r('#ff5c6e', 22, 0, 3, 2);
  }, { f: [19, 3], t: [23, 0], n: [40, 10], p: [2, 11], x: [13, 33], color: '#c3cbe2', win: [17, 3, 13, 4, '#8fe8ff'], also: { float: 3 },
    over: (time) => {
      const f = Math.floor(time * 5) % 3;
      return [{ x: 0, y: 0, img: still(`ufo${f}`, () => draw(47, 18, null, ({ r }) => {
        for (let i = 0; i < 8; i++) {
          const on = (i + f) % 3 === 0;
          r(on ? ['#ffd23f', '#ff7ad9', '#59e3ff'][(i >> 1) % 3] : '#454c74', 3 + i * 5 + (i > 3 ? 1 : 0), 11, 3, 2);
          if (on) r('#ffffff', 3 + i * 5 + (i > 3 ? 1 : 0), 11);
        }
        r('rgba(255, 255, 255, 0.85)', 17, 3, 2, 3);
        r('rgba(255, 255, 255, 0.6)', 19, 2, 3);
      })) }];
    } });

  // ---------- Banana: half peeled ----------
  body('banana', 48, 21, ({ p }) => {
    p('#fff3c4', [26, 9], [34, 8], [41, 4], [45, 0], [48, 2], [46, 8], [41, 14], [33, 18], [24, 19]); // the fruit
    p('#ffd93d', [2, 2], [5, 2], [8, 6], [14, 9], [22, 10], [30, 9], [32, 13], [30, 19], [18, 20], [9, 16], [3, 9]);
    p('#ffd93d', [27, 9], [33, 5], [36, 1], [38, 2], [36, 8], [31, 12]); // peel folded back
    p('#ffd93d', [27, 12], [33, 14], [37, 19], [35, 21], [30, 18], [26, 17]);
    p('#6b4a2b', [0, 0], [5, 0], [5, 4], [1, 4]);
  }, ({ p, r, d }) => {
    p('#ffe97a', [6, 5], [14, 10], [24, 11], [24, 13], [13, 12], [5, 7]);
    p('#e0a91b', [4, 10], [10, 16], [18, 19], [29, 18], [29, 20], [17, 20], [8, 17]);
    p('#fffbe6', [34, 10], [42, 5], [45, 2], [46, 3], [42, 8], [35, 12]);
    d('#e8cf92', [[36, 15], [40, 12], [43, 8]], 2);
    p('#fff0b0', [29, 9], [34, 5], [36, 3], [35, 7], [31, 11]);
    p('#e0a91b', [29, 14], [33, 16], [36, 19], [34, 20], [30, 17]);
    d('#8a5a1c', [[9, 11], [16, 15], [21, 13]], 2);
    r('#8a5a1c', 13, 13); r('#8a5a1c', 24, 16);
    r('#3f7fd6', 11, 13, 4, 3); r('#ffffff', 12, 14, 2); // the sticker
    r('#8a6a45', 1, 1, 3);
  }, { f: [17, 5], t: [8, 5], n: [40, 9], p: [3, 11], x: [12, 34], color: '#ffd93d' });

  // ---------- Cardboard Box ----------
  body('box', 40, 20, ({ r, p }) => {
    r('#d9a566', 3, 5, 34, 14);
    p('#e8bb80', [3, 5], [0, 1], [10, 1], [12, 5]);
    p('#e8bb80', [28, 5], [30, 1], [40, 1], [37, 5]);
  }, ({ r, p, a, d }) => {
    r('#c48f4f', 3, 16, 34, 2);
    r('#efd9ae', 3, 14, 34, 2); // tape
    r('#c48f4f', 3, 6, 34);
    r('#f5d3a0', 2, 2, 7); r('#f5d3a0', 31, 2, 6);
    a(Sprites.text('CAR', '#5c3413'), 6, 8);
    // Doors, a handle and a headlight, all in crayon.
    r('#3f7fd6', 20, 8); r('#3f7fd6', 20, 7, 8); r('#3f7fd6', 20, 8, 1, 6); r('#3f7fd6', 27, 8, 1, 6);
    r('#3f7fd6', 25, 10, 2);
    r('#ffd23f', 32, 8, 3, 3); r('#ff8c2e', 33, 7); r('#ff8c2e', 33, 11); r('#ff8c2e', 31, 9); r('#ff8c2e', 35, 9);
    d('#b9803f', [[4, 9], [16, 12]]);
  }, { f: [16, -1], t: [8, 4], n: [31, 9], p: [3, 15], x: [10, 30], color: '#d9a566' });

  // ---------- Grand Piano ----------
  body('piano', 48, 24, ({ r, p }) => {
    p('#7a2f24', [2, 13], [6, 11], [34, 11], [36, 13], [47, 13], [47, 19], [38, 21], [4, 21], [1, 18]);
    p('#8a3b2c', [3, 11], [1, 8], [17, 0], [20, 1], [8, 11]); // the lid, propped open
    r('#744526', 13, 5, 1, 7);
    r('#7a2f24', 32, 5, 7, 8); // the music stand
  }, ({ r, d, p }) => {
    r('#b5543f', 5, 13, 30); r('#5a1f18', 3, 19, 36, 2);
    p('#a8503c', [4, 9], [17, 2], [18, 3], [7, 10]);
    r('#c9a24a', 8, 12, 24); // strings
    r('#ffffff', 37, 13, 10, 4); // keys
    d(INK, [[38, 13], [40, 13], [43, 13], [45, 13]], 1, 2);
    d('#c3c9d8', [[39, 16], [41, 16], [44, 16]], 1);
    r('#fff6e6', 33, 6, 5, 6); d(INK, [[34, 7], [36, 8], [34, 10]], 1); r('#8b91a6', 34, 9, 3);
    r('#ffd23f', 16, 16, 12); r('#d1921a', 16, 17, 12);
  }, { f: [21, 5], t: [10, 5], n: [42, 14], p: [2, 17], x: [11, 37], color: '#7a2f24' });

  // ---------- Toilet ----------
  body('toilet', 38, 23, ({ r, p }) => {
    r('#ffffff', 1, 2, 13, 11); r('#ffffff', 0, 0, 15, 3); // tank and its lid
    p('#ffffff', [11, 10], [37, 10], [37, 13], [33, 17], [27, 19], [27, 22], [9, 22], [10, 17], [8, 13]);
  }, ({ r, p, d }) => {
    r('#dbe8f6', 1, 3, 13); r('#c3d3e6', 11, 4, 3, 8); r('#dbe8f6', 2, 11, 9, 2);
    r('#ffd23f', 3, 5, 4, 2); r('#d1921a', 3, 6, 4); // the handle
    r('#c3d3e6', 12, 12, 24); r('#8fd0ec', 15, 10, 19); r('#ffffff', 17, 10, 3); // the seat, and what's in it
    p('#c3d3e6', [32, 13], [36, 13], [32, 17], [27, 19], [24, 19], [30, 16]);
    r('#dbe8f6', 10, 20, 17, 2); r('#c3d3e6', 13, 17, 12);
  }, { f: [19, 3], t: [7, 0], n: [31, 13], p: [2, 15], x: [10, 28], color: 'w' }, PARTS('toilet'));

  // ---------- Bunny Slipper ----------
  body('slipper', 46, 23, ({ p, r, e }) => {
    p('p', [1, 9], [20, 10], [27, 8], [36, 7], [42, 10], [45, 15], [45, 20], [1, 20]);
    e('#fff6e6', 11, 10, 11, 2.6); // the fluffy collar
    p('p', [27, 9], [23, 1], [26, 0], [31, 3], [33, 8]); // ears, blown back
    p('p', [33, 8], [31, 0], [35, 0], [38, 3], [38, 9]);
    r('#c3c9d8', 1, 20, 44, 2);
  }, ({ p, r, d, e }) => {
    p('#ffd9e8', [28, 8], [25, 2], [28, 3], [31, 7]);
    p('#ffd9e8', [34, 7], [33, 1], [35, 2], [37, 7]);
    r('P', 1, 18, 44, 2); r('#ffc4dc', 23, 11, 8);
    d('#ffffff', [[3, 9], [7, 8], [12, 8], [17, 9]], 3);
    e('#ffffff', 41, 15, 4, 2.6);
    r(INK, 35, 11, 2, 3); r('#ffffff', 36, 11); // eye
    r('#e0567f', 43, 13, 3, 2); r(INK, 40, 16, 4);
    r('#ff9cc0', 33, 15, 3, 2); // blush
  }, { f: [7, 2], t: [30, 1], n: [38, 12], p: [2, 15], x: [11, 34], color: 'p' }, PARTS('slipper'));

  // ---------- Sleigh ----------
  body('sleigh', 52, 25, ({ p, r, e }) => {
    p('#9a6238', [3, 8], [6, 1], [14, 0], [20, 4], [21, 11]); // the sack
    p('r', [0, 4], [4, 3], [8, 8], [18, 11], [34, 11], [40, 8], [43, 3], [49, 3], [50, 7], [47, 8], [46, 14], [41, 19], [9, 19], [3, 13]);
    p('y', [2, 23], [44, 23], [48, 20], [47, 16], [51, 16], [51, 21], [46, 25], [2, 25]);
    r('n', 12, 18, 3, 6); r('n', 36, 18, 3, 6);
  }, ({ p, r, d, e }) => {
    p('y', [0, 4], [4, 3], [8, 8], [18, 11], [34, 11], [40, 8], [43, 3], [49, 3], [49, 5], [45, 5], [42, 9], [35, 13], [18, 13], [7, 10], [3, 6]);
    p('d', [5, 14], [9, 17], [41, 17], [45, 14], [41, 19], [9, 19]);
    r('Y', 3, 24, 42);
    // Gold scrollwork along the side.
    for (const x of [13, 21, 29, 37]) { r('y', x, 14, 3); r('y', x - 1, 15); r('y', x + 3, 15); r('h', x, 14); }
    p('#b9803f', [7, 3], [12, 1], [16, 3], [13, 5], [8, 6]);
    r('y', 11, 0, 4); // tied shut, nearly
    r('#3f7fd6', 15, 4, 4, 4); r('w', 16, 4, 1, 4); r('g', 5, 5, 4, 3); r('r', 7, 5, 1, 3);
  }, { f: [25, 4], t: [11, 0], n: [43, 10], p: [2, 12], x: [14, 37], color: 'r' }, PARTS('sleigh'));

  // ---------- Snowplow ----------
  body('snowplow', 55, 21, ({ r, p }) => {
    r('o', 1, 9, 21, 11); r('o', 22, 3, 14, 17); r('o', 36, 10, 7, 10);
    r('w', 3, 6, 17, 4); r('w', 5, 5, 5, 2); r('w', 12, 4, 6, 3);
    r('K', 42, 14, 5, 3); // the arm
    p('y', [45, 3], [52, 3], [50, 8], [50, 13], [52, 17], [55, 20], [45, 20], [44, 12]);
  }, ({ r, d, p }) => {
    r('O', 2, 16, 40, 3); r('w', 3, 4, 17, 6); d('c', [[4, 10], [10, 10], [16, 10]], 2);
    r('h', 40, 12, 2, 2); d(INK, [[3, 13], [9, 13], [15, 13]], 3, 2);
    for (const y of [7, 12]) p(INK, [44, y + 2], [52, y - 2], [52, y], [44, y + 4]); // hazard stripes
    r('h', 45, 3, 7); r('s', 44, 18, 11, 2);
  }, { f: [24, 5], t: [28, 3], n: [39, 12], x: [9, 35], p: [1, 17], arch: 1, win: [24, 5, 10, 5], color: 'o', over: (t) => [{ x: 27, y: 0, img: still(`plow${Math.floor(t * 4) % 2}`, () => draw(5, 4, ({ r }) => r(Math.floor(t * 4) % 2 ? 'y' : 'Y', 1, 1, 3, 3))) }] }, PARTS('snowplow'));
})();
