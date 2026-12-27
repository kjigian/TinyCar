// The garage itself: walls, shelves, counter and signs. Saved as assets/pics/shop.NAME.webp by build/pictures.js.
// Everything is painted with px(color, x, y, w, h). One pixel here is three on screen (two for the signs).
const INK = '#24313a';
const WOOD = { hi: '#dd9f5c', mid: '#b9743d', low: '#8f5430', dark: '#6b3b26' };

const art = {};
const paint = (name, w, h, fn) => (art[name] = { size: [w, h], paint: fn });

// Teal tiles, 16 across. What's wrong with them is placed by hand, so it doesn't look like a pattern.
paint('wall', 288, 208, (px) => {
  px('#1f6d69', 0, 0, 288, 208);
  const odd = { '3,2': '#2f958e', '11,1': '#277f7a', '7,5': '#319a92', '15,9': '#277f7a', '1,10': '#2f958e', '9,11': '#267c77', '13,6': '#2f958e', '5,8': '#267c77', '16,3': '#319a92' };
  for (let y = 0; y < 13; y++) {
    for (let x = 0; x < 18; x++) {
      const [l, t] = [x * 16 + 1, y * 16 + 1];
      px(odd[`${x},${y}`] || '#2b8c86', l, t, 15, 15);
      px('#3ba199', l, t, 14, 1);
      px('#3ba199', l, t, 1, 13);
      px('#26807b', l + 1, t + 14, 14, 1);
    }
  }
  const [plaster, shade, edge] = ['#cdb98a', '#a8926a', '#1f5f5c'];
  // One tile that came off and never got replaced.
  px(edge, 224, 64, 17, 17);
  px(plaster, 225, 65, 15, 15);
  for (const [x, y, w] of [[227, 67, 4], [230, 68, 5], [226, 71, 3], [228, 72, 6], [233, 71, 4], [227, 75, 2], [229, 76, 5], [234, 75, 4], [231, 78, 6]]) px(shade, x, y, w, 1);
  px('#b9a479', 234, 66, 4, 3);
  // One that was replaced with whatever was lying around.
  px('#e8d9a8', 65, 145, 15, 15);
  px('#fbf0c8', 65, 145, 14, 1);
  px('#fbf0c8', 65, 145, 1, 13);
  px('#c9b684', 66, 159, 14, 1);
  // Chipped corners.
  for (const [x, y, rows] of [[33, 17, [5, 4, 2, 1]], [122, 33, [3, 3, 1]], [177, 113, [6, 4, 3, 3, 1]], [257, 161, [4, 2, 1]], [17, 97, [3, 2]], [97, 177, [5, 5, 3, 1]]]) {
    rows.forEach((w, i) => {
      px(plaster, x, y + i, w, 1);
      px(edge, x + w, y + i, 1, 1);
    });
  }
  // A long crack, and a short one.
  const crack = (x, y, steps) => {
    for (const [dx, dy] of steps) {
      px(edge, dx < 0 ? x + dx + 1 : x, y, Math.abs(dx) || 1, 1);
      x += dx;
      px(edge, x, y, 1, dy);
      y += dy;
    }
  };
  crack(140, 81, [[3, 4], [2, 2], [5, 3], [-2, 4], [4, 2], [6, 3], [1, 5], [3, 1]]);
  crack(36, 188, [[-3, 2], [-2, 4], [2, 2], [-4, 3]]);
  // Four screw holes where something used to hang, with cleaner tiles behind it.
  for (const [x, y, w, h] of [[236, 116, 38, 22]]) {
    for (let i = 0; i < w; i += 2) for (let j = 0; j < h; j += 2) if ((i + j) % 4 === 0) px('#46aaa2', x + i, y + j, 1, 1);
    for (const [a, b] of [[0, 0], [w - 2, 0], [0, h - 2], [w - 2, h - 2]]) px(INK, x + a, y + b, 2, 2);
  }
  // A handprint of grease.
  for (const [x, y, w, h] of [[104, 100, 7, 6], [103, 95, 1, 5], [105, 93, 1, 7], [107, 92, 1, 8], [109, 94, 1, 6], [112, 100, 2, 1], [111, 101, 1, 2]]) px('#22605e', x, y, w, h);
});

// A shelf, once per row of parts: 36 tall, the board 16 down.
paint('shelf', 128, 36, (px) => {
  px('rgba(12, 40, 48, 0.4)', 0, 21, 128, 3);
  px(INK, 0, 16, 128, 5);
  px(WOOD.hi, 0, 16, 128, 1);
  px(WOOD.mid, 0, 17, 128, 3);
  for (const [x, y, w] of [[5, 18, 14], [30, 19, 20], [44, 17, 9], [66, 18, 22], [90, 19, 8], [104, 17, 16]]) px(WOOD.low, x, y, w, 1);
  px(WOOD.dark, 60, 18, 2, 1);
  px(WOOD.dark, 61, 17, 1, 1);
  px(WOOD.hi, 108, 19, 5, 1);
});
// A rail, with a hook for each wheel.
paint('rail', 128, 36, (px) => {
  px(INK, 0, 1, 128, 4);
  px('#8b9bb4', 0, 2, 128, 2);
  px('#c0cbdc', 0, 2, 128, 1);
  for (const x of [10, 74]) {
    px(INK, x, 0, 5, 6);
    px('#5a6988', x + 1, 0, 3, 5);
    px('#c0cbdc', x + 2, 2, 1, 1);
  }
});
paint('hook', 5, 8, (px) => {
  px(INK, 1, 0, 3, 7);
  px('#c0cbdc', 2, 0, 1, 6);
  px(INK, 0, 5, 5, 3);
  px('#c0cbdc', 1, 6, 3, 1);
});
// A jar for the trails.
paint('jar', 30, 16, (px) => {
  px(INK, 5, 0, 20, 5);
  px('#8b9bb4', 6, 1, 18, 3);
  px('#c0cbdc', 6, 1, 18, 1);
  for (let x = 8; x < 24; x += 3) px('#5a6988', x, 2, 1, 2);
  px('#c6f3ea', 2, 5, 26, 1);
  px('#c6f3ea', 1, 6, 1, 9);
  px('#c6f3ea', 28, 6, 1, 9);
  px('#c6f3ea', 2, 15, 26, 1);
  px('#ffffff', 3, 7, 1, 5);
  px('#ffffff', 3, 13, 1, 1);
});
// The counter: a worn top, and the boards below it.
paint('counter', 160, 14, (px) => {
  px(INK, 0, 0, 160, 14);
  px('#eab56f', 0, 1, 160, 1);
  px(WOOD.hi, 0, 2, 160, 2);
  px(WOOD.low, 0, 4, 160, 1);
  for (const [x, w] of [[8, 22], [52, 9], [70, 30], [118, 17]]) px('#c98a4b', x, 3, w, 1);
  for (let x = 0; x < 160; x += 20) {
    px(WOOD.mid, x + 1, 6, 19, 8);
    px('#c67f45', x + 1, 6, 19, 1);
    px(WOOD.low, x + 4 + (x % 3) * 3, 9, 7, 1);
    px(WOOD.low, x + 9, 12, 6, 1);
  }
  px(WOOD.dark, 87, 9, 3, 2);
  // Somebody carved a heart in it.
  px(WOOD.dark, 127, 8, 1, 2);
  px(WOOD.dark, 129, 8, 1, 2);
  px(WOOD.dark, 128, 9, 1, 2);
});
paint('mug', 12, 13, (px) => {
  px('#ffffff', 3, 0, 1, 1);
  px('#ffffff', 4, 1, 1, 1);
  px('#ffffff', 6, 0, 1, 2);
  px(INK, 0, 3, 9, 10);
  px('#cc2d30', 1, 4, 7, 8);
  px('#5a3020', 1, 4, 7, 1);
  px('#f08070', 1, 5, 1, 6);
  px('#fff3c9', 3, 7, 3, 3);
  px(INK, 9, 5, 3, 1);
  px(INK, 11, 6, 1, 3);
  px(INK, 9, 9, 3, 1);
  px('#cc2d30', 9, 6, 1, 1);
});
paint('wrench', 20, 7, (px) => {
  px(INK, 0, 0, 6, 7);
  px(INK, 5, 2, 10, 4);
  px(INK, 14, 1, 6, 6);
  px('#c0cbdc', 1, 1, 4, 2);
  px('#8b9bb4', 1, 4, 4, 2);
  px('#c0cbdc', 3, 3, 12, 1);
  px('#8b9bb4', 5, 4, 10, 1);
  px('#c0cbdc', 15, 2, 4, 1);
  px('#8b9bb4', 15, 5, 4, 1);
  px('#c0cbdc', 15, 3, 1, 2);
  px('#c0cbdc', 18, 3, 1, 2);
});
// The door the car stands in: rolled up at the top, striped posts at the sides, concrete below.
paint('door', 64, 19, (px) => {
  px('#3a4a57', 0, 0, 64, 5);
  px('#4b5e6d', 0, 1, 64, 1);
  for (const x of [6, 38]) px(INK, x, 2, 2, 2);
  px(INK, 0, 5, 64, 14);
  for (let y = 5; y < 17; y += 4) {
    px('#c0cbdc', 0, y, 64, 1);
    px('#9aabc0', 0, y + 1, 64, 2);
  }
  px('#cc2d30', 0, 17, 64, 1);
});
paint('dent', 14, 9, (px) => { // somebody backed into it
  for (const [x, y, w] of [[3, 0, 7], [1, 1, 4], [9, 1, 4], [0, 3, 3], [11, 4, 3], [2, 6, 4], [8, 7, 4]]) px('#6d7f95', x, y, w, 1);
  px('#dfe7f0', 5, 3, 5, 1);
});
paint('post', 7, 16, (px) => {
  px(INK, 0, 0, 7, 16);
  for (let y = 0; y < 16; y++) for (let x = 1; x < 6; x++) if ((x + y) % 16 < 8) px('#ffc83d', x, y, 1, 1);
});
paint('floor', 144, 18, (px) => {
  px(INK, 0, 0, 144, 1);
  px('#76808a', 0, 1, 144, 17);
  px('#8b959e', 0, 1, 144, 1);
  for (const [x, y, w] of [[12, 5, 5], [40, 9, 3], [58, 3, 8], [83, 12, 4], [101, 6, 6], [131, 10, 5], [25, 14, 7]]) px('#6b747e', x, y, w, 1);
  px('#626b75', 92, 1, 1, 8);
  px('#626b75', 93, 9, 1, 9);
  // Oil.
  px('#454c57', 8, 11, 18, 4);
  px('#454c57', 11, 10, 11, 6);
  px('#454c57', 28, 13, 3, 1);
  px('#5c5f86', 12, 11, 5, 1);
  px('#6a5a7c', 14, 12, 4, 1);
});
// Wheels under the tool chest.
paint('caster', 8, 5, (px) => {
  px(INK, 1, 0, 6, 5);
  px('#8b9bb4', 3, 0, 2, 2);
  px('#4a5560', 2, 2, 4, 2);
  px('#c0cbdc', 3, 2, 2, 1);
});

// Things along the side walls and on the floor.
paint('tires', 22, 27, (px) => {
  for (const [x, y] of [[1, 18], [3, 10], [0, 2]]) {
    px(INK, x + 1, y, 17, 9);
    px(INK, x, y + 1, 19, 7);
    px('#3d4754', x + 1, y + 1, 17, 7);
    px('#5a6675', x + 2, y + 1, 15, 1);
    for (let i = 2; i < 17; i += 3) px(INK, x + i, y + 4, 1, 3);
    px('#2c3540', x + 1, y + 7, 17, 1);
  }
  px(INK, 4, 1, 12, 2); // the hole in the top one
  px('#5a6675', 5, 1, 10, 1);
  px('#fff3c9', 13, 13, 4, 1); // chalk
});
paint('drum', 17, 25, (px) => {
  px(INK, 1, 0, 15, 25);
  px(INK, 0, 2, 17, 21);
  px('#2f5fa0', 1, 2, 15, 21);
  px('#8b9bb4', 2, 1, 13, 1);
  px('#5a6988', 4, 1, 3, 1);
  for (const y of [8, 16]) { px('#1c3a68', 1, y, 15, 1); px('#4d7dc0', 1, y + 1, 15, 1); }
  px('#4d7dc0', 2, 2, 2, 21);
  px('#1c3a68', 14, 2, 2, 21);
  px('#fff3c9', 6, 11, 6, 4);
  px('#cc2d30', 8, 11, 2, 1); // a drop of oil
  px('#cc2d30', 7, 12, 4, 2);
  px('#24313a', 5, 4, 1, 3); // and some that got out
  px('#24313a', 7, 4, 1, 2);
});
paint('extinguisher', 11, 19, (px) => {
  px(INK, 2, 5, 8, 14);
  px('#cc2d30', 3, 6, 6, 12);
  px('#f08070', 3, 6, 1, 11);
  px('#8f1d25', 8, 6, 1, 12);
  px('#fff3c9', 4, 10, 4, 4);
  px(INK, 4, 1, 4, 5);
  px('#c0cbdc', 5, 2, 2, 3);
  px(INK, 6, 0, 4, 2);
  px(INK, 1, 3, 3, 1);
  px(INK, 0, 4, 1, 8);
});
paint('hose', 15, 24, (px) => { // the air hose, more or less put away
  px(INK, 6, 0, 3, 3);
  px('#c0cbdc', 7, 0, 1, 3);
  const loop = (x, y, w, h, c) => { px(c, x + 2, y, w - 4, 1); px(c, x + 2, y + h - 1, w - 4, 1); px(c, x, y + 2, 1, h - 4); px(c, x + w - 1, y + 2, 1, h - 4); px(c, x + 1, y + 1, 1, 1); px(c, x + w - 2, y + 1, 1, 1); px(c, x + 1, y + h - 2, 1, 1); px(c, x + w - 2, y + h - 2, 1, 1); };
  loop(0, 2, 15, 17, INK);
  loop(1, 3, 13, 15, '#ffc83d');
  loop(2, 4, 11, 13, '#e08a1e');
  loop(3, 5, 9, 11, '#ffc83d');
  loop(4, 6, 7, 9, INK);
  px(INK, 11, 17, 3, 6);
  px('#ffc83d', 12, 16, 1, 6);
  px('#c0cbdc', 11, 21, 3, 2);
});

// The signs. Each was made by somebody else: its own letters, its own board. `font` is a file in build/lettering.
const SIGNS = {
  body: { text: 'Bodies', font: 'lobster', size: 31, board: 'enamel', back: '#f7e6b5', rim: '#b8282b', color: '#b8282b', under: '#e3c987' },
  wheels: { text: 'Wheels', font: 'titan-one', size: 25, board: 'tin', back: '#24313a', rim: '#ffc83d', color: '#ffc83d', under: '#0f181e' },
  topper: { text: 'Toppers', font: 'knewave', size: 27, board: 'plank', back: '#b9743d', color: '#fff3c9', under: '#6b3b26' },
  exhaust: { text: 'Exhausts', font: 'bungee', size: 20, board: 'hazard', back: '#ffc83d', color: '#24313a', under: '#e08a1e' },
  horn: { text: 'Horns', font: 'yellowtail', size: 33, board: 'arrow', back: '#b8282b', rim: '#fff3c9', color: '#fff3c9', under: '#701820' },
  trail: { text: 'Trails', font: 'permanent-marker', size: 27, board: 'cardboard', back: '#d3a467', color: '#24313a', under: '#d3a467' },
  driver: { text: 'Drivers', font: 'oleo-script', size: 28, board: 'brass', back: '#d9a441', rim: '#8a5a1c', color: '#4a2c12', under: '#f3cf7a' },
  scene: { text: 'Backgrounds', font: 'shrikhand', size: 23, board: 'enamel', back: '#2f5fa0', rim: '#fff3c9', color: '#fff3c9', under: '#1c3a68' },
  garage: { text: 'GARAGE', font: 'bungee', size: 19, board: 'marquee', back: '#b8282b', rim: '#ffc83d', color: '#fff3c9', under: '#6d1420' },
  honking: { text: 'NO HONKING INDOORS', font: 'permanent-marker', size: 13, board: 'cardboard', back: '#d3a467', color: '#24313a', under: '#d3a467' },
  tires: { text: 'TIRES', font: 'bungee', size: 17, board: 'marquee', stack: true, back: '#24313a', rim: '#ffc83d', color: '#ffc83d', under: '#0f181e' },
  open: { text: 'OPEN', font: 'chewy', size: 19, board: 'neon', stack: true, back: '#171c2a', color: '#ffc2cc', under: '#f04f78' },
  oil: { text: 'OIL', font: 'titan-one', size: 11, board: 'disc', back: '#f7e6b5', rim: '#2f5fa0', color: '#b8282b', under: '#e3c987' },
  looks: { text: 'Outfits', font: 'chewy', size: 28, board: 'plank', back: '#e58aa0', color: '#fff3c9', under: '#a3405c' },
};
module.exports = { SHOP: art, SIGNS };
