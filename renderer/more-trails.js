// Forty-six more trails. trail(id, art pixels between pieces, kinds, how they move). Without `at`, pieces lie on the road.
(() => {
  const { trail, followers, rows, draw, ART, BITS, tint, remember } = More;
  const { random, floor, sin } = Math;
  const any = (list) => list[floor(random() * list.length)];
  const inks = (colors, ...lines) => [...colors].map((c) => rows(...lines.map((l) => l.replaceAll('x', c))));

  // ==================== common ====================
  trail('grass', 5, [rows('g.G', 'gGg'), rows('.g.', 'GgG', 'gGg'), rows('G.g', 'GgG')], { life: 2 });
  trail('pebbles', 8, ['s', 'S', rows('.ss', 'ssS')], { life: 2 });
  trail('mud', 5, [rows('.NNN.', 'NDNNN'), rows('NNDN'), 'N'], { life: 2.2 });
  trail('sand', 2, ['t', 'l', 'T'], { up: [10, 60], drift: [-30, 20], fall: 200, life: 0.7 });
  trail('paws', 13, [rows('n.n.', '....', 'nnn.', 'nnn.')], { life: 2.4 });
  trail('hooves', 13, [rows('N.N', 'N.N', 'NNN')], { life: 2.4 });
  trail('birdprints', 11, [rows('S..', '.S.', 'SSS', '.S.', 'S..')], { life: 2.2 });
  trail('buttons', 14, inks('rbgyv', '.xx.', 'xkkx', '.xx.'), { up: [70, 40], fall: 380, life: 1.6 });
  trail('beads', 6, ['r', 'y', 'm', 'b', 'v'], { size: 2, life: 1.8 });
  trail('popcorn', 11, [Sprites.pop, rows('hh.', 'hyh', '.hh')], { up: [90, 50], fall: 420, life: 1.5 });
  trail('dust', 7, ['#d9cdb8', '#c9bda8'], { up: [10, 16], size: 2, grow: 3, alpha: 0.7, life: 0.9, icon: [rows('.tt.', 'tltt', 'tttT', '.TT.')] });
  trail('puddles', 22, [rows('..cc..', 'cCcccc', '.cccc.'), rows('.ccc.', 'ccCcc')], { life: 2.2 });
  trail('bubbles', 12, [BITS.bubble, rows('cc', 'cc')], { at: [2, 12], up: [20, 24], life: 1.8 });
  trail('seeds', 9, [rows('.s.', 'sws', '.S.'), rows('s.s', '.w.', '.S.')], { at: [6, 12], up: [10, 24], drift: [-30, 40], life: 2 });
  trail('ink', 6, [rows('.VV.', 'VVVV', 'VVV.'), 'V', rows('VV')], { life: 2 });
  trail('crayon', 2, ['p'], { size: 2, life: 2, icon: [rows('pppppp', '.pp.pp')] });
  trail('tape', 5, [rows('yykkk'), rows('kkyyy')], { life: 2.2 });
  trail('arrows', 16, [rows('m...', 'mmm.', 'mmmm', 'mmm.', 'm...')], { life: 1.8 });
  trail('question', 22, [Sprites.text('?', '#8a63d2'), Sprites.text('!', '#e8484f')], { at: [6, 8], up: [16, 10], life: 1.5 });

  // ==================== uncommon ====================
  trail('mushrooms', 15, [rows('.rrr.', 'rwrwr', '..e..', '..e..'), rows('.nnn.', 'nnnnn', '..e..'), rows('.vv.', 'vvvv', '.ee.')], { life: 2.4 });
  trail('candy', 15, [rows('p.rr.p', 'pprwpp', 'p.rr.p'), rows('b.yy.b', 'bbywbb', 'b.yy.b'), rows('w.gg.w', 'wwgLww', 'w.gg.w')], { up: [80, 50], fall: 380, life: 1.7 });
  trail('fish', 20, [BITS.fish, rows('o..oo.', 'ooooko', 'o..oo.')], { at: [0, 2], up: [130, 60], fall: 380, life: 1.2 });
  trail('planes', 24, [rows('.....w', '..wwww', 'wwwwsk', '...sk.'), rows('.....c', '..cccc', 'ccccBk', '...Bk.')], { at: [8, 12], up: [14, 14], drift: [30, 60], life: 2 });
  trail('bats', 22, [BITS.bat[0]], { at: [8, 14], up: [6, 30], drift: [10, 40], life: 1.8, flip: BITS.bat, icon: BITS.bat });
  trail('gems', 18, [BITS.gemR, BITS.gemB, BITS.gemG], { up: [100, 50], fall: 460, life: 1.7, front: true });
  trail('keys', 22, [rows('yy....', 'y.yyyy', 'yy.y.y'), rows('SS....', 'S.SSSS', 'SS.S.S')], { up: [90, 40], fall: 460, life: 1.8 });
  trail('stitches', 8, [rows('rrrr'), rows('rrrr')], { life: 2.4 });
  trail('cones', 30, [rows('..o..', '..o..', '.www.', '.ooo.', 'ooooo')], { life: 2.6 });
  trail('sparks', 3, ['y', 'o', 'w', 'i'], { up: [40, 130], drift: [-60, 60], fall: 420, life: 0.6, min: 40 });
  trail('ladybugs', 18, [rows('.rk.', 'rkrk', '.rk.')], { at: [2, 14], up: [-6, 30], drift: [20, 50], life: 2 });
  trail('dragonflies', 24, [rows('.c.c..', 'mmmmmk', '.c.c..')], { at: [8, 16], up: [-10, 24], drift: [30, 60], life: 1.9, flip: [rows('.c.c..', 'mmmmmk', '.c.c..'), rows('......', 'mmmmmk', '.C.C..')], icon: [rows('.c.c..', 'mmmmmk', '.c.c..')] });
  trail('letters', 20, [BITS.letter], { at: [6, 10], up: [24, 30], drift: [-20, 40], fall: 70, life: 2 });
  trail('sprouts', 14, [rows('.gg.gg', '..gGg.', '...G..'), rows('gg.', '.Gg', '.G.')], { life: 2.4 });
  trail('clouds', 20, [rows('...ccc..', '.ccwwwc.', 'cwwwwwwc', '.cccccc.'), rows('..cc..', 'cwwwwc', '.cccc.')], { at: [2, 10], up: [4, 8], life: 1.9, alpha: 0.9 });
  trail('lanterns', 28, [rows('.kk.', 'orro', 'orro', 'oyyo', '.kk.'), rows('.kk.', 'yooy', 'yooy', 'ywwy', '.kk.')], { at: [6, 10], up: [26, 18], life: 2.4 });

  // ==================== rare ====================
  trail('galaxy', 2, ['v', 'V', 'p', 'i', 'w'], { at: [1, 16], up: [-4, 8], life: 1.3, icon: [Sprites.star, rows('.v.', 'vpv', '.v.')], min: 20 }, (car, x) => random() < 0.12 && car.world.emit({ x, y: car.y + random() * 16 * car.world.S, life: 1.6, art: Sprites.star }));
  followers('ghosts', [BITS.ghost, rows('.sss.', 'swkwk', 'swwws', 'swwws', '.s.s.')], 4, 9, 0, 6);
  followers('ants', [rows('..dd..d', 'dddrddd', '.d.d.d.'), rows('..dd..d', 'dddrddd', 'd.d.d..')], 6, 9, 0);
  followers('sheep', [rows('.sss...', 'swwwsKK', 'sswssKK', '.K..K..'), rows('.sss...', 'swwwsKK', 'sswssKK', 'K..K...')], 4, 10, 2.5);
  trail('vines', 6, [rows('.g.', 'gGg', '.G.', '.G.'), rows('.p.', 'pyp', '.G.', '.G.'), rows('gg.', '.G.', '.Gg', '.G.')], { life: 2.8 });
  // Carriages, coupled up behind.
  Parts.trail['trail.toytrain'] = {
    gap: 1e9, icon: inks('rbg', 'xxxxxxx', 'xhxhxhx', 'xxxxxxx', '.kk.kk.'),
    draw(car) {
      const { world } = car;
      const { S, unit } = world;
      const back = car.v < 0;
      ['r', 'y', 'b', 'g'].forEach((c, i) => {
        const img = remember(`coach${c}`, () => draw(11, 9, ({ r }) => r(c, 0, 0, 11, 7), ({ r }) => { r('h', 2, 2, 3, 2); r('h', 6, 2, 3, 2); r('k', 1, 6, 3, 3); r('k', 7, 6, 3, 3); r('s', 2, 7); r('s', 8, 7); }));
        const away = 6 + i * 13;
        const x = back ? car.x + car.w + away * S : car.x - (away + 11) * S;
        const jog = Math.abs(car.v) > 20 && floor(world.time * 8 + i) % 4 === 0 ? 1 : 0;
        world.g.fillStyle = Sprites.INK;
        world.g.fillRect(world.snap(back ? x - 3 * S : x + 11 * S), world.cv.height - 4 * unit, 3 * unit, unit);
        world.stamp(img, world.snap(x), world.cv.height - (9 + jog) * unit);
      });
    },
  };
  trail('aurora', 4, ['m'], { at: [4, 12], min: 30, icon: [rows('mmiivv', '.mmiivv', '..mmiivv')] }, (car, x) => {
    const { S, time } = car.world;
    const mid = 8 + sin(time * 2.4) * 4;
    ['m', 'i', 'v', 'p'].forEach((c, i) => car.world.emit({ x, y: car.y + (mid + i * 3) * S, vy: 5, size: 4, life: 1.1, alpha: 0.6 - i * 0.12, color: tint(c) }));
  });
  trail('lava', 3, ['o', 'y', 'r'], { size: 2, life: 1.8, min: 15, icon: [rows('.oyo.', 'oyyoo', 'kookk')] }, (car, x) => { if (random() < 0.14) car.world.emit({ x, y: 2, vy: 50 + random() * 60, fall: 190, life: 0.9, size: 1, color: tint(any(['o', 'y'])) }); if (random() < 0.4) car.world.emit({ x, y: 0, size: 1, life: 2.6, color: '#3a3548' }); });
  trail('keyboard', 5, [rows('kwwww', 'kwwww', 'kwwww'), rows('kkkww', 'kkkww', 'kwwww')], { life: 2 }, (car, x) => random() < 0.12 && car.world.emit({ x, y: 14, vy: 34, life: 1.1, art: any(ART.notes) }));
  trail('waves', 8, [rows('...cc...', '.cwwcc..', 'cwbbbbcc', 'bbbbbbbb')], { life: 1.4 }, (car, x) => random() < 0.5 && car.world.emit({ x, y: 10, vy: 60 + random() * 40, vx: -20, fall: 320, life: 0.7, color: tint(any(['c', 'C', 'w'])) }));
  trail('cards', 16, [rows('kkkkk', 'krwrk', 'krrrk', 'kwrwk', 'kwwwk', 'kkkkk'), rows('kkkkk', 'kwkwk', 'kkkkk', 'kwkwk', 'kwwwk', 'kkkkk'), rows('kkkkk', 'kbcbk', 'kcbck', 'kbcbk', 'kcbck', 'kkkkk')], { at: [6, 10], up: [70, 70], drift: [-30, 60], fall: 170, life: 1.9, front: true });
})();
