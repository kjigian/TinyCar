// Signature moves for the early 3D cars: the whole strip becomes the game for a while.
// Same units as stylemoves.js: art pixels from the top left of the strip, with the road at y = H.
(() => {
  const { P, oval, hash, wrap, TAU } = Styles.tools;
  const { stage, bit, ease, between, pop, hold, drip } = Moves.kit;
  const { baked } = Styles;
  const { tex, plain, render, place, quad, three, box, slab, drum, loft, spike, gem, map, move, spin, card, words, head, ghost, lost, junk, checks, speckled, bricks, palm, windows, strew, street, torso, arm, armour, hot, steel, clamp01, FULL } = Styles.retro;

  // The game takes up the whole strip, a hundred units tall however big the car is.
  // mid: where the car is, in the game's own units.
  function show(g, v, key, alpha, build) {
    if (alpha < 0.02) return;
    const fit = Math.min(1, v.H / 100);
    const w = v.W / fit;
    const mid = v.cx / fit - w / 2;
    const { faces, ...o } = build(mid, w);
    g.save();
    g.globalAlpha = Math.min(1, alpha);
    g.scale(fit, fit);
    place(key, faces, { w, h: 100, k: v.unit * fit, rough: w > 560 ? 1.5 : 1, high: 22, far: 90, ...o })(g, 0, 0);
    g.restore();
  }
  // Text in the only font there was. x is its middle, unless told otherwise.
  function hud(g, str, x, y, size, color = '#ffffff', side = 'center') {
    const img = Sprites.text(str, color);
    const [w, h] = [img.width * size, img.height * size];
    const x0 = side === 'left' ? x : side === 'right' ? x - w : x - w / 2;
    const dark = Sprites.text(str, '#17141f');
    g.imageSmoothingEnabled = false;
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [1, 2]]) g.drawImage(dark, x0 + dx * size * 0.8, y + dy * size * 0.8, w, h);
    g.drawImage(img, x0, y, w, h);
    g.imageSmoothingEnabled = true;
  }
  const size = (v) => Math.max(0.6, Math.min(1, v.H / 100));
  const poly = (k, i) => baked(`retro.bit.${i % 20}`, 8, 8, k, (c) => render(`bit${i % 20}`, spike(plain(['#f4ead0', '#f07a28', '#5a6a88', '#ffd93a', '#ff4f9a'][i % 5]), 4, 6, 0, 2.6 + (i % 3) * 0.6, 4.4), { w: 8, h: 8, k, yaw: i * 1.7, pitch: (i % 4) * 0.7, cx: 4, cy: 4 })(c));
  const blast = (car, v, x, y, n, speed) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU;
      const q = speed * (0.4 + Math.random() * 0.6);
      bit(car, v, x - 13, y + 13, { vx: Math.cos(a) * q, vy: Math.sin(a) * q + speed * 0.4, fall: 420, life: 1 + Math.random() * 0.5, art: poly(v.unit, Math.floor(Math.random() * 20)), front: true });
    }
  };

  // ---------- the racer ----------
  const rival = (color, dark, who) => [
    ...box(plain(color), -20, -10, -8, 20, -3, 8, plain(dark), tex(`rival${color}`, 32, 8, (c) => { c.fillStyle = color; c.fillRect(0, 0, 32, 8); c.fillStyle = '#ffffff'; c.fillRect(0, 3, 32, 2); })),
    ...slab(plain('#2a2a44'), plain(color), [[-9, -10], [-5, -17], [6, -17], [12, -10]], -6.4, 6.4),
    ...box(plain(dark), -22, -15, -8, -17, -13.6, 8), ...head({ look: 1, mood: 'ok' }, 1, -10, 4, 0.9, who),
    ...[-12, 12].flatMap((x) => [...drum(plain('#26242e'), plain('#3b3846'), x, -4, 6, 9, 4.6), ...drum(plain('#26242e'), plain('#3b3846'), x, -4, -9, -6, 4.6)]),
  ];
  const TRACK = () => tex('track3', 32, 32, (c) => { c.fillStyle = '#c89a5a'; c.fillRect(0, 0, 32, 32); c.fillStyle = '#4a4660'; c.fillRect(0, 7, 32, 20); for (let x = 0; x < 32; x += 8) { c.fillStyle = (x / 8) % 2 ? '#ffffff' : '#e8342f'; c.fillRect(x, 6, 8, 1); c.fillRect(x, 27, 8, 1); } c.fillStyle = '#ffd93a'; c.fillRect(0, 16, 14, 1); });
  Object.assign(Moves, {
    // An arcade cabinet's worth of racing, with one lap, because that's what a coin bought.
    'body.polygon': {
      length: 8,
      gone: (t) => { const q = Math.max(0, t - 1.9); return q < 1 ? q * q * 210 : 210 + (q - 1) * 420; },
      step(car, t, dt, pose) {
        const go = between(t, 1.9, 2.4) * (1 - between(t, 7, 7.6));
        pose.dx = go * (Math.sin(t * 2.4) * 9);
        pose.spin = go * Math.cos(t * 2.4) * 0.05 - (t > 1.9 && t < 2.5 ? 0.13 * Math.sin((t - 1.9) / 0.6 * Math.PI) : 0);
        pose.dy = go * Math.abs(Math.sin(t * 17)) * 0.8;
        if (go > 0.5 && Math.random() < dt * 34) stage(car, (g, v) => bit(car, v, v.cx - 34 + car.pose.dx, v.H + 8 - Math.random() * 4, { vx: -340, vy: 20 + Math.random() * 40, life: 0.5, art: Styles.puff('retro', v.unit) }));
      },
      under(car, t) {
        stage(car, (g, v) => show(g, v, 'race', hold(t, 0.6, 8, 0.7), (mid) => {
          const d = this.gone(t);
          const gate = (at, str, color) => { const x = mid + at - d; return Math.abs(x) > 700 ? [] : move([...box(plain('#e8e8f0'), -2, -46, -40, 2, 0, -36), ...box(plain('#e8e8f0'), -2, -46, 10, 2, 0, 14), ...box(plain(color), -3, -56, -42, 3, -44, 16), ...box(plain(color), -46, -58, 14, 46, -44, 16), ...move(words(str, '#ffffff', '#17141f', 1.4, 1), 0, -47, 17)], x); };
          return {
            sky: ['#2a1a6a', '#b8408a', '#ff8a4a', '#ffd98a'], fog: ['#ffb870', 200, 520], floor: { t: TRACK(), size: 110 }, shift: d,
            faces: [
              ...Array.from({ length: 14 }, (_, i) => { const [a, b] = [(i / 14) * TAU, ((i + 1) / 14) * TAU]; return three(plain('#fff3b0'), [Math.cos(a) * 110, -90 + Math.sin(a) * 110, -500], [0, -90, -500], [Math.cos(b) * 110, -90 + Math.sin(b) * 110, -500], 2); }),
              ...strew(9, 1900, d, (i) => [i * 211, -380 - (i % 2) * 40, spike(plain(['#7a4a8a', '#5a3a7a', '#8a4a7a'][i % 3]), 0, 0, 0, 130, 120 + (i % 3) * 50, 40)]),
              ...strew(14, 1300, d, (i) => [i * 93, -110 - (i % 3) * 34, [card(palm(), 0, 0, 0, 52, 66)]]),
              ...strew(4, 1300, d, (i) => [i * 325 + 80, -96, [...box(tex('crowd', 48, 16, (c) => { c.fillStyle = '#4a4660'; c.fillRect(0, 0, 48, 16); for (let n = 0; n < 90; n++) { c.fillStyle = ['#ffd0a0', '#ff5a7a', '#5ac8ff', '#ffe04a', '#7ae08a'][n % 5]; c.fillRect((n * 5) % 47, ((n * 7) % 14) + 1, 2, 2); } }), -60, -30 - Math.abs(Math.sin(t * 9 + i)) * 2, -10, 60, 0, 10), ...box(plain('#e8342f'), -64, -44, -12, 64, -40, 14)]]),
              ...[['#e8c02a', '#a8801a', 'fox', 46, -34, 1.9], ['#5a7af0', '#2a3a9a', 'raccoon', -70, -46, 2.3]].flatMap(([c, k, who, x, z, off]) => { const q = Math.max(0, t - 2); return move(rival(c, k, who), mid + x + Math.min(q, 1) * 52 - Math.max(0, q - off) ** 1.6 * 150, 0, z); }),
              ...gate(980, 'CHECKPOINT', '#2f8fd8'), ...gate(1720, 'FINISH', '#e8342f'),
              ...(t > 0.5 && t < 2.8 ? (() => { const n = Math.min(3, Math.floor((t - 0.5) / 0.48)); const q = ((t - 0.5) / 0.48) % 1; return move(spin(words(['3', '2', '1', 'GO'][n], n === 3 ? '#8cf03c' : '#ffd93a', n === 3 ? '#2f7a1c' : '#a8601a', 5, 9), n === 3 ? 0 : (1 - Math.min(1, q * 2.4)) * 1.5), mid + 6, -46 + (n === 3 ? -Math.max(0, t - 2.45) * 160 : 0), 6); })() : []),
            ],
          };
        }));
      },
      over(car, t) {
        stage(car, (g, v) => {
          if (hold(t, 0.7, 7.8, 0.4) < 0.5) return;
          const z = size(v);
          const run = Math.max(0, Math.min(t, 6.95) - 1.9);
          const right = v.W - 6;
          hud(g, 'TIME', 6, 5, z * 0.8, '#ffd93a', 'left');
          hud(g, `0:${String(Math.max(0, Math.floor(42 - run * 3 + (t > 4.75 ? 30 : 0)))).padStart(2, '0')}`, 6, 5 + 8 * z, z * 1.5, '#ffffff', 'left');
          hud(g, t > 3.6 ? '1ST' : t > 2.6 ? '2ND' : '3RD', right, 5, z * 1.7, t > 3.6 ? '#ffd93a' : '#ffffff', 'right');
          hud(g, `${Math.floor(Math.min(1, run) * 218 + Math.sin(t * 9) * 3 * Math.min(1, run)) || 0} MPH`, right, 5 + 14 * z, z, '#8cf0ff', 'right');
          const say = (from, to, str, color) => { if (t > from && t < to && (t * 5) % 1 < 0.72) hud(g, str, v.cx, 12 * z, z * 1.7, color); };
          say(4.75, 5.9, 'TIME EXTENDED!', '#ffd93a');
          say(6.55, 7.7, 'NEW RECORD!', '#8cf03c');
        });
      },
    },
  });

  // ---------- the haunted manor ----------
  const nameOf = (car) => (Items.DRIVERS.find((d) => d.id === car.look.driver) || Items.DRIVERS[0]).name.toUpperCase();
  const said = (who) => [[2.7, `THERE IS ${/^[AEIOU]/.test(who) ? 'AN' : 'A'} ${who} HERE.`, 'IT SEEMS CALM.'], [4.5, `TAKE THE ${who}?`, null]];
  const doorSkin = () => tex('bigdoor', 24, 40, (c) => { c.fillStyle = '#6a3a22'; c.fillRect(0, 0, 24, 40); c.fillStyle = '#4a2414'; for (const [x, y, w, h] of [[3, 3, 8, 14], [13, 3, 8, 14], [3, 21, 8, 16], [13, 21, 8, 16]]) c.fillRect(x, y, w, h); c.fillStyle = '#8a5232'; for (const [x, y] of [[3, 3], [13, 3], [3, 21], [13, 21]]) c.fillRect(x, y, 8, 1); });
  Object.assign(Moves, {
    'body.manor': {
      length: 8,
      step(car, t, dt, pose) {
        pose.hidden = t > 0.5 && t < 2.45;
        const fright = t > 6.1 && t < 7.3 ? 1 : 0;
        pose.dx = fright * (Math.random() - 0.5) * 1.6;
        pose.dy = fright * Math.max(0, Math.sin((t - 6.1) * 9)) * 6;
      },
      under(car, t) {
        stage(car, (g, v) => {
          if (t < 2.5) { // The door. It takes exactly as long as the next room does to load.
            const on = hold(t, 0.4, 2.7, 0.01);
            g.fillStyle = `rgba(6, 4, 10, ${on})`;
            g.fillRect(0, 0, v.W, v.H);
            const open = ease(between(t, 0.9, 2.3)) * 1.5;
            const near = ease(between(t, 1.2, 2.5));
            show(g, v, 'door', between(t, 0.3, 0.6), (mid) => ({
              sky: ['#06040a', '#06040a'], floor: { t: checks('hall', '#1c1420', '#120c16'), size: 30 }, fog: ['#06040a', 60, 150], far: 120 - near * 62, high: 30,
              faces: move([
                ...box(plain('#3a2430'), -27, -78, -4, -21, 0, 4), ...box(plain('#3a2430'), 21, -78, -4, 27, 0, 4), ...box(plain('#3a2430'), -27, -84, -4, 27, -76, 4),
                ...spin([...box(doorSkin(), -21, -76, -1.5, 21, 0, 1.5), ...gem(plain('#ffd04a'), 16, -36, 3, 2.4, 2.4, t, true)], -open, -21, 0),
              ], mid * (1 - near) + 0),
            }));
            return;
          }
          show(g, v, 'hall', hold(t - 2.4, 0.25, 5.6, 0.6), (mid) => {
            const sway = Math.sin(t * 0.8) * 14;
            const dim = t > 6 && t < 7.2;
            return {
              sky: ['#0a0812', '#1a1226'], fog: ['#0e0a18', dim ? 60 : 90, dim ? 170 : 300], floor: { t: checks('hall2', '#5a3a52', '#2a1a30'), size: 44 }, shift: sway,
              faces: [
                ...strew(16, 1120, sway, (i) => [i * 70, -110, [
                  quad(tex('paper3', 32, 48, (c) => { c.fillStyle = '#4a3458'; c.fillRect(0, 0, 32, 48); c.fillStyle = '#5a4068'; for (let n = 0; n < 24; n++) c.fillRect((n * 8) % 32 + (Math.floor(n / 4) % 2) * 4 + 1, Math.floor(n / 4) * 6 + 2, 2, 3); c.fillStyle = '#3a2016'; c.fillRect(0, 34, 32, 14); c.fillStyle = '#5a3622'; for (let x = 1; x < 32; x += 8) c.fillRect(x, 37, 6, 9); }), [-35.4, -118, 0], [35.4, -118, 0], [35.4, 0, 0], [-35.4, 0, 0]),
                  ...(i % 2 ? [ // portraits. They were looking the other way a second ago
                    ...box(plain('#c8963a'), -13, -86, 0, 13, -54, 2), quad(plain('#2a1a30'), [-10.6, -83.6, 2.4], [10.6, -83.6, 2.4], [10.6, -56.4, 2.4], [-10.6, -56.4, 2.4]),
                    ...move(head({ look: Math.sin(t * 1.4 + i) > 0 ? 1 : -1, mood: 'ok' }, 0, 0, 0, 2, Items.DRIVERS[(i * 3) % 13].id), 0, -60, 0),
                  ] : [...box(plain('#c8963a'), -1, -66, 0, 1, -54, 5), ...move(gem(plain(Math.sin(t * 12 + i) > 0 ? '#ffb03a' : '#ffe04a'), 0, 0, 0, 2.6, 5 + Math.sin(t * 15 + i), t * 5, true), 0, -71, 5)]),
                ]]),
                ...Array.from({ length: 7 }, (_, i) => {
                  const rush = Math.max(0, t - 6) * 60 * (i % 2 ? 1 : -1);
                  const x = mid + Math.sin(t * (0.6 + i * 0.07) + i * 1.8) * (60 + i * 24) + rush;
                  return card(ghost(), x, -22 - (i % 3) * 16 + Math.sin(t * 2.6 + i) * 5, i % 2 ? 14 : -40, 24, 30, true);
                }),
              ],
            };
          });
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          const z = size(v);
          const up = Math.min(ease(between(t, 2.6, 2.8)), 1 - ease(between(t, 6, 6.15)));
          if (up > 0.02 && t > 2.7) {
            const w = Math.min(v.W - 12, 190 * z);
            const x = Math.max(6, Math.min(v.W - w - 6, v.cx - w / 2));
            const [y, h] = [5, 25 * z];
            g.globalAlpha = up;
            g.fillStyle = 'rgba(12, 14, 50, 0.9)';
            g.fillRect(x, y, w, h);
            g.lineWidth = 0.9;
            g.strokeStyle = '#e8e8f4';
            g.strokeRect(x + 1, y + 1, w - 2, h - 2);
            const [from, one, two] = said(nameOf(car)).filter(([q]) => t >= q).pop();
            const typed = Math.floor((t - from) * 26);
            if (typed > 0) hud(g, one.slice(0, typed) || ' ', x + 6, y + 5 * z, z, '#ffffff', 'left');
            if (two && typed > one.length) hud(g, two.slice(0, typed - one.length), x + 6, y + 14.6 * z, z, '#ffffff', 'left');
            if (!two && typed > one.length + 4) {
              const no = t > 5.5; // it thinks better of it
              hud(g, 'YES', x + 18 * z, y + 14.6 * z, z, no ? '#8a8aa8' : '#ffd93a', 'left');
              hud(g, 'NO', x + 62 * z, y + 14.6 * z, z, no ? '#ffd93a' : '#8a8aa8', 'left');
              g.fillStyle = '#ffd93a';
              g.fill(P(`M${x + (no ? 54 : 10) * z} ${y + 14.6 * z}l${4.6 * z} ${2.7 * z}l${-4.6 * z} ${2.7 * z}Z`));
            }
            g.globalAlpha = 1;
          }
          if (t > 6.2 && t < 7.4) hud(g, `THE ${nameOf(car)} TAKES YOU.`, v.cx, 9 * z, z * 1.5, '#ff5a5a');
        });
      },
    },
  });

  // ---------- the titan ----------
  const legs = (stride) => [-1, 1].flatMap((d) => {
    const q = Math.sin(stride + (d > 0 ? Math.PI : 0));
    const up = Math.max(0, Math.cos(stride + (d > 0 ? Math.PI : 0))) * 6;
    return [...box(steel(), d * 7 - 3, -30, -3 + q * 2, d * 7 + 3, -16 - up, 3 + q * 2), ...box(armour(), d * 7 - 5, -20 - up, -5 + q * 6, d * 7 + 5, -4 - up, 5 + q * 6), ...box(hot(), d * 7 - 6, -5 - up, -6 + q * 6, d * 7 + 6, -up, 9 + q * 6)];
  });
  const pigeon = (t, hurt) => {
    const feather = tex('pigeon', 32, 32, (c) => { const d = c.createLinearGradient(0, 0, 0, 32); d.addColorStop(0, '#6a7490'); d.addColorStop(0.6, '#a8b0c4'); d.addColorStop(1, '#d8dce8'); c.fillStyle = d; c.fillRect(0, 0, 32, 32); c.fillStyle = '#3a4058'; c.fillRect(8, 8, 3, 9); c.fillRect(13, 8, 3, 9); c.fillStyle = '#4ac08a'; c.fillRect(24, 0, 5, 30); c.fillStyle = '#a85ac8'; c.fillRect(27, 0, 3, 30); });
    const flap = Math.sin(t * 9);
    const peck = Math.max(0, Math.sin(t * 5)) * 4;
    const list = [
      ...loft(feather, [[-34, -30, 2, 7], [-24, -28, 7, 9], [-6, -28, 15, 13], [10, -32, 14, 12], [20, -42, 9, 8], [25, -54, 7, 7]]),
      ...loft(plain('#5a6480'), [[17 + peck, -60, 2, 2], [22 + peck, -61, 8, 7], [30 + peck, -60, 7, 6.4], [35 + peck, -59, 3, 3]]),
      ...spin(spike(plain('#f0a03a'), 0, 0, 0, 2.6, 12), 0).map((q) => ({ ...q, p: q.p.map(([x, y, z]) => [35 + peck - y, -58 + x, z]) })),
      ...[6.4, -6.4].map((z) => quad(tex('birdeye', 8, 8, (c) => { c.fillStyle = '#ff7a2a'; c.fillRect(0, 0, 8, 8); c.fillStyle = '#17141f'; c.fillRect(2, 2, 4, 4); c.fillStyle = '#ffffff'; c.fillRect(4, 2, 1, 1); }), [24 + peck, -65, z * 1.12], [30 + peck, -65, z * 1.08], [30 + peck, -59, z * 1.08], [24 + peck, -59, z * 1.12], FULL, true)),
      ...[1, -1].flatMap((d) => [quad(plain('#7a849e'), [12, -36, 11 * d], [-16, -34, 11 * d], [-26, -40 - flap * 26, 40 * d], [4, -44 - flap * 26, 42 * d]), quad(plain('#4a5270'), [4, -44 - flap * 26, 42 * d], [-26, -40 - flap * 26, 40 * d], [-34, -34 - flap * 40, 58 * d], [-10, -40 - flap * 42, 62 * d])]),
      ...[-4, 6].flatMap((x, i) => [...box(plain('#f07a5a'), x - 1.4, -15, -5 + i * 9, x + 1.4, -1, -2.4 + i * 9), ...box(plain('#f07a5a'), x - 3, -2, -6 + i * 9, x + 9, 0, -1.4 + i * 9)]),
    ];
    return hurt ? list.map((q) => ({ ...q, tex: plain('#ffffff'), glow: true })) : list;
  };
  const HITS = [4.9, 5.7, 6.9];
  Object.assign(Moves, {
    'body.titan': {
      length: 10.4,
      side: (v) => (v.cx > v.W * 0.52 ? -1 : 1), // whichever way there's room for a pigeon
      step(car, t, dt, pose) {
        pose.hidden = t > 1 && t < 9.5;
        pose.dx = t < 1 ? (Math.random() - 0.5) * 2 * t : 0;
        const n = HITS.filter((q) => t > q).length;
        if (n !== car.hits) {
          car.hits = n;
          if (n) stage(car, (g, v) => { const fit = Math.min(1, v.H / 100); for (let i = 0; i < (n === 3 ? 6 : 1); i++) blast(car, v, v.cx + this.side(v) * (124 + (n === 3 ? (i - 3) * 14 : 0)) * fit, v.H - (34 + (i % 3) * 16) * fit, n === 3 ? 12 : 9, n === 3 ? 380 : 260); });
        }
        if ((t > 0.8 && t < 1.3) || (t > 9.3 && t < 9.7)) stage(car, (g, v) => { for (let i = 0; i < 2; i++) bit(car, v, v.cx - 13 + (Math.random() - 0.5) * 60, v.H + 8 - Math.random() * 44, { vx: (Math.random() - 0.5) * 160, vy: 40, life: 0.7, art: Styles.puff('retro', v.unit), front: true }); });
      },
      start: (car) => (car.hits = 0),
      under(car, t) {
        stage(car, (g, v) => {
          const dir = this.side(v);
          const rise = pop(between(t, 1, 1.7)) * (1 - ease(between(t, 9.1, 9.6)));
          const last = HITS.filter((q) => t > q).pop();
          const shake = last && t - last < 0.35 ? (0.35 - (t - last)) * 10 : 0;
          show(g, v, 'titan', hold(t, 0.7, 10.4, 0.7), (mid, w) => {
            const it = [];
            it.push(...strew(Math.ceil(w / 60) + 6, w * 3.2, 0, (i) => [i * ((w * 3.2) / (Math.ceil(w / 60) + 6)), -230 - (i % 3) * 50, box(windows(`far${i % 3}`, ['#5a5a98', '#6a5a90', '#4a6a98'][i % 3], '#ffe08a', '#3a3a70'), -34, (-90 - hash(i, 3) * 120) * ease(between(t, 0.2 + (i % 5) * 0.1, 0.9 + (i % 5) * 0.1)), -24, 34, 0, 24)]));
            it.push(...strew(Math.ceil(w / 74) + 3, w * 1.9, 0, (i) => [i * ((w * 1.9) / (Math.ceil(w / 74) + 3)) + 20, -78, box(windows(`near${i % 3}`, ['#c86a5a', '#d8b070', '#6aa0a8'][i % 3], '#fff0a0', '#4a3a50'), -22, (-34 - hash(i, 5) * 44) * ease(between(t, 0.4 + (i % 4) * 0.1, 1.1 + (i % 4) * 0.1)), -16, 22, 0, 16)]));
            // Him. Same machine as the car, standing up.
            const stomp = t > 1.8 && t < 2.8 ? t * 9 : 0;
            const punch = t > 4.2 && t < 6.2 ? Math.max(0, Math.sin((t - 4.2) / 2 * TAU)) : 0;
            const beam = t > 6.3 && t < 7;
            const z = 1.06 * rise;
            if (z > 0.03) {
              const body = [...legs(stomp), ...torso(0, -28), ...arm(-17, -42, 0.2 + (stomp ? Math.sin(stomp) * 0.5 : 0) + punch * 1.4, 0.94), ...arm(17, -42, 0.2 - (stomp ? Math.sin(stomp) * 0.5 : 0) + (t > 5.1 ? punch * 1.4 : 0), 0.94), ...head({ look: dir, mood: 'ok' }, 0, -34.4, 4.6, 1, v.car.look.driver)];
              it.push(...map(spin(body, 0.75 * dir), ([x, y, q]) => [mid + x * z, y * z, q * z]));
            }
            // Rocket fists, one after the other, and then the thing everybody waited for.
            for (const [from, hit, y] of [[4.35, 4.9, -46], [5.15, 5.7, -52]]) if (t > from && t < hit) { const q = between(t, from, hit); it.push(...move([...box(hot(), -6, -5, -5, 6, 5, 5), ...gem(plain('#ffd93a'), -9 * dir, 0, 0, 6, 4, t * 20, true)], mid + dir * (22 + q * 96), y + 6, 8)); }
            if (beam) { const w2 = 2 + Math.sin(between(t, 6.3, 7) * Math.PI) * 1.6; for (const [r, c, z2] of [[w2, '#5affc8', 0], [w2 * 0.45, '#ffffff', 2.2]]) it.push(...box(plain(c), Math.min(mid + dir * 5, mid + dir * 112), -53 - r, 6 + z2, Math.max(mid + dir * 5, mid + dir * 112), -53 + r, 8 + z2).map((q) => ({ ...q, glow: 2 }))); }
            // The boss.
            const come = ease(between(t, 2.4, 3.5));
            if (come > 0 && t < 7.3) {
              const hurt = HITS.some((q) => t > q && t < q + 0.14);
              const back = HITS.reduce((sum, q) => sum + (t > q ? Math.max(0, 0.5 - (t - q)) * 26 : 0), 0);
              const fall = ease(between(t, 6.9, 7.3));
              it.push(...map(pigeon(t, hurt), ([x, y, q]) => [mid + dir * (124 + (1 - come) * (w * 0.6) + back) - dir * x * 0.95, y * 0.95 * (1 - fall) - (1 - come) * 50, q * 0.95 * (1 - fall * 0.5) - 4]));
            }
            return { sky: ['#1a2a6a', '#6a5ac0', '#f0908a', '#ffd8a0'], fog: ['#e8a8a0', 180, 460], floor: { t: street(), size: 90 }, faces: it, look: (Math.random() - 0.5) * shake, tilt: shake * 0.002 };
          });
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          const z = size(v);
          if (t > 3.1 && t < 7.4) {
            const w = Math.min(220, v.W * 0.5) * z;
            const x = Math.max(6, Math.min(v.W - w - 6, v.cx + this.side(v) * 60 * z - w / 2));
            const left = Math.max(0, 1 - HITS.filter((q) => t > q).length / 3) * Math.min(1, (t - 3.1) * 1.4);
            hud(g, 'EXTREMELY LARGE PIGEON', x, 4, z * 0.9, '#ffffff', 'left');
            g.fillStyle = '#17141f';
            g.fillRect(x - 1, 4 + 8 * z, w + 2, 5 * z);
            g.fillStyle = left > 0.5 ? '#ffd93a' : '#ff4a3a';
            g.fillRect(x, 4 + 8 * z + 1, w * left, 5 * z - 2);
          }
          if (t > 1.7 && t < 2.6) hud(g, 'READY?', v.cx, 6 * z, z * 1.8, '#ffd93a');
          if (t > 7.5 && t < 9.4) {
            const k = pop(between(t, 7.5, 7.9));
            hud(g, 'STAGE CLEAR', v.cx, 4 * z, z * 2 * Math.max(0.2, k), '#8cf03c');
            if (t > 8.1) hud(g, 'RANK', v.cx - 62 * z, 26 * z, z * 1.2, '#ffffff');
            if (t > 8.35) hud(g, 'S', v.cx - 36 * z, 22 * z, z * 2.6, '#ffd93a');
          }
        });
      },
    },
  });

  // ---------- the glitched car ----------
  const rainbow = () => tex('disc', 32, 32, (c) => { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const [a, r] = [Math.atan2(y - 15.5, x - 15.5), Math.hypot(y - 15.5, x - 15.5)]; c.fillStyle = r < 2.4 ? '#17141f' : r < 5 ? '#c8ccd8' : `hsl(${((a * 114.6) % 360 + 360) % 360}, 70%, ${66 + (r % 3) * 6}%)`; c.fillRect(x, y, 1, 1); } });
  Object.assign(Moves, {
    'body.glitch': {
      length: 11,
      step(car, t, dt, pose) {
        const beat = Math.floor(t * 6);
        const wild = (t > 0.4 && t < 4.4 ? 1 : 0) + (t > 8.2 && t < 9.4 ? 0.4 : 0);
        pose.dx = wild * (hash(beat, 1) > 0.55 ? (hash(beat, 2) - 0.5) * 46 : 0);
        pose.dy = t > 1.8 && t < 4.4 ? 12 + (hash(beat, 3) > 0.7 ? 10 : 0) : 0;
        pose.spin = t > 2.6 && t < 4.4 ? Math.PI + Math.sin(t * 3) * 0.2 : t > 1.8 && t < 2.6 ? hash(beat, 4) * 0.8 : 0; // it's meant to be the other way up
        pose.sx = wild && hash(beat, 6) > 0.8 ? 1.7 : 1;
        pose.hidden = t > 4.5 && t < 7.9;
      },
      under(car, t) {
        stage(car, (g, v) => {
          const beat = Math.floor(t * 5);
          if (t > 1.4 && t < 4.5) show(g, v, 'broken', between(t, 1.4, 1.7), (mid, w) => ({
            sky: ['#1a1aff', '#1a1aff', '#2affd0'], fog: ['#1a1aff', 220, 520], floor: { t: lost(), size: 46 }, shift: t * 70, tilt: Math.sin(t * 1.3) * 0.08,
            faces: [
              ...strew(Math.ceil(w / 60), w * 1.6, t * 70, (i) => [i * 97, -50 - (i % 4) * 34, spin(box(hash(i, beat) > 0.5 ? junk((i + beat) % 5) : lost(), -12, -30 - (i % 4) * 17, -12, 12, -8 - (i % 4) * 17, 12), t * (0.6 + (i % 5) * 0.3))]),
              ...strew(Math.ceil(w / 110), w * 1.4, t * 30, (i) => [i * 131, -30 - (i % 2) * 26, (() => { // everybody else, arms out, waiting for their animations
                const who = Items.DRIVERS[(i * 5 + 1) % 13].id;
                return [...move(head({ look: 0, mood: 'ok' }, 0, 0, 0, 1.7, who), 0, -30), ...box(plain('#c8c8d8'), -6, -30, -3, 6, -11, 3), ...box(plain('#c8c8d8'), -24, -29, -2, 24, -25, 2), ...box(plain('#8a8aa0'), -5.6, -11, -2.4, -1, 0, 2.4), ...box(plain('#8a8aa0'), 1, -11, -2.4, 5.6, 0, 2.4)];
              })()]),
              ...move(spin(words(['TEX NOT FOUND', 'FROG IS NULL', 'WHERE IS UP'][Math.floor(t * 1.05) % 3], '#ffffff', '#ff2ae0', 2.2, 5), Math.sin(t * 1.1) * 0.35), mid, -68, -20),
            ],
          }));
          if (t > 4.4 && t < 8) { // Disc two
            const on = Math.min(between(t, 4.4, 4.6), 1 - between(t, 7.8, 8));
            show(g, v, 'disc', on, (mid) => ({
              sky: ['#05050c', '#0a0a1c', '#14143a'], floor: { t: checks('boot', '#14143a', '#0c0c26'), size: 40 }, fog: ['#0a0a1c', 90, 240], shift: t * 14,
              faces: move(spin([...drum(rainbow(), plain('#a8acc0'), 0, 0, -0.7, 0.7, 25, t * (t > 6.2 ? 9 : 2.4), 18), ...drum(plain('#17141f'), plain('#c8ccd8'), 0, 0, -0.9, 0.9, 3.4, 0, 8)], Math.sin(t * 1.5) * 0.9), mid - 60, -44 + Math.sin(t * 2) * 2, 0),
            }));
          }
          if (t > 7.8) show(g, v, 'wire', Math.min(between(t, 7.8, 8), 1 - ease(between(t, 9.9, 10.8))), (mid, w) => { // and it all goes back up, edges first
            const up = ease(between(t, 8, 9.3));
            const solid = t > 9.3;
            return {
              sky: solid ? ['#2f8ff0', '#8fd0ff', '#e8f8ff'] : ['#04140c', '#04140c'], floor: { t: solid ? checks('lawn', '#5ac04a', '#44a83a') : plain('#04140c'), size: 30 }, fog: solid ? ['#d8f0ff', 200, 480] : null, wire: solid ? null : [60, 255, 140], shift: t * 20,
              faces: [
                ...Array.from({ length: solid ? 0 : 5 }, (_, i) => quad(plain('#000000'), [-900, 0, 40 - i * 34], [900, 0, 40 - i * 34], [900, 0, 6 - i * 34], [-900, 0, 6 - i * 34])),
                ...Array.from({ length: solid ? 0 : 30 }, (_, i) => quad(plain('#000000'), [i * 54 - 810, 0, 40], [i * 54 - 756, 0, 40], [i * 54 - 756, 0, -130], [i * 54 - 810, 0, -130])),
                ...strew(Math.ceil(w / 50) + 2, w * 1.7, t * 20, (i) => [i * 61, -60 - (i % 3) * 44, map(i % 3 ? [...box(plain('#7a4a2a'), -2.4, -12, -2.4, 2.4, 0, 2.4), ...gem(plain('#2fa04a'), 0, -26, 0, 14, 18)] : [...box(plain('#fff0d0'), -14, -20, -10, 14, 0, 10), ...spike(plain('#e8342f'), 0, -20, 0, 18, 16, 14)], ([x, y, z]) => [x, y * up, z])]),
              ],
            };
          });
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          const z = size(v);
          const beat = Math.floor(t * 6);
          const bad = t < 1.7 ? between(t, 0.2, 1.4) : t < 4.6 ? 0.55 : t > 7.7 && t < 8.4 ? 0.7 : 0;
          if (bad > 0) {
            // Bands of the picture slide out of place, and a few forget what they were showing.
            const { canvas } = g;
            const tall = Math.round((v.H * v.unit));
            const y0 = canvas.height - tall;
            g.save();
            g.setTransform(1, 0, 0, 1, 0, 0);
            g.imageSmoothingEnabled = false;
            for (let i = 0; i < 7; i++) {
              if (hash(i, beat) > bad) continue;
              const y = y0 + Math.floor(hash(i, beat + 1) * tall);
              const h = Math.min(canvas.height - y, Math.max(v.unit * 2, Math.floor(hash(i, beat + 2) * tall * 0.14)));
              const dx = Math.round((hash(i, beat + 3) - 0.5) * 40 * v.unit);
              if (h > 0) g.drawImage(canvas, 0, y, canvas.width, h, dx, y, canvas.width, h);
            }
            g.restore();
            for (let i = 0; i < 16 * bad; i++) {
              const [x, y] = [hash(i, beat + 5) * v.W, hash(i, beat + 6) * v.H];
              const n = 5 + Math.floor(hash(i, beat + 7) * 5) * 4;
              const tile = baked(`glitch.tile.${i % 6}`, 24, 16, Math.min(3, v.unit), (c) => { const t2 = i % 6 ? junk(i % 5) : lost(); const cv = Sprites.canvas(t2.w, t2.h); cv.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(t2.data), t2.w, t2.h), 0, 0); c.imageSmoothingEnabled = false; c.drawImage(cv, 0, 0, 24, 16); });
              const k = tile.k;
              g.drawImage(tile, 9 * k, 9 * k, n * k * 0.7, 5 * k, Math.round(x / 4) * 4, Math.round(y / 4) * 4, n, 5);
            }
          }
          if (t > 4.7 && t < 7.8) {
            const x = Math.max(4, Math.min(v.W - 170 * z, v.cx - 24 * z));
            if (t < 6.1) {
              hud(g, 'PLEASE INSERT', x, 26 * z, z * 1.6, '#ffffff', 'left');
              hud(g, 'FROG DISC 2', x, 42 * z, z * 1.6, '#ffd93a', 'left');
              if (t > 5.4) hud(g, '(TRY BLOWING ON IT)', x, 60 * z, z, '#8a8ac8', 'left');
            } else {
              const q = Math.min(0.99, ease(between(t, 6.2, 7)));
              hud(g, `LOADING ${Math.floor(q * 100)}`, x, 28 * z, z * 1.6, '#ffffff', 'left');
              g.fillStyle = '#e8e8f4';
              g.fillRect(x, 44 * z, 130 * z, 8 * z);
              g.fillStyle = '#14143a';
              g.fillRect(x + z, 45 * z, 128 * z, 6 * z);
              g.fillStyle = '#5affc8';
              for (let i = 0; i < Math.floor(q * 20); i++) g.fillRect(x + (2 + i * 6.3) * z, 46 * z, 5 * z, 4 * z);
              if (t > 7.2) hud(g, 'CLOSE ENOUGH', x, 58 * z, z, '#8cf03c', 'left');
            }
          }
          if (t > 9.4 && t < 10.4) hud(g, 'ALL FIXED', v.cx, 8 * z, z * 1.8, '#8cf03c');
        });
      },
    },
  });

  // ---------- what the legendaries do all the time ----------
  Object.assign(Moves.always, {
    // Runs on something. Best not to ask.
    'body.titan'(car, dt) {
      drip(car, dt, 1.2 + car.speed * 11, (v) => bit(car, v, v.cx - 34, v.H + 2 - Math.random() * 10 - car.y / car.world.S, { vx: car.v * 0.2 - 40, vy: 26, life: 0.8, art: Styles.puff('retro', v.unit) }));
    },
    // Sheds data.
    'body.glitch'(car, dt) {
      drip(car, dt, 2 + car.speed * 14, (v) => {
        const i = Math.floor(Math.random() * 6);
        bit(car, v, Math.round((v.cx - 38 + Math.random() * 20) / 3) * 3, v.H + 4 - Math.floor(Math.random() * 8) * 3 - car.y / car.world.S, { vx: 0, vy: 0, life: 0.35 + Math.random() * 0.4, art: baked(`glitch.crumb.${i}`, 6, 4, v.unit, (c) => { c.fillStyle = ['#ff2ae0', '#2affd0', '#16121c', '#ffffff', '#3a5aff', '#ffe02a'][i]; c.fillRect(0, 0, 3 + (i % 3) * 1.5, 1.6 + (i % 2)); }) });
      });
    },
  });

  if (typeof Sound !== 'undefined') {
    const riff = (t0, gap, notes, type = 'square', vol = 0.022, len = 0.9) => notes.flatMap((f, i) => (f ? [[t0 + i * gap, gap * len, f, f, type, vol]] : []));
    const thud = (t, f = 120) => [t, 0.12, f, 40, 'triangle', 0.1];
    Sound.addBeeps('body.polygon', [
      ...[0.5, 0.98, 1.46].map((t) => [t, 0.18, 440, 440, 'square', 0.04]), [1.94, 0.5, 880, 880, 'square', 0.045],
      ...riff(2, 0.13, [330, 392, 494, 659, 587, 494, 392, 494, 294, 370, 440, 587, 554, 440, 370, 440, 262, 330, 392, 523, 494, 392, 330, 392, 294, 370, 440, 587, 659, 740, 880, 988]),
      ...riff(2, 0.26, [82, 82, 165, 82, 73, 73, 147, 73, 65, 65, 131, 65, 73, 73, 147, 147], 'triangle', 0.075),
      ...[4.75, 4.85, 4.95].map((t, i) => [t, 0.12, 988 + i * 200, 988 + i * 200, 'triangle', 0.045]),
      ...[1319, 1568, 2093].map((f, i) => [6.55 + i * 0.12, 0.4, f, f, 'square', 0.028]),
    ]);
    Sound.addBeeps('body.manor', [
      [0.9, 1.4, 90, 210, 'sawtooth', 0.03], [1.1, 0.5, 340, 260, 'sawtooth', 0.014], [1.7, 0.5, 280, 390, 'sawtooth', 0.014], thud(2.45, 90),
      ...riff(2.7, 0.42, [147, 175, 220, 208, 147, 175, 233, 220], 'triangle', 0.045, 1.8),
      ...Array.from({ length: 34 }, (_, i) => [(i < 20 ? 2.75 : 3.8) + i * 0.045, 0.02, 1100, 1100, 'square', 0.012]),
      [5.5, 0.06, 660, 660, 'square', 0.03],
      ...[0, 0.05, 0.1].map((q, i) => [6.1 + q, 1, [466, 494, 698][i], [440, 466, 659][i], 'sawtooth', 0.026]), [6.1, 1.1, 60, 40, 'sawtooth', 0.07],
    ]);
    Sound.addBeeps('body.titan', [
      [0.9, 0.8, 70, 240, 'sawtooth', 0.06], ...[1.9, 2.25, 2.6].map((t) => thud(t, 130)),
      ...riff(2.8, 0.16, [220, 220, 262, 220, 330, 311, 262, 220, 196, 196, 247, 196, 294, 262, 247, 196, 220, 220, 262, 330, 440, 415, 330, 262]),
      ...riff(2.8, 0.32, [110, 110, 110, 110, 98, 98, 98, 98, 110, 110, 110, 110], 'triangle', 0.07),
      ...[3.2, 3.36, 3.6].map((t) => [t, 0.14, 330, 210, 'triangle', 0.06]), // it's still a pigeon
      ...[4.35, 5.15].map((t) => [t, 0.5, 200, 900, 'sawtooth', 0.03]), thud(4.9, 260), thud(5.7, 260),
      [6.3, 0.65, 1400, 1250, 'sawtooth', 0.035], [6.3, 0.65, 350, 320, 'square', 0.03], [6.9, 0.9, 220, 30, 'sawtooth', 0.1],
      ...riff(7.5, 0.12, [523, 523, 523, 698, 0, 659, 698, 880, 1047], 'square', 0.034, 1.4), [8.7, 0.7, 1047, 1047, 'triangle', 0.045],
    ]);
    Sound.addBeeps('body.glitch', [
      ...Array.from({ length: 26 }, (_, i) => [0.3 + i * 0.16, 0.04 + (i % 3) * 0.03, 200 + ((i * 977) % 1900), 200 + ((i * 431) % 1500), i % 2 ? 'square' : 'sawtooth', 0.016]),
      [1.4, 3, 61, 58, 'square', 0.03], ...[2.2, 2.32, 2.44, 2.56, 2.68].map((t) => [t, 0.09, 523, 523, 'square', 0.022]),
      ...[131, 196, 262, 392].map((f, i) => [4.6 + i * 0.12, 1.6, f, f * 1.004, 'triangle', 0.035]),
      ...Array.from({ length: 16 }, (_, i) => [6.2 + i * 0.05, 0.03, 300 + i * 40, 300 + i * 40, 'square', 0.014]), [7.2, 0.2, 660, 880, 'square', 0.025],
      ...[262, 330, 392, 523, 659, 784, 1047].map((f, i) => [8.1 + i * 0.16, 0.2, f, f, 'triangle', 0.045]), [9.4, 0.8, 1047, 1050, 'square', 0.028], [9.4, 0.8, 1319, 1322, 'square', 0.02],
    ]);
  }
})();
