// The little pictures on the buttons, and the view behind the big car. One letter is one pixel; the colors are the
// ones in renderer/sprites.js. build/pictures.js saves each as assets/pics/ui.NAME.webp.
const ICONS = {
  car: ['...kkkkkk....', '..krrwcck....', '.krrrwccck...', 'kkrrrkkkkkkk.', 'krrrrrrrrrryk', 'krrrrrrrrrrrk', 'kkkSkrrrkkSkk', '.kSwSkkkkSwSk', '..kSk...kkSkk', '...k......k..'],
  collection: ['kkkkkkkkkkk', 'krrrkbbbkyk', 'krwrkbwbkyk', 'krrrkbbbkyk', 'kkkkkkkkkkk', 'kgggkpppkvk', 'kgwgkpwpkvk', 'kgggkpppkvk', 'kkkkkkkkkkk', 'knnnnnnnnnk', 'kkkkkkkkkkk'],
  records: ['..kkkkkkk..', 'kkkyywyykkk', 'k.kyywyyk.k', 'k.kyywyyk.k', '.kkyyyyykk.', '...kyyyk...', '....kyk....', '....kyk....', '...kYYYk...', '..kkkkkkk..'],
  crate: ['kkkkkkkkkkk', 'kttttttttTk', 'ktkkkkkkkTk', 'kkTtttttTkk', 'ktTTtttTTTk', 'ktTkkykkTTk', 'ktTTkykTTTk', 'ktTtkkktTTk', 'ktttttttTTk', 'kTTTTTTTTTk', 'kkkkkkkkkkk'],
  swap: ['.......kk..', 'kkkkkkkkgk.', 'kgggggggggk', 'kkkkkkkkgk.', '.......kk..', '..kk.......', '.kbkkkkkkkk', 'kbbbbbbbbbk', '.kbkkkkkkkk', '..kk.......'],
  friends: ['.kk.kk.......', 'kgkkkgk..kk.k', 'kwkgwkk.kokok', 'kkkgkkk.kwowk', 'kggggggkkkokk', 'kgkkkkgkoooook', 'kggggggkokkkok', '.kkkkkk.kooook', '........kkkkk.'],
  gear: ['....kkkk....', '.kkkksSkkkk.', '.ksskssksSk.', '.kssssssssk.', 'kkssskkssSkk', 'ksssk..kssSk', 'ksssk..kssSk', 'kkssskkssSkk', '.kssssssssk.', '.kSskssksSk.', '.kkkkSSkkkk.', '....kkkk....'],
  dice: ['...kkkkkkk.', '..kwwwwwkk.', '.kwwkwwkwk.', 'kkkkkkkwwk.', 'kwwwwwkwkk.', 'kwkwkwkwwk.', 'kwwwwwkkwk.', 'kwkwkwkwk..', 'kwwwwwkk...', 'kkkkkkk....'],
  shirt: ['.kkk...kkk.', 'kmmkkkkkmmk', 'kmmmkMkmmmk', 'kkmmmmmmmkk', '.kkmmmmmkk.', '..kmmymmk..', '..kmyyymk..', '..kmmymmk..', '..kMMMMMk..', '..kkkkkkk..'],
  search: ['..kkkk....', '.kCCCCk...', 'kCwCCCCk..', 'kCCCCCCk..', 'kCCCCCCk..', '.kCCCCk...', '..kkkkSk..', '......kSk.', '.......kSk', '........kk'],
  brush: ['......kkk', '.....kttk', '....kttk.', '...kttk..', '..kSSk...', '.kyySk...', 'kyyyk....', 'kyyk.....', 'kkk......'],
  chat: ['.kkkkkkkkkk.', 'kwwwwwwwwwwk', 'kwwkwwwwkwwk', 'kwwkwwwwkwwk', 'kwwwwwwwwwwk', 'kwkwwwwwwkwk', 'kwwkkkkkkwwk', 'kwwwwwwwwwwk', '.kkkwwkkkkk.', '...kwk......', '...kk.......'],
  flag: ['kk.........', 'kSkkkkkkkk.', 'kSkwwkkwwkk', 'kSkwwkkwwkk', 'kSwkkwwkkwk', 'kSwkkwwkkwk', 'kSkwwkkwwkk', 'kSkkkkkkkk.', 'kSk........', 'kSk........', 'kkk........'],
  frog: ['.kkk...kkk.', 'kwwgk.kgwwk', 'kwkgkkkgkwk', 'kggggggggggk', 'kgkgggggggkk', 'kggkkkkkkggk', '.kgggggggk.', 'kkgLLLLLgkk', 'kgkgLLLgkgk', 'kkkkkkkkkkk'],
  close: ['kk....kk', 'kkk..kkk', '.kkkkkk.', '..kkkk..', '.kkkkkk.', 'kkk..kkk', 'kk....kk'],
  check: ['.......kk', '......kgk', 'kk...kgk.', 'kgk.kgk..', '.kgkgk...', '..kgk....', '...k.....'],
};

// Painted with rectangles: [color, x, y, w, h]. Both repeat sideways.
const VIEWS = {
  clouds: {
    size: [160, 40],
    art: [
      ['#dff3fb', 14, 12, 22, 4], ['#ffffff', 18, 8, 14, 5], ['#ffffff', 11, 11, 27, 3], ['#ffffff', 21, 6, 7, 3],
      ['#dff3fb', 74, 25, 16, 3], ['#ffffff', 77, 22, 10, 3], ['#ffffff', 72, 24, 19, 2],
      ['#dff3fb', 118, 9, 26, 3], ['#ffffff', 122, 5, 17, 4], ['#ffffff', 115, 7, 31, 3], ['#ffffff', 127, 3, 7, 3],
    ],
  },
  hills: {
    size: [160, 34],
    // Steps of two pixels, one row of humps behind another.
    paint(px) {
      const row = (color, edge, base, waves) => {
        for (let x = 0; x < 160; x += 2) {
          const t = (x / 160) * Math.PI * 2;
          const top = Math.round((base + waves.reduce((sum, [n, by, off]) => sum + Math.sin(t * n + off) * by, 0)) / 2) * 2;
          px(edge, x, top, 2, 2);
          px(color, x, top + 2, 2, 34 - top);
        }
      };
      row('#7cc0a2', '#93d0b2', 11, [[2, 5, 0.4], [5, 2, 2]]);
      row('#5da56a', '#76ba78', 21, [[3, 4, 2.2], [7, 1.5, 1]]);
    },
  },
};
module.exports = { ICONS, VIEWS };
