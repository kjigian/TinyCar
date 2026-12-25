// Scenery for the early 3D cars: an old television, with a different game in it for each one.
// Same rules as the scenes in moreskins.js: 0,0 is the road under the middle of the car, y goes up to -44.
(() => {
  const { P, oval, inside, hash, wrap, TAU, at } = Styles.tools;
  const { STYLES, BODIES, baked, lay } = Styles;
  const { tex, plain, place, quad, three, box, slab, drum, loft, spike, gem, move, spin, card, words, head, ghost, lost, junk, clamp01 } = Styles.retro;

  // ---------- what every game was made of ----------
  const checks = (id, a, b, n = 2) => tex(`checks${id}`, 16, 16, (c) => { c.fillStyle = a; c.fillRect(0, 0, 16, 16); c.fillStyle = b; const q = 16 / n; for (let y = 0; y < n; y++) for (let x = y % 2; x < n; x += 2) c.fillRect(x * q, y * q, q, q); });
  const speckled = (id, base, ...bits) => tex(`speck${id}`, 32, 32, (c) => { c.fillStyle = base; c.fillRect(0, 0, 32, 32); for (let i = 0; i < 90; i++) { c.fillStyle = bits[i % bits.length]; c.fillRect(hash(i, 1) * 31 | 0, hash(i, 2) * 31 | 0, 1 + (i % 3), 1 + (i % 2)); } });
  const bricks = (id, base, line, odd) => tex(`bricks${id}`, 32, 32, (c) => { c.fillStyle = line; c.fillRect(0, 0, 32, 32); for (let y = 0; y < 4; y++) for (let x = -1; x < 4; x++) { c.fillStyle = hash(x + 3, y) > 0.7 ? odd : base; c.fillRect(x * 10 + (y % 2) * 5 + 1, y * 8 + 1, 9, 7); } });
  const palm = () => tex('palm', 32, 40, (c) => { c.fillStyle = '#7a4a2a'; for (let i = 0; i < 26; i++) c.fillRect(15 + Math.round(Math.sin(i * 0.12) * 2), 14 + i, 3, 1); for (const [dx, dy] of [[-14, 4], [-12, -5], [-4, -10], [6, -10], [13, -4], [13, 5]]) for (let i = 0; i < 14; i++) { const q = i / 14; c.fillStyle = i % 3 ? '#1f8a4a' : '#4fc05a'; c.fillRect(16 + dx * q | 0, 13 + dy * q + q * q * 5 | 0, 3, 3); } });
  const windows = (id, wall, on, off) => tex(`windows${id}`, 24, 48, (c) => { c.fillStyle = wall; c.fillRect(0, 0, 24, 48); for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { c.fillStyle = hash(x + id.length, y * 3 + id.charCodeAt(0)) > 0.5 ? on : off; c.fillRect(2 + x * 6, 2 + y * 6, 3, 4); } });
  const deadTree = () => tex('deadtree', 24, 32, (c) => { c.fillStyle = '#1c1630'; c.fillRect(11, 8, 3, 24); for (const [x, y, dx, dy] of [[12, 16, -8, -8], [12, 12, 8, -8], [12, 20, 9, -6], [12, 9, -3, -8], [5, 9, -4, -1], [19, 5, 3, 3]]) for (let i = 0; i < 10; i++) c.fillRect(x + (dx * i) / 10 | 0, y + (dy * i) / 10 | 0, 2, 1); });
  const street = () => tex('street', 32, 32, (c) => { c.fillStyle = '#6a6a80'; c.fillRect(0, 0, 32, 32); c.fillStyle = '#3a3a4c'; c.fillRect(0, 6, 32, 20); c.fillStyle = '#ffffff'; c.fillRect(2, 15, 9, 1); c.fillRect(18, 15, 9, 1); });
  Object.assign(Styles.retro, { street, checks, speckled, bricks, palm, windows, deadTree });
  // Many of something, spread over depth, going past. draw(i) makes it at the origin.
  const strew = (n, span, dist, spot) => { const out = []; for (let i = 0; i < n; i++) { const [x0, z, faces] = spot(i); out.push(...move(faces, wrap(x0 - dist, span) - span / 2, 0, z)); } return out; };
  Styles.retro.strew = strew;

  // ---------- the television ----------
  STYLES.retro.set = (g, s, k, name, { id, draw }) => {
    const VIEW = P('M-33.6 -42.6H33.6V0H-33.6Z');
    g.save();
    g.shadowColor = 'rgba(10, 8, 20, 0.55)';
    g.shadowBlur = 10;
    g.fillStyle = '#17141f';
    g.fill(P('M-38 -46.4H38V0.4H-38Z'));
    g.restore();
    inside(g, VIEW, () => {
      const dist = s.dist;
      const { faces, ...o } = draw(s, dist);
      place(`set.${id}`, faces, { w: 68, h: 43, k, shift: dist, ...o })(g, -34, -43);
      const lines = baked('retro.lines', 68, 44, k, (c) => {
        c.fillStyle = 'rgba(10, 8, 30, 0.16)';
        for (let y = 0; y < 44; y += 1) c.fillRect(0, y, 68, 0.42);
        const v = c.createRadialGradient(34, 20, 16, 34, 20, 44);
        v.addColorStop(0, 'rgba(10, 8, 30, 0)');
        v.addColorStop(1, 'rgba(10, 8, 30, 0.55)');
        c.fillStyle = v;
        c.fillRect(0, 0, 68, 44);
        c.fillStyle = 'rgba(255, 255, 255, 0.12)';
        c.fill(P('M3 2H24L10 40H3Z')); // the living room window
      });
      at(g, -34, -43.4, () => lay(g, lines));
    });
    const shell = baked(`retro.shell.${name}`, 78, 48, k, (c) => {
      c.translate(39, 47);
      const ring = P('M-36 -47H36Q38.6 -47 38.6 -44.4V-1Q38.6 0.8 36.8 0.8H-36.8Q-38.6 0.8 -38.6 -1V-44.4Q-38.6 -47 -36 -47Z M-31.6 -43.4Q-34.4 -43.4 -34.4 -40.6V-3.4Q-34.4 -1.2 -32 -1.2H32Q34.4 -1.2 34.4 -3.4V-40.6Q34.4 -43.4 31.6 -43.4Z');
      const d = c.createLinearGradient(-38, -47, 38, 0);
      d.addColorStop(0, '#8d8a9c'); d.addColorStop(0.5, '#5a576a'); d.addColorStop(1, '#34323f');
      c.fillStyle = d;
      c.fill(ring, 'evenodd');
      c.lineWidth = 0.4; c.strokeStyle = '#17141f'; c.stroke(ring);
      c.imageSmoothingEnabled = false;
      const label = Sprites.text(name.toUpperCase(), '#ffe58a');
      const z = Math.min(0.62, 44 / label.width);
      c.fillStyle = '#17141f';
      c.fillRect(-label.width * z / 2 - 2, -46.4, label.width * z + 4, label.height * z + 1.2);
      c.drawImage(label, -label.width * z / 2, -45.8, label.width * z, label.height * z);
      for (const [x, color] of [[-36.4, '#ff4a4a'], [36.4, '#3a3846']]) { c.fillStyle = color; c.fill(oval(x, -4.4, 0.8)); }
    });
    at(g, -39, -47, () => lay(g, shell));
  };
  const scene = (id, draw) => (BODIES[`body.${id}`].scene = { id, draw });

  // ---------- one game each ----------
  scene('polygon', (s, dist) => ({
    sky: ['#3a1f7a', '#c0408a', '#ff9a4a', '#ffd98a'], fog: ['#ffb870', 120, 300],
    floor: { t: tex('road', 32, 32, (c) => { c.fillStyle = '#c4a060'; c.fillRect(0, 0, 32, 32); c.fillStyle = '#4a4660'; c.fillRect(0, 11, 32, 14); c.fillStyle = '#ffffff'; c.fillRect(0, 11, 32, 1); c.fillRect(0, 24, 32, 1); c.fillStyle = '#ffd93a'; c.fillRect(0, 17, 16, 1); }), size: 64 },
    faces: [
      ...Array.from({ length: 12 }, (_, i) => { const [a, b] = [(i / 12) * TAU, ((i + 1) / 12) * TAU]; return three(plain('#fff3b0'), [100 + Math.cos(a) * 52, -76 + Math.sin(a) * 52, -290], [100, -76, -290], [100 + Math.cos(b) * 52, -76 + Math.sin(b) * 52, -290], 2); }),
      ...strew(5, 900, dist, (i) => [i * 180, -230 - (i % 2) * 30, spike(plain(['#7a4a8a', '#5a3a7a'][i % 2]), 0, 0, 0, 90, 90 + (i % 3) * 30, 30)]),
      ...strew(6, 420, dist, (i) => [i * 70, i % 2 ? -34 : -70, [card(palm(), 0, 0, 0, 30, 38)]]),
      ...strew(2, 420, dist, (i) => [i * 210 + 40, -26, [...box(plain('#e8e8f0'), -1.4, -34, -1, 1.4, 0, 1), ...box(checks('flag', '#ffffff', '#17141f', 4), -1.4, -34, -60, 1.4, -26, 1)]]),
    ],
  }));

  scene('blockykart', (s, dist) => ({
    sky: ['#2f8ff0', '#8fd0ff', '#e8f8ff'], fog: ['#d8f0ff', 130, 300], floor: { t: checks('lawn', '#5ac04a', '#44a83a'), size: 26 },
    faces: [
      ...strew(5, 700, dist, (i) => [i * 140, -190 - (i % 2) * 40, loft(checks('hill', '#6fd05a', '#58b848', 4), [[-60, 0, 0.1, 0.1], [-34, 0, 26, 20], [0, 0, 38 + (i % 3) * 8, 26], [34, 0, 26, 20], [60, 0, 0.1, 0.1]])]),
      ...strew(2, 480, dist, (i) => [i * 240 + 60, -90, [...slab(plain('#fff0d0'), plain('#e0c8a0'), [[-7, 0], [-4.4, -34], [4.4, -34], [7, 0]], -6, 6), ...spike(plain('#e8342f'), 0, -34, 0, 7, 12), ...[0, 1, 2, 3].flatMap((n) => { const a = s.time * 0.9 + (n / 4) * TAU; const [c, d] = [Math.cos(a), Math.sin(a)]; return [quad(checks('sail', '#ffffff', '#ffd0d0', 4), [d * 2, -34 - c * 2, 8], [d * 24, -34 - c * 24, 8], [d * 24 + c * 6, -34 - c * 24 + d * 6, 8], [d * 2 + c * 6, -34 - c * 2 + d * 6, 8])]; })]]),
      ...strew(8, 320, dist, (i) => [i * 40, i % 2 ? -24 : -52, i % 4 === 2 ? gem(plain('#ffd93a'), 0, -11, 0, 4, 6, s.time * 3 + i, true) : i % 4 === 0 ? box(tex('hay', 16, 16, (c) => { c.fillStyle = '#e8b84a'; c.fillRect(0, 0, 16, 16); c.fillStyle = '#c08a2a'; for (let n = 0; n < 9; n++) c.fillRect(hash(n, 1) * 13 | 0, hash(n, 2) * 15 | 0, 4, 1); }), -6, -9, -5, 6, 0, 5) : [...box(plain('#7a4a2a'), -1.4, -7, -1.4, 1.4, 0, 1.4), ...gem(plain('#2fa04a'), 0, -15, 0, 8, 10)]]),
    ],
  }));

  scene('lowdolphin', (s, dist) => ({
    sky: ['#8ff0f0', '#2fb0d8', '#1470b8', '#0f4f98'], fog: ['#1f80b8', 70, 230], floor: { t: speckled('sand', '#c8c890', '#e8e8b0', '#a0a878', '#8fc0b0'), size: 50 },
    faces: [
      ...strew(6, 480, dist, (i) => [i * 80, -120 - (i % 2) * 40, slab(bricks('sunk', '#7aa8b0', '#4a7a90', '#94c0c0'), plain('#5a8a98'), [[-8, 0], [-8, -44 - (i % 3) * 16], [8, -44 - (i % 3) * 16], [8, 0]], -8, 8)]),
      ...strew(7, 300, dist, (i) => [i * 43, i % 2 ? -26 : -60, i % 3 ? Array.from({ length: 5 }, (_, n) => { const a = (n / 5) * TAU; return three(plain(n % 2 ? '#ff6a8a' : '#e0407a'), [Math.cos(a) * 2, 0, Math.sin(a) * 2], [Math.cos(a) * 9, -14 - n * 2, Math.sin(a) * 9], [Math.cos(a + 0.9) * 2, 0, Math.sin(a + 0.9) * 2]); }) : spike(plain('#5af0e0'), 0, 0, 0, 5, 20)]),
      ...Array.from({ length: 6 }, (_, i) => { const x = wrap(s.time * (8 + i * 2) * (i % 2 ? 1 : -1) - dist * 0.7 + i * 47, 190) - 95; const [y, d] = [-18 - i * 6 + Math.sin(s.time * 2 + i) * 2, i % 2 ? 1 : -1]; const t = plain(['#ffd93a', '#ff8a3a', '#ff5a8a'][i % 3]); return move([three(t, [-5 * d, 0, 0], [0, -3, 0], [5 * d, 0, 0], true), three(t, [-5 * d, 0, 0], [0, 3, 0], [5 * d, 0, 0], true), three(t, [-4 * d, 0, 0], [-9 * d, -3 + Math.sin(s.time * 9 + i), 0], [-9 * d, 3, 0], true)], x, y, -30 - i * 9); }).flat(),
      ...Array.from({ length: 9 }, (_, i) => gem(plain('#e8ffff'), wrap(i * 31 - dist, 110) - 55, -wrap(s.time * 14 + i * 13, 52), -8 - i * 4, 1.2, 1.4, 0, true)).flat(),
    ],
  }));

  scene('lowtank', (s, dist) => ({
    sky: ['#4a78a8', '#a8b8b0', '#f0d8a0'], fog: ['#e8cc98', 100, 270], floor: { t: speckled('desert', '#d8b070', '#e8c488', '#c49a5a', '#b88a4a'), size: 60 },
    faces: [
      ...strew(5, 700, dist, (i) => [i * 140, -210, spike(plain(['#b8844a', '#a87440'][i % 2]), 0, 0, 0, 74, 50 + (i % 3) * 22, 40)]),
      ...strew(2, 440, dist, (i) => [i * 220, -84, [...box(plain('#8a8a78'), -14, -14, -10, 14, 0, 10, plain('#8a8a78'), windows('bunker', '#8a8a78', '#3a3a34', '#8a8a78')), ...box(plain('#6a6a5c'), -1.6, -26, -1.6, 1.6, -14, 1.6), ...spin(Array.from({ length: 8 }, (_, n) => { const [a, b] = [(n / 8) * TAU, ((n + 1) / 8) * TAU]; return three(plain(n % 2 ? '#d8d8cc' : '#b8b8a8'), [Math.cos(a) * 11, -30 + Math.sin(a) * 9, 5], [0, -30, 0], [Math.cos(b) * 11, -30 + Math.sin(b) * 9, 5]); }), s.time * 0.9)]]),
      ...strew(7, 320, dist, (i) => [i * 46, i % 2 ? -26 : -50, i % 3 ? [...box(tex('crate', 16, 16, (c) => { c.fillStyle = '#9a6a3a'; c.fillRect(0, 0, 16, 16); c.fillStyle = '#6a4422'; c.fillRect(0, 0, 16, 2); c.fillRect(0, 14, 16, 2); c.fillRect(0, 0, 2, 16); c.fillRect(14, 0, 2, 16); for (let n = 0; n < 16; n++) c.fillRect(n, n, 2, 1); }), -6, -12, -6, 6, 0, 6), ...(i % 2 ? [] : box(plain('#7a5230'), -4, -20, -4, 4, -12, 4))] : [...box(plain('#3f8a4a'), -2, -18, -2, 2, 0, 2), ...box(plain('#3f8a4a'), 2, -11, -1.4, 7, -8, 1.4), ...box(plain('#3f8a4a'), 5, -15, -1.4, 7, -10, 1.4), ...box(plain('#3f8a4a'), -7, -14, -1.4, -2, -11, 1.4)]]),
    ],
  }));

  const torch = (s, i) => gem(plain(Math.sin(s.time * 11 + i * 2) > 0 ? '#ffb03a' : '#ffe04a'), 0, 0, 0, 1.8, 3.4 + Math.sin(s.time * 13 + i) * 0.8, s.time * 5, true);
  scene('mimic', (s, dist) => ({
    sky: ['#120c1a', '#1c1426', '#1c1426'], fog: ['#120c1a', 66, 190], floor: { t: bricks('flags', '#6a6078', '#3a3248', '#7a7088'), size: 36 },
    faces: [
      ...strew(6, 360, dist, (i) => [i * 60, -52, [quad(bricks('dungeon', '#7a6a80', '#40364c', '#8c7a8c'), [-30.5, -60, 0], [30.5, -60, 0], [30.5, 0, 0], [-30.5, 0, 0], [[0, 0], [1, 0], [1, 1], [0, 1]])]]),
      ...strew(4, 360, dist, (i) => [i * 90 + 30, -46, [...box(bricks('pillar', '#94849a', '#50465e', '#a898a8'), -6, -60, -5, 6, 0, 5)]]),
      ...strew(4, 360, dist, (i) => [i * 90 + 74, -47, [...box(plain('#5a4030'), -0.8, -26, 0, 0.8, -18, 3), ...move(torch(s, i), 0, -29, 3)]]),
      ...strew(5, 250, dist, (i) => [i * 50, -22, i % 2 ? [...drum(plain('#8a5a30'), plain('#6a4020'), 0, -5, -5, 5, 5), ...move(drum(plain('#8a5a30'), plain('#6a4020'), 0, -5, -5, 5, 5), 10)] : [...box(plain('#e8e0d0'), -3, -5.4, -3, 3, 0, 3, plain('#e8e0d0'), tex('skull', 8, 8, (c) => { c.fillStyle = '#e8e0d0'; c.fillRect(0, 0, 8, 8); c.fillStyle = '#1c1426'; c.fillRect(1, 2, 2, 3); c.fillRect(5, 2, 2, 3); for (const x of [1, 3, 5]) c.fillRect(x, 6, 1, 2); }))]]),
      ...strew(3, 230, dist, (i) => [i * 77 + 20, -34, gem(plain(['#5affa0', '#ff5a7a', '#5ac8ff'][i]), 0, -26 + Math.sin(s.time * 2 + i) * 2, 0, 3, 5, s.time * 2.4, true)]),
    ],
  }));

  scene('manor', (s, dist) => ({
    sky: ['#0c0a1c', '#241c44', '#54487a'], fog: ['#54487a', 44, 170], floor: { t: speckled('grave', '#3a4438', '#2a342c', '#4a5644', '#283028'), size: 40 },
    faces: [
      ...Array.from({ length: 10 }, (_, i) => { const [a, b] = [(i / 10) * TAU, ((i + 1) / 10) * TAU]; return three(plain('#f4f0d0'), [-46 + Math.cos(a) * 20, -58 + Math.sin(a) * 20, -160], [-46, -58, -160], [-46 + Math.cos(b) * 20, -58 + Math.sin(b) * 20, -160], 2); }),
      ...strew(6, 380, dist, (i) => [i * 63, -60 - (i % 2) * 26, [card(deadTree(), 0, 0, 0, 34, 46)]]),
      ...strew(8, 300, dist, (i) => [i * 38, i % 2 ? -22 : -44, i % 4 === 1 ? [...box(plain('#5a5a6c'), -1.2, -15, -1.2, 1.2, 0, 1.2), ...box(plain('#5a5a6c'), -5, -12, -1.2, 5, -9.6, 1.2)] : slab(tex('stone', 10, 14, (c) => { c.fillStyle = '#7a7a90'; c.fillRect(0, 0, 10, 14); c.fillStyle = '#4a4a5c'; c.fillRect(2, 4, 6, 1); c.fillRect(2, 6, 6, 1); c.fillRect(3, 8, 4, 1); }), plain('#5a5a6c'), [[-4.6, 0], [-4.6, -9], [-2.4, -12], [2.4, -12], [4.6, -9], [4.6, 0]], -1.4, 1.4)]),
      ...Array.from({ length: 3 }, (_, i) => { const t = s.time * 0.5 + i * 2.1; return card(ghost(), wrap(i * 50 + s.time * 7 - dist * 0.8, 130) - 65, -10 + Math.sin(t * 3) * 3, -20 - i * 14, 9, 11, true); }),
    ],
  }));

  scene('titan', (s, dist) => ({
    sky: ['#1a2a6a', '#5a6ac0', '#f0a8a0', '#ffe0b0'], fog: ['#e8b0a8', 110, 280], floor: { t: street(), size: 54 },
    faces: [
      ...strew(9, 720, dist, (i) => [i * 80, -190 - (i % 2) * 34, box(windows(`far${i % 3}`, ['#5a5a98', '#6a5a90', '#4a6a98'][i % 3], '#ffe08a', '#3a3a70'), -24, -70 - hash(i, 3) * 70, -18, 24, 0, 18)]),
      ...strew(6, 420, dist, (i) => [i * 70, -72, box(windows(`near${i % 3}`, ['#c86a5a', '#d8b070', '#6aa0a8'][i % 3], '#fff0a0', '#4a3a50'), -18, -34 - hash(i, 5) * 30, -14, 18, 0, 14)]),
      ...strew(6, 300, dist, (i) => [i * 50, -25, i % 2 ? [...box(plain('#3a3a4c'), -0.7, -20, -0.7, 0.7, 0, 0.7), ...box(plain('#ffe58a'), -0.7, -21, -0.7, 5, -19.4, 0.7)] : [...box(plain(['#e8c03a', '#3a8ad8', '#e84a4a'][i % 3]), -7, -5, -4, 7, -1, 4), ...box(plain('#a8d8f0'), -4, -8.4, -3.4, 3, -5, 3.4)]]),
      ...Array.from({ length: 2 }, (_, i) => { const x = wrap(s.time * 13 + i * 90 - dist * 0.4, 200) - 100; return move([...box(plain('#e8e8f4'), -8, -2, -2, 8, 2, 2), ...box(plain('#e84a4a'), -9, -6, -0.5, -5, -1, 0.5), ...box(plain('#c8c8d8'), -2, -0.5, -9, 3, 0.5, 9)], x, -48 - i * 9, -70); }).flat(),
    ],
  }));

  scene('glitch', (s, dist) => {
    const beat = Math.floor(s.time * 5);
    return {
      sky: hash(Math.floor(s.time / 2.3), 4) > 0.6 ? ['#16121c', '#16121c', '#2affd0'] : ['#1a1aff', '#1a1aff', '#2a2aff'], fog: ['#1a1aff', 150, 330], floor: { t: lost(), size: 34 },
      faces: [
        ...strew(5, 420, dist, (i) => [i * 84, -80 - (i % 2) * 30, move([card(hash(i, beat) > 0.85 ? junk(i) : palm(), 0, 0, 0, 30, 38)], 0, i % 2 ? -26 : 0).map((q) => (i % 3 === 1 ? { ...q, p: [q.p[2], q.p[3], q.p[0], q.p[1]] } : q))]),
        ...strew(6, 330, dist, (i) => [i * 55, -34 - (i % 3) * 16, spin(box(i % 2 ? junk((i + beat) % 5) : lost(), -7, -18 - (i % 3) * 9, -7, 7, -6 - (i % 3) * 9, 7), s.time * (0.5 + i * 0.2))]),
        ...move(words('TEX NOT FOUND', '#ffffff', '#ff2ae0', 1, 2), Math.sin(s.time * 0.7) * 12, -34, -30),
        ...strew(2, 300, dist, (i) => [i * 150 + 40, -26, move(head({ look: 0, mood: 'ok' }, 0, 0, 0, 1.6, ['frog', 'cat'][i]), 0, i ? 4 : -4)]),
        ...strew(1, 380, dist, () => [90, -60, [quad(plain('#17141f'), [-9, -30, 0], [9, -30, 0], [9, 0, 0], [-9, 0, 0]), quad(plain('#ffffff'), [6, -15, 0.4], [7, -15, 0.4], [7, -13, 0.4], [6, -13, 0.4], [[0, 0], [1, 0], [1, 1], [0, 1]], 2)]]), // a door. It isn't attached to anything
      ],
    };
  });
})();
