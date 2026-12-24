// The everyday parts: commons, uncommons and a few rares, all pixel art like sprites.js.
// Each part's picture and whatever small thing it does are kept together here. world.js looks parts
// up in Parts by slot and id, so adding one means adding it here and in shared/items.js.
const Parts = (() => {
  const { INK, rows, canvas } = Sprites;
  const { painter, outline, fill, hatch, disc, remember, BODIES, WHEELS, TOPPERS, EXHAUSTS, HORNS } = Sprites.tools;
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const chance = (dt, perSecond) => Math.random() < dt * perSecond;

  // ==================== bodies ====================
  // make: draw the front, get it outlined, then add detail. The rest is where other parts attach.
  function make(w, h, base, detail, spots) {
    const front = canvas(w, h);
    const px = painter(front);
    base(px, front);
    outline(front);
    if (detail) detail(px, front);
    return { front, back: null, ...spots };
  }
  // A see-through window with the frog behind it.
  function windowed(b, x, y, w, h, glass = '#8fd0ec') {
    b.front.getContext('2d').clearRect(x, y, w, h);
    b.back = canvas(b.front.width, b.front.height);
    painter(b.back)(glass, x, y, w, h);
    painter(b.back)('#dcf4fc', x + 1, y, 2, 2);
    return b;
  }
  const arches = (px, axles, y, color = INK) => axles.forEach((ax) => {
    px(color, ax - 4, y + 1, 9, 9);
    px(color, ax - 3, y, 7);
  });
  // Two lamps taking turns, for anything with a siren.
  const beacons = (x, y, a, b) => (time) => {
    const on = Math.floor(time * 5) % 2;
    return [{ x, y, img: remember(`beacon${a}${b}${on}`, () => {
      const c = canvas(8, 3);
      const px = painter(c);
      px(INK, 0, 0, 8, 3);
      px(on ? a : '#5a3040', 1, 0, 3, 2);
      px(on ? '#2a3a5a' : b, 4, 0, 3, 2);
      px('#ffffff', on ? 1 : 5, 0);
      return c;
    }) }];
  };

  Object.assign(BODIES, {
    'body.ladybug': () => make(37, 15, (px) => {
      fill(px, [[12, 20], [8, 24], [6, 26], [4, 28], [3, 29], [2, 30], [1, 31], [1, 31], [1, 31], [0, 31], [0, 31], [0, 31], [1, 31]], (y) => (y > 9 ? '#b32c42' : '#e8484f'), 1);
      fill(px, [[29, 33], [28, 35], [28, 36], [28, 36], [28, 36], [28, 35]], '#3a3548', 6);
    }, (px) => {
      px(INK, 16, 2, 1, 11);
      for (const [x, y] of [[8, 5], [11, 9], [4, 9], [21, 4], [24, 8], [19, 9]]) px(INK, x, y, 3, 3);
      px('#ff9a8f', 9, 3, 4);
      px('#ffffff', 32, 7, 2, 2);
      px(INK, 33, 8);
      px(INK, 33, 3, 1, 3);
      px(INK, 34, 2, 2);
    }, { axles: [8, 26], frog: [12, -4], top: [17, -3], nose: [30, 8], pipe: [1, 11], base: '#e8484f' }),

    'body.pickup': () => {
      const b = make(42, 16, (px) => {
        px('#3f7fd6', 20, 1, 13, 14);
        px('#3f7fd6', 33, 6, 8, 9);
        px('#3f7fd6', 0, 7, 20, 8);
        px('#2b5aa3', 0, 11, 41, 4);
      }, (px) => {
        for (let x = 2; x < 19; x++) px(x % 3 ? '#ffd23f' : '#d1921a', x, 4 + ((x * 7) % 3), 1, 3);
        px('#a8c8f0', 34, 7, 5);
        px('#ffe680', 39, 9, 2, 2);
        px('#ff9a3c', 0, 9, 1, 2);
        px('#cfd3df', 38, 13, 3);
        px(INK, 21, 9, 1, 5);
        px(INK, 23, 9, 2);
        arches(px, [9, 32], 11);
      }, { axles: [9, 32], frog: [22, 2], top: [26, 1], nose: [36, 9], pipe: [1, 13], base: '#3f7fd6' });
      return windowed(b, 22, 3, 10, 5);
    },

    'body.bus': () => {
      const b = make(46, 18, (px) => {
        px('#ffc928', 1, 0, 38, 17);
        px('#ffc928', 39, 6, 6, 11);
        px('#d1921a', 1, 13, 44, 4);
      }, (px) => {
        px(INK, 1, 9, 43);
        px(INK, 1, 11, 43);
        // Passengers, all facing forward for once.
        for (const x of [3, 10, 17]) {
          px('#8fd0ec', x, 3, 5, 5);
          px('#6cc24a', x + 1, 5, 4, 3);
          px('#ffffff', x + 1, 4);
          px('#ffffff', x + 4, 4);
        }
        px('#fff3b8', 3, 1, 32);
        px('#ffe680', 43, 12, 2, 2);
        px('#e8484f', 1, 12, 1, 2);
        px('#cfd3df', 41, 15, 4);
        arches(px, [9, 36], 13);
      }, { axles: [9, 36], frog: [27, 2], top: [18, 0], nose: [41, 11], pipe: [1, 15], base: '#ffc928' });
      return windowed(b, 25, 3, 12, 5);
    },

    'body.loaf': () => make(37, 15, (px) => {
      fill(px, [[5, 31], [2, 34], [1, 35], [0, 36], [0, 36], [1, 35], [2, 34], [2, 34], [2, 34], [2, 34], [2, 34], [3, 33]], (y) => (y < 4 ? '#c98a45' : y > 9 ? '#a86a30' : '#d9a05b'), 2);
    }, (px) => {
      for (const x of [7, 14, 21, 28]) {
        px('#f2d3a0', x, 4, 1, 3);
        px('#f2d3a0', x + 1, 5, 1, 3);
        px('#8a5526', x + 2, 4, 1, 3);
      }
      px('#e8bb80', 5, 3, 24);
    }, { axles: [9, 27], frog: [14, -3], top: [7, 2], nose: [30, 8], pipe: [2, 11], base: '#d9a05b' }),

    'body.melon': () => make(39, 15, (px) => {
      for (let y = 0; y < 13; y++) {
        const half = Math.round(19 * Math.sqrt(1 - (y / 13.6) ** 2));
        px('#3f7d2c', 19 - half, 2 + y, half * 2 + 1);
        if (half > 3) px('#c9eaa0', 19 - half + 2, 2 + y, half * 2 - 3);
        if (half > 5 && y < 10) px('#ef5a68', 19 - half + 4, 2 + y, half * 2 - 7);
      }
    }, (px) => {
      for (const [x, y] of [[8, 5], [13, 8], [18, 5], [24, 8], [29, 5], [18, 10]]) px(INK, x, y, 1, 2);
      px('#ff8f98', 6, 3, 26);
    }, { axles: [11, 27], frog: [15, -3], top: [9, 2], nose: [30, 6], pipe: [3, 8], base: '#ef5a68' }),

    'body.log': () => make(41, 14, (px) => {
      px('#8a5a34', 2, 3, 32, 10);
      px('#6b4226', 2, 10, 32, 3);
      fill(px, [[34, 37], [33, 39], [32, 40], [32, 40], [32, 40], [32, 40], [32, 40], [33, 39], [34, 37]], '#e0b27a', 3);
    }, (px) => {
      px('#a8703f', 3, 4, 28);
      for (const [x, y, w] of [[4, 7, 7], [14, 8, 9], [7, 11, 8], [22, 6, 7], [21, 11, 6]]) px('#54331d', x, y, w);
      px('#b9803f', 34, 5, 5, 5);
      px('#e0b27a', 35, 6, 3, 3);
      px('#8a5a34', 36, 7);
      px('#54331d', 25, 8, 3, 2);
      px('#3f7d2c', 27, 0, 1, 4);
      px('#6cc24a', 28, 0, 3, 2);
      px('#6cc24a', 25, 1, 2, 2);
    }, { axles: [9, 29], frog: [12, -3], top: [7, 3], nose: [33, 6], pipe: [2, 9], base: '#8a5a34' }),

    'body.cheese': () => make(40, 15, (px) => {
      for (let x = 0; x < 39; x++) {
        const y = 1 + Math.round(x * 0.2);
        px('#ffe37a', x, y, 1, 3);
        px('#ffc928', x, y + 3, 1, 11 - y + 1);
      }
    }, (px) => {
      for (const [x, y, w] of [[6, 7, 5], [16, 10, 4], [24, 8, 5], [13, 6, 2], [32, 11, 3], [3, 11, 2]]) {
        px('#d1921a', x, y, w, w - 1);
        px('#a86a10', x, y, w);
      }
    }, { axles: [9, 29], frog: [5, -4], top: [18, 4], nose: [33, 9], pipe: [1, 11], base: '#ffc928' }),

    'body.patrol': () => {
      const b = hatch('#f4f6fb', '#2b3a66', '#ffffff');
      const px = painter(b.front);
      px('#2b3a66', 4, 9, 28, 2);
      px('#ffd23f', 21, 8, 3, 4);
      px('#ffd23f', 20, 9, 5, 2);
      return Object.assign(b, { over: beacons(13, -2, '#ff4a4a', '#4a8aff'), top: [16, -1] });
    },
    'body.stripes': () => {
      const b = hatch('#ff8c2e', '#c95f12', '#ffc27a');
      const px = painter(b.front);
      for (const x of [23, 27]) for (let y = 1; y < 12; y++) if (y > 6) px('#ffffff', x - (y >> 2), y, 2);
      px('#ffffff', 11, 7, 6, 5);
      px(INK, 13, 7, 2, 5);
      px(INK, 12, 8);
      return b;
    },
    'body.rusty': () => {
      const b = hatch('#7fa08f', '#5a7568', '#b8cfc2', '#c9b980');
      const px = painter(b.front);
      for (const [x, y, w, h] of [[4, 9, 5, 2], [24, 9, 4, 3], [13, 1, 5, 1], [32, 10, 3, 2], [7, 7, 2, 2]]) {
        px('#a8562a', x, y, w, h);
        px('#d9803f', x, y, Math.max(1, w - 2));
      }
      px('#c9a24a', 12, 8, 5, 4); // that door is from a different car
      px('#a07c2a', 12, 11, 5);
      return b;
    },

    'body.ambulance': () => {
      const b = make(42, 19, (px) => {
        px('#ffffff', 1, 0, 27, 18);
        fill(px, [[27, 32], [27, 34], [27, 35], [27, 36], [27, 37], [27, 40], [27, 40], [27, 40], [27, 40], [27, 40], [27, 40], [27, 40], [27, 40], [27, 40], [27, 40]], '#ffffff', 3);
        px('#d5dbe8', 1, 14, 40, 4);
      }, (px) => {
        px('#ff8c2e', 1, 10, 39, 2);
        px('#3f7fd6', 11, 2, 3, 7);
        px('#3f7fd6', 9, 4, 7, 3);
        px('#c3c9d8', 24, 2, 1, 13);
        px('#ffe680', 38, 11, 2, 2);
        px('#e8484f', 1, 12, 1, 2);
        arches(px, [9, 32], 14);
      }, { axles: [9, 32], frog: [25, 4], top: [12, 0], nose: [36, 10], pipe: [1, 16], base: '#ffffff', over: beacons(16, -2, '#ff4a4a', '#4a8aff') });
      return windowed(b, 25, 4, 8, 5);
    },

    'body.firetruck': () => {
      const b = make(46, 18, (px) => {
        px('#e8484f', 1, 5, 27, 12);
        px('#e8484f', 28, 1, 15, 16);
        px('#e8484f', 43, 8, 2, 9);
        px('#b32c42', 1, 13, 44, 4);
      }, (px) => {
        px('#ffffff', 1, 11, 43);
        px('#ffd23f', 3, 7, 5, 3);
        px('#8b91a6', 10, 7, 6, 3);
        px('#c3c9d8', 11, 8, 4);
        px('#ffd23f', 19, 8, 2, 2);
        px('#ffe680', 43, 11, 2, 2);
        px('#cfd3df', 41, 15, 4);
        arches(px, [9, 37], 13);
      }, {
        axles: [9, 37], frog: [31, 2], top: [14, 2], nose: [40, 10], pipe: [1, 15], base: '#e8484f',
        over: (time) => [...beacons(31, -2, '#ff4a4a', '#ffd23f')(time), { x: 0, y: 1, img: remember('ladder', () => {
          const c = canvas(27, 4);
          const px = painter(c);
          px(INK, 0, 0, 27, 4);
          px('#dfe3ee', 0, 0, 27);
          px('#dfe3ee', 0, 3, 27);
          for (let x = 1; x < 27; x += 3) px('#c3c9d8', x, 0, 1, 4);
          return c;
        }) }],
      });
      return windowed(b, 31, 3, 10, 5);
    },

    'body.hotdog': () => make(43, 15, (px) => {
      px('#d9a05b', 4, 7, 34, 7);
      px('#b9803f', 5, 12, 32, 2);
      fill(px, [[4, 38], [2, 40], [1, 41], [1, 41], [2, 40], [4, 38]], '#c9503a', 3);
    }, (px) => {
      px('#e8856a', 5, 4, 30);
      px('#f0c98d', 6, 9, 30);
      for (let x = 5; x < 38; x++) px('#ffd23f', x, 5 + [0, 1, 2, 1][x % 4]);
      px('#8f2f20', 2, 6);
      px('#8f2f20', 40, 6);
    }, { axles: [10, 32], frog: [15, -3], top: [9, 3], nose: [35, 7], pipe: [2, 10], base: '#c9503a' }),

    'body.tractor': () => make(40, 18, (px) => {
      px('#3f9a3c', 16, 7, 21, 7);
      px('#3f9a3c', 5, 10, 14, 6);
      px('#2f7230', 5, 13, 32, 3);
      px('#2f7230', 3, 0, 17, 2);
      px('#2f7230', 5, 2, 2, 9);
      px('#2f7230', 17, 2, 2, 6);
    }, (px) => {
      px('#7fd06a', 18, 8, 16);
      px('#ffd23f', 36, 8, 2, 6);
      for (const y of [9, 11, 13]) px(INK, 36, y, 2);
      px('#ffd23f', 21, 11, 12);
      px(INK, 29, 2, 3, 5);
      px('#8b91a6', 30, 3, 1, 4);
      px('#ffd23f', 4, 0, 15);
      arches(px, [9, 31], 13);
    }, { axles: [9, 31], frog: [8, 4], top: [11, 0], nose: [33, 9], pipe: [4, 14], stack: [30, 2], base: '#3f9a3c' }),

    'body.pumpkin': () => make(36, 18, (px) => {
      fill(px, [[12, 23], [7, 28], [4, 31], [3, 32], [2, 33], [1, 34], [1, 34], [1, 34], [1, 34], [1, 34], [2, 33], [2, 33], [4, 31], [7, 28]], '#ff8c2e', 3);
      px('#3f7d2c', 24, 0, 3, 4);
      px('#3f7d2c', 26, 0, 3);
    }, (px) => {
      for (const x of [9, 17, 26]) px('#d9661a', x, 5, 1, 11);
      px('#ffb866', 5, 5, 4);
      px('#ffb866', 12, 4, 4);
    }, {
      axles: [9, 26], frog: [12, -3], top: [8, 3], nose: [28, 9], pipe: [2, 13], base: '#ff8c2e',
      over: (time) => [{ x: 6, y: 7, img: remember(`jack${Math.floor(time * 7) % 3}`, () => {
        const f = Math.floor(time * 7) % 3;
        const lit = ['#ffe680', '#ffd23f', '#fff3b8'][f];
        const c = canvas(24, 9);
        const px = painter(c);
        for (const x of [3, 15]) {
          px(INK, x, 0, 6, 4);
          px(lit, x + 2, 1, 2, 2);
          px(lit, x + 1, 2, 4);
        }
        px(INK, 2, 5, 20, 4);
        px(lit, 3, 6, 18, 2);
        for (const x of [6, 11, 16]) px(INK, x, 6, 2);
        return c;
      }) }],
    }),

    'body.skateboard': () => make(42, 8, (px) => {
      px('#2f9fb8', 4, 2, 34, 5);
      px('#2f9fb8', 1, 0, 5, 4);
      px('#2f9fb8', 36, 0, 5, 4);
    }, (px) => {
      px('#6fd0e0', 6, 3, 30);
      for (const x of [9, 18, 27]) {
        px('#ffd23f', x, 4, 4, 2);
        px('#e8484f', x + 4, 4, 2, 2);
      }
    }, { axles: [10, 31], frog: [16, -4], top: [21, -4], nose: [29, 1], pipe: [2, 4], base: '#2f9fb8' }),

    'body.cake': () => make(36, 19, (px) => {
      px('#f7c6d9', 2, 9, 32, 9);
      px('#fff6e6', 8, 3, 20, 7);
    }, (px) => {
      px('#ffffff', 3, 10, 30, 2);
      for (let x = 3; x < 33; x += 4) px('#ffffff', x, 12, 2, 1 + (x % 3));
      px('#e8484f', 9, 4, 18);
      for (let x = 9; x < 27; x += 4) px('#e8484f', x, 5, 2, 1 + (x % 2));
      for (let x = 4; x < 33; x += 5) px('#8a63d2', x, 15, 2, 2);
      for (const [x, color] of [[10, '#3f7fd6'], [24, '#6cc24a']]) {
        px(INK, x - 1, 0, 3, 3);
        px(color, x, 0, 1, 3);
      }
    }, {
      axles: [9, 26], frog: [13, -3], top: [17, -2], nose: [28, 11], pipe: [2, 14], base: '#f7c6d9',
      over: (time) => [10, 24].map((x, i) => ({ x: x - 1, y: -3 - (Math.floor(time * 8 + i) % 2), img: remember(`flame${Math.floor(time * 8 + i) % 2}`, () => (Math.floor(time * 8 + i) % 2 ? rows('.o.', 'oyo', '.w.') : rows('.o.', '.y.', '.w.'))) })),
    }),

    'body.piano': () => make(42, 17, (px) => {
      px('#8a3b2c', 10, 6, 31, 6);
      px('#8a3b2c', 10, 12, 4, 4);
      px('#8a3b2c', 28, 12, 10, 4);
      for (let i = 0; i < 25; i++) px('#a8503c', 14 + i, 6 - Math.round(i * 0.22), 2, 2);
      px('#9a6238', 1, 9, 7, 2);
      px('#9a6238', 2, 11, 1, 5);
      px('#9a6238', 6, 11, 1, 5);
    }, (px) => {
      px('#ffffff', 10, 7, 9, 2);
      for (const x of [11, 13, 16]) px(INK, x, 7);
      px('#c9745a', 20, 7, 19);
      px('#ffd23f', 24, 9, 9);
      px('#c9a24a', 36, 8, 2, 3);
    }, { axles: [11, 33], frog: [1, 3], top: [32, 1], nose: [33, 7], pipe: [10, 12], base: '#8a3b2c' }),

    'body.longship': () => make(48, 20, (px) => {
      fill(px, [[0, 44], [1, 44], [2, 43], [3, 42], [4, 41], [6, 39], [8, 37], [10, 35]], (y) => (y > 4 ? '#744526' : '#9a6238'), 12);
      px('#9a6238', 0, 7, 3, 6);
      px('#9a6238', 42, 3, 3, 10);
      px('#9a6238', 42, 1, 6, 4);
      px('#744526', 17, 0, 2, 12);
      px('#ffffff', 9, 1, 17, 8);
    }, (px) => {
      for (let x = 10; x < 25; x += 4) px('#e8484f', x, 2, 2, 6);
      px('#ffffff', 44, 2);
      px(INK, 46, 4);
      px('#e8484f', 41, 5, 1, 5);
      ['#e8484f', '#ffd23f', '#3f7fd6', '#6cc24a', '#ffd23f'].forEach((color, i) => {
        px(INK, 5 + i * 7, 11, 5, 5);
        px(color, 6 + i * 7, 12, 3, 3);
        px('#ffffff', 7 + i * 7, 13);
      });
    }, { axles: [13, 33], frog: [30, 7], top: [17, 0], nose: [42, 3], pipe: [2, 14], base: '#9a6238' }),

    'body.igloo': () => {
      const b = make(39, 17, (px) => {
        fill(px, [[11, 19], [7, 23], [5, 25], [3, 27], [2, 28], [1, 29], [1, 29], [0, 30], [0, 30], [0, 30], [0, 30], [0, 30], [0, 30], [0, 30], [0, 30]], (y) => (y > 11 ? '#c9dcf0' : '#f4faff'), 1);
        fill(px, [[28, 34], [27, 36], [27, 37], [27, 37], [27, 37], [27, 37], [27, 37], [27, 37], [27, 37]], '#e3eefa', 7);
      }, (px) => {
        for (const [x, y, w] of [[4, 5, 22], [2, 9, 24], [1, 13, 24]]) px('#a9c4de', x, y, w);
        for (const [x, y] of [[11, 2], [18, 2], [8, 6], [15, 6], [21, 6], [5, 10], [12, 10], [19, 10], [8, 14], [16, 14]]) px('#a9c4de', x, y, 1, 3);
      }, { axles: [9, 24], frog: [28, 9], top: [14, 1], nose: [36, 9], pipe: [1, 13], base: '#f4faff' });
      return windowed(b, 29, 9, 7, 6, '#24304a');
    },

    'body.gumball': () => {
      const inside = [[12, 23], [9, 26], [7, 28], [6, 29], [6, 29], [5, 30], [5, 30], [5, 30], [6, 29], [6, 29], [7, 28], [9, 26]];
      const b = make(36, 23, (px) => {
      px('#e8484f', 3, 15, 30, 7);
      px('#b32c42', 3, 19, 30, 3);
      px('#e8484f', 13, 0, 10, 2);
      fill(px, [[11, 24], [8, 27], [6, 29], [5, 30], [5, 30], [4, 31], [4, 31], [4, 31], [4, 31], [5, 30], [5, 30], [6, 29], [8, 27]], '#c9ecf7', 2);
    }, (px, c) => {
      // Hollow, so the frog and the gumballs show through.
      const g = c.getContext('2d');
      inside.forEach(([l, r], i) => g.clearRect(l, 3 + i, r - l + 1, 1));
      px('#ffffff', 8, 5, 1, 4);
      px('#ffffff', 9, 4, 1, 2);
      px('#ff9a8f', 5, 16, 24);
      px('#c3c9d8', 15, 16, 6, 5);
      px(INK, 17, 17, 2, 3);
    }, {
      axles: [9, 26], frog: [14, 4], top: [18, 0], nose: [28, 17], pipe: [3, 18], base: '#e8484f',
      over: (time, fast) => [{ x: 5, y: 3, img: remember(`gum${fast ? Math.floor(time * 9) % 4 : 0}`, () => {
        const c = canvas(26, 12);
        const px = painter(c);
        const f = fast ? Math.floor(time * 9) % 4 : 0;
        for (let i = 0; i < 17; i++) {
          const x = 2 + ((i * 5 + f * (i % 3)) % 21);
          const y = 9 - (i % 3) * 2 - (f && i % 2 ? f % 3 : 0);
          px(['#e8484f', '#ffd23f', '#3f7fd6', '#6cc24a', '#f48fb8', '#ff8c2e'][i % 6], x, y, 2, 2);
          px('#ffffff', x, y);
        }
        return c;
      }) }],
    });
      b.back = canvas(36, 23);
      fill(painter(b.back), inside, 'rgba(190, 232, 247, 0.45)', 3);
      return b;
    },
  });

  // What bodies do. rough: how much the road shakes them. grip: how well they hold it. sway: a lean.
  const body = {
    'body.bus': { rough: 0.7, sway: (car, t) => Math.sin(t * 3) * (0.2 + car.speed * 1.1) },
    'body.pickup': { rough: 1.4, tick: (car, dt, v) => v > 90 && chance(dt, 3) && shed(car, 8, 11, { vy: 60, fall: 260, life: 1.1, color: pick(['#ffd23f', '#d1921a']) }) },
    'body.loaf': { tick: (car, dt, v) => v > 70 && chance(dt, 3) && shed(car, 4, 5, { vy: 40, fall: 500, life: 1, color: pick(['#d9a05b', '#8a5526']) }) },
    'body.cheese': { tick: (car, dt, v) => v > 70 && chance(dt, 2.4) && shed(car, 3, 5, { vy: 40, fall: 500, life: 1.2, color: '#ffc928', size: 2 }) },
    'body.log': { rough: 1.6 },
    'body.rusty': { rough: 2.2, tick: (car, dt, v) => v > 60 && chance(dt, 0.7) && shed(car, 14, 6, { vy: 90, fall: 600, life: 2, art: ART.bolt }) },
    'body.ladybug': { tick: (car, dt) => car.gas > 0.4 && !car.airborne && chance(dt, 0.7) && car.hop(170) },
    'body.tractor': { rough: 1.7, sway: (car, t) => Math.round(Math.sin(t * 16)) * 0.7 },
    'body.skateboard': { rough: 1.3, tick: (car, dt) => car.gas > 0.5 && !car.airborne && chance(dt, 0.45) && car.hop(260) }, // an ollie
    'body.piano': { tick: (car, dt) => chance(dt, 0.6 + car.speed * 7) && shed(car, 14 + Math.random() * 18, 18, { vx: car.v * 0.6, vy: 55, life: 1.1, art: pick(ART.notes), front: true }) },
    'body.pumpkin': { rough: 1.2 },
    'body.cake': { soft: 1.5 },
    'body.gumball': { sway: (car, t) => Math.sin(t * 4.4) * (0.4 + car.speed * 2) },
    'body.longship': { sway: (car, t) => Math.sin(t * 2.2) * 2.4 },
    'body.igloo': { grip: 0.6, tick: (car, dt) => chance(dt, 1.4 + car.speed * 7) && shed(car, Math.random() * 30, 20, { vx: car.v * 0.4, vy: -10, life: 1.4, art: ART.flake }) },
  };
  // A bit leaving the car at art pixels from its left edge and from the road.
  function shed(car, ax, ay, bit) {
    const { S } = car.world;
    car.world.emit({ x: car.x + ax * S, y: car.y + ay * S, vx: car.v * 0.2, vy: 0, ...bit });
  }

  // ==================== wheels ====================
  // disc(size, color(u, v, d, a, x, y), { r, whole }): u and v turn with the wheel, x and y don't.
  const near = (u, v, list, r) => list.some(([a, b]) => Math.hypot(u - a, v - b) < r);
  const petals = (a, n) => Math.cos(a * n) > -0.2;
  Object.assign(WHEELS, {
    'wheels.whitewall': () => disc(9, (u, v, d) => (d > 3.9 ? INK : d > 2.7 ? '#ffffff' : d < 0.8 ? '#8b91a6' : Math.abs(u) < 0.6 || Math.abs(v) < 0.6 ? '#c3c9d8' : '#e8484f')),
    'wheels.wood': () => disc(9, (u, v, d) => (d > 3.7 ? '#54331d' : d > 2.8 ? '#8a5a34' : d < 0.9 ? '#54331d' : Math.abs(u) < 0.6 || Math.abs(v) < 0.6 ? '#b9803f' : null)),
    'wheels.button': () => disc(9, (u, v, d) => (d > 3.9 ? '#2b5aa3' : near(u, v, [[1.1, 1.1], [-1.1, 1.1], [1.1, -1.1], [-1.1, -1.1]], 0.72) ? INK : d > 2.9 ? '#8ab4f0' : '#3f7fd6')),
    'wheels.coin': () => disc(9, (u, v, d) => (d > 3.9 ? '#a86a10' : d > 3 ? '#ffe37a' : Math.abs(u) < 0.6 && Math.abs(v) < 2.2 ? '#a86a10' : Math.abs(v) < 0.6 && Math.abs(u) < 1.4 ? '#a86a10' : '#ffc928')),
    'wheels.orange': () => disc(9, (u, v, d, a) => (d > 3.8 ? '#e0701c' : d > 3 || d < 0.6 || Math.abs(Math.sin(a * 3)) < 0.28 ? '#fff0d0' : '#ff9a2e')),
    'wheels.pizza': () => disc(9, (u, v, d, a) => (d > 3.8 ? '#b9803f' : d > 3.1 ? '#d9a05b' : near(u, v, [[1.6, 1], [-1.6, -1], [-0.8, 1.7], [0.8, -1.7]], 0.85) ? '#c9402e' : Math.abs(Math.sin(a * 2)) < 0.16 && d > 0.7 ? '#e0a030' : '#ffd766')),
    'wheels.mint': () => disc(9, (u, v, d, a) => (d > 3.9 ? '#b32c42' : Math.sin(a * 4 + d * 0.9) > 0 ? '#e8484f' : '#ffffff')),
    'wheels.tennis': () => disc(9, (u, v, d) => (d > 3.9 ? '#7fa020' : Math.abs(Math.hypot(u - 4.6, v) - 3.2) < 0.55 || Math.abs(Math.hypot(u + 4.6, v) - 3.2) < 0.55 ? '#ffffff' : '#cde04a')),
    'wheels.yarn': () => disc(9, (u, v, d, a) => (d > 3.9 ? '#a8437a' : Math.sin(u * 2.6 + v * 1.1) > 0.35 || Math.sin(v * 2.6 - u) > 0.75 ? '#c9588f' : '#f48fb8')),
    'wheels.clock': () => disc(11, (u, v, d, a) => (d > 4.7 ? INK : d > 4 ? '#c9a24a' : (Math.abs(v) < 0.55 && u > -0.6 && u < 3.4) || (Math.abs(u) < 0.55 && v < 0.6 && v > -2.4) ? INK : d > 3 && Math.abs(Math.sin(a * 2)) < 0.2 ? '#8b91a6' : '#fff6e6'), { whole: true }),
    'wheels.sunflower': () => disc(11, (u, v, d, a) => (d > (petals(a, 8) ? 5.4 : 3.9) ? null : d < 2.6 ? ((Math.round(u) + Math.round(v)) % 2 ? '#54331d' : '#7a4a26') : d > 4.5 ? '#e0a91b' : '#ffd23f')),
    'wheels.snowball': () => disc(11, (u, v, d, a, x, y) => (d > 4.8 ? '#8fb0d0' : near(u, v, [[2, 1], [-1, -2.4], [-2.4, 1.6]], 0.8) ? '#c9dcf0' : y > 7 ? '#dbe8f6' : '#ffffff')),
    'wheels.eyeball': () => disc(9, (u, v, d) => {
      const e = Math.hypot(u - 1.7, v);
      return d > 3.9 ? INK : e < 0.9 ? INK : e < 1.9 ? '#4fc9a4' : d > 3 && Math.abs(Math.sin(v * 3)) > 0.93 ? '#f08a8a' : '#ffffff';
    }, { whole: true }),
    'wheels.disco': () => disc(11, (u, v, d, a) => (d > 4.8 ? INK : d < 1 ? '#ffffff' : ['#f7a8ff', '#59e3ff', '#ffd23f', '#8df0a8'][(Math.floor(((a + Math.PI * 8) / Math.PI) * 4) + Math.floor(d / 1.4)) % 4])),
    'wheels.hamster': () => {
      const w = disc(13, (u, v, d, a) => (d > 5.6 ? INK : d > 4.7 ? '#59e3ff' : d < 0.8 ? '#8b91a6' : Math.abs(u) < 0.5 || Math.abs(v) < 0.5 ? 'rgba(120, 130, 160, 0.55)' : 'rgba(220, 244, 252, 0.35)'), { r: 5 });
      // The engine. He's paid in seeds.
      w.frames.forEach((c, f) => c.getContext('2d').drawImage(f % 2 ? rows('.kk..k.', 'ktttktk', 'kttwwkk', '.ktwwk.', '.k.k...') : rows('.kk..k.', 'ktttktk', 'kttwwkk', '.ktwwk.', 'k...k..'), 3, 6));
      return w;
    },
  });
  // Bits thrown up by the wheels: one every `gap` CSS pixels of road.
  const wheels = {
    'wheels.pizza': { gap: 130, colors: ['#ffd766', '#c9402e'] },
    'wheels.yarn': { gap: 26, bit: () => ({ y: 0, vy: 0, life: 1.6, color: '#f48fb8', size: 1 }) },
    'wheels.snowball': { gap: 60, colors: ['#ffffff', '#dbe8f6'] },
    'wheels.sunflower': { gap: 150, colors: ['#ffd23f', '#54331d'] },
    'wheels.coin': { gap: 200, bit: () => ({ y: 2, vy: 170, fall: 640, life: 0.9, art: Sprites.coin, front: true }) },
    'wheels.disco': { gap: 60, bit: () => ({ y: 3, vy: 30, life: 0.5, art: Sprites.star }) },
    'wheels.tennis': { gap: 1e9, bounce: 0.6 },
  };

  // ==================== toppers ====================
  // m: { time, speed, v, shaken }.
  const flick = (time, rate, n) => Math.floor(time * rate) % n;
  const art = {
    party: rows('....y....', '...yyy...', '....k....', '...kvk...', '...kvvk..', '..kwvvk..', '..kvvwvk.', '.kvvvvvk.', '.kpvvwvvk', 'kkkkkkkkk'),
    tophat: rows('..kkkkkkk..', '..kSkkkkk..', '..kSkkkkk..', '..kSkkkkk..', '..kSkkkkk..', '..krrrrrk..', '..krrrrrk..', 'kkkkkkkkkkk', '.kkkkkkkkk.'),
    cactus: rows('....kkk....', '...kgGgk...', '...kggGk.k.', '.k.kgGgkkgk', 'kgkkggGkkgk', 'kgkkgGggGgk', 'kGggggGkkk.', '.kkkgGgk...', '...kggGk...', '..kkkkkkk..', '..kooooodk.', '...kooodk..', '...kkkkk...'),
    mushroom: rows('...kkkkkk...', '..krrwwrrk..', '.krrrwwrrrk.', 'kwwrrrrrrwwk', 'kwwrrwwrrwwk', 'krrrrwwrrrrk', 'kkkkkkkkkkkk', '...kwwwwk...', '...kwwwwk...', '...kkkkkk...'),
    pineapple: rows('..k..k..k..', '.kGkkGkkGk.', '..kGgGgGk..', '...kgGgk...', '...kkkkk...', '..kyoyoyk..', '.kyoyoyoyk.', '.koyoyoyok.', '.kyoyoyoyk.', '.koyoyoyok.', '..kyoyoyk..', '...kkkkk...'),
    pizza: rows('kkkkkkkkkkkkk', 'kTttttttttTTk', '.kyyrryyyryk.', '.kyyrryyyyyk.', '..kyyyyrryk..', '..kyryyrryk..', '...kyyyyyk...', '....kyryk....', '....kyyyk....', '.....kyk.....', '......k......'),
    bow: rows('.kkk...kkk.', 'krrrkkkrrrk', 'krpprrrpprk', 'krrrrdrrrrk', 'krrdkkkdrrk', '.kkk...kkk.'),
    birdhouse: rows('.....k.....', '....krk....', '...krrrk...', '..krrrrrk..', '.krrrrrrrk.', 'kkkkkkkkkkk', '..kttttttk.', '..ktkkktTk.', '..ktkkktTk.', '..ktnnntTk.', '..kkkkkkkk.'),
    cowboy: rows('.....kkkkk.....', '....knnknnk....', '....knnnnnk....', '....knnnnnk....', '....kyyyyyk....', 'kk..knnnnnk..kk', 'knkkknnnnnkkknk', '.kNNNNNNNNNNNk.', '..kkkkkkkkkkk..'),
    fish: rows('k....kkkkk...', 'kkk.kcbbbbkk.', 'kbbkcbbbbbwkk', '.kbbbbbbbbbbk', 'kbbkbbbbbbwwk', 'kkk.kwwwwwkk.', 'k....kkkkk...'),
    snowman: rows('...kkkkk...', '...kkkkk...', '..kkkkkkk..', '...kwwwk...', '..kwkwkwk..', '..kwwooowk.', '..krrrrrk..', '.kwwwwwrwk.', '.kwwkwwrwk.', '.kwwwwwwwk.', '.kwwkwwwwk.', '..kkkkkkk..'),
    umbrella: rows('.......k.......', '....kkkwkkk....', '..kkrrwwwrrkk..', '.krrrwwwwwrrrk.', 'krrrrwwwwwrrrrk', 'kkkrkkwkwkkrkkk', '...k...n...k...', '.......n.......', '.......n.......', '.......n.......', '.......n.......'),
  };
  const bee = rows('.cc', 'yky', '.yk');
  const balloon = (time) => remember(`bal${flick(time, 3, 4)}`, () => {
    const f = [0, 1, 1, 0][flick(time, 3, 4)];
    const c = canvas(13, 24);
    const px = painter(c);
    for (let i = 0; i < 11; i++) px('#8b91a6', 6 + (i % 4 === f ? 1 : 0), 13 + i);
    c.getContext('2d').drawImage(rows('...kkkkk...', '..krrrrrk..', '.krwwrrrrk.', '.krwrrrrrk.', '.krrrrrrrk.', '.krrrrrrrk.', '.krrrrrrdk.', '..krrrrdk..', '..kkrrdkk..', '....kkk....', '....krk....'), f, 1);
    return c;
  });
  function bulb(m) {
    const on = m.speed > 0.12;
    return remember(`bulb${on}${on ? flick(m.time, 10, 2) : 0}`, () => {
      const c = canvas(15, 14);
      const px = painter(c);
      if (on) for (const [x, y] of flick(m.time, 10, 2) ? [[0, 5], [14, 5], [2, 0], [12, 0]] : [[1, 6], [13, 6], [3, 1], [11, 1]]) px('#ffd23f', x, y);
      c.getContext('2d').drawImage(on ? rows('..kkkkk..', '.kwyyyyk.', 'kwyyyyyyk', 'kyyykyyyk', 'kyykykyyk', '.kyykyyk.', '..kyyyk..', '..kSSSk..', '..kssSk..', '..kSSSk..', '...kkk...') : rows('..kkkkk..', '.kwsssSk.', 'kwssssSSk', 'kssskssSk', 'ksskSksSk', '.ksskssk.', '..kssSk..', '..kSSSk..', '..kssSk..', '..kSSSk..', '...kkk...'), 3, 3);
      return c;
    });
  }
  function tv(m) {
    const f = flick(m.time, m.speed > 0.3 ? 14 : 5, 6);
    return remember(`tv${f}`, () => {
      const c = canvas(13, 13);
      const px = painter(c);
      px(INK, 3, 0, 1, 2);
      px(INK, 4, 2);
      px(INK, 9, 0, 1, 2);
      px(INK, 8, 2);
      px(INK, 0, 3, 13, 10);
      px('#9a6238', 1, 4, 11, 8);
      px(INK, 2, 5, 8, 6);
      for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) px(['#ffffff', '#8b91a6', '#4a4668', '#c3c9d8'][(x * 7 + y * 5 + f * 3 + x * y) % 4], 3 + x, 6 + y);
      px('#ffd23f', 11, 6);
      px('#e8484f', 11, 8);
      return c;
    });
  }
  // Fills out as you go faster, which is the whole point of a windsock.
  function windsock(m) {
    const full = Math.min(3, Math.floor(m.speed * 5));
    const f = flick(m.time, 7, 2);
    return remember(`sock${full}${f}`, () => {
      const c = canvas(31, 15);
      const px = painter(c);
      px(INK, 14, 0, 3, 15);
      px('#c3c9d8', 15, 1, 1, 13);
      for (let i = 0; i < 12; i++) {
        const drop = Math.round((i * (3 - full)) / 3) + (full && f && i > 6 ? 1 : 0);
        const x = 13 - Math.round(i * (0.35 + full * 0.22));
        const tall = Math.max(2, 5 - Math.floor(i / 4));
        px(INK, x, drop, 1, tall + 1);
        px(i % 6 < 3 ? '#ff8c2e' : '#ffffff', x, drop + 1, 1, tall - 1);
      }
      return c;
    });
  }
  const lights = (m) => {
    const on = m.v < 12 ? 0 : m.speed > 0.35 ? 2 : 1;
    return remember(`lights${on}`, () => {
      const c = canvas(7, 16);
      const px = painter(c);
      px(INK, 0, 0, 7, 13);
      px('#3a3548', 1, 1, 5, 11);
      px(INK, 3, 13, 1, 3);
      [['#ff4a4a', '#5a2a30'], ['#ffd23f', '#5a4a20'], ['#5af07a', '#1f4a2c']].forEach(([lit, dark], i) => {
        px(i === on ? lit : dark, 2, 2 + i * 4, 3, 2);
        if (i === on) px('#ffffff', 2, 2 + i * 4);
      });
      return c;
    });
  };
  const hive = (m) => remember(`hive${flick(m.time, 8, 8)}`, () => {
    const c = canvas(23, 15);
    const g = c.getContext('2d');
    g.drawImage(rows('...kkkkk...', '..kyyyyyk..', '.kooooooyk.', '.kyyyyyyyk.', 'kooookkoook', 'kyyykkkkyyk', 'kooookkoook', '.kyyyyyyyk.', '.koooooook.', '..kkkkkkk..'), 6, 5);
    for (let i = 0; i < 3; i++) {
      const a = (flick(m.time, 8, 8) / 8) * Math.PI * 2 + i * 2.1;
      g.drawImage(bee, Math.round(10 + Math.cos(a) * 9), Math.round(5 + Math.sin(a * 2 + i) * 4));
    }
    return c;
  });
  const volcano = (m) => remember(`vol${flick(m.time, 6, 3)}`, () => {
    const c = canvas(17, 13);
    const px = painter(c);
    for (let y = 0; y < 10; y++) px('#6b4a52', 7 - Math.round(y * 0.7), 3 + y, 3 + Math.round(y * 1.4));
    outline(c);
    const f = flick(m.time, 6, 3);
    px('#ff8c2e', 6, 3, 5, 2);
    px('#ffd23f', 7, 2 + (f % 2), 3, 2);
    px('#ff5a2a', 6, 5, 1, 3 + f);
    px('#ff8c2e', 9, 5, 2, 5 - f);
    return c;
  });
  // The beam goes round: long one way, a flash toward you, long the other way.
  const lighthouse = (m) => remember(`lh${flick(m.time, 7, 12)}`, () => {
    const f = flick(m.time, 7, 12);
    const c = canvas(57, 17);
    const px = painter(c);
    const reach = [22, 18, 9, 0, -9, -18, -22, -18, -9, 0, 9, 18][f];
    for (let i = 1; i <= Math.abs(reach); i++) {
      const w = 1 + Math.floor(i / 5) * 2;
      px(`rgba(255, 236, 140, ${0.75 - i * 0.026})`, 28 + Math.sign(reach) * (3 + i), 4 - (w - 1) / 2, 1, w);
    }
    c.getContext('2d').drawImage(rows('....k....', '...krk...', '..krrrk..', '..kyyyk..', '..kyyyk..', '.kkkkkkk.', '..kwwwk..', '..krrrk..', '..krrrk..', '.kwwwwwk.', '.kwwwwwk.', '.krrrrrk.', '.krrrrrk.', 'kwwwwwwwk', 'kwwwkwwwk', 'kkkkkkkkk'), 24, 1);
    if (f === 3) px('#ffffff', 26, 3, 5, 3);
    return c;
  });
  const ferris = (m) => {
    const f = Math.floor(m.time * (3 + m.speed * 9)) % 8;
    return remember(`fer${f}`, () => {
      const c = canvas(23, 23);
      const px = painter(c);
      for (let i = 0; i <= 11; i++) {
        px(INK, 11 - Math.round(i * 0.6), 11 + i);
        px(INK, 11 + Math.round(i * 0.6), 11 + i);
      }
      for (let a = 0; a < 60; a++) px('#c3c9d8', Math.round(11 + Math.cos(a / 9.55) * 8.4), Math.round(10 + Math.sin(a / 9.55) * 8.4));
      for (let i = 0; i < 8; i++) {
        const a = ((i + f / 8) / 8) * Math.PI * 2;
        for (let q = 1; q < 8; q += 2) px('#8b91a6', Math.round(11 + Math.cos(a) * q), Math.round(10 + Math.sin(a) * q));
        const [x, y] = [Math.round(11 + Math.cos(a) * 8.4), Math.round(10 + Math.sin(a) * 8.4)];
        px(INK, x - 1, y, 3, 3);
        px(['#e8484f', '#ffd23f', '#3f7fd6', '#6cc24a'][i % 4], x - 1, y + 1, 3);
      }
      px('#ffd23f', 10, 9, 3, 3);
      return c;
    });
  };
  Object.assign(TOPPERS, {
    'topper.party': () => art.party, 'topper.tophat': () => art.tophat, 'topper.cactus': () => art.cactus, 'topper.mushroom': () => art.mushroom,
    'topper.pineapple': () => art.pineapple, 'topper.pizza': () => art.pizza, 'topper.bow': () => art.bow, 'topper.birdhouse': () => art.birdhouse,
    'topper.cowboy': () => art.cowboy, 'topper.balloon': (m) => balloon(m.time), 'topper.bulb': bulb, 'topper.umbrella': () => art.umbrella,
    'topper.snowman': () => art.snowman, 'topper.tv': tv, 'topper.windsock': windsock, 'topper.lights': lights, 'topper.hive': hive,
    'topper.volcano': volcano, 'topper.lighthouse': lighthouse, 'topper.ferris': ferris,
  });
  const topper = {
    'topper.balloon': { floaty: -260 },
    'topper.umbrella': { floaty: -190 },
    'topper.birdhouse': { tick: (car, dt, x, y) => chance(dt, 0.35) && car.world.emit({ x, y: y + 5 * car.world.S, vx: car.v * 0.7 + 70, vy: 80, life: 1.6, art: ART.bird, front: true }) },
    'topper.volcano': { tick(car, dt, x, y) {
      const { S } = car.world;
      if (chance(dt, 2 + car.speed * 16)) car.world.emit({ x: x + (Math.random() - 0.5) * 3 * S, y: y + 10 * S, vx: car.v * 0.6 + (Math.random() - 0.5) * 130, vy: 130 + Math.random() * 130, fall: 480, life: 1, size: 2, color: pick(['#ff8c2e', '#ffd23f', '#e8484f']), front: true });
    } },
  };

  // ==================== small art for smoke and trails ====================
  const ART = {
    heart: rows('.r.r.', 'rprrr', 'rrrrr', '.rrr.', '..r..'),
    flake: rows('.c.', 'cwc', '.c.'),
    bigflake: rows('c.c.c', '.cwc.', 'cwwwc', '.cwc.', 'c.c.c'),
    bolt: rows('kkk', 'ksk', 'kkk'),
    bird: rows('.kk...', 'kbbkk.', '.kbbwo', '..kkk.'),
    drop: rows('.c.', 'cCc', 'cbc'),
    spark: rows('.y.', 'ywy', '.y.'),
    ball: rows('.kk.', 'kSkk', 'kkkk', '.kk.'),
    ring: rows('.sss.', 's...s', 's...s', 's...s', '.sss.'),
    bigring: rows('..sss..', '.s...s.', 's.....s', 's.....s', 's.....s', '.s...s.', '..sss..'),
    daisy: rows('.w.w.', 'wwyww', '.wGw.', '..G..', '.gG..', '..G..'),
    tulip: rows('p.p.p', 'ppppp', '.ppp.', '..G..', '..Gg.', '..G..'),
    crumb: rows('tt', 'tT'),
    skid: rows('SSSS.', 'kkkkk'),
    notes: ['v', 'p', 'b'].map((c) => rows(...['.xxx', '.x.x', '.x.x', 'xxxx', 'xx.x'].map((l) => l.replaceAll('x', c)))),
    genie: rows('.vv.', 'vppv', 'vpvv', '.vv.'),
    butterfly: [rows('o..o', 'yoky', 'o..o'), rows('.oo.', '.ky.', '.oo.')],
    duckling: [rows('..yy.', '..yko', 'yyyy.', '.yyy.', '.o.o.'), rows('..yy.', '..yko', 'yyyy.', '.yyy.', '..o..')],
  };
  const smokeBit = (car, x, y, bit) => car.world.emit({ x, y, vx: car.v * 0.25 - 30, vy: 24, life: 1, ...bit });

  // ==================== exhausts ====================
  Object.assign(EXHAUSTS, {
    'exhaust.hearts': rows('.kkkkk.', 'kwwwwwk', 'kwrwrwk', 'kwrrrwk', 'kwwrwwk', '.kkkkk.'),
    'exhaust.snow': rows('kkkk....', 'kcckkkkk', 'k.cksssk', 'kcckssSk', 'k.ckSSSk', 'kcckkkkk', 'kkkk....'),
    'exhaust.radio': rows('.....k.', '....k..', 'kkkkkkk', 'krrrrrk', 'krkkryk', 'krkkrrk', 'krrrryk', 'kkkkkkk'),
    'exhaust.chimney': rows('kkkkkk', 'kSSSSk', 'kkkkkk', '.krdk.', '.kdrk.', '.krdkk', '.kdrdk', '.kkkkk'),
    'exhaust.can': rows('kk.......', 'kck..kkk.', '.kckkbbbk', '..kcbbbbk', '...kbbbBk', '....kbBBk', '....kkkkk'),
    'exhaust.sparkler': rows('yw......', 'wykSSSSS', 'yw......'),
    'exhaust.cannon': rows('kkk.......', 'kSkkkkkkk.', 'kkSSSSSSkk', 'kkSssssSSk', 'kkSSSSSSkk', 'kSkkkkkkk.', 'kkkknnk...', '...kkkk...'),
    'exhaust.birdcage': rows('...kk...', '..kyyk..', '.kykkyk.', 'kykbbkyk', 'kykbwkyk', 'kykbbkyk', 'kyyyyyyk', 'kkkkkkkk'),
    'exhaust.rings': rows('kkk......', 'kNk......', 'knkkkk...', 'knnnnnkkk', '.knnnnnnn', '..kkkkkkk'),
    'exhaust.fireworks': rows('kkk.....', 'krwkkk..', 'kwrwrwkk', 'krwrwrww', 'kwrwrwkk', 'krwkkk..', 'kkk.....'),
    'exhaust.lamp': rows('......k..', '.....kyk.', 'kk..kkkkk', 'kykkyyyyk', '.kyyyyyok', '..kkyyokk', '....kkk..', '...kyyyk.', '...kkkkk.'),
  });
  // rate: puffs a second standing still, and how many more at full speed.
  const exhaust = {
    'exhaust.hearts': { rate: [1, 7], emit: (car, x, y, S) => smokeBit(car, x - 8 * S, y, { vy: 40 + Math.random() * 20, life: 1.3, art: ART.heart }) },
    'exhaust.snow': { rate: [3, 15], emit: (car, x, y, S) => smokeBit(car, x - 8 * S, y + 2 * S, { vx: car.v * 0.2 - 70 - Math.random() * 70, vy: 40 + Math.random() * 70, fall: 130, life: 1.5, art: car.combos.has('winter') || Math.random() < 0.3 ? ART.bigflake : ART.flake }) },
    'exhaust.radio': { rate: [1.2, 6], emit: (car, x, y, S) => smokeBit(car, x - 8 * S, y + 3 * S, { vx: car.v * 0.3 - 26 + Math.random() * 20, vy: 45, life: 1.3, art: pick(ART.notes) }) },
    'exhaust.chimney': { rate: [2, 7], emit: (car, x, y, S) => smokeBit(car, x - 4 * S, y + 6 * S, { vy: 50, size: 2, grow: 3, life: 1.2, color: '#eeedf5', under: '#b9b6c8' }) },
    'exhaust.can': { rate: [4, 16], emit: (car, x, y, S) => smokeBit(car, x - 9 * S, y + 2 * S, { vx: car.v * 0.4 - 50 - Math.random() * 40, vy: 40, fall: 560, life: 0.8, color: pick(['#6fb8ea', '#a9ddf5', '#ffffff']) }) },
    'exhaust.sparkler': { rate: [12, 34], emit(car, x, y, S) {
      const a = Math.random() * 6.3;
      smokeBit(car, x - 7 * S, y, { vx: car.v * 0.5 + Math.cos(a) * 120, vy: Math.sin(a) * 120, fall: 160, life: 0.4, color: pick(['#ffd23f', '#ffffff', '#ffb347']), front: true });
    } },
    'exhaust.cannon': { rate: [0.3, 1.5], emit(car, x, y, S) {
      smokeBit(car, x - 8 * S, y, { vx: car.v * 0.2 - 190, vy: 130, fall: 620, life: 1.8, art: ART.ball, front: true });
      for (let i = 0; i < 4; i++) smokeBit(car, x - 7 * S, y, { vx: car.v * 0.2 - 40 - i * 16, vy: 10 + i * 9, size: 2, grow: 3, life: 0.6, color: '#d5d3e0', under: '#8b899c' });
      car.sagV += 8;
    } },
    'exhaust.birdcage': { rate: [0.5, 3], emit: (car, x, y, S) => smokeBit(car, x - 6 * S, y + 3 * S, { vx: car.v * 0.4 - 90 + Math.random() * 60, vy: 70 + Math.random() * 60, life: 1.8, art: ART.bird, front: true }) },
    'exhaust.rings': { rate: [0.9, 4], emit: (car, x, y, S) => smokeBit(car, x - 9 * S, y + 3 * S, { vx: car.v * 0.2 - 46, vy: 34, life: 1.6, alpha: 0.9, art: Math.random() < 0.5 ? ART.ring : ART.bigring }) },
    'exhaust.fireworks': { rate: [0.35, 1.7], emit(car, x, y) {
      const { world } = car;
      const [fx, fy] = [x - 40 - Math.random() * 130, y + 70 + Math.random() * 90];
      const color = pick(['#e8484f', '#ffd23f', '#59e3ff', '#f7a8ff', '#8df0a8']);
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        world.emit({ x: fx, y: fy, vx: Math.cos(a) * 95 + car.v * 0.2, vy: Math.sin(a) * 95, fall: 90, life: 0.75, color: i % 3 ? color : '#ffffff' });
      }
    } },
    'exhaust.lamp': { rate: [3, 11], emit(car, x, y, S) {
      const { time } = car.world;
      smokeBit(car, x - 9 * S, y + 2 * S + Math.sin(time * 6) * 5 * S, { vy: 26 + Math.cos(time * 6) * 34, life: 1.4, art: Math.random() < 0.25 ? Sprites.star : ART.genie });
    } },
  };

  // ==================== trails ====================
  // gap: art pixels between pieces. road: only while the wheels touch it. icon: pictures for the garage.
  const trail = {
    'trail.hearts': { gap: 13, icon: [ART.heart], emit: (car, x) => ({ x, y: car.y + (4 + Math.random() * 11) * car.world.S, vy: 14, life: 1.1, art: ART.heart }) },
    'trail.snow': { gap: 6, icon: [ART.bigflake, ART.flake], emit: (car, x) => ({ x, y: car.y + (6 + Math.random() * 16) * car.world.S, vx: -8, vy: -26, life: 1.6, art: Math.random() < 0.35 ? ART.bigflake : ART.flake }) },
    'trail.skid': { gap: 5, road: true, icon: [ART.skid], emit: (car, x) => ({ x, y: 0, life: 2.2, alpha: 0.75, art: ART.skid }) },
    'trail.confetti': { gap: 5, icon: [rows('r..b.', '..y..', '.g..p'), rows('.y..r', 'b..g.', '..p..')], emit: (car, x) => ({ x, y: car.y + (6 + Math.random() * 12) * car.world.S, vx: -20 + Math.random() * 40, vy: 30 + Math.random() * 50, fall: 210, life: 1.4, size: 1 + Math.round(Math.random()), color: any(CONFETTI) }) },
    'trail.crumbs': { gap: 9, road: true, icon: [ART.crumb], emit: (car, x) => ({ x, y: 0, life: 2.6, art: ART.crumb }) },
    'trail.coins': { gap: 24, icon: [Sprites.coin], emit: (car, x) => ({ x, y: car.y + 6 * car.world.S, vx: -30 + Math.random() * 40, vy: 120, fall: 560, life: 1.6, art: Sprites.coin, front: true }) },
    'trail.music': { gap: 17, icon: ART.notes, emit: (car, x) => ({ x, y: car.y + (6 + 5 * Math.sin(car.world.time * 5)) * car.world.S, vy: 20, life: 1.4, art: pick(ART.notes) }) },
    'trail.butterflies': { gap: 21, icon: ART.butterfly, emit: (car, x) => ({ x, y: car.y + (6 + Math.random() * 14) * car.world.S, vx: 26, vy: (Math.random() - 0.3) * 34, life: 1.9, flip: ART.butterfly }) },
    'trail.flowers': { gap: 12, road: true, icon: [ART.daisy, ART.tulip], emit: (car, x) => ({ x, y: 0, life: 2.4, art: Math.random() < 0.6 ? ART.daisy : ART.tulip }) },
    // Not left behind at all. They keep up, mostly.
    'trail.ducklings': { gap: 1e9, icon: ART.duckling, draw(car) {
      const { world } = car;
      const { S, unit, time } = world;
      const way = car.v < 0 ? -1 : 1;
      const v = Math.abs(car.v);
      for (let i = 0; i < 4; i++) {
        const lag = 9 + i * 8.6 + Math.min(16, v * 0.035) * (i + 1) * 0.5;
        const x = way > 0 ? car.x - lag * S : car.x + car.w + (lag - 5) * S;
        const hop = v > 8 ? Math.max(0, Math.sin(time * (7 + v * 0.02) - i * 1.1)) * (1.5 + car.speed * 6) : 0;
        const frame = Sprites.tools.edged(ART.duckling[v > 8 ? Math.floor(time * 8 + i) % 2 : 0]);
        world.stamp(frame, world.snap(x), world.cv.height - (frame.height + Math.round(hop)) * unit);
      }
    } },
    'trail.comet': { gap: 2, icon: [Sprites.star, ART.spark], emit(car, x) {
      if (Math.abs(car.v) < 70) return null;
      const h = Math.random();
      return Math.random() < 0.12
        ? { x, y: car.y + h * 16 * car.world.S, vx: -40, life: 0.9, art: Sprites.star }
        : { x, y: car.y + (3 + h * 12) * car.world.S, vx: -20, size: 3, grow: -2, life: 0.35 + (1 - Math.abs(h - 0.5) * 2) * 0.55, color: h < 0.25 || h > 0.75 ? '#59a8ff' : h < 0.4 || h > 0.6 ? '#a8e8ff' : '#ffffff' };
    } },
  };

  // ==================== horns ====================
  // Pictures only; the sounds are in sound.js.
  Object.assign(HORNS, {
    cat: rows('k......k..', 'kk....kk..', 'kokkkkok..', 'kooooook..', 'kokookok..', 'kooppook..', '.kookook.k', '..koooookk', '..koooook.', '..kkkkkk..'),
    dog: rows('..kkkkk...', '.knttttk..', 'knntkttk..', 'knnttttkkk', 'knntttwwkk', '.kkttwwwk.', '..ktttrk..', '..kkkkrk..', '......k...'),
    sheep: rows('..kkkkkk....', '.kwwwwwwkkk.', 'kwwwwwwwkkkk', 'kwwwwwwwkwkk', 'kwwwwwwwkkkk', '.kwwwwwwkkk.', '..kkkkkk....', '..k.k.k.....'),
    doorbell: rows('kkkkkkkk', 'kyyyyyyk', 'kyykkyyk', 'kykwrkyk', 'kykrrkyk', 'kyykkyyk', 'kyyyyyyk', 'kyyyyyyk', 'kkkkkkkk'),
    phone: rows('.kkkkkkkkk.', 'krrrrrrrrrk', 'krrkkkkkrrk', 'kkkkrrrkkkk', '...krwrk...', '..krwkwrk..', '..krwwwrk..', '.krrrrrrrk.', '.kkkkkkkkk.'),
    whistle: rows('....kkkkkkk', '..kkssssssk', '.kssskkkkkk', 'ksskkssk...', 'ksskkssk...', 'kssssssk...', '.kSSSSk....', '..kkkk.....'),
    spring: rows('..kkkkkk..', '.kSSSSSSk.', '..kkkkkk..', '.kk....kk.', '..kkkkkk..', '.kk....kk.', '..kkkkkk..', '.kk....kk.', '.krrrrrrk.', '.kkkkkkkk.'),
    ribbit: rows('.kk....kk.', 'kwwk..kwwk', 'kwkkkkkwkk', 'kggggggggk', 'kggggggggk', 'kGGGGGGGGk', 'kgpppppggk', '.kkkkkkkk.'),
    cuckoo: rows('....kk....', '..kkrrkk..', '.krrrrrrk.', 'kkkkkkkkkk', '.knkkkknk.', '.knkbbyyk.', '.knkkkknk.', '.knwwwwnk.', '.knwkwwnk.', '.kkkkkkkk.', '..y....y..'),
    rooster: rows('....rr.....', '...rrrk....', '...kwwk..k.', '.yykwkk.krk', '...rwwkkkGk', '...kwwwwGGk', '...kwwwwwk.', '....kwwwk..', '.....kkk...', '.....y.y...'),
    arcade: rows('....kk.....', '...krrk....', '....kk.....', '....kk.....', '....kk.....', '.kkkkkkkkk.', 'kvvvvvvvvvk', 'kvvvvvyvrvk', 'kkkkkkkkkkk'),
    opera: rows('..kk..kk...', '.kwkggkwk..', '.kggggggk..', 'kggkkkkggk.', 'kgkrrrrkgk.', 'kggkkkkggk.', '.kwwwwwwk..', '.kwykkywk..', '..kkkkkk...'),
  });

  return { body, wheels, topper, exhaust, trail, ART, tools: { make, windowed, arches, beacons, shed, smokeBit, pick, chance, flick } };
})();
