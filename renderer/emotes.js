// The pictures for the emotes, two or more frames each. Emotes.art(id, time) is 15 by 14 pixels.
const Emotes = (() => {
  const { draw, rows, remember, INK } = More;
  const { sin, cos, round, floor, PI } = Math;
  const RATE = 5; // frames a second

  // A frog's face. eyes and mouth are drawn on top; dy makes it bob.
  function face(draws, { skin = 'g', shade = 'G', dy = 0, whites = true } = {}) {
    return draw(15, 14, null, (b) => {
      const { r } = b;
      r(INK, 2, 1 + dy, 4, 5); r(INK, 1, 2 + dy, 6, 4); r(INK, 9, 1 + dy, 4, 5); r(INK, 8, 2 + dy, 6, 4);
      r(INK, 1, 5 + dy, 13, 6); r(INK, 0, 6 + dy, 15, 4); r(INK, 2, 11 + dy, 11, 1);
      r(skin, 2, 5 + dy, 11, 6); r(skin, 1, 6 + dy, 13, 4);
      r(shade, 2, 10 + dy, 11);
      if (whites) { r('w', 2, 2 + dy, 4, 3); r('w', 9, 2 + dy, 4, 3); } else { r(skin, 2, 2 + dy, 4, 3); r(skin, 9, 2 + dy, 4, 3); }
      draws({ ...b, r: (c, x, y, w, h) => r(c, x, y + dy, w, h), d: (c, at, w, h) => at.forEach(([x, y]) => r(c, x, y + dy, w, h)) });
    });
  }
  const pupils = ({ d }, x = 1) => d(INK, [[2 + x, 3], [9 + x, 3]], 2, 2);
  const smile = ({ r }) => { r(INK, 4, 8, 7); r(INK, 3, 7); r(INK, 11, 7); };
  const at = (art, y = 0, w = 15, h = 14) => draw(w, h, null, ({ a }) => a(art, floor((w - art.width) / 2), y + floor((h - art.height) / 2)));

  // [frames, (frame) => picture]
  const LIST = {
    wave: [4, (f) => face((b) => { pupils(b); smile(b); const y = [3, 1, 0, 1][f]; b.r(INK, 11, y - 0, 4, 4); b.r('g', 12, y, 2, 3); b.r('g', 11 + (f % 2) * 3, y, 1, 1); }, { dy: 1 })],
    laugh: [2, (f) => face(({ r, d }) => { d(INK, [[2, 4], [5, 4], [9, 4], [12, 4]]); d(INK, [[3, 3], [10, 3]], 2); r(INK, 3, 7, 9, 3); r('r', 4, 8, 7, 2); r('w', 4, 7, 7); d('c', [[0, 5 + f * 2], [14, 5 + f * 2]], 1, 2); }, { dy: f, whites: false })],
    heart: [2, (f) => at(f ? rows('..kkk.kkk..', '.krrrkrrrk.', 'krwwrrrrrrk', 'krwrrrrrrrk', 'krrrrrrrrdk', '.krrrrrrdk.', '..krrrrdk..', '...krrdk...', '....kdk....', '.....k.....') : rows('.kk...kk.', 'krrk.krrk', 'krwrkrrrk', 'krrrrrrdk', '.krrrrdk.', '..krrdk..', '...kdk...', '....k....'))],
    thumbs: [2, (f) => at(rows('....kk.....', '...kggk....', '...kggk....', '..kgggk....', 'kkkggggkkk.', 'kbkggggggGk', 'kbkgggggkk.', 'kbkggggggGk', 'kbkgggggkk.', 'kkkkkkkkk..'), f ? -1 : 1)],
    cry: [3, (f) => face((b) => { const { r, d } = b; d(INK, [[3, 4], [10, 4]], 2); d(INK, [[2, 3], [12, 3]]); d('c', [[3, 5], [10, 5]], 2, 3); d('i', [[3, 6 + f], [10, 6 + f], [3, 10 + (f % 2)], [10, 10 + (f % 2)]], 2); r(INK, 6, 8, 3); r(INK, 5, 9); r(INK, 9, 9); }, { whites: false })],
    angry: [2, (f) => face((b) => { const { r, d } = b; pupils(b); d(INK, [[2, 2], [3, 2], [4, 3], [5, 3], [9, 3], [10, 3], [11, 2], [12, 2]]); r(INK, 4, 8, 7); r(INK, 3, 9); r(INK, 11, 9); d('w', f ? [[0, 0], [14, 0]] : [[0, 1], [14, 1]]); d('S', [[0, 1 + f], [14, 1 + f]]); }, { skin: 'r', shade: 'd', dy: f })],
    cool: [4, (f) => face((b) => { const { r } = b; r(INK, 0, 3, 15, 3); r('K', 2, 3, 4, 2); r('K', 9, 3, 4, 2); r('w', 2 + f, 3, 1); r('w', 9 + f, 3); r(INK, 6, 8, 6); r(INK, 11, 7); })],
    shock: [2, (f) => face(({ r, d }) => { d(INK, [[3, 3], [11, 3]]); r(INK, 5, 7, 5, 4); r('d', 6, 8, 3, 2); if (f) d('y', [[0, 0], [14, 0], [7, 0]], 1, 2); }, { dy: f })],
    sleepy: [4, (f) => face(({ r, d }) => { d(INK, [[2, 4], [9, 4]], 4); r(INK, 6, 8, 3); if (f) { r('b', 11 - 0, 0, 3); r('b', 12, 1); r('b', 11, 2, 3); } if (f > 1) r('c', 5, 9, 2 + f, 2); }, { whites: false, dy: 1 })],
    dizzy: [4, (f) => face(({ r, d }) => { for (const x of [2, 9]) { const p = [[0, 0], [2, 0], [2, 2], [0, 2]]; const [a, b2] = [p[f], p[(f + 2) % 4]]; d(INK, [[x + a[0], 2 + a[1]], [x + b2[0], 2 + b2[1]], [x + 1, 3]], 2, 1); } d(INK, [[4, 8], [6, 8], [8, 8], [10, 8]]); d(INK, [[5, 9], [7, 9], [9, 9]]); })],
    blush: [2, (f) => face((b) => { b.d(INK, [[3, 3], [10, 3]], 2); b.d(INK, [[2, 4], [5, 4], [9, 4], [12, 4]]); b.d('p', [[2, 7], [11, 7]], 2, 2); b.r(INK, 6, 8, 3); }, { whites: false, dy: f })],
    unamused: [2, (f) => face((b) => { b.d('g', [[2, 2], [9, 2]], 4); b.d(INK, [[2, 3], [9, 3]], 4); b.d(INK, [[f ? 2 : 4, 4], [f ? 9 : 11, 4]], 2); b.r(INK, 5, 9, 6); })],
    star: [2, (f) => at(rows('.....k.....', '....kyk....', '....kyk....', '.kkkyhykkk.', 'kyyyhyyyyyk', '.kyhyyyyYk.', '..kyyyyYk..', '..kyykyYk..', '.kyyk.kYYk.', '.kkk...kkk.'), f)],
    coffee: [3, (f) => draw(15, 14, null, ({ a, r }) => { r('s', 4 + (f % 2), 0, 1, 2); r('s', 7 - (f % 2), 1, 1, 2); r('s', 9 + (f % 2), 0, 1, 2); a(rows('kkkkkkkkkk...', 'knnnnnnnnkkk.', 'kwwwwwwwwk.kk', 'kwwrwrwwwk.kk', 'kwwrrrwwwkkk.', 'kwwwrwwwwk...', '.kwwwwwwk....', 'kkkkkkkkkk...', '.kssssssk....'), 1, 4); })],
    pizza: [2, (f) => at(rows('kkkkkkkkkkkkk', 'kTttttttttTTk', '.kyyrryyyryk.', '.kyyrryyyyyk.', '..kyyyyrryk..', '..kryyyrryk..', '...kyyyyyk...', '....kryyk....', '....kyyyk....', '.....kyk.....', '......k......'), f)],
    music: [2, (f) => at(rows('...kkkkkkk.', '...kvvvvvk.', '...kvkkkvk.', '...kvk.kvk.', '...kvk.kvk.', '...kvk.kvk.', '.kkkvkkkvk.', 'kvvvvkvvvk.', 'kvvvkkvvk..', '.kkk..kk...'), f ? -1 : 1)],
    question: [2, (f) => at(rows('..kkkkk..', '.kyyyyyk.', 'kyykkkyyk', 'kyyk.kyyk', '.kk.kyyk.', '...kyyk..', '...kyyk..', '....kk...', '...kyyk..', '...kyyk..', '....kk...'), f)],
    wow: [2, (f) => at(rows('.kkkk...kkkk', '.krrk...krrk', '.krrk...krrk', '.krrk...krrk', '.krrk...krrk', '..krk....krk', '..kk.....kk.', '............', '.kkkk...kkkk', '.krrk...krrk', '.kkkk...kkkk'), f ? 0 : 1)],
    party: [3, (f) => face((b) => { const { r, d } = b; b.d(INK, [[3, 3], [10, 3]], 2); b.d(INK, [[2, 4], [5, 4], [9, 4], [12, 4]]); r(INK, 4, 8, 5); r('r', 9, 8, 3 + f, 1); r('y', 11 + f, 7, 1, 2); r(INK, 5, 0, 5, 2); r('v', 6, -1, 3, 2); r('y', 7, -2); d(['r', 'y', 'i'][f], [[0, f], [14, 2 - f]]); d(['i', 'r', 'y'][f], [[1, 11], [13, 1]]); }, { whites: false, dy: 2 })],
    fire: [3, (f) => at([rows('.....k.....', '....krk....', '...krrkk...', '.k.kroork..', 'krkroooork.', 'krrooyyork.', 'krooyyyoork', 'krooyhyoork', '.kroyhyork.', '..kkkkkkk..'), rows('....k......', '...krk..k..', '...krrkkrk.', '..krorrrrk.', '.krooooork.', 'krrooyyoork', 'krooyyyoork', 'krooyhyyork', '.kroyhhork.', '..kkkkkkk..'), rows('......k....', '.k...krk...', 'krk.krrk...', 'krrkroork..', '.krroooork.', 'kroooyyork.', 'krooyyyoork', 'krroyhyoork', '.krohhyork.', '..kkkkkkk..')][f])],
    broken: [4, (f) => draw(15, 14, null, ({ a }) => { const gap = [0, 1, 2, 2][f]; a(rows('.kkk.', 'krrrk', 'krwrrk', 'krrrk', 'krrrrk', '.krrk', '..krrk', '...kk'), 1 - (gap > 1 ? 1 : 0), 3); a(rows('..kkk.', '.krrrk', 'krrrdk', '.krrdk', 'krrdk.', '.krk..', '.kk...', '.k....'), 7 + gap, 3); })],
    skull: [2, (f) => at(rows('..kkkkkkk..', '.kwwwwwwwk.', 'kwwwwwwwwwk', 'kwkkwwwkkwk', 'kwkkkwkkkwk', 'kwkkwwwkkwk', 'kwwwwkwwwwk', '.kwwwwwwwk.', '..kwkwkwk..', f ? '..kwkwkwk..' : '..kkkkkkk..', '...kkkkk...'), f ? 1 : 0)],
    money: [2, (f) => face((b) => { const { r, d } = b; for (const x of [2, 9]) { r('g', x, 2, 4, 3); r('L', x, 2, 4, 3); r('G', x + 1, 1, 2, 5); r('L', x + 1, 3, 1); r('G', x, 2, 4); r('G', x, 4, 4); } r(INK, 3, 7, 9, 3); r('r', 4, 8, 7, 2); r('g', 6, 9, 4, 3); r('G', 7, 10, 2); d('y', f ? [[0, 1], [14, 3]] : [[0, 3], [14, 1]]); }, { dy: f })],
    love: [2, (f) => face((b) => { const { r, d } = b; for (const x of [2, 9]) { r('g', x, 2, 4, 3); d('r', [[x, 1 + f], [x + 2, 1 + f]], 2, 2); r('r', x, 2 + f, 4); r('r', x + 1, 3 + f, 2); } r(INK, 4, 8, 7); r(INK, 3, 7); r(INK, 11, 7); d('p', [[1, 8], [12, 8]], 2); }, { whites: false })],
    clap: [2, (f) => draw(15, 14, null, ({ a, d }) => { a(rows('..kk..', '.kggk.', '.kggkk', 'kkgggk', 'kggggk', 'kggggk', '.kggk.', '..kk..'), f ? 2 : 0, 4); a(rows('..kk..', '.kggk.', 'kkggk.', 'kgggkk', 'kggGGk', 'kggGGk', '.kGGk.', '..kk..'), f ? 7 : 9, 4); if (f) d('y', [[7, 0], [4, 1], [10, 1]], 1, 2); })],
    rainbow: [4, (f) => draw(15, 14, null, ({ r }) => { ['r', 'o', 'y', 'g', 'b', 'v'].forEach((c, i) => { for (let k = 0; k <= 40; k++) { const g = PI * (k / 40); const rad = 7 - i * 0.9; r(c, round(7 - cos(g) * rad), round(9 - sin(g) * rad)); } }); r('w', 0, 9, 4, 3); r('w', 11, 9, 4, 3); r('c', 0, 11, 4); r('c', 11, 11, 4); r('w', [3, 6, 9, 12][f], [4, 1, 1, 4][f], 1, 1); })],
    boom: [4, (f) => face((b) => { const { r, d } = b; pupils(b); r(INK, 6, 8, 3, 2); const y = 1 - f; r('k', 3, 0, 9, 1); r('o', 4, y - 1, 7, 2); r('y', 5, y - 2, 5, 2); r('r', 3, y, 9, 1); d('y', [[1, 0 - (f % 2)], [13, 0 - (f % 2)]]); }, { dy: 3 })],
    crown: [4, (f) => face((b) => { pupils(b); smile(b); const { r, d } = b; r(INK, 3, -2, 9, 4); d('y', [[4, -2], [7, -2], [10, -2]], 1, 2); r('y', 4, 0, 7); r('Y', 4, 1, 7); d('r', [[5, 1], [9, 1]]); r('i', 7, 1); r('w', [4, 7, 10, 7][f], [-2, -2, -2, 0][f]); }, { dy: 2 })],
    ghost: [4, (f) => at(rows('...kkkkk...', '..kwwwwwk..', '.kwwwwwwwk.', '.kwkkwkkwk.', '.kwkkwkkwk.', 'kwwwwwwwwwk', 'kwwwkkwwwwk', '.kwwkkwwwk.', '.kwwwwwwwk.', f % 2 ? '.kwkwwkwwk.' : '.kwwkwwkwk.', f % 2 ? '..k.kk.kk..' : '..kk.kk.k..'), [1, 0, -1, 0][f])],
    disco: [6, (f) => face((b) => { const { r, d } = b; r(INK, 0, 3, 15, 3); r(['p', 'i', 'y', 'm', 'v', 'o'][f], 2, 3, 4, 2); r(['i', 'y', 'm', 'v', 'o', 'p'][f], 9, 3, 4, 2); smile(b); d(['y', 'p', 'i', 'm', 'v', 'o'][f], [[0, 0], [14, 9], [7, 0]], 1, 1); d(['i', 'm', 'v', 'o', 'p', 'y'][f], [[14, 0], [0, 10]], 1, 1); }, { skin: ['g', 'm', 'c', 'v', 'p', 'y'][f], shade: ['G', 'M', 'b', 'V', 'P', 'Y'][f], dy: f % 2 })],
  };

  function art(id, time = 0) {
    const [n, make] = LIST[id];
    const f = floor(time * RATE) % n;
    return remember(`emote${id}${f}`, () => make(f));
  }
  // On the car: a white bubble with the emote inside, twice the size of everything else.
  function bubble(id, time) {
    const [n] = LIST[id];
    const f = floor(time * RATE) % n;
    return remember(`emotebubble${id}${f}`, () => {
      const c = Sprites.canvas(42, 42);
      const g = c.getContext('2d');
      const box = (color, x, y, w, h) => { g.fillStyle = color; g.fillRect(x, y, w, h); };
      box(INK, 2, 0, 38, 36); box(INK, 0, 2, 42, 32); box('#ffffff', 2, 2, 38, 32);
      box(INK, 16, 36, 10, 2); box(INK, 18, 38, 6, 2); box(INK, 20, 40, 2, 2); box('#ffffff', 18, 34, 6, 2); box('#ffffff', 20, 36, 2, 2);
      g.imageSmoothingEnabled = false;
      g.drawImage(art(id, time), 6, 4, 30, 28);
      return c;
    });
  }
  return { art, bubble, ids: Object.keys(LIST) };
})();
