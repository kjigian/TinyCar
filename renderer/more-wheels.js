// Sixty-two more wheels. wheel(id, size, color(u, v, d, a, x, y), options, habit)
// u and v turn with the wheel, d is the distance from the middle, a the angle, x and y stay put.
(() => {
  const { wheel, rows, tint, ART, BITS } = More;
  const { sin, cos, abs, hypot, floor, round, PI } = Math;
  const near = (u, v, list, r) => list.some(([a, b]) => hypot(u - a, v - b) < r);
  const ringOf = (n, r, off = 0) => Array.from({ length: n }, (_, i) => [cos((i / n) * PI * 2 + off) * r, sin((i / n) * PI * 2 + off) * r]);
  const wedge = (a, n) => floor(((a + PI * 8) / (PI * 2)) * n) % n;
  const crumbs = (gap, ...colors) => ({ gap, colors: colors.map(tint) });
  const W = { whole: true };

  // ==================== common ====================
  const rim = (id, main, light) => wheel(id, 11, (u, v, d, a) => (d > 4.2 ? 'k' : d < 0.8 ? 'k' : d * abs(sin(a * 3)) < 1.35 ? light : main));
  rim('chrome', 'S', 'w');
  rim('redrims', 'd', 'r');
  rim('goldrims', 'Y', 'h');
  const citrus = (id, skin, flesh, pith) => wheel(id, 9, (u, v, d, a) => (d > 3.8 ? skin : d > 3 || d < 0.6 || abs(sin(a * 3)) < 0.28 ? pith : flesh), {}, crumbs(170, flesh));
  citrus('lemon', 'Y', 'y', 'h');
  wheel('kiwi', 9, (u, v, d, a) => (d > 3.8 ? 'n' : d < 1 ? 'e' : abs(d - 1.9) < 0.6 && sin(a * 6) > 0.1 ? 'k' : d > 3 ? 'G' : 'g'));
  wheel('tomato', 9, (u, v, d, a) => (d > 3.7 ? 'd' : d < 0.8 || abs(sin(a * 1.5)) < 0.22 ? 'R' : near(u, v, ringOf(3, 2.1), 1.1) ? 'y' : 'r'), W, crumbs(120, 'r', 'y'));
  wheel('cucumber', 9, (u, v, d, a) => (d > 3.8 ? 'G' : d > 2.9 ? 'g' : near(u, v, ringOf(5, 1.8), 0.6) ? 'e' : '#d3f2b0'));
  wheel('egg', 11, (u, v, d) => (d > 4.8 ? null : hypot(u - 0.6, v) < 2 ? (hypot(u - 0.1, v + 0.8) < 0.8 ? 'h' : 'y') : d > 4 && sin(u * 2 + v) > 0.4 ? 't' : d > 4.2 ? 's' : 'w'), W);
  wheel('waffle', 9, (u, v, d) => (d > 3.8 ? 'T' : abs(u % 2) < 0.7 || abs(v % 2) < 0.7 ? 't' : 'n'), { snap: 8 }, crumbs(150, 't', 'n'));
  wheel('bagel', 9, (u, v, d, a) => (d < 1.2 ? null : d > 3.8 ? 'n' : d < 1.9 ? 'l' : near(u, v, ringOf(7, 2.8), 0.55) ? 'e' : 'T'), W, crumbs(150, 'e', 'T'));
  wheel('log', 9, (u, v, d) => (d > 3.7 ? 'D' : floor(hypot(u - 0.3, v) + 0.2) % 2 ? 't' : 'l'), W);
  wheel('bottlecap', 11, (u, v, d, a) => (d > (sin(a * 9) > 0 ? 5.2 : 4.2) ? null : d > 3.7 ? 's' : near(u, v, [[-1, -1], [1, 1], [0, 0]], 0.9) ? 'w' : 'r'), W);
  wheel('cd', 9, (u, v, d, a) => (d < 0.8 ? null : d < 1.6 ? 's' : d > 3.9 ? 'S' : ['#e8eaf6', 'c', '#e8eaf6', 'p', '#e8eaf6', '#a8f0d8'][wedge(a, 6)]));
  wheel('baseball', 9, (u, v, d) => (d > 3.9 ? 's' : abs(hypot(u - 4.4, v) - 2.8) < 0.5 || abs(hypot(u + 4.4, v) - 2.8) < 0.5 ? 'r' : 'w'), { snap: 8 }, { gap: 1e9, bounce: 0.45 });
  wheel('basketball', 11, (u, v, d) => (d > 4.8 ? 'D' : abs(u) < 0.5 || abs(v) < 0.5 || abs(hypot(u - 6, v) - 3.6) < 0.5 || abs(hypot(u + 6, v) - 3.6) < 0.5 ? 'D' : 'o'), { snap: 8 }, { gap: 1e9, bounce: 0.78 });
  wheel('soccer', 11, (u, v, d) => (d > 4.8 ? 'S' : d < 1.5 || near(u, v, ringOf(5, 4.4), 1.3) ? 'k' : 'w'), W, { gap: 1e9, bounce: 0.6 });
  wheel('golf', 9, (u, v, d) => (d > 3.9 ? 's' : near(u, v, [[0, 0], ...ringOf(6, 2.4)], 0.62) ? 's' : 'w'), {}, { gap: 1e9, bounce: 0.8 });
  wheel('bowling', 11, (u, v, d, a, x, y) => (d > 4.8 ? 'k' : near(u, v, [[1.4, -1], [2.4, 0.6], [0.4, 0.8]], 0.7) ? 'k' : x < 4 && y < 4 ? 'v' : 'V'), W);
  wheel('eightball', 9, (u, v, d) => (d > 2.3 ? 'k' : hypot(u, v) < 0.6 || (abs(u) < 1 && abs(abs(v) - 1.3) < 0.4) ? 'k' : 'w'), W);
  wheel('target', 9, (u, v, d, a, x) => (d > 3.6 ? 'r' : d > 2.6 ? 'w' : d > 1.4 ? 'r' : d > 0.7 ? 'w' : 'r'));
  wheel('daisy', 11, (u, v, d, a) => (d > (cos(a * 7) > -0.3 ? 5.3 : 3.3) ? null : d < 2 ? 'y' : d < 2.6 ? 'Y' : d > 4.5 ? 's' : 'w'), W, crumbs(180, 'w'));
  // A real checkerboard, swapping its colors each eighth of a turn. Checked rings and wedges make crosses, bent and straight.
  wheel('checkers', 11, (u, v, d, a, x, y) => (d > 4.6 ? 'k' : (floor((abs(x - 5) + 1) / 2) + floor((abs(y - 5) + 1) / 2) + round((Math.atan2(y - 5, x - 5) - a) / (PI / 4))) % 2 ? 'k' : 'w'), { snap: 8 });
  wheel('poker', 9, (u, v, d, a) => (d > 2.9 ? (cos(a * 4) > 0.3 ? 'w' : 'B') : d > 2.2 ? 'w' : 'b'), { snap: 8 });
  wheel('plate', 11, (u, v, d, a) => (d > 4.8 ? 's' : abs(d - 3.6) < 0.6 ? (sin(a * 6) > 0 ? 'b' : 'c') : d < 2.6 && d > 2 ? 's' : 'w'));
  wheel('onion', 9, (u, v, d) => (d > 3.8 ? 'P' : d > 2.9 ? 'w' : d > 2.1 ? '#d9a8e0' : d > 1.2 ? 'w' : '#d9a8e0'));
  wheel('smiley', 9, (u, v, d) => (d > 3.9 ? 'k' : (abs(abs(u) - 1.3) < 0.5 && v < -0.4 && v > -2) || (abs(d - 2.4) < 0.5 && v > 0.8) ? 'k' : 'y'), W);
  wheel('ladybird', 9, (u, v, d) => (d > 3.9 || u > 2.3 || abs(v) < 0.4 ? 'k' : near(u, v, [[0.8, 1.7], [0.8, -1.7], [-1.6, 1.6], [-1.6, -1.6]], 0.8) ? 'k' : 'r'), W);
  wheel('sushi', 9, (u, v, d) => (d > 3.4 ? '#1f4a3a' : d < 1 ? '#ff7a52' : d < 1.7 ? 'g' : (round(u) + round(v)) % 3 ? 'w' : 'e'), W, crumbs(150, 'w', '#1f4a3a'));

  // ==================== uncommon ====================
  wheel('compass', 11, (u, v, d, a) => (d > 4.7 ? 'Y' : d > 4 ? 'y' : abs(v) < 0.9 - abs(u) * 0.22 && abs(u) < 3.6 ? (u > 0 ? 'r' : 'S') : d > 3 && abs(sin(a * 2)) < 0.25 ? 'k' : 'e'), W);
  wheel('roulette', 11, (u, v, d, a) => (d > 4.8 ? 'N' : d > 2.6 ? (near(u, v, [[3.6, 0]], 0.8) ? 'w' : ['r', 'k', 'r', 'k', 'r', 'k', 'g', 'k'][wedge(a + PI / 8, 8)]) : d > 1.8 ? 'y' : 'n'), { ...W, snap: 8 });
  wheel('pumpkin', 11, (u, v, d, a, x, y) => (d > 4.9 ? 'O' : (abs(abs(u) - 1.7) < 0.8 && abs(v + 1.2) < 0.7) || (v > 0.8 && v < 2.3 && abs(u) < 3 && (round(u) % 2 || v > 1.6)) ? 'h' : abs(sin(u * 1.1)) > 0.95 ? 'O' : 'o'), W, crumbs(160, 'o', 'O'));
  wheel('catface', 11, (u, v, d) => (v < -2 && abs(abs(u) - 3) < 1.2 ? 'k' : d > 4.6 ? null : d > 4 ? 'k' : abs(abs(u) - 1.6) < 0.7 && abs(v + 0.6) < 0.8 ? 'y' : hypot(u, v - 1) < 0.6 ? 'p' : 'K'), W, { gap: 260, bit: () => ({ y: 0, life: 1.8, art: rows('k.k', '...', 'kkk', 'kkk') }) });
  wheel('studded', 11, (u, v, d, a) => (d > 4 ? (cos(a * 8) > 0.5 ? 's' : d > 4.4 ? null : 'k') : d > 2.6 ? 'k' : d > 1.8 ? 'S' : 'r'), { snap: 16 }, { gap: 45, bit: () => ({ y: 1, vy: 60, vx: -90, fall: 500, life: 0.35, color: '#ffd23f' }) });
  wheel('bike', 13, (u, v, d, a) => (d > 5.7 ? 'k' : d > 4.9 ? 's' : d < 0.9 ? 'S' : abs(sin(a * 4)) < 0.2 ? 'S' : near(u, v, [[3.2, 1.2]], 1) ? 'o' : null), W);
  wheel('cheese', 9, (u, v, d) => (d > 3.9 ? 'r' : d > 3.2 ? 'Y' : near(u, v, [[1.4, 1], [-1.2, 1.4], [-0.4, -1.6]], 0.85) ? 'Y' : u > 1 && abs(v + 1) < 0.9 ? null : 'y'), W, crumbs(110, 'y'));
  wheel('radar', 11, (u, v, d, a) => { const q = ((a + PI * 8) % (PI * 2)) / (PI * 2); return d > 4.7 ? 'k' : near(u, v, [[-1.4, -2]], 0.7) ? 'w' : q < 0.08 ? 'L' : q > 0.8 ? 'g' : q > 0.6 ? 'G' : abs(d - 2.6) < 0.4 ? 'G' : '#173a22'; }, W);
  wheel('turtleshell', 11, (u, v, d, a) => (d > 4.8 ? 'k' : d > 4.1 ? 'e' : d < 1.5 ? 'L' : d < 2.2 || abs(sin(a * 3)) < 0.22 ? 'G' : 'g'), {});
  wheel('hypno', 11, (u, v, d, a) => (d > 4.9 ? 'k' : sin(a + d * 1.9) > 0 ? 'k' : 'w'), W);
  wheel('moon', 11, (u, v, d) => (d > 4.8 ? 'S' : near(u, v, [[1.6, 1.4], [-2, 0.4], [0.2, -2.4], [2.8, -1.2]], 1) ? 'S' : near(u, v, [[-1, 2.6]], 0.7) ? 'S' : 's'), W, crumbs(90, 's', 'S'));
  wheel('helm', 13, (u, v, d, a) => (d > 4.6 ? (abs(sin(a * 4)) < 0.24 ? 'N' : null) : d > 3.2 ? 'n' : d < 1.1 ? 'y' : abs(sin(a * 4)) < 0.34 ? 'T' : null), { snap: 16 });
  wheel('reel', 11, (u, v, d) => (d > 4.8 ? 'k' : near(u, v, ringOf(5, 2.8), 1.1) ? null : d < 0.8 ? 'k' : 's'), W, { gap: 50, bit: () => ({ y: 0, vy: 0, life: 1.8, art: rows('kkkk', 'kwkw') }) });
  wheel('lilypad', 11, (u, v, d, a) => (u > 0.6 && abs(v) < u * 0.45 ? null : d > 4.8 ? 'G' : near(u, v, [[-1.6, 1]], 1.2) ? (near(u, v, [[-1.6, 1]], 0.5) ? 'y' : 'p') : abs(sin(a * 4)) < 0.14 ? 'L' : 'g'), W);
  wheel('hedgehog', 11, (u, v, d, a) => (d > (sin(a * 7) > 0 ? 5.3 : 4) ? null : d > 3 ? 'D' : near(u, v, [[1.4, -0.4]], 0.5) ? 'k' : near(u, v, [[2.4, 0.8]], 0.6) ? 'k' : 'l'), W);
  wheel('pie', 11, (u, v, d, a) => (d > 4 ? (sin(a * 8) > 0 ? 't' : 'T') : abs((u + v) % 2.6) < 0.7 || abs((u - v) % 2.6) < 0.7 ? 't' : 'd'), { snap: 8 }, crumbs(130, 't', 'd'));
  wheel('palette', 11, (u, v, d) => (near(u, v, [[2.6, 0.4]], 1.1) ? null : d > 4.8 ? 'n' : near(u, v, [[-2.8, 0]], 0.9) ? 'r' : near(u, v, [[-1.6, 2.4]], 0.9) ? 'b' : near(u, v, [[-1.4, -2.4]], 0.9) ? 'y' : near(u, v, [[1, 3]], 0.9) ? 'g' : 't'), W, { gap: 28, bit: () => ({ y: 0, vy: 0, life: 1.7, size: 1, color: tint(['r', 'b', 'y', 'g'][floor(Math.random() * 4)]) }) });
  wheel('snailshell', 11, (u, v, d, a) => (d > 4.8 ? 'D' : ((d * 1.2 - (a + PI) * 0.75) % 2.4 + 2.4) % 2.4 < 0.9 ? 'n' : 'l'), W);
  wheel('fan', 11, (u, v, d, a) => (d > 4.7 ? 'S' : d < 1 ? 'k' : sin(a * 3) > -0.1 ? '#8ab4f0' : null), W, { gap: 90, bit: () => ({ y: 6, vx: -160, life: 0.4, size: 1, color: '#dcf4fc' }) });
  wheel('lantern', 11, (u, v, d, a, x, y) => (d > 4.8 ? 'd' : y < 2 || y > 8 ? 'Y' : d < 2 ? 'h' : abs(sin(u * 1.3)) > 0.92 ? 'd' : 'r'), W, { gap: 120, bit: () => ({ y: 6, vy: 30, life: 1, art: Sprites.glow }) });

  // ==================== rare ====================
  wheel('bubble', 13, (u, v, d, a, x, y) => (d > 5.7 ? 'c' : d > 4.9 && sin(a * 2) > 0 ? 'p' : hypot(x - 4, y - 3.6) < 1.5 ? 'w' : 'rgba(200, 238, 252, 0.4)'), { r: 6 }, { gap: 70, bit: () => ({ y: 6, vy: 40, life: 1.4, art: BITS.bubble }) });
  wheel('portal', 13, (u, v, d, a) => (d > 5.8 ? 'o' : d > 4.8 ? 'y' : sin(a + d * 1.7) > 0.1 ? 'V' : d < 1.4 ? 'w' : '#241a4a'), { ...W, r: 5 }, { gap: 45, bit: () => ({ y: 8 + Math.random() * 14, vx: 40, life: 0.5, size: 1, color: tint(Math.random() < 0.5 ? 'o' : 'v') }) });
  wheel('magma', 11, (u, v, d, a) => (abs(sin(a * 2.5 + d)) < 0.3 || d < 1.3 ? (d < 2.4 ? 'y' : 'o') : d > 4.8 ? 'k' : 'K'), W, { gap: 34, bit: () => ({ y: 0, vy: 30 + Math.random() * 60, fall: 160, life: 0.7, size: 2, grow: -1, color: tint(['o', 'y', 'r'][floor(Math.random() * 3)]) }) });
  wheel('ice', 11, (u, v, d, a) => (d > 4.8 ? 'c' : abs(sin(a * 3)) < 0.2 || (abs(d - 3) < 0.5 && abs(sin(a * 3)) < 0.6) ? 'w' : 'C'), {}, { gap: 30, bit: () => ({ y: 0, vy: 0, life: 1.6, color: '#bfe6f7', size: 1 }) });
  wheel('neon', 11, (u, v, d, a) => (d > 4.7 ? 'k' : d > 3.7 ? 'i' : d > 3 ? 'k' : d > 2 ? '#ff4fd8' : d < 0.9 ? 'w' : abs(sin(a * 2)) < 0.4 ? 'i' : 'k'), {}, { gap: 14, bit: () => ({ y: 0, vy: 0, life: 0.5, size: 1, color: Math.random() < 0.5 ? '#59e3ff' : '#ff4fd8' }) });
  wheel('pinwheel', 13, (u, v, d, a) => { const q = (((a + PI * 8) / (PI * 2)) * 5) % 1; return d < 1 ? 'w' : d > 6 - q * 3 ? null : ['r', 'y', 'b', 'g', 'p'][wedge(a, 5)]; }, { ...W, r: 5 }, { gap: 80, bit: () => ({ y: 10, vx: -120, vy: 20, life: 0.6, size: 1, color: tint(['r', 'y', 'b', 'g'][floor(Math.random() * 4)]) }) });
  wheel('kaleido', 13, (u, v, d, a) => { const q = abs(((a / (PI / 3)) % 1 + 1) % 1 - 0.5) * 2; return d > 5.8 ? 'k' : ['v', 'i', 'p', 'y', 'm', 'r'][floor(d * 0.9 + q * 2.2) % 6]; }, { r: 5 }, { gap: 60, bit: () => ({ y: 4, vy: 40, life: 0.8, art: Sprites.star }) });
  wheel('goldfish', 13, (u, v, d, a, x, y) => (d > 5.7 ? 'S' : near(u, v, [[2.6, 0]], 1.4) || (u < 1.4 && u > -0.6 && abs(v) < abs(u - 1.8) * 0.5) ? (near(u, v, [[3, -0.6]], 0.6) ? 'k' : 'o') : y < 3 ? 'C' : 'rgba(111, 184, 234, 0.85)'), { ...W, r: 5 }, { gap: 80, bit: () => ({ y: 8, vy: 60, fall: 300, life: 0.8, color: '#6fb8ea' }) });
  wheel('sun', 13, (u, v, d, a) => (d > (sin(a * 6) > 0.1 ? 6.2 : 4.1) ? null : d > 4.1 ? 'o' : d < 2.6 ? 'h' : 'y'), { ...W, r: 5 }, { gap: 50, bit: () => ({ y: 8, vy: 34, life: 0.8, art: Sprites.glow }) });
  wheel('tornado', 13, (u, v, d, a) => (d > 6 ? null : sin(a * 2 + d * 1.1) > 0.45 ? 'w' : sin(a * 2 + d * 1.1) > -0.2 ? 's' : d < 4.6 ? 'S' : null), { r: 5 }, { gap: 26, bit: () => ({ y: 0, vx: -60, vy: 60 + Math.random() * 120, life: 0.7, size: 1, grow: 1, color: tint(['t', 's', 'g'][floor(Math.random() * 3)]) }) });
  wheel('glass', 13, (u, v, d, a) => (d > 5.6 || abs(d - 3) < 0.45 || abs(sin(a * 4)) < 0.17 ? 'k' : d < 3 ? ['y', 'o'][wedge(a, 8) % 2] : ['r', 'b', 'g', 'v'][wedge(a, 8) % 4]), { r: 6, snap: 8 }, { gap: 36, bit: () => ({ y: 0, vy: 0, life: 0.9, size: 2, alpha: 0.5, color: tint(['r', 'b', 'g', 'v', 'y'][floor(Math.random() * 5)]) }) });
  wheel('slime', 13, (u, v, d, a, x, y) => (d > 5.2 + sin(a * 5) * 0.7 ? null : d > 4.4 ? 'G' : hypot(x - 4, y - 4) < 1.2 ? 'w' : near(u, v, [[1.6, -1], [-1.8, 1.4]], 0.9) ? 'L' : 'g'), { r: 5 }, { gap: 16, bit: () => ({ y: 0, vy: 0, life: 1.9, size: 2, grow: -1, color: '#6cc24a' }) });
  wheel('saucer', 13, (u, v, d, a) => (d > 5.7 ? 'S' : near(u, v, ringOf(6, 4.3), 0.9) ? ['r', 'y', 'g', 'i', 'v', 'p'][round(((a + PI * 2) / (PI * 2)) * 6) % 6] : d < 2.4 ? 'C' : d < 3 ? 'k' : 's'), { ...W, r: 5 }, { gap: 70, bit: () => ({ y: 0, vy: 0, life: 0.6, size: 3, grow: -2, color: '#a8f0d8' }) });
  wheel('web', 13, (u, v, d, a) => (near(u, v, [[2.4, 1.4]], 1.2) ? 'k' : d > 5.9 ? null : abs(sin(a * 4)) < 0.16 || abs(d + abs(sin(a * 4)) * 0.8 - 5.7) < 0.4 || abs(d + abs(sin(a * 4)) * 0.6 - 3.4) < 0.4 ? 's' : 'rgba(90, 80, 130, 0.45)'), { ...W, r: 5 }, { gap: 120, bit: () => ({ y: 0, vy: 0, vx: 30, life: 1.6, art: rows('k.k.k', '.kkk.', 'k.k.k') }) });
})();
