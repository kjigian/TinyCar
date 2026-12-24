// Drift coupes: our own designs, in the spirit of late-night mountain roads. They sit low and slide when you floor it.
(() => {
  const { body, draw, remember, INK, tint } = More;
  const { sin, random } = Math;

  // Every few seconds at speed the back steps out: the car leans, squeals smoke and leaves two dark lines.
  const sliding = (car, t) => car.gas > 0.35 && !car.airborne && !car.lifted && sin(t * 1.1) > (car.combos.has('sideways') ? -0.6 : 0.1);
  const drift = (smoke) => ({
    grip: 0.6, rough: 0.7,
    sway: (car, t) => (sliding(car, t) ? 2.2 + sin(t * 9) * 1.3 : 0),
    tick(car, dt, v) {
      const { world } = car;
      const { S, time } = world;
      // Slammed means it scrapes.
      if (v > 60 && !car.airborne && (car.sag > 0.9 || (sliding(car, time) && random() < dt * 5))) for (let i = 0; i < 2; i++) world.emit({ x: car.x + (10 + random() * 28) * S, y: 1, vx: -60 - random() * 130, vy: 40 + random() * 90, fall: 420, life: 0.35, color: tint(random() < 0.6 ? 'y' : 'o'), front: true });
      if (v < 90 || !sliding(car, time)) return;
      const [rear, front] = car.body.axles;
      const more = car.combos.has('sideways') ? 1.8 : 1;
      for (let n = dt * 34 * more; n > 0; n--) {
        if (random() > n) continue;
        world.emit({ x: car.x + (rear - 3 + random() * 5) * S, y: 1 + random() * 3 * S, vx: car.v * 0.35 - 30 - random() * 50, vy: 16 + random() * 40, size: 2, grow: 5, life: 0.7 + random() * 0.5, alpha: 0.75, color: tint(random() < 0.7 ? smoke[0] : smoke[1]), front: random() < 0.35 });
      }
      if (random() < dt * 40) for (const ax of [rear, front]) world.emit({ x: car.x + (ax - 2) * S, y: 0, size: 1, life: 1.8, alpha: 0.8, color: '#3a3548' });
    },
  });

  body('passcoupe', 48, 16, ({ s, r }) => {
    s('e', 1, [16, 30], [13, 33], [11, 35], [10, 36], [9, 37], [3, 45], [2, 46], [1, 47], [1, 47], [1, 47], [1, 47], [1, 47], [1, 46], [2, 46]);
    r('e', 0, 5, 10, 2);
  }, ({ r, d }) => {
    r('M', 1, 10, 46, 2); r('m', 1, 9, 46); r('c', 14, 3, 7, 4); r('C', 15, 3, 2, 2); r('s', 3, 6, 6); r('s', 38, 7, 6);
    r('#fffaf0', 17, 2, 13); r(INK, 24, 8, 3); r(INK, 22, 3, 1, 10); d('h', [[44, 7]], 2, 2); r('r', 1, 7, 1, 2); r('o', 43, 12, 3); r('d', 5, 13, 38);
  }, { f: [24, 2], t: [22, 1], n: [40, 7], p: [1, 13], x: [10, 37], arch: 1, low: 3, win: [24, 3, 9, 4], color: 'e' }, drift(['w', 's']));

  body('nightslide', 50, 17, ({ s, r }) => {
    s('V', 3, [17, 31], [14, 35], [12, 37], [10, 39], [4, 46], [2, 48], [1, 49], [1, 49], [1, 49], [0, 49], [0, 49], [0, 49], [1, 48], [2, 48]);
    r('K', 0, 0, 12, 2); r('K', 3, 1, 2, 7); r('K', 9, 1, 2, 7);
  }, ({ r, d }) => {
    r('v', 5, 8, 40); r('#b79af0', 17, 4, 14); r('c', 15, 5, 7, 4); r('C', 16, 5, 2, 2); r('p', 1, 11, 48); r('P', 1, 12, 30); r(INK, 23, 5, 1, 9);
    r('S', 1, 0, 10); r('r', 1, 9, 2, 2); r('K', 45, 13, 4, 2); d('K', [[27, 9], [30, 9]], 2); r('h', 47, 9, 2);
  }, { f: [25, 4], t: [23, 3], n: [42, 8], p: [0, 14], x: [11, 39], arch: 1, low: 3, win: [25, 5, 9, 4], color: 'V',
    over: (time, fast) => [
      { x: 4, y: 15, img: remember(`neon${Math.floor(time * 4) % 4}`, () => draw(42, 2, null, ({ r }) => { r(['i', 'p', 'i', 'v'][Math.floor(time * 4) % 4], 11, 0, 20, 1); r(['p', 'i', 'v', 'i'][Math.floor(time * 4) % 4], 14, 1, 14, 1); })) },
      // The headlights come up to have a look when it gets going.
      ...(fast ? [{ x: 39, y: 5, img: remember('lamps', () => draw(6, 4, null, ({ r }) => { r(INK, 0, 0, 6, 4); r('v', 1, 1, 3, 3); r('h', 4, 1, 1, 2); })) }] : []),
    ] }, drift(['#d9c8ff', 'w']));

  body('harborking', 50, 17, ({ s, r }) => {
    s('o', 2, [18, 29], [15, 33], [13, 35], [11, 37], [9, 39], [3, 46], [1, 48], [0, 49], [0, 49], [0, 49], [0, 49], [0, 49], [0, 49], [1, 49], [1, 49]);
    r('w', 0, 3, 11, 2); r('w', 2, 4, 2, 5); r('K', 20, 0, 5, 3); r('K', 39, 5, 4, 3);
  }, ({ r, d, e }) => {
    r('w', 1, 11, 48, 4); r('b', 1, 10, 48); r('u', 18, 3, 10); r('c', 16, 4, 6, 4); r('C', 17, 4, 2, 2); r('O', 5, 8, 34); r('K', 1, 14, 48, 2); r(INK, 23, 4, 1, 9);
    e('w', 29, 11, 3.4, 2.8); r(INK, 28, 9, 3); r(INK, 30, 10, 1, 2); r(INK, 29, 12, 1, 2); r('h', 46, 8, 3, 2); r('r', 0, 8, 1, 2); d('r', [[36, 9]], 5); d('K', [[47, 11], [47, 13]], 3);
  }, { f: [25, 3], t: [23, 0], n: [43, 8], p: [0, 13], x: [10, 39], arch: 1, low: 3, win: [25, 4, 9, 4], color: 'o' }, drift(['w', 'u']));
})();
