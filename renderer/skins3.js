// The third set of art-style skins, part one: claymation and manga.
// Same rules as styles.js and moreskins.js.
(() => {
  const { P, oval, ink, dots, inside, rng, lump, hash, wrap, scenery, speedLines, TAU, at, fill, plates } = Styles.tools;
  const { clay, manga } = Styles.STYLES;
  const { add, baked, lay } = Styles;

  // ==================== claymation ====================

  // Shorthand: a named lump of clay in one colour.
  const press = (g, points, color, rand, wobble = 0.4) => {
    const xs = points.map((p) => p[0]);
    const ys = points.map((p) => p[1]);
    const [x, y] = [Math.min(...xs), Math.min(...ys)];
    clay.piece(g, lump(points, wobble, rand), color, '', '', rand, [x - 0.6, y - 0.6, Math.max(...xs) - x + 1.2, Math.max(...ys) - y + 1.2]);
  };
  const pupil = (g, x, y, r) => fill(g, oval(x, y, r), '#241c1a');
  const beat = (s) => Math.floor(s.time * 12) / 12;

  add('body.pig', {
    style: 'clay', size: [43, 21], axles: [11, 31], seat: [18, 3.4], open: true, top: [18, -1], nose: [40, 9], pipe: [1, 16],
    draw(g, take) {
      const rand = rng(take + 71);
      // The tail is one thin sausage, rolled into a curl.
      const curl = (side) => Array.from({ length: 30 }, (_, i) => {
        const a = -0.3 + (i / 29) * TAU * 1.35;
        const r = 2.9 - (i / 29) * 1.7 + side * (0.62 - (i / 29) * 0.2);
        return [-1.2 + Math.cos(a) * r, 8.6 + Math.sin(a) * r * 0.95];
      });
      const tail = new Path2D();
      [...curl(1), ...curl(-1).reverse()].forEach(([x, y], i) => (i ? tail.lineTo(x, y) : tail.moveTo(x, y)));
      tail.closePath();
      clay.piece(g, tail, '#e4809a', '', '', rand, [-5, 4.6, 8, 8]);
      press(g, [[27, 6], [26, 0.4], [30.6, 2.6], [32, 5.6]], '#e4809a', rand, 0.3);
      press(g, [[1, 12.4], [3, 7], [10, 4.2], [20, 4.4], [28, 3.4], [35, 4.4], [39.6, 8.4], [39.8, 14], [36, 19], [28, 21], [12, 21], [4, 18.6]], '#f3a0b4', rand, 0.5);
      press(g, [[31.4, 6.4], [32.6, 0.6], [36.6, 3.4], [37, 6.8]], '#e4809a', rand, 0.3);
      press(g, [[37.6, 7.4], [41.6, 7], [43.4, 10.6], [42, 14.2], [38, 14]], '#e4809a', rand, 0.25);
      for (const y of [9.4, 11.8]) fill(g, oval(41.8, y, 0.55, 0.8), '#8c3f55');
      clay.ball(g, 34.4, 8.6, 1.7, '#fbf6ea', '', '', rand);
      pupil(g, 35, 8.7, 0.8);
      ink(g, P('M34.6 15.4Q37 17 39.4 15.6'), 0.5, '#a8506a');
      clay.ball(g, 32.4, 12.4, 1.4, '#ff8aa6', '', '', rand);
      // It has been in the mud already.
      for (const [x, y, r] of [[6, 16.4, 2.2], [15, 18, 2.6], [22, 16.8, 1.7], [9.6, 12.4, 1.2]]) press(g, [[x - r, y], [x - r * 0.4, y - r * 0.8], [x + r * 0.7, y - r * 0.6], [x + r, y + r * 0.3], [x, y + r * 0.8]], '#8a5a38', rand, 0.5);
      press(g, [[12.4, 6.6], [13, 4.4], [18, 5.2], [23.4, 4.4], [24, 6.6], [18, 7.8]], '#4f9fd0', rand, 0.3);
    },
    scene: {
      id: 'farm', board: '#a6d8f0', ground: '#8a5a38',
      draw(g, s, { thing, place, wobble }) {
        const field = thing('field', 80, 16, (c, rand) => press(c, [[0, 16], [2, 6], [20, 2.4], [42, 5], [62, 2], [78, 6], [80, 16]], '#d8c04e', rand, 0.8), true);
        place(field, -40, -17);
        const barn = thing('barn', 30, 27, (c, rand) => {
          press(c, [[3, 27], [3, 12], [27, 12], [27, 27]], '#c4453c', rand, 0.4);
          press(c, [[0.6, 13], [6, 5], [15, 1], [24, 5], [29.4, 13], [15, 11.4]], '#7a4a3a', rand, 0.4);
          press(c, [[10, 27], [10, 16], [20, 16], [20, 27]], '#fbf0dc', rand, 0.3);
          ink(c, P('M10.6 16.6L19.4 26.4M19.4 16.6L10.6 26.4'), 0.9, '#c4453c');
        }, true);
        scenery(g, s.dist * 0.3, 104, 1, (x) => place(barn, x - 15, -37));
        const hen = thing('hen', 13, 12, (c, rand) => {
          press(c, [[1, 3.6], [4, 5.4], [8, 5], [9, 2], [11.4, 1.6], [12, 5], [10.6, 9], [6, 10.6], [2.4, 8.4]], '#fbf6ee', rand, 0.3);
          press(c, [[9, 2], [9.6, 0.2], [11.6, 0.6], [11.4, 2]], '#e0453c', rand, 0.2);
          press(c, [[11.8, 3], [13.4, 3.8], [11.8, 4.4]], '#ffb52e', rand, 0.1);
          pupil(c, 10.8, 3, 0.4);
          ink(c, P('M5.4 10.4V12M7.6 10.4V12'), 0.5, '#e08a1e');
        });
        const hay = thing('hay', 15, 13, (c, rand) => {
          clay.ball(c, 7.5, 6.8, 6, '#e8c14a', '', '', rand);
          for (const r of [4, 2.4, 1]) ink(c, oval(7.5, 6.8, r), 0.4, 'rgba(130, 90, 20, 0.7)');
        });
        const post = thing('post', 22, 12, (c, rand) => {
          for (const y of [3.4, 7.4]) press(c, [[0, y], [22, y - 0.4], [22, y + 1.4], [0, y + 1.8]], '#b98a5a', rand, 0.3);
          for (const x of [3, 14]) press(c, [[x, 12], [x, 1.4], [x + 1.6, 0], [x + 3.2, 1.4], [x + 3.2, 12]], '#a87848', rand, 0.3);
        });
        scenery(g, s.dist * 0.8, 110, 5, (x, i) => place([post, hen, post, hay, post][i], x - 8, [-14, -14, -14, -15, -14][i] + (i === 1 ? wobble(i) - Math.max(0, Math.sin(beat(s) * 5)) * 1.6 : 0)));
      },
    },
  });

  // Things that live under the sea, hung on wires like everything else.
  const fishes = (thing) => ['#ffb52e', '#e8586a', '#8a6ad0'].map((color, i) => thing(`fish${i}`, 14, 9, (c, rand) => {
    press(c, [[12, 4.4], [14, 1.4], [13.6, 7.6]], color, rand, 0.2);
    press(c, [[0.6, 4.6], [3, 1.8], [7.4, 1], [12.4, 4], [12, 5.4], [7, 8], [3, 7.2]], color, rand, 0.3);
    press(c, [[5.4, 2], [7.4, 1.6], [7, 7.4], [5, 7.2]], '#fbf6ee', rand, 0.1);
    clay.ball(c, 3.2, 3.8, 1, '#fbf6ee', '', '', rand);
    pupil(c, 3, 3.8, 0.5);
  }));
  const weed = (thing) => thing('weed', 9, 20, (c, rand) => {
    for (const [x, lean, color] of [[2.4, -1, '#3f9a5a'], [5.6, 1.4, '#57b46a']]) press(c, [[x, 20], [x - 1 + lean, 13], [x + lean * 0.4, 7], [x + lean * 1.4, 1], [x + 1.4 + lean, 7], [x + 1.4 + lean, 13], [x + 2.4, 20]], color, rand, 0.4);
  });
  const bubbles = (g, s, k, n) => {
    for (let i = 0; i < n; i++) {
      const q = (beat(s) * 0.3 + i / n) % 1;
      const r = 1.1 + (i % 3) * 0.5;
      const ball = baked(`sea.bubble.${i % 3}`, 4.4, 4.4, k, (c) => clay.ball(c, 2.2, 2.2, r, '#d8f2fb', '', '', rng(i)));
      at(g, -30 + wrap(i * 17 - s.dist * 0.4, 62), -4 - q * 38, () => lay(g, ball));
    }
  };

  add('body.sub', {
    style: 'clay', size: [46, 19], axles: [13, 33], seat: [23, 9.6], top: [23, -4], nose: [42, 9], pipe: [1, 12],
    window: oval(23, 9, 5.1),
    behind(g, s, size, k) {
      const blade = baked('sub.blade', 5, 10, k, (c) => press(c, [[2, 0.4], [3.6, 1.4], [3, 5], [3.6, 8.6], [2, 9.6], [0.8, 8.4], [1.8, 5], [0.8, 1.6]], '#ffd05a', rng(4), 0.2));
      at(g, 0.4, 9.6, () => {
        g.scale(1, Math.cos(Sprites.pace({ ...s, time: beat(s) }, 7.2, 14.4)));
        g.translate(-3.4, -5);
        lay(g, blade);
      });
    },
    draw(g, take) {
      const rand = rng(take + 81);
      press(g, [[28, 1], [28, -5], [32.4, -5.6], [32.6, -3.4], [30.2, -3], [30.2, 1]], '#c9ced8', rand, 0.25);
      press(g, [[16.6, 3], [17.4, -2], [28.6, -2], [29.6, 3]], '#e2683a', rand, 0.35);
      press(g, [[2, 6], [-1, 1.6], [4.6, 2.4], [8, 6]], '#e2683a', rand, 0.35);
      press(g, [[1, 10], [4, 5.4], [12, 2.4], [24, 1.6], [36, 2.8], [43, 6], [46, 10], [43, 14.4], [36, 17.6], [24, 18.8], [11, 17.6], [4, 14.4]], '#f08a48', rand, 0.5);
      press(g, [[3, 13.6], [12, 14.6], [24, 15.4], [37, 14.8], [43.4, 13.4], [36, 17.4], [24, 18.6], [11, 17.4]], '#fbf0dc', rand, 0.3);
      for (const [x, r, color] of [[23, 6.4, '#ffd05a'], [23, 5.2, '#7fd0ea'], [36.6, 3, '#ffd05a'], [36.6, 2, '#7fd0ea'], [10, 2.7, '#ffd05a'], [10, 1.8, '#7fd0ea']]) clay.ball(g, x, 9, r, color, '', '', rand);
      for (let i = 0; i < 8; i++) clay.ball(g, 23 + Math.cos((i / 8) * TAU) * 5.8, 9 + Math.sin((i / 8) * TAU) * 5.8, 0.42, '#a8702a', '', '', rand);
      clay.ball(g, 44.6, 9.6, 1.4, '#fff3b0', '', '', rand);
    },
    scene: {
      id: 'sea', board: '#2f86b8', ground: '#e6cd8e',
      draw(g, s, { thing, place, wobble }) {
        const k = g.getTransform().a;
        const chest = thing('chest', 17, 14, (c, rand) => {
          press(c, [[1, 14], [1, 7], [16, 7], [16, 14]], '#9a6238', rand, 0.3);
          for (let i = 0; i < 6; i++) clay.ball(c, 3 + i * 2.2, 6.4 - (i % 2), 1.3, '#ffd05a', '', '', rand);
          press(c, [[0.6, 5], [2, 0.8], [14, 0], [16.4, 4.4], [8, 3.6]], '#7a4a2a', rand, 0.3);
        });
        const star = thing('star', 11, 11, (c, rand) => press(c, Array.from({ length: 10 }, (_, i) => [5.5 + Math.cos((i / 10) * TAU - 1.57) * (i % 2 ? 2.2 : 5.2), 5.6 + Math.sin((i / 10) * TAU - 1.57) * (i % 2 ? 2.2 : 5.2)]), '#f0785a', rand, 0.3));
        const rock = thing('rock', 40, 20, (c, rand) => press(c, [[0, 20], [4, 9], [12, 4], [20, 7], [28, 1.6], [36, 8], [40, 20]], '#5a7f9a', rand, 0.9), true);
        scenery(g, s.dist * 0.3, 110, 2, (x) => place(rock, x - 20, -21));
        fishes(thing).forEach((fish, i) => {
          const x = 36 - wrap(s.time * (3 + i) + i * 31 + s.dist * 0.3, 92);
          const y = -37 + i * 7.5;
          ink(g, P(`M${x + 7} -46V${y + 1.6}`), 0.22, 'rgba(20, 40, 60, 0.7)');
          place(fish, x, y + wobble(i));
        });
        const grass = weed(thing);
        scenery(g, s.dist * 0.8, 112, 7, (x, i) => place(i === 2 ? chest : i === 5 ? star : grass, x - 5, [-22, -20, -16, -23, -21, -12, -22][i] + wobble(i) * 0.6));
        bubbles(g, s, k, 6);
      },
    },
  });

  // One arm: beads of clay on a bent wire, big at the shoulder and small at the tip.
  const INKY = '#8a5cc4';
  const sucker = (k, size, color = INKY) => baked(`octopus.bead.${size}.${color}`, 11, 11, k, (c) => {
    clay.ball(c, 5.5, 5.5, 1 + size * 0.42, color, '', '', rng(size + 3));
    if (size > 1) clay.ball(c, 5.5 + size * 0.12, 5.5 + size * 0.24, 0.3 + size * 0.09, '#f0b8dc', '', '', rng(size));
  });
  const arm = (g, k, n, spot, scale = 1) => {
    for (let i = 0; i < n; i++) {
      const [x, y] = spot(i / (n - 1));
      at(g, x, y, () => {
        g.scale(scale, scale);
        g.translate(-5.5, -5.5);
        lay(g, sucker(k, Math.round(5 - (i / (n - 1)) * 4.4)));
      });
    }
  };
  Styles.tools.arm = arm;

  add('body.octopus', {
    style: 'clay', size: [42, 23], axles: [11, 31], seat: [19, 1.6], open: true, top: [19, -3], nose: [35, 12], pipe: [2, 20],
    behind(g, s, size, k) {
      const t = beat(s);
      for (const [x, way, n] of [[6, -1, 9], [35, 1, 8]]) {
        arm(g, k, n, (q) => [x + way * q * 11, 17 - q * 15 + Math.sin(q * 5 + Sprites.pace({ ...s, time: t }, 2.4, 6) + x) * 3.4 * q], 0.85);
      }
    },
    draw(g, take) {
      const rand = rng(take + 91);
      press(g, [[7, 21], [5, 14], [7, 7.6], [13, 3.4], [20, 2.6], [28, 3.6], [35, 8], [37, 14], [35, 21], [20, 22.6]], INKY, rand, 0.6);
      // Front arms, curled up out of the road.
      for (const [x, way] of [[5, -1], [15, -1], [24, 1], [36, 1]]) {
        for (let i = 0; i < 8; i++) {
          const a = i * 0.62;
          clay.ball(g, x + way * (3 - i * 0.34) * Math.sin(a) + way * 1.4, 20.6 - (3 - i * 0.34) * Math.cos(a) + 0.6, 1.75 - i * 0.14, i % 3 ? INKY : '#a87ad8', '', '', rand);
        }
      }
      for (const [x, r] of [[24.6, 3.6], [32, 3.3]]) {
        clay.ball(g, x, 11, r, '#fbf6ea', '', '', rand);
        pupil(g, x + 0.9, 11.4, r * 0.5);
        fill(g, oval(x + 0.3, 10.4, r * 0.15), '#ffffff');
      }
      ink(g, P('M26.6 16.6Q29 18.4 31.8 16.4'), 0.6, '#4a2a78');
      for (const [x, y, r] of [[11, 10, 1.5], [15.4, 6.6, 1.1], [10, 15, 1], [16.6, 12.6, 1.7]]) clay.ball(g, x, y, r, '#a87ad8', '', '', rand);
      press(g, [[13, 5.4], [13.6, 3], [19, 3.8], [24.6, 3], [25, 5], [19, 6.2]], '#ffb52e', rand, 0.3);
    },
    scene: {
      id: 'reef', board: '#34509c', ground: '#c98fb0',
      draw(g, s, { thing, place, wobble }) {
        const k = g.getTransform().a;
        const wreck = thing('wreck', 44, 28, (c, rand) => {
          press(c, [[2, 15], [10, 18], [32, 17], [43, 9], [38, 26], [9, 28]], '#7a5238', rand, 0.6);
          press(c, [[18, 18], [20, 1], [22, 1], [21.4, 18]], '#94663f', rand, 0.3);
          press(c, [[8.6, 4], [31, 2.4], [31, 4], [8.8, 5.6]], '#94663f', rand, 0.3);
          for (const x of [12, 20, 28]) clay.ball(c, x, 22, 1.9, '#2f3f6a', '', '', rand);
        }, true);
        scenery(g, s.dist * 0.25, 120, 1, (x) => place(wreck, x - 22, -30));
        const coral = thing('coral', 16, 17, (c, rand) => {
          for (const [x, y] of [[8, 14], [8, 11], [5.6, 9], [3.6, 6.6], [3, 3.6], [10.4, 8.6], [12.4, 6], [13, 2.8], [8, 8], [8, 5], [8.4, 2]]) clay.ball(c, x, y, 1.8, '#ff7a6a', '', '', rand);
        });
        const jelly = thing('jelly', 13, 17, (c, rand) => {
          for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) clay.ball(c, 3 + i * 2.4 + Math.sin(j * 1.4 + i) * 0.7, 8 + j * 2.1, 0.75, '#ffc0dc', '', '', rand);
          press(c, [[0.8, 7.4], [2, 2.6], [6.5, 0.6], [11, 2.6], [12.2, 7.4], [6.5, 8.4]], '#ff9ac4', rand, 0.35);
        });
        for (let i = 0; i < 2; i++) {
          const x = -24 + i * 38 + Math.sin(s.time * 0.6 + i) * 4;
          const y = -39 + i * 4 + Math.sin(s.time * 1.2 + i * 2) * 3;
          ink(g, P(`M${x + 6.5} -46V${y + 1}`), 0.22, 'rgba(20, 24, 60, 0.7)');
          place(jelly, x, y);
        }
        const grass = weed(thing);
        scenery(g, s.dist * 0.8, 112, 6, (x, i) => place(i % 2 ? coral : grass, x - 6, (i % 2 ? -19 : -22) + wobble(i) * 0.6));
        bubbles(g, s, k, 5);
      },
    },
  });

  add('body.train', {
    style: 'clay', size: [51, 24], axles: [13, 37], seat: [10.6, 8.6], top: [10, -3], nose: [46, 11], pipe: [1, 21],
    window: P('M5.6 11.6V3.8H15.6V11.6Z'),
    draw(g, take) {
      const rand = rng(take + 101);
      press(g, [[36.6, 9], [37.4, 2.6], [36, -0.6], [44, -0.6], [42.6, 2.6], [43.4, 9]], '#4a4452', rand, 0.35);
      press(g, [[35.2, -0.2], [35.6, -2.4], [44.4, -2.4], [44.8, -0.2]], '#ffd05a', rand, 0.25);
      press(g, [[24, 9], [24.6, 4.6], [28, 2.8], [31.4, 4.6], [32, 9]], '#ffd05a', rand, 0.3);
      press(g, [[15, 7.6], [30, 7], [45, 7.4], [47.4, 11], [47, 17], [44.6, 20], [15, 20]], '#3f8f6a', rand, 0.4);
      for (const x of [22.4, 34]) press(g, [[x, 7], [x + 1.6, 7], [x + 1.6, 19.6], [x, 19.6]], '#ffd05a', rand, 0.15);
      press(g, [[2, 21], [2.2, 1], [18.4, 1], [18.6, 21]], '#d24a40', rand, 0.35);
      press(g, [[4.8, 12], [5, 3.4], [16, 3.4], [16.2, 12]], '#bfe6f2', rand, 0.25);
      press(g, [[-1, 1.8], [2, -1.8], [18, -1.8], [21, 1.8]], '#4a4452', rand, 0.3);
      press(g, [[1, 19.4], [47, 19], [47.4, 22], [1, 22.6]], '#4a4452', rand, 0.35);
      press(g, [[45.6, 19], [48, 18.6], [52, 24], [45.6, 24]], '#d24a40', rand, 0.3);
      clay.ball(g, 47, 11.4, 2.6, '#fff3b0', '', '', rand);
      clay.ball(g, 10.4, 15.8, 1.7, '#ffd05a', '', '', rand);
      // A face, because somebody couldn't help themselves.
      for (const x of [38.6, 42.6]) {
        clay.ball(g, x, 11.4, 1.25, '#fbf6ea', '', '', rand);
        pupil(g, x + 0.4, 11.5, 0.6);
      }
      ink(g, P('M38 14.6Q40.6 16.4 43.4 14.6'), 0.55, '#1f5a40');
    },
    live(g, s, k) {
      // Connecting rod, going round with the wheels.
      const a = Sprites.pace(s, 3, 14);
      const rod = baked('train.rod', 26, 3, k, (c) => press(c, [[0.6, 0.8], [25.4, 0.6], [25.4, 2.2], [0.6, 2.4]], '#c9ced8', rng(3), 0.15));
      at(g, 12.4 + Math.cos(Math.floor(a * 2) / 2) * 1.6, 22 + Math.sin(Math.floor(a * 2) / 2) * 1.6, () => lay(g, rod));
      for (let i = 0; i < 4; i++) {
        const q = (beat(s) * (0.7 + s.speed * 1.4) + i / 4) % 1;
        at(g, 40 - q * (4 + s.speed * 30), -4 - q * 13, () => {
          const size = 0.5 + q * 1.1;
          g.globalAlpha *= q > 0.8 ? (1 - q) * 5 : 1;
          g.scale(size, size);
          g.translate(-4, -4);
          lay(g, Styles.puff('clay', k, i));
        });
      }
    },
    scene: {
      id: 'railway', board: '#9fd0e8', ground: '#8f8478',
      draw(g, s, { thing, place, wobble }) {
        const peak = thing('peak', 48, 30, (c, rand) => {
          press(c, [[0, 30], [12, 14], [22, 2], [28, 6], [38, 16], [48, 30]], '#7f8fae', rand, 0.9);
          press(c, [[15, 12], [22, 1.6], [28, 5.6], [32, 11], [27, 9.6], [24, 13], [20, 10]], '#fbf6ee', rand, 0.5);
        }, true);
        scenery(g, s.dist * 0.2, 116, 2, (x) => place(peak, x - 24, -33));
        const pine = thing('pine', 13, 21, (c, rand) => {
          press(c, [[5.4, 21], [5.4, 15], [7.6, 15], [7.6, 21]], '#8a5a38', rand, 0.2);
          for (const [y, w] of [[17, 6], [12, 5], [7, 3.8]]) press(c, [[6.5 - w, y], [6.5, y - 7], [6.5 + w, y], [6.5, y + 1]], '#3f8a4a', rand, 0.4);
        });
        const sheep = thing('sheep', 15, 12, (c, rand) => {
          ink(c, P('M4.6 9V12M9.6 9V12'), 0.9, '#3a3038');
          for (const [x, y] of [[4, 6], [7, 4.6], [10, 6], [5.4, 8], [8.8, 8]]) clay.ball(c, x, y, 2.4, '#fbf6ee', '', '', rand);
          clay.ball(c, 12.4, 4.8, 1.8, '#4a4048', '', '', rand);
          pupil(c, 13, 4.4, 0.3);
        });
        const signal = thing('signal', 11, 25, (c, rand) => {
          press(c, [[2, 25], [2, 1], [3.8, 1], [3.8, 25]], '#fbf6ee', rand, 0.2);
          press(c, [[3, 2.6], [10.6, 1], [10.8, 3.6], [3, 5.4]], '#e0453c', rand, 0.25);
        });
        scenery(g, s.dist * 0.75, 118, 6, (x, i) => place([pine, sheep, pine, signal, pine, sheep][i], x - 6, [-23, -14, -24, -28, -22, -13][i] + wobble(i) * 0.7));
        const sleeper = thing('sleeper', 6, 3, (c, rand) => press(c, [[0.4, 0.6], [5.6, 0.4], [5.8, 2.4], [0.4, 2.6]], '#7a5238', rand, 0.2), true);
        scenery(g, s.dist, 80, 9, (x) => place(sleeper, x - 3, -3.4));
        ink(g, P('M-36 -3.6H36'), 0.9, '#5a5a66');
      },
    },
  });

  // ==================== manga ====================

  const heart = (x, y, r) => P(`M${x} ${y + r}C${x - r * 1.7} ${y - r * 0.2} ${x - r * 0.9} ${y - r * 1.4} ${x} ${y - r * 0.4}C${x + r * 0.9} ${y - r * 1.4} ${x + r * 1.7} ${y - r * 0.2} ${x} ${y + r}Z`);
  const twinkle = (x, y, r) => P(`M${x} ${y - r}Q${x + r * 0.12} ${y - r * 0.12} ${x + r} ${y}Q${x + r * 0.12} ${y + r * 0.12} ${x} ${y + r}Q${x - r * 0.12} ${y + r * 0.12} ${x - r} ${y}Q${x - r * 0.12} ${y - r * 0.12} ${x} ${y - r}Z`);
  Object.assign(Styles.tools, { heart, twinkle });
  // A paper lantern with a light inside.
  const lantern = (g, x, y, r, sway = 0) => at(g, x, y, () => {
    g.rotate(sway);
    ink(g, P(`M0 0V${r * 0.6}`), 0.4);
    const p = oval(0, r * 1.7, r, r * 1.2);
    ink(g, p, 1.6, '#ffffff');
    fill(g, p, '#ffffff');
    dots(g, [-r, r * 1.6, r, r * 2.9], 0.9, 0.26, '#14121c');
    for (const q of [-0.6, 0, 0.6]) ink(g, P(`M${-r * Math.sqrt(1 - q * q * 0.8)} ${r * (1.7 + q)}Q0 ${r * (1.95 + q)} ${r * Math.sqrt(1 - q * q * 0.8)} ${r * (1.7 + q)}`), 0.3);
    ink(g, p, 0.55);
    for (const d of [0.5, 2.8]) fill(g, P(`M${-r * 0.55} ${r * d - 0.5}h${r * 1.1}v1h${-r * 1.1}Z`), '#14121c');
  });
  Styles.tools.lantern = lantern;

  add('body.ramen', {
    style: 'manga', size: [45, 25], axles: [11, 34], seat: [17, 11], top: [22, -3], nose: [41, 12], pipe: [1, 21],
    window: P('M5 13V3.6H40V13Z'),
    behind: speedLines,
    draw(g) {
      const plate = plates(g, [-2, -4, 47, 25]);
      plate('M4 14V2H41V14Z', 0, 0.8);
      fill(g, P('M5 13V3.6H40V13Z'), '#ffffff');
      // Bottles, bowls and a clock along the back shelf.
      dots(g, [5, 4, 40, 8], 0.95, (x, y) => 0.4 * (1 - (y - 4) / 5), '#14121c');
      for (const x of [26, 28.2, 30.4]) {
        const bottle = P(`M${x} 13V9.4L${x + 0.6} 8V6.6h0.8V8L${x + 2} 9.4V13Z`);
        fill(g, bottle, '#ffffff');
        ink(g, bottle, 0.4);
      }
      const roof = plate('M-1.4 3.4L3 -3H42L46.4 3.4Z', 0.3, 0.95);
      inside(g, roof, () => {
        for (let i = 0; i < 9; i++) if (i % 2) fill(g, P(`M${-2 + i * 5.4} 4L${1 + i * 4.9} -4h4.8L${3.4 + i * 5.4} 4Z`), '#14121c');
      });
      ink(g, roof, 0.95);
      const stall = plate('M2 13H43.4V24.4H2Z', 0, 1);
      inside(g, stall, () => {
        for (let x = 6; x < 44; x += 4.6) ink(g, P(`M${x} 14V25`), 0.35);
        dots(g, [2, 19, 44, 25], 0.95, (x, y) => 0.4 * ((y - 18) / 7), '#14121c');
      });
      plate('M0.4 12.4H45V14.6H0.4Z', 0, 0.8);
      // Today's special.
      const bowl = P('M29.4 9.4H39.4Q38.8 12.6 36.6 13H32.2Q30 12.6 29.4 9.4Z');
      ink(g, bowl, 1.4, '#ffffff');
      fill(g, bowl, '#14121c');
      ink(g, P('M30 10.6H38.8'), 0.4, '#ffffff');
      fill(g, oval(34.4, 9.2, 4.8, 1), '#ffffff');
      ink(g, oval(34.4, 9.2, 4.8, 1), 0.4);
      ink(g, P('M31.4 9.2q1 -1 2 0t2 0t2 0'), 0.35);
      ink(g, P('M36 9L41.4 4.6M37 9.2L42.4 5.2'), 0.45);
      for (const x of [10.6, 34.4]) fill(g, P(`M${x - 5.4} 25a5.4 5 0 0 1 10.8 0Z`), '#14121c');
    },
    live(g, s) {
      // The curtain says what's cooking: ra, a long line, me, n.
      ['ra', 'long', 'me', 'n'].forEach((c, i) => {
        const x = 5 + i * 5.1;
        const sway = Math.sin(s.time * 2.4 + i * 0.7) * 0.5 - s.speed * 2.6;
        const cloth = P(`M${x} 3.6H${x + 4.8}L${x + 4.6 + sway} 6.9Q${x + 2.4 + sway} ${7.4} ${x + 0.2 + sway} 6.9Z`);
        ink(g, cloth, 0.9);
        fill(g, cloth, '#14121c');
        g.save();
        g.translate(x + 1.3 + sway * 0.5, 4);
        g.scale(2.3, 2.3);
        const { strokes } = Styles;
        ink(g, strokes(c), 0.17, '#ffffff');
        g.restore();
      });
      lantern(g, 43.4, 3.4, 2.5, Math.sin(s.time * 2.2) * 0.14 + s.speed * 0.5);
      for (let i = 0; i < 3; i++) {
        const x = 32.4 + i * 2;
        const w = Math.sin(s.time * 3 + i) * 1.1;
        ink(g, P(`M${x} 7.4Q${x + 1.4 + w} 4.6 ${x} 2.4T${x + w - s.speed * 5} -4.4`), 1.5, '#ffffff');
        ink(g, P(`M${x} 7.4Q${x + 1.4 + w} 4.6 ${x} 2.4T${x + w - s.speed * 5} -4.4`), 0.5);
      }
    },
    scene: {
      calm: ['zu', 'ru', 'zu', 'ru'], loud: ['zu', 'ga', 'ga', 'ga'],
      draw(g, s, k) {
        const alley = baked('ramen.alley', 84, 46, k, (c) => dots(c, [0, 0, 84, 46], 1.15, (x, y) => 0.5 - y * 0.006, '#14121c'));
        at(g, -42, -45.4, () => lay(g, alley));
        // Narrow buildings with too many signs.
        scenery(g, s.dist * 0.4, 114, 6, (x, i) => {
          const h = 33 + hash(i, 7) * 10;
          const p = P(`M${x} 1V${-h}H${x + 16}V1Z`);
          fill(g, p, '#ffffff');
          ink(g, p, 0.6);
          for (let a = 0; a < 2; a++) for (let b = 0; b < 4; b++) {
            const w = P(`M${x + 2 + a * 5} ${-h + 4 + b * 7}h3.6v4h-3.6Z`);
            if (hash(i * 3 + a, b) > 0.5) fill(g, w, '#14121c');
            ink(g, w, 0.4);
          }
          const sign = P(`M${x + 12} ${-h + 4}h5v19h-5Z`);
          fill(g, sign, i % 2 ? '#14121c' : '#ffffff');
          ink(g, sign, 0.6);
          [['ra', 'me', 'n'], ['ki', 'ra', 'ra'], ['do', 'ro', 'n']][i % 3].forEach((c, q) => at(g, x + 12.9, -h + 5.4 + q * 5.8, () => {
            g.scale(3.4, 3.4);
            ink(g, Styles.strokes(c), 0.15, i % 2 ? '#ffffff' : '#14121c');
          }));
        });
        const y = (x) => -36 + Math.sin(((x + 38) % 38) / 38 * Math.PI) * 5;
        for (const x0 of [-wrap(s.dist * 0.6, 38) - 38, -wrap(s.dist * 0.6, 38), 38 - wrap(s.dist * 0.6, 38)]) {
          ink(g, P(`M${x0} -36Q${x0 + 19} -26 ${x0 + 38} -36`), 0.4);
          for (const q of [0.25, 0.5, 0.75]) lantern(g, x0 + q * 38, -36 + (1 - (2 * q - 1) ** 2) * 5, 2.6, Math.sin(s.time * 2 + x0 + q * 9) * 0.08);
        }
      },
    },
  });

  add('body.sparkle', {
    style: 'manga', size: [44, 18], axles: [10, 33], seat: [20, 6.8], top: [16, 0], nose: [39, 8], pipe: [1, 14],
    window: P('M12.6 8.8C13 4.8 16 2.6 20.4 2.6C24.6 2.6 28 5 29.4 8.8Z'),
    behind: speedLines,
    draw(g) {
      const plate = plates(g, [-1, 0, 45, 18]);
      const shell = plate('M1.4 16.6C-0.6 12.6 1 9 6 8.2C8.6 3 13.4 0.4 20 0.4C26.6 0.4 30.6 3.2 33 7.4C40 7.6 44.6 9.6 44.6 13.4C44.6 15.6 43.8 16.8 42.8 17.4L3.4 17.6Z', 0.2, 0.9);
      const glass = P('M12.6 8.8C13 4.8 16 2.6 20.4 2.6C24.6 2.6 28 5 29.4 8.8Z');
      fill(g, glass, '#ffffff');
      ink(g, glass, 0.6);
      ink(g, P('M3 13.6C12 12 30 12 38 12.8'), 0.4);
      // Eyes first, headlights second.
      const eye = oval(38, 11.2, 4, 4.6);
      fill(g, eye, '#ffffff');
      inside(g, eye, () => {
        fill(g, oval(38.6, 11.6, 3.2, 4), '#14121c');
        dots(g, [35, 11.6, 42, 16], 0.8, 0.27, '#ffffff');
        fill(g, oval(39.8, 9.2, 1.4, 1.7), '#ffffff');
        fill(g, oval(37, 13, 0.7), '#ffffff');
        fill(g, twinkle(38.4, 14.2, 1.1), '#ffffff');
      });
      ink(g, eye, 0.55);
      manga.stroke(g, 33.4, 10.6, 42.6, 7.6, 1.6);
      for (const [x, y, dx, dy] of [[34.2, 9.2, -2.6, -1.8], [35.8, 7.4, -1.8, -2.6], [38, 6.4, -0.5, -3], [40.4, 6.6, 1.2, -2.6]]) manga.stroke(g, x, y, x + dx, y + dy, 1);
      ink(g, P('M31.4 14.4l1.4 -1.2M33 14.8l1.4 -1.2M34.6 15.2l1.4 -1.2'), 0.35); // blushing
      // A bow big enough to be a spoiler.
      for (const d of ['M6 7.4C1 1 -4 2 -4 6C-4 10 1 11 6 8.4Z', 'M6 7.4C9 0.6 13.6 -0.4 14 3.4C14.2 6.6 10 9 6 8.4Z']) {
        const p = P(d);
        manga.paper(g, p);
        manga.tone(g, p, [-4, 0, 14, 10], 0.5);
        ink(g, p, 0.8);
      }
      ink(g, P('M5 8L0 5.4M5 8L0.4 8.2M7 7.4L11 3.6M7 7.8L11.6 5.8'), 0.35);
      const knot = oval(6, 7.9, 1.8, 1.6);
      fill(g, knot, '#ffffff');
      ink(g, knot, 0.7);
      for (const [x, y, r] of [[23.6, 13.8, 1.7], [17, 14.6, 1.2], [28.6, 14.6, 1]]) fill(g, heart(x, y, r), '#14121c');
      ink(g, shell, 0.9);
      for (const ax of [10, 33]) ink(g, P(`M${ax - 5.6} 17.6a5.6 5.4 0 0 1 11.2 0`), 0.7);
    },
    live(g, s) {
      for (let i = 0; i < 4; i++) {
        const q = (s.time * 0.9 + i / 4) % 1;
        const [x, y] = [[-3, -1], [30, 0], [44, 5], [12, -3]][i];
        const p = twinkle(x + Math.sin(i * 9), y, Math.sin(q * Math.PI) * 3.4);
        ink(g, p, 1.4, '#ffffff');
        fill(g, p, '#14121c');
      }
    },
    scene: {
      calm: ['ki', 'ra', 'ki', 'ra'], loud: ['ki', 'ra', 'ra', 'long'],
      draw(g, s, k) {
        const soft = baked('sparkle.sky', 84, 46, k, (c) => {
          dots(c, [0, 0, 84, 46], 1.5, (x, y) => 0.5 * Math.min(1, Math.max(0, Math.hypot((x - 42) * 0.7, y - 28) / 24 - 0.4)), '#14121c');
          for (let i = 0; i < 13; i++) {
            const p = oval(hash(i, 2) * 84, hash(i, 3) * 40, 2 + hash(i, 4) * 5);
            fill(c, p, 'rgba(255, 255, 255, 0.85)');
            ink(c, p, 0.25);
          }
        });
        at(g, -42, -45.4, () => lay(g, soft));
        const rose = (id, r) => baked(`sparkle.rose.${id}`, r * 2.6, r * 2.6, k, (c) => {
          const m = r * 1.3;
          for (const [x, y, a] of [[-1.1, 0.7, -0.6], [1.1, 0.7, 0.6], [0, 1.2, 0]]) {
            const leaf = oval(m + x * r * 0.75, m + y * r * 0.75, r * 0.6, r * 0.28, a);
            fill(c, leaf, '#14121c');
            ink(c, leaf, 0.4, '#ffffff');
          }
          const bloom = oval(m, m, r * 0.9);
          fill(c, bloom, '#ffffff');
          dots(c, [m - r, m, m + r, m + r], 1, 0.3, '#14121c');
          ink(c, bloom, 0.6);
          for (let i = 0; i < 9; i++) {
            const a = i * 1.25;
            const q = r * (0.12 + i * 0.09);
            const p = new Path2D();
            p.arc(m, m, q, a, a + 2.5);
            ink(c, p, 0.5);
          }
        });
        scenery(g, s.dist * 0.3, 96, 4, (x, i) => at(g, x - 12, i % 2 ? -44 : -22, () => lay(g, rose('big', 8))));
        scenery(g, s.dist * 0.6, 100, 6, (x, i) => at(g, x - 6, -12 - (i % 3) * 13, () => lay(g, rose('small', 4.6))));
        for (let i = 0; i < 9; i++) {
          const p = twinkle(-34 + wrap(i * 19 - s.dist * 0.2, 70), -41 + ((i * 13) % 37), 1 + 3.2 * Math.abs(Math.sin(s.time * 2.2 + i * 1.4)));
          ink(g, p, 1.2, '#ffffff');
          fill(g, p, '#14121c');
        }
        // Petals, for no reason at all.
        for (let i = 0; i < 8; i++) at(g, 40 - wrap(i * 11 + s.time * 6 + s.dist * 0.4, 82), -45 + wrap(i * 17 + s.time * 5, 46), () => {
          g.rotate(s.time * 1.6 + i);
          const p = P('M0 -1.7Q1.7 0 0 1.7Q-1.7 0 0 -1.7Z');
          fill(g, p, '#ffffff');
          ink(g, p, 0.35);
        });
      },
    },
  });

  // Four-pointed throwing star.
  const shuriken = (g, x, y, r, a) => at(g, x, y, () => {
    g.rotate(a);
    const p = new Path2D();
    for (let i = 0; i < 8; i++) {
      const q = (i / 8) * TAU;
      p.lineTo(Math.cos(q) * (i % 2 ? r * 0.34 : r), Math.sin(q) * (i % 2 ? r * 0.34 : r));
    }
    p.closePath();
    ink(g, p, 1.6, '#ffffff');
    fill(g, p, '#14121c');
    for (let i = 0; i < 4; i++) ink(g, P(`M0 0L${Math.cos((i / 4) * TAU) * r * 0.8} ${Math.sin((i / 4) * TAU) * r * 0.8}`), 0.25, '#ffffff');
    fill(g, oval(0, 0, r * 0.17), '#ffffff');
  });
  Styles.tools.shuriken = shuriken;

  add('body.ninja', {
    style: 'manga', size: [47, 16], axles: [10, 36], seat: [21, 6.6], top: [20, 0], nose: [42, 8], pipe: [1, 12],
    window: P('M13 8.4L17.4 3.6H27.4L32.4 8.4Z'),
    behind(g, s, size) {
      speedLines(g, s, size);
      // The two loose ends of the headband.
      for (const [y, long, lag] of [[4.6, 17, 0], [6.2, 13, 1.9]]) {
        const reach = long + s.speed * 15;
        const wave = (q) => Math.sin(Sprites.pace(s, 5, 9) - q * 6 + lag) * q * 2.6 + (1 - s.speed) * q * q * 4;
        const p = new Path2D();
        for (let q = 0; q <= 1.001; q += 0.1) p.lineTo(14 - q * reach, y + wave(q) - 0.7);
        for (let q = 1; q >= -0.001; q -= 0.1) p.lineTo(14 - q * reach, y + wave(q) + 0.9 + q * 0.7);
        p.closePath();
        ink(g, p, 1.8, '#ffffff');
        fill(g, p, '#ffffff');
        manga.tone(g, p, [-20, 0, 16, 14], 0.4);
        ink(g, p, 0.55);
      }
    },
    draw(g) {
      const shell = P('M0 13.4L1.6 9.6L10.4 8.4L16.4 2.6Q22 0.6 28.6 2.6L35 8L45 10L47.6 12.6L46.4 15.4L2 15.8Z');
      ink(g, shell, 2.6, '#ffffff');
      fill(g, shell, '#14121c');
      inside(g, shell, () => {
        // Cloth, wound tight: white seams on black.
        for (let i = 0; i < 12; i++) ink(g, P(`M${-4 + i * 4.6} 17Q${1 + i * 4.6} 11 ${3 + i * 4.6} 7`), 0.35, 'rgba(255, 255, 255, 0.8)');
        dots(g, [0, 8, 48, 10.4], 0.95, 0.3, '#ffffff');
      });
      const slit = P('M13 8.4L17.4 3.6H27.4L32.4 8.4Z');
      fill(g, slit, '#ffffff');
      dots(g, [12, 3, 33, 5.6], 0.95, 0.4, '#14121c');
      ink(g, slit, 0.6);
      // Headband with a plate; the symbol is, of course, a lily pad.
      const band = P('M14.6 5.4L16.6 2.6Q22 0.8 28.2 2.6L31 5L28.4 5.4Q22 3.8 16.8 5.6Z');
      fill(g, band, '#ffffff');
      manga.tone(g, band, [14, 0, 31, 6], 0.44);
      ink(g, band, 0.6);
      const metal = P('M19 1.2H26V4.6H19Z');
      fill(g, metal, '#ffffff');
      ink(g, metal, 0.6);
      const pad = new Path2D();
      pad.arc(22.5, 2.9, 1.15, 0.3, TAU - 0.5);
      pad.lineTo(22.5, 2.9);
      pad.closePath();
      ink(g, pad, 0.35);
      const lamp = P('M39.4 10L45 11.2L41 12.4Z');
      fill(g, lamp, '#ffffff');
      for (const ax of [10, 36]) ink(g, P(`M${ax - 5.8} 15.8a5.8 5.6 0 0 1 11.6 0`), 0.5, '#ffffff');
      shuriken(g, 23, 12, 3, 0.4);
      ink(g, shell, 0.8);
    },
    // Only the eyes. The mask is regulation.
    live(g, s) {
      inside(g, P('M13 8.4L17.4 3.6H27.4L32.4 8.4Z'), () => {
        const mask = P('M16 9.4L16.4 6.4Q21 7.2 25.6 6.4L26 9.4Z');
        fill(g, mask, '#14121c');
      });
      if (s.speed > 0.4) shuriken(g, 50 + ((s.time * 90) % 40), 7, 2, s.time * 20);
    },
    scene: {
      calm: ['shi', 'long', 'n'], loud: ['shi', 'shi', 'shi', 'shi'],
      draw(g, s, k) {
        const night = baked('ninja.night', 84, 46, k, (c) => {
          fill(c, P('M-9 -9H93V55H-9Z'), '#14121c');
          for (let i = 0; i < 50; i++) fill(c, oval(hash(i, 5) * 84, hash(i, 6) * 32, 0.12 + hash(i, 8) * 0.34), '#ffffff');
          const moon = P('M62 6A11 11 0 1 0 71 24A9.4 9.4 0 1 1 62 6Z');
          fill(c, moon, '#ffffff');
          dots(c, [50, 20, 74, 30], 1, 0.22, '#14121c');
          for (const [x, y, w] of [[8, 17, 22], [30, 11, 16], [56, 27, 22]]) fill(c, P(`M${x} ${y}q${w * 0.25} -2.4 ${w * 0.5} 0t${w * 0.5} 0q${-w * 0.25} 2 ${-w * 0.5} 1.2t${-w * 0.5} -1.2Z`), 'rgba(255, 255, 255, 0.75)');
        });
        at(g, -42, -45.4, () => lay(g, night));
        // A castle keep, tier on tier.
        const keep = baked('ninja.keep', 40, 34, k, (c) => {
          for (const [y, w] of [[25, 17], [16, 13], [8, 9]]) {
            const wall = P(`M${20 - w * 0.72} ${y + 9}V${y}H${20 + w * 0.72}V${y + 9}Z`);
            fill(c, wall, '#ffffff');
            ink(c, wall, 0.5);
            for (let i = -2; i <= 2; i++) fill(c, P(`M${20 + i * w * 0.24 - 0.6} ${y + 3}h1.2v3h-1.2Z`), '#14121c');
            const roof = P(`M${20 - w - 3} ${y}Q${20 - w * 0.7} ${y - 1} ${20 - w * 0.4} ${y - 5}H${20 + w * 0.4}Q${20 + w * 0.7} ${y - 1} ${20 + w + 3} ${y}L${20 + w + 1} ${y + 1.6}H${20 - w - 1}Z`);
            ink(c, roof, 1.5, '#ffffff');
            fill(c, roof, '#14121c');
          }
        });
        scenery(g, s.dist * 0.2, 118, 1, (x) => at(g, x - 20, -37, () => lay(g, keep)));
        // Tiled roofs to run along.
        const tiles = baked('ninja.tiles', 48, 14, k, (c) => {
          const p = P('M0 14L3 5Q24 1 45 5L48 14Z');
          fill(c, p, '#ffffff');
          inside(c, p, () => {
            for (let i = 0; i < 17; i++) ink(c, P(`M${i * 3} 15L${3 + i * 2.7} 3`), 0.4);
            for (let j = 0; j < 3; j++) for (let i = 0; i < 17; i++) ink(c, P(`M${i * 3 - 1} ${7 + j * 3}q1.4 1.5 2.8 0`), 0.4);
            dots(c, [0, 9, 48, 14], 0.95, 0.3, '#14121c');
          });
          ink(c, p, 0.8);
          ink(c, P('M2 5Q24 0.6 46 5'), 1.7);
        });
        scenery(g, s.dist * 0.7, 104, 2, (x, i) => at(g, x - 24, -13 - i, () => lay(g, tiles)));
      },
    },
  });

  add('body.oni', {
    style: 'manga', size: [47, 28], axles: [12, 35], seat: [12.6, 7.6], open: true, top: [12, 3], nose: [44, 13], pipe: [1, 25],
    behind(g, s, size) {
      speedLines(g, s, size);
      // Hair, or possibly smoke.
      const rand = rng(8);
      for (let i = 0; i < 11; i++) {
        const y = 1 + i * 1.7;
        const reach = 13 + rand() * 8 + s.speed * 12;
        const w = Math.sin(Sprites.pace(s, 3, 7) + i * 0.8) * 2.4;
        const p = P(`M31 ${y}Q${24 - reach * 0.4} ${y - 4 + w} ${27 - reach} ${y - 5 + w * 1.6 + i * 0.7}Q${24 - reach * 0.3} ${y + 0.6 + w} 31 ${y + 3}Z`);
        ink(g, p, 1.3, '#ffffff');
        fill(g, p, '#14121c');
      }
    },
    draw(g) {
      const plate = plates(g, [-2, 6, 48, 28]);
      // A lacquered cart.
      const cart = P('M1 13.6L22 12.6V27.6H3.4Z');
      ink(g, cart, 2.4, '#ffffff');
      fill(g, cart, '#14121c');
      inside(g, cart, () => {
        for (let i = 0; i < 4; i++) ink(g, P(`M${1 + i * 5.4} 27.6q0.4 -4.4 2.6 -6q-0.4 2.4 1.4 3.4q0.6 -3 0.2 -4.6q2.4 2.8 1.6 7.2`), 0.5, '#ffffff');
        ink(g, P('M0 15.6L24 14.6'), 0.6, '#ffffff');
      });
      ink(g, cart, 0.8);
      // Horns.
      for (const d of ['M25 7C21 3 20.4 -3 23.4 -8.6C24.6 -3.6 27 -0.6 30.4 1.4Z', 'M39.4 1.4C43 -0.6 45.4 -3.6 46.6 -8.6C49.4 -3 48.6 3 44.6 7Z']) {
        const p = plate(d, 0, 0.9);
        inside(g, p, () => {
          for (let y = -6; y < 7; y += 2.1) ink(g, P(`M18 ${y}Q35 ${y + 3} 50 ${y}`), 0.4);
        });
      }
      const face = plate('M22 9C22.6 3 28 0 35 0C42 0 47 3 47.6 9C48 13 46.8 16 47 19C46.4 24.4 41.4 28 35 28C28.6 28 23.4 24.4 22.8 19C23 16 21.6 13 22 9Z', 0.3, 1.1);
      for (const side of [-1, 1]) {
        const x = 35 + side * 5.6;
        const socket = P(`M${x - side * 4} 10.6L${x + side * 4.2} 7.4Q${x + side * 4.6} 13 ${x} 13.4Q${x - side * 3} 13.2 ${x - side * 4} 10.6Z`);
        fill(g, socket, '#14121c');
        fill(g, oval(x, 10.8, 1.9, 1.5), '#ffffff');
        fill(g, oval(x + 0.3, 10.8, 0.6), '#14121c');
        manga.stroke(g, x - side * 5.4, 10.4, x + side * 6.4, 4.4, 3);
        ink(g, P(`M${x + side * 2} 15q${side * 3} 1 ${side * 4} 4`), 0.55);
      }
      ink(g, P('M34 4L33.4 7M36 4L36.6 7M35 3V6.4'), 0.55);
      const nose = P('M32 17Q31 14 33.4 13L35 11L36.6 13Q39 14 38 17Q35 18.6 32 17Z');
      fill(g, nose, '#ffffff');
      ink(g, nose, 0.7);
      const mouth = P('M26 19Q35 17 44 19Q44.6 25 35 25.8Q25.4 25 26 19Z');
      fill(g, mouth, '#14121c');
      for (let i = 0; i < 7; i++) fill(g, P(`M${27.4 + i * 2.2} 18.8h1.9v2.2h-1.9Z`), '#ffffff');
      for (const [x, d] of [[28.4, -1], [41.6, 1]]) {
        const fang = P(`M${x - 1.4} 24.6Q${x + d} 20 ${x + d * 1.6} 15.6Q${x + d * 2.4 + 0.4} 21 ${x + 1.4} 24.8Z`);
        fill(g, fang, '#ffffff');
        ink(g, fang, 0.6);
      }
      ink(g, face, 1.1);
    },
    scene: {
      calm: ['do', 'ro', 'do', 'ro'], loud: ['do', 'do', 'do', 'do'],
      draw(g, s, k) {
        const dusk = baked('oni.dusk', 84, 46, k, (c) => {
          dots(c, [0, 0, 84, 46], 1.15, (x, y) => 0.56 - Math.max(0, y - 6) * 0.01, '#14121c');
          fill(c, P('M0 46V31Q10 22 20 27T44 21T66 27T84 22V46Z'), '#14121c');
        });
        at(g, -42, -45.4, () => lay(g, dusk));
        // A path of shrine gates.
        const gate = (id, r) => baked(`oni.gate.${id}`, 34 * r, 36 * r, k, (c) => {
          c.scale(r, r);
          for (const x of [7, 24]) {
            const post = P(`M${x} 36L${x + 0.6} 7H${x + 2.6}L${x + 3.2} 36Z`);
            ink(c, post, 1.4, '#ffffff');
            fill(c, post, '#ffffff');
            dots(c, [x + 1.4, 7, x + 3, 36], 0.85, 0.3, '#14121c');
            ink(c, post, 0.7);
          }
          for (const d of ['M0 2Q17 5.6 34 2L33 6.4Q17 9 1 6.4Z', 'M4 11.4H30V13.6H4Z']) {
            const p = P(d);
            ink(c, p, 1.4, '#ffffff');
            fill(c, p, '#14121c');
          }
        });
        scenery(g, s.dist * 0.35, 96, 2, (x) => at(g, x - 12, -26, () => lay(g, gate('far', 0.7))));
        scenery(g, s.dist * 0.75, 120, 2, (x) => at(g, x - 17, -37, () => lay(g, gate('near', 1))));
        // Wisps that keep up without trying.
        for (let i = 0; i < 5; i++) wisp(g, Math.sin(s.time * 0.7 + i * 1.7) * 31, -20 + Math.sin(s.time * 1.3 + i * 2.3) * 14, 2 + (i % 2), s.time + i);
      },
    },
  });

  // Ghost fire: a drop of white with a restless tail.
  const wisp = (g, x, y, r, t) => {
    const w = Math.sin(t * 7) * r * 0.5;
    const p = P(`M${x - r} ${y}Q${x - r} ${y - r * 1.4} ${x + w} ${y - r * 3.4}Q${x + r * 1.1 + w * 0.3} ${y - r * 1.6} ${x + r} ${y}A${r} ${r} 0 0 1 ${x - r} ${y}Z`);
    ink(g, p, 1.6, '#ffffff');
    fill(g, p, '#ffffff');
    ink(g, p, 0.6);
    ink(g, P(`M${x - r * 0.4} ${y + r * 0.2}q${r * 0.2} ${-r} ${r * 0.5 + w * 0.3} ${-r * 1.5}`), 0.4);
  };
  Styles.tools.wisp = wisp;
})();
