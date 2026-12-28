// Sixty everyday parts about video games. Names, rarities and notes are in shared/more.js.
(() => {
  const { body, habits, mix, rows, draw, remember, flick, wheel, topper, exhaust, trail, followers, horn, tint, ART, BITS, INK, pick, chance } = More;
  const { drops, gives, hops, sways } = habits;
  const { sin, cos, abs, hypot, round, floor, max, random, PI } = Math;
  const HEART = rows('.kk.kk.', 'krrkrrk', 'krwrrrk', 'krrrrdk', '.krrdk.', '..krk..', '...k...');
  // Frames for the moving bits on a body: one picture per step.
  const anim = (key, n, rate, x, y, make) => (time) => { const f = flick(time, rate, n); return [{ x, y, img: remember(`gm${key}${f}`, () => make(f)) }]; };

  // ==================== bodies ====================
  body('gamecart', 42, 20, ({ r }) => { r('S', 2, 1, 38, 13); r('S', 5, 14, 32, 5); r('S', 1, 3, 40, 8); },
    ({ r, d }) => {
      r('s', 2, 1, 38); d('K', [[3, 3], [3, 5], [3, 7], [3, 9], [37, 3], [37, 5], [37, 7], [37, 9]], 2);
      r('w', 7, 3, 28, 10); r('c', 8, 4, 26, 5); r('y', 28, 4, 3, 3); r('g', 8, 9, 26, 3); r('G', 8, 11, 26); r('g', 12, 7, 6, 2); r('g', 13, 6, 4); r('r', 20, 7, 5, 2); r('r', 21, 6, 3); d(INK, [[20, 9], [24, 9]]);
      for (let x = 7; x < 36; x += 3) r('y', x, 16, 2, 3); r('K', 5, 14, 32);
    }, { f: [15, -4], t: [31, 1], n: [38, 7], p: [2, 11], x: [10, 32], color: 'S' }, { rough: 0.6 });

  body('handheld', 46, 18, ({ r }) => { r('v', 2, 1, 42, 15); r('v', 1, 3, 44, 11); r('v', 4, 16, 38); },
    ({ r, d }) => {
      r('#a88ae6', 3, 1, 40); r('V', 2, 14, 42, 2); r('K', 13, 3, 20, 11); r('L', 15, 4, 16, 9); r('g', 15, 11, 16, 2); r('G', 19, 8, 5, 3); d('G', [[19, 7], [23, 7]]); r('G', 27, 9, 2, 2); r('g', 17, 5, 3);
      r('K', 4, 7, 7, 3); r('K', 6, 5, 3, 7); r('S', 7, 8); d('r', [[39, 5], [36, 8]], 3, 3); d('R', [[39, 5], [36, 8]]); d('V', [[37, 13], [39, 13], [41, 13]]); r('g', 3, 3, 1);
    }, { f: [15, -5], t: [32, 1], n: [42, 7], p: [2, 12], x: [10, 35], color: 'v' }, gives(0.5, ART.notes, [30, 14, 6]));

  body('floppy', 36, 21, ({ s, r }) => { r('b', 1, 1, 32, 19); r('b', 33, 3, 2, 17); r('b', 32, 2, 2, 17); },
    ({ r, d }) => { r('#6a9ae8', 2, 1, 29); r('B', 1, 19, 34); r('s', 9, 1, 18, 7); r('S', 9, 7, 18); r('B', 20, 2, 4, 5); r('w', 5, 10, 26, 9); r('r', 5, 10, 26, 2); for (const y of [13, 15, 17]) r('c', 7, y, 22); d(INK, [[8, 13], [10, 13], [11, 14], [13, 13], [15, 13], [17, 14], [19, 13]]); r(INK, 2, 17, 2, 2); },
    { f: [11, -4], t: [28, 1], n: [32, 9], p: [1, 15], x: [9, 27], color: 'b' }, { rough: 0.8 });

  body('console', 50, 15, ({ r }) => { r('K', 2, 4, 46, 10); r('n', 1, 8, 48, 5); r('S', 15, 0, 14, 5); },
    ({ r, d }) => { for (let x = 3; x < 14; x += 2) r('#5a5468', x, 4, 1, 3); for (let x = 31; x < 47; x += 2) r('#5a5468', x, 4, 1, 3); r('t', 1, 8, 48); r('N', 1, 11, 48); d('N', [[5, 9], [18, 10], [33, 9], [41, 10]], 5); r('r', 17, 1, 10, 3); r('y', 19, 2, 3); d(INK, [[34, 9], [40, 9]], 4, 3); d('S', [[35, 10], [41, 10]], 2); r('r', 5, 6); r('s', 8, 10, 2, 1); },
    { f: [4, -3], t: [38, 4], n: [47, 8], p: [2, 11], x: [10, 39], color: 'K' }, { rough: 0.6 });

  body('pcmouse', 44, 15, ({ s, r }) => { s('e', 1, [13, 26], [9, 32], [7, 35], [5, 38], [4, 40], [3, 41], [2, 42], [2, 42], [1, 43], [1, 43], [1, 43], [2, 42]); },
    ({ s, r, d }) => { r('#d8cfb8', 2, 10, 41, 3); r('w', 11, 3, 14); s('S', 2, [30, 30], [30, 30], [29, 29], [29, 29], [28, 28], [28, 28]); r('S', 28, 8, 15); r(INK, 32, 2, 5, 3); r('S', 33, 2, 3, 2); r('r', 4, 11, 4); r('R', 5, 11, 2); d('#d8cfb8', [[8, 7], [13, 7], [18, 7]], 3); },
    { f: [14, -4], t: [9, 3], n: [40, 6], p: [2, 10], x: [10, 34], color: 'e', behind: () => [{ x: -10, y: 3, img: remember('gmcord', () => rows('kkk.........', '.kkkk.......', '...kkk......', '....kkkk....', '......kkkkkk', '........kkkk')) }] },
    { soft: 0.8, sway: (car, t) => sin(t * 2.6) * (0.4 + car.speed * 2.2) });

  body('arcade', 36, 27, ({ s, r }) => { r('v', 4, 1, 28, 6); r('v', 4, 7, 24, 19); r('v', 26, 14, 9, 5); r('v', 26, 19, 5, 7); },
    ({ r, d }) => { r('y', 6, 2, 24, 4); d('r', [[8, 3], [11, 3], [14, 3], [17, 3], [20, 3], [23, 3], [26, 3]], 2, 2); r(INK, 9, 8, 17, 11); r('V', 4, 7, 3, 19); r('#a88ae6', 4, 1, 28); d('i', [[5, 10], [5, 15], [5, 20]], 1, 3); r('K', 27, 14, 8, 2); r(INK, 29, 11, 1, 3); r('r', 28, 9, 3, 3); d('y', [[32, 13]], 2); r('K', 11, 21, 9, 4); r('r', 13, 22, 1, 2); r('r', 17, 22, 1, 2); },
    { f: [12, 9], t: [17, 1], n: [31, 20], p: [4, 22], x: [10, 27], win: [10, 9, 15, 9, '#2b5aa3'], color: 'v', over: anim('scan', 5, 6, 10, 9, (f) => draw(15, 9, null, ({ r, d }) => { d('i', [[(f * 3) % 14, 1], [(f * 3 + 6) % 14, 1]], 2); d('y', [[(f * 5 + 3) % 14, 3]]); r('w', 1, 8, 2); })) },
    mix({ rough: 1.2 }, gives(0.35, [Sprites.coin], [16, 5], { fall: 420, vy: 70 })));

  body('loading', 50, 19, ({ r }) => r('s', 1, 1, 48, 17),
    ({ r, d }) => { r('w', 1, 1, 47); r('S', 1, 17, 48); r('B', 2, 2, 46, 4); r('w', 4, 3, 9); r('w', 14, 3, 4); d('s', [[39, 3], [43, 3]], 3, 2); r('r', 43, 3, 3, 2); d('K', [[4, 8], [6, 8], [7, 8], [9, 8], [11, 8], [12, 8], [14, 8]], 1, 2); r('S', 3, 11, 44, 5); r('w', 4, 12, 42, 3); },
    { f: [15, -5], t: [32, 1], n: [45, 9], p: [1, 14], x: [10, 39], color: 's', over: anim('bar', 14, 3, 4, 12, (f) => draw(42, 3, null, ({ r }) => { const n = [2, 5, 6, 10, 14, 15, 15, 19, 19, 19, 20, 20, 19, 20][f]; for (let i = 0; i < n; i++) r(i % 2 ? '#5fd08a' : 'g', i * 2, 0, 2, 3); })) },
    { tick: (car, dt) => car.speed > 0.35 && chance(dt, 0.35) && (car.v *= 0.25) }); // it hangs now and then

  body('gamerchair', 38, 26, ({ s, r }) => { s('K', 1, [5, 12], [4, 13], [4, 14], [3, 14], [3, 14], [3, 14], [3, 14], [3, 14], [4, 14], [4, 14], [4, 14], [5, 15], [5, 15], [5, 15]); r('K', 5, 15, 30, 6); r('S', 16, 21, 8, 4); r('K', 25, 11, 10, 2); r('K', 29, 13, 2, 2); },
    ({ s, r, d }) => { s('r', 2, [5, 6], [5, 6], [5, 6], [4, 5], [4, 5], [4, 5], [4, 5], [5, 6], [5, 6], [5, 6], [6, 7], [6, 7]); r('r', 8, 3, 5, 3); r('w', 9, 4, 3); r('r', 9, 12, 5, 2); r('r', 8, 16, 26, 2); r('d', 8, 19, 26); r('S', 26, 11, 8); r('#5a5468', 6, 20, 28); r('s', 17, 22, 6); },
    { f: [16, 6], t: [9, 1], n: [33, 16], p: [5, 19], x: [9, 28], color: 'K' }, mix({ soft: 1.4 }, sways(2.2, 0.2, 1.8)));

  // Every pixel of it is a two by two block.
  body('sixteen', 46, 18, ({ r }) => { const b = (c, x, y, w, h = 1) => r(c, x * 2, y * 2, w * 2, h * 2); b('i', 6, 0, 10, 3); b('i', 5, 1, 13, 2); b('i', 1, 3, 21, 4); b('i', 0, 4, 23, 3); b('P', 1, 7, 21); },
    ({ r }) => { const b = (c, x, y, w = 1, h = 1) => r(c, x * 2, y * 2, w * 2, h * 2); b('w', 7, 0, 7); b(INK, 7, 1, 4, 2); b(INK, 12, 1, 4, 2); for (let x = 1; x < 22; x += 2) b('#ff5ad0', x, 5); for (let x = 2; x < 22; x += 2) b('#ff5ad0', x, 6); b('w', 21, 4); b('h', 22, 4); b('r', 0, 4); b('w', 2, 3, 5); },
    { f: [24, 2], t: [19, 0], n: [42, 9], p: [1, 13], x: [10, 36], arch: 1, win: [24, 2, 8, 4, '#1e1a2b'], color: 'i' }, { rough: 1, sway: (car, t) => (floor(t * 4) % 2 ? 1 : 0) * (0.4 + car.speed) });

  body('starfighter', 52, 18, ({ s, r, p }) => { s('w', 5, [14, 34], [9, 40], [6, 45], [5, 49], [5, 51], [6, 48], [9, 42], [12, 34]); p('b', [4, 0], [10, 0], [21, 6], [9, 7]); p('b', [8, 12], [27, 12], [14, 17], [5, 17]); r('S', 2, 7, 5, 5); },
    ({ r, d }) => { r('s', 8, 11, 33); r('r', 41, 9, 6); r('r', 46, 8, 3, 2); r('B', 8, 16, 7); r('#6a9ae8', 6, 1, 4); d('r', [[13, 9], [17, 9], [21, 9]], 2, 2); r('K', 3, 8, 2, 3); r('y', 12, 14, 6); r('S', 20, 14, 12); r('K', 31, 14, 3); },
    { f: [27, 1], t: [20, 5], n: [43, 9], p: [3, 11], x: [13, 38], win: [26, 3, 10, 5], color: 'w', over: anim('jet', 3, 14, -7, 7, (f) => draw(9, 5, null, ({ r }) => { r('o', [3, 1, 2][f], 1, 7, 3); r('y', [5, 4, 3][f], 1, 5, 3); r('w', 7, 2, 2); })) },
    { floaty: 0, soft: 1.3, tick: (car, dt, v) => v > 90 && chance(dt, 1.5) && car.world.emit({ x: car.x + car.w, y: car.y + 9 * car.world.S, vx: car.v + 420, life: 0.4, art: remember('gmshot', () => rows('yywww')), front: true }) });

  // ==================== wheels ====================
  const near = (u, v, list, r) => list.some(([a, b]) => hypot(u - a, v - b) < r);
  // Seen from above, the stick always leaning the same way.
  wheel('joystick', 11, (u, v, d, a, x, y) => (d > 4.6 ? 'K' : hypot(u - 1.6, v) < 1.9 ? (hypot(x - 5 + 0.6, y - 5 + 0.8) < 1 ? 'R' : 'r') : hypot(u - 1.6, v) < 2.5 ? 'd' : abs(v) < 0.7 && u > -0.5 && u < 1.5 ? 's' : d > 3.6 ? 'S' : 's'), { whole: true });
  wheel('dpad', 11, (u, v, d) => (d > 4.7 ? 'S' : (abs(u) < 1.45 && abs(v) < 3.6) || (abs(v) < 1.45 && abs(u) < 3.6) ? (d < 0.8 ? 'S' : (abs(u) > 2.6 && abs(v) < 0.6) || (abs(v) > 2.6 && abs(u) < 0.6) ? 's' : 'K') : 's'), { whole: true, snap: 8 });
  wheel('facebuttons', 11, (u, v, d) => (hypot(u - 2.7, v) < 1.5 ? 'r' : hypot(u + 2.7, v) < 1.5 ? 'b' : hypot(u, v - 2.7) < 1.5 ? 'g' : hypot(u, v + 2.7) < 1.5 ? 'y' : d > 4.6 ? 'k' : 'K'), { whole: true, snap: 8 });
  wheel('power', 9, (u, v, d) => (d > 3.8 ? 'S' : abs(u) < 0.6 && v < -0.4 && v > -3.2 ? 'w' : d > 1.7 && d < 2.8 && !(v < 0 && abs(u) < 1.4) ? 'w' : 'g'), { whole: true });
  wheel('steering', 11, (u, v, d) => (d > 3.6 ? (abs(u) < 0.8 && v < -3 ? 'r' : 'K') : d < 1.4 ? (d < 0.7 ? 'y' : 'S') : abs(v) < 0.75 || (abs(u) < 0.75 && v > 0) ? 'S' : null), { whole: true, snap: 8 });
  // Turning it doesn't help: it's blocky from every side.
  wheel('pixelround', 11, (u, v, d, a, x, y) => { const [i, j] = [abs(floor(x / 2) * 2 - 4), abs(floor(y / 2) * 2 - 4)]; return i + j > 6 ? null : i + j > 4 ? 'v' : cos(a * 4) > 0 === d > 2.2 ? 'p' : 'w'; }, { whole: true, snap: 8 });
  wheel('knob', 11, (u, v, d, a) => (d > 4.7 ? (sin(a * 9) > 0 ? 'K' : 'S') : d > 3.7 ? 'K' : abs(v) < 0.7 && u > 0.6 ? 'o' : d > 3 ? 'S' : 's'), { whole: true });
  // The wedge sweeps round as it rolls.
  wheel('cooldown', 11, (u, v, d, a, x, y) => { const turn = (Math.atan2(v, u) + PI * 2) % (PI * 2); return d > 4.6 ? 'Y' : d < 0.7 ? 'w' : turn < PI * 1.25 ? (d > 3.6 ? 'i' : 'b') : 'B'; }, { whole: true });
  // Whatever the wheel does, the red stuff stays level.
  wheel('healthorb', 11, (u, v, d, a, x, y) => (d > 4.6 ? 'Y' : hypot(x - 3.4, y - 3) < 1.1 ? 'w' : y < 4.4 + sin(a * 2) * 0.6 ? 'K' : y < 5.4 + sin(a * 2) * 0.6 ? 'R' : d > 3.6 ? 'd' : 'r'));
  wheel('minimap', 11, (u, v, d, a, x, y) => (d > 4.6 ? 'k' : hypot(x - 5, y - 5) < 0.9 ? 'r' : hypot(u - 2.6, v + 1.4) < 0.8 ? 'y' : abs(v - 0.8 * sin(u)) < 0.8 ? 'l' : u < -1.6 && v > 1 ? 'c' : hypot(u + 1.4, v + 2.6) < 1.2 ? 'G' : 'g'), { whole: true });

  // ==================== toppers ====================
  // For things that hang in the air over the roof.
  const float = (img, rise = 3, sway = 1) => [4, 4, (f) => draw(img.width, img.height + rise + sway, null, ({ a }) => a(img, 0, [0, 1, 1, 0][f] * sway))];
  topper('quest', float(rows('.kkkk.', 'kyhyYk', 'kyhyYk', 'kyhyYk', 'kyyyYk', '.kyYk.', '.kyYk.', '.kkkk.', '.kyYk.', '.kyYk.', '.kkkk.')));
  const bar = (full, color, light) => draw(26, 9, null, ({ r }) => { r(INK, 1, 0, 24, 6); r(INK, 0, 1, 26, 4); r('K', 2, 1, 22, 4); r(color, 2, 1, round(22 * full), 4); r(light, 2, 1, round(22 * full)); r('w', 23, 2, 1, 1); });
  // Bump the car and it takes damage. It gets better.
  topper('healthbar', (m) => (m.shaken ? remember('gmhp0', () => bar(0.22, flick(m.time, 8, 2) ? 'r' : 'o', 'R')) : m.speed > 0.8 ? remember('gmhp1', () => bar(0.72, 'y', 'h')) : remember('gmhp2', () => bar(0.94, 'g', 'L'))));
  topper('lowbattery', [2, 2, (f) => draw(19, 11, null, ({ r }) => { r(INK, 0, 0, 17, 9); r(INK, 16, 2, 3, 5); r('K', 1, 1, 15, 7); r('s', 17, 3, 1, 3); r(f ? 'r' : '#6b2432', 2, 2, 3, 5); if (f) { r('w', 8, 2, 2, 3); r('w', 8, 6, 2); } })]);
  topper('extralife', [6, 5, (f) => draw(15, 16, null, ({ a }) => a(f === 5 ? rows('.kkkk.kkkk.', 'krrrrkrrrrk', 'krwwrrrrrdk', 'krwrrrrrrdk', 'krrrrrrrrdk', '.krrrrrrdk.', '..krrrrdk..', '...krrdk...', '....kdk....', '.....k.....') : rows('...........', '.kkkk.kkkk.', 'krrrrkrrrrk', 'krwrrrrrrdk', 'krrrrrrrrdk', '.krrrrrrdk.', '..krrrrdk..', '...krrdk...', '....kdk....', '.....k.....'), 2, [0, 1, 2, 2, 1, 0][f]))]);
  topper('playerone', [4, 4, (f) => draw(13, 17, null, ({ a }) => { const y = [0, 1, 2, 1][f]; a(Sprites.text('P1', '#ffffff'), 3, y); a(rows('kkkkkkkkkkkkk', '.kyyyyyyyyYk.', '..kyyyyyyYk..', '...kyyyyYk...', '....kyyYk....', '.....kkk.....'), 0, y + 7); })]);
  topper('headset', rows('.....kkkkkkk.....', '...kkKKKKKKKkk...', '..kKKkkkkkkkKKk..', '..kKk.......kKk..', '.kKk.........kKk.', '.kKk.........kKk.', 'kkkkk.......kkkkk', 'krrKk.......kKrrk', 'krrKk.......kKrrk', 'krrKk.......kKrrk', 'kkkkk.......kkkkk', '.kSk.............', '..kSSkk..........', '...kkSrk.........', '.....kkk.........'));
  topper('goggles', [6, 3, (f) => draw(18, 10, null, ({ a, r }) => { a(rows('...kkkkkkkkkkkk...', '..kSssssssssssSk..', 'kkkSkkkkkkkkkkSkkk', 'K.kSkbbbbbbbbkSk.K', 'K.kSkbbbbbbbbkSk.K', 'kkkSkbbbbbbbbkSkkk', '..kSkkkkkkkkkkSk..', '..kSSSSSkkSSSSSk..', '...kkkkk..kkkkk...'), 0, 0); r('i', 5 + f, 3, 2); r('y', 5 + ((f * 3 + 4) % 7), 5); r('w', 5 + ((f * 2) % 7), 4); })]);
  topper('fairy', [4, 9, (f) => draw(19, 17, null, ({ a, r }) => { const y = [1, 2, 3, 2][f]; const w = f % 2; r('C', w ? 2 : 4, y + (w ? 0 : 3), 5, 4); r('c', w ? 2 : 4, y + (w ? 3 : 6), 5); r('C', w ? 12 : 10, y + (w ? 0 : 3), 5, 4); r('c', w ? 12 : 10, y + (w ? 3 : 6), 5); a(rows('..iii..', '.iCwCi.', 'iCwwwCi', 'iwkwkwi', 'iCwwwCi', '.iCwCi.', '..iii..'), 6, y + 2); })],
    { tick: (car, dt, x, y) => chance(dt, 2 + car.speed * 5) && car.world.emit({ x: x + (random() * 10 - 5) * car.world.S, y: y + 6 * car.world.S, vx: car.v * 0.6, vy: -14, life: 0.9, color: tint(pick(['i', 'C', 'w'])), front: true }) });
  topper('pressstart', [2, 1.6, (f) => draw(47, 14, null, ({ a, r }) => { const t = Sprites.text('PRESS START', f ? '#5a5468' : '#ffd23f'); r(INK, 0, 0, t.width + 4, 9); r('K', 1, 1, t.width + 2, 7); a(t, 2, 2); r(INK, 8, 9, 2, 5); r(INK, t.width - 6, 9, 2, 5); })]);
  // Counts up while you drive, and never says of what.
  topper('combo', (m) => { const n = floor((m.time * (1 + m.speed * 2.5)) % 99) + 1; return remember(`gmcombo${n}`, () => draw(25, 19, null, ({ a }) => { const big = edge(twice(Sprites.text(String(n), n > 66 ? '#ff8c2e' : n > 33 ? '#ffd23f' : '#ffffff'))); a(big, 12 - (big.width >> 1), 0); const word = edge(Sprites.text(n > 1 ? 'HITS' : 'HIT', '#ffffff')); a(word, 12 - (word.width >> 1), 11); })); });
  function edge(img) { return Sprites.tools.edged(img); }
  function twice(img) { const c = Sprites.canvas(img.width * 2, img.height * 2); const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(img, 0, 0, c.width, c.height); return c; }

  // ==================== exhausts ====================
  exhaust('dusty', rows('kkkkkkkk.', 'kSSSSSSkk', 'kSwwwSSyk', 'kSwrwSSyk', 'kSwwwSSyk', 'kSSSSSSkk', 'kkkkkkkk.'), [2.5, 11], [rows('.tt.', 'tllt', 'ttlT', '.TT.'), '#d9cdb8', 's'], { push: [20, 40], up: [16, 30], life: 1.4, grow: 2, alpha: 0.8 });
  const keycap = (ch) => { const t = Sprites.text(ch, '#1e1a2b'); return draw(7, 8, null, ({ r, a }) => { r(INK, 0, 0, 7, 8); r('e', 1, 1, 5, 5); r('S', 1, 6, 5); a(t, 3 - (t.width >> 1), 1); }); };
  exhaust('keyboard', rows('kkkkkkkkkk', 'kSSSSSSSSk', 'kewewewSSk', 'kSSSSSSSSk', 'kwewewewSk', 'kSSSSSSSSk', 'kSeeeeeSSk', 'kkkkkkkkkk'), [0.7, 5], ['Q', 'W', 'E', 'A', 'S', 'D', '!'].map(keycap), { push: [30, 80], up: [90, 90], fall: 460, life: 1.4, front: true });
  exhaust('blaster', rows('.....kkkk', 'kkkkkkook', 'ygwwwwook', 'kkkkkkook', '....kOOOk', '....kkkOk', '......kkk'), [1.6, 9], [rows('gggLw'), rows('rrrRw')], { push: [230, 90], up: [-3, 6], life: 0.6 });
  exhaust('chips', rows('k.k.k.k.k', 'kkkkkkkkk', '.krrrrrk.', '.kryyyrk.', '.krryrrk.', '.kryyyrk.', '.krrrrrk.', 'kkkkkkkkk', 'k.k.k.k.k'), [2, 10], [rows('oo.', 'ooo', '.oO'), rows('.uo', 'ooo', 'oO.'), 'o', 'u'], { push: [20, 50], up: [40, 50], fall: 380, life: 1.1 });
  exhaust('powerstrip', rows('kkkkkkkkkk', 'keeeeeeeek', 'kekekekrek', 'kekekekrek', 'keeeeeeeek', 'kkkkkkkkkk'), [3, 15], [ART.spark, 'y', 'i', 'w'], { push: [30, 90], up: [10, 80], fall: 200, life: 0.45, front: true });
  ART.tickets = [rows('uuuuu', 'uoouo', 'uuuuu'), rows('uuuuuuuuu', 'uoouuooou', 'uuuuuuuuu')];
  exhaust('tickets', rows('..kkkkkkk', '..kvvvvvk', 'kkkvyyyvk', 'uuuuuuyvk', 'ouououyvk', 'kkkvyyyvk', '..kvvvvvk', '..kkkkkkk'), [0.9, 6], ART.tickets, { push: [30, 50], up: [30, 60], fall: 150, life: 1.7 });
  const bugArt = [rows('k..k.', '.ggk.', 'GgGgk', '.ggk.', 'k..k.'), rows('.kk..', '.ggk.', 'GgGgk', '.ggk.', '.kk..')];
  exhaust('bugs', rows('kkkkkkkkk', 'kBBBBBrBk', 'kkkkkkkkk', 'kiKKKKKKk', 'kKiKiiKKk', 'kKKiKKKKk', 'kkkkkkkkk', '...kSk...', '..kkkkk..'), [0.7, 4.5], bugArt, { push: [-10, 90], up: [0, 80], life: 1.8, flip: bugArt, front: true });
  exhaust('digipet', rows('..kkkkk..', '.kppppPk.', 'kpkkkkkpk', 'kpkLLLkpk', 'kpkLGLkpk', 'kpkkkkkPk', 'kpyppyyPk', '.kpppPPk.', '..kkkkk..'), [0.35, 2.4], [rows('..n..', '.nnN.', 'nnnNN'), ART.heart, Sprites.text('!', '#e8484f')], { push: [6, 30], up: [30, 60], fall: 320, life: 1.6 });
  const block = (c, d) => rows(c + c + d, c + c + d, d + d + d);
  exhaust('eightbit', rows('kkkkkkkk', 'kkkkKKKK', '..kkoooo', 'yyrroooo', 'yyrroooo', '..kkoooo', 'kkkkKKKK', 'kkkkkkkk'), [9, 34], [block('y', 'u'), block('o', 'O'), block('r', 'd')], { push: [70, 70], up: [-14, 28], life: 0.42 });
  exhaust('circuit', rows('kkkkkkkkk', 'kGgGGGyGk', 'kGgkkkgGk', 'kygkskgyk', 'kGgkkkgGk', 'kGyGGggGk', 'kkkkkkkkk', '.y.y.y.y.'), [1.4, 7], [BITS.puff, rows('.cc.', 'cCCc', 'cCc.', '.c..'), 'y'], { push: [6, 26], up: [40, 30], life: 1.4, alpha: 0.85, from: 5 });

  // ==================== trails ====================
  trail('dots', 11, [rows('yy', 'yy'), rows('yy', 'yy'), rows('yy', 'yy'), rows('.hy.', 'hyyy', 'yyyY', '.yY.')], { at: [5, 0], life: 2, icon: [rows('....yy......yy', '.hy.yy..yy..yy', 'hyyy....yy....', 'yyyY..........', '.yY...........')] });
  trail('pixels', 5, [block('b', 'B'), block('r', 'd'), block('g', 'G'), block('y', 'Y'), 'i', 'p'], { at: [2, 10], up: [20, 60], fall: 160, life: 1.3 });
  trail('pointers', 15, [rows('k......', 'kk.....', 'kwk....', 'kwwk...', 'kwwwk..', 'kwwwwk.', 'kwwkkkk', 'kk.kwk.', '....kk.')], { at: [2, 8], up: [6, 10], life: 1.7 });
  const prompt = (ch, c, dark) => { const t = Sprites.text(ch, '#ffffff'); return draw(9, 9, null, ({ e, r, a }) => { e(INK, 4, 4, 4, 4); e(c, 4, 4, 3, 3); r(dark, 3, 7, 3); a(t, 4 - (t.width >> 1), 2); }); };
  trail('prompts', 20, [prompt('A', 'b', 'B'), prompt('B', 'o', 'O'), prompt('L', 'v', 'V'), prompt('R', 'M', 'G')], { at: [3, 6], up: [22, 12], life: 1.6 });
  trail('checkpoints', 34, [rows('k......', 'krrk...', 'krrrrk.', 'krrk...', 'k......', 'k......', 'k......', 'SSS....'), rows('k......', 'kggk...', 'kggggk.', 'kggk...', 'k......', 'k......', 'k......', 'SSS....')], { life: 2.4 });
  const edged = edge;
  const number = (n, c) => edged(Sprites.text(String(n), c));
  ART.numbers = [number(12, '#ffffff'), number(7, '#ffffff'), number(3, '#ffffff'), number(48, '#ffd23f'), number('99!', '#ff8c2e'), number('MISS', '#c3c9d8')];
  ART.crits = [number('20!', '#ffd23f'), number('CRIT!', '#ff8c2e'), number('99!', '#e8484f')];
  trail('damage', 17, ART.numbers, { at: [5, 8], up: [80, 50], fall: 150, life: 1.1, front: true });
  trail('xp', 26, [number('5 XP', '#a6e07a'), number('10 XP', '#a6e07a'), number('1 XP', '#c3c9d8')], { at: [4, 6], up: [34, 14], life: 1.6, front: true });
  const popup = (c) => rows('kkkkkkkkkkk', `k${c.repeat(7)}wrk`, 'keeeeeeeeek', 'kerreKKKKek', 'kerreKKKeek', 'keeeekkkeek', 'kkkkkkkkkkk');
  trail('errors', 9, [popup('b'), popup('B')], { at: [1, 9], life: 1.8 });
  trail('healthpacks', 30, [rows('...kkkk...', '..k....k..', 'kkkkkkkkkk', 'kwwrwrwwwk', 'kwwrrrwwwk', 'kwwwrwwwsk', 'ksssssssSk', 'kkkkkkkkkk')], { life: 2.2 });
  // Blocks following blocks, all turning the same corner a bit later.
  Parts.trail['trail.snake'] = {
    gap: 1e9, icon: [rows('ggLgLgLk', 'ggggggkg', 'gggggggg')],
    draw(car) {
      const { world } = car;
      const { S, unit, time, g } = world;
      const way = car.v < 0 ? -1 : 1;
      for (let i = 0; i < 14; i++) {
        const lag = 6 + i * 4;
        const x = way > 0 ? car.x - lag * S : car.x + car.w + (lag - 4) * S;
        const up = 2 + (floor((time * 3 - i * 0.34) % 4 + 4) % 4 < 2 ? 0 : 4) * (i > 0 ? 1 : 0);
        const img = remember(`gmsnake${i ? i % 2 : 'h'}`, () => (i ? rows('kkkkk', i % 2 ? 'kgggk' : 'kLLLk', i % 2 ? 'kgggk' : 'kLLLk', i % 2 ? 'kGGGk' : 'kgggk', 'kkkkk') : rows('kkkkk', 'kggwk', 'kggkk', 'kGGGr', 'kkkkk')));
        g.globalAlpha = i > 9 ? 1 - (i - 9) * 0.18 : 1;
        world.stamp(img, world.snap(x), world.cv.height - (img.height + up) * unit);
      }
      g.globalAlpha = 1;
    },
  };

  // ==================== horns ====================
  horn('mash', 'TAP TAP TAP', rows('...kkk.kkk...', '...krk.kyk...', '.kkkkkkkkkkk.', 'kKKKKKKKKKKKk', 'kKkrrkKkbbkKk', 'kKkrrkKkbbkKk', 'kKKKKKKKKKKKk', 'kSSSSSSSSSSSk', 'kkkkkkkkkkkkk'));
  horn('insertcoin', 'CLUNK DING', rows('.kkkkkkkkk.', 'kSSSSSSSSSk', 'kSSkkkkSSSk', 'kSkrrrrkSSk', 'kSkrkkrkSSk', 'kSkrkkrkSSk', 'kSkrrrrkSSk', 'kSSkkkkkkyk', 'kSSSSSkyyyk', 'kSSSSSkyYyk', '.kkkkkkkkk.'));
  horn('jump', 'BOING UP', rows('....kkk....', '...kbbbk...', '..kbbbbbk..', '.kbbbbbbbk.', 'kkkkbbbkkkk', '...kbbbk...', '...kkkkk...', '...........', '..kkkkkkk..', '..kbbbbbk..', '..kkkkkkk..'));
  horn('wrong', 'BZZZT', rows('.kk.....kk.', 'krrk...krrk', 'krrrk.krrrk', '.krrrkrrrk.', '..krrrrrk..', '...krrrk...', '..krrrrrk..', '.krrrkrrdk.', 'krrrk.krrdk', 'krdk...kddk', '.kk.....kk.'));
  horn('gameover', 'WOMP WOMP WOMP', rows('kkkkkkkkkkkkk', 'kKKKKKKKKKKKk', 'kKrKrKKKrKrKk', 'kKKrKKKKKrKKk', 'kKrKrKKKrKrKk', 'kKKKKKKKKKKKk', 'kKKKrrrrrKKKk', 'kKKrKKKKKrKKk', 'kkkkkkkkkkkkk', '....kSSSk....', '..kkkkkkkkk..'));
  horn('countdown', '3 2 1 GO!', rows('.kkkkkkkk.', 'kKKKKKKKKk', 'kKKkrrkKKk', 'kKKkrrkKKk', 'kKKKKKKKKk', 'kKKkyykKKk', 'kKKkyykKKk', 'kKKKKKKKKk', 'kKKkggkKKk', 'kKKkggkKKk', '.kkkkkkkk.'));
  horn('bossmusic', 'DUN DUN DUN', rows('.k........k.', 'kSk......kSk', 'kSSkkkkkkSSk', '.kSkVVVVkSk.', '..kVVVVVVk..', '.kVkkVVkkVk.', '.kVryVVyrVk.', '.kVVVVVVVVk.', '..kVwVVwVk..', '..kVVkkVVk..', '...kkkkkk...'));
  horn('lowhealth', 'BEEP BEEP BEEP', rows('.kkk...kkk.', 'krrrk.krrrk', 'kKKKKkKKKKk', 'kKKKKKKKKKk', 'kKKwKKKKKKk', '.wwwKwKwww.', '..kKKwwKk..', '...kKwKk...', '....krk....', '.....k.....'));
  horn('achievement', 'DING! HONKER', rows('kkkkkkkkkkkkk', 'kKKKKKKKKKKKk', 'kKyyyKwwwwwKk', 'kyKyKyKKKKKKk', 'kyyyyyKsssKKk', 'kKyyyKKKKKKKk', 'kKKyKKKsssssk', 'kKyyyKKKKKKKk', 'kKKKKKKKKKKKk', 'kkkkkkkkkkkkk'));
  horn('lobby', 'DOO DOO DE DOO', rows('...........', '.kkk.......', 'kbbbk.kkk..', 'kbbbkkgggk.', '.kkkbkgggk.', 'kbbbbbkkkk.', 'kbbbbkggggk', 'kbbbbkggggk', 'kkkkkkkkkkk', 'kNNNNNNNNNk', 'kkkkkkkkkkk'));
})();
