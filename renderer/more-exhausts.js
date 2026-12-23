// Forty-four more exhausts. exhaust(id, picture, [puffs a second standing still, extra at full speed], what comes out, how it moves)
(() => {
  const { exhaust, rows, ART, BITS, tint } = More;
  const { random, floor, sin, cos, PI } = Math;
  const any = (list) => list[floor(random() * list.length)];

  // ==================== common ====================
  exhaust('straw', rows('kk.......', 'krk......', '.kwk.....', '..krkkkkk', '...kwrwrw', '....kkkkk'), [2, 9], ['c', 'C', BITS.dot], { up: [50, 40], life: 0.8 });
  exhaust('pepper', rows('.kkkk....', 'kDkkDkkkk', 'kDDDnnnnk', 'kDkkDkkkk', '.kkkk....'), [5, 18], ['k', 'K', 'n'], { up: [10, 40], fall: 140, life: 0.8 });
  exhaust('salt', rows('.kkkk....', 'kSkSkkkkk', 'kSSkCCCck', 'kSkSkkkkk', '.kkkk....'), [5, 18], ['w', 's'], { up: [10, 40], fall: 200, life: 0.8 });
  exhaust('hairdryer', rows('kkkkkkkk.', 'kSppppppk', '.kpwwpppk', 'kSppppppk', 'kkkkkkppk', '.....kPPk', '.....kkkk'), [4, 18], ['#ffd9e8', 'C', 'w'], { push: [130, 90], up: [-5, 10], life: 0.45 });
  exhaust('hose', rows('kk.......', 'kYkkkk...', 'kYgggGkk.', 'kYkkkggGk', 'kk...kkgg', '.......kk'), [8, 26], ['c', '#6fb8ea', 'C'], { push: [70, 60], up: [60, 50], fall: 520, life: 0.8 });
  exhaust('tissues', rows('.ww......', 'wwww.....', '.wwwkkkkk', 'kkkkkccck', 'kccCccCck', 'kcCccCcck', 'kkkkkkkkk'), [0.6, 3.5], [rows('ww.s', '.wwc', 'sws.')], { push: [30, 50], up: [60, 40], fall: 70, life: 1.7, from: 4 });
  exhaust('pillow', rows('k......k', 'kkkkkkkk', '.kwwwwk.', '.kwcwwk.', '.kwwcwk.', 'kkkkkkkk', 'k......k'), [1, 5], [BITS.feather], { push: [20, 60], up: [50, 40], fall: 60, life: 1.9 });
  exhaust('sandbucket', rows('kk......', 'krkkkk..', 'krrtttkk', 'krrwtttk', 'krrtttkk', 'krkkkk..', 'kk......'), [6, 20], ['t', 'l', 'T'], { up: [5, 30], fall: 420, life: 0.7 });
  exhaust('milk', rows('...kkkkk', 'kkkwwwwk', 'kbwwbbwk', 'kbwwbbwk', 'kkkwwwwk', '...kkkkk'), [4, 16], ['w', '#e8eef8'], { up: [10, 20], fall: 520, size: 2, life: 0.8 });
  exhaust('paint', rows('.k.....k', 'kkkkkkkk', 'rwSSvvSk', 'rkkkkkkk', 'r.......', '........'), [4, 16], ['r', 'o', 'y', 'g', 'b', 'v'], { up: [10, 30], fall: 480, size: 2, life: 0.9 });
  exhaust('sharpener', rows('kkkkkkkk', 'kSssssSk', 'kSkkkkSk', 'kSkllkyy', 'kSkkkkSk', 'kSsssSSk', 'kkkkkkkk'), [1.5, 8], [rows('.tt', 'tr.', 'tt.'), 't'], { up: [20, 40], fall: 200, life: 1.1 });
  exhaust('candle', rows('..o......', '.oyo.....', '..k......', '.kkkkkkkk', '.kewewewk', '.keeeeeek', '.kkkkkkkk'), [1.5, 5], [BITS.puff, 'o'], { push: [6, 14], up: [50, 30], life: 1.3, alpha: 0.8, from: 6 });
  exhaust('flour', rows('.kkkkkkk', 'kkeeeeek', '.keTTeek', '.keTTeek', 'kkeeeeek', '.kkkkkkk'), [2, 9], ['w'], { up: [24, 24], size: 2, grow: 4, life: 1.1, alpha: 0.7, under: '#dbe0ec' });
  exhaust('sodacan', rows('kkkkkkkk', 'kSrrrrSk', 'SSrwwrSk', 'kSrrwwSk', 'kSrrrrSk', 'kkkkkkkk'), [5, 24], ['w', 'n', 'N'], { push: [90, 80], up: [40, 70], fall: 420, life: 0.8 });
  exhaust('perfume', rows('...kkkk', 'kk.kvvk', 'kykkvkk', 'kkkppppk', '..kpwppk', '..kppppk', '..kkkkkk'), [3, 12], ['p', '#ffd9e8', 'v'], { push: [50, 50], up: [10, 30], life: 0.9 });
  exhaust('coffee', rows('kkkkkkk.', 'knnnnnkk', '.kwwwwwk', '.kwnnwwk', '.kwnnwwk', '.kwwwwkk', '.kkkkkk.'), [1.4, 7], [BITS.puff, 'n'], { push: [6, 20], up: [40, 24], life: 1.2, alpha: 0.75, from: 5 });
  exhaust('spray', rows('....kk..', 'k.kkkkkk', '..kvvwik', 'k.kvwiik', '..kwiiik', '..kkkkkk'), [8, 26], ['v', 'i', 'p'], { push: [60, 50], up: [-10, 50], life: 0.6 });
  exhaust('balloons', rows('.kkk.kkk', 'krrrkyyyk', 'krwrkywyk', 'krrrkyyyk', '.kkk.kkk', '...S.S..', '....SSSS'), [0.5, 3], ['r', 'y', 'b', 'g'].map((c) => rows(...['.xxx.', 'xxwxx', 'xxxxx', '.xxx.', '..S..', '..S..'].map((l) => l.replaceAll('x', c)))), { push: [10, 26], up: [60, 40], life: 2 });

  // ==================== uncommon ====================
  exhaust('letters', rows('kkkkkkkk', 'kbbbbbbk', 'kkkkkkbk', 'kKKKKkbk', 'kkkkkkbk', 'kbbwwbbk', 'kkkkkkkk'), [0.5, 3.2], [BITS.letter], { push: [40, 60], up: [50, 50], fall: 120, life: 1.8 });
  exhaust('shredder', rows('.kkkkkkk', 'kkSSSSSk', 'wwkkkkSk', 'wwwwwkSk', 'wwkkkkSk', 'kkSSSSrk', '.kkkkkkk'), [5, 20], [rows('w', 's', 'w'), rows('wsw'), 's'], { push: [30, 60], up: [30, 60], fall: 130, life: 1.4 });
  exhaust('leafblower', rows('.....kkkk', 'kkkkkkook', 'kKKKKoook', 'kKKKKoook', 'kkkkkkOOk', '.....kkkk'), [2, 13], Sprites.leaves, { push: [150, 120], up: [20, 70], fall: 60, life: 1.1 });
  exhaust('beaker', rows('kk......', 'kCkkkkk.', '..CgggGk', '..CgLggk', '..CgggGk', 'kCkkkkk.', 'kk......'), [2, 10], [BITS.bubble, 'g', 'L'], { push: [10, 30], up: [50, 30], life: 1.1 });
  exhaust('cauldron', rows('kkkk....', 'kLgkkkk.', 'kggKKKKk', 'kgLKSKKk', 'kggKKKKk', 'kLgkkkk.', 'kkkk....'), [2, 9], [BITS.puff, 'v', 'g', rows('.vv.', 'vvpv', 'vvvv', '.vv.')], { up: [40, 30], life: 1.3, alpha: 0.85 });
  exhaust('bees', rows('.kkkkkk.', 'kyyyyyyk', 'kYYYYYYk', 'kkyyyyyk', 'kkYYYYYk', 'kyyyyyyk', '.kkkkkk.'), [1, 6], [BITS.bee], { push: [-20, 90], up: [10, 70], life: 1.6, front: true });
  exhaust('money', rows('kkkkkkkk', 'kgSSSSSk', 'ggkkkkSk', 'gLgkySSk', 'ggkkkkSk', 'kgSSSrSk', 'kkkkkkkk'), [0.8, 5], [rows('ggggg', 'gLyLg', 'ggggg')], { push: [30, 60], up: [50, 50], fall: 110, life: 1.7 });
  exhaust('shell', rows('.kkkk...', 'kpwpwkk.', 'kwpwpwpk', 'kpwpwpwk', 'kwpwpwpk', 'kpwpwkk.', '.kkkk...'), [2, 8], ['c', 'C', BITS.bubble, rows('ww', 'ww')], { up: [30, 40], fall: 160, life: 1.1 });
  exhaust('lavalamp', rows('kkkk.....', 'kSSkkkkk.', 'kSkvpvvok', 'kSkvvvppk', 'kSkvopvvk', 'kSSkkkkk.', 'kkkk.....'), [1, 4], ['p', 'o', 'v'], { push: [4, 12], up: [30, 16], size: 3, grow: 2, life: 1.8, alpha: 0.85 });
  exhaust('bats', rows('.kkkkkk.', 'kKKkkKKk', 'kKkkkkKk', 'kkykkykk', 'kKkkkkKk', 'kKKKKKKk', '.kkkkkk.'), [0.6, 3.6], null, {}, (car, x, y) => car.world.emit({ x, y, vx: car.v * 0.3 - 40 - random() * 90, vy: 50 + random() * 60, life: 1.7, flip: BITS.bat, art: BITS.bat[0], front: true }));
  exhaust('origami', rows('kkkkkkkk', 'krrwrrwk', 'krwrrwrk', 'kwrrwrrk', 'krrwrrwk', 'kkkkkkkk'), [0.6, 3.6], ['r', 'c', 'y', 'p', 'g'].map((c) => rows(...['..x....', '..xx.xx', 'xxxxxx.', '..xxx..', '...x...'].map((l) => l.replaceAll('x', c)))), { push: [30, 80], up: [40, 50], life: 1.8, front: true });
  exhaust('dice', rows('kkk.....', 'kDkkkkk.', 'kDrrrrrk', 'kDrdrrrk', 'kDrrrrrk', 'kDkkkkk.', 'kkk.....'), [0.6, 3], [rows('kkkkk', 'kwwwk', 'kwkwk', 'kwwwk', 'kkkkk'), rows('kkkkk', 'kkwkk', 'kwwwk', 'kkwkk', 'kkkkk'), rows('kkkkk', 'kkwwk', 'kwwwk', 'kwwkk', 'kkkkk')], { push: [40, 80], up: [110, 60], fall: 560, life: 1.4, front: true });
  exhaust('socks', rows('kkkkkkkk', 'kwwwwwwk', 'kwkkkwrk', 'kkcCckwk', 'kkccCkwk', 'kwkkkwwk', 'kkkkkkkk'), [0.6, 3], ['r', 'b', 'g', 'v'].map((c) => rows(...['xx..', 'ww..', 'xxx.', 'xxxx'].map((l) => l.replaceAll('x', c)))), { push: [40, 80], up: [90, 60], fall: 380, life: 1.5 });
  exhaust('marshmallow', rows('.kkkkkk.', 'kwwwwwwk', 'kwtwwwwk', 'kwwwtwwk', 'kwwwwwwk', '.kkkkkk.'), [0.8, 5], [rows('.www.', 'wwwws', 'wwwss', '.sss.'), rows('.www.', 'wtwwt', 'wwwtt', '.ttt.')], { push: [30, 60], up: [70, 50], fall: 260, life: 1.4 });
  exhaust('glitter', rows('kkk.....', 'kpykkkk.', 'kypvpvkk', 'kpivyvvk', 'kypvpvkk', 'kpykkkk.', 'kkk.....'), [8, 30], ['p', 'y', 'i', 'w', 'v', Sprites.star], { push: [20, 80], up: [20, 80], fall: 110, life: 1.2 });
  exhaust('steamwhistle', rows('.kk.....', 'kyyk....', 'kyyk....', '.kk.kkkk', 'kyykyyyk', 'kyyyyYYk', 'kkkkkkkk'), [0, 0], null, {}, null);
  Parts.exhaust['exhaust.steamwhistle'] = {
    rate: [9, 24],
    emit(car, x, y, S) {
      if (car.world.time % 1.6 > 0.7) return; // toot, pause, toot
      car.world.emit({ x: x - 6 * S, y: y + 5 * S, vx: car.v * 0.4 + (random() - 0.5) * 20, vy: 130 + random() * 60, size: 2, grow: 4, life: 0.7, color: '#ffffff', under: '#c3c9d8' });
    },
  };

  // ==================== rare ====================
  exhaust('aurora', rows('kkkkkkkk', 'kmmiivvk', 'miivvppk', 'iivvppvk', 'miivvppk', 'kmmiivvk', 'kkkkkkkk'), [0, 0], null, {});
  Parts.exhaust['exhaust.aurora'] = {
    rate: [10, 34],
    emit(car, x, y, S) {
      const t = car.world.time;
      const h = random();
      car.world.emit({ x: x - 7 * S, y: y + (4 + sin(t * 3) * 5 + h * 12) * S, vx: car.v * 0.1 - 20, vy: 8, size: 2, life: 0.9, alpha: 0.75 - h * 0.45, color: tint(h < 0.3 ? 'm' : h < 0.6 ? 'i' : h < 0.85 ? 'v' : 'p') });
    },
  };
  exhaust('plasma', rows('kkkkkkkk', 'kSkSkSSk', 'iikwkSSk', 'iwikikSk', 'iikwkSSk', 'kSkSkSSk', 'kkkkkkkk'), [0, 0], null, {});
  Parts.exhaust['exhaust.plasma'] = {
    rate: [14, 60],
    emit(car, x, y, S) {
      const d = random() * (6 + car.speed * 22);
      for (const way of [1, -1]) car.world.emit({ x: x - (7 + d) * S, y: y + (1 + way * sin(d * 0.8 + car.world.time * 20) * 3) * S, vx: car.v, life: 0.09, color: way > 0 ? '#59e3ff' : '#f7a8ff', front: true });
      car.world.emit({ x: x - (7 + d) * S, y: y + S, vx: car.v, life: 0.07, color: '#ffffff', front: true });
    },
  };
  exhaust('dragonhead', rows('...kk.kk.', '.kkGGkGk.', 'kGGyGGGkk', 'kkGGGGGGk', '.wkkGGGGk', 'kkkGGGGkk', 'kGGGkkkk.', '.kkk.....'), [3, 40], ['y', 'o', 'r'], { push: [90, 120], up: [-10, 30], size: 2, grow: -1, life: 0.4, front: true });
  exhaust('stormjar', rows('kkkkkkkkk', 'kCCCCCkSk', 'kSSSSCkSk', 'kSySSCkSk', 'kyyCCCkSk', 'kCyCCCkSk', 'kkkkkkkkk'), [2, 8], [rows('.SSS.', 'SSsSS', '.SSS.'), 'c'], { push: [10, 30], up: [30, 20], life: 1.2 }, (car, x, y, S) => random() < 0.18 && car.world.emit({ x: x - 4 * S, y: Math.max(0, y - 6 * S), vx: car.v * 0.2, life: 0.18, art: Sprites.bolt, front: true }));
  exhaust('pinata', rows('.k.k.....', '.krpkkkkk', 'kryybggpk', 'kkbggpryk', '.kgpryybk', '.kkkkkkkk', '.kk...kk.'), [1, 6], [rows('p.rr.p', 'pprrpp', 'p.rr.p'), rows('b.yy.b', 'bbyybb', 'b.yy.b'), 'r', 'y', 'm', 'v'], { push: [20, 90], up: [110, 90], fall: 460, life: 1.4, front: true });
  exhaust('geyser', rows('.kkkkk..', 'kCcckSkk', 'kccSSSSk', 'kcSSNNSk', 'kccSSSSk', 'kCcckSkk', '.kkkkk..'), [0, 0], null, {});
  Parts.exhaust['exhaust.geyser'] = {
    rate: [16, 40],
    emit(car, x, y, S) {
      const blow = car.world.time % 3 < 1.1;
      if (!blow && random() > 0.12) return;
      car.world.emit({ x: x - 5 * S, y: y + 3 * S, vx: car.v * 0.6 + (random() - 0.5) * 40, vy: blow ? 200 + random() * 110 : 30, fall: blow ? 420 : 0, life: 1, size: 2, color: tint(['c', 'C', 'w', '#6fb8ea'][floor(random() * 4)]) });
    },
  };
  exhaust('ghosts', rows('...kkkkk', 'kkkvvvVk', 'kwkvvwVk', 'kwkvwwwk', 'kkkvvwVk', '...kkkkk'), [0.7, 3.5], [BITS.ghost], { push: [10, 40], up: [30, 40], life: 2, alpha: 0.85 });
  exhaust('disco', rows('..kkkk..', '.kCisvk.', 'kiwpiCkk', 'ksiCwpsk', 'kpwsiCkk', '.kiCpvk.', '..kkkk..'), [0, 0], null, {});
  Parts.exhaust['exhaust.disco'] = {
    rate: [8, 22],
    emit(car, x, y, S) {
      const a = random() * PI * 2;
      const d = (6 + random() * 16) * S;
      car.world.emit({ x: x - 5 * S + cos(a) * d, y: Math.max(0, y + sin(a) * d), vx: car.v * 0.8, life: 0.45, size: 2, alpha: 0.85, color: tint(any(['p', 'i', 'y', 'm', 'v', 'o'])) });
    },
  };
  exhaust('meteors', rows('.kkkkkk.', 'knoNnNnk', 'kNnNooNk', 'knNkkNnk', 'kNoNkNNk', 'knNnNonk', '.kkkkkk.'), [0.5, 3.2], [rows('.yoo...', 'yonNn..', '.onnNn.', '..NnnN.', '...NN..')], { push: [120, 110], up: [110, 60], fall: 330, life: 1.5, front: true }, (car, x, y, S) => { for (let i = 0; i < 4; i++) car.world.emit({ x: x - 6 * S, y, vx: car.v * 0.2 - 30 - i * 40, vy: 60 + i * 20, fall: 200, life: 0.6, size: 2, grow: -1, color: tint(any(['o', 'y', 'r'])) }); });
  exhaust('parachutes', rows('kkkkkkkk', 'kGGGGGGk', 'kGwwwwGk', 'kGwGGwGk', 'kGwwwwGk', 'kGGGGGGk', 'kkkkkkkk'), [0.5, 2.6], ['r', 'b', 'y'].map((c) => rows(...['.xxwxx.', 'xxwwwxx', 'xxwwwxx', 'k..k..k', '.k.k.k.', '..ggg..', '..gGg..'].map((l) => l.replaceAll('x', c)))), { push: [10, 60], up: [100, 40], fall: 70, life: 2.4, front: true });
})();
