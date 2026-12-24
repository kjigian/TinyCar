// All the pixel art, drawn once into small canvases and then stamped each frame.
// The car is separate layers (body, driver, wheels, topper, exhaust) so any part can be swapped.
const Sprites = (() => {
  const INK = '#1e1a2b';

  function canvas(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, w);
    c.height = Math.max(1, h);
    return c;
  }

  function painter(c) {
    const g = c.getContext('2d');
    return (color, x, y, w = 1, h = 1) => {
      g.fillStyle = color;
      g.fillRect(x, y, w, h);
    };
  }

  const PAL = {
    k: INK, w: '#ffffff', y: '#ffd23f', o: '#ff8c2e', r: '#e8484f', d: '#b32c42', b: '#3f7fd6',
    B: '#2b5aa3', g: '#6cc24a', G: '#3f7d2c', s: '#c3c9d8', S: '#8b91a6', n: '#9a6238',
    N: '#744526', p: '#f48fb8', c: '#8fd0ec', C: '#dcf4fc', v: '#8a63d2', t: '#d9a566', T: '#b9803f',
    K: '#3a3548', e: '#fff6e6', L: '#a6e07a', m: '#4fc9a4', M: '#2f967b', O: '#c95f12', P: '#c9588f', V: '#5a3fa8',
    Y: '#d1921a', R: '#ff9a8f', i: '#59e3ff', l: '#f0c98d', h: '#fff3b8', D: '#54331d', u: '#ffc27a',
  };

  // '.' is see-through; every other letter is a colour from PAL.
  function rows(...lines) {
    const c = canvas(Math.max(...lines.map((l) => l.length)), lines.length);
    const px = painter(c);
    lines.forEach((l, y) => [...l].forEach((ch, x) => PAL[ch] && px(PAL[ch], x, y)));
    return c;
  }

  // Turns the outermost pixel of a shape into a dark outline.
  // A dark edge outside the picture, where it touches nothing.
  function outlineAround(c) {
    const g = c.getContext('2d');
    const { width: w, height: h } = c;
    const a = g.getImageData(0, 0, w, h).data;
    const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > 0;
    g.fillStyle = INK;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) g.fillRect(x, y, 1, 1);
  }

  // A copy with a dark edge around it. Kept, since the same few pictures are asked for every frame.
  const edgedOnes = new WeakMap();
  function edged(img) {
    if (!edgedOnes.has(img)) {
      const c = canvas(img.width + 2, img.height + 2);
      c.getContext('2d').drawImage(img, 1, 1);
      outlineAround(c);
      edgedOnes.set(img, c);
    }
    return edgedOnes.get(img);
  }

  function outline(c) {
    const g = c.getContext('2d');
    const { width: w, height: h } = c;
    const a = g.getImageData(0, 0, w, h).data;
    const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > 0;
    g.fillStyle = INK;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (solid(x, y) && !(solid(x - 1, y) && solid(x + 1, y) && solid(x, y - 1) && solid(x, y + 1))) {
          g.fillRect(x, y, 1, 1);
        }
      }
    }
    return c;
  }

  // ---------- bodies ----------
  // axles: wheel columns. Wheel centres sit on the body's last row.
  // frog, top (topper), nose (googly eyes) and pipe (exhaust) are where those parts attach.
  function hatch(base, shade, light, lamp = '#ffe680') {
    const SHELL = [
      [12, 22], [10, 24], [9, 25], [8, 26], [8, 27], [7, 28], [4, 32],
      [2, 35], [1, 36], [1, 37], [1, 37], [1, 37], [1, 37], [2, 36], [3, 35],
    ];
    const front = canvas(39, 15);
    const back = canvas(39, 15);
    const px = painter(front);
    const bx = painter(back);
    SHELL.forEach(([l, r], y) => px(y >= 11 ? shade : base, l, y, r - l + 1));
    px(light, 12, 1, 9);
    px(light, 4, 7, 4);
    px(light, 27, 7, 7);
    px(shade, 17, 8, 1, 4);
    px(INK, 13, 9, 3, 1);
    px(lamp, 34, 8, 2, 2);
    px('#fffbe0', 35, 8);
    px('#ff9a3c', 2, 8, 2, 2);
    px('#cfd3df', 34, 12, 3);
    px('#cfd3df', 2, 12, 2);
    outline(front);
    for (const ax of [9, 29]) {
      px(INK, ax - 4, 11, 9, 4);
      px(INK, ax - 3, 10, 7);
    }
    const g = front.getContext('2d');
    for (let y = 2; y <= 6; y++) {
      const [l, r] = SHELL[Math.min(y, 5)];
      const from = Math.max(l + 2, 9);
      px('#8fd0ec', from, y, 16 - from);
      g.clearRect(18, y, r - 2 - 18 + 1, 1);
      bx('#8fd0ec', 18, y, r - 2 - 18 + 1);
    }
    px('#dcf4fc', 11, 2, 2, 2);
    px('#dcf4fc', 10, 4);
    return {
      front, back, axles: [9, 29], frog: [18, 2], top: [16, 1], nose: [31, 8], pipe: [1, 12], base,
    };
  }

  function bathtub() {
    const front = canvas(38, 15);
    const px = painter(front);
    const shell = [
      [0, 37], [0, 37], [1, 36], [2, 35], [2, 35], [2, 35], [3, 34], [3, 34], [4, 33], [6, 31], [8, 29],
    ];
    shell.forEach(([l, r], i) => px(i > 7 ? '#c9d3e6' : '#f7f9ff', l, i + 3, r - l + 1));
    px('#e3e9f5', 3, 8, 32, 2);
    outline(front);
    px('#f2c14e', 4, 7, 30);
    // Foam over the rim, then the tap.
    for (const [x, w, h] of [[2, 5, 2], [6, 6, 3], [11, 5, 2], [15, 4, 1], [27, 4, 1]]) {
      px('#ffffff', x, 3 - h, w, h);
      px('#bfe6f7', x + 1, 3, w - 2);
    }
    px('#8b91a6', 33, 0, 2, 3);
    px('#c3c9d8', 31, 0, 3);
    return {
      front, back: null, axles: [10, 28], frog: [19, -2], top: [8, 2], nose: [31, 9], pipe: [2, 10], base: '#f7f9ff',
    };
  }

  function cart() {
    const front = canvas(37, 15);
    const px = painter(front);
    const line = (color, y, l, r) => px(color, l, y, r - l + 1);
    // Basket: dark edge with steel wires, see-through between them.
    for (let y = 2; y <= 10; y++) {
      const l = 5 + Math.floor((y - 2) / 3);
      const r = 35 - Math.floor((y - 2) / 2);
      px(INK, l - 1, y, 2);
      px(INK, r, y, 2);
      for (let x = l + 4; x < r - 1; x += 4) px('#a3a9bc', x, y);
    }
    line(INK, 1, 4, 36);
    line('#dfe3ee', 2, 5, 35);
    line(INK, 3, 5, 35);
    line('#a3a9bc', 6, 7, 33);
    line(INK, 10, 7, 32);
    line('#c3c9d8', 11, 6, 32);
    line(INK, 12, 6, 32);
    // Handle.
    px(INK, 0, 0, 5, 3);
    px('#e8484f', 1, 1, 3);
    // Legs down to the wheels.
    px(INK, 9, 12, 2, 3);
    px(INK, 28, 12, 2, 3);
    return {
      front, back: null, axles: [10, 28], frog: [18, 4], top: [11, 2], nose: [30, 7], pipe: [5, 11], base: '#c3c9d8',
    };
  }

  function box() {
    const front = canvas(36, 16);
    const px = painter(front);
    px('#d9a566', 2, 4, 32, 12);
    px('#b9803f', 2, 13, 32, 3);
    px('#e8bb80', 0, 2, 9, 2);
    px('#e8bb80', 1, 3, 5, 2);
    px('#e8bb80', 27, 2, 9, 2);
    px('#e8bb80', 30, 3, 5, 2);
    outline(front);
    px('#efd9ae', 3, 8, 30, 2);
    const g = front.getContext('2d');
    g.drawImage(text('CAR', '#7b4a21'), 5, 7);
    px('#ffe680', 31, 7, 2, 3); // a headlight, drawn on in crayon
    return {
      front, back: null, axles: [9, 27], frog: [17, 0], top: [9, 3], nose: [28, 8], pipe: [2, 12], base: '#d9a566',
    };
  }

  function banana() {
    const front = canvas(41, 16);
    const px = painter(front);
    for (let x = 0; x <= 40; x++) {
      const k = ((x - 20) / 20) ** 2;
      const top = Math.round(8 - 7 * k);
      const thick = Math.round(8 - 5 * k * k);
      px('#ffd93d', x, top, 1, thick);
      px('#e0a91b', x, top + thick - 2, 1, 2);
      if (thick > 6) px('#fff0a0', x, top + 2);
    }
    outline(front);
    px('#6b4a2b', 0, 1, 2, 3);
    px('#6b4a2b', 38, 0, 3, 3);
    px('#6b4a2b', 12, 11, 2);
    px('#6b4a2b', 25, 12);
    return {
      front, back: null, axles: [11, 30], frog: [17, 4], top: [8, 6], nose: [33, 7], pipe: [3, 5], base: '#ffd93d',
    };
  }

  // Fills a silhouette given as [left, right] per row.
  const fill = (px, shell, color, y0 = 0) =>
    shell.forEach(([l, r], i) => px(typeof color === 'function' ? color(i) : color, l, y0 + i, r - l + 1));

  function taxi() {
    const b = hatch('#ffc928', '#d1921a', '#ffe88a');
    const px = painter(b.front);
    for (let x = 5; x < 33; x++) for (const y of [8, 9]) px((x + y) % 2 ? INK : '#ffffff', x, y);
    return b;
  }

  function van() {
    const front = canvas(37, 20);
    const px = painter(front);
    const shell = [
      [2, 25], [1, 26], [1, 27], [1, 28], [1, 29], [1, 30], [1, 31], [1, 32], [1, 34], [1, 35],
      [1, 36], [1, 36], [1, 36], [1, 36], [1, 36], [1, 36], [1, 36], [1, 36], [2, 35], [3, 34],
    ];
    fill(px, shell, (y) => (y < 11 ? '#fff6e6' : y < 16 ? '#f7a1c4' : '#d8759f'));
    outline(front);
    // Serving hatch with a striped awning.
    px('#4a3a55', 5, 5, 12, 5);
    for (let x = 0; x < 14; x++) px(x % 4 < 2 ? '#e8484f' : '#ffffff', 4 + x, 3, 1, 2);
    px('#f2c98a', 9, 7, 2, 3);
    px('#f48fb8', 8, 6, 4, 2);
    px('#ffe680', 34, 12, 2, 2);
    px('#ff9a3c', 1, 12, 2, 2);
    for (const ax of [8, 28]) px(INK, ax - 4, 16, 9, 4);
    const back = canvas(37, 20);
    painter(back)('#8fd0ec', 20, 3, 11, 7);
    const g = front.getContext('2d');
    for (let y = 4; y < 10; y++) g.clearRect(21, y, shell[y][1] - 22, 1);
    g.clearRect(0, 0, 1, 1);
    const bg = back.getContext('2d');
    bg.globalCompositeOperation = 'destination-in';
    const mask = canvas(37, 20);
    fill(painter(mask), shell, '#000');
    bg.drawImage(mask, 0, 0);
    return { front, back, axles: [8, 28], frog: [21, 4], top: [13, 1], nose: [33, 11], pipe: [1, 17], base: '#fff6e6' };
  }

  function sneaker() {
    const front = canvas(39, 18);
    const px = painter(front);
    const shell = [
      [3, 13], [2, 14], [2, 14], [2, 15], [2, 17], [2, 20], [2, 23], [2, 26], [2, 29], [2, 32],
      [2, 35], [1, 36], [1, 37], [1, 37], [1, 37], [1, 37], [2, 36],
    ];
    fill(px, shell, (y) => (y > 12 ? '#ffffff' : y > 10 ? '#2b5aa3' : '#3f7fd6'));
    px('#ffffff', 30, 10, 6, 3);
    outline(front);
    px('#dfe5f3', 2, 15, 35, 1);
    for (let i = 0; i < 4; i++) px('#ffd23f', 7 + i * 4, 8 + (i > 1 ? 1 : 0), 2, 4 - (i > 1 ? 1 : 0));
    for (let i = 0; i < 4; i++) px('#ffffff', 15 + i * 4, 4 + i * 2, 3, 1);
    px('#e8484f', 3, 6, 2, 4);
    return { front, back: null, axles: [9, 29], frog: [4, -4], top: [30, 9], nose: [33, 12], pipe: [2, 11], base: '#3f7fd6' };
  }

  function couch() {
    const back = canvas(41, 17);
    const bx = painter(back);
    fill(bx, [[7, 33], [6, 34], [6, 34], [6, 34], [6, 34], [6, 34], [6, 34], [6, 34], [6, 34], [6, 34], [6, 34]], '#2f8f86');
    outline(back);
    bx('#58b8ae', 8, 1, 25);
    bx('#1f6b65', 20, 2, 1, 8);
    const front = canvas(41, 17);
    const px = painter(front);
    px('#3da79d', 7, 9, 27, 4);
    px('#2f8f86', 7, 13, 27, 3);
    for (const x of [0, 33]) {
      px('#3da79d', x + 1, 5, 6, 1);
      px('#3da79d', x, 6, 8, 10);
    }
    outline(front);
    px('#6fd0c5', 9, 10, 9);
    px('#6fd0c5', 22, 10, 9);
    px(INK, 20, 10, 1, 3);
    px('#6fd0c5', 2, 6, 4);
    px('#6fd0c5', 35, 6, 4);
    px('#ffd23f', 25, 5, 6, 5);
    px('#ff8c2e', 26, 6, 4, 3);
    return { front, back, axles: [9, 31], frog: [15, 4], top: [11, 1], nose: [37, 11], pipe: [1, 12], base: '#2f8f86' };
  }

  function ufo() {
    const back = canvas(43, 14);
    const dome = [[17, 25], [15, 27], [14, 28], [13, 29], [13, 29], [13, 29], [13, 29]];
    fill(painter(back), dome, 'rgba(143, 232, 255, 0.75)');
    const front = canvas(43, 14);
    const px = painter(front);
    const g = front.getContext('2d');
    fill(px, dome, '#8fe8ff');
    outline(front);
    dome.slice(1).forEach(([l, r], i) => g.clearRect(l + 1, i + 1, r - l - 1, 1));
    px('#ffffff', 16, 2, 2, 2);
    const disc = canvas(43, 14);
    fill(painter(disc), [[8, 34], [3, 39], [0, 42], [0, 42], [3, 39], [9, 33], [15, 27]], (y) => ['#e6e9f5', '#d3d8ea', '#b9c0d9', '#8d95b8', '#747ca3', '#5e668c', '#5e668c'][y], 6);
    outline(disc);
    g.drawImage(disc, 0, 0);
    px('#ffffff', 9, 7, 12);
    const over = (time) => {
      const c = canvas(43, 14);
      const lamp = painter(c);
      for (let i = 0; i < 7; i++) {
        lamp((Math.floor(time * 5) + i) % 3 ? '#4a5078' : ['#ffd23f', '#8df0a8', '#f7a8ff'][i % 3], 4 + i * 6, 9, 2, 2);
      }
      return [{ img: c, x: 0, y: 0 }];
    };
    return { front, back, over, float: 3, axles: [12, 30], frog: [17, 1], top: [21, 0], nose: [36, 9], pipe: [2, 8], base: '#d3d8ea' };
  }

  function dragon() {
    const front = canvas(50, 22);
    const px = painter(front);
    const skin = '#7a3fc4';
    const blob = (cx, cy, rx, ry, color, y0 = 0, y1 = 99) => {
      for (let y = 0; y < 22; y++) {
        for (let x = 0; x < 50; x++) {
          if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && y >= y0 && y <= y1) px(color, x, y);
        }
      }
    };
    // Tail, body, neck, head.
    for (let i = 0; i <= 12; i++) px(skin, 1 + i, Math.round(7 + i * 0.55), 2, 2 + Math.round(i * 0.45));
    px(skin, 0, 5, 3, 3);
    blob(21, 14, 14, 6.4, skin);
    for (let i = 0; i <= 8; i++) px(skin, 29 + i, 14 - i, 5, 6);
    px(skin, 35, 3, 9, 8);
    px(skin, 43, 6, 6, 5);
    outline(front);
    blob(21, 17, 11, 3, '#ffd23f', 16, 19);
    for (let x = 12; x < 31; x += 3) px('#e0a91b', x, 17, 1, 2);
    px('#9d68e0', 14, 9, 10);
    // Face.
    px('#ffffff', 40, 5, 2, 2);
    px(INK, 41, 5, 1, 2);
    px(INK, 47, 7);
    px('#ffffff', 45, 10, 1, 1);
    px('#ffffff', 47, 10, 1, 1);
    px('#ffe9b0', 36, 0, 2, 4);
    px('#ffe9b0', 40, 1, 2, 3);
    px(INK, 35, 0, 1, 4);
    px(INK, 42, 1, 1, 2);
    for (const [x, y] of [[5, 7], [9, 9], [31, 10], [34, 7]]) px('#ff8c2e', x, y, 2, 2);
    const wing = (up) => {
      const c = canvas(18, 14);
      const w = painter(c);
      for (let x = 0; x < 16; x++) {
        const reach = Math.round((up ? 12 : 7) * (1 - x / 17));
        for (let y = 0; y <= reach; y++) w(y % 4 === 3 ? '#e0701c' : '#ff8c2e', 16 - x, up ? 13 - y : y);
      }
      return outline(c);
    };
    const wings = [wing(true), wing(false)];
    const over = (time, fast) => {
      const down = Math.floor(time * (fast ? 9 : 4)) % 2;
      return [{ img: wings[down], x: 6, y: down ? 10 : -3 }];
    };
    return { front, back: null, over, axles: [14, 29], frog: [23, 4], top: [38, 3], nose: [43, 7], pipe: [2, 10], mouth: [48, 9], base: skin };
  }

  // ---------- driver ----------
  // look: -1, 0 or 1. mood: 'ok', 'blink' or 'scared'.
  function frog(look, mood) {
    const c = canvas(8, 6);
    const px = painter(c);
    const skin = '#6cc24a';
    px(skin, 1, 1, 6, 5);
    px(skin, 0, 3, 8, 3);
    for (const ex of [1, 5]) {
      px(skin, ex - 1, 0, 3, 3);
      if (mood === 'blink') {
        px('#3f7d2c', ex - 1, 1, 3);
      } else {
        px('#ffffff', ex - 1, 0, 3, 2);
        px(INK, ex + look, mood === 'scared' ? 0 : 1);
      }
    }
    if (mood === 'scared') px('#3f7d2c', 3, 4, 2, 2);
    else px('#3f7d2c', 2, 4, 4);
    return c;
  }

  // ---------- wheels ----------
  // r: rows from the wheel's centre down to the road. lift(angle): extra ride height as it turns.
  const FRAMES = 6;
  function round(size, colorAt, r = (size - 1) / 2) {
    const mid = (size - 1) / 2;
    const frames = [];
    for (let f = 0; f < FRAMES; f++) {
      const c = canvas(size, size);
      const px = painter(c);
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const dx = x - mid;
          const dy = y - mid;
          const d = Math.hypot(dx, dy);
          if (d > mid + 0.5) continue;
          const color = colorAt(d, Math.atan2(dy, dx) - (f / FRAMES) * Math.PI, x, y);
          if (color) px(color, x, y);
        }
      }
      frames.push(c);
    }
    return { frames, size, r, lift: () => 0 };
  }

  const turn = (a) => ((a % Math.PI) + Math.PI) % Math.PI;
  const spoke = (a, width) => Math.min(turn(a), Math.PI - turn(a)) < width;

  // A wheel drawn from coordinates that turn with it (u, v) and ones that don't (x, y).
  // whole: the picture only repeats after a full turn, not a half one.
  function disc(size, colorAt, { r = (size - 1) / 2, whole = false } = {}) {
    const mid = (size - 1) / 2;
    const frames = Array.from({ length: FRAMES }, (_, f) => {
      const c = canvas(size, size);
      const px = painter(c);
      const by = (f / FRAMES) * Math.PI * (whole ? 2 : 1);
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const d = Math.hypot(x - mid, y - mid);
          if (d > mid + 0.5) continue;
          const a = Math.atan2(y - mid, x - mid) - by;
          const color = colorAt(Math.cos(a) * d, Math.sin(a) * d, d, a, x, y);
          if (color) px(color, x, y);
        }
      }
      return c;
    });
    return { frames, size, r, whole, lift: () => 0 };
  }

  const WHEELS = {
    'wheels.stock': () =>
      round(9, (d, a) => (d > 3.7 ? INK : d > 2.4 ? '#3a3548' : d < 0.5 ? INK : spoke(a, 0.4) ? '#8b8fa3' : '#d8dbe6')),
    'wheels.donut': () => {
      const sprinkles = ['#ffffff', '#ffd23f', '#6fd3f2'];
      return round(9, (d, a) => {
        if (d > 3.9) return '#a5672f';
        if (d < 1.1) return INK;
        const k = Math.floor((((a + Math.PI * 4) % (Math.PI * 2)) / (Math.PI * 2)) * 9);
        return d > 2.2 && d < 3.3 && k % 2 === 0 ? sprinkles[(k / 2) % 3] : '#f48fb8';
      });
    },
    'wheels.ball': () =>
      round(9, (d, a) => {
        if (d > 3.9) return INK;
        if (d < 1) return '#ffffff';
        const k = Math.floor((turn(a) / Math.PI) * 3);
        return ['#e8484f', '#ffffff', '#3f7fd6'][k];
      }),
    'wheels.monster': () =>
      round(13, (d, a) => {
        if (d > 5) return spoke(a * 3, 0.55) || d < 5.6 ? INK : '#3a3548';
        if (d > 3) return '#3a3548';
        return d < 0.6 ? INK : spoke(a, 0.45) || spoke(a + Math.PI / 2, 0.45) ? '#c99a1c' : '#ffd23f';
      }),
    'wheels.square': () => {
      const half = 3.3;
      const mid = 5;
      const frames = [];
      for (let f = 0; f < FRAMES; f++) {
        const c = canvas(11, 11);
        const px = painter(c);
        const a = (f / FRAMES) * Math.PI;
        for (let y = 0; y < 11; y++) {
          for (let x = 0; x < 11; x++) {
            const u = (x - mid) * Math.cos(a) + (y - mid) * Math.sin(a);
            const v = -(x - mid) * Math.sin(a) + (y - mid) * Math.cos(a);
            const m = Math.max(Math.abs(u), Math.abs(v));
            if (m <= half + 0.5) px(m > half - 0.6 ? INK : m > 1.6 ? '#3a3548' : '#d8dbe6', x, y);
          }
        }
        frames.push(c);
      }
      const lift = (a) => 3.8 * (Math.abs(Math.cos(a)) + Math.abs(Math.sin(a))) - 3.8;
      return { frames, size: 11, r: 3, lift };
    },
    'wheels.cookie': () => {
      const chips = [[2.4, 0.3], [2.6, 1.7], [2.1, 2.9], [2.7, 4.1], [2.3, 5.3], [0.4, 0]];
      return round(9, (d, a) => {
        if (d > 3.9) return '#8a5526';
        const x = d * Math.cos(a);
        const y = d * Math.sin(a);
        return chips.some(([r, t]) => Math.hypot(x - r * Math.cos(t), y - r * Math.sin(t)) < 0.75) ? '#4a2c17' : '#d9a05b';
      });
    },
    'wheels.vinyl': () =>
      round(11, (d, a) => {
        if (d < 0.7) return '#ffffff';
        if (d < 2.4) return turn(a) < 1.2 ? '#ffd23f' : '#e8484f';
        return d > 4.6 ? INK : spoke(a, 0.22) ? '#8b91a6' : Math.round(d) % 2 ? '#2a2638' : '#3d384e';
      }),
    'wheels.saw': () =>
      round(11, (d, a) => {
        const tooth = (((a * 8) / (Math.PI * 2)) % 1 + 1) % 1;
        if (d > 5.4 - tooth * 1.8) return null;
        return d < 1 ? INK : d < 2.2 ? '#e8484f' : d > 4.2 - tooth ? '#8b91a6' : '#dfe3ee';
      }, 4),
    'wheels.gear': () =>
      round(11, (d, a) => {
        const tooth = Math.cos(a * 8) > 0;
        if (d > (tooth ? 5.4 : 4)) return null;
        return d < 1.2 ? INK : d < 2 ? '#8a5a12' : d > (tooth ? 4.6 : 3.4) ? '#8a5a12' : '#e8b23a';
      }),
    'wheels.legs': () => {
      const path = [[4, 6], [2, 6], [-1, 6], [-4, 5], [-2, 3], [2, 4]];
      const frames = path.map((_, f) => {
        const c = canvas(13, 7);
        const px = painter(c);
        for (const [phase, color, foot] of [[3, '#3f7d2c', '#2f5f21'], [0, '#6cc24a', '#3f7d2c']]) {
          const [fx, fy] = path[(f + phase) % 6];
          for (let k = 0; k <= 5; k++) px(color, Math.round(6 + (fx * k) / 5) - 1, Math.round((fy * k) / 5) - 1, 2, 2);
          px(foot, 6 + fx - 1, fy, 4, 1);
        }
        return c;
      });
      return { frames, size: 13, r: 5, flat: true, spun: true, lift: () => 0 };
    },
    'wheels.phoenix': () =>
      round(13, (d, a) => {
        const tongue = 4.5 + 1.9 * Math.abs(Math.sin(a * 3.5 + 0.6));
        if (d > tongue) return null;
        if (d > 4.4) return d > tongue - 0.8 ? '#e8484f' : '#ff8c2e';
        if (d > 3.5) return INK;
        if (d < 1) return '#ffffff';
        return spoke(a, 0.5) ? '#e8484f' : d > 2.4 ? '#ff8c2e' : '#ffd23f';
      }, 4),
    'wheels.planets': () => {
      const w = round(13, (d, a, x, y) => {
        const ring = Math.hypot((x - 6) / 6.2, (y - 6 + (x - 6) * 0.25) / 1.7);
        const front = y - 6 + (x - 6) * 0.25 > 0;
        if (ring > 0.8 && ring < 1.12 && (front || d > 4.2)) return '#ffe9b0';
        if (d > 4.4) return null;
        if (d > 3.7) return INK;
        return Math.sin(a) * d > 0.8 ? '#e0701c' : Math.cos(a * 2) > 0.5 ? '#ffb347' : '#ff8c2e';
      }, 4);
      return w;
    },
    'wheels.hover': () => {
      const frames = [];
      for (let f = 0; f < FRAMES; f++) {
        const c = canvas(11, 7);
        const px = painter(c);
        px(INK, 1, 0, 9, 3);
        px('#8b91a6', 2, 1, 7);
        px('#59e3ff', 2, 3, 7);
        const w = [5, 7, 5, 3, 5, 7][f];
        px('rgba(89, 227, 255, 0.55)', 5 - (w - 1) / 2, 4, w);
        px('rgba(89, 227, 255, 0.3)', 4, 5, 3);
        frames.push(c);
      }
      return { frames, size: 11, r: 5, flat: true, lift: () => 0 };
    },
  };

  // ---------- toppers ----------
  // Each returns a canvas for the moment; its bottom centre sits on the roof.
  const duckArt = rows(
    '....kkk..', '...kyyyk.', '...kykyoo', 'k..kyyyk.', 'kkkyyyyk.', 'kyyyyyyk.', 'kyooyyyk.', '.kkkkkk..'
  );
  const coneArt = rows('...k...', '..kok..', '..kwk..', '..kok..', '.koook.', '.kwwwk.', 'koooook', 'kkkkkkk');
  const dunceArt = rows(
    '.....k.....', '....kwk....', '....kwk....', '...kwwwk...', '...kwwwk...', '..kwrrwwk..',
    '..kwrwrwk..', '.kwwrwrwwk.', '.kwwrrwwwk.', 'kwwwwwwwwwk', 'kkkkkkkkkkk'
  );
  const capArt = rows('....k....', '....k....', '..kkkkk..', '.kryybbk.', 'krryybbbk', 'kkkkkkkkk');
  const blades = ['#e8484f', '#3f7fd6'];
  const suitcases = ['#9a6238', '#3f7fd6', '#6cc24a'].map((color) => {
    const c = canvas(12, 5);
    const px = painter(c);
    px(INK, 0, 0, 12, 5);
    px(color, 1, 1, 10, 3);
    px('#f2dca8', 3, 1, 1, 3);
    px('#f2dca8', 8, 1, 1, 3);
    return c;
  });
  const flagArt = [0, 1].map((f) => {
    const c = canvas(12, 11);
    const g = c.getContext('2d');
    const px = painter(c);
    g.drawImage(rows('kkkk.....', 'krrrkkk..', 'krwwrrrkk', 'krrrkkk..', 'kkkk.....'), 2, f);
    px(INK, 0, 0, 3, 11);
    px('#c3c9d8', 1, 1, 1, 10);
    return c;
  });

  function globe(time, shaken) {
    const c = canvas(9, 10);
    const px = painter(c);
    const spans = [[3, 5], [1, 7], [1, 7], [0, 8], [0, 8], [0, 8], [1, 7]];
    spans.forEach(([l, r], y) => px('#a9ddf5', l, y, r - l + 1));
    outline(c);
    px('#e8484f', 3, 4, 3);
    px('#ffffff', 3, 5, 3);
    px(INK, 4, 5);
    px('#ffffff', 1, 6, 7);
    const speed = shaken ? 14 : 3;
    for (let i = 0; i < (shaken ? 8 : 4); i++) {
      px('#ffffff', 1 + ((i * 3) % 7), 1 + Math.floor((time * speed + i * 1.7) % 5));
    }
    px(INK, 0, 7, 9, 3);
    px('#9a6238', 1, 8, 7);
    return c;
  }

  function disco(time) {
    const c = canvas(9, 11);
    const px = painter(c);
    const f = Math.floor(time * 6);
    const tints = ['#ffffff', '#c3c9d8', '#f7a8ff', '#a8e8ff', '#8b91a6'];
    px(INK, 4, 9, 1, 2);
    for (let y = 0; y < 9; y++) {
      for (let x = 0; x < 9; x++) {
        const d = Math.hypot(x - 4, y - 4);
        if (d > 4.5) continue;
        px(d > 3.8 ? INK : tints[(((x + f) >> 1) + (y >> 1) * 3) % tints.length], x, y);
      }
    }
    return c;
  }

  function propeller(time) {
    const c = canvas(13, 7);
    const g = c.getContext('2d');
    g.drawImage(capArt, 2, 1);
    const px = painter(c);
    const w = [13, 9, 3, 9][Math.floor(time * 18) % 4];
    px(INK, 6 - (w - 1) / 2, 0, w, 1);
    px(blades[0], 6 - (w - 1) / 2, 0, (w - 1) / 2);
    px(blades[1], 7, 0, (w - 1) / 2);
    return c;
  }

  function luggage(bags) {
    const c = canvas(14, bags ? 4 * bags + 1 : 1);
    const g = c.getContext('2d');
    for (let i = 0; i < bags; i++) g.drawImage(suitcases[i], i % 2, c.height - 5 - i * 4);
    return c;
  }

  function eyes(lookX, lookY) {
    const c = canvas(11, 6);
    const px = painter(c);
    for (const x of [0, 5]) {
      px(INK, x + 1, 0, 4, 6);
      px(INK, x, 1, 6, 4);
      px('#ffffff', x + 1, 1, 4, 4);
      px(INK, x + 2 + lookX, 2 + lookY, 2, 2);
    }
    return c;
  }

  const plants = [0, 1].map((f) => {
    const c = canvas(11, 13);
    const g = c.getContext('2d');
    g.drawImage(rows('.kkkkkkk.', '.kooooodk', '..kkkkk..', '..koodk..', '..kkkkk..'), 1, 8);
    const px = painter(c);
    const lean = f ? -1 : 0;
    px('#3f7d2c', 5, 3, 1, 5);
    for (const [x, y] of [[2, 3], [7, 2], [4, 0], [1, 6], [8, 5]]) {
      px('#3f7d2c', x + lean, y, 3, 2);
      px('#6cc24a', x + lean, y, 2, 1);
    }
    return c;
  });
  const burgerArt = rows(
    '..kkkkkkk..', '.ktwttwttk.', 'kttttttttTk', 'ktttttttTTk', 'kgGggGggGgk', 'kyyNNyyNNyk', 'kNNNNNNNNNk', 'kttttttttTk', '.kkkkkkkkk.'
  );
  const dishes = [
    rows('kk........', 'kskk......', 'kwsskk....', '.kwsssk.kk', '.kwwssskrk', '..kwwsskk.', '...kwwwsk.', '....kkkk..', '....kSk...', '...kSSSk..', '...kkkkk..'),
    rows('...kkkkk..', '..ksssssk.', '.kswwwwssk', '.kswkkwssk', '.kswkkwssk', '.kswwwwssk', '..ksssssk.', '...kkkkk..', '....kSk...', '...kSSSk..', '...kkkkk..'),
  ];
  const cloudArt = rows(
    '.....kkkk........', '...kksssskkk.....', '..kswwsssssskk...', '.kswwssssssssskk.', 'ksssssssssssssssk', 'kSssssssssssssSSk', '.kSSSSSSSSSSSSSk.', '..kkkkkkkkkkkkk..'
  );
  const crownArt = rows(
    'k....k....k', 'kk..kyk..kk', 'kyk.kyk.kyk', 'kyykyyykyyk', 'kyyyyyyyyyk', 'kyryybyyryk', 'koooooooook', 'kkkkkkkkkkk'
  );

  function campfire(time) {
    const c = canvas(13, 13);
    const px = painter(c);
    const f = Math.floor(time * 9);
    const heights = [3, 6, 8, 5, 3];
    heights.forEach((h, i) => {
      const n = h + ((f * (i + 2) + i) % 3);
      px('#e8484f', 2 + i * 2, 10 - n, 2, n);
      px('#ff8c2e', 2 + i * 2, 11 - Math.round(n * 0.7), 2, Math.round(n * 0.7));
      if (i > 0 && i < 4) px('#ffd23f', 2 + i * 2, 11 - Math.round(n * 0.4), 2, Math.round(n * 0.4));
    });
    px(INK, 0, 9, 13, 4);
    px('#9a6238', 1, 10, 11, 1);
    px('#744526', 1, 11, 11, 1);
    px('#f2dca8', 1, 10, 1, 1);
    px('#f2dca8', 11, 11, 1, 1);
    return c;
  }

  function crown(time) {
    const c = canvas(11, 8);
    c.getContext('2d').drawImage(crownArt, 0, 0);
    const k = Math.floor(time * 8) % 16;
    if (k < 9) painter(c)('#ffffff', 1 + k, 4, 1, 2);
    return c;
  }

  function cloud(time) {
    const c = canvas(17, 16);
    c.getContext('2d').drawImage(cloudArt, 0, Math.round(Math.sin(time * 2)) + 1);
    return c;
  }

  // Anchored at the bottom centre like every topper, so the kite itself flies up and behind.
  function kite(time) {
    const c = canvas(45, 24);
    const px = painter(c);
    const y0 = Math.round(1 + Math.sin(time * 2.4) * 1.5) + 1;
    const x0 = 2;
    for (let i = 0; i <= 14; i++) px('#8b91a6', Math.round(x0 + 6 + (i / 14) * 14), Math.round(y0 + 7 + (i / 14) ** 1.6 * (16 - y0)));
    for (let y = 0; y < 11; y++) {
      const w = y < 5 ? y : Math.round((10 - y) * 0.8);
      for (let x = -w; x <= w; x++) {
        px(Math.abs(x) === w ? INK : (x < 0) === y < 5 ? '#e8484f' : '#ffd23f', x0 + 5 + x, y0 + y);
      }
    }
    for (let i = 0; i < 3; i++) px(['#3f7fd6', '#4fc9a4', '#f48fb8'][i], x0 + 2 - (i % 2) * 2, y0 + 12 + i * 2, 3, 1);
    return c;
  }

  // Tentacles curl over the roof. `time` drives the wiggle.
  function kraken(time) {
    const f = Math.floor(time * 6) % 6;
    return remember(`kr${f}${time % 3.7 < 0.15}`, () => {
      const c = canvas(17, 13);
      const px = painter(c);
      const skin = '#d1477f';
      for (let i = 0; i < 6; i++) {
        const x = 1 + i * 3;
        const s = Math.round(Math.sin((f / 6) * Math.PI * 2 + i * 1.3));
        px(skin, x, 7, 2, 3);
        px(skin, clamp(x + s, 0, 15), 10, 2, 2);
      }
      [[5, 11], [4, 12], [3, 13], [3, 13], [3, 13], [3, 13], [3, 13], [2, 14]].forEach(([l, r], y) => px(skin, l, y, r - l + 1));
      outline(c);
      for (let i = 0; i < 6; i++) {
        const s = Math.round(Math.sin((f / 6) * Math.PI * 2 + i * 1.3));
        px(skin, 1 + i * 3, 8, 2, 2);
        px(i % 2 ? skin : '#a8326a', clamp(1 + i * 3 + s, 0, 15), 10, 2, 1);
      }
      px('#f28bb4', 6, 1, 3);
      for (const ex of [5, 9]) {
        if (time % 3.7 < 0.15) px(INK, ex, 5, 3);
        else {
          px('#ffffff', ex, 4, 3, 3);
          px(INK, ex + 1, 5, 2, 2);
        }
      }
      return c;
    });
  }

  const TOPPERS = {}; // more of them, from parts.js: id -> (moment) => canvas
  function topper(id, m) {
    if (TOPPERS[id]) return TOPPERS[id](m);
    switch (id) {
      case 'topper.cone': return coneArt;
      case 'topper.duck': return duckArt;
      case 'topper.luggage': return luggage(m.bags);
      case 'topper.propeller': return propeller(m.time);
      case 'topper.disco': return disco(m.time);
      case 'topper.flag': return flagArt[Math.floor(m.time * 5) % 2];
      case 'topper.globe': return globe(m.time, m.shaken);
      case 'topper.kraken': return kraken(m.time);
      case 'topper.plant': return plants[Math.floor(m.time * 3) % 2];
      case 'topper.burger': return burgerArt;
      case 'topper.dish': return dishes[Math.floor(m.time * 0.8) % 2];
      case 'topper.campfire': return campfire(m.time);
      case 'topper.cloud': return cloud(m.time);
      case 'topper.crown': return crown(m.time);
      case 'topper.kite': return kite(m.time);
      default: return null;
    }
  }

  // ---------- exhausts ----------
  // Right edge meets the body at its pipe point.
  const EXHAUSTS = {
    'exhaust.stock': rows('kkk', 'Sss', 'kkk'),
    'exhaust.bubbles': rows('kk....', 'pppk..', 'p.ppkk', 'pppkpp', 'kk..kk'),
    'exhaust.stack': rows('kkkkk', 'kSSSk', '.ksk.', '.ksk.', '.ksk.', '.kskk', '.kssk', '..kkk'),
    'exhaust.confetti': rows('kkk....', 'kykkkk.', 'kyrrkrk', 'kyrrrrk', 'kyrrkrk', 'kykkkk.', 'kkk....'),
    'exhaust.kettle': rows('....kkk..', '...ksssk.', 'k..kkkkkk', 'kk.kssssk', '.kkwssssk', '..kssssSk', '..kSSSSSk', '..kkkkkkk'),
    'exhaust.toaster': rows('..tt..tt..', '.kttkkttk.', 'kssssssssk', 'kwsssssssk', 'kwsssrsssk', 'kSSSSSSSSk', 'kkkkkkkkkk'),
    'exhaust.popcorn': rows('.w.yw.w..', 'wywwywwyw', 'kwywwywwk', 'krwrwrwrk', 'krwrwrwrk', 'krwrwrwrk', 'krwrwrwrk', '.krwrwrk.', '.kkkkkkk.'),
    'exhaust.rocket': rows('kkk......', 'krrkkkk..', '.kwwwwwkk', 'okwccwwrr', 'okwwwwwrr', '.kwwwwwkk', 'krrkkkk..', 'kkk......'),
  };

  // ---------- small things ----------
  const chuteArt = (() => {
    const c = canvas(22, 16);
    const px = painter(c);
    const spans = [[7, 14], [4, 17], [2, 19], [1, 20], [0, 21], [0, 21]];
    spans.forEach(([l, r], y) => {
      for (let x = l; x <= r; x++) px(Math.floor((x + 1) / 4) % 2 ? '#ffffff' : '#e8484f', x, y);
    });
    outline(c);
    for (let i = 0; i < 9; i++) {
      px(INK, Math.round(1 + i * 0.5), 6 + i);
      px(INK, Math.round(20 - i * 0.5), 6 + i);
      px(INK, 10, 6 + i);
    }
    return c;
  })();
  const peelArt = rows('...kk....', '..kyyk...', '.kyyyyk..', 'kyykykyk.', 'kyk.kykyk', '.k...k.k.');
  const postArt = rows('kk', 'nn', 'nn', 'nn', 'nn', 'nn', 'nn', 'nn');
  const footArt = rows('g.g.g', '.ggg.', '..g..');
  const starArt = rows('..y..', '.yyy.', 'yywyy', '.yyy.', '..y..');
  const petalArt = rows('.pp', 'ppp', 'pp.');

  // ---------- lettering ----------
  const FONT = {};
  const glyphs = {
    A: '010 101 111 101 101', B: '110 101 110 101 110', C: '011 100 100 100 011', D: '110 101 101 101 110',
    E: '111 100 110 100 111', F: '111 100 110 100 100', G: '011 100 101 101 011', H: '101 101 111 101 101',
    I: '1 1 1 1 1', J: '001 001 001 101 010', K: '101 101 110 101 101', L: '100 100 100 100 111',
    M: '10001 11011 10101 10001 10001', N: '1001 1101 1011 1001 1001', O: '010 101 101 101 010',
    P: '110 101 110 100 100', Q: '0110 1001 1001 1010 0101', R: '110 101 110 101 101', S: '011 100 010 001 110',
    T: '111 010 010 010 010', U: '101 101 101 101 111', V: '101 101 101 101 010',
    W: '10001 10001 10101 11011 10001', X: '101 101 010 101 101', Y: '101 101 010 010 010',
    Z: '111 001 010 100 111',
    0: '111 101 101 101 111', 1: '010 110 010 010 111', 2: '111 001 111 100 111', 3: '111 001 111 001 111',
    4: '101 101 111 001 001', 5: '111 100 111 001 111', 6: '111 100 111 101 111', 7: '111 001 010 010 010',
    8: '111 101 111 101 111', 9: '111 101 111 001 111',
    '.': '0 0 0 0 1', '!': '1 1 1 0 1', '?': '110 001 010 000 010', ' ': '00 00 00 00 00',
    ':': '0 1 0 1 0', '-': '000 000 111 000 000', "'": '1 1 0 0 0', '+': '000 010 111 010 000',
    ',': '00 00 00 01 10', '(': '01 10 10 10 01', ')': '10 01 01 01 10', '=': '000 111 000 111 000', '&': '0100 1010 0100 1010 0101',
  };
  for (const [ch, g] of Object.entries(glyphs)) FONT[ch] = g.split(' ');

  const cache = new Map();
  function remember(key, make) {
    if (!cache.has(key)) {
      if (cache.size > 900) cache.clear();
      cache.set(key, make());
    }
    return cache.get(key);
  }

  function text(str, color = INK) {
    return remember(`t${color}${str}`, () => {
      const marks = [...str.toUpperCase()].map((ch) => FONT[ch] || FONT[' ']);
      const c = canvas(marks.reduce((n, g) => n + g[0].length + 1, -1), 5);
      const px = painter(c);
      let x = 0;
      for (const g of marks) {
        g.forEach((row, y) => [...row].forEach((bit, i) => bit === '1' && px(color, x + i, y)));
        x += g[0].length + 1;
      }
      return c;
    });
  }

  // A tag with a dark edge, readable over any window behind it.
  function label(str, bg = '#ffffff', fg = INK) {
    return remember(`l${bg}${fg}${str}`, () => {
      const t = text(str, fg);
      const c = canvas(t.width + 6, 11);
      const px = painter(c);
      px(INK, 1, 0, c.width - 2, 11);
      px(INK, 0, 1, c.width, 9);
      px(bg, 1, 1, c.width - 2, 9);
      c.getContext('2d').drawImage(t, 3, 3);
      return c;
    });
  }

  // A swirl that turns. Used by the Black Hole exhaust and its move.
  function hole(size, time) {
    const f = Math.floor(time * 12) % 12;
    return remember(`h${size}.${f}`, () => {
      const c = canvas(size, size);
      const px = painter(c);
      const mid = (size - 1) / 2;
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const d = Math.hypot(x - mid, y - mid) / (mid + 0.5);
          if (d > 1) continue;
          if (d < 0.42) px('#0a0714', x, y);
          else {
            const a = Math.atan2(y - mid, x - mid) + d * 5 + (f / 12) * Math.PI;
            const arm = Math.cos(a * 2);
            if (d < 0.55) px('#ffffff', x, y);
            else if (arm > 0.1) px(d < 0.75 ? '#f7a8ff' : '#8a63d2', x, y);
            else if (d < 0.8) px('#3a1f66', x, y);
          }
        }
      }
      return c;
    });
  }

  // Slowly turning rays behind a big find. Two colours, fading in steps.
  function rays(size, frame, a, b) {
    return remember(`r${size}.${frame}${a}`, () => {
      const c = canvas(size, size);
      const g = c.getContext('2d');
      const mid = (size - 1) / 2;
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const d = Math.hypot(x - mid, y - mid) / mid;
          if (d > 1) continue;
          const wedge = Math.floor(((Math.atan2(y - mid, x - mid) + Math.PI) / (Math.PI * 2)) * 24 + frame / 4) % 2;
          g.globalAlpha = Math.ceil((1 - d) * 5) / 5 * (wedge ? 0.9 : 0.45);
          g.fillStyle = wedge ? a : b;
          g.fillRect(x, y, 1, 1);
        }
      }
      return c;
    });
  }

  const CRATES = {
    common: ['#d9a566', '#b9803f', '#f0c98d', '#3f6fd0'], uncommon: ['#d9a566', '#b9803f', '#f0c98d', '#2fa866'],
    rare: ['#8b91a6', '#646a80', '#c3c9d8', '#ff8c2e'], epic: ['#6a3fae', '#472a7d', '#9d68e0', '#ffd23f'],
    legendary: ['#ffd23f', '#d1921a', '#fff3b8', '#ffffff'], souvenir: ['#9a6238', '#744526', '#c58a58', '#e8484f'],
  };
  function crate(rarity, time) {
    const big = rarity === 'epic' || rarity === 'legendary';
    const sheen = big ? Math.floor(time * 14) % 30 : 99;
    return remember(`c${rarity}${Math.min(sheen, 18)}`, () => {
      const [base, dark, light, band] = CRATES[rarity];
      const c = canvas(16, 15);
      const px = painter(c);
      px(INK, 0, 0, 16, 15);
      px(base, 1, 1, 14, 13);
      px(dark, 1, 5, 14);
      px(dark, 1, 9, 14);
      px(light, 1, 1, 14);
      px(band, 7, 1, 2, 13);
      px(band, 1, 7, 14, 2);
      if (big) {
        for (const [x, y] of [[1, 1], [13, 1], [1, 12], [13, 12]]) px(band, x, y, 2, 2);
        px(INK, 6, 6, 4, 4);
        px(rarity === 'epic' ? '#f7a8ff' : '#e8484f', 7, 7, 2, 2);
        for (let y = 1; y < 14; y++) {
          const x = sheen - Math.floor(y / 2);
          if (x > 0 && x < 15) px('rgba(255, 255, 255, 0.75)', x, y);
        }
      }
      return c;
    });
  }

  const cowArt = rows(
    '.........k.k.', '.kkkkkkkkwkk.', 'kwwkkwwwwwkwk', 'kwkkkwwkkwwpp', 'k.wwwwwkkwkpp', '..wwwwwwwwk..', '..wkk..wkk...', '..w.k..w.k...', '..k.k..k.k...'
  );
  const wingArt = rows('...kkk..', '.kkwwwk.', 'kwwwwwwk', '.kwwwwwk', 'kwwwwwwk', '.kkwwwwk', '...kkwwk', '.....kk.');
  const boltArt = rows('...yy', '..yy.', '.yyyy', '..yy.', '.yy..', 'yy...');
  const noteArt = rows('.kkk', '.k.k', '.k.k', 'kkkk', 'kk.k');
  const toastArt = rows('kkkkkk', 'kttttk', 'kNttNk', 'kttttk', 'kkkkkk');
  const popArt = rows('.ww', 'wyw', 'ww.');
  const coinArt = rows('.oo.', 'oyyo', 'oywo', '.oo.');
  const leafArts = [['#e0701c', '#b5600f'], ['#ffc928', '#d1921a'], ['#c22f3d', '#8f1f2e']].map(([a, b]) => {
    const c = canvas(4, 4);
    const px = painter(c);
    px(a, 1, 0, 3, 3);
    px(b, 0, 2, 2, 2);
    px(b, 2, 1);
    return c;
  });

  // ---------- the big visitors in the legendary moves ----------
  const blob = (px, color, cx, cy, rx, ry) => {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      const half = Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2)) * rx;
      if (half < 1 && ry > 3) continue; // no stray pixel at the poles
      const l = Math.round(cx - half);
      px(color, l, y, Math.round(cx + half) - l + 1);
    }
  };

  // look: -2 to 2. mood: 'ok', 'blink' or 'open'.
  function giantFrog(look, mood) {
    return remember(`gf${look}${mood}`, () => {
      const c = canvas(88, 60);
      const px = painter(c);
      blob(px, '#6cc24a', 22, 14, 13, 13);
      blob(px, '#6cc24a', 65, 14, 13, 13);
      blob(px, '#6cc24a', 43.5, 38, 42, 25);
      px('#6cc24a', 3, 44, 82, 16);
      outline(c);
      blob(px, '#8bd968', 43, 24, 16, 5);
      blob(px, '#8bd968', 18, 6, 5, 2);
      blob(px, '#8bd968', 61, 6, 5, 2);
      for (const [ex, ey] of [[22, 14], [65, 14]]) {
        if (mood === 'blink') {
          px(INK, ex - 9, ey, 19, 2);
          continue;
        }
        blob(px, INK, ex, ey, 10, 10);
        blob(px, '#ffffff', ex, ey, 9, 9);
        blob(px, INK, ex + look * 2, ey + 1, 5, 5);
        px('#ffffff', ex + look * 2 + 1, ey - 2, 3, 3);
      }
      px(INK, 38, 28, 2, 2);
      px(INK, 48, 28, 2, 2);
      if (mood === 'open') {
        blob(px, INK, 43.5, 43, 30, 10);
        blob(px, '#8f1f2e', 43.5, 44, 28, 8);
        blob(px, '#f48fb8', 43.5, 48, 17, 4);
      } else {
        for (let x = -32; x <= 32; x++) px(INK, 43 + x, 43 - Math.round((x / 32) ** 4 * 5), 1, 2);
        px('#3f7d2c', 20, 47, 47);
      }
      blob(px, '#f7a1b8', 10, 38, 4, 2);
      blob(px, '#f7a1b8', 77, 38, 4, 2);
      return c;
    });
  }

  function phoenix(up) {
    return remember(`ph${up}`, () => {
      const c = canvas(58, 42);
      const px = painter(c);
      // Tail feathers, body, neck, head.
      [[21, -11], [27, 0], [21, 11]].forEach(([len, fall], n) => {
        for (let i = 0; i < len; i++) px(['#ff8c2e', '#e8484f', '#ffd23f'][n], 20 - i, Math.round(22 + (i / len) * fall + n - 1), 2, i > len - 7 ? 5 : 3);
      });
      blob(px, '#e8484f', 27, 22, 11, 6);
      blob(px, '#ff8c2e', 28, 24, 9, 4);
      for (let i = 0; i < 8; i++) px('#ff8c2e', 35 + i, 19 - Math.round(i * 0.8), 4, 5);
      blob(px, '#ffb347', 45, 12, 5, 4);
      px('#ffd23f', 50, 12, 5, 2);
      px('#ffd23f', 50, 11, 3, 1);
      // Wings in stepped feathers.
      for (let i = 0; i < 20; i++) {
        const long = Math.round(17 - Math.abs(i - 7) * 0.9) + (i % 4 < 2 ? 2 : 0);
        const x = 17 + i;
        if (up) {
          px('#e8484f', x - 5, 20 - long, 1, long);
          px('#ff8c2e', x - 5, 20 - Math.round(long * 0.75), 1, Math.round(long * 0.75));
          px('#ffd23f', x - 5, 20 - Math.round(long * 0.35), 1, Math.round(long * 0.35));
        } else {
          px('#e8484f', x - 5, 20, 1, long);
          px('#ff8c2e', x - 5, 20, 1, Math.round(long * 0.75));
          px('#ffd23f', x - 5, 20, 1, Math.round(long * 0.35));
        }
      }
      outline(c);
      for (const [x, y, h] of [[43, 5, 4], [40, 4, 5], [37, 6, 5]]) {
        px('#e8484f', x, y, 2, h);
        px('#ffd23f', x, y, 2, 1);
      }
      px('#ffffff', 46, 11, 2, 2);
      px(INK, 47, 11, 1, 2);
      return c;
    });
  }

  // ---------- pictures for the garage and for reveals ----------
  const ICON = { w: 52, h: 26 };
  const hornShapes = {
    bell: rows('....kk....', '...kSSk...', '..kwsssk..', '.kwsssssk.', '.kwsssssk.', 'kssssssssk', 'kSSSSSSSSk', '.kkkkkkkk.', '....kk....'),
    cow: rows('..kkkk..', '..k..k..', '.kkkkkk.', '.knnnnk.', 'knynnnNk', 'knynnnNk', 'knnnnnNk', 'kkkkkkkk', '...kk...'),
    robot: rows('....rr....', '....kk....', '.kkkkkkkk.', '.kssssssk.', 'kkccssccsk', '.kccssccsk', '.kssssssk.', '.kskkkksk.', '.kkkkkkkk.'),
    whale: rows('...c..c.....', '....cc......', '..kkkkkk..kk', '.kbbbbbbkkbk', 'kbbkbbbbbbbk', 'kbbbbbbbbBk.', 'kwwwwwbbBk..', '.kkkkkkkk...'),
    giant: rows('........kkk.', '......kkyyk.', '....kkoyyyyk', 'kkkkkoooyyyk', 'krkokoooyyyk', 'kkkkkoooyyyk', '....kkoyyyyk', '......kkyyk.', '........kkk.'),
    choir: rows('..yyyyyy..', '.y......y.', '..yyyyyy..', '..........', '...kkkk...', '..kwwwwk..', '..kwkkwk..', '..kwwwwk..', '..kwkkwk..', '...kkkk...'),
  };
  function trumpet(color) {
    const art = rows(
      '..........kk', '........kksk', '.kkkkkkksssk', 'kwsssssssssk', 'kwsssssssssk', '.kkkkkkksssk', '........kksk', '..........kk'
    );
    const g = art.getContext('2d');
    g.globalCompositeOperation = 'source-atop';
    g.globalAlpha = 0.75;
    g.fillStyle = color;
    g.fillRect(2, 3, 9, 2);
    g.fillRect(8, 2, 3, 4);
    g.fillRect(10, 1, 1, 6);
    return art;
  }
  const HORN_COLORS = {
    'horn.beep': '#c3c9d8', 'horn.quack': '#ffd23f', 'horn.clown': '#e8484f', 'horn.train': '#3f7fd6',
    'horn.trombone': '#d9a566', 'horn.laser': '#8a63d2',
  };

  // Without the empty space some moving parts keep around themselves.
  function trimmed(art) {
    const { width: w, height: h } = art;
    const a = art.getContext('2d').getImageData(0, 0, w, h).data;
    let [l, t, r, b] = [w, h, 0, 0];
    for (let i = 0; i < w * h; i++) {
      if (a[i * 4 + 3] < 40) continue;
      const [x, y] = [i % w, Math.floor(i / w)];
      [l, t, r, b] = [Math.min(l, x), Math.min(t, y), Math.max(r, x + 1), Math.max(b, y + 1)];
    }
    const c = canvas(r - l, b - t);
    c.getContext('2d').drawImage(art, -l, -t);
    return c;
  }

  function icon(id) {
    if (Styles.BODIES[id]) return remember(`i${id}`, () => Styles.icon(id, ICON));
    if (Styles.kitOf(id)) return remember(`i${id}`, () => Styles.partIcon(id, ICON));
    return remember(`i${id}`, () => {
      const c = canvas(ICON.w, ICON.h);
      const g = c.getContext('2d');
      const place = (img, k = 1) => {
        g.imageSmoothingEnabled = false;
        g.drawImage(img, Math.round((ICON.w - img.width * k) / 2), Math.round((ICON.h - img.height * k) / 2), img.width * k, img.height * k);
      };
      const scatter = (arts) =>
        [[5, 13], [14, 6], [23, 15], [32, 7], [42, 13]].forEach(([x, y], i) => g.drawImage(arts[i % arts.length], x, y));
      const slot = id.split('.')[0];
      if (slot === 'body') {
        const b = body(id);
        const x = Math.round((ICON.w - b.front.width) / 2);
        const y = Math.round((ICON.h - b.front.height) / 2) + (b.over ? 1 : 0);
        if (b.back) g.drawImage(b.back, x, y);
        if (b.behind) for (const o of b.behind(0)) g.drawImage(o.img, x + o.x, y + o.y);
        g.drawImage(b.front, x, y);
        if (b.over) for (const o of b.over(0, false)) g.drawImage(o.img, x + o.x, y + o.y);
      } else if (slot === 'wheels') {
        const { frames, whole } = wheel(id);
        const img = frames[whole || id === 'wheels.legs' ? 0 : 1]; // faces the right way up
        place(img, 2);
      } else if (slot === 'topper') {
        const art = id === 'topper.eyes' ? eyes(1, 1) : trimmed(topper(id, { time: 0.4, bags: 3, shaken: false, speed: 0.6, v: 200 }));
        place(art, art.height <= 13 && art.width < 24 ? 2 : 1);
      } else if (slot === 'exhaust') {
        const art = exhaust(id, 0);
        place(art, 2);
      } else if (slot === 'horn') {
        const shape = hornShapes[id.split('.')[1]];
        place(shape || trumpet(HORN_COLORS[id]), 2);
      } else if (id === 'trail.none') {
        g.fillStyle = '#8b91a6';
        g.fillRect(20, 12, 12, 2);
      } else if (id === 'trail.rainbow') {
        ['#e8484f', '#ff8c2e', '#ffd23f', '#4fc9a4', '#6a7fe8'].forEach((color, i) => {
          g.fillStyle = color;
          g.fillRect(9, 8 + i * 2, 34, 2);
        });
      } else if (id === 'trail.flames') {
        ['#e8484f', '#ff8c2e', '#ffd23f', '#ff8c2e', '#e8484f'].forEach((color, i) => {
          g.fillStyle = color;
          const h = [6, 11, 8, 13, 7][i];
          g.fillRect(11 + i * 6, 20 - h, 6, h);
        });
      } else if (id === 'trail.paint') {
        ['#e8484f', '#ffd23f', '#4fc9a4', '#3f7fd6'].forEach((color, i) => {
          g.fillStyle = color;
          g.fillRect(8 + i * 9, 13, 9, 4);
          g.fillRect(10 + i * 9, 17, 2, 2 + (i % 2) * 2);
        });
      } else if (id === 'trail.echo') {
        const b = body('body.hatch').front;
        [0.25, 0.5, 1].forEach((alpha, i) => {
          g.globalAlpha = alpha;
          g.drawImage(ghost(b, ['#59e3ff', '#f7a8ff', '#ffffff'][i]), i * 6, 6);
        });
      } else {
        scatter(Parts.trail[id] ? Parts.trail[id].icon : {
          'trail.feet': [footArt], 'trail.stars': [starArt], 'trail.petals': [petalArt], 'trail.leaves': leafArts,
          'trail.lightning': [boltArt], 'trail.fireflies': [glowArt],
        }[id]);
      }
      return c;
    });
  }
  const glowArt = rows('.yy.', 'ywwy', 'ywwy', '.yy.');

  // One flat colour in the shape of a picture, for afterimages and flashes.
  function ghost(img, color) {
    const c = canvas(img.width, img.height);
    c.k = img.k;
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = color;
    g.fillRect(0, 0, c.width, c.height);
    return c;
  }

  const exhaust = (id, time) => (id === 'exhaust.blackhole' ? hole(11, time) : EXHAUSTS[id]);

  const BODIES = {
    'body.hatch': () => hatch('#e8484f', '#b32c42', '#ff9a8f'),
    'body.mint': () => hatch('#4fc9a4', '#2f967b', '#a8f0d8'),
    'body.taxi': taxi,
    'body.van': van,
    'body.sneaker': sneaker,
    'body.couch': couch,
    'body.ufo': ufo,
    'body.dragon': dragon,
    'body.midnight': () => hatch('#6a4fc4', '#472f94', '#a894ee', '#ffcf40'),
    'body.bathtub': bathtub,
    'body.cart': cart,
    'body.box': box,
    'body.banana': banana,
  };
  const body = (id) => remember(`b${id}`, BODIES[id]);
  // Every wheel gets the dark edge the cars have, tinted with its own colour. These are light, air, legs, or too thin to spare it.
  const NO_EDGE = new Set(['hover', 'legs', 'phoenix', 'sun', 'summoning', 'tornado', 'bubble', 'sunflower', 'daisy', 'helm', 'ferris', 'pinwheel', 'web', 'planets'].map((n) => `wheels.${n}`));
  function darkEdge(c) {
    const g = c.getContext('2d');
    const { width: w, height: h } = c;
    const { data } = g.getImageData(0, 0, w, h);
    const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && data[(y * w + x) * 4 + 3] > 0;
    // What's outside the wheel, so holes in it keep their colour.
    const outside = new Set();
    const next = Array.from({ length: w }, (_, i) => [[i, -1], [i, h], [-1, i], [w, i]]).flat();
    while (next.length) {
      const [x, y] = next.pop();
      const key = `${x},${y}`;
      if (x < -1 || y < -1 || x > w || y > h || outside.has(key) || solid(x, y)) continue;
      outside.add(key);
      next.push([x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]);
    }
    const open = (x, y) => outside.has(`${x},${y}`);
    const ink = [1, 3, 5].map((i) => parseInt(INK.slice(i, i + 2), 16));
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (!solid(x, y) || !(open(x - 1, y) || open(x + 1, y) || open(x, y - 1) || open(x, y + 1))) continue;
        const i = (y * w + x) * 4;
        g.fillStyle = `rgb(${ink.map((v, n) => Math.round(data[i + n] + (v - data[i + n]) * 0.78)).join(', ')})`;
        g.fillRect(x, y, 1, 1);
      }
    }
  }
  // art-style wheels only borrow the size
  const wheel = (id) => remember(`w${id}`, () => {
    const w = (WHEELS[id] || WHEELS['wheels.stock'])();
    if (!NO_EDGE.has(id)) new Set(w.frames).forEach(darkEdge);
    return w;
  });
  const driver = (look, mood) => remember(`f${look}${mood}`, () => frog(look, mood));

  return {
    INK, FRAMES, canvas, rows, body, wheel, driver, topper, eyes, text, label, suitcases,
    exhaust, icon, ICON, hole, rays, ghost, crate, dunce: dunceArt, chute: chuteArt, peel: peelArt, post: postArt,
    foot: footArt, star: starArt, petal: petalArt,
    leaves: leafArts, bolt: boltArt, music: noteArt, toast: toastArt, pop: popArt, coin: coinArt, glow: glowArt,
    tools: { outlineAround, edged, PAL, painter, outline, fill, hatch, disc, remember, BODIES, WHEELS, TOPPERS, EXHAUSTS, HORNS: hornShapes },
    giantFrog, phoenix, cow: cowArt, wing: wingArt, cloud: cloudArt,
  };
})();
