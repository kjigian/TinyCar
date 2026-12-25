// Ten more bodies in the five smooth art styles, each with a place of its own to drive through.
// Same rules as styles.js: art pixels from the top left of the body, y going down. In a scene,
// 0,0 is the road under the middle of the car and s.dist is how far it has driven.
(() => {
  const { P, oval, ink, dots, inside, down, glow, rng, lump, hash, wrap, scenery, sweep, speedLines, TAU } = Styles.tools;
  const { clay, manga, comic, marble, aero } = Styles.STYLES;
  const { add, baked, lay } = Styles;
  const at = (g, x, y, draw) => {
    g.save();
    g.translate(x, y);
    draw();
    g.restore();
  };
  const box = (x, y, w, h, r) => {
    const p = new Path2D();
    p.roundRect(x, y, w, h, r);
    return p;
  };
  const fill = (g, path, color) => {
    g.fillStyle = color;
    g.fill(path);
  };

  // ==================== claymation ====================

  add('body.teapot', {
    style: 'clay', size: [46, 23], axles: [13, 32], seat: [22, 1], open: true, top: [22, -3], nose: [36, 9], pipe: [3, 20],
    // The lid is pushed back like a hatch, because somebody lives in there.
    behind(g, s, size, k) {
      const take = Math.floor(s.time * 12) % 3;
      const lid = baked(`teapot.lid.${take}`, 18, 9, k, (c) => {
        const rand = rng(take + 5);
        clay.piece(c, lump([[1, 7.4], [3, 4], [9, 2.2], [15, 4], [17, 7.4], [9, 8.6]], 0.35, rand), '#f7f0e2', '', '', rand, [1, 2, 16, 7]);
        clay.ball(c, 9, 1.8, 1.7, '#e0524a', '', '', rand);
      });
      at(g, 12, 5, () => {
        g.rotate(-1.05 + Math.sin(Math.floor(s.time * 12) * 0.9) * (0.05 + s.speed * 0.12));
        g.translate(-2, -9);
        lay(g, lid);
      });
    },
    draw(g, take) {
      const rand = rng(take + 21);
      // Handle: a rolled sausage bent into a ring.
      for (let i = 0; i < 9; i++) {
        const a = 1.1 + (i / 8) * 4.1;
        clay.ball(g, 6.6 + Math.cos(a) * 6, 12 + Math.sin(a) * 6.2, 1.9, '#e0524a', '', '', rand);
      }
      // Spout, then the belly of the pot in front of it.
      clay.piece(g, lump([[32, 10.6], [37, 8.4], [40.4, 3.6], [41.6, 0.6], [46.4, 1.2], [45, 5.6], [42, 12], [37.4, 17.4], [32, 18.6]], 0.4, rand), '#4f9fd0', '', '', rand, [32, 0, 15, 19]);
      clay.piece(g, lump([[8, 14], [9.4, 9.4], [14, 6.2], [22, 5.2], [30, 6.2], [34.6, 9.4], [36, 14], [34, 19], [29.6, 22.4], [14.4, 22.4], [10, 19]], 0.5, rand), '#6cb8e0', '', '', rand, [8, 5, 28, 18]);
      for (const [x, y, r] of [[13.4, 11.4, 1.7], [19.4, 9.6, 1.5], [26, 10.4, 1.8], [31.4, 12.6, 1.5], [16.6, 16, 1.6], [22.8, 15.4, 1.9], [28.8, 17.2, 1.5]]) clay.ball(g, x, y, r, '#f7f0e2', '', '', rand);
      // A coil of clay round the opening.
      for (let i = 0; i < 9; i++) clay.ball(g, 15.6 + i * 1.6, 5.8 - Math.sin((i / 8) * Math.PI) * 0.6, 1.15, '#e0524a', '', '', rand);
    },
    // Steam, made of clay, taken off the wire and put back twelve times a second.
    live(g, s, k) {
      const beat = Math.floor(s.time * 12) / 12;
      for (let i = 0; i < 3; i++) {
        const q = (Sprites.pace({ ...s, time: beat }, 0.55, 1) + i / 3) % 1;
        const puff = Styles.puff('clay', k, i);
        at(g, 45 + q * 4 - s.speed * q * 26 + Math.sin(q * 7 + i) * 1.2, -1 - q * 13, () => {
          const size = 0.45 + q * 0.7;
          g.globalAlpha *= q > 0.8 ? (1 - q) * 5 : 1;
          g.scale(size, size);
          g.translate(-4, -4);
          lay(g, puff);
        });
      }
    },
    scene: {
      id: 'kitchen', board: '#f2cf96', ground: '#d9665c',
      draw(g, s, { thing, place, wobble }) {
        const window = thing('window', 24, 20, (c, rand) => {
          clay.piece(c, lump([[1, 1], [12, 0.6], [23, 1], [23.4, 10], [23, 19], [12, 19.4], [1, 19], [0.6, 10]], 0.3, rand), '#fbf6ee', '', '', rand, [0, 0, 24, 20]);
          for (const [x, y] of [[3, 3], [13, 3], [3, 11], [13, 11]]) clay.piece(c, lump([[x, y], [x + 8, y], [x + 8, y + 6.4], [x, y + 6.4]], 0.25, rand), '#8fc7e8', '', '', rand, [x, y, 8, 6.4]);
        }, true);
        place(window, -30, -39);
        const spoon = thing('spoon', 7, 17, (c, rand) => {
          clay.piece(c, lump([[2.8, 0], [4.2, 0], [4.3, 9], [2.7, 9]], 0.15, rand), '#c9ced8', '', '', rand, [2.6, 0, 2, 9]);
          clay.ball(c, 3.5, 12, 2.9, '#c9ced8', '', '', rand);
        });
        ink(g, P('M-36 -38.4Q14 -35.4 36 -38.4'), 0.35, 'rgba(90, 60, 40, 0.8)');
        for (let i = 0; i < 4; i++) {
          at(g, 3 + i * 9, -37.6, () => {
            g.rotate(wobble(i) * 0.2);
            g.translate(-3.5, 0);
            lay(g, spoon);
          });
        }
        const cup = thing('cup', 16, 13, (c, rand) => {
          for (let i = 0; i < 5; i++) clay.ball(c, 12.4 + Math.cos(-1.3 + i * 0.65) * 2.4, 6.6 + Math.sin(-1.3 + i * 0.65) * 2.8, 0.95, '#f0a83c', '', '', rand);
          clay.piece(c, lump([[1, 2], [7, 1.4], [13, 2], [12.4, 8], [10, 12], [4, 12], [1.6, 8]], 0.35, rand), '#f0a83c', '', '', rand, [1, 1, 12, 11]);
          clay.piece(c, lump([[2, 2.4], [7, 1.6], [12, 2.4], [7, 3.4]], 0.2, rand), '#8a5330', '', '', rand, [2, 1.6, 10, 2]);
        });
        const cookie = thing('cookie', 12, 12, (c, rand) => {
          clay.ball(c, 6, 6, 5.4, '#d9a05a', '', '', rand);
          for (const [x, y] of [[4, 4], [7.6, 3.4], [8.4, 7], [5.4, 8.2], [3, 7]]) clay.ball(c, x, y, 0.85, '#5a3320', '', '', rand);
        });
        const cake = thing('cake', 16, 16, (c, rand) => {
          clay.piece(c, lump([[2, 8], [14, 8], [12.6, 15.6], [3.4, 15.6]], 0.3, rand), '#e88ab0', '', '', rand, [2, 8, 12, 8]);
          clay.piece(c, lump([[1, 8.6], [2, 5], [8, 1.6], [14, 5], [15, 8.6], [8, 9.8]], 0.4, rand), '#fbf6ee', '', '', rand, [1, 1.6, 14, 8]);
          clay.ball(c, 8, 1.8, 1.5, '#e0524a', '', '', rand);
        });
        scenery(g, s.dist * 0.8, 108, 6, (x, i) => place([cup, cookie, cake][i % 3], x, [-15, -14, -18][i % 3] + wobble(i)));
      },
    },
  });

  const DINO = '#46b39a';
  add('body.dino', {
    style: 'clay', size: [51, 28], axles: [13, 33], seat: [25.6, 7.4], open: true, top: [25, 3], nose: [44, 3], pipe: [2, 25],
    draw(g, take) {
      const rand = rng(take + 41);
      // Spikes first, pressed into the back.
      for (const [x, y, a, r] of [[4.4, 19.6, -0.9, 0.8], [8.6, 15.4, -0.7, 1], [13.6, 12.2, -0.4, 1.15], [18.8, 10.8, -0.1, 1.1], [36.4, 10, -1, 0.9], [38, 5, -1.1, 0.8], [41, 1.2, -0.8, 0.7]]) {
        at(g, x, y, () => {
          g.rotate(a);
          g.scale(r, r);
          clay.piece(g, lump([[-2.2, 1.6], [0, -4], [2.2, 1.6]], 0.3, rand), '#f0883a', '', '', rand, [-2.4, -4, 4.8, 6]);
        });
      }
      clay.piece(g, lump([[0, 23.6], [5, 19.6], [11, 14.4], [19, 11.6], [27, 12], [34, 13.4], [38, 9.6], [40, 3.6], [43.6, 0.6], [48.6, 1.4], [51, 4.6], [49.4, 7.6], [45.6, 8.2], [44.6, 13], [41.4, 20], [37.6, 25.6], [32, 28], [14, 28], [8, 26.6], [3, 25.6]], 0.5, rand), DINO, '', '', rand, [0, 0, 51, 28]);
      clay.piece(g, lump([[14, 23], [24, 21], [34, 21.6], [38.6, 16.4], [40.4, 17.6], [36.6, 24.6], [31, 27.6], [16, 27.6]], 0.4, rand), '#c9ecc0', '', '', rand, [14, 16, 27, 12]);
      for (const [x, y, r] of [[13.4, 17.4, 1.7], [18.6, 15, 1.2], [35, 16.6, 1.3], [9.6, 20.4, 1.1], [41.4, 9.6, 0.9]]) clay.ball(g, x, y, r, '#2f8f86', '', '', rand);
      // Haunches.
      for (const x of [13, 33]) clay.piece(g, lump([[x - 6, 27.4], [x - 5.2, 22], [x, 19.6], [x + 5.2, 22], [x + 6, 27.4]], 0.4, rand), '#3fa58e', '', '', rand, [x - 6, 19.6, 12, 8]);
      clay.ball(g, 45.2, 2.8, 1.9, '#fbf6ea', '', '', rand);
      fill(g, oval(45.8, 2.9, 0.85), '#241c1a');
      fill(g, oval(49.8, 3.9, 0.35), 'rgba(20, 60, 50, 0.8)');
      ink(g, P('M45.6 6.4Q48 7 50 5.8'), 0.5, '#1f5a50');
      // Saddle.
      clay.piece(g, lump([[19.6, 13.6], [20, 11.2], [25.6, 12], [31, 11.4], [31.6, 13.8], [25.6, 14.8]], 0.3, rand), '#c9577c', '', '', rand, [19, 11, 13, 4]);
    },
    scene: {
      id: 'jurassic', board: '#fbd08a', ground: '#b98445',
      draw(g, s, { thing, place, wobble }) {
        const volcano = thing('volcano', 46, 32, (c, rand) => {
          clay.piece(c, lump([[0, 32], [9, 19], [16, 6], [20, 4], [28, 4], [31, 7], [38, 20], [46, 32]], 0.7, rand), '#80505c', '', '', rand, [0, 4, 46, 28]);
          clay.piece(c, lump([[16.4, 5.6], [23, 3], [30.4, 5.4], [30, 9], [27.6, 8], [27, 15], [25, 16.4], [23.6, 9], [21, 9.4], [20.4, 12.4], [18.4, 12], [18, 8.6]], 0.35, rand), '#ff6a2a', '', '', rand, [16, 3, 15, 14]);
        }, true);
        place(volcano, -47, -35);
        for (let i = 0; i < 3; i++) {
          const q = (Math.floor(s.time * 12) / 12 * 0.4 + i / 3) % 1;
          const smoke = Styles.puff('clay', g.getTransform().a, i);
          place(smoke, -28 + Math.sin(i * 3 + q * 4) * 2 + q * 4, -36 - q * 7);
        }
        const flyer = thing('flyer', 22, 12, (c, rand) => {
          clay.piece(c, lump([[0, 3], [7, 2], [11, 5], [15, 2], [22, 3.4], [16, 6.4], [12, 9], [9, 8.4], [6, 6]], 0.35, rand), '#a56cc0', '', '', rand, [0, 2, 22, 8]);
          clay.piece(c, lump([[11, 4.4], [13, 2], [18.6, 1.2], [14.6, 3.6], [13, 5.6]], 0.2, rand), '#c48add', '', '', rand, [11, 1, 8, 5]);
          fill(c, oval(13.4, 3.1, 0.4), '#241c1a');
        });
        const fx = 14 + Math.sin(s.time * 0.5) * 6;
        ink(g, P(`M${fx + 10} -46V-36`), 0.25, 'rgba(60, 40, 40, 0.8)');
        place(flyer, fx + wobble(3), -39.6 + wobble(4));
        const palm = thing('palm', 20, 25, (c, rand) => {
          for (let i = 0; i < 6; i++) clay.ball(c, 9.4 + Math.sin(i * 0.5) * 1.4, 23 - i * 2.8, 1.75, '#a06a3c', '', '', rand);
          for (const [x, y] of [[1, 9], [3, 3.4], [10, 0.8], [17, 3.4], [19.4, 9]]) clay.piece(c, lump([[10, 7.4], [(10 + x) / 2 - 0.6, (6 + y) / 2 - 1.6], [x, y], [(10 + x) / 2 + 0.8, (7 + y) / 2 + 1.4]], 0.3, rand), '#4f9a3c', '', '', rand, [Math.min(10, x), Math.min(7, y), Math.abs(10 - x) + 1, Math.abs(7 - y) + 2]);
        });
        const fern = thing('fern', 14, 10, (c, rand) => {
          for (const x of [1, 4, 7.4, 10.6, 13]) clay.piece(c, lump([[6, 10], [(6.6 + x) / 2 - 0.7, 5], [x, 1 + Math.abs(x - 7) * 0.5], [(7.4 + x) / 2 + 0.7, 5.4], [8, 10]], 0.2, rand), x % 2 ? '#6cb046' : '#4f9a3c', '', '', rand, [Math.min(6, x), 0, 8, 10]);
        });
        const egg = thing('egg', 9, 10, (c, rand) => {
          clay.ball(c, 4.5, 5.6, 4, '#f7f0e2', '', '', rand);
          for (const [x, y] of [[3, 4.4], [6, 5.4], [4.2, 7.6]]) clay.ball(c, x, y, 0.8, '#46b39a', '', '', rand);
        });
        scenery(g, s.dist * 0.8, 116, 6, (x, i) => place([palm, fern, egg][i % 3], x, [-27, -12, -12][i % 3] + wobble(i)));
      },
    },
  });

  // ==================== manga ====================

  const plates = (g, area) => (d, tone = 0, w = 0.75) => {
    const p = P(d);
    manga.paper(g, p);
    if (tone) manga.tone(g, p, area, tone);
    ink(g, p, w);
    return p;
  };

  add('body.ronin', {
    style: 'manga', size: [46, 22], axles: [10, 36], seat: [21.6, 7.8], top: [21, -6], nose: [41, 14], pipe: [1, 18],
    window: P('M10.8 11.4L12.2 2.8H30.6L33 11.4Z'),
    behind(g, s, size) {
      speedLines(g, s, size);
      // A long scarf, and wind that exists only for it.
      for (const [y, long, lag] of [[8.2, 20, 0], [10, 15, 1.7]]) {
        const reach = long + s.speed * 16;
        const wave = (q) => Math.sin(Sprites.pace(s, 4, 8) - q * 5 + lag) * q * 3.4 + (1 - s.speed) * q * q * 3;
        const top = [];
        const low = [];
        for (let q = 0; q <= 1.001; q += 0.1) {
          top.push([11 - q * reach, y + wave(q) - 1 - q * 0.6]);
          low.push([11 - q * reach, y + wave(q) + 1 + q * 1.3]);
        }
        const p = new Path2D();
        [...top, [11 - reach * 0.93, y + wave(1) + 0.2], ...low.reverse()].forEach(([a, b]) => p.lineTo(a, b));
        p.closePath();
        ink(g, p, 2, '#ffffff');
        fill(g, p, '#14121c');
      }
    },
    draw(g) {
      const plate = plates(g, [-2, 0, 48, 22]);
      plate('M10 11.6L12 2H31L34 11.6Z');
      fill(g, P('M10.8 11.4L12.2 2.8H30.6L33 11.4Z'), '#ffffff');
      dots(g, [12, 2, 32, 7], 0.95, (x, y) => 0.44 * (1 - (y - 2) / 7), '#14121c'); // the hat's shadow
      const shell = plate('M1 14L3.4 11.4L10 10.8H33L37 12L44.6 13.4L46.6 16L46 21.4L1.6 21.6L0.4 18Z', 0.27, 0.95);
      ink(g, shell, 0.95);
      manga.stroke(g, 3, 13.4, 36, 13, 0.8);
      manga.stroke(g, 45.6, 15, 35, 13.4, 0.9);
      // Straw hat for a roof: woven rings and rays to the point.
      const hat = plate('M-0.6 3.4L20 -6.6Q21.6 -7.4 23.2 -6.6L43.4 3.4C33 5.4 10 5.4 -0.6 3.4Z', 0, 1);
      inside(g, hat, () => {
        for (let i = 0; i <= 14; i++) manga.stroke(g, -2 + i * 3.35, 5.2, 21.4, -7, 0.42);
        for (const q of [0.3, 0.55, 0.8]) ink(g, P(`M${21.5 - 23 * q} ${-7 + 10.6 * q}Q21.5 ${-7 + 13.6 * q} ${21.5 + 23 * q} ${-7 + 10.6 * q}`), 0.35);
        dots(g, [-2, -7, 14, 6], 0.95, 0.26, '#14121c');
      });
      ink(g, hat, 1);
      // Headlight with a past.
      const lamp = P('M37.6 14.4L44.8 15.5L41.4 17.2Z');
      fill(g, lamp, '#ffffff');
      ink(g, lamp, 0.5);
      fill(g, oval(41.6, 15.7, 0.75), '#14121c');
      ink(g, P('M39 12.8L42.6 18.6M40 17.4L42.2 16.4M39.2 15.4L41 14.6'), 0.4);
      for (const ax of [10, 36]) fill(g, P(`M${ax - 5.4} 22a5.4 5.2 0 0 1 10.8 0Z`), '#14121c');
      // The sword stays in its scabbard. It has never been needed.
      const sheath = P('M-5 13.4L20.6 17.4L20.2 19.6L-5.6 15.6Q-7 14.2 -5 13.4Z');
      ink(g, sheath, 1.8, '#ffffff');
      fill(g, sheath, '#14121c');
      manga.stroke(g, -4, 14.2, 19, 17.8, 0.4);
      ink(g, P('M-3.4 14.6L18.6 18'), 0.3, '#ffffff');
      const grip = P('M21.6 17.4L30.4 18.8L30 21L21.2 19.8Z');
      manga.paper(g, grip);
      ink(g, grip, 0.5);
      for (let i = 0; i < 4; i++) fill(g, P(`M${22.8 + i * 2.1} ${18.1 + i * 0.33}l0.9 1l-1.1 0.7l-0.8 -0.9Z`), '#14121c');
      ink(g, P('M21.4 16L20.6 21.2'), 1.5, '#ffffff');
      ink(g, P('M21.4 16L20.6 21.2'), 0.9);
    },
    scene: {
      calm: ['za', 'za'], loud: ['zu', 'ga', 'ga'],
      draw(g, s, k) {
        const night = baked('ronin.night', 84, 46, k, (c) => {
          dots(c, [0, 0, 84, 46], 1.15, (x, y) => 0.43 - Math.max(0, y - 10) * 0.009, '#14121c');
          const moon = oval(52, 17, 13);
          fill(c, moon, '#ffffff');
          dots(c, [40, 6, 64, 30], 1.3, (x, y) => (Math.hypot(x - 55, y - 21) < 4 || Math.hypot(x - 46, y - 13) < 2.6 ? 0.3 : 0), '#14121c');
          ink(c, moon, 0.7);
          // Far hills in flat black with one small shrine gate.
          fill(c, P('M0 46V36Q12 28 26 34T52 33T84 35V46Z'), '#14121c');
          ink(c, P('M61 34V25M67 34V25M59 25.4H69M60 28H68'), 1.1, '#14121c');
        });
        at(g, -42, -45.4, () => lay(g, night));
        // Bamboo close by.
        const stalk = baked('ronin.bamboo', 16, 50, k, (c) => {
          for (let i = 0; i < 5; i++) {
            const p = P(`M5.4 ${i * 10}Q6.2 ${i * 10 + 5} 5.4 ${i * 10 + 9.4}H9.6Q8.8 ${i * 10 + 5} 9.6 ${i * 10}Z`);
            fill(c, p, '#ffffff');
            inside(c, p, () => dots(c, [7.4, i * 10, 10, i * 10 + 10], 0.9, 0.34, '#14121c'));
            ink(c, p, 0.55);
          }
          for (const [x, y, d] of [[9, 10, 1], [6, 20, -1], [9, 30, 1]]) for (const r of [-2, 1, 4]) manga.stroke(c, x, y, x + d * 6.4, y + r, 2);
        });
        scenery(g, s.dist * 0.7, 96, 5, (x, i) => at(g, x - 8, -48 + (i % 2) * 3, () => lay(g, stalk)));
        for (let i = 0; i < 7; i++) {
          const x = 38 - wrap(i * 13 + s.time * 7 + s.dist * 0.5, 80);
          const y = -44 + wrap(i * 17 + s.time * 5, 44);
          at(g, x, y, () => {
            g.rotate(s.time * 2 + i);
            const leaf = P('M-2 0Q0 -1.3 2 0Q0 1.3 -2 0Z');
            ink(g, leaf, 0.8, '#ffffff');
            fill(g, leaf, '#14121c');
          });
        }
      },
    },
  });

  add('body.kaiju', {
    style: 'manga', size: [45, 30], axles: [12, 33], seat: [30.6, 15.4], top: [28, 0], nose: [41, 9], pipe: [1, 27],
    window: P('M18.6 13C21 9.8 40 9.2 43 12.8C43.4 18 38 21.4 30.6 21.4C23.4 21.4 18.6 18.4 18.6 13Z'),
    behind(g, s, size) {
      speedLines(g, s, size);
      const wag = Math.sin(Sprites.pace(s, 3, 6)) * 2.6;
      const tail = P(`M10 17Q-2 18 -7 ${11 + wag}Q-9 ${8 + wag} -7.6 ${4 + wag}Q-11 ${10 + wag} -10 ${17 + wag * 0.6}Q-6 27 11 28Z`);
      manga.paper(g, tail);
      manga.tone(g, tail, [-12, 6, 12, 28], 0.42);
      ink(g, tail, 0.9);
    },
    draw(g) {
      const plate = plates(g, [-4, -4, 48, 32]);
      for (const [x, y, a, r] of [[3.6, 19, -1.3, 1], [5.4, 12.4, -1, 1.25], [10.6, 6.4, -0.65, 1.2]]) {
        at(g, x, y, () => {
          g.rotate(a);
          g.scale(r, r);
          plates(g, [-4, -6, 4, 4])('M-3 2.4L0.4 -5.4L3 2.4Z', 0.3, 0.7);
        });
      }
      plate('M16.6 3.4C12 1 10.4 -3 11.6 -8C14 -4.6 17.6 -3 22 -1.4Z', 0, 0.9);
      plate('M37.4 -0.6C41 -2.4 43.4 -4.6 44.4 -8.6C47 -4 45.8 0.6 42.4 3.6Z', 0, 0.9);
      const hide = plate('M3.6 29.6C0.6 21 3.4 10.6 11.4 5C18 0.4 28 -2 35.4 -0.4C42.4 1.2 46.4 6.4 45.8 13C45.4 17.4 44.4 20 43.4 22.6L43.4 29.6Z', 0.42, 1.15);
      const belly = P('M17 29.6C16 25.6 17.6 22.6 20 21C26 24.4 36 24.4 41.4 21C42.4 23.6 42.6 27 42 29.6Z');
      fill(g, belly, '#ffffff');
      ink(g, belly, 0.6);
      for (const y of [24.6, 26.8, 28.8]) manga.stroke(g, 17.4, y, 42, y + 0.2, 0.55);
      // The zip. Nobody is fooled.
      ink(g, P('M30.4 22.8V29.6'), 0.7);
      for (let y = 23.4; y < 29.4; y += 1.1) ink(g, P(`M29.6 ${y}H31.2`), 0.3);
      const mouth = P('M18.6 13C21 9.8 40 9.2 43 12.8C43.4 18 38 21.4 30.6 21.4C23.4 21.4 18.6 18.4 18.6 13Z');
      fill(g, mouth, '#14121c');
      ink(g, mouth, 0.9);
      ink(g, hide, 1.15);
      for (const side of [-1, 1]) {
        const ex = 30.6 + side * 6.4;
        const eye = P(`M${ex - side * 3.6} ${6.6}L${ex + side * 3.8} ${2.4}Q${ex + side * 4.2} ${7.4} ${ex} ${7.8}Q${ex - side * 2.6} ${7.8} ${ex - side * 3.6} ${6.6}Z`);
        fill(g, eye, '#ffffff');
        ink(g, eye, 0.6);
        fill(g, oval(ex + side * 0.4, 6, 0.9), '#14121c');
        manga.stroke(g, ex - side * 4.8, 6.2, ex + side * 5.2, 0.8, 1.7);
      }
      ink(g, P('M29.4 8L29 8.8M31.8 8L32.2 8.8'), 0.5);
      for (const [x, y] of [[8.6, 13], [11.6, 9.4], [7, 18], [11, 16.6], [8, 23], [12.6, 21]]) ink(g, P(`M${x - 1.2} ${y}q1.2 -1.4 2.4 0`), 0.45);
      const arm = P('M11 18.6Q16 17.4 19 20.6L22 20.4L20.4 21.8L22 23L19.8 23L20 25L17.8 23.2Q13 23.6 10.6 22Z');
      manga.paper(g, arm);
      ink(g, arm, 0.7);
    },
    // Teeth go in front of whoever is inside.
    live(g) {
      for (let i = 0; i < 7; i++) {
        const x = 20.4 + i * 3.25;
        const y = 11.6 - Math.sin((i + 0.5) / 7 * Math.PI) * 1.4;
        const up = P(`M${x} ${y - 0.4}h3l-1.5 3Z`);
        fill(g, up, '#ffffff');
        ink(g, up, 0.45);
      }
      for (let i = 0; i < 5; i++) {
        const x = 22.4 + i * 3.4;
        const y = 19 + Math.sin((i + 0.5) / 5 * Math.PI) * 2.2;
        const low = P(`M${x} ${y}h2.8l-1.4 -2.4Z`);
        fill(g, low, '#ffffff');
        ink(g, low, 0.45);
      }
    },
    scene: {
      calm: ['zu', 'n', 'zu', 'n'], loud: ['ga', 'o', 'long', 'long'],
      draw(g, s, k) {
        const sky = baked('kaiju.sky', 84, 46, k, (c) => {
          dots(c, [0, 0, 84, 46], 1.15, (x, y) => 0.6 * Math.max(0, 1 - y / 40), '#14121c');
          for (const [x, a] of [[16, 0.34], [38, -0.2], [66, 0.12]]) {
            fill(c, P(`M${x} 46L${x + Math.tan(a) * 52 - 5} -4H${x + Math.tan(a) * 52 + 6}Z`), 'rgba(255, 255, 255, 0.85)'); // searchlights
          }
        });
        at(g, -42, -45.4, () => lay(g, sky));
        // Towers it has already been to.
        scenery(g, s.dist * 0.3, 120, 6, (x, i) => {
          const h = 17 + hash(i, 13) * 15;
          const w = 11 + hash(i, 15) * 4;
          at(g, x, 1, () => {
            g.rotate((hash(i, 17) - 0.5) * 0.34);
            const tower = P(`M0 0V${-h}L${w * 0.24} ${-h + 3}L${w * 0.42} ${-h - 2}L${w * 0.66} ${-h + 4}L${w} ${-h + 0.6}V0Z`);
            fill(g, tower, i % 2 ? '#ffffff' : '#14121c');
            ink(g, tower, 0.6);
            for (let a = 0; a < 3; a++) for (let b = 0; b < 6; b++) if (hash(i * 7 + a, b + 40) > 0.4 && -h + 6 + b * 3.4 < -2) fill(g, P(`M${1.8 + a * 3.2} ${-h + 6 + b * 3.4}h1.6v1.9h-1.6Z`), i % 2 ? '#14121c' : '#ffffff');
          });
        });
        // Tanks, keeping a respectful distance.
        const tank = baked('kaiju.tank', 16, 9, k, (c) => {
          const p = P('M1 5.4H4.4L5.4 2.6H10L10.6 3.4L16 1.4L16.2 2.6L10.8 4.8V5.4H14.4L15.4 8.4H0Z');
          manga.paper(c, p);
          manga.tone(c, p, [0, 2, 16, 9], 0.36);
          ink(c, p, 0.55);
          for (let i = 0; i < 5; i++) ink(c, oval(2.4 + i * 2.7, 7.2, 0.8), 0.45);
        });
        for (let i = 0; i < 2; i++) {
          const x = 30 - wrap(s.time * 1.6 + i * 34 + s.dist * 0.15, 76);
          at(g, x + 5, -10.4 + (i % 2) * 0.8, () => {
            g.scale(-1, 1);
            lay(g, tank);
          });
          if ((s.time * 1.3 + i * 0.5) % 1 < 0.16) manga.stroke(g, x - 12, -9, x - 24, -13, 1.6);
        }
      },
    },
  });

  // ==================== vintage comic book ====================

  const sheet = (g, p, w = 2.4) => {
    ink(g, p, w, '#ffffff');
    fill(g, p, '#ffffff');
  };

  add('body.shark', {
    style: 'comic', size: [48, 18], axles: [9, 29], seat: [21, 6.6], top: [14, 0.4], nose: [39, 6], pipe: [1, 14],
    window: P('M15.4 8.8L17.4 3.9C20 3.3 24 3.5 26.4 4.6L29 8.8Z'),
    // Lower jaw, snapping faster the faster it goes. The mouth is whatever is between the two jaws right now, so it's
    // worked out from where the lower one is, and the jaw goes on top of it.
    behind(g, s) {
      const open = 0.1 + Math.abs(Math.sin(Sprites.pace(s, 2, 9))) * 0.3;
      const [hx, hy] = [31, 13.2];
      const spot = (x, y) => `${hx + x * Math.cos(open) - y * Math.sin(open)} ${hy + x * Math.sin(open) + y * Math.cos(open)}`;
      const mouth = P(`M31 10.6L45.4 11.4Q42.6 ${12.4 + open * 5} ${spot(13.4, 0.4)}L${spot(12, 1.6)}L${spot(0, 2.4)}Z`);
      const jaw = P('M-2 -0.6L15.6 -0.8C15 2.6 11 4.8 5 4.8L-2 4.6Z');
      const swung = (draw) => at(g, hx, hy, () => {
        g.rotate(open);
        draw();
      });
      sheet(g, mouth); // the white edge goes round both, so it comes first
      swung(() => sheet(g, jaw));
      comic.color(g, mouth, '#a8142c');
      const tongue = P(`M${spot(1, 1.4)}L${spot(1.6, -1.6 - open * 2)}Q${spot(8, -2.6 - open * 3)} ${spot(10.4, 0.6)}Z`);
      inside(g, mouth, () => {
        comic.color(g, tongue, '#ff7a8a');
        ink(g, tongue, 0.5);
      });
      ink(g, mouth, 0.8);
      swung(() => {
        for (let i = 0; i < 5; i++) {
          const tooth = P(`M${3.2 + i * 2.4} -0.4h2.4l-1.2 -2.6Z`);
          fill(g, tooth, '#ffffff');
          ink(g, tooth, 0.45);
        }
        comic.color(g, jaw, '#bfe6f5');
        comic.tint(g, jaw, [-2, 1, 16, 5], '#2a8fd0', 0.32);
        ink(g, jaw, 1);
      });
    },
    draw(g) {
      const fin = P('M12.6 3.4L10 -7.4C15 -5.6 19.6 -2 22 2.6Z');
      const tail = P('M5 8.6L-4 -1.4C1 -1 6 1.4 9.4 5.6ZM4 11L-3.6 16.6C0 17.4 5 16.4 8 14Z');
      for (const p of [fin, tail]) {
        sheet(g, p);
        comic.color(g, p, '#2f74c9');
        comic.tint(g, p, [-5, -8, 23, 6], '#123a8f', 0.42);
        ink(g, p, 1);
      }
      const shell = P('M1 10.4C5 5.6 12 2 21 1.8C32 1.6 42 4.4 48.6 9.6C48 11 46.6 11.8 45 12L33.4 11.6C32.4 13.6 32.4 15.4 32.8 17.4L3 17.6C1 15.4 0.4 12.6 1 10.4Z');
      sheet(g, shell);
      comic.color(g, shell, '#3f8fe0');
      comic.tint(g, shell, [0, 1, 49, 6], '#a8dcff', 0.5);
      comic.tint(g, shell, [0, 8, 49, 13], '#174aa8', 0.4);
      const belly = P('M1.4 13C10 15 22 14.6 32.8 13.6L32.8 17.4L3 17.6C1.8 16.4 1.4 15 1.4 13Z');
      fill(g, belly, '#ffffff');
      comic.tint(g, belly, [0, 15, 33, 18], '#6fd3f2', 0.36);
      ink(g, belly, 0.55);
      const glass = P('M15.4 8.8L17.4 3.9C20 3.3 24 3.5 26.4 4.6L29 8.8Z');
      fill(g, glass, '#ffffff');
      comic.tint(g, glass, [14, 3, 30, 9], '#6fd3f2', 0.42);
      ink(g, glass, 0.6);
      for (let i = 0; i < 6; i++) {
        const tooth = P(`M${34 + i * 2.1} ${11.6}h2.1l-1 ${2.9 - i * 0.12}Z`);
        fill(g, tooth, '#ffffff');
        ink(g, tooth, 0.45);
      }
      for (const x of [30, 31.6, 33.2]) ink(g, P(`M${x} 6q-1.3 1.9 -0.2 3.6`), 0.6);
      const eye = oval(38.6, 6.6, 1.7, 1.5);
      fill(g, eye, '#ffffff');
      ink(g, eye, 0.5);
      fill(g, oval(39, 6.8, 0.75), '#14121c');
      ink(g, P('M36.4 4.2L41 5.8'), 0.95);
      ink(g, P('M45 8.6l0.9 0.3'), 0.6);
      ink(g, shell, 1.15);
    },
    scene: {
      shout: 'CHOMP!',
      captions: ['SOMETHING FISHY THIS WAY COMES.', "IT SMELLED TRAFFIC.", 'NO LANE WAS SAFE!', 'IT STOPPED ONLY FOR SNACKS.', 'MEANWHILE, NEAR THE START BUTTON...'],
      draw(g, s, k) {
        const dusk = baked('shark.dusk', 76, 46, k, (c) => {
          fill(c, P('M0 0H76V46H0Z'), '#ffd98a');
          dots(c, [0, 0, 76, 30], 1.9, (x, y) => 0.95 * Math.max(0, 1 - y / 28), '#f0508a');
          const sun = oval(50, 25, 12);
          comic.color(c, sun, '#ffef5a');
          comic.tint(c, sun, [36, 20, 64, 40], '#ff7a1a', 0.5);
          ink(c, sun, 0.8);
        });
        at(g, -38, -45, () => lay(g, dusk));
        // Gulls: two strokes each.
        for (let i = 0; i < 3; i++) {
          const x = 34 - wrap(s.time * 2 + i * 26, 74);
          ink(g, P(`M${x - 3} ${-36 + i * 3}q1.6 -2 3 0q1.4 -2 3 0`), 0.7);
        }
        const wave = (id, color, dot, tall) => baked(`shark.wave.${id}`, 96, 30, k, (c) => {
          let d = 'M-9 30V8';
          for (let x = -16; x < 108; x += 16) d += `C${x + 6} ${8 - tall} ${x + 13} ${7 - tall} ${x + 14} ${7 - tall * 0.1}C${x + 11} ${5.4 - tall * 0.2} ${x + 9} ${9} ${x + 16} 8`;
          const p = P(`${d}V30Z`);
          fill(c, p, '#ffffff');
          comic.color(c, p, color);
          comic.tint(c, p, [-9, 11, 106, 30], dot, 0.45);
          ink(c, p, 0.9);
        });
        const roll = (img, dist, y) => {
          const from = -wrap(dist, 16) - 48;
          at(g, from, y, () => g.drawImage(img, 9 * k, 0, 96 * k, img.height, 0, -9, 96, img.height / k));
        };
        roll(wave('far', '#5ac8e8', '#1f8fd0', 5), s.dist * 0.2 + s.time * 1.5, -25);
        // A small boat having second thoughts.
        const bx = 40 - wrap(s.dist * 0.25 + 60, 92);
        at(g, bx, -21 + Math.sin(s.time * 2) * 0.9, () => {
          g.rotate(Math.sin(s.time * 2.6) * 0.1);
          const sail = P('M0 -2V-15L9 -4Z');
          const hull = P('M-6 -1H11L8 3.4H-4Z');
          for (const [p, color] of [[sail, '#ffffff'], [hull, '#ee2a2a']]) {
            fill(g, p, '#ffffff');
            comic.color(g, p, color);
            ink(g, p, 0.8);
          }
        });
        roll(wave('near', '#2f8fe0', '#123a8f', 6.4), s.dist * 0.55 + s.time * 3, -17);
      },
    },
  });

  add('body.rocket', {
    style: 'comic', size: [52, 21], axles: [14, 36], seat: [27, 2.4], top: [27, -5], nose: [46, 10], pipe: [2, 13],
    window: P('M18.4 5.6C18 -1.6 22 -4.6 27 -4.6C32 -4.6 36 -1.6 35.6 5.4Q27 3.6 18.4 5.6Z'),
    // Flame: three inks, never the same shape twice.
    behind(g, s) {
      const rand = rng(Math.floor(s.time * 14));
      const long = 7 + s.speed * 22 + rand() * 3;
      for (const [q, wide, color] of [[1, 5, '#ee2a2a'], [0.72, 3.7, '#ff9a1a'], [0.45, 2.3, '#ffef5a']]) {
        const l = long * q;
        const p = P(`M5 ${12 - wide}Q${3 - l * 0.4} ${11 - wide - rand()} ${2 - l * 0.8} ${8 - wide * 0.2 + rand()}L${2 - l * 0.6} ${11}L${2 - l} ${12 + (rand() - 0.5) * 2}L${2 - l * 0.6} ${13.2}L${2 - l * 0.8} ${16 + wide * 0.2 - rand()}Q${3 - l * 0.4} ${13 + wide + rand()} 5 ${12 + wide}Z`);
        if (q === 1) {
          sheet(g, p);
          ink(g, p, 1.6);
        }
        fill(g, p, color);
      }
    },
    draw(g) {
      const back = P('M4 9.4L-4 -4L5.6 -2.6L17 5.6Z');
      sheet(g, back);
      comic.color(g, back, '#ee2a2a');
      comic.tint(g, back, [-4, 0, 18, 9], '#8f0f2a', 0.45);
      ink(g, back, 1);
      const dome = P('M18.4 5.6C18 -1.6 22 -4.6 27 -4.6C32 -4.6 36 -1.6 35.6 5.4Q27 3.6 18.4 5.6Z');
      sheet(g, dome);
      comic.tint(g, dome, [17, -5, 37, 6], '#6fd3f2', 0.42);
      ink(g, dome, 0.9);
      const hull = P('M3 9.6C10 5.2 20 3.6 30 4C41 4.4 48.6 8 53 12C48.6 16 41 19.2 30 19.6C20 19.8 10 18.4 3 14.4Z');
      sheet(g, hull);
      comic.color(g, hull, '#d7ecf7');
      comic.tint(g, hull, [2, 13, 54, 20], '#3f7fc0', 0.5);
      inside(g, hull, () => {
        const cone = P('M41 0H60V24H41Q44.6 12 41 0Z');
        comic.color(g, cone, '#ee2a2a');
        comic.tint(g, cone, [40, 13, 56, 20], '#8f0f2a', 0.5);
        ink(g, P('M41 0Q44.6 12 41 24'), 0.8);
        const band = P('M8 0H12.4Q10.8 12 12.4 24H8Q6.4 12 8 0Z');
        comic.color(g, band, '#ffd91a');
        ink(g, band, 0.6);
      });
      ink(g, P('M44.6 8.6Q47.6 9.6 49.6 11.2'), 1, '#ffffff');
      for (const x of [17.4, 38]) {
        const port = oval(x, 10.6, 2.3);
        fill(g, port, '#ffffff');
        comic.color(g, oval(x, 10.6, 1.8), '#6fd3f2');
        ink(g, port, 0.7);
      }
      for (let i = 0; i < 6; i++) fill(g, oval(22 + i * 2.5, 7 - Math.sin(i / 5 * Math.PI) * 0.4, 0.32), '#14121c');
      // An atom, so you know it's science.
      for (const a of [0, 1.05, 2.1]) ink(g, oval(27.6, 12.4, 3.8, 1.3, a), 0.5, '#2456d6');
      fill(g, oval(27.6, 12.4, 0.95), '#ee2a2a');
      ink(g, hull, 1.2);
      const near = P('M17.4 14.6L-2 23L-3.4 18.4L5 12.6Z');
      sheet(g, near, 1.6);
      comic.color(g, near, '#ee2a2a');
      comic.tint(g, near, [-4, 16, 18, 23], '#8f0f2a', 0.45);
      ink(g, near, 1);
      ink(g, P('M53 12H57'), 0.9);
      fill(g, oval(57.4, 12, 1), '#ffd91a');
      ink(g, oval(57.4, 12, 1), 0.5);
    },
    live(g, s) {
      ink(g, P('M21 2.4C21 -1 23 -2.8 25 -3.2'), 1, '#ffffff');
      const beep = (s.time * 1.4) % 1;
      for (const q of [beep, (beep + 0.5) % 1]) {
        g.save();
        g.globalAlpha *= 1 - q;
        const p = new Path2D();
        p.arc(57.4, 12, 2 + q * 5, -0.9, 0.9);
        ink(g, p, 1.8, '#ffffff');
        ink(g, p, 0.7);
        g.restore();
      }
    },
    scene: {
      shout: 'ZOOOOM!',
      captions: ['IN THE FAR-OFF YEAR 1999...', 'SPACE! IT HAS NO PARKING.', 'THE FROG CHECKED HIS MIRRORS.', 'ATOMS! THEY POWER EVERYTHING!', 'NEXT ISSUE: THE MOON OBJECTS!'],
      draw(g, s, k) {
        const space = baked('rocket.space', 76, 46, k, (c) => {
          fill(c, P('M0 0H76V46H0Z'), '#2b1a6b');
          dots(c, [0, 0, 76, 46], 1.9, (x, y) => 0.7 * Math.max(0, 1 - Math.hypot(x - 50, y - 24) / 44), '#e0408f');
          dots(c, [0, 0, 76, 46], 1.9, (x, y) => 0.8 * Math.max(0, Math.hypot(x - 46, y - 24) / 46 - 0.35), '#14121c');
        });
        at(g, -38, -45, () => lay(g, space));
        scenery(g, s.dist * 0.1, 80, 22, (x, i) => {
          const y = -43 + hash(i, 61) * 38;
          const r = 0.4 + hash(i, 62) * 1.1;
          const twinkle = 0.7 + 0.3 * Math.sin(s.time * 4 + i * 2);
          fill(g, P(`M${x} ${y - r * 1.6 * twinkle}L${x + r * 0.3} ${y - r * 0.3}L${x + r * 1.6 * twinkle} ${y}L${x + r * 0.3} ${y + r * 0.3}L${x} ${y + r * 1.6 * twinkle}L${x - r * 0.3} ${y + r * 0.3}L${x - r * 1.6 * twinkle} ${y}L${x - r * 0.3} ${y - r * 0.3}Z`), i % 4 ? '#ffffff' : '#ffe23a');
        });
        const planet = baked('rocket.planet', 34, 24, k, (c) => {
          const ring = oval(17, 12, 15.4, 3.6, -0.3);
          const ball = oval(17, 12, 8.4);
          ink(c, ring, 2.6);
          ink(c, ring, 1.2, '#ffd91a');
          fill(c, ball, '#ffffff');
          comic.color(c, ball, '#ff8c3a');
          comic.tint(c, ball, [8, 11, 26, 22], '#b81f3a', 0.5);
          inside(c, ball, () => ink(c, P('M7 9Q17 13 27 7M7 14Q17 18 27 12'), 1.1, '#ffe08a'));
          ink(c, ball, 0.9);
          c.save();
          c.beginPath();
          c.rect(-2, 12.6, 40, 14);
          c.clip();
          ink(c, ring, 2.6);
          ink(c, ring, 1.2, '#ffd91a');
          c.restore();
        });
        scenery(g, s.dist * 0.18 + 60, 130, 1, (x) => at(g, x - 17, -40, () => lay(g, planet)));
        // A saucer that would rather not be involved.
        const ux = -20 + Math.sin(s.time * 0.7) * 12;
        const uy = -32 + Math.sin(s.time * 1.9) * 3;
        const top = P(`M${ux - 3.4} ${uy}a3.4 3.4 0 0 1 6.8 0Z`);
        const dish = oval(ux, uy + 0.8, 7.4, 2);
        fill(g, top, '#ffffff');
        comic.color(g, top, '#9be23a');
        ink(g, top, 0.6);
        fill(g, dish, '#ffffff');
        comic.color(g, dish, '#c9d4e6');
        ink(g, dish, 0.8);
        // Moon dust underneath.
        const ground = baked('rocket.moon', 96, 14, k, (c) => {
          const p = P('M-9 14V5Q8 1 24 4.4T56 4T88 4.6L106 4V14Z');
          fill(c, p, '#ffffff');
          comic.color(c, p, '#ffd98a');
          comic.tint(c, p, [-9, 7, 106, 14], '#d8602a', 0.42);
          ink(c, p, 1);
          for (const [x, y, r] of [[12, 8, 4], [34, 9.6, 3], [58, 8, 5], [80, 9.4, 3.4]]) {
            fill(c, oval(x, y, r, r * 0.34), '#b85a2a');
            ink(c, oval(x, y, r, r * 0.34), 0.6);
          }
        });
        const from = -wrap(s.dist * 0.6, 96) - 40;
        for (const x of [from, from + 96]) at(g, x, -13, () => g.drawImage(ground, 9 * k, 0, 96 * k, ground.height, 0, -9, 96, ground.height / k));
      },
    },
  });

  // ==================== marble ====================

  // Water over stone. Everything else here is fixed in place, so this moves twice as much.
  const stream = (g, x0, y0, x1, y1, high, width, time, lean = 0) => {
    const p = new Path2D();
    p.moveTo(x0, y0);
    p.quadraticCurveTo((x0 + x1) / 2 + lean, high, x1 + lean, y1);
    ink(g, p, width, 'rgba(90, 170, 215, 0.55)');
    ink(g, p, width * 0.62, 'rgba(205, 238, 252, 0.9)');
    g.save();
    g.setLineDash([1.1, 1.7]);
    g.lineDashOffset = -time * 14;
    ink(g, p, width * 0.4, '#ffffff');
    g.restore();
  };

  // The coat of arms of a very small empire: one wheel, laurels.
  const crest = (g, x, y, r) => {
    marble.laurel(g, x, y + r * 0.2, r * 1.75);
    marble.gilt(g, oval(x, y, r), y - r, y + r, [x - r, y - r, r * 2, r * 2]);
    const spokes = new Path2D();
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI + 0.4;
      spokes.moveTo(x - Math.cos(a) * r * 0.72, y - Math.sin(a) * r * 0.72);
      spokes.lineTo(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72);
    }
    ink(g, spokes, r * 0.13, 'rgba(80, 46, 6, 0.8)');
    ink(g, oval(x, y, r * 0.74), r * 0.13, 'rgba(80, 46, 6, 0.8)');
  };

  add('body.fountain', {
    style: 'marble', size: [42, 26], axles: [10, 31], seat: [20.6, 2], open: true, top: [21, -3], nose: [34, 14], pipe: [1, 22],
    draw(g) {
      const flutes = (px) => Math.sin(px * 3.4) * 0.22;
      marble.stone(g, P('M17.6 10H23.6L24.6 17H16.6Z'), [16, 10, 9, 7], 51, 0, flutes);
      marble.stone(g, P('M8.4 5.8H32.8C31.8 9.4 27.6 11 23.6 11.2H17.6C13.6 11 9.4 9.4 8.4 5.8Z'), [8, 5.6, 25, 6], 52, 1, (px, py) => Math.sin((px - 20.6) * 1.3) * 0.25 * clamp((py - 6) / 3, 0, 1));
      marble.gilt(g, P('M7.6 5H33.6V6.3H7.6Z'), 5, 6.3, [7.6, 5, 26, 1.3]);
      marble.stone(g, P('M0.8 16H40.4C39.8 20 37.4 22.6 34 23.6L33 26H8.2L7.2 23.6C3.8 22.6 1.4 20 0.8 16Z'), [0, 16, 41, 10], 53, 2, (px, py) => Math.sin((px - 20.6) * 0.95) * 0.35 * clamp((py - 17.4) / 4, 0, 1));
      marble.gilt(g, P('M-0.4 15H41.6V16.6H-0.4Z'), 15, 16.6, [-0.4, 15, 42, 1.6]);
      crest(g, 20.6, 20.2, 2.7);
    },
    live(g, s) {
      const lean = -s.speed * 7;
      // Full basins, slopping about.
      for (const [y, x0, x1] of [[5.1, 8.6, 32.6], [15.1, 0.8, 40.4]]) {
        const p = P(`M${x0} ${y + 0.5}`);
        for (let x = x0; x <= x1; x += 1.6) p.lineTo(x, y - 0.35 + Math.sin(x * 0.9 + s.time * 5) * 0.28 * (1 + s.speed * 2));
        p.lineTo(x1, y + 0.5);
        ink(g, p, 0.55, 'rgba(190, 232, 250, 0.95)');
      }
      for (const [x0, x1] of [[9.4, 5.4], [32, 36], [14, 12.4], [27.4, 29]]) stream(g, x0, 6.2, x1, 15, 6, 0.95, s.time, lean * 0.4);
      // The one proper job a stone frog has.
      stream(g, 24.6, 4, 36.6, 15, -7.5, 1.15, s.time, lean * 0.3); // or it blows back in its face
      for (let i = 0; i < 6; i++) {
        const q = (s.time * 1.7 + i / 6) % 1;
        const x = i % 2 ? 36.6 + lean * 0.3 : [5.2, 12.2, 29.4][i >> 1] + lean * 0.4;
        g.globalAlpha = 1 - q;
        aero.bubble(g, x + (hash(i, 5) - 0.5) * 5 * q, 14.6 - Math.sin(q * Math.PI) * 2.4, 0.4);
        g.globalAlpha = 1;
      }
    },
    scene: {
      id: 'garden', label: 'NO WISHES AFTER 9 PM',
      wall(c) {
        c.fillStyle = down(c, 0, 46, '#1f3a6e', '#6f7fc0', '#f2b98f', '#ffe2b0');
        c.fillRect(0, 0, 80, 48);
        for (let i = 0; i < 26; i++) fill(c, oval(hash(i, 71) * 78, hash(i, 72) * 18, 0.18 + hash(i, 73) * 0.2), 'rgba(255, 255, 255, 0.85)');
        c.fillStyle = glow(c, 58, 32, 24, 'rgba(255, 244, 200, 0.95)', 'rgba(255, 210, 140, 0.35)', 'rgba(255, 200, 140, 0)');
        c.fillRect(0, 0, 80, 48);
        fill(c, P('M0 40Q20 33 40 37T80 35V48H0Z'), '#4a5f7e');
        c.fillStyle = down(c, 40, 46, '#c9b795', '#8f7c5e');
        c.fillRect(0, 41.6, 80, 6);
      },
      draw(g, s, k) {
        const tree = baked('garden.cypress', 12, 36, k, (c) => {
          const p = lump([[6, 0], [8.6, 8], [10.6, 20], [10, 31], [6, 34], [2, 31], [1.4, 20], [3.4, 8]], 0.4, rng(6));
          c.fillStyle = down(c, 0, 34, '#4f7a4a', '#1f4030');
          c.fill(p);
          inside(c, p, () => {
            for (let i = 0; i < 70; i++) {
              const x = hash(i, 81) * 12;
              const y = hash(i, 82) * 34;
              ink(c, P(`M${x} ${y}q0.6 -1.4 0.2 -2.6`), 0.4, i % 2 ? 'rgba(150, 190, 110, 0.5)' : 'rgba(10, 34, 26, 0.5)');
            }
          });
          fill(c, P('M5.2 33H6.8V36H5.2Z'), '#5a4030');
        });
        scenery(g, s.dist * 0.35, 108, 5, (x) => at(g, x - 6, -37, () => lay(g, tree)));
        const rail = baked('garden.rail', 24, 12, k, (c) => {
          marble.stone(c, P('M0 0H24V2.4H0Z'), [0, 0, 24, 2.4], 91, 0);
          for (let i = 0; i < 4; i++) marble.stone(c, lump([[2 + i * 6, 2.4], [4.4 + i * 6, 2.4], [5 + i * 6, 6.4], [4 + i * 6, 9.6], [2.4 + i * 6, 9.6], [1.4 + i * 6, 6.4]], 0, rng(1)), [1 + i * 6, 2, 4.4, 8], 92 + i, 0);
          marble.stone(c, P('M0 9.4H24V12H0Z'), [0, 9.4, 24, 2.6], 97, 0);
        });
        scenery(g, s.dist * 0.7, 96, 4, (x) => at(g, x - 12, -14.4, () => lay(g, rail)));
        for (let i = 0; i < 6; i++) {
          // Fireflies.
          const x = Math.sin(s.time * 0.5 + i * 2.3) * 30;
          const y = -18 + Math.sin(s.time * 0.8 + i * 1.7) * 9;
          g.fillStyle = glow(g, x, y, 1.6, `rgba(255, 246, 150, ${0.5 + 0.5 * Math.sin(s.time * 3 + i * 2)})`, 'rgba(255, 240, 120, 0)');
          g.fill(oval(x, y, 1.6));
        }
      },
    },
  });

  // One wing, used on both sides, tip pointing back. Its shoulder is at 28, 24.
  const wing = (k) => baked('pegasus.wing', 32, 30, k, (c) => {
    const feather = (a, long, wide, seed) => {
      const p = new Path2D();
      const [dx, dy] = [Math.cos(a), Math.sin(a)];
      const [x, y] = [28 + dx * 2, 24 + dy * 2];
      p.moveTo(x - dy * wide * 0.5, y + dx * wide * 0.5);
      p.quadraticCurveTo(x + dx * long * 0.7 - dy * wide, y + dy * long * 0.7 + dx * wide, x + dx * long, y + dy * long);
      p.quadraticCurveTo(x + dx * long * 0.6 + dy * wide, y + dy * long * 0.6 - dx * wide, x + dy * wide * 0.5, y - dx * wide * 0.5);
      p.closePath();
      const [ex, ey] = [x + dx * long, y + dy * long];
      marble.stone(c, p, [Math.min(x, ex) - 3, Math.min(y, ey) - 3, Math.abs(ex - x) + 6, Math.abs(ey - y) + 6], seed, 0);
      ink(c, P(`M${x} ${y}L${x + dx * long * 0.85} ${y + dy * long * 0.85}`), 0.22, 'rgba(120, 126, 150, 0.55)');
      inside(c, p, () => {
        c.fillStyle = glow(c, ex, ey, long * 0.4, 'rgba(255, 205, 90, 0.95)', 'rgba(255, 190, 70, 0.4)', 'rgba(255, 190, 70, 0)');
        c.fillRect(ex - 9, ey - 9, 18, 18);
      });
    };
    for (let i = 5; i >= 0; i--) feather(Math.PI + 0.04 + i * 0.2, 25 - Math.abs(i - 2) * 1.6, 3.3, 101 + i);
    for (let i = 4; i >= 0; i--) feather(Math.PI + 0.02 + i * 0.24, 16 - Math.abs(i - 1) * 1.1, 2.9, 111 + i);
    for (let i = 3; i >= 0; i--) feather(Math.PI + i * 0.3, 9, 2.5, 121 + i);
    marble.gilt(c, oval(27.4, 23.6, 1.8), 21, 26, [25.6, 21.8, 3.6, 3.6]);
  });
  // Folded along its side on the road, open in the air.
  const beat = (s) => (s.fly ? [0.5 + Math.sin(s.time * 9) * 0.7, 1] : [-0.22 + Math.sin(Sprites.pace(s, 1.6, 12)) * (0.02 + s.speed * 0.03), 0.36 + s.speed * 0.03]); // any higher and it covers the rider

  add('body.pegasus', {
    style: 'marble', size: [48, 33], axles: [11, 37], seat: [20, 8.4], open: true, top: [20, 4], nose: [42, 6], pipe: [2, 30],
    behind(g, s, size, k) {
      at(g, 27, 13.6, () => {
        const [turn, open] = beat(s);
        g.rotate(turn + 0.22);
        g.scale(0.92, 0.92 * open);
        g.translate(-28, -24);
        lay(g, wing(k));
      });
    },
    draw(g) {
      const flow = (px, py) => Math.sin((px + py * 0.5) * 2.4 + Math.sin(py * 0.6) * 1.5) * 0.3;
      // Far legs, a shade darker because they're behind.
      marble.stone(g, P('M13 18L12.6 23.4L14 27.4H16.6L16.4 23.4L19 19Z'), [12, 18, 7, 10], 131, 0);
      marble.stone(g, P('M9.8 14.8C5 13 2.6 16 2.4 20C2.2 23 1 24.6 -1 25.2C3 27 6.4 24.6 7 21C7.4 18.6 8.4 17.8 10.4 17.8Z'), [-1, 13.6, 12, 13], 132, 0, flow);
      marble.stone(g, P('M9.6 17C7.6 20 7.8 22 9.4 23.4L8.2 27.4H11.4L13.2 23.2L16.4 20Z'), [7, 17, 10, 11], 133, 1);
      marble.stone(g, P('M29.6 17L30.2 27.4H33.6L34 17Z'), [29, 17, 5, 11], 134, 1);
      marble.stone(g, P('M32 15.4L40.6 17.4L39 23.6L36 23L36.8 20.4L31.6 20.8Z'), [31, 15, 10, 9], 135, 0);
      marble.stone(g, P('M9 15.6C11.4 12.6 17 12.2 22 13C26 13.6 29 12.8 31 10.2C33 7 34 3.6 36.8 1.4L37.6 -1.6L39.6 1C42.4 2 44 5 46.6 8.2C47.6 9.8 46 11.6 44.2 11L40.4 9.8C39.4 9.8 38.6 10.8 38.2 12.6C37.6 15.8 36.4 18 34.2 19.8C28 20.4 20 21.4 14 21.2C9.6 20.8 7.6 18.6 9 15.6Z'), [8, -1.6, 40, 23], 136, 2);
      marble.stone(g, P('M38 0C33 0.6 30 4.6 28.4 9.4C27.8 11.4 26.4 12.6 24.8 13C28.6 15 32 12.8 33 10C34 7 35.4 4.2 38.6 2.6Z'), [24, -0.2, 15, 15], 137, 0, flow);
      // Eye, nostril, and a gold bridle nobody dared to put on until it stopped moving.
      ink(g, oval(40, 4.8, 0.9), 0.3, 'rgba(70, 66, 90, 0.85)');
      fill(g, oval(40.2, 4.8, 0.4), 'rgba(70, 66, 90, 0.85)');
      fill(g, oval(45.6, 9.2, 0.35, 0.5), 'rgba(70, 66, 90, 0.7)');
      ink(g, P('M42.6 10.2Q44 9.8 45.4 10.4'), 0.3, 'rgba(70, 66, 90, 0.7)');
      for (const p of [P('M38.6 1.6L39.7 9.8L40.2 9.8L39.2 1.7Z'), P('M43.1 4.9L41.2 9.8L41.7 10L43.6 5.3Z')]) marble.gilt(g, p, 1, 10);
      marble.gilt(g, P('M30.6 11.2C32.4 14 35 15.6 38 15.4L37.8 16.6C34.6 16.8 31.4 15 29.6 12.2Z'), 11, 17, [29, 11, 9.4, 6]);
      marble.stone(g, P('M4.4 27.2H43.6V29.2H4.4Z'), [4.4, 27.2, 39.2, 2], 138, 1);
      marble.stone(g, P('M1.4 29H46.6V33H1.4Z'), [1.4, 29, 45.2, 4], 139, 2);
      marble.gilt(g, P('M17 29.6H31V32.4H17Z'), 29.6, 32.4, [17, 29.6, 14, 2.8]);
      g.fillStyle = 'rgba(80, 46, 6, 0.9)';
      g.font = 'bold 1.7px Georgia, "Times New Roman", serif';
      g.textAlign = 'center';
      g.fillText('EQVVS RANAE', 24, 31.6);
    },
    live(g, s, k) {
      at(g, 25, 15.6, () => {
        const [turn, open] = beat(s);
        g.rotate(turn);
        g.scale(1, open);
        g.translate(-28, -24);
        lay(g, wing(k));
      });
    },
    scene: {
      id: 'olympus', label: 'NO FLYING INDOORS',
      wall(c) {
        c.fillStyle = down(c, 0, 46, '#5a8fd8', '#a9c6f0', '#ffd9c0', '#fff0d0');
        c.fillRect(0, 0, 80, 48);
        for (let i = 0; i < 11; i++) {
          const a = -Math.PI * (i / 10);
          fill(c, P(`M39 40L${39 + Math.cos(a - 0.05) * 70} ${40 + Math.sin(a - 0.05) * 70}L${39 + Math.cos(a + 0.05) * 70} ${40 + Math.sin(a + 0.05) * 70}Z`), 'rgba(255, 244, 200, 0.28)');
        }
      },
      draw(g, s, k) {
        const temple = baked('olympus.temple', 40, 28, k, (c) => {
          marble.stone(c, P('M1 8L20 0L39 8Z'), [1, 0, 38, 8], 141, 0);
          marble.gilt(c, P('M0 8H40V9.6H0Z'), 8, 9.6, [0, 8, 40, 1.6]);
          for (let i = 0; i < 6; i++) marble.stone(c, P(`M${2.4 + i * 6.4} 9.6h3.2l0.4 13.4h-4Z`), [2 + i * 6.4, 9.6, 4, 13.4], 142 + i, 0);
          marble.stone(c, P('M0 23H40V25.4H0Z'), [0, 23, 40, 2.4], 149, 0);
        });
        const cloud = (id, w, h, tint) => baked(`olympus.cloud.${id}`, w, h, k, (c) => {
          for (let i = 0; i < 9; i++) {
            const x = w * (0.12 + (i / 8) * 0.76);
            const r = h * (0.24 + 0.2 * hash(i, id * 3)) * (1 - Math.abs(i - 4) * 0.07);
            c.fillStyle = glow(c, x - r * 0.2, h * 0.6 - r * 0.5, r * 1.7, '#ffffff', tint, 'rgba(255, 240, 230, 0.9)');
            c.fill(oval(x, h * 0.62 - hash(i, id) * h * 0.16, r * 1.25, r));
          }
        });
        scenery(g, s.dist * 0.15 + 30, 120, 2, (x, i) => {
          if (i) at(g, x - 14, -36, () => lay(g, cloud(1, 28, 12, '#ffeadb')));
          else at(g, x - 20, -36, () => lay(g, temple));
        });
        scenery(g, s.dist * 0.35, 108, 3, (x, i) => at(g, x - 20, -20 + i, () => lay(g, cloud(2, 40, 16, '#fbdcd0'))));
        scenery(g, s.dist * 0.7, 120, 4, (x, i) => at(g, x - 22, -12, () => lay(g, cloud(3 + (i % 2), 44, 16, '#fff4e4'))));
      },
    },
  });

  // ==================== glossy 2000s ====================

  const CHAT = (() => {
    const p = box(2, 0, 43, 17.6, 6.4);
    p.addPath(P('M5 13L0.4 21.4L15 17Z'));
    return p;
  })();
  const IDLE = [':)', 'brb', 'hi!!', '<3', 'lol', 'zzz'];
  const neat = (g, str, x, y, size, color, align = 'center') => {
    g.font = `bold ${size}px "Segoe UI", Frutiger, "Trebuchet MS", sans-serif`;
    g.textAlign = align;
    g.textBaseline = 'middle';
    g.fillStyle = color;
    g.fillText(str, x, y);
  };
  add('body.chat', {
    style: 'aero', size: [46, 20], axles: [16, 37], seat: [12, 9.8], top: [27, 0], nose: [40, 6], pipe: [2, 15],
    window: box(5.4, 2.6, 13.2, 12.4, 2.6),
    draw(g) {
      aero.gel(g, CHAT, [0, 0, 45, 21.4], ['#d0f4ff', '#38b6f5', '#0a62c0'], 7);
      aero.gel(g, box(4.6, 1.8, 14.8, 14, 3.2), [4.6, 1.8, 14.8, 14], ['#ffffff', '#f4fbff', '#c0dcee']);
      const photo = box(5.4, 2.6, 13.2, 12.4, 2.6);
      fill(g, photo, down(g, 2, 15, '#ffd76a', '#ffb03a', '#ff7a2a'));
    },
    // It really is typing. That's you.
    live(g, s) {
      inside(g, box(5.4, 2.6, 13.2, 12.4, 2.6), () => fill(g, oval(10, 2.4, 9, 4.2, -0.15), 'rgba(255, 255, 255, 0.45)'));
      const typing = s.speed > 0.12;
      if (typing) {
        for (let i = 0; i < 3; i++) {
          const hop = Math.max(0, Math.sin(s.time * 9 - i * 0.9)) * 2.6;
          const x = 25.6 + i * 6;
          aero.sheen(g, oval(x, 9.6 - hop, 2.1), [x - 2.1, 7.5 - hop, 4.2, 4.2], ['#ffffff', '#f2fbff', '#b4d8ee']);
        }
      } else {
        g.save();
        g.shadowColor = 'rgba(0, 50, 110, 0.6)';
        g.shadowBlur = 3;
        g.shadowOffsetY = 1;
        neat(g, IDLE[Math.floor(s.time / 4) % IDLE.length], 32, 9.4, 8.6, '#ffffff');
        g.restore();
      }
      // Online.
      aero.sheen(g, oval(41.4, 2.6, 2.3), [39.1, 0.3, 4.6, 4.6], ['#f0ffd0', '#7fe02c', '#2f8f14']);
      sweep(g, s, CHAT, [46, 18]);
    },
    scene: {
      draw(g, s) {
        g.fillStyle = down(g, -40, 0, '#5a3fd0', '#b45af0', '#ff8fc8', '#ffe0b8');
        g.fillRect(-36, -40, 72, 40);
        aero.sun(g, -18, -24, 22);
        for (const [y, color, rate] of [[-22, 'rgba(255, 255, 255, 0.32)', 0.8], [-13, 'rgba(255, 210, 120, 0.4)', 1.2]]) {
          const p = new Path2D();
          for (let x = -38; x <= 38; x += 4) p.lineTo(x, y + Math.sin(x * 0.08 + s.time * rate) * 5);
          for (let x = 38; x >= -38; x -= 4) p.lineTo(x, y + 4 + Math.sin(x * 0.07 + s.time * rate + 0.9) * 6);
          fill(g, p, color);
        }
        // Everyone you knew in 2005 is online.
        const lines = ['lol', 'ttyl', 'omg', 'brb', 'gtg', 'hi!!', 'sup', 'rofl', '^_^'];
        const colors = [['#ffffff', '#f2faff', '#b8d8ee'], ['#eaffc8', '#9be23a', '#3f9a1c'], ['#fff0c8', '#ffc23a', '#e07a10'], ['#ffe0f0', '#ff7ab8', '#c4286e']];
        for (let i = 0; i < 7; i++) {
          const q = wrap(s.time * (0.07 + (i % 3) * 0.02) + i / 7, 1);
          const n = i + Math.floor(s.time * (0.07 + (i % 3) * 0.02) + i / 7) * 3;
          const x = 30 - wrap(i * 21 + s.dist * 0.25, 74);
          const y = -q * 46 + 4;
          const str = lines[wrap(n, lines.length)];
          const w = 6 + str.length * 2.5;
          const p = box(x, y, w, 7, 3);
          p.addPath(P(i % 2 ? `M${x + 2} ${y + 5}L${x + 0.4} ${y + 9.4}L${x + 6} ${y + 6.8}Z` : `M${x + w - 2} ${y + 5}L${x + w - 0.4} ${y + 9.4}L${x + w - 6} ${y + 6.8}Z`));
          aero.sheen(g, p, [x, y, w, 7], colors[i % 4]);
          neat(g, str, x + w / 2, y + 3.7, 4.2, i % 4 ? '#ffffff' : '#0a4a86');
        }
        // A keyboard for a road.
        scenery(g, s.dist, 80, 10, (x, i) => {
          const down8 = s.speed > 0.12 && hash(i, Math.floor(s.time * 9)) > 0.72 ? 0.9 : 0;
          const p = box(x - 3.6, -4.6 + down8, 7.2, 5.4, 1.3);
          aero.sheen(g, p, [x - 3.6, -4.6 + down8, 7.2, 5.4], down8 ? ['#e6fbff', '#7fdcff', '#1f8fd0'] : ['#ffffff', '#eef4fa', '#a8bccc']);
        });
        for (let i = 0; i < 6; i++) aero.bubble(g, -34 + wrap(i * 29 - s.dist * 0.4, 68), -4 - wrap(s.time * (4 + (i % 3)) + i * 11, 36), 1 + (i % 3) * 0.7);
      },
    },
  });

  const DECK = P('M1 13C1 5.6 5.4 1.6 12 1.6H34C42 1.6 47 6.4 47 13C47 18 44 20.4 39 20.4H8C3.6 20.4 1 18 1 13Z');
  // Made-up music: how loud band i of n is right now.
  const level = (i, n, time) => {
    const q = i / n;
    const kick = Math.exp(-((time * 2) % 1) * 5) * (1 - q);
    const hat = Math.exp(-((time * 4 + 0.5) % 1) * 6) * q * 0.7;
    return clamp(0.16 + kick * 0.7 + hat + 0.26 * Math.abs(Math.sin(time * (2 + q * 3) + i * 1.7)) + 0.14 * Math.sin(time * 5 + i * 0.6), 0.06, 1);
  };
  add('body.player', {
    style: 'aero', size: [48, 20], axles: [11, 37], seat: [37.4, 10.4], top: [24, 1], nose: [42, 8], pipe: [1, 15],
    window: oval(37.4, 9.4, 5.7),
    draw(g) {
      aero.gel(g, DECK, [1, 1.6, 46, 18.8], ['#d8f2ff', '#5f7288', '#141d2a'], 9);
      const rim = oval(37.4, 9.4, 6.6);
      aero.gel(g, rim, [30.8, 2.8, 13.2, 13.2], ['#ffffff', '#cfdde8', '#7f95a8']);
      fill(g, oval(37.4, 9.4, 5.7), down(g, 3, 15, '#0b2f6a', '#1f8fe0', '#8ff0ff'));
      aero.gel(g, box(12.6, 3.4, 17, 9.6, 2), [12.6, 3.4, 17, 9.6], ['#ffffff', '#c4d2de', '#7f95a8']);
      fill(g, box(13.4, 4.2, 15.4, 8, 1.4), down(g, 4, 12, '#031426', '#0a3a5a'));
      // Play, and the four buttons nobody ever pressed.
      aero.gel(g, oval(6.9, 8.6, 3.9), [3, 4.7, 7.8, 7.8], ['#e8ffd0', '#7fe02c', '#1f8a14']);
      fill(g, P('M5.6 6.4L9.6 8.6L5.6 10.8Z'), '#ffffff');
      for (let i = 0; i < 4; i++) aero.gel(g, box(18.4 + i * 3, 14.6, 2.4, 1.9, 0.8), [18.4 + i * 3, 14.6, 2.4, 1.9], ['#ffffff', '#9fd8f8', '#2a7fc0']);
    },
    live(g, s) {
      inside(g, box(13.4, 4.2, 15.4, 8, 1.4), () => {
        for (let i = 0; i < 9; i++) {
          const h = level(i, 9, s.time) * (0.55 + s.speed * 0.45) * 6;
          for (let y = 0; y < h; y += 0.95) fill(g, P(`M${14.2 + i * 1.6} ${11.7 - y}h1.25v-0.66h-1.25Z`), y > 4.2 ? '#ff5a4a' : y > 2.8 ? '#ffd23f' : '#5af0a0');
        }
        fill(g, P('M13 4H29V7.2Q21 9 13 7.4Z'), 'rgba(255, 255, 255, 0.2)');
      });
      // Headphones, for the driver's own safety.
      const band = new Path2D();
      band.arc(37.4, 9.8, 5, Math.PI + 0.25, -0.25);
      ink(g, band, 1.3, '#1b2634');
      ink(g, band, 0.5, '#8fb0c8');
      for (const x of [32.8, 42]) aero.sheen(g, oval(x, 10.6, 1.3, 2.1), [x - 1.3, 8.5, 2.6, 4.2], ['#ffe0d0', '#ff6a3a', '#b8280a']);
      inside(g, oval(37.4, 9.4, 5.7), () => fill(g, oval(35.6, 4.6, 5.4, 2.8, -0.3), 'rgba(255, 255, 255, 0.5)'));
      sweep(g, s, DECK, [48, 20]);
      // Notes, while it's really going.
      for (let i = 0; i < 2 && s.speed > 0.15; i++) {
        const q = (s.time * 0.8 + i / 2) % 1;
        g.save();
        g.globalAlpha *= 1 - q;
        const x = 8 - q * 22 * s.speed + Math.sin(q * 9 + i) * 2;
        const y = -1 - q * 12;
        const note = P(`M${x} ${y}V${y - 6}L${x + 4} ${y - 7}V${y - 1}`);
        for (const [w, c] of [[2, '#ffffff'], [0.9, '#1f8fe0']]) {
          ink(g, note, w, c);
          for (const [a, b] of [[x - 1, y], [x + 3, y - 1]]) ink(g, oval(a, b, 1.1, 0.8, -0.3), w, c);
        }
        g.restore();
      }
    },
    scene: {
      draw(g, s) {
        g.fillStyle = down(g, -40, 0, '#050a1e', '#0a2350', '#0d5a8a');
        g.fillRect(-36, -40, 72, 40);
        const loud = 0.5 + s.speed * 0.5;
        g.save();
        g.globalCompositeOperation = 'lighter';
        // Ribbons that swirl the way screens did when nobody was looking at them.
        for (let r = 0; r < 5; r++) {
          const p = new Path2D();
          for (let x = -38; x <= 38; x += 2) {
            const y = -23 + Math.sin(x * 0.09 + s.time * (1.1 + r * 0.17) + r) * (6 + r) * loud + Math.sin(x * 0.21 - s.time * 1.7 + r * 2) * 3.4;
            p.lineTo(x, y);
          }
          const color = ['80, 220, 255', '140, 255, 120', '255, 120, 220', '255, 200, 80', '150, 120, 255'][r];
          ink(g, p, 3.4, `rgba(${color}, 0.16)`);
          ink(g, p, 1.2, `rgba(${color}, 0.4)`);
          ink(g, p, 0.35, `rgba(${color}, 0.95)`);
        }
        const kick = Math.exp(-((s.time * 2) % 1) * 4);
        g.fillStyle = glow(g, 0, -22, 26, `rgba(120, 220, 255, ${0.16 + kick * 0.4})`, 'rgba(60, 120, 255, 0)');
        g.fillRect(-36, -40, 72, 40);
        g.restore();
        // Bars, with peaks that are slow to come down.
        for (let i = 0; i < 24; i++) {
          const h = level(i, 24, s.time) * 17 * loud;
          const x = -34.6 + i * 2.9;
          fill(g, box(x, -h - 1, 2.3, h + 1, 0.7), down(g, -18, 0, '#ff6ac0', '#6ad8ff', '#7dffb0'));
          fill(g, P(`M${x} ${-Math.max(h, level(i, 24, s.time - 0.18) * 17 * loud) - 3}h2.3v0.8h-2.3Z`), '#ffffff');
        }
        const title = '~*~ frog croak remix 2006 (final) (REAL).mp3 ~*~';
        g.save();
        g.shadowColor = '#5ad8ff';
        g.shadowBlur = 6;
        neat(g, title, 36 - wrap(s.time * 8, 150), -35.6, 3.6, '#d8f8ff', 'left');
        g.restore();
      },
    },
  });

  Object.assign(Styles.tools, { at, box, fill, plates, sheet });
  Styles.level = level;
  Styles.neat = neat;
  Styles.box = box;
  Styles.crest = crest;
})();
