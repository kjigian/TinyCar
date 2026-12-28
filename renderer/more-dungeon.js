// Sixty everyday parts from the bottom of a dungeon. Names, rarities and notes are in shared/more.js.
(() => {
  const { body, habits, mix, rows, draw, remember, flick, wheel, topper, exhaust, trail, followers, horn, tint, ART, BITS, INK, pick, chance } = More;
  const { drops, gives, hops, sways } = habits;
  const { sin, cos, abs, hypot, round, floor, max, random, PI } = Math;
  const BONE = rows('w...w', 'wwwww', 'w...w');
  const anim = (key, n, rate, x, y, make) => (time) => { const f = flick(time, rate, n); return [{ x, y, img: remember(`dg${key}${f}`, () => make(f)) }]; };

  // ==================== bodies ====================
  body('barrel', 42, 20, ({ s }) => { s('T', 1, [6, 34], [4, 36], [3, 37], [2, 38], [2, 38], [1, 39], [1, 39], [1, 39], [1, 39], [1, 39], [1, 39], [1, 39], [1, 39], [2, 38], [2, 38], [3, 37], [4, 36], [6, 34]); },
    ({ r, s }) => { s('t', 2, [5, 35], [4, 36]); for (const y of [5, 8, 11, 14]) r('n', 2, y, 37); r('N', 5, 17, 31); for (const x of [6, 31]) { r('S', x, 1, 4, 18); r('s', x, 1, 1, 18); r('K', x + 3, 2, 1, 16); } r('N', 18, 6, 5, 4); r('l', 19, 7, 3, 2); r('y', 38, 13, 3, 2); r('Y', 40, 12, 1, 4); },
    { f: [13, -5], t: [27, 1], n: [38, 9], p: [1, 13], x: [10, 32], color: 'T' }, mix({ soft: 0.7 }, drops(1.6, ['y', 'u', 'h'], { life: 0.9 })));

  body('minecart', 42, 19, ({ s, r, d }) => { d('S', [[9, 2], [15, 0], [22, 1], [28, 2]], 6, 5); s('K', 6, [1, 40], [1, 40], [2, 39], [3, 38], [3, 38], [4, 37], [4, 37], [5, 36], [5, 36], [6, 35], [6, 35], [6, 35]); },
    ({ r, d, a }) => { r('S', 1, 6, 40, 2); r('s', 1, 6, 40); r('#5a5468', 4, 10, 34); d('s', [[5, 7], [12, 7], [19, 7], [26, 7], [33, 7]]); r('#5a5468', 13, 8, 1, 9); r('#5a5468', 28, 8, 1, 9); d('s', [[10, 2], [16, 1], [29, 3]], 2); a(BITS.gemR, 12, 3); a(BITS.gemB, 24, 2); a(BITS.gemG, 31, 4); r('n', 17, 10, 8, 4); r('T', 18, 11, 6); },
    { f: [17, -5], t: [30, 2], n: [37, 9], p: [4, 13], x: [11, 31], color: 'K' }, mix({ rough: 1.9 }, drops(0.7, [BITS.gemR, BITS.gemB, BITS.gemG, 'S'], { vy: 90, life: 1.4 })));

  body('boulder', 38, 25, ({ e, s }) => { e('S', 18, 12, 16, 11); },
    ({ e, r, d }) => { e('s', 13, 7, 7, 3.4); d('#6f7488', [[4, 15], [8, 18], [14, 20], [20, 21], [26, 19], [30, 15]], 5, 2); d('#6f7488', [[24, 5], [28, 9], [6, 11], [19, 13]], 3, 2); for (const [x, y, w, h] of [[21, 3, 1, 3], [22, 6, 2, 1], [23, 7, 1, 3], [24, 10, 3, 1], [9, 13, 3, 1], [11, 14, 1, 3], [12, 17, 2, 1]]) r('K', x, y, w, h); d('g', [[27, 6], [31, 11], [5, 8]], 2); d('w', [[10, 6], [13, 5]], 2); },
    { f: [12, -5], t: [25, 2], n: [33, 12], p: [3, 17], x: [10, 27], color: 'S' }, mix({ rough: 2.6, soft: 0.4 }, drops(1.8, ['S', 's', 'K'], { size: 2 }), hops(0.3, 130)));

  body('backpack', 40, 23, ({ s, r }) => { r('g', 3, 1, 17, 6); s('n', 5, [6, 33], [4, 35], [3, 36], [2, 37], [2, 37], [2, 37], [2, 37], [2, 37], [2, 37], [2, 37], [2, 37], [2, 37], [2, 37], [2, 37], [3, 36], [4, 35], [6, 33]); },
    ({ r, d, e }) => { r('L', 4, 1, 15); r('G', 3, 5, 17, 2); r('N', 7, 1, 2, 6); r('N', 14, 1, 2, 6); r('T', 3, 7, 33, 5); r('N', 3, 12, 34); for (const x of [10, 26]) { r('D', x, 7, 3, 10); r('y', x, 12, 3, 3); r(INK, x + 1, 13); } r('N', 15, 15, 9, 5); r('t', 15, 15, 9); r('N', 5, 21, 29); e('K', 33, 17, 3, 3); r('S', 32, 15, 2); r('t', 1, 10, 2, 6); },
    { f: [22, -1], t: [11, 1], n: [36, 11], p: [2, 17], x: [10, 29], color: 'n' }, mix({ soft: 1.5 }, drops(0.6, [rows('.rr.', 'rwwr', 'rrrr', '.kk.'), rows('tttt', 'tTTt'), BONE], { vy: 100, life: 1.4 })));

  body('scroll', 50, 16, ({ r, s }) => { r('l', 5, 4, 40, 11); s('l', 1, [2, 9], [1, 10], [1, 10], [1, 10], [1, 10], [1, 10], [1, 10], [1, 10], [1, 10], [1, 10], [1, 10], [1, 10], [2, 9]); s('l', 1, [40, 47], [39, 48], [39, 48], [39, 48], [39, 48], [39, 48], [39, 48], [39, 48], [39, 48], [39, 48], [39, 48], [39, 48], [40, 47]); r('r', 3, 0, 6); r('r', 41, 0, 6); },
    ({ r, d }) => { r('e', 12, 4, 26); r('t', 11, 13, 28, 2); for (const x of [10, 38]) r('T', x, 2, 1, 11); d('T', [[4, 3], [6, 5], [4, 8], [42, 4], [45, 6], [43, 9]], 2); d('N', [[14, 6], [17, 6], [20, 7], [23, 8], [26, 7], [29, 6]], 2); r('r', 32, 5); r('r', 34, 5); r('r', 33, 6); r('r', 32, 7); r('r', 34, 7); d('N', [[14, 10], [21, 10], [25, 10]], 5); d('G', [[14, 8], [16, 8]]); r('t', 3, 13, 6); r('t', 41, 13, 6); },
    { f: [19, -2], t: [33, 3], n: [46, 7], p: [2, 10], x: [10, 39], color: 'l' }, { soft: 0.7, floaty: -120 });

  body('goblincart', 48, 23, ({ p, r }) => { p('n', [1, 8], [40, 5], [42, 18], [4, 21]); r('N', 7, 1, 2, 9); r('n', 38, 13, 9, 3); },
    ({ r, d, a }) => { for (const [y, w] of [[10, 37], [14, 37]]) for (let x = 0; x < w; x++) r('D', 3 + x, y - round(x * 0.07)); for (const [x, y] of [[13, 8], [24, 7], [33, 6]]) r('D', x, y, 1, 12); r('t', 3, 9, 9); r('g', 15, 10, 7, 6); d('G', [[15, 10], [21, 10], [15, 15], [21, 15], [18, 12]]); d('s', [[5, 12], [27, 8], [27, 16], [36, 7], [36, 15]]);
      a(rows('kkkkkkkkk', 'kdddddddk', 'kdwwwdddk', 'kdkwkdddk', 'kdwwwddk.', 'kddddddk.', 'kkkkkkkk.'), 8, 0); d('s', [[42, 12], [45, 12]], 1, 1); },
    { f: [25, 0], t: [36, 6], n: [44, 11], p: [3, 15], x: [12, 36], color: 'n' }, mix({ rough: 3 }, drops(1.4, ['n', 'N', BONE], { vy: 100 }), sways(6, 0.5, 1.6)));

  body('siegeram', 54, 30, ({ p, r }) => { p('n', [4, 8], [24, 0], [28, 0], [46, 8], [46, 10], [4, 10]); r('N', 6, 9, 3, 19); r('N', 41, 9, 3, 19); r('N', 3, 25, 44, 3); },
    ({ r, d }) => { r('t', 22, 1, 7); d('D', [[14, 5], [20, 3], [27, 2], [33, 4], [39, 6]], 1, 5); r('T', 5, 9, 41); r('D', 16, 10, 1, 9); r('D', 33, 10, 1, 9); r('D', 4, 27, 42); d('s', [[7, 11], [42, 11], [7, 25], [42, 25]]); },
    { f: [19, 13], t: [26, 0], n: [43, 22], p: [3, 25], x: [11, 38], color: 'n', over: (time) => { const f = flick(time, 5, 6); const x = [0, 1, 3, 5, 3, 1][f]; return [{ x: 5 + x, y: 19, img: remember('dgram', () => draw(48, 7, null, ({ r, a }) => { r(INK, 0, 1, 39, 5); r('T', 1, 2, 38, 3); r('t', 1, 2, 38); r('N', 1, 4, 38); r('S', 11, 1, 2, 5); r('S', 28, 1, 2, 5); a(rows('.kkkkkkk..', 'ktttkssssk', 'ktTtkksksk', 'ktktSSSSSk', 'kTTkSSSKSk', '.kkkSSSSk.', '....kkkk..'), 37, 0); })) }]; } },
    { rough: 1.6, grip: 0.8 });

  body('slimecube', 38, 24, ({ r }) => { r('g', 2, 2, 34, 21); r('g', 4, 1, 30); r('g', 1, 14, 36, 9); },
    ({ r, d, a }) => { r('#8ed96a', 3, 3, 32, 18); r('L', 4, 2, 28); r('L', 3, 3, 2, 12); r('#c9f5a0', 6, 4, 6, 2); r('#c9f5a0', 6, 7, 2, 3); r('G', 2, 21, 34); a(rows('.eee.', 'ekeke', 'eeeee', '.e.e.'), 26, 6); a(BONE, 25, 15); r('S', 6, 13, 7); r('n', 5, 12, 1, 3); r('n', 3, 13, 2); a(Sprites.coin, 7, 16); d('#b5ec8a', [[15, 18], [22, 4], [31, 13]], 2, 2); },
    { f: [14, 7], t: [18, 1], n: [32, 12], p: [2, 17], x: [10, 28], win: [13, 6, 11, 9, '#8ed96a'], color: 'g' }, mix({ soft: 3.4, sway: (car, t) => sin(t * 5) * (0.5 + car.speed * 1.4) }, drops(2.2, ['g', 'L'], { size: 2, fall: 200, life: 1.4 })));

  // Legs go behind it, knees up over the roof, two at a time.
  const leg = (r, from, knee, foot) => { for (const [c, w] of [[INK, 3], ['#7a69ad', 1]]) for (const [[x0, y0], [x1, y1]] of [[from, knee], [knee, foot]]) { const n = max(abs(x1 - x0), abs(y1 - y0)); for (let i = 0; i <= n; i++) r(c, round(x0 + ((x1 - x0) * i) / n) - (w >> 1), round(y0 + ((y1 - y0) * i) / n) - (w >> 1), w, w); } };
  body('spider', 48, 19, ({ e }) => { e('#54467d', 14, 9, 12.5, 7.5); e('#54467d', 36, 11, 8, 5.5); e('#54467d', 27, 11, 4, 3); },
    ({ r, e, d }) => { e('#7a69ad', 11, 5, 6, 2); e('#6b5b9c', 36, 9, 6, 3); d('#7a69ad', [[4, 9], [20, 7], [6, 13], [22, 11]], 2); r('r', 12, 8, 5); r('r', 13, 9, 3); r('r', 14, 10); r('r', 13, 11, 3); r('r', 12, 12, 5); r('w', 36, 8, 3, 3); r('w', 40, 9, 3, 3); r('k', 38, 9, 1, 2); r('k', 42, 10, 1, 2); d('r', [[33, 8], [34, 6], [38, 6]], 1, 1); r('w', 38, 15, 1, 2); r('w', 41, 15, 1, 2); },
    { f: [11, -4], t: [26, 7], n: [41, 12], p: [2, 10], x: [10, 34], color: '#54467d',
      behind: anim('legs', 4, 7, -9, -6, (f) => draw(66, 25, null, ({ r }) => { const up = (i) => ((f + i * 2) % 4 === 0 ? 3 : 0); leg(r, [32, 16], [6, 3], [2, 22 - up(0)]); leg(r, [34, 16], [15, 1], [10, 22 - up(1)]); leg(r, [36, 16], [47, 2], [56, 22 - up(1)]); leg(r, [38, 16], [56, 5], [63, 22 - up(0)]); })) },
    mix({ soft: 1.3, grip: 1.3 }, hops(0.5, 220), drops(0.7, ['w', 's'], { fall: 60, life: 1.6 })));

  body('carpet', 52, 14, ({ s }) => { s('r', 3, [2, 14], [1, 24], [1, 36], [1, 50], [2, 50], [8, 50], [18, 50], [30, 48]); },
    ({ r, d }) => { d('y', [[2, 5], [6, 5], [10, 5], [14, 6], [18, 6], [22, 6], [26, 7], [30, 7], [34, 7], [38, 7], [42, 7], [46, 7]], 2); d('b', [[4, 6], [12, 7], [20, 7], [28, 8], [36, 8], [44, 8]], 2, 1); r('d', 20, 9, 29); r('R', 3, 3, 10); r('R', 26, 5, 10); d('y', [[33, 9], [41, 9]], 2); },
    { f: [21, -2], t: [35, 5], n: [47, 7], p: [1, 6], x: [11, 40], color: 'r', low: 0,
      over: (time) => { const f = flick(time, 5, 4); return [{ x: -4, y: 4, img: remember(`dgtas${f}`, () => draw(6, 7, null, ({ r }) => { for (let i = 0; i < 3; i++) r(i % 2 ? 'Y' : 'y', [0, 1, 2, 1][(f + i) % 4], i * 2, 5); })) }, { x: 50, y: 6, img: remember(`dgtas2${f}`, () => draw(6, 5, null, ({ r }) => { for (let i = 0; i < 2; i++) r(i % 2 ? 'Y' : 'y', 0, i * 2, 3 + ((f + i) % 2)); })) }]; } },
    mix({ soft: 0.5, sway: (car, t) => sin(t * 2.2) * (1.4 + car.speed * 2) }, gives(0.9, [Sprites.star, 'y', 'h'], [4, 4, 40], { vy: 16, life: 1.1 })));

  // ==================== wheels ====================
  const near = (u, v, list, r) => list.some(([a, b]) => hypot(u - a, v - b) < r);
  const ringOf = (n, r, off = 0) => Array.from({ length: n }, (_, i) => [cos((i / n) * PI * 2 + off) * r, sin((i / n) * PI * 2 + off) * r]);
  wheel('shield', 11, (u, v, d) => (d > 4.5 ? 'S' : d < 1.5 ? (d < 0.8 ? 's' : 'S') : abs(v) < 1 && d < 4.5 ? 'r' : abs(u - 2.4) < 0.45 || abs(u + 2.4) < 0.45 ? 'N' : 'T'), { whole: true });
  wheel('millstone', 11, (u, v, d, a) => (d < 1 ? null : d < 1.9 ? 'K' : d > 4.7 ? 'S' : abs(sin(a * 4 + d * 0.25)) < 0.34 ? 'S' : 's'), { whole: true }, { gap: 90, colors: [tint('e'), tint('l')] });
  wheel('barrellid', 11, (u, v, d) => (d > 4.5 ? 'K' : abs(v) < 0.9 ? (abs(u) < 3.4 ? 'n' : 'S') : abs((u + 20) % 2.6) < 0.7 ? 'N' : 't'), { whole: true });
  wheel('waxseal', 11, (u, v, d, a) => (d > 4.7 + sin(a * 7) * 0.45 ? null : d > 3.5 ? 'd' : d > 2.9 ? 'R' : (abs(u) < 0.7 && abs(v) < 2.3) || (abs(v + 0.6) < 0.7 && abs(u) < 1.9) ? 'R' : 'r'), { whole: true });
  wheel('rope', 11, (u, v, d, a) => (d < 0.7 ? 'N' : (d % 1.7) < 0.5 ? 'N' : sin(a * 7 + d * 2) > 0.2 ? 'l' : 't'), { whole: true });
  // A six-cornered outline with the big triangle in the middle, and a twenty on it.
  const hexed = (u, v) => max(abs(v), abs(v) * 0.5 + abs(u) * 0.866);
  wheel('d20', 13, (u, v, d) => { const h = hexed(v, u); if (h > 5.3) return null; const tri = max(v - 2.2, -v * 0.5 + abs(u) * 0.866 - 2.2); return h > 4.6 ? 'V' : abs(tri) < 0.5 ? '#c8b2f2' : tri < 0 ? (near(u, v, [[0, -0.9], [0, 0.3], [0, 1.1]], 0.75) ? 'w' : 'v') : v > 2 ? 'V' : u > 0 ? '#7450bd' : '#a583e6'; }, { whole: true, r: 5 }, { gap: 1e9, bounce: 0.35 });
  wheel('skull', 11, (u, v, d) => (hypot(u * 0.95, v + 0.8) < 4.4 || (abs(u) < 2.4 && v > 0 && v < 4.6) ? (hypot(u - 1.8, v + 0.4) < 1.3 || hypot(u + 1.8, v + 0.4) < 1.3 ? 'k' : abs(u) < 0.6 && v > 1 && v < 2 ? 'k' : v > 3 && abs(abs(u) - 1) < 0.4 ? 'K' : v > 2.4 ? 's' : 'w') : null), { whole: true }, { gap: 1e9, bounce: 0.3 });
  wheel('rune', 11, (u, v, d, a) => (d > 4.8 ? 'K' : (abs(u) < 0.6 && abs(v) < 3) || (abs(u - v * 0.7 - 1.6) < 0.7 && v < 0 && v > -3) || (abs(u + v * 0.7 + 1.2) < 0.7 && v > 0 && v < 2.6 && u < 0) ? 'i' : near(u, v, ringOf(6, 4), 0.55) ? 'm' : sin(u * 3 + v * 2) > 0.7 ? '#6f7488' : 'S'), { whole: true }, { gap: 60, bit: () => ({ y: 3, vy: 30, life: 0.8, color: tint(pick(['i', 'm'])) }) });
  wheel('geode', 11, (u, v, d, a) => (d > 4.2 + sin(a * 4) * 0.4 ? 'S' : d > 3.4 ? '#6f7488' : d > 2.7 ? 'w' : d < 0.9 ? 'V' : sin(a * 7) > 0 ? (d > 1.8 ? '#c8b2f2' : 'v') : 'v'), { whole: true });
  wheel('vault', 11, (u, v, d, a) => (d > 4.7 ? 'K' : near(u, v, ringOf(8, 3.9), 0.6) ? 'K' : d > 3.1 ? 's' : d < 0.8 ? 'Y' : abs(sin(a * 1.5)) < 0.3 ? 'y' : d > 2.3 ? 'Y' : 'S'), { whole: true });

  // ==================== toppers ====================
  topper('torch', [4, 8, (f) => draw(9, 20, null, ({ r, a }) => { a([rows('....y....', '...yy....', '..yooy...', '..yohoy..', '.yohhoy..', '.oohhoo..', '..rooor..'), rows('.........', '....yy...', '...yoy...', '..yohoy..', '..yohhoy.', '.oohhoor.', '..rooor..'), rows('...y.....', '....y....', '...yoy...', '..yohoy..', '.yohhhoy.', '.rohhoor.', '..rooor..'), rows('.........', '...yy....', '...yoyy..', '..yohoy..', '.yohhoy..', '.oohhoor.', '..rooor..')][f], 0, 0); a(rows('.kkkkkkk.', '.kSsssSk.', '..kSSSk..', '..kknkk..', '...knk...', '...kNk...', '...knk...', '...kNk...', '...knk...', '...kkk...'), 0, 7); })],
    { tick: (car, dt, x, y) => chance(dt, 3 + car.speed * 6) && car.world.emit({ x, y: y + 16 * car.world.S, vx: car.v * 0.4, vy: 46, life: 0.7, color: tint(pick(['o', 'y', 'r'])), front: true }) });
  topper('knighthelm', rows('......rrr.....', '.....rrdrr....', '....rrd.kr....', '....kkkkk.....', '..kksssssSk...', '.kssssssSSSk..', '.kswsssssSSk..', 'kkkkkkkkkkSSk.', 'kKkkKkkKkkkSk.', 'kkkkkkkkkkSSk.', '.kssksskssSk..', '.kssksskssSk..', '..kssssssSk...', '..kkkkkkkkk...'));
  topper('strayarrow', rows('.....kk.kk....', '....kwwkrrk...', '....kwwkrrk...', '....kwwnrrk...', '....krrnwwk...', '....krrnwwk...', '.....kkNkk....', '......knk.....', '......kNk.....', '......knk.....', '......kNk.....', '......knk.....', '......kNk.....', '......knk.....'));
  topper('bedroll', rows('.kkkkkkkkkkkkk.', 'kbbbnnbbbbnnbBk', 'kwwbnNbbbbnNbBk', 'kwbwnNbbbbnNbBk', 'kwbwnNbbbbnNbBk', 'kwwbnNbbbbnNBBk', 'kBBBnNBBBBnNBBk', '.kkkkkkkkkkkkk.'));
  topper('jester', [4, 6, (f) => draw(21, 14, null, ({ a, r, d }) => { a(rows('.......kkkkkkk.......', '....kkkrrrkgggkkk....', '..kkrrrrrrkgggggGkk..', '.krrrrkrrrkgggkggGGk.', '.krrkk.krrkggk.kkgGk.', 'krrk...krrkggk...kgGk', 'kkk....krrkggk....kkk', '.......krrkggk.......', '......kkkkkkkkk......', '......kyhyyyyYk......', '......kkkkkkkkk......'), 0, 2); const sw = f % 2; for (const [x, y] of [[0, 9 + sw], [18, 10 - sw]]) { r('k', x, y - 1, 3, 3); r('y', x, y, 3, 2); r('h', x, y); } r(f === 0 ? 'h' : 'y', 9, 0, 3, 3); })]);
  topper('swordstone', [8, 5, (f) => draw(17, 20, null, ({ a, r }) => { a(rows('.......kkk.......', '.......kyk.......', '.......kNk.......', '.......knk.......', '...kkkkkkkkkkk...', '...kyyyhyyyyYk...', '...kkkkksSkkkk...', '......kwsSk......', '......kwsSk......', '......kwsSk......', '......kwsSk......', '..kkkkkkkkkkkk...', '.kssssKKKKSSSSk..', 'kssssssSSSSSSSSk.', 'ksgssSSSSSSKSSSk.', 'kSSSSSSKSSSSSgGk.', 'kkkkkkkkkkkkkkkk.'), 0, 3); if (f < 4) { r('w', 7, 9 + f); r('w', 7, 10 + f, 2, 1); } if (f === 5) { r('h', 12, 5, 1, 5); r('h', 10, 7, 5); r('w', 12, 7); } })]);
  topper('goblin', [6, 3, (f) => draw(19, 15, null, ({ a, r }) => { const up = f === 1 || f === 4 ? 0 : 1; a(rows('......kkkkkkk......', 'k...kkgggggggkk...k', 'kgkkggggggggggGkkgk', '.kggLgyygggyygGggk.', '..kkggyrkgkryggkk..', '....kgggGGGgggk....', '....kgkkkkkkkgk....', '....kkwgkwkgwkk....', '.....kggggggGk.....', '....kknnnnnnNkk....', '...kgknnyynnNkgk...', '...kkknnnnnnNkkk...', '.....kkkkkkkkk.....'), 0, up); if (f === 5) r('G', 5, 4 + up, 9); })]);
  // Rolls when it feels like it, and every now and then gets the good one.
  topper('natural20', (m) => {
    const turn = (m.time * (0.55 + m.speed * 0.6)) % 6;
    const n = floor(turn);
    const rolling = turn % 1 < 0.45;
    const face = rolling ? floor(m.time * 14) % 4 : 4 + n;
    return remember(`dgd20${face}`, () => draw(17, 18, null, ({ a, r }) => {
      const crit = face === 6;
      a(rows('.......kkk.......', '.....kkrrrkk.....', '...kkRRrrrrrkk...', '.kkRRRrkrkrrrrkk.', 'kRRRRrkrrrkrrrddk', 'kRRRrkrrrrrkrrddk', 'kRRrkrrrrrrrkrddk', 'kRrkrrrrrrrrrkrdk', 'kRkrrrrrrrrrrrkdk', 'kkkkkkkkkkkkkkkkk', 'kdddkdddddddkdddk', '.kddkdddddddkddk.', '..kddkdddddkddk..', '...kddkdddkddk...', '....kkdkdkdkk....', '......kkkkk......'), 0, rolling ? face % 2 : 2);
      const t = Sprites.text(rolling ? ['7', '13', '4', '18'][face] : ['3', '11', '20', '1', '16', '8'][n], crit ? '#fff3b8' : '#ffffff');
      a(t, 8 - (t.width >> 1), (rolling ? face % 2 : 2) + 4);
      if (crit) for (const [x, y] of [[1, 1], [15, 1], [0, 4], [16, 4]]) r('y', x, y, 1, 2);
    }));
  });
  topper('gargoyle', [9, 2, (f) => draw(19, 15, null, ({ a, r }) => { a(rows('kk...kk....kk...kk.', 'kSkk.kSkkkkSk.kkSk.', 'kSSkkkSsssSSkkkSSk.', 'kSsSkkssssSSkkSSSk.', '.kSsSkkskksSkSSSk..', '..kSSkssssSSkSSk...', '...kkkskkkSkkkk....', '....kkswswSkk......', '...kSsssssSSSk.....', '..kSssSssSSSSSk....', '..kSsskSSkSSSSk....', '..kSskkSSkkSSSk....', '.kkkkkkkkkkkkkkk...', '.kssssssssssSSSk...', '.kkkkkkkkkkkkkkk...'), 0, 0); if (f === 7) { r('r', 7, 4); r('r', 9, 4); } })]);
  topper('spellbook', [10, 6, (f) => draw(21, 18, null, ({ a, r, d }) => {
    a(rows('.kkkkkkkk...kkkkkkkk.', 'kveeeeeeekkkeeeeeeevk', 'kvekkekkeeekeekkkkeev', 'kveeeeeeeekeeeeeeeevk', 'kvekkkkekeekekvvvkeVk', 'kveeeeeeeekeekvkekeVk', 'kvekkekkeeekekvvvkeVk', 'kveeeeeeeekeeeeeeeeVk', 'kvvvvvvvvkkkvvvvvvVVk', '.kkkkkkkk.k.kkkkkkkk.'), 0, 8);
    if (f > 5) { const k = f - 6; const x = [15, 11, 7, 3][k]; r(INK, x, 3 + (k === 0 || k === 3 ? 3 : 0), 1, 7); r('w', x + (k < 2 ? 1 : -1), 4 + (k === 0 || k === 3 ? 3 : 0), 1, 6); r('e', x + (k < 2 ? 2 : -2), 5 + (k === 0 || k === 3 ? 3 : 0), 1, 5); }
    d(['i', 'p', 'y'][f % 3], [[5 + (f % 4) * 3, 5 - (f % 5)], [14 - (f % 3) * 2, 1 + (f % 4)]]);
  })], { tick: (car, dt, x, y) => chance(dt, 0.8 + car.speed * 3) && car.world.emit({ x: x + (random() * 12 - 6) * car.world.S, y: y + 10 * car.world.S, vx: car.v * 0.5, vy: 34, life: 1.2, color: tint(pick(['i', 'p', 'y', 'v'])), front: true }) });

  // ==================== exhausts ====================
  exhaust('healing', rows('.....kkkk.', 'kkkkkrrrrk', 'kttkkrhrrk', 'kTtkrrrrrk', 'kttkkrrrdk', 'kkkkkrrddk', '.....kkkk.'), [1.8, 9], [rows('.k.k.', 'krkrk', 'krrrk', '.krk.', '..k..'), 'r', 'R', 'p'], { push: [16, 40], up: [40, 36], life: 1.3 });
  exhaust('bellows', rows('...kkkkkk.', '.kknnnnnnk', 'kSkkDDDDkk', 'SSSkddddDk', 'kSkkDDDDkk', '.kknnnnnnk', '...kkkkkk.'), [2, 9], [BITS.puff, rows('.www', 'wwws', '.ws.')], { push: [70, 90], up: [0, 24], life: 0.9, grow: 1, alpha: 0.8 });
  exhaust('quiver', rows('rr.......', 'wwrkkkkkk', 'rrkknnynk', 'wwrwnnynk', 'rrkknnyNk', 'wwrkkkkkk', 'rr.......'), [0.6, 4.2], [rows('.k......', 'kkkttttr', '.k.....w'), rows('.k......', 'kkkttttb', '.k.....w')], { push: [130, 90], up: [30, 50], fall: 160, life: 1.2, front: true });
  exhaust('drinkinghorn', rows('kkk.......', 'kwykkkk...', 'kwyeeeeek.', 'kwyelllekk', 'kwykllllek', 'kkk.kkllek', '.....kkek.', '.......k..'), [2.6, 12], ['y', 'u', rows('.ww.', 'wwww', '.wh.'), 'w'], { push: [20, 40], up: [40, 50], fall: 430, life: 1 });
  exhaust('drain', rows('.kkkkkkkk', 'kSSSSSSSk', 'kkSkkkkSk', 'ggkKkKkSk', 'LgkKkKkSk', 'ggkKkKkSk', 'kkSkkkkSk', 'kSSSSSSSk', '.kkkkkkkk'), [4, 17], [rows('.g.', 'gLg', 'gGg'), 'g', 'L', BITS.bubble], { push: [16, 30], up: [0, 20], fall: 420, life: 1 });
  exhaust('staff', rows('.kkk......', 'kiCik.....', 'kCwCkkkkkk', 'kiCiknnnnn', '.kkkkkkkkk'), [4, 20], [Sprites.star, 'i', 'v', 'p', rows('.i.', 'iCi', '.i.')], { push: [40, 80], up: [10, 60], life: 1, front: true });
  const rat = [rows('.......ss.', '..SSSSSSkS', 'pSSSSSSSSp', 'p.S.S.S.S.'), rows('p......ss.', 'p.SSSSSSkS', '.SSSSSSSSp', '..S..SS..S')];
  exhaust('rathole', rows('kkkkkkkkk', 'ktTTTTTTk', 'kTkkkkTTk', 'kkkkkkkTk', 'kkyky.kTk', 'kkkkkkkTk', 'kkkkkkkTk', 'kkkkkkkkk'), [0.35, 2.4], rat, { push: [50, 50], up: [0, 1], fall: 0, life: 1.9, flip: rat, front: true }, null);
  exhaust('urn', rows('kkk......', 'kykkkkk..', '.kkooDok.', '..kookoOk', '..kokooOk', '.kkooDok.', 'kykkkkk..', 'kkk......'), [0.9, 5], [rows('.iii.', 'iCkCk', 'iCCCC', '.iCi.', '..i..'), 'i', 'C'], { push: [14, 40], up: [30, 40], life: 1.6, alpha: 0.8 });
  exhaust('forge', rows('.kkkkkkkk', 'kSSkSSkSk', 'kkkkkkkkk', 'oykSkSSkk', 'hoykkkkkk', 'oyokSSkSk', 'kkkkkkkkk', 'kSSkSSkSk', '.kkkkkkkk'), [4, 18], ['o', 'y', 'h', ART.spark, 'r'], { push: [40, 80], up: [50, 90], fall: 380, life: 0.8, front: true });
  exhaust('bottomless', rows('kk.kkkkk.', 'kDkvvvvvk', 'kkyvvvvvk', 'kkkyvhvVk', 'kkkyvvvVk', 'kkyvvvVVk', 'kDkvvvVVk', 'kk.kkkkk.'), [0.7, 4.4], [rows('t...t', 'ttttt', 't...t', 'ttttt', 't...t'), rows('rrr..', '.rr..', '.rrrr', '.rrrr', 'kkkkk'), BITS.fish, rows('.gg..', 'rrrr.', 'rwrr.', 'rrrd.', '.rd..'), rows('yyyy.', 'y..yk', 'yyyy.', '.y...', '.yy..'), BONE], { push: [30, 70], up: [90, 80], fall: 420, life: 1.5, front: true });

  // ==================== trails ====================
  trail('route', 9, [rows('dddd', 'rrrr'), rows('dddd', 'rrrr'), rows('dddd', 'rrrr'), rows('dddd', 'rrrr'), rows('rr..rr', '.rrrr.', '.rrrr.', 'rr..rr')], { life: 2.4, icon: [rows('....................rr..rr', '.....................rrrr.', 'rrrr..rrrr..rrrr.....rrrr.', 'rrrr..rrrr..rrrr....rr..rr')] });
  trail('cobbles', 6, [rows('.sss.', 'sSSSk', 'kkkkk'), rows('.SSS.', 'SsSSk', 'kkkkk'), rows('.sSS.', 'sSSSk', 'kkkkk')], { life: 2.4 });
  trail('pages', 18, [edge(rows('.eeeee', 'eeSSee', 'eeeeee', 'eSSSe.', 'eeeee.')), edge(rows('eeee.', 'eSSee', 'eeeee', 'eeSSe', '.eeee'))], { at: [4, 8], up: [30, 40], drift: [-20, 40], fall: 44, life: 2 });
  ART.dice = [rows('kkkkkkk', 'kwwwwwk', 'kwwwwwk', 'kwwrwwk', 'kwwwwwk', 'kwwwwsk', 'kkkkkkk'), rows('kkkkkkk', 'krrrrrk', 'krwrrrk', 'krrrrrk', 'krrrwrk', 'krrrrdk', 'kkkkkkk'), rows('kkkkkkk', 'kvwvwvk', 'kvvvvvk', 'kvvwvvk', 'kvvvvvk', 'kvwvwVk', 'kkkkkkk')];
  trail('dice', 17, ART.dice, { up: [100, 60], fall: 420, life: 1.8, front: true });
  trail('bones', 20, [edge(BONE), edge(rows('w.w..', 'www..', '.ww..', '..www', '..w.w')), edge(rows('.www.', 'wkwkw', 'wwwww', '.w.w.'))], { life: 2.4 });
  const fire = [rows('..y..', '.yoy.', '.oho.', '.ror.', '.kkk.', '..n..', '..n..', '..N..', '..n..'), rows('.y...', '.yoy.', '.oho.', '.ror.', '.kkk.', '..n..', '..n..', '..N..', '..n..')];
  trail('torches', 32, [fire[0]], { life: 2.6, flip: fire });
  const reach = [rows('g.g.g.', 'g.g.g.', 'gggggg', '.gggGg', '..gGG.', '..gGG.', '..gGG.'), rows('......', '.g.g.g', '.ggggg', 'gggGg.', '..gGG.', '..gGG.', '..gGG.')];
  trail('hands', 25, [edge(reach[0])], { life: 2, flip: reach.map(edge) });
  function edge(img) { return Sprites.tools.edged(img); }
  trail('spikes', 11, [rows('..s..', '..s..', '.sSs.', '.sSs.', 'sSSSs', 'kkkkk'), rows('..w..', '..s..', '.wSs.', '.sSs.', 'sSSSs', 'kkkkk')], { up: [70, 0], fall: 900, life: 1.4 });
  // Knight, wizard, thief and the one who came for the snacks. They line up in that order.
  const hero = (look) => [0, 1].map((f) => edge(rows(...look, ...(f ? ['.k..k.', 'k....k'] : ['..kk..', '..kk..']).map((l) => l.replaceAll('k', 'N')))));
  const PARTY = [
    hero(['..r...', '.ssss.', '.skkk.', '.ssss.', 'sbbbbs', 'sbbbbs', '.bbbb.']),
    hero(['..vv..', '.vvvv.', 'vvvvvv', '.lklk.', '.wwww.', 'vvwwvv', '.vvvv.']),
    hero(['......', '.GGGG.', '.Glll.', '.Gklk.', 'GGGGGG', '.GnnG.', '.GGGG.']),
    hero(['......', '......', '.oooo.', '.lklk.', 'oooooo', 'TooooT', '.TTTT.']),
  ];
  Parts.trail['trail.party'] = {
    gap: 1e9, icon: [draw(38, 12, null, ({ a }) => PARTY.forEach((p, i) => a(p[0], i * 10, 0)))],
    draw(car) {
      const { world } = car;
      const { S, unit, time } = world;
      const way = car.v < 0 ? -1 : 1;
      const moving = Math.abs(car.v) > 8;
      PARTY.forEach((frames, i) => {
        const img = frames[moving ? floor(time * 7 + i) % 2 : 0];
        const lag = 11 * (i + 1) + 2 + Math.min(10, Math.abs(car.v) * 0.03) * (i + 1) * 0.35;
        const x = way > 0 ? car.x - lag * S : car.x + car.w + (lag - img.width) * S;
        const up = moving ? round(abs(sin(time * 7 + i * 1.3)) * (1.2 + car.speed * 2)) : 0;
        world.stamp(img, world.snap(x), world.cv.height - (img.height + up) * unit);
      });
    },
  };
  followers('babyslimes', [rows('.........', '...LLL...', '..Lggggg.', '.LgkgkggG', '.gggggggG', '.GGGGGGG.'), rows('...LLL...', '..LggggG.', '..gkgkgG.', '..gggggG.', '..gggggG.', '..GGGGG..')], 4, 11, 4);

  // ==================== horns ====================
  horn('diceroll', 'CLACKETY CLACK', rows('..kkkkk......', '.kwwwwsk.....', 'kwkwwkwsk....', 'kwwwwwwskkkk.', 'kwwkwwwskrrrk', 'kwwwwwwkrrwrk', 'kwkwwkkrrrrdk', '.kwwwwskrwrdk', '..kkkkk.krrdk', '.........kkk.'));
  horn('creak', 'CREEEEAK', rows('.kkkkkkkkkk.', 'kNNNNNNNNNNk', 'kNkkkkkTTtNk', 'kNkkkkktTtNk', 'kNkyykktSSNk', 'kNkkkkktTtNk', 'kNkkkkktTyNk', 'kNkkkkktTtNk', 'kNkkkkktSSNk', 'kNkkkkkTTtNk', 'kkkkkkkkkkkk'));
  horn('swords', 'CLANG CLING', rows('kk.........kk', 'kwk.......kwk', '.kwsk...kswk.', '..kwsk.kswk..', '...kwskswk...', '....kwswk....', '...kswkwsk...', 'k.kswk.kwsk.k', 'kykwk...kwkyk', '.kykk...kkyk.', 'knkyk...kyknk', 'kk.kk...kk.kk'));
  horn('bowshot', 'TWANG THUNK', rows('..kkk........', '.kwknkk......', '.kw.knnkk....', 'kw....knnk...', 'kw.....kNnk..', 'kttttttttttkS', 'kw.....kNnk..', 'kw....knnk...', '.kw.knnkk....', '.kwknkk......', '..kkk........'));
  horn('gulp', 'GLUG GLUG', rows('....kkkk...', '....kTTk...', '....kkkk...', '....kCCk...', '...kkCCkk..', '..kCCCCCCk.', '.kpppppppPk', '.kpwppppPPk', '.kppppppPPk', '..kppppPPk.', '...kkkkkk..'));
  horn('angrygoblin', 'GRAGH! BLAH!', rows('.....kkkkk.....', 'kk.kkgggggkk.kk', 'kgkggggggggGkgk', '.kgkkkggGkkkgk.', '..kgyykgkyygk..', '..kggrkgkrGgk..', '..kgggGGGgGgk..', '..kgkkkkkkkgk..', '..kgkwkkkwkgk..', '...kgkkrrkGk...', '....kkkkkkk....'));
  horn('hurdygurdy', 'WHEEE DRONE', rows('...........kk.', '.kkkkk....kSSk', 'kTttttkkkkkSk.', 'kTtNttttttkk..', 'ktNtNtkSkttnnk', 'ktNtNtkSkttnnk', 'kTtNttttttkk..', 'kTTttTkekekek.', '.kkkkkkkkkkkk.'));
  horn('cheers', 'CLINK! CHEERS!', rows('..y..y..y....', '.wwww...wwww.', 'wwwwwwkwwwwww', '.kyyykkkyyyk.', 'kkyhykkkyhykk', 'k.yyyk.kyyy.k', 'kkyyyk.kyyykk', '.kyyyk.kyyyk.', '.kYYYk.kYYYk.', '.kkkkk.kkkkk.'));
  horn('rattle', 'CLICKITY CLACK', rows('..kkkkkk...', '.kwwwwwwk..', 'kwwwwwwwwk.', 'kwkkwwkkwk.', 'kwkkwwkkwk.', 'kwwwkkwwsk.', '.kwwwwwsk..', '..kwkwkk.kk', '..kkkkkkkwk', 'kkwwwwwwwwk', '.kkkkkkkkk.'));
  horn('anvil', 'CLANG CLANG', rows('........kkkk.', '...y...kSSSk.', '..y.y.kkSSSkn', '.......kkkknn', 'kkkkkkkkkkkk.', 'kssssssssssSk', '.kkkSSSSSSkk.', '....kSSSSk...', '....kSSSSk...', '..kkSSSSSSkk.', '..kSSSSSSSSk.', '..kkkkkkkkkk.'));
})();
