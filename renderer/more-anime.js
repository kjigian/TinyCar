// The anime pack: things every show has, and nobody's in particular. All designs are our own.
(() => {
  const { body, habits, mix, rows, draw, remember, flick, wheel, topper, exhaust, trail, followers, horn, tint, ART, BITS, INK } = More;
  const { drops, gives, hops } = habits;
  const { sin, cos, abs, hypot, round, floor, random, max, min, PI } = Math;
  const any = (list) => list[floor(random() * list.length)];

  // ==================== bodies ====================
  body('onigiri', 36, 17, ({ s }) => s('w', 0, [15, 20], [13, 22], [11, 24], [10, 25], [8, 27], [7, 28], [6, 29], [5, 30], [4, 31], [3, 32], [2, 33], [2, 33], [1, 34], [1, 34], [1, 34], [2, 33], [3, 32]),
    ({ r, d }) => { r('#1f4a3a', 11, 9, 14, 8); r('#2f6a54', 12, 10, 12); d('s', [[8, 9], [5, 12], [28, 11], [16, 4], [20, 6], [30, 14]], 2); d(INK, [[14, 12], [20, 12]], 1, 2); d('p', [[12, 14], [22, 14]], 2); r(INK, 17, 13, 2); },
    { f: [14, -4], t: [18, -4], x: [8, 27], p: [2, 12], color: 'w' }, drops(1.2, ['w', 'e'], { size: 2 }));
  body('bento', 42, 16, ({ r, e }) => { r('r', 0, 7, 42, 9); r('w', 2, 3, 15, 6); e('g', 21, 5, 3, 3); r('y', 25, 3, 7, 6); e('#ff7a52', 36, 5, 3, 3); },
    ({ r, d }) => { r('d', 1, 13, 40, 2); r('R', 1, 8, 40); r('y', 18, 10, 6, 2); e2(r); d('s', [[4, 5], [12, 6], [14, 4]]); d('G', [[20, 4], [22, 6]]); r('Y', 26, 5, 5); r('Y', 26, 7, 5); d(INK, [[35, 4], [37, 4]]); },
    { f: [8, -2], t: [28, 2], p: [1, 11], color: 'r' }, drops(1, ['w', 'g', 'y']));
  function e2(r) { r('r', 8, 4, 3, 3); r('R', 8, 4, 1); }
  body('dango', 48, 13, ({ r, e }) => { r('T', 0, 6, 48, 2); e('p', 11, 6, 6.4, 5.5); e('w', 24, 6, 6.4, 5.5); e('L', 37, 6, 6.4, 5.5); },
    ({ r, d }) => { d('w', [[8, 3], [34, 3]], 3); r('s', 22, 10, 6); r('P', 9, 10, 5); r('g', 35, 10, 5); d(INK, [[35, 5], [39, 5]], 1, 2); r(INK, 37, 7); },
    { f: [21, -4], t: [11, 1], n: [40, 5], p: [2, 6], x: [11, 37], color: 'p' }, { soft: 2, ...hops(0.3, 170) });
  body('ramenbowl', 40, 18, ({ s, r }) => { s('r', 7, [0, 39], [0, 39], [1, 38], [1, 38], [2, 37], [3, 36], [4, 35], [6, 33], [8, 31], [10, 29], [11, 28]); s('y', 3, [6, 33], [4, 35], [3, 36], [2, 37]); r('n', 31, 0, 2, 5); r('n', 34, 0, 2, 5); },
    ({ r, d }) => { r('w', 1, 8, 38); for (let x = 4; x < 35; x += 5) { r('w', x, 11, 3); r('w', x, 11, 1, 2); r('w', x + 2, 13, 1); } r('w', 5, 3, 6, 4); r('o', 7, 4, 2, 2); r('#1f4a3a', 27, 1, 4, 6); d('Y', [[12, 5], [23, 4], [25, 6]], 3); d('g', [[12, 3], [24, 6]], 2); },
    { f: [14, -1], t: [8, 2], x: [11, 28], p: [2, 11], color: 'r' }, mix({ soft: 1.4 }, gives(1.8, [BITS.puff], [8, 18, 20], { vy: 44, life: 1.3, alpha: 0.7 })));
  body('kotatsu', 48, 15, ({ r, s }) => { r('n', 4, 3, 40, 3); s('b', 6, [4, 43], [3, 44], [3, 44], [2, 45], [2, 45], [1, 46], [1, 46], [0, 47], [0, 47]); r('o', 29, 0, 4, 3); r('o', 33, 0, 4, 3); },
    ({ r, d }) => { r('t', 5, 4, 38); d('w', [[7, 9], [15, 11], [23, 9], [31, 11], [39, 9]], 3); d('w', [[8, 8], [16, 10], [24, 8], [32, 10], [40, 8]], 1, 3); r('B', 1, 13, 46); d('g', [[30, 0], [34, 0]], 2); r('w', 8, 1, 4, 2); },
    { f: [16, -1], t: [10, 2], n: [40, 8], x: [10, 37], p: [1, 11], color: 'b' }, mix({ soft: 1.8, rough: 0.4 }, gives(0.4, [BITS.z], [18, 18], { vy: 28, life: 1.7 })));
  body('bullettrain', 60, 15, ({ s }) => s('w', 1, [2, 38], [1, 42], [0, 45], [0, 48], [0, 50], [0, 52], [0, 54], [0, 56], [0, 58], [0, 59], [0, 59], [0, 59], [1, 58], [2, 56]),
    ({ r }) => { r('m', 1, 9, 52, 2); r('o', 1, 11, 50); r('s', 2, 13, 54); for (let x = 4; x < 32; x += 6) { r('c', x, 4, 4, 3); r('C', x, 4, 1, 2); } r('h', 55, 9, 3); r('s', 4, 2, 32); },
    { f: [37, 2], t: [20, 1], n: [52, 7], x: [11, 47], p: [0, 11], win: [37, 4, 9, 4], color: 'w' }, { rough: 0.2, grip: 1.3, tick: (car, dt, v) => v > 220 && random() < dt * 16 && car.world.emit({ x: car.x + 50 * car.world.S, y: car.y + random() * 18 * car.world.S, vx: car.v * 0.2, size: 1, life: 0.35, color: '#c3c9d8' }) });
  body('pocketmech', 44, 25, ({ r, s }) => { s('v', 5, [12, 31], [10, 33], [9, 34], [9, 34], [9, 34], [9, 34], [9, 34], [9, 34], [9, 34], [10, 33], [11, 32]); r('l', 0, 8, 9, 8); r('l', 35, 8, 9, 8); r('S', 6, 16, 32, 8); r('S', 2, 16, 4, 4); r('S', 38, 16, 4, 4); r('l', 20, 0, 2, 5); },
    ({ r, d }) => { r('V', 10, 14, 23, 2); r('T', 1, 13, 7, 2); r('T', 36, 13, 7, 2); d('w', [[3, 10], [39, 10]], 2, 2); r('s', 8, 18, 28); d('o', [[10, 20], [31, 20]], 3, 2); r('r', 20, 0, 2, 2); r('#b79af0', 12, 6, 18); },
    { f: [17, 7], t: [21, 1], n: [38, 12], x: [11, 32], p: [6, 20], win: [15, 8, 13, 5, '#24304a'], color: 'v', over: (time) => { const f = flick(time, 9, 18); const x = f > 9 ? 18 - f : f; return [{ x: 15, y: 15, img: remember(`mechscan${x}`, () => draw(13, 2, null, ({ r }) => { r(INK, 0, 0, 13, 2); r('i', x + 1, 0, 3, 2); r('w', x + 2, 0, 1, 1); })) }]; } },
    { ...habits.chugs(1.2), soft: 0.6, tick: (car, dt) => { if (car.gas > 0.6 && !car.airborne && random() < dt * 0.5) car.hop(320); if (car.airborne) car.world.emit({ x: car.x + (10 + random() * 24) * car.world.S, y: car.y + 3 * car.world.S, vx: car.v * 0.7, vy: -110, size: 2, life: 0.3, color: tint(any(['i', 'w', 'o'])) }); } });
  body('foxspirit', 44, 17, ({ s, r }) => { s('w', 5, [9, 27], [6, 30], [4, 40], [3, 42], [2, 43], [2, 41], [3, 38], [4, 34], [5, 32], [6, 31]); s('w', 0, [30, 31], [29, 32], [29, 33], [29, 35], [28, 37], [28, 38], [28, 39]); s('w', 1, [35, 36], [35, 37], [35, 37]); r('w', 7, 14, 4, 3); r('w', 26, 14, 4, 3); },
    ({ r, d }) => { r('i', 30, 2, 1, 2); r('i', 36, 2, 1, 1); d('i', [[33, 5]], 2); d('i', [[10, 8], [14, 9], [18, 8]], 2); r(INK, 36, 7, 2); r(INK, 42, 8); r('r', 34, 9, 2); r('s', 8, 13, 20); },
    { f: [14, -1], t: [33, 0], n: [37, 6], x: [9, 28], p: [4, 11], color: 'w', over: (time) => { const f = flick(time, 6, 4); return [{ x: -10, y: -5, img: remember(`foxtail${f}`, () => draw(16, 18, ({ r }) => { for (let t = 0; t < 2; t++) for (let i = 0; i < 12; i++) { const y = t ? 14 - round(i * 0.25) : 12 - i; r(i > 7 ? 'i' : 'w', 12 - round(i * (t ? 0.9 : 0.55)) + round(sin(i / 2 + f * 1.57 + t)), y, i > 9 ? 3 : 4, 4); } }, null)) }]; } },
    mix({ grip: 1.4, soft: 1.3 }, gives(2, ['i', 'C', 'b'], [0, 16, 8], { vy: 40, size: 2, grow: -1, life: 0.8 })));

  // ==================== toppers ====================
  topper('herohair', rows('.....kkk......', '....k..bk.....', '..kkkkkbkkk...', '.kbbbbbbbbbkk.', 'kbbbwwbbbbbbbk', 'kBbbbwwbbbbbbk', 'kBbbbbbbbbbBbk', 'kBbkbbbkbbbkBk', 'kBk.kbk.kbk.kk', 'kk...k...k....'));
  topper('rivalhair', rows('....kkkkkk....', '..kkrrrrrrkk..', '.kdrrrRRrrrrk.', 'kddrrRrrrrrrrk', 'kdrrrrrrrrrrdk', 'kdrrrrrrrrrdk.', 'kdrkrrrrrrdk..', 'kdk.krrrrdk...', 'kdk..krrdk....', 'kk....kdk.....', '.......k......'));
  topper('pompadour', rows('......kkkkkk.', '...kkknnnnnnk', '..knnnnTTnnnk', '.knnnTTnnnnNk', 'kNnnnnnnnNNk.', 'kNNnnnnkkkk..', 'kDNNnnk......', 'kDDNNNk......', '.kkkkkk......'));
  topper('princesscut', rows('...kkkkkkk..r.', '..kVvvvvvVkrwr', '.kVvppvvvvVkr.', '.kVvvvvvvvVk..', 'kVvvvvvvvvvVk.', 'kVvVvVvVvVvVk.', 'kVvkkkkkkkvVk.', 'kVvk.....kvVk.', 'kVvk.....kvVk.', 'kkkk.....kkkk.'));
  topper('buns', rows('.kkk.......kkk.', 'kmmmk.....kmmmk', 'kmMmkkkkkkkmMmk', '.krrkmmmmmkrrk.', '..kkmmmmmmmkk..', '..kMmmLmmmmMk..', '..kMmmmmmmmMk..', '..kMmMmMmMmMk..', '...kkkkkkkkk...'));
  topper('headband', [2, (m) => Sprites.pace(m, 3, 9), (f) => (f ? rows('........kkkkkkkkk', 'rr...rrkrrrwwrrrk', '.rrrrr.krrwrrwrrk', '..rr.rrkrrrwwrrrk', '.rr....kkkkkkkkkk') : rows('........kkkkkkkkk', '..rr..rkrrrwwrrrk', 'rrrrrrrkrrwrrwrrk', '.....rrkrrrwwrrrk', 'rrrrr..kkkkkkkkkk'))]);
  topper('sweatdrop', [6, 4, (f) => draw(9, 16, null, ({ a }) => a(rows('....k....', '...kck...', '...kck...', '..kccck..', '..kcCck..', '.kcCcbck.', '.kcCcbck.', '.kcccbck.', '..kbbbk..', '...kkk...'), 0, [0, 1, 2, 3, 3, 1][f]))]);
  topper('angermark', [2, (m) => Sprites.pace(m, 2, 8), (f) => (f ? rows('..rr..rr..', '..rr..rr..', 'rrrr..rrrr', 'rrr....rrr', '..........', '..........', 'rrr....rrr', 'rrrr..rrrr', '..rr..rr..', '..rr..rr..', '..........', '..........') : rows('..........', '..rr..rr..', '.rrr..rrr.', '.rr....rr.', '..........', '..........', '.rr....rr.', '.rrr..rrr.', '..rr..rr..', '..........', '..........', '..........'))]);
  topper('foxmask', rows('kk.......kk', 'kwk.....kwk', 'kwrk...krwk', 'kwwwkkkwwwk', 'kwwwwrwwwwk', 'kwkkwwwkkwk', 'kwwwwwwwwwk', 'krwwwwwwwrk', '.krwwkwwrk.', '..kkwwwkk..', '....kkk....'));
  topper('onimask', rows('.l.......l.', 'kl..kkk..lk', 'klkkrrrkklk', '.krrrrrrrk.', 'krkkrrrkkrk', 'krykrrrkyrk', 'krrrrdrrrrk', 'krwkkkkkwrk', 'krwrrrrrwrk', '.kddrrrddk.', '..kkkkkkk..'));
  topper('catears', (m) => { const f = m.time % 2.6 < 0.2 ? 1 : 0; return remember(`catears${f}`, () => (f ? rows('.........k.', '........kok', '.kkk...kpok', 'koppk.kppok', 'kookkkkkook', '.kk.kyk.kk.') : rows('.k.......k.', 'kok.....kok', 'kopk...kpok', 'koppk.kppok', 'kookkkkkook', '.kk.kyk.kk.'))); });
  topper('bigsword', rows('...............kkkkkkkkkk..', '...k.......kkkkppppppppPpk.', 'k..kk..kkkkppppwwwwwwwppPPk', 'kvvkykkpppwwwwppppppppPPPk.', 'k..kk..kkkkPPPPPPPPPPPPkk..', '...k.......kkkkkkkkkkkk....'), { tick: (car, dt, x, y) => random() < dt * 1.2 && car.world.emit({ x: x + (random() * 14 - 2) * car.world.S, y: y + 3 * car.world.S, vx: car.v, life: 0.35, art: ART.spark, front: true }) });
  topper('sidekick', [4, 7, (f) => draw(17, 17, null, ({ e, r, a }) => { const y = [0, 1, 2, 1][f]; const up = f % 2; r('g', 9, y, 2); r('g', 6, y, 2); r('G', 8, y + 1, 1, 2); r(INK, 0, 5 + y - up * 2, 4, 3); r('w', 1, 6 + y - up * 2, 3); r(INK, 13, 5 + y - up * 2, 4, 3); r('w', 13, 6 + y - up * 2, 3); e(INK, 8, 7 + y, 6, 5); e('#b79af0', 8, 7 + y, 5, 4); r(INK, 6, 6 + y, 1, 2); r(INK, 10, 6 + y, 1, 2); r('p', 4, 8 + y, 2); r('p', 11, 8 + y, 2); r('#e0d2ff', 5, 4 + y, 3); })], { floaty: -170 });
  topper('cometwand', [4, 6, (f) => draw(15, 18, null, ({ a, r }) => { a(rows('....k....', '...kyk...', '.kkyhykk.', 'kyyhhhyyk', '.kyhhhyk.', '.kyykyyk.', '.kkkpkkk.', '...kpk...', '...kwk...', '...kpk...', '...kwk...', '...kpk...', '...kkk...'), 3, 5); for (let i = 0; i < 3; i++) { const g = f / 4 * PI * 2 + i * 2.1; r(['p', 'i', 'w'][i], round(7 + cos(g) * 6), round(8 + sin(g) * 4)); } })],
    { tick(car, dt, x, y) { const { S, time } = car.world; if (random() < dt * (3 + car.speed * 20)) car.world.emit({ x: x + cos(time * 5) * 9 * S, y: y + (9 + sin(time * 5) * 6) * S, vx: car.v * 0.6, vy: 14, life: 0.9, art: random() < 0.6 ? Sprites.star : ART.heart, front: true }); } });
  // A tidy bob until you type hard. Then it isn't.
  topper('finalform', (m) => {
    const on = m.speed > 0.42;
    const f = flick(m.time, on ? 14 : 1, 6);
    return remember(`final${on}${on ? f : 0}`, () => draw(57, 30, null, ({ r, a }) => {
      if (on) {
        // Four locks streaming up and back. Every piece goes down in ink first, a size larger.
        const pieces = [];
        [[13, 24, 8, 0.62], [17, 27, 8, 0.3], [21, 20, 7, 0.05], [12, 13, 7, 1]].forEach(([y0, long, wide, climb], n) => {
          for (let i = 0; i < long; i++) {
            const y = y0 - i * climb * 0.55 + sin(i / 3.4 + f * 1.05 + n * 1.3) * (i / 11);
            const thick = max(1, round(wide * (1 - (i / long) ** 1.6)));
            pieces.push([['v', 'v', '#a86fd6', '#d977c8', 'p', '#f7b0c8', 'u', 'm', 'i'][min(8, floor(i / 3))], 27 - i, round(y - thick / 2) + 4, 2, thick]);
          }
        });
        for (const [, x, y, w, h] of pieces) r(INK, x - 1, y - 1, w + 2, h + 2);
        for (const [c, x, y, w, h] of pieces) r(c, x, y, w, h);
        for (let i = 3; i < 15; i++) if ((i + f) % 5) r('#c9a8f7', 27 - i, round(18 - i * 0.17 + sin(i / 3.4 + f * 1.05 + 1.3) * (i / 11)));
        r('w', 40 - (f % 2), 12 + f, 1, 2);
        r('i', 42, 20 - f, 1, 2);
      }
      a(rows('....kkkkkk....', '..kkvvvvvvkk..', '.kvvvwwvvvvvk.', 'kvvvwwvvvvvvvk', 'kvvvvvvvvvvvvk', 'kVvvvvvvvvvvVk', 'kVvkvvvkvvkvVk', 'kVk.kvk.kvkkVk', 'kk...k...k..kk'), 22, 21);
    }));
  }, { tick(car, dt, x, y) { if (car.speed > 0.42 && random() < dt * 14) car.world.emit({ x: x + (random() * 16 - 8) * car.world.S, y, vx: car.v * 0.8, vy: 120 + random() * 80, size: 1, life: 0.6, color: tint(any(['i', 'p', 'w', 'v'])), front: true }); } });

  // ==================== wheels ====================
  wheel('throwingstar', 13, (u, v, d, a) => { const edge = 2 + 4.4 * abs(cos(a * 2)) ** 3; return d > edge ? null : d < 0.9 ? null : d < 1.8 ? 'S' : d > edge - 0.8 ? 'S' : sin(a * 4) > 0 ? 'w' : 's'; }, { r: 5 }, { gap: 90, bit: () => ({ y: 0, vy: 50, vx: -70, fall: 380, life: 0.35, color: '#ffd23f' }) });
  wheel('fishcake', 11, (u, v, d, a) => (d > (sin(a * 9) > 0 ? 5.2 : 4.5) ? null : d > 4 ? 's' : ((d * 1.1 - (a + PI) * 0.7) % 2.2 + 2.2) % 2.2 < 0.8 && d < 3.3 ? 'p' : 'w'), { whole: true });
  wheel('daruma', 11, (u, v, d) => (d > 4.8 ? 'd' : hypot(u, v + 0.2) < 3.1 ? (abs(abs(u) - 1.4) < 0.9 && abs(v + 0.4) < 0.9 ? (u > 0 ? 'k' : 'w') : abs(u) < 1 && abs(v - 1.8) < 0.5 ? 'r' : abs(v + 2) < 0.6 ? 'k' : 'l') : v > 3 ? 'y' : 'r'), { whole: true });
  wheel('summoning', 13, (u, v, d, a) => { const tri = (o) => abs(max(max(v * o, (-v * o + u * 1.73) / 2), (-v * o - u * 1.73) / 2) - 2.2) < 0.45; return d > 5.7 ? 'i' : d > 4.6 ? (sin(a * 9) > 0.3 ? 'w' : 'rgba(40, 60, 120, 0.55)') : d > 4 ? 'i' : tri(1) ? 'p' : d < 0.8 ? 'w' : 'rgba(40, 60, 120, 0.55)'; }, { whole: true, r: 5 }, { gap: 44, bit: () => ({ y: 1, vy: 60, life: 0.9, size: 1, color: tint(any(['i', 'p', 'w'])), front: true }) });

  // ==================== exhausts ====================
  exhaust('smokebomb', rows('..kkk...', '.kVVVkkk', 'kVwVVVSk', 'kVVVVVSk', '.kVVVkkk', '..kkk...'), [0, 0], null, {});
  Parts.exhaust['exhaust.smokebomb'] = {
    rate: [0.45, 1.6],
    emit(car, x, y, S) {
      for (let i = 0; i < 11; i++) { const a = (i / 11) * PI * 2; car.world.emit({ x: x - 12 * S, y: Math.max(4, y + 3 * S), vx: car.v * 0.2 + cos(a) * 46, vy: 20 + sin(a) * 34, size: 3, grow: 4, life: 0.8, alpha: 0.85, color: tint(i % 3 ? '#b79af0' : 'w'), under: '#8a63d2' }); }
    },
  };
  exhaust('bigblast', rows('kkkk....', 'pkSSkkkk', 'wpkSmmSk', 'wpkSmmSk', 'pkSSkkkk', 'kkkk....'), [0, 0], null, {});
  Parts.exhaust['exhaust.bigblast'] = {
    rate: [30, 60],
    emit(car, x, y, S) {
      const { time } = car.world;
      const t = time % 3.4;
      const [ox, oy] = [x - 11 * S, y + 2 * S];
      const go = car.speed > 0.25;
      if (t < 2.6 || !go) { // charging: sparks fall in toward a growing ball
        const a = random() * PI * 2;
        const d = (8 + random() * 5) * S;
        car.world.emit({ x: ox + cos(a) * d, y: oy + sin(a) * d, vx: car.v - cos(a) * d * 3, vy: -sin(a) * d * 3, size: 1, life: 0.3, color: tint(any(['m', 'p', 'w'])) });
        const size = 1 + round((go ? t / 2.6 : 0.4) * 5);
        car.world.emit({ x: ox - (size / 2) * S, y: oy - (size / 2) * S, vx: car.v, size, life: 0.06, color: tint(any(['w', '#a8f0d8'])), front: true });
      } else {
        for (let i = 0; i < 4; i++) car.world.emit({ x: ox - random() * 60 * S, y: oy + (random() - 0.5) * 7 * S, vx: car.v - 420, size: 3 + floor(random() * 3), grow: -4, life: 0.34, color: tint(any(['w', 'w', 'm', '#a8f0d8', 'p'])), front: true });
        car.v += 3;
      }
    },
  };
  exhaust('aura', rows('..i..i..', '.ipi.ii.', 'ipwpikkk', '.ipwwpSk', 'ipwpikkk', '.ipi.ii.', '..i..i..'), [0, 0], null, {});
  Parts.exhaust['exhaust.aura'] = {
    rate: [2, 22],
    emit(car) {
      const { S } = car.world;
      car.world.emit({ x: car.x + (random() * (car.w / S + 8) - 4) * S, y: car.y + random() * car.h, vx: car.v * 0.95, vy: (120 + random() * 160) * (0.3 + car.speed), size: 1 + round(random()), life: 0.6, color: tint(any(['i', 'p', 'w', 'm'])), front: random() < 0.4 });
    },
    // One flame around the whole car, column by column: pink outside, then cyan, then white.
    draw(car) {
      const { world } = car;
      const { g, unit, S, time } = world;
      const power = 0.15 + car.speed * 1.1;
      const wide = round(car.w / S) + 14;
      const tall = round(car.h / S);
      const left = world.snap(car.x) - 7 * unit;
      const ground = world.cv.height - world.snap(car.y);
      const finale = car.combos.has('finale') ? 1.5 : 1;
      [['p', 1, 0.5], ['i', 0.74, 0.6], ['w', 0.45, 0.65]].forEach(([color, share, alpha]) => {
        g.fillStyle = tint(color);
        g.globalAlpha = alpha;
        const inset = round((1 - share) * 7);
        for (let x = inset; x < wide - inset; x++) {
          const u = (x + 0.5 - wide / 2) / (wide / 2 - inset);
          const dome = Math.sqrt(max(0, 1 - u * u));
          const lick = max(0, sin(x * 0.85 + time * 11) + sin(x * 0.41 - time * 17) + 0.5);
          const high = round(dome * (tall * (0.55 + share * 0.5) + lick * 6 * power * finale * share + power * 5 * share));
          if (high > 0) g.fillRect(left + x * unit, ground - high * unit, unit, high * unit);
        }
      });
      g.globalAlpha = 1;
    },
  };

  // ==================== trails ====================
  trail('rubble', 9, [rows('.SS', 'SSS', 'SS.'), 's', rows('SS', 'Ss')], { up: [26, 40], life: 1.3, min: 60 });
  trail('talismans', 17, [rows('eeee', 'erre', 'eree', 'errr', 'eere', 'eeee')], { at: [4, 10], up: [20, 26], drift: [-10, 40], life: 1.9 });
  followers('spiritflames', [rows('...c..', '..cc..', '.cCc..', 'ccwCc.', 'cCwwc.', '.cccc.'), rows('..c...', '..cc..', '..cCc.', '.cCwcc', '.cwwCc', '.cccc.')], 4, 10, 0, 5, false); // fire has no edge
  // Pictures of the car as it was a moment ago. Fades from cyan to violet.
  const ghosts = new WeakMap();
  function ghost(front, color) {
    const made = ghosts.get(front) || {};
    if (!made[color]) {
      const k = front.k || 1;
      const c = Sprites.canvas(Math.ceil(front.width / k), Math.ceil(front.height / k));
      const g = c.getContext('2d');
      g.drawImage(front, 0, 0, c.width, c.height);
      g.globalCompositeOperation = 'source-in';
      g.fillStyle = color;
      g.fillRect(0, 0, c.width, c.height);
      made[color] = c;
      ghosts.set(front, made);
    }
    return made[color];
  }
  let turn = 0;
  Parts.trail['trail.afterimage'] = {
    gap: 15, icon: [rows('..iiii...', '.iiiiiii.', 'iiiiiiiii', '.ii...ii.'), rows('..vvvv...', '.vvvvvvv.', 'vvvvvvvvv', '.vv...vv.')],
    emit(car) {
      if (abs(car.v) < 110 || !car.body.front) return null;
      const art = ghost(car.body.front, ['#59e3ff', '#8ab4f0', '#8a63d2', '#f48fb8'][turn++ % 4]);
      return { x: car.x - car.v * 0.02, y: car.y + 4 * car.world.S, vx: car.v * 0.12, life: 0.55, alpha: 0.5, art };
    },
  };

  // ==================== horns ====================
  const run = (n, make) => Array.from({ length: n }, (_, i) => make(i));
  horn('gasp', 'GASP!', [...run(8, (i) => [i * 0.03, 0.035, 700 + i * 90, 900 + i * 90, 't', 0.035]), [0.34, 0.3, 1568, 1560, 'i', 0.05], [0.34, 0.3, 2217, 2210, 'i', 0.04]], rows('y....y....y', '.y.kkkkk.y.', '..kwwwwwk..', '.kwkwwwkwk.', 'ykwkwwwkwky', '.kwwwwwwwk.', '.kwwkkkwwk.', '..kwkkkwk..', '.y.kkkkk.y.', 'y....y....y'));
  horn('twinkle', 'SPARKLE!', [2093, 2637, 3136, 4186, 3136, 4186].map((f, i) => [i * 0.07, 0.24, f, f - 6, 'i', 0.045]), rows('....y......', '....y......', '...yhy...p.', 'yyyhwhyyypw', '...yhy...p.', '....y......', '.i..y......', 'iwi......y.', '.i......yhy', '.........y.'));
  horn('nani', 'NANI?!', [[0, 0.1, 330, 420, 's', 0.05], [0.13, 0.26, 420, 760, 's', 0.05], [0.5, 0.8, 78, 70, 's', 0.07], [0.5, 0.8, 110, 104, 's', 0.05]], rows('kkkkkkkkkkk', 'kkwwwkkwkkk', 'kwkkwkkwkkk', 'kkkkwkkwkkk', 'kkkwkkkwkkk', 'kkkwkkkwkkk', 'kkkkkkkkkkk', 'kkkwkkkwkkk', 'kkkkkkkkkkk', '.kk........', '.k.........'));
  horn('evillaugh', 'MWA HA HA HA', [[0, 0.22, 200, 330, 's', 0.055], ...run(6, (i) => [0.28 + i * 0.15, 0.1, 330 - i * 18, 210 - i * 14, 's', 0.055])], rows('..kkkkkkk..', '.kVVVVVVVk.', 'kVkkVVVkkVk', 'kVrkkVkkrVk', 'kVVrrVrrVVk', 'kVVVVVVVVVk', 'kVkkkkkkkVk', 'kVkwkwkwkVk', 'kVVkkkkkVVk', '.kVVVVVVVk.', '..kkkkkkk..'));
  horn('attackname', 'ULTIMATE LILYPAD SMASH!!', [[0, 0.7, 180, 520, 's', 0.05], [0, 0.7, 183, 526, 's', 0.04], ...run(5, (i) => [0.15 + i * 0.1, 0.06, 900 + i * 160, 1100 + i * 160, 'q', 0.02]), [0.78, 0.6, 90, 40, 'i', 0.16], [0.78, 0.5, 700, 90, 's', 0.05]], rows('r.....y....r', '.rr..yhy..r.', '..rkkkkkkr..', '..kggggggk..', '.kgggLgggGk.', 'ykgLgggggGky', '.kggggkkkkk.', '.kggggggGGk.', '..kGGGGGGk..', '..rkkkkkkr..', '.r..yhy..rr.', 'r....y.....r'));
  horn('transform', 'TRANSFORM!', [[523, 0], [659, 0.1], [784, 0.2], [1047, 0.3], [880, 0.46], [1047, 0.56], [1175, 0.66], [1319, 0.8]].map(([f, t]) => [t, t > 0.7 ? 0.9 : 0.16, f, f, 't', 0.06]).concat([[0.8, 0.9, 1568, 1562, 'i', 0.04], [0.8, 0.9, 1976, 1970, 'i', 0.03]], run(10, (i) => [0.85 + i * 0.05, 0.08, 2093 + i * 160, 2093 + i * 160, 'i', 0.02])), rows('.....y.....', 'pp..yhy..pp', 'pPppyhyppPp', 'pPPkkkkkPPp', '.ppkiwikpp.', '..pkwiikp..', '.ppkiiikpp.', 'pPPkkkkkPPp', 'pPp.pPp.pPp', 'pp..pPp..pp', '....ppp....'));
})();
