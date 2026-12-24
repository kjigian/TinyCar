// The winter holiday parts. They only drop in their season (SEASONS in shared/items.js), but they're yours for good.
(() => {
  const { body, habits, mix, rows, draw, remember, flick, wheel, topper, exhaust, trail, followers, horn, tint, ART, INK } = More;
  const { drops, gives, hops, sways } = habits;
  const { sin, cos, abs, hypot, round, floor, random, PI } = Math;
  const any = (list) => list[floor(random() * list.length)];
  const parcels = [['r', 'g'], ['b', 'w'], ['m', 'y'], ['v', 'p']].map(([a, b]) => rows(...['.x.x.', 'aaxaa', 'xxxxx', 'aaxaa', 'aaxaa'].map((l) => l.replaceAll('x', '#').replaceAll('a', a).replaceAll('#', b))));
  const cane = rows('.rw.', 'w..r', '...w', '...r', '...w', '...r');

  // ==================== bodies ====================
  body('firtree', 38, 25, ({ s, r }) => {
    s('G', 1, [18, 19], [17, 20], [16, 21], [15, 22], [13, 24], [12, 25]);
    s('G', 6, [15, 22], [14, 23], [12, 25], [10, 27], [8, 29], [7, 30]);
    s('G', 11, [12, 25], [11, 26], [9, 28], [7, 30], [5, 32], [4, 33], [3, 34], [2, 35], [1, 36], [1, 36]);
    r('n', 14, 20, 10, 4);
  }, ({ d, r }) => { d('g', [[16, 4], [13, 9], [20, 8], [8, 14], [27, 16], [5, 18], [30, 18]], 3); r('N', 14, 22, 10, 2); },
  { f: [15, 13], t: [18, 0], n: [31, 17], x: [9, 28], p: [2, 20], win: [14, 13, 10, 6, '#1d3f24'], color: 'G',
    over: (time) => { const f = flick(time, 2.5, 3); return [{ x: 3, y: 5, img: remember(`fir${f}`, () => draw(32, 16, null, ({ d }) => [['r', [[15, 0], [7, 11], [25, 13]]], ['y', [[11, 5], [21, 6], [2, 14]]], ['i', [[18, 3], [27, 11], [9, 13]]]].forEach(([c, at], i) => d(i === f ? 'w' : c, at, 2, 2)))) }]; } },
  drops(1, ['g', 'G']));

  body('gingerbread', 40, 23, ({ s, r }) => { r('n', 4, 9, 32, 13); s('w', 1, [17, 22], [15, 24], [12, 27], [10, 29], [7, 32], [5, 34], [2, 37], [1, 38], [0, 39]); r('N', 28, 0, 5, 6); },
    ({ r, d }) => { d('N', [[13, 5], [19, 3], [24, 5], [8, 7], [29, 7]], 3); d('r', [[17, 6], [5, 8]], 2, 2); d('g', [[11, 8], [28, 9]], 2, 2); d('y', [[22, 7]], 2, 2); for (let x = 5; x < 36; x += 4) r('w', x, 19, 2); r('w', 28, 0, 5, 2); r('r', 25, 12, 6, 8); r('w', 26, 13, 4); r('y', 29, 16); r('w', 12, 11, 9); r('w', 12, 17, 9); },
    { f: [12, 11], t: [19, 1], n: [34, 14], x: [9, 30], p: [4, 18], win: [13, 12, 7, 5, '#ffd23f'], color: 'n' }, mix({ rough: 1.3 }, drops(1.6, ['n', 'N', 'w', 'r'], { size: 2 })));

  body('snowplow', 50, 19, ({ r, s }) => { r('o', 1, 7, 20, 11); r('o', 21, 2, 13, 16); r('o', 34, 9, 6, 9); s('s', 5, [45, 47], [44, 46], [43, 45], [43, 45], [42, 44], [42, 44], [42, 44], [43, 45], [43, 45], [44, 47], [45, 48], [46, 49], [46, 49]); r('K', 38, 13, 5, 2); },
    ({ r, d }) => { r('O', 2, 14, 37, 3); r('w', 3, 5, 16, 4); d('w', [[6, 4], [12, 4]], 4); d('c', [[4, 8], [10, 8], [15, 8]], 2); r('h', 37, 11, 2, 2); d(INK, [[3, 11], [9, 11], [15, 11]], 3, 2); },
    { f: [23, 3], t: [27, 2], n: [36, 10], x: [9, 33], p: [1, 15], arch: 1, win: [23, 4, 9, 5], color: 'o', over: beacon() },
    { rough: 1.2, tick: (car, dt, v) => v > 40 && !car.airborne && random() < dt * v * 0.09 && car.world.emit({ x: car.x + 47 * car.world.S, y: 2, vx: car.v + 40 + random() * 120, vy: 60 + random() * 120, fall: 460, size: 1 + floor(random() * 2), life: 0.8, color: tint(any(['w', 'C', 'w', 'c'])), front: true }) });
  function beacon() {
    return (time) => { const f = flick(time, 6, 2); return [{ x: 25, y: -1, img: remember(`plow${f}`, () => draw(5, 3, null, ({ r }) => { r(INK, 0, 0, 5, 3); r(f ? 'y' : 'Y', 1, 1, 3, 2); })) }]; };
  }

  body('giftsack', 36, 20, ({ s, a, r }) => { r('b', 4, 2, 9, 7); r('m', 24, 1, 8, 8); s('r', 7, [2, 33], [3, 32], [4, 31], [3, 32], [2, 33], [1, 34], [0, 35], [0, 35], [0, 35], [0, 35], [1, 34], [2, 33], [4, 31]); },
    ({ r, d }) => { r('w', 2, 7, 32, 2); r('y', 4, 10, 28); r('d', 3, 17, 29, 2); r('R', 4, 12, 2, 4); r('y', 8, 2, 2, 5); r('r', 27, 1, 2, 6); d('d', [[12, 13], [22, 14]], 1, 4); r('n', 17, 10, 2, 3); },
    { f: [14, 0], t: [28, 1], n: [28, 13], x: [9, 26], p: [2, 15], color: 'r' }, mix({ soft: 1.7 }, drops(0.8, parcels, { vy: 110, life: 1.6 })));

  body('reindeer', 50, 24, ({ e, s, r }) => {
    e('n', 17, 15, 15, 6);
    s('n', 6, [35, 40], [34, 42], [34, 44], [34, 47], [33, 48], [32, 48], [30, 46], [28, 40], [27, 38], [26, 36]);
    for (const [x, y, w, h] of [[34, 0, 2, 7], [31, 1, 4, 2], [31, 0, 2, 3], [39, 0, 2, 7], [40, 2, 4, 2], [43, 0, 2, 4]]) r('T', x, y, w, h);
    r('N', 0, 11, 4, 3); r('N', 7, 18, 4, 6); r('N', 25, 18, 4, 6);
  }, ({ r, d }) => { r('t', 9, 19, 16); r('T', 8, 10, 14); r(INK, 40, 8, 1, 2); r('D', 46, 10, 3, 2); r('p', 41, 12, 2); r('r', 27, 14, 9, 2); d('y', [[28, 16], [32, 16]], 2, 2); r('w', 0, 11, 2, 2); r('r', 12, 9, 12, 5); r('y', 12, 13, 12); },
  { f: [14, 5], t: [18, 4], n: [38, 10], x: [9, 27], p: [2, 17], color: 'n' }, mix({ soft: 1.3, grip: 1.2 }, hops(0.6, 330), { tick: (car) => car.airborne && random() < 0.35 && car.world.emit({ x: car.x + random() * car.w, y: car.y + 4, vx: car.v * 0.4, vy: -20, life: 0.8, art: random() < 0.5 ? Sprites.star : ART.flake }) }));

  // ==================== wheels ====================
  wheel('baubles', 11, (u, v, d, a, x, y) => (d > 4.8 ? 'd' : hypot(x - 3, y - 3) < 1.3 ? 'w' : abs(v) < 1 ? 'y' : abs(abs(v) - 2.4) < 0.5 ? 'R' : 'r'));
  wheel('wreath', 13, (u, v, d, a) => (d > 5.6 || d < 2.4 ? null : hypot(u, v - 4.2) < 1.7 ? 'r' : near(u, v, 5, 4) ? 'r' : sin(a * 9 + d * 2) > 0 ? 'g' : 'G'), { whole: true, r: 5 }, { gap: 130, bit: () => ({ y: 3, vy: 40, fall: 260, life: 0.9, color: tint(any(['g', 'G', 'r'])) }) });
  function near(u, v, n, r) { for (let i = 0; i < n; i++) if (hypot(u - cos((i / n) * PI * 2 - 0.3) * r, v - sin((i / n) * PI * 2 - 0.3) * r) < 0.7) return true; return false; }

  // ==================== toppers ====================
  topper('fluffyhat', rows('.....kkkk....', '...kkrrrrkk..', '..krrrrrrrrk.', '..krRrrrrrrk.', '.krRrrrrkkdrk', '.krrrrrrk.kkk', 'kkkkkkkkkkwwk', 'kwwwwwwwwkwwk', 'kwswswswwkkk.', 'kkkkkkkkkk...'));
  topper('treestar', [6, 5, (f) => draw(17, 17, null, ({ r, a }) => {
    if (f % 2) for (const [x, y, w, h] of [[8, 0, 1, 2], [0, 7, 2, 1], [15, 7, 2, 1], [2, 2, 1, 1], [14, 2, 1, 1]]) r('h', x, y, w, h);
    a(rows('.....k.....', '....kyk....', '....kyk....', '.kkkyhykkk.', 'kyyyhhhyyyk', '.kyyhhhyyk.', '..kyyyyyk..', '..kyykyyk..', '.kyykGkyyk.', '.kkk.G.kkk.', '....GGG....'), 3, 6 - (f < 3 ? 1 : 0) + 0);
  })], { tick: (car, dt, x, y) => random() < dt * (1 + car.speed * 6) && car.world.emit({ x: x + (random() * 10 - 5) * car.world.S, y: y + 10 * car.world.S, vx: car.v * 0.6, vy: 20, life: 0.8, art: Sprites.star, front: true }) });
  topper('mistletoe', rows('.....S.....', '.....S.....', '....rrr....', '..kkrdrkk..', '.kggkrkggk.', 'kgGgkGkgGgk', 'kGggkGkggGk', 'kgGkwkwkGgk', '.kk.kwk.kk.', '....kkk....'), { tick: (car, dt, x, y) => random() < dt * 0.9 && car.world.emit({ x: x - 2 * car.world.S, y: y + 4 * car.world.S, vx: car.v * 0.5, vy: 36, life: 1.3, art: ART.heart, front: true }) });
  topper('stringlights', [4, (m) => 3 + m.speed * 8, (f) => draw(39, 16, null, ({ r }) => {
    r(INK, 0, 0, 2, 16); r(INK, 37, 0, 2, 16); r('n', 0, 1, 1, 14); r('n', 37, 1, 1, 14); r('y', 0, 0, 2); r('y', 37, 0, 2);
    for (let x = 2; x < 37; x++) { const y = 1 + round(6 * (1 - ((x - 19) / 17.5) ** 2)); r(INK, x, y); }
    [5, 11, 17, 23, 29, 34].forEach((x, i) => { const y = 2 + round(6 * (1 - ((x - 18.5) / 17.5) ** 2)); const on = (i + f) % 4 !== 0; const c = ['r', 'y', 'g', 'i', 'p', 'o'][i]; if (on) r(c === 'y' ? 'h' : 'w', x - 1, y + 1, 4, 2); r(on ? c : 'K', x, y, 2, 4); r(on ? 'w' : 'S', x, y + 1); });
  })]);

  // ==================== exhausts ====================
  exhaust('fireplace', rows('kkkkkkkkk', 'keeeeeeek', 'kkkkkkkkk', 'krdkkkrdk', 'kdkoykkrk', 'krkyhokdk', 'kdkoyokrk', 'kkkkkkkkk'), [2, 8], [More.BITS.puff, 'o', 'y'], { push: [6, 20], up: [50, 30], life: 1.2, from: 5 });
  exhaust('giftlauncher', rows('kkkk.....', 'krwkkkkkk', 'kwrgggggk', 'krwgLgggk', 'kwrgggggk', 'krwkkkkkk', 'kkkk.....'), [0.5, 3.4], parcels, { push: [50, 90], up: [120, 70], fall: 480, life: 1.6, front: true });

  // ==================== trails ====================
  trail('candycanes', 15, [cane, rows('.gw.', 'w..g', '...w', '...g', '...w', '...g')], { life: 2.4 });
  trail('sleightracks', 3, ['c'], { life: 2.4, size: 1, icon: [rows('cccccc', '......', 'cccccc')] }, (car, x) => { if (random() < 0.3) car.world.emit({ x, y: 2, vx: -20, vy: 30 + random() * 50, fall: 200, life: 0.6, color: '#ffffff' }); });
  trail('parcels', 22, parcels, { up: [90, 40], fall: 460, life: 2, front: true });
  followers('toysoldiers', [rows('.KKK.', '.KKK.', '.lll.', 'rrwrr', 'lrrrl', '.bbb.', '.b.b.', '.k.k.'), rows('.KKK.', '.KKK.', '.lll.', 'rrwrr', 'lrrrl', '.bbb.', '.b.b.', 'k...k')], 5, 8, 1);

  // ==================== horns ====================
  const run = (n, make) => Array.from({ length: n }, (_, i) => make(i));
  horn('jingle', 'JINGLE JINGLE', run(12, (i) => [i * 0.075, 0.07, 3100 + (i % 3) * 330, 3060 + (i % 3) * 330, 'i', 0.04]).concat(run(12, (i) => [i * 0.075, 0.05, 4700, 4650, 't', 0.02])), rows('..rrr.rrr..', '...rrdrr...', '..kkkdkkk..', '.kyhykyhyk.', 'kyhyykyhyyk', 'kyyyykyyyyk', 'kyykkkykkyk', '.kykyykyyk.', '..kkk.kkk..'));
  horn('hoho', 'HO HO HO', [0, 0.3, 0.6].flatMap((t) => [[t, 0.2, 165, 125, 's', 0.06], [t, 0.2, 330, 250, 't', 0.05]]), rows('...kkkkk...', '..krrrrrkk.', '.krrrrrrkwk', 'kwwwwwwwwkk', 'kllkllkllk.', 'klwwwwwwlk.', 'kwwkkkkwwk.', 'kwwkrrkwwk.', '.kwwwwwwk..', '..kwwwwk...', '...kkkk....'));
  // Jingle Bells, 1857.
  const G = { c: 523, d: 587, e: 659, f: 698, g: 784 };
  horn('carol', 'FA LA LA LA LA', [['e', 0, 1], ['e', 1, 1], ['e', 2, 2], ['e', 4, 1], ['e', 5, 1], ['e', 6, 2], ['e', 8, 1], ['g', 9, 1], ['c', 10, 1.5], ['d', 11.5, 0.5], ['e', 12, 3]].flatMap(([n, at, len]) => [[at * 0.15, len * 0.14, G[n], G[n], 't', 0.06], [at * 0.15, len * 0.14, G[n] * 0.75, G[n] * 0.75, 'i', 0.035]]), rows('.rrr...ggg.', '.kkk...kkk.', '.lll...lll.', '.lkl...lkl.', 'rrwrr.ggwgg', 'rwwwr.gwwwg', 'rrrrr.ggggg', 'rrrrr.ggggg', '.b.b...n.n.'));

  // What a daily present looks like on its way down.
  More.present = () => remember('daily-present', () => draw(16, 15, null, ({ r, d }) => { r(INK, 0, 3, 16, 12); r('r', 1, 4, 14, 10); r('d', 1, 12, 14, 2); r('R', 1, 4, 14); d('w', [[3, 6], [12, 7], [4, 10], [11, 11]]); r('g', 7, 4, 2, 10); r('g', 1, 8, 14, 2); r(INK, 3, 0, 10, 4); r('g', 4, 1, 3, 2); r('g', 9, 1, 3, 2); r('L', 7, 2, 2, 2); }));
})();
