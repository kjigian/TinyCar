// Signature moves for the third set of art-style skins. Same units as stylemoves.js: art pixels from
// the top left of the strip, with the road at y = H.
(() => {
  const { P, oval, ink, dots, inside, down, glow, rng, lump, hash, wrap, TAU, at, box, fill, print, dial, arm, lantern, wisp, shuriken, stars, hoop, popup, okay, sign, DIALOGS, BAD, INFO, WARN, bloom } = Styles.tools;
  const { clay, manga, comic, marble, aero } = Styles.STYLES;
  const { kana, baked, lay, neat } = Styles;
  const { stage, bit, lettering, caption, ease, between, pop, hold, giant, drip } = Moves.kit;
  const fine = (v, most = 4) => Math.min(v.unit, most); // big things don't need every pixel
  const press = (g, points, color, rand, wobble = 0.4) => {
    const xs = points.map((p) => p[0]);
    const ys = points.map((p) => p[1]);
    const [x, y] = [Math.min(...xs), Math.min(...ys)];
    clay.piece(g, lump(points, wobble, rand), color, '', '', rand, [x - 0.6, y - 0.6, Math.max(...xs) - x + 1.2, Math.max(...ys) - y + 1.2]);
  };
  const still = { time: 1, speed: 0, look: 1, mood: 'ok' };

  // ---------- things in the clay train's trucks ----------
  const LOADS = [
    (c, r) => { // three passengers
      for (const x of [8, 19, 30]) at(c, x, 11.6, () => clay.frog(c, 0, 0, 1, 'ok', x % 3));
    },
    (c, r) => { // presents
      for (const [x, y, w, h, a, b] of [[3, 5, 13, 11, '#e8586a', '#ffd84a'], [17, 8, 11, 8, '#4f9fd0', '#fbf6ee'], [27, 3, 9, 13, '#8a5cc4', '#ffb52e']]) {
        press(c, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], a, r, 0.4);
        press(c, [[x + w * 0.4, y], [x + w * 0.6, y], [x + w * 0.6, y + h], [x + w * 0.4, y + h]], b, r, 0.15);
        for (const d of [-1, 1]) clay.ball(c, x + w / 2 + d * 1.8, y - 1, 1.5, b, '', '', r);
      }
    },
    (c, r) => { // a cake that needed its own truck
      press(c, [[5, 6], [33, 6], [34, 16], [4, 16]], '#e88ab0', r, 0.5);
      press(c, [[9, -3], [29, -3], [30, 7], [8, 7]], '#fbf6ee', r, 0.5);
      for (let i = 0; i < 7; i++) clay.ball(c, 7 + i * 4, 6, 1.8, '#fbf6ee', '', '', r);
      for (const x of [13, 19, 25]) {
        press(c, [[x - 0.7, -9], [x + 0.7, -9], [x + 0.7, -3], [x - 0.7, -3]], '#4f9fd0', r, 0.1);
        clay.ball(c, x, -10.4, 1.1, '#ffb52e', '', '', r);
      }
    },
    (c, r) => { // coal, possibly
      for (let i = 0; i < 16; i++) clay.ball(c, 5 + (i % 8) * 4 + (i > 7 ? 2 : 0), i > 7 ? 7.6 : 11.6, 3.1, i % 3 ? '#3f3a48' : '#55506a', '', '', r);
    },
    (c, r) => { // a snowman, in a hurry
      clay.ball(c, 19, 10, 6.4, '#fbf6ee', '', '', r);
      clay.ball(c, 19, 0.6, 4.6, '#fbf6ee', '', '', r);
      press(c, [[14.4, -3], [23.6, -3], [23.6, -1.8], [14.4, -1.8]], '#3f3a48', r, 0.15);
      press(c, [[16, -9], [22, -9], [22, -3], [16, -3]], '#3f3a48', r, 0.2);
      press(c, [[19.6, 0.4], [26, 1.6], [19.6, 2.4]], '#f0883a', r, 0.15);
      for (const x of [18, 21]) fill(c, oval(x, -0.6, 0.6), '#241c1a');
      press(c, [[14.6, 4.4], [23.6, 4], [24, 6], [14.6, 6.4]], '#e0453c', r, 0.2);
    },
    (c, r) => { // an elephant's worth of cactus
      press(c, [[15, 16], [15.6, -6], [19, -9], [22.4, -6], [23, 16]], '#4f9a3c', r, 0.5);
      press(c, [[22, 8], [28, 7], [28, -1], [31, -1], [31, 10], [22, 11]], '#5fae48', r, 0.4);
      press(c, [[16, 4], [9.4, 3], [9.4, -4], [6.6, -4], [6.6, 6], [16, 7.4]], '#5fae48', r, 0.4);
      clay.ball(c, 19, -9, 2, '#f48fb8', '', '', r);
    },
  ];
  const TRUCKS = ['#e0524a', '#4f9fd0', '#f0a83c', '#6cb046', '#8a5cc4', '#46b39a', '#e88ab0', '#e0524a'];

  // ---------- a parade of ghosts ----------
  // Each is painted standing on 0,0, about 30 tall, facing right.
  const YOKAI = [
    (g) => { // a lantern with opinions
      const p = oval(0, -15, 9, 12);
      ink(g, p, 2.4, '#ffffff');
      fill(g, p, '#ffffff');
      dots(g, [-9, -14, 9, -3], 1.1, 0.34, '#14121c');
      for (const y of [-24, -20, -9, -6]) ink(g, P(`M${-9 * Math.sqrt(1 - ((y + 15) / 12) ** 2)} ${y}Q0 ${y + 2} ${9 * Math.sqrt(1 - ((y + 15) / 12) ** 2)} ${y}`), 0.5);
      fill(g, P('M-9 -15Q0 -11 9 -15Q8 -8 0 -7.4Q-8 -8 -9 -15Z'), '#14121c');
      const tongue = P('M-1 -11Q3 -12 5 -10Q8 -3 5 3Q2 5 1 1Q3 -4 -1 -7Z');
      fill(g, tongue, '#ffffff');
      dots(g, [-1, -9, 8, 4], 1, 0.3, '#14121c');
      ink(g, tongue, 0.8);
      fill(g, oval(2, -20, 3.2, 2.8), '#ffffff');
      ink(g, oval(2, -20, 3.2, 2.8), 0.8);
      fill(g, oval(3, -20, 1.3), '#14121c');
      ink(g, p, 1.1);
      for (const y of [-27.6, -3.4]) fill(g, P(`M-5 ${y}h10v2h-10Z`), '#14121c');
    },
    (g) => { // an umbrella on one leg
      ink(g, P('M0 -8V-1'), 3.4, '#ffffff');
      ink(g, P('M0 -8V-1'), 1.8);
      fill(g, P('M-4 -1.6H5V0H-4ZM-3 0h1.6v1.6h-1.6ZM2.4 0h1.6v1.6h-1.6Z'), '#14121c');
      const p = P('M0 -32Q9 -22 11 -9Q8 -11 5.6 -8.4Q3 -11 0 -8.4Q-3 -11 -5.6 -8.4Q-8 -11 -11 -9Q-9 -22 0 -32Z');
      ink(g, p, 2.4, '#ffffff');
      fill(g, p, '#ffffff');
      for (const x of [-8, 0, 8]) dots(g, [x - 1.8, -26 + Math.abs(x), x + 2, -9], 1.1, 0.4, '#14121c');
      ink(g, P('M0 -32Q-4 -20 -5.6 -8.4M0 -32Q4 -20 5.6 -8.4'), 0.6);
      fill(g, oval(2, -18, 3.6, 3.2), '#ffffff');
      ink(g, oval(2, -18, 3.6, 3.2), 0.9);
      fill(g, oval(3.2, -18, 1.5), '#14121c');
      const tongue = P('M0 -12.4Q4 -13 7 -12Q8 -6 5.4 -4Q3 -7 0 -12.4Z');
      fill(g, tongue, '#ffffff');
      ink(g, tongue, 0.8);
      ink(g, p, 1.1);
    },
    (g) => { // a small monk with one eye, carrying tofu
      const robe = P('M-8 0Q-8 -14 0 -16Q8 -14 8 0Z');
      ink(g, robe, 2.4, '#ffffff');
      fill(g, robe, '#14121c');
      ink(g, P('M-1 -15L4 -6M3 -15L-3 0'), 0.6, '#ffffff');
      const head = oval(0.6, -20, 6.6, 6);
      ink(g, head, 2.4, '#ffffff');
      fill(g, head, '#ffffff');
      dots(g, [-6, -19, 7, -14], 1.1, 0.26, '#14121c');
      ink(g, head, 1);
      fill(g, oval(2, -20.6, 3.6, 3), '#ffffff');
      ink(g, oval(2, -20.6, 3.6, 3), 0.9);
      fill(g, oval(3.2, -20.6, 1.5), '#14121c');
      ink(g, P('M0 -15.6Q3 -14 5.6 -15.8'), 0.7);
      const hat = P('M-10 -23.6L1 -31L11.6 -23.6Q1 -21.4 -10 -23.6Z');
      ink(g, hat, 2, '#ffffff');
      fill(g, hat, '#ffffff');
      ink(g, P('M1 -31L-5 -23M1 -31L1 -22.6M1 -31L7 -23'), 0.5);
      ink(g, hat, 1);
      const tray = P('M5 -9H15V-7.4H5ZM7 -13H13V-9H7Z');
      ink(g, tray, 1.8, '#ffffff');
      fill(g, tray, '#ffffff');
      ink(g, tray, 0.8);
    },
    (g) => { // a fox who has been to more of these than you
      for (const a of [-0.5, 0, 0.5]) at(g, -7, -6, () => {
        g.rotate(a - 0.5);
        const tail = P('M0 0Q-9 -2 -9 -12Q-8 -19 -3 -20Q-5 -12 1 -5Z');
        ink(g, tail, 2, '#ffffff');
        fill(g, tail, '#ffffff');
        fill(g, P('M-9 -13Q-8 -19 -3 -20Q-4.4 -16 -3.6 -13Q-6 -15 -9 -13Z'), '#14121c');
        ink(g, tail, 0.8);
      });
      const p = P('M-9 0Q-9 -9 -2 -10Q3 -11 5 -15L4 -21L8 -18.6L11.6 -21.6L12 -16Q18 -13 18.6 -11Q15 -9.4 11 -10Q10 -5 10 0H6.4L6 -5Q1 -4 -4 -5L-5 0Z');
      ink(g, p, 2.4, '#ffffff');
      fill(g, p, '#ffffff');
      ink(g, p, 1);
      manga.stroke(g, 9.6, -15.4, 13.4, -14, 1.3);
      fill(g, oval(18.2, -11.2, 0.9), '#14121c');
      ink(g, P('M12 -11.4l4 1.4M11.4 -10.6l3 2'), 0.4);
    },
    (g) => { // the late Mrs. Somebody
      const p = P('M-7 -4Q-9 -18 -5 -24Q0 -30 6 -24Q9 -18 7 -8Q12 -6 14 -1Q8 -3 6 1Q3 -4 0 1Q-3 -4 -7 -4Z');
      ink(g, p, 2.4, '#ffffff');
      fill(g, p, '#ffffff');
      dots(g, [-8, -13, 14, 1], 1.1, (x, y) => 0.42 * ((y + 13) / 14), '#14121c');
      ink(g, p, 1);
      fill(g, P('M-6 -8Q-9 -20 -5.4 -25Q0 -31 6.4 -25Q8 -21 7.4 -16Q5 -23 1 -24Q-2 -18 -2.4 -9Q-4 -7 -6 -8Z'), '#14121c');
      fill(g, P('M-1 -26L2.4 -31L5 -25.4Z'), '#ffffff');
      ink(g, P('M-1 -26L2.4 -31L5 -25.4Z'), 0.7);
      ink(g, P('M1.6 -19.6h2M5 -19.4h1.6'), 0.8);
      ink(g, oval(4, -16, 0.9, 1.2), 0.6);
      for (const y of [-13, -10.6]) {
        const hand = P(`M4 ${y}Q9 ${y - 2} 12 ${y - 0.6}Q13 ${y + 3} 11.6 ${y + 3}Q10 ${y + 1} 5 ${y + 2.4}Z`);
        fill(g, hand, '#ffffff');
        ink(g, hand, 0.7);
      }
    },
    (g) => { // a door that watches you back
      const p = P('M-9 -30H9V-2H-9Z');
      ink(g, p, 2.6, '#ffffff');
      fill(g, p, '#ffffff');
      for (let i = 0; i < 6; i++) {
        const [x, y] = [-4.5 + (i % 2) * 9, -25 + Math.floor(i / 2) * 9.2];
        fill(g, oval(x, y, 3.3, 2.7), '#ffffff');
        ink(g, oval(x, y, 3.3, 2.7), 0.6);
        fill(g, oval(x + 1.2, y, 1.4), '#14121c');
        manga.stroke(g, x - 3.6, y - 2, x + 4, y - 3.2, 0.9);
      }
      ink(g, P('M0 -30V-2M-9 -20.6H9M-9 -11.4H9'), 1);
      ink(g, p, 1.5);
      for (const x of [-5, 5]) ink(g, P(`M${x} -2V0H${x + 2.4}`), 1.2);
    },
    (g) => { // a tanuki with a bottle and no plans
      const body = oval(0, -10, 10, 10);
      ink(g, body, 2.4, '#ffffff');
      fill(g, body, '#ffffff');
      dots(g, [-10, -20, 10, 0], 1.1, 0.4, '#14121c');
      fill(g, oval(2, -8.6, 6.6, 7), '#ffffff');
      ink(g, oval(2, -8.6, 6.6, 7), 0.6);
      ink(g, body, 1);
      const head = P('M-7 -20Q-8 -27 -5.4 -30L-2 -27.4Q1 -28.4 4 -27.4L7.6 -30Q10 -26 9 -20Q5 -16 1 -16Q-4 -16 -7 -20Z');
      ink(g, head, 2.2, '#ffffff');
      fill(g, head, '#ffffff');
      for (const x of [-1.6, 5]) {
        fill(g, oval(x, -22, 2.5, 2.1), '#14121c');
        fill(g, oval(x + 0.5, -22.4, 0.8), '#ffffff');
      }
      fill(g, oval(2.6, -19.4, 1.3, 0.9), '#14121c');
      ink(g, head, 1);
      const jug = P('M9 -14H12V-11.6Q15 -10 15 -6V-1H7V-6Q7 -10 9 -11.6Z');
      ink(g, jug, 2, '#ffffff');
      fill(g, jug, '#14121c');
      ink(g, P('M9 -6h4'), 0.9, '#ffffff');
    },
    (g) => { // a neck, and eventually a person
      const kimono = P('M-8 0Q-8 -10 -2 -12H4Q9 -10 8 0Z');
      ink(g, kimono, 2.4, '#ffffff');
      fill(g, kimono, '#ffffff');
      dots(g, [-8, -12, 9, 0], 1.6, 0.5, '#14121c');
      ink(g, kimono, 1);
      const neck = P('M1 -11Q-9 -16 -3 -21T5 -28Q6 -32 10 -31');
      ink(g, neck, 5.4, '#ffffff');
      ink(g, neck, 3.8);
      ink(g, neck, 2.2, '#ffffff');
      const head = oval(12, -31, 4.4, 4);
      ink(g, head, 1.8, '#ffffff');
      fill(g, head, '#ffffff');
      fill(g, P('M7 -31Q7 -37 12.6 -36.4Q17 -35.6 16 -32Q13 -34.4 9.6 -32.6Q10 -29 8 -28Z'), '#14121c');
      fill(g, oval(9, -37, 2), '#14121c');
      ink(g, P('M12.4 -31.4h1.6M15 -31.4h0.9M13 -28.8h1.6'), 0.6);
      ink(g, head, 0.8);
    },
  ];

  // ---------- five stops on the way through time ----------
  // Each paints a whole strip, W by H, and says what year it is.
  const ERAS = [
    ['1,000,000 B.C.', 'A LITTLE EARLY.', (c, W, H) => {
      fill(c, P(`M-9 -9H${W + 9}V${H + 9}H-9Z`), '#ffb43a');
      dots(c, [-6, -6, W + 6, H * 0.8], 2.7, (x, y) => 1.4 * Math.max(0, 1 - y / (H * 0.75)), '#ee4a2a');
      const vx = W * 0.72;
      print(c, `M${vx - 70} ${H}L${vx - 16} ${H - 66}H${vx + 16}L${vx + 74} ${H}Z`, '#a8502a', '#4a1f2a', [vx - 70, H - 40, vx + 76, H], 1.6, 0.6);
      print(c, `M${vx - 16} ${H - 66}Q${vx} ${H - 60} ${vx + 16} ${H - 66}L${vx + 11} ${H - 46}L${vx + 5} ${H - 54}L${vx - 2} ${H - 38}L${vx - 8} ${H - 54}Z`, '#ffe23a', '#ff7a1a', [vx - 16, H - 56, vx + 16, H - 36], 1.2, 0.6);
      for (const [x, r] of [[W * 0.14, 1], [W * 0.38, 0.72], [W * 0.92, 0.85]]) at(c, x, H, () => {
        c.scale(r, r);
        print(c, 'M-46 0Q-38 -8 -26 -20Q-10 -34 8 -26Q18 -24 22 -40Q24 -56 34 -58Q44 -58 44 -52Q42 -48 35 -48Q34 -30 26 -14V0H16V-10Q4 -6 -6 -9V0H-16V-10Q-30 -4 -46 0Z', '#4fae5a', '#1a5a4a', [-46, -26, 46, 0], 1.5, 0.6);
        fill(c, oval(39, -54, 1.4), '#14121c');
      });
    }],
    ['1066', 'PARKING WAS WORSE.', (c, W, H) => {
      fill(c, P(`M-9 -9H${W + 9}V${H + 9}H-9Z`), '#8fd8f5');
      dots(c, [-6, -6, W + 6, H], 2.7, (x, y) => 1.3 * Math.max(0, 1 - y / H), '#2a7fd6');
      print(c, `M-9 ${H - 16}Q${W * 0.25} ${H - 34} ${W * 0.5} ${H - 20}T${W + 9} ${H - 22}V${H + 9}H-9Z`, '#7ccf4e', '#2a8a4a', [-9, H - 16, W + 9, H], 1.4, 0.55);
      const cx = W * 0.27;
      const keep = [];
      for (const [x, w, h] of [[-52, 22, 58], [30, 22, 58], [-30, 60, 40], [-12, 24, 74]]) keep.push(`M${cx + x} ${H - 8}V${H - h}h${w / 5}v5h${w / 5}v-5h${w / 5}v5h${w / 5}v-5h${w / 5}V${H - 8}Z`);
      for (const d of keep) print(c, d, '#d8d0c0', '#7a7090', [cx - 54, H - 40, cx + 54, H], 1.4, 0.55);
      print(c, `M${cx - 9} ${H - 8}V${H - 24}Q${cx} ${H - 36} ${cx + 9} ${H - 24}V${H - 8}Z`, '#5a3a2a', null, null, 1.2);
      for (const [x, y, k] of [[cx - 41, H - 62, '#ee2a2a'], [cx + 41, H - 62, '#ffd91a'], [cx, H - 78, '#ee2a2a']]) {
        ink(c, P(`M${x} ${y + 6}V${y - 12}`), 1.2);
        print(c, `M${x} ${y - 12}L${x + 14} ${y - 8}L${x} ${y - 4}Z`, k, null, null, 0.9);
      }
      for (let i = 0; i < 9; i++) {
        const x = W * 0.55 + i * W * 0.05;
        ink(c, P(`M${x} ${H - 4}V${H - 46}`), 1.4);
        print(c, `M${x} ${H - 45}L${x + 9} ${H - 41}L${x} ${H - 37}Z`, i % 2 ? '#2456d6' : '#ee2a2a', null, null, 0.8);
        print(c, oval(x, H - 14, 6, 7), '#c9d4e6', '#5a6a9a', [x - 6, H - 14, x + 7, H - 6], 1, 0.5);
        ink(c, P(`M${x - 4} ${H - 15}H${x + 4}M${x} ${H - 19}V${H - 9}`), 0.9);
      }
    }],
    ['1969', 'ONE SMALL HOP.', (c, W, H) => {
      fill(c, P(`M-9 -9H${W + 9}V${H + 9}H-9Z`), '#1a1a4a');
      for (let i = 0; i < 90; i++) fill(c, oval(hash(i, 1) * W, hash(i, 2) * H * 0.8, 0.3 + hash(i, 3) * 0.8), i % 6 ? '#ffffff' : '#ffe23a');
      const ex = W * 0.8;
      print(c, oval(ex, 30, 21), '#3f8fe0', '#1a3a9a', [ex - 21, 28, ex + 23, 52], 1.3, 0.55);
      print(c, `M${ex - 14} 20Q${ex - 4} 12 ${ex + 4} 20Q${ex} 28 ${ex - 7} 27ZM${ex + 2} 34Q${ex + 14} 28 ${ex + 14} 38Q${ex + 6} 46 ${ex + 2} 34Z`, '#7ccf4e', null, null, 0.9);
      print(c, `M-9 ${H - 14}Q${W * 0.2} ${H - 26} ${W * 0.45} ${H - 15}T${W + 9} ${H - 18}V${H + 9}H-9Z`, '#e8e0d0', '#8a7f9a', [-9, H - 14, W + 9, H], 1.5, 0.6);
      for (let i = 0; i < 9; i++) ink(c, oval(W * (0.06 + i * 0.115), H - 6 - (i % 3) * 3, 6 + (i % 2) * 5, 1.8), 1, '#6a5f7a');
      const lx = W * 0.22;
      ink(c, P(`M${lx - 12} ${H - 24}L${lx - 22} ${H - 8}M${lx + 12} ${H - 24}L${lx + 22} ${H - 8}M${lx} ${H - 24}V${H - 8}`), 1.8);
      print(c, `M${lx - 15} ${H - 34}H${lx + 15}V${H - 22}H${lx - 15}Z`, '#ffd91a', '#c47a00', [lx - 15, H - 28, lx + 16, H - 21], 1.3);
      print(c, `M${lx - 11} ${H - 34}L${lx - 13} ${H - 48}L${lx} ${H - 56}L${lx + 13} ${H - 48}L${lx + 11} ${H - 34}Z`, '#c9d4e6', '#5a6a9a', [lx - 13, H - 44, lx + 14, H - 34], 1.3);
      print(c, `M${lx - 5} ${H - 46}h7l-3 6h-5Z`, '#6fd3f2', null, null, 0.9);
      const fx = W * 0.42;
      ink(c, P(`M${fx} ${H - 12}V${H - 52}`), 1.6);
      print(c, `M${fx} ${H - 52}H${fx + 27}V${H - 35}H${fx}Z`, '#ffffff', null, null, 1.1);
      at(c, fx + 13.4, H - 43, () => comic.frog(c, 0, 0, 1, 'ok'));
    }],
    ['1977', 'STILL COOL.', (c, W, H) => {
      fill(c, P(`M-9 -9H${W + 9}V${H + 9}H-9Z`), '#7a1fa8');
      dots(c, [-6, -6, W + 6, H], 2.7, (x, y) => 1.35 * Math.max(0, 1 - Math.hypot(x - W / 2, (y - 20) * 2) / (W * 0.55)), '#ff5ab0');
      for (let i = 0; i < 13; i++) {
        const x = (i / 12) * W;
        const p = P(`M${W / 2} 20L${x - 9 + (x - W / 2) * 0.4} ${H + 9}H${x + 9 + (x - W / 2) * 0.4}Z`);
        c.globalAlpha = 0.4;
        fill(c, p, ['#ffe23a', '#6fd3f2', '#ff8c1a'][i % 3]);
        c.globalAlpha = 1;
      }
      const n = Math.ceil(W / 22);
      for (let j = 0; j < 2; j++) for (let i = -1; i <= n; i++) print(c, `M${i * 22 + j * -9} ${H - 14 + j * 8}h22l-9 8h-22Z`, ['#ee2a7a', '#ffe23a', '#2aa8e8', '#9be23a'][(i + j * 3 + 8) % 4], null, null, 1.1);
      ink(c, P(`M${W / 2} -9V6`), 1.6);
      const ball = oval(W / 2, 21, 16);
      print(c, ball, '#c9d4e6', '#5a6a9a', [W / 2 - 16, 21, W / 2 + 18, 38], 1.4, 0.5);
      inside(c, ball, () => {
        for (let i = -4; i <= 4; i++) ink(c, P(`M${W / 2 - 17} ${21 + i * 4}Q${W / 2} ${21 + i * 4.8} ${W / 2 + 17} ${21 + i * 4}M${W / 2 + i * 4} 4Q${W / 2 + i * 5.4} 21 ${W / 2 + i * 4} 38`), 0.7);
        for (let i = 0; i < 9; i++) fill(c, oval(W / 2 - 11 + hash(i, 4) * 22, 10 + hash(i, 5) * 20, 1.5), '#ffffff');
      });
      ink(c, ball, 1.5);
      for (const x of [W * 0.12, W * 0.88]) {
        print(c, `M${x - 14} ${H - 12}V${H - 60}H${x + 14}V${H - 12}Z`, '#3a2068', '#120828', [x - 14, H - 40, x + 15, H - 12], 1.4);
        for (const [y, r] of [[H - 27, 9], [H - 47, 6.4]]) {
          print(c, oval(x, y, r), '#14121c', null, null, 1.2);
          ink(c, oval(x, y, r * 0.6), 1, '#ff5ab0');
        }
      }
    }],
    ['3000', 'NO WHEELS. AWKWARD.', (c, W, H) => {
      fill(c, P(`M-9 -9H${W + 9}V${H + 9}H-9Z`), '#1fc0b8');
      dots(c, [-6, -6, W + 6, H], 2.7, (x, y) => 1.4 * Math.max(0, 1 - y / (H * 0.9)), '#1a3a9a');
      print(c, oval(W * 0.16, 24, 15), '#ffe9f4', '#ff8ac0', [W * 0.16 - 15, 22, W * 0.16 + 17, 40], 1.2, 0.5);
      for (let i = 0; i < Math.ceil(W / 34) + 1; i++) {
        const x = i * 34 + hash(i, 6) * 12;
        const h = 34 + hash(i, 7) * 40;
        const color = ['#ff7ab8', '#ffe23a', '#c9f0ff', '#a07aff'][i % 4];
        if (i % 3 === 0) print(c, `M${x + 8} ${H + 4}L${x + 11} ${H - h}Q${x + 14} ${H - h - 16} ${x + 17} ${H - h}L${x + 20} ${H + 4}Z`, color, '#5a2a9a', [x + 6, H - h * 0.6, x + 23, H], 1.3, 0.5);
        else if (i % 3 === 1) {
          print(c, `M${x + 11} ${H + 4}V${H - h}H${x + 16}V${H + 4}Z`, '#c9d4e6', '#5a6a9a', [x + 11, H - h, x + 17, H], 1.1);
          print(c, `M${x - 3} ${H - h + 3}Q${x + 13.5} ${H - h + 13} ${x + 30} ${H - h + 3}Q${x + 26} ${H - h - 9} ${x + 13.5} ${H - h - 9}Q${x + 1} ${H - h - 9} ${x - 3} ${H - h + 3}Z`, color, '#5a2a9a', [x - 3, H - h, x + 31, H - h + 9], 1.3, 0.5);
        } else print(c, `M${x} ${H + 4}V${H - h * 0.8}a13 13 0 0 1 26 0V${H + 4}Z`, color, '#5a2a9a', [x, H - h * 0.5, x + 27, H], 1.3, 0.5);
        for (let q = 0; q < 4; q++) fill(c, oval(x + 13.4, H - h + 24 + q * 10, 1.6), '#ffffff');
      }
      ink(c, P(`M-9 ${H - 22}Q${W * 0.3} ${H - 40} ${W * 0.55} ${H - 24}T${W + 9} ${H - 34}`), 6);
      ink(c, P(`M-9 ${H - 22}Q${W * 0.3} ${H - 40} ${W * 0.55} ${H - 24}T${W + 9} ${H - 34}`), 3.6, '#e8fbff');
    }],
  ];

  // ---------- windows nobody asked for ----------
  const ADS = [
    ['million', 58, 29, 'Congratulations!!!', (c, w) => {
      c.fillStyle = down(c, 0, 24, '#fff36a', '#ffb01a');
      c.fillRect(0, 0, w, 24);
      neat(c, 'YOU ARE THE', w / 2, 4.6, 4, '#c4141a');
      neat(c, '1,000,000th', w / 2, 10.6, 7.4, '#c4141a');
      neat(c, 'FROG!!!', w / 2, 16.6, 4.6, '#0a4ac0');
      okay(c, w / 2 - 4.5, 19.4, 'CLAIM');
    }, BAD],
    ['smile', 46, 26, 'FREE smileys', (c, w) => {
      for (let i = 0; i < 6; i++) {
        const [x, y] = [7 + (i % 3) * 9, 5.6 + Math.floor(i / 3) * 8.4];
        aero.sheen(c, oval(x, y, 3.4), [x - 3.4, y - 3.4, 6.8, 6.8], WARN);
        for (const d of [-1.1, 1.1]) fill(c, oval(x + d, y - 0.8, 0.5, 0.8), '#3a2a0a');
        ink(c, P(i === 4 ? `M${x - 1.4} ${y + 1.6}h2.8` : `M${x - 1.6} ${y + 0.8}Q${x} ${y + 2.8} ${x + 1.6} ${y + 0.8}`), 0.5, '#3a2a0a');
      }
      neat(c, '50 FREE!', w - 9, 6, 3, '#c4141a');
      okay(c, w - 13.5, 12, 'Get!');
    }, ['#ffe0f0', '#ff6ab8', '#c4286e']],
    ['ram', 48, 22, 'Notice', (c) => (sign(c, 6, 7, 3.6, 'i', INFO), neat(c, 'Download more', 12, 5, 3.2, '#12324a', 'left'), neat(c, 'lily pads?', 12, 9, 3.2, '#12324a', 'left'), okay(c, 24, 12, 'Yes'), okay(c, 35, 12, 'Yes!'))],
    ['toolbar', 60, 16, 'Pond Toolbar 7 has installed itself', (c, w) => {
      aero.sheen(c, box(2, 2, w - 4, 6, 1.4), [2, 2, w - 4, 6], ['#ffffff', '#dfe9f2', '#a8bccc']);
      for (let i = 0; i < 7; i++) sign(c, 6 + i * 8, 5, 2.1, 'POND!?*'[i], [INFO, WARN, BAD][i % 3]);
    }],
  ];
  const windowOf = (i, k) => {
    const list = [...ADS, ...DIALOGS];
    const [id, w, h, title, paint, tint] = list[i % list.length];
    return [popup(id, k, w, h, title, paint, tint), w, h];
  };

  Object.assign(Moves, {
    // Clay octopus: the car goes up, and everything else joins it.
    'body.octopus': {
      length: 6.6,
      step(car, real, dt, pose) {
        const t = Math.floor(real * 12) / 12;
        const on = hold(t, 0.7, 6.6, 0.8);
        const q = (t % 1) / 1;
        const high = Math.min(38, car.world.H / car.world.S - car.h / car.world.S - 18);
        pose.dy = on * (9 + 4 * q * (1 - q) * high);
        pose.spin = t > 1 && t < 5.9 ? ease(between(q, 0.1, 0.9)) * TAU * (Math.floor(t) % 2 ? 1 : -1) : 0;
        pose.sy = q < 0.08 && on > 0.5 ? 0.86 : 1;
      },
      arms: (v) => [-104, -66, -30, 30, 66, 104].map((d) => v.cx + d).filter((x) => x > 6 && x < v.W - 6),
      reach: (x, v, t, on) => (Math.abs(x - v.cx) < 40 ? 17 : 34) * on + Math.sin(t * 4 + x) * 2,
      under(car, real) {
        const t = Math.floor(real * 12) / 12;
        stage(car, (g, v) => {
          const on = hold(t, 0.7, 6.6, 0.8);
          for (const x of this.arms(v)) {
            const inner = Math.abs(x - v.cx) < 40;
            const lean = inner ? (v.cx - x) * 0.62 : Math.sin(t * 2.4 + x) * 7;
            const tall = this.reach(x, v, t, on) + 7;
            arm(g, v.unit, 13, (q) => [x + lean * q * q + Math.sin(q * 6 + t * 5 + x) * 3 * q * (1 - q) * 2, v.H + 6 - q * tall], 1.5);
          }
        });
      },
      over(car, real) {
        const t = Math.floor(real * 12) / 12;
        stage(car, (g, v) => {
          const on = hold(t, 0.7, 6.6, 0.8);
          if (on < 0.9) return;
          // Balls, a star and a bemused fish going round the outside arms.
          const hands = this.arms(v).filter((x) => Math.abs(x - v.cx) > 40);
          const things = [['#e8586a', 0], ['#ffd84a', 1], ['#4f9fd0', 0], ['#6cb046', 2], ['#ffb52e', 0], ['#f48fb8', 1]];
          things.forEach(([color, kind], i) => {
            const n = hands.length;
            if (n < 2) return;
            const p = t * 1.1 + i / things.length * n;
            const from = hands[Math.floor(p) % n];
            const to = hands[(Math.floor(p) + 1) % n];
            const q = p % 1;
            const img = baked(`octopus.toy.${i}.${Math.floor(t * 12) % 2}`, 13, 13, v.unit, (c) => {
              const rand = rng(i + 2);
              if (kind === 1) press(c, Array.from({ length: 10 }, (_, a) => [6.5 + Math.cos((a / 10) * TAU) * (a % 2 ? 2.8 : 5.8), 6.5 + Math.sin((a / 10) * TAU) * (a % 2 ? 2.8 : 5.8)]), color, rand, 0.3);
              else if (kind === 2) {
                press(c, [[10, 6.5], [12.6, 3.4], [12.6, 9.6]], color, rand, 0.2);
                press(c, [[0.6, 6.6], [3.4, 3.2], [8, 3], [11, 6], [8, 10], [3.4, 9.8]], color, rand, 0.3);
                clay.ball(c, 3.6, 5.8, 1.3, '#fbf6ea', '', '', rand);
                fill(c, oval(3.6, 5.8, 0.6), '#241c1a');
              } else clay.ball(c, 6.5, 6.5, 4.6, color, '', '', rand);
            });
            const far = Math.abs(to - from);
            at(g, from + (to - from) * q, v.H - 38 - 4 * q * (1 - q) * Math.min(v.H - 52, 16 + far * 0.2), () => {
              g.rotate(t * 5 + i);
              g.translate(-6.5, -6.5);
              lay(g, img);
            });
          });
        });
      },
    },

    // Seven ninjas. One of them has a driving licence.
    'body.ninja': {
      length: 7,
      start: (car) => (car.popped = 0),
      slots(v) {
        const n = Math.max(3, Math.min(8, Math.floor(v.W / 62)));
        const all = Array.from({ length: n }, (_, i) => ((i + 0.5) / n) * v.W);
        return all.filter((x) => Math.abs(x - v.cx) > 44);
      },
      where(v, i, t) {
        const s = this.slots(v);
        const step = between(t, 1.3, 3.7) * 5;
        const pick = (n) => s[(i * 3 + n * (n % 2 ? 2 : 5) + i * n) % s.length];
        const [a, b] = [pick(Math.floor(step)), pick(Math.floor(step) + 1)];
        const q = ease(between(step % 1, 0.3, 0.9));
        return [step >= 5 ? s[i] : a + (b - a) * q, step < 5 && q > 0 && q < 1 ? b - a : 0];
      },
      gone: (i) => 4 + i * 0.24,
      step(car, t, dt, pose) {
        pose.dy = t > 0.35 && t < 0.75 ? Math.sin(between(t, 0.35, 0.75) * Math.PI) * 12 : 0;
        pose.sx = t > 0.2 && t < 0.35 ? 1.1 : 1;
        stage(car, (g, v) => {
          const s = this.slots(v);
          const poof = (x) => {
            for (let q = 0; q < 6; q++) bit(car, v, x - 13 + (Math.random() - 0.5) * 34, v.H + 8 - Math.random() * 18, { vx: (Math.random() - 0.5) * 90, vy: 25 + Math.random() * 40, life: 0.7, art: Styles.puff('manga', v.unit), front: true });
          };
          if (t > 0.7 && !car.popped) {
            car.popped = 1;
            s.forEach(poof);
          }
          for (let i = 0; i < s.length; i++) if (t > this.gone(i) && car.popped === i + 1) {
            car.popped = i + 2;
            poof(s[i]);
          }
          if (t > 1.4 && t < 3.6 && Math.random() < dt * 7) {
            const way = Math.random() < 0.5 ? 1 : -1;
            bit(car, v, way > 0 ? -10 : v.W, v.H - 22 - Math.random() * (v.H - 40), { vx: way * 900, vy: 0, life: 2, front: true, art: baked('ninja.star', 12, 12, v.unit, (c) => shuriken(c, 6, 6, 5, 0.3)) });
          }
        });
      },
      under(car, t) {
        stage(car, (g, v) => {
          const s = this.slots(v);
          if (t < 0.8) return;
          for (let i = 0; i < s.length; i++) {
            if (t > this.gone(i)) continue;
            const [x, dash] = this.where(v, i, t);
            if (dash) for (let q = 0; q < 6; q++) manga.stroke(g, x, v.H - 4 - q * 3.4, x - clamp(dash, -90, 90) * (0.5 + hash(q, i) * 0.6), v.H - 4 - q * 3.4, 1.5);
            g.save();
            g.globalAlpha = dash ? 0.65 : 1;
            at(g, x, v.H, () => {
              if (dash < 0) g.scale(-1, 1);
              giant(g, v, car.body, 0, 0, 1, { time: t + i, speed: dash ? 0.6 : 0, look: 1, mood: t > 3.8 && i % 2 ? 'scared' : 'ok', roll: dash ? 20 : 0 });
            });
            g.restore();
          }
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          const s = this.slots(v);
          const word = (x, k, size = 13) => ['bo', 'n'].forEach((c, q) => kana(g, c, x - size + q * size * 1.1, v.H - 44 - q * 3, size * k, -0.1));
          if (t > 0.7 && t < 1.25) s.forEach((x, i) => word(x, pop(between(t, 0.7 + i * 0.02, 0.9 + i * 0.02))));
          s.forEach((x, i) => {
            const a = this.gone(i);
            if (t > a && t < a + 0.45) word(x, pop(between(t, a, a + 0.15)), 11);
          });
          const quiet = Math.min(pop(between(t, 5.9, 6.1)), ease(between(t, 7, 6.8)));
          if (quiet > 0.02) ['shi', 'long', 'n'].forEach((c, q) => kana(g, c, clamp(v.cx, 34, v.W - 34) - 28 + q * 19, Math.max(4, v.H - v.tall - 26), 15 * quiet, 0));
          if (t > 5.8) at(g, v.cx + 40 - (t - 5.8) * 60, v.H - 40 + (t - 5.8) * 24, () => {
            g.rotate(t * 3);
            const leaf = P('M-3.4 0Q0 -2.4 3.4 0Q0 2.4 -3.4 0Z');
            ink(g, leaf, 1.4, '#ffffff');
            fill(g, leaf, '#14121c');
          });
        });
      },
    },

    // The cemetery wakes up. It's not a morning person.
    'body.crypt': {
      length: 7.2,
      flashes: [0.9, 1.02, 2.5, 3.4, 3.5],
      step(car, t, dt, pose) {
        pose.dy = t > 3.6 && t < 4.3 ? Math.sin(between(t, 3.6, 4.3) * Math.PI) * 20 : 0;
        pose.dx = t > 2.6 && t < 3.6 ? Math.sin(t * 60) * 0.9 : 0;
        pose.spin = t > 3.6 && t < 4.3 ? Math.sin(t * 30) * 0.12 : 0;
      },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.7, 7.2, 0.8);
          const soft = fine(v, 3);
          g.save();
          g.globalAlpha = on;
          lay(g, baked(`crypt.night.${Math.round(v.W)}`, v.W, v.H, soft, (c) => {
            c.fillStyle = down(c, 0, v.H, 'rgba(24, 12, 60, 0.75)', 'rgba(43, 26, 90, 0.96)');
            c.fillRect(-9, -9, v.W + 18, v.H + 18);
            dots(c, [0, 0, v.W, v.H], 2.8, (x, y) => 1.5 * Math.max(0, (y / v.H) - 0.35), '#3f9a3a');
          }));
          g.restore();
          const mx = v.cx > v.W * 0.5 ? v.W * 0.2 : v.W * 0.8;
          const rise = ease(between(t, 0.3, 1.2)) * on;
          print(g, oval(mx, v.H - 20 - 50 * rise, 17 * Math.max(0.05, on)), '#e8f56a', '#9ac22a', [mx - 17, v.H - 24 - 50 * rise, mx + 18, v.H], 1.3, 0.5);
          // Graves pop up like bad news.
          const n = Math.ceil(v.W / 38);
          for (let i = 0; i < n; i++) {
            const x = (i + 0.3 + hash(i, 5) * 0.4) * 38;
            const k = Math.min(pop(between(t, 0.5 + (i % 6) * 0.08, 0.85 + (i % 6) * 0.08)), on);
            if (Math.abs(x - v.cx) < 32 || k < 0.03) continue;
            const kind = Math.floor(hash(i, 7) * 3);
            const stone = baked(`crypt.stone.${kind}`, 26, 32, soft, (c) => {
              print(c, ['M2 32V11Q2 1 13 1T24 11V32Z', 'M9 32V17H1V10H9V1H17V10H25V17H17V32Z', 'M3 32V9L13 1L23 9V32Z'][kind], '#a8b0c8', '#4a4f7a', [1, 12, 26, 32], 1.3, 0.5);
              if (kind === 1) return;
              c.font = 'bold 5.4px Georgia, serif';
              c.textAlign = 'center';
              c.fillStyle = '#14121c';
              c.fillText(kind ? 'BRB' : 'R.I.P.', 13, 15);
            });
            at(g, x, v.H + 1, () => {
              g.rotate((hash(i, 9) - 0.5) * 0.3);
              g.scale(1, k);
              g.translate(-13, -32);
              lay(g, stone);
            });
            // And hands, between them.
            const up = Math.min(ease(between(t, 1.7 + hash(i, 11), 2.2 + hash(i, 11))), on);
            if (i % 2 && up > 0.02) at(g, x + 19, v.H + 26 - 26 * up, () => {
              g.rotate(Math.sin(t * 4 + i) * 0.22);
              const hand = P('M-3.4 6V-8Q-8 -12 -7.4 -14.6Q-5.6 -15.4 -3.6 -12.4V-20Q-2.6 -22 -1.6 -20V-14V-22Q-0.4 -24 0.6 -22V-14V-21Q1.8 -22.8 2.8 -21V-13.4V-18Q4 -19.4 4.8 -18V-9L3.4 -6V6Z');
              ink(g, hand, 2.4, '#ffffff');
              print(g, hand, '#7ccf4e', '#1f6a3a', [-8, -10, 5, 6], 1, 0.45);
              const cuff = P('M-5 3L-3.6 -2L-1 1L1 -2L3 1L4.6 -2L5.6 3V7H-5Z');
              print(g, cuff, '#6a3aa0', null, null, 0.9);
            });
          }
          // Lightning.
          for (const [i, when] of this.flashes.entries()) {
            const q = between(t, when, when + 0.22);
            if (q <= 0 || q >= 1) continue;
            const rand = rng(i + 20);
            let [x, y] = [v.W * (0.15 + rand() * 0.7), -4];
            const p = P(`M${x} ${y}`);
            while (y < v.H * 0.8) {
              x += (rand() - 0.5) * 34;
              y += 8 + rand() * 9;
              p.lineTo(x, y);
            }
            fill(g, P(`M-2 -2H${v.W + 2}V${v.H + 2}H-2Z`), `rgba(255, 255, 255, ${(1 - q) * 0.75})`);
            ink(g, p, 5);
            ink(g, p, 2.6, '#ffe23a');
          }
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          for (const when of [0.9, 2.5]) {
            const k = pop(between(t, when, when + 0.2)) * ease(between(t, when + 0.9, when + 0.7));
            if (k > 0.02) lettering(g, 'KRAKK!', v.W * (when < 1 ? 0.3 : 0.7), v.H * 0.32, 16 * k, { fill: '#ffe23a', turn: when < 1 ? -0.12 : 0.1 });
          }
          // Everything with wings leaves at once.
          if (t > 1.8 && t < 5.2) for (let i = 0; i < 26; i++) {
            const q = (t - 1.8) * (0.34 + hash(i, 13) * 0.24) + hash(i, 14) * 0.4 - 0.3;
            if (q < 0 || q > 1) continue;
            const x = q * (v.W + 40) - 20;
            const y = v.H * (0.75 - q * 0.5) - hash(i, 15) * 40 + Math.sin(t * 6 + i) * 5;
            const r = 1.2 + hash(i, 16) * 1.3;
            const f = Math.sin(t * 24 + i) * 2;
            at(g, x, y, () => {
              g.scale(r, r);
              const bat = P(`M0 0Q-2 ${-1 - f} -4.4 ${-f}Q-3.4 ${1.2 - f * 0.5} -1 1.4L0 2L1 1.4Q3.4 ${1.2 - f * 0.5} 4.4 ${-f}Q2 ${-1 - f} 0 0Z`);
              ink(g, bat, 0.8, 'rgba(232, 245, 106, 0.85)');
              fill(g, bat, '#14121c');
            });
          }
          // BOO.
          const k = Math.min(pop(between(t, 3.55, 3.85)), ease(between(t, 6, 5.5)));
          if (k > 0.02) {
            const room = v.H - v.tall - 6;
            const size = clamp(room / 40, 0.8, 2) * k;
            const x = clamp(v.cx, 60, v.W - 60);
            at(g, x, v.H - v.tall + 6, () => {
              g.scale(size, size);
              g.rotate(Math.sin(t * 5) * 0.05);
              const sway = Math.sin(t * 6) * 2;
              const ghost = P(`M-19 4C-22 -14 -18 -30 -10 -33C-11 -40 -3 -41 -1.4 -35H1.4C3 -41 11 -40 10 -33C18 -30 22 -14 19 4Q${15 + sway} -2 ${12 + sway} 3Q${8 + sway} -3 ${4 + sway} 3Q${sway} -3 ${-4 + sway} 3Q${-8 + sway} -3 ${-12 + sway} 3Q${-16 + sway} -2 -19 4Z`);
              ink(g, ghost, 4, '#ffffff');
              fill(g, ghost, '#ffffff');
              comic.tint(g, ghost, [-22, -18, 22, 4], '#8a6ae0', 0.42);
              for (const d of [-1, 1]) {
                fill(g, oval(d * 6, -32, 3, 3.6), '#14121c');
                fill(g, oval(d * 6 + 1, -33, 0.9), '#ffffff');
              }
              const mouth = oval(0, -18, 6.4, 7.6);
              fill(g, mouth, '#14121c');
              fill(g, oval(0, -13.6, 4, 2.6), '#ee2a7a');
              ink(g, ghost, 1.3);
            });
            lettering(g, 'BOO!', clamp(x + 52 * size * (x > v.W / 2 ? -1 : 1), 26, v.W - 26), v.H * 0.42, 21 * Math.min(1, k), { fill: '#9be23a', turn: 0.12 });
          }
        });
      },
    },

    // Answers must be submitted in writing.
    'body.sphinx': {
      length: 7.4,
      step(car, t, dt, pose) {
        const on = hold(t, 1, 7.4, 1);
        pose.dy = on * 7;
        pose.dx = t < 0.9 || t > 6.6 ? Math.sin(t * 50) * 0.5 : 0;
        if (Math.random() < dt * (t < 1.4 || t > 6.2 ? 34 : 8)) {
          stage(car, (g, v) => bit(car, v, Math.random() * v.W, v.H - Math.random() * 10, { vx: -120 - Math.random() * 160, vy: 10 + Math.random() * 40, life: 1, size: 1, color: Math.random() < 0.5 ? '#ffd08a' : '#e8a85a', front: true }));
        }
      },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.8, 7.4, 0.9);
          const soft = fine(v, 3);
          g.save();
          g.globalAlpha = on;
          g.fillStyle = down(g, 0, v.H, 'rgba(58, 74, 154, 0.4)', 'rgba(224, 122, 106, 0.85)', '#ffb45a', '#ffe0a0');
          g.fillRect(0, 0, v.W, v.H);
          const sx = v.cx > v.W / 2 ? v.W * 0.3 : v.W * 0.7;
          g.fillStyle = glow(g, sx, v.H - 28, 90, 'rgba(255, 252, 220, 1)', 'rgba(255, 220, 130, 0.5)', 'rgba(255, 200, 120, 0)');
          g.fillRect(0, 0, v.W, v.H);
          fill(g, oval(sx, v.H - 28, 17), '#fffbe0');
          g.restore();
          const tomb = baked('sphinx.pyramid', 120, 74, fine(v, 2), (c) => {
            const course = (px, py) => (Math.abs(((py + 60) % 4.4) - 2.2) < 0.4 ? -0.5 : 0) + (Math.abs(((px + Math.floor((py + 60) / 4.4) * 3.7 + 60) % 8) - 4) < 0.3 ? -0.4 : 0);
            marble.stone(c, P('M0 74L60 1L120 74Z'), [0, 1, 120, 73], 311, 1, course);
            fill(c, P('M60 1L120 74H80Z'), 'rgba(90, 50, 100, 0.35)');
            marble.gilt(c, P('M49.4 14L60 1L70.6 14Q60 16.4 49.4 14Z'), 1, 16, [49.4, 1, 21.2, 15]);
          });
          [[-0.36, 0.95, 0.5], [0.34, 0.8, 0.75], [-0.1, 0.55, 1], [0.12, 0.6, 1.15]].forEach(([d, size, from]) => {
            const up = Math.min(ease(between(t, from, from + 0.9)), ease(between(t, 7.2, 6.3)));
            const fit = size * Math.min(1, v.H / 96);
            const x = wrap(v.cx + d * v.W, v.W);
            at(g, x, v.H + 80 * fit * (1 - up) - 2, () => {
              g.scale(fit, fit);
              g.translate(-60, -74);
              lay(g, tomb);
            });
          });
          for (const [y, color, light, rate, amp] of [[12, '#d08a50', '#ffd896', 5, 3], [6, '#b8643a', '#ffc070', 11, 2]]) {
            const p = P(`M-4 ${v.H + 4}`);
            for (let x = -4; x <= v.W + 6; x += 5) p.lineTo(x, v.H + 14 * (1 - on) - y * on - Math.sin((x + t * rate) * 0.05) * amp - Math.abs(Math.sin((x + t * rate) * 0.021)) * amp);
            p.lineTo(v.W + 6, v.H + 4);
            p.closePath();
            g.fillStyle = down(g, v.H - y - amp * 2, v.H, light, color);
            g.fill(p);
          }
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          const say = (id, lines, from, to) => {
            const k = Math.min(pop(between(t, from, from + 0.35)), ease(between(t, to, to - 0.25)));
            if (k < 0.02) return;
            const w = 124;
            const h = lines.length * 9 + 7;
            const slab = baked(`sphinx.slab.${id}`, w, h, v.unit, (c) => {
              marble.gilt(c, P(`M0 0H${w}V${h}H0Z`), 0, h, [0, 0, w, h]);
              marble.stone(c, P(`M2.6 2.6H${w - 2.6}V${h - 2.6}H2.6Z`), [2.6, 2.6, w - 5.2, h - 5.2], 321 + id, 1);
              c.textAlign = 'center';
              c.textBaseline = 'middle';
              c.font = 'bold 6.4px Georgia, "Times New Roman", serif';
              lines.forEach((line, i) => {
                c.fillStyle = 'rgba(255, 255, 255, 0.8)';
                c.fillText(line, w / 2 + 0.3, 8.4 + i * 9, w - 12);
                c.fillStyle = '#4a3a5a';
                c.fillText(line, w / 2, 8 + i * 9, w - 12);
              });
            });
            at(g, clamp(v.cx, w / 2 + 4, v.W - w / 2 - 4), Math.max(h / 2 + 2, v.H - v.tall - h / 2 - 16), () => {
              g.scale(k, k);
              g.translate(-w / 2, -h / 2);
              lay(g, slab);
            });
          };
          say(0, ['WHAT GOES ON FOUR WHEELS', 'IN THE MORNING, FOUR AT NOON,', 'AND FOUR IN THE EVENING?'], 1.3, 4.1);
          if (t > 4.2 && t < 6.2) {
            const k = Math.min(ease(between(t, 4.2, 4.5)), ease(between(t, 6.2, 5.8)));
            g.save();
            g.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 14; i++) {
              const a = (i / 14) * TAU + t * 0.3;
              g.fillStyle = glow(g, v.cx + 14, v.H - 30, 120, `rgba(255, 226, 140, ${0.5 * k})`, 'rgba(255, 210, 110, 0)');
              g.beginPath();
              g.moveTo(v.cx + 14, v.H - 30);
              g.lineTo(v.cx + 14 + Math.cos(a - 0.07) * 160, v.H - 30 + Math.sin(a - 0.07) * 160);
              g.lineTo(v.cx + 14 + Math.cos(a + 0.07) * 160, v.H - 30 + Math.sin(a + 0.07) * 160);
              g.fill();
            }
            g.restore();
          }
          say(1, ['A CAR. IT IS ALWAYS A CAR.'], 4.35, 6.3);
        });
      },
    },

    // Your wallpaper, but it got out.
    'body.butterfly': {
      length: 7,
      step(car, t, dt, pose) {
        const on = hold(t, 1.1, 7, 1);
        pose.dy = on * (Math.min(26, car.world.H / car.world.S - 54) + Math.sin(t * 2.6) * 4);
        pose.spin = Math.sin(t * 1.9) * 0.1 * on;
        pose.dx = Math.sin(t * 1.3) * 12 * on;
      },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.8, 7, 0.9);
          g.save();
          g.globalAlpha = on;
          g.fillStyle = down(g, 0, v.H, 'rgba(63, 168, 240, 0.35)', 'rgba(140, 220, 255, 0.85)', 'rgba(230, 255, 225, 0.95)');
          g.fillRect(0, 0, v.W, v.H);
          ['255, 90, 110', '255, 180, 70', '255, 240, 90', '110, 230, 130', '90, 180, 255', '180, 120, 255'].forEach((c, i) => {
            const p = new Path2D();
            const sweep = between(t, 0.6, 2);
            p.ellipse(v.cx, v.H + 6, Math.min(210, v.W * 0.44) - i * 5, v.H - 6 - i * 4.4, 0, Math.PI, Math.PI + Math.PI * sweep);
            ink(g, p, 4.8, `rgba(${c}, 0.5)`);
            ink(g, p, 1, `rgba(255, 255, 255, 0.35)`);
          });
          aero.sun(g, v.cx > v.W / 2 ? v.W * 0.14 : v.W * 0.86, 16, 34);
          g.restore();
          const grass = P(`M-4 ${v.H + 4}`);
          for (let x = -4; x <= v.W + 6; x += 6) grass.lineTo(x, v.H + 8 - (15 + Math.sin(x * 0.045) * 4) * on);
          grass.lineTo(v.W + 6, v.H + 4);
          grass.closePath();
          g.fillStyle = down(g, v.H - 18, v.H, '#d8ff9a', '#4fb82a');
          g.fill(grass);
          // Flowers, opening outward from the car.
          const n = Math.ceil(v.W / 21);
          for (let i = 0; i < n; i++) {
            const x = (i + 0.2 + hash(i, 51) * 0.6) * 21;
            const from = 0.5 + Math.abs(x - v.cx) / v.W * 1.8;
            const k = Math.min(pop(between(t, from, from + 0.5)), on);
            if (k < 0.03) continue;
            const h = (18 + hash(i, 52) * 26) * k;
            const lean = Math.sin(t * 1.8 + i) * 2.4;
            const p = P(`M${x} ${v.H}Q${x - 1} ${v.H - h * 0.6} ${x + lean} ${v.H - h}`);
            ink(g, p, 1.7, '#2f8a1a');
            ink(g, p, 0.6, '#b8f07a');
            at(g, x + lean, v.H - h, () => {
              const size = (0.8 + hash(i, 53) * 0.6) * k;
              g.scale(size, size);
              g.rotate(t * 0.3 + i);
              g.translate(-8, -8);
              lay(g, bloom(v.unit, i % 3));
            });
          }
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 1.3, 7, 0.9);
          if (on < 0.02) return;
          const colors = ['#38b6f5', '#ff9a2e', '#ff6ab8', '#a07aff', '#7fe02c', '#ffd23a'];
          for (let i = 0; i < 54; i++) {
            const lap = t * (0.7 + hash(i, 61) * 0.8) * (i % 2 ? 1 : -1) + i * 2.4;
            const r = 26 + hash(i, 62) * Math.min(230, v.W * 0.42);
            const x = v.cx + Math.cos(lap) * r * on + (1 - on) * (i % 2 ? 1 : -1) * v.W * 0.6;
            const y = v.H - 38 + Math.sin(lap * 1.3) * (12 + hash(i, 63) * 26) + Math.sin(t * 5 + i) * 2;
            const f = Math.abs(Math.sin(t * 13 + i * 1.7));
            const size = 1 + hash(i, 64) * 1.1;
            at(g, x, y, () => {
              g.scale(size, size);
              g.rotate(Math.sin(lap) * 0.5);
              for (const d of [-1, 1]) {
                for (const [ox, oy, rx, ry, a] of [[1.7, -1.1, 1.9, 1.9, 0.6], [1.3, 1.3, 1.3, 1.4, -0.5]]) {
                  const w = oval(d * ox * f, oy, rx * f + 0.2, ry, d * a);
                  fill(g, w, colors[i % 6]);
                  ink(g, w, 0.3, 'rgba(255, 255, 255, 0.85)');
                }
              }
              ink(g, P('M0 -2V2.2'), 0.6, '#12324a');
            });
          }
        });
      },
    },

    // All aboard. Even the cactus.
    'body.train': {
      length: 9.6,
      span: 45,
      step(car, real, dt, pose) {
        const t = Math.floor(real * 24) / 24;
        const { world } = car;
        const cx = car.cx / world.S;
        const away = world.W / world.S - cx + 70;
        if (t < 1) {
          pose.sy = 1 + Math.sin(t * 24) * 0.08;
          pose.sx = 2 - pose.sy;
        } else if (t < 2.7) pose.dx = away * between(t, 1, 2.7) ** 2.2;
        else if (t < 7.7) pose.hidden = true;
        else pose.dx = -(cx + 70) * (1 - ease(between(t, 7.6, 9.1)));
        if (!pose.hidden && Math.random() < dt * 13) stage(car, (g, v) => bit(car, v, v.cx + pose.dx + 6, v.H - v.tall + 2, { vx: -40, vy: 50, life: 1.1, art: Styles.puff('clay', v.unit), front: true }));
      },
      head(v, t) {
        const total = TRUCKS.length * this.span + 90;
        return -40 + between(t, 2.8, 7.6) * (v.W + total + 40);
      },
      under(car, real) {
        const t = Math.floor(real * 12) / 12;
        stage(car, (g, v) => {
          const soft = fine(v);
          const gone = ease(between(t, 9.6, 9.1));
          // Hills and a signal box, pushed in from below.
          const hill = (n) => baked(`train.hill.${n}`, 130, 30, soft, (c) => press(c, [[0, 30], [18, 14], [44, 4 + n * 2], [74, 2], [104, 9], [122, 20], [130, 30]], ['#6cb046', '#8cc152'][n], rng(n + 4), 1));
          for (let i = 0; i * 96 < v.W + 60; i++) {
            const up = Math.min(pop(between(t, 0.2 + (i % 5) * 0.09, 0.6 + (i % 5) * 0.09)), gone);
            if (up > 0.02) at(g, i * 96 + 4, v.H, () => {
              g.scale(1, up);
              g.translate(-65, -30);
              lay(g, hill(i % 2));
            });
          }
          // Track, laid just in time.
          const front = between(t, 0.3, 1.3) * (v.W + 20);
          const sleeper = baked('train.sleeper', 9, 4, v.unit, (c) => press(c, [[0.4, 0.6], [8.6, 0.4], [8.8, 3.4], [0.4, 3.6]], '#7a5238', rng(3), 0.3));
          for (let x = 4; x < Math.min(front, v.W); x += 12) {
            const drop = 1 - ease(between(front - x, 0, 40));
            at(g, x - 4.5, v.H - 3.6 - drop * 26 + (1 - gone) * 8, () => lay(g, sleeper));
          }
          const rail = Math.min(v.W, front - 34);
          if (rail > 0) {
            ink(g, P(`M0 ${v.H - 4 + (1 - gone) * 8}H${rail}`), 1.6, '#5a5a66');
            ink(g, P(`M0 ${v.H - 4.4 + (1 - gone) * 8}H${rail}`), 0.5, '#c9ced8');
          }
        });
      },
      over(car, real) {
        const t = Math.floor(real * 24) / 24;
        if (t < 2.7 || t > 7.7) return;
        stage(car, (g, v) => {
          const x = this.head(v, t);
          const beat = Math.floor(t * 12);
          const spin = t * 14;
          TRUCKS.forEach((color, i) => {
            const tx = x - 48 - i * this.span;
            if (tx < -50 || tx > v.W + 50) return;
            const last = i === TRUCKS.length - 1;
            const wagon = baked(`train.truck.${i}`, 42, 34, v.unit, (c) => {
              const rand = rng(i + 30);
              c.translate(2, 10);
              if (last) {
                // Caboose, with a frog who missed the whole thing.
                press(c, [[2, 16], [2, 2], [36, 2], [36, 16]], color, rand, 0.4);
                press(c, [[-0.6, 2.4], [2, -1.4], [36, -1.4], [38.6, 2.4]], '#4a4452', rand, 0.3);
                press(c, [[13, -1], [13, -6], [25, -6], [25, -1]], color, rand, 0.3);
                press(c, [[11.6, -5.6], [13, -8], [25, -8], [26.4, -5.6]], '#4a4452', rand, 0.2);
                press(c, [[12, 12], [12, 4.4], [26, 4.4], [26, 12]], '#bfe6f2', rand, 0.2);
                at(c, 19, 8.6, () => clay.frog(c, 0, 0, 1, 'blink', 0));
              } else LOADS[i % LOADS.length](c, rand);
              press(c, [[1, last ? 15 : 12], [37, last ? 15 : 12], [36, 20.6], [2, 20.6]], last ? '#4a4452' : color, rand, 0.4);
              press(c, [[35, 17], [43, 17], [43, 18.8], [35, 18.8]], '#4a4452', rand, 0.2);
            });
            const bump = (hash(i, beat) - 0.5) * 1;
            at(g, tx - 21, v.H - 37.4 + bump, () => lay(g, wagon));
            for (const ax of [-11, 10]) at(g, tx + ax, v.H - 5.4, () => Styles.wheel(g, 'clay', spin + i, still, v.unit));
          });
          giant(g, v, car.body, x, v.H, 1, { time: t, speed: 0.5, look: 1, mood: 'ok', roll: 14 });
          if (Math.random() < 0.3) bit(car, v, x + 2, v.H - 38, { vx: 30, vy: 40, life: 1.3, art: Styles.puff('clay', v.unit), front: true });
          if (x > 40 && x < v.W + 60 && t < 4.4) {
            const k = pop(between(t, 3, 3.3)) * ease(between(t, 4.4, 4.1));
            if (k > 0.02) lettering(g, 'CHOO CHOO!', clamp(x + 10, 50, v.W - 50), Math.max(12, v.H - 62), 14 * k, { fill: '#ffd84a', turn: -0.06 });
          }
        });
      },
    },

    // Every ghost in the province, single file.
    'body.oni': {
      length: 9.8,
      dawn: 7.7,
      step(car, t, dt, pose) {
        const on = hold(t, 1, 9.8, 1.4);
        pose.dy = Math.abs(Math.sin(t * 5)) * 4 * on;
        pose.spin = Math.sin(t * 5) * 0.05 * on;
        if (t > this.dawn && !car.dawned) {
          car.dawned = true;
          stage(car, (g, v) => {
            for (let i = 0; i < v.W / 12; i++) bit(car, v, i * 12 - 9 + Math.random() * 9, v.H + 8 - Math.random() * 26, { vx: (Math.random() - 0.5) * 70, vy: 30 + Math.random() * 50, life: 0.8, art: Styles.puff('manga', v.unit), front: true });
          });
        }
      },
      start: (car) => (car.dawned = false),
      under(car, t) {
        stage(car, (g, v) => {
          const on = Math.min(ease(between(t, 0.2, 1.1)), ease(between(t, 9.7, 8.9)));
          const dark = ease(between(t, this.dawn + 0.5, this.dawn - 0.1));
          g.save();
          g.globalAlpha = on;
          if (dark < 1) {
            // Sunrise: rays of plain paper.
            fill(g, P(`M-2 -2H${v.W + 2}V${v.H + 2}H-2Z`), '#ffffff');
            const rand = rng(4);
            for (let i = 0; i < 40; i++) {
              const a = Math.PI + (i / 40) * Math.PI;
              const wide = 0.012 + rand() * 0.022;
              fill(g, P(`M${v.W / 2 + Math.cos(a) * 40} ${v.H + Math.sin(a) * 34}L${v.W / 2 + Math.cos(a - wide) * v.W} ${v.H + Math.sin(a - wide) * v.W}L${v.W / 2 + Math.cos(a + wide) * v.W} ${v.H + Math.sin(a + wide) * v.W}Z`), '#14121c');
            }
            const sun = oval(v.W / 2, v.H, 34);
            fill(g, sun, '#ffffff');
            ink(g, sun, 1.6);
          }
          g.globalAlpha = on * dark;
          lay(g, baked(`oni.sky.${Math.round(v.W)}`, v.W, v.H, fine(v, 3), (c) => {
            fill(c, P(`M-9 -9H${v.W + 9}V${v.H + 9}H-9Z`), '#ffffff');
            dots(c, [-4, -4, v.W + 4, v.H + 4], 2, (x, y) => 1.02 - (y / v.H) * 0.5, '#14121c');
            const mx = v.W * 0.5;
            const moon = oval(mx, 30, 25);
            fill(c, moon, '#ffffff');
            dots(c, [mx - 25, 6, mx + 25, 56], 2, (x, y) => (Math.hypot(x - mx - 7, y - 36) < 7 || Math.hypot(x - mx + 8, y - 22) < 5 ? 0.5 : 0), '#14121c');
            ink(c, moon, 1.2);
            let d = `M-9 ${v.H + 9}V${v.H - 22}`;
            for (let x = 0; x < v.W + 40; x += 40) d += `Q${x + 10} ${v.H - 40 - hash(x, 3) * 14} ${x + 40} ${v.H - 20}`;
            fill(c, P(`${d}V${v.H + 9}Z`), '#14121c');
          }));
          g.restore();
          if (dark < 0.05) return;
          // Two rows: small ones far off, big ones close by.
          for (const [row, size, gap, rate, lift] of [[0, 0.62, 52, 15, 13], [1, 1.05, 64, 26, 0]]) {
            const n = Math.ceil((v.W + 120) / gap);
            for (let i = 0; i < n; i++) {
              const x = wrap(i * gap + t * rate, n * gap) - 60;
              if (row && Math.abs(x - v.cx) < 38) continue;
              const kind = (i * 3 + row * 4) % YOKAI.length;
              const k = Math.min(pop(between(t, 0.7 + (i % 7) * 0.1, 1.2 + (i % 7) * 0.1)), dark);
              if (k < 0.03) continue;
              const fit = size * Math.min(1, v.H / 80);
              const img = baked(`yokai.${kind}`, 40, 44, v.unit, (c) => {
                c.translate(17, 40);
                YOKAI[kind](c);
              });
              const float = kind === 4 || kind === 0;
              const hop = float ? 5 + Math.sin(t * 2.6 + i) * 3 : Math.abs(Math.sin(t * 5 + i * 1.1)) * 6;
              at(g, x, v.H - lift - hop * fit, () => {
                g.scale(fit, fit * k);
                g.rotate(Math.sin(t * 5 + i * 1.1) * 0.09);
                g.translate(-17, -40);
                lay(g, img);
              });
            }
          }
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          const on = Math.min(ease(between(t, 0.8, 1.6)), ease(between(t, this.dawn + 0.1, this.dawn - 0.4)));
          if (on > 0.02) {
            g.save();
            g.globalAlpha = on;
            for (let i = 0; i * 48 < v.W + 48; i++) lantern(g, i * 48 - wrap(t * 7, 48), -3 - (1 - on) * 14, 4.6, Math.sin(t * 2 + i) * 0.14);
            for (let i = 0; i < 9; i++) wisp(g, wrap(i * v.W / 9 + t * 22, v.W + 20) - 10, v.H * 0.52 + Math.sin(t * 2.2 + i * 1.9) * 16, 2.4 + (i % 3), t + i);
            g.restore();
            ['do', 'ro', 'do', 'ro'].forEach((c, i) => {
              const k = pop(between(t, 1.7 + i * 0.22, 1.95 + i * 0.22)) * ease(between(t, 4.2, 3.8));
              if (k > 0.02) kana(g, c, v.cx > v.W / 2 ? v.W * 0.08 + i * 25 : v.W * 0.92 - (4 - i) * 25, 14 + (i % 2) * 5 + Math.sin(t * 9 + i) * 0.8, 21 * k, -0.06);
            });
          }
          const k = Math.min(pop(between(t, this.dawn, this.dawn + 0.2)), ease(between(t, this.dawn + 1.1, this.dawn + 0.8)));
          if (k > 0.02) for (const q of [0.2, 0.5, 0.8]) ['bo', 'n'].forEach((c, i) => kana(g, c, v.W * q - 16 + i * 17, v.H * 0.34 - i * 4, 16 * k, -0.1));
        });
      },
    },

    // Five wrong turns, one right one.
    'body.timemachine': {
      length: 9.8,
      stops: [1.1, 2.5, 3.9, 5.3, 6.7, 8.1],
      step(car, t, dt, pose) {
        const next = this.stops.find((s) => t < s + 0.45);
        const q = next ? between(t, next - 0.35, next + 0.45) : 0;
        pose.dy = Math.sin(q * Math.PI) * Math.min(30, car.world.H / car.world.S - 50);
        pose.spin = ease(q) * TAU * (q > 0 && q < 1 ? 1 : 0);
        pose.dx = t < 0.8 ? Math.sin(t * 60) * 0.8 : 0;
        const mid = Math.abs(q - 0.5) < 0.08;
        pose.flash = q > 0 && mid ? '#ffffff' : null;
      },
      page: (v, i) => baked(`era.${i}.${Math.round(v.W)}`, v.W, v.H, fine(v, 3), (c) => {
        inside(c, P(`M-1 -1H${v.W + 1}V${v.H + 1}H-1Z`), () => ERAS[i][2](c, v.W, v.H));
      }),
      under(car, t) {
        stage(car, (g, v) => {
          const far = Math.hypot(Math.max(v.cx, v.W - v.cx), v.H) + 12;
          const eye = [v.cx, v.H - 26];
          // Painted ahead of time, one page per frame, while the machine warms up.
          if (t < 0.9) this.page(v, Math.min(4, Math.floor(t / 0.18)));
          const now = this.stops.filter((s) => t >= s).length - 1;
          if (now < 0) return;
          const q = ease(between(t, this.stops[now], this.stops[now] + 0.5));
          const scene = (i) => {
            if (i < 0 || i > 4) return;
            lay(g, this.page(v, i));
            if (i === 3) {
              // The lights at the disco are, of course, on.
              g.save();
              g.globalCompositeOperation = 'lighter';
              for (let n = 0; n < 7; n++) {
                const a = Math.PI / 2 + Math.sin(t * 2 + n * 0.9) * 1.2;
                g.fillStyle = `rgba(${['255, 90, 180', '90, 220, 255', '255, 230, 90'][n % 3]}, 0.26)`;
                g.fill(P(`M${v.W / 2} 21L${v.W / 2 + Math.cos(a - 0.05) * v.W} ${21 + Math.sin(a - 0.05) * v.W}L${v.W / 2 + Math.cos(a + 0.05) * v.W} ${21 + Math.sin(a + 0.05) * v.W}Z`));
              }
              g.restore();
            }
            if (i === 4) for (let n = 0; n < 5; n++) {
              const x = wrap(n * v.W / 5 + t * 60 * (n % 2 ? 1 : -1), v.W + 40) - 20;
              at(g, x, 16 + n * 9 + Math.sin(t * 3 + n) * 2, () => {
                g.scale(n % 2 ? 1 : -1, 1);
                print(g, 'M-11 2Q-9 -3 -3 -3Q0 -7 5 -6Q8 -3 12 1Q8 4 -7 4Z', ['#ee2a7a', '#ffe23a', '#9be23a', '#ff8c1a', '#ffffff'][n], null, null, 1);
                print(g, 'M-1 -3Q1 -5.6 4.4 -4.6L6 -2.6Z', '#6fd3f2', null, null, 0.7);
              });
            }
          };
          const round = oval(eye[0], eye[1], Math.max(0.1, far * q));
          if (now === 5) {
            if (q >= 1) return;
            const hole = P(`M-2 -2H${v.W + 2}V${v.H + 2}H-2Z`);
            hole.addPath(round);
            g.save();
            g.clip(hole, 'evenodd');
            scene(4);
            g.restore();
          } else {
            if (q < 1) scene(now - 1);
            inside(g, round, () => scene(now));
          }
          if (q < 1) {
            // The seam in time has a ring of lightning round it.
            ink(g, round, 7, '#14121c');
            ink(g, round, 4.4, '#ffe23a');
            ink(g, round, 1.6, '#ffffff');
          }
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          const now = this.stops.filter((s) => t >= s).length - 1;
          const since = now < 0 ? 0 : t - this.stops[now];
          if (now >= 0 && now < 5) {
            const [year, line] = ERAS[now];
            const k = pop(between(since, 0.35, 0.6)) * ease(between(since, 1.4, 1.25));
            const x = v.cx > v.W / 2 ? v.W * 0.3 : v.W * 0.7;
            if (k > 0.02) {
              lettering(g, year, x, v.H * 0.3, Math.min(25, v.W / 13) * k, { fill: '#ffe23a', turn: -0.05 });
              g.save();
              g.translate(x - 30, v.H * 0.3 + 16);
              g.scale(k, k);
              caption(g, line, 0, 0, 4.4);
              g.restore();
            }
          }
          if (now === 5 && since > 0.5) {
            const k = pop(between(since, 0.5, 0.75)) * ease(between(since, 1.7, 1.5));
            if (k > 0.02) at(g, clamp(v.cx - 38, 4, v.W - 82), Math.max(3, v.H - v.tall - 22), () => {
              g.scale(k, k);
              caption(g, 'HOME. FOUR SECONDS AGO.', 0, 0, 4.4);
            });
          }
          if (t < 1.1) for (let i = 0; i < 6; i++) {
            const q = (t * 1.6 + i / 6) % 1;
            const a = i * 1.05 + t * 2;
            at(g, v.cx + Math.cos(a) * (60 - q * 54), v.H - 28 + Math.sin(a) * (40 - q * 36), () => {
              g.scale(1.3 - q, 1.3 - q);
              dial(g, 0, 0, 7, t * 14 + i, -t * 6);
            });
          }
        });
      },
    },

    // Showing nightly. Please switch off your headlights.
    'body.orrery': {
      length: 10,
      worlds: [[0.2, 4.4, 0.95, null], [0.36, 6.4, 0.62, 'rgba(230, 150, 90, 0.55)'], [0.54, 7.4, 0.45, 'rgba(90, 150, 230, 0.5)'], [0.74, 11, 0.3, 'rgba(240, 200, 120, 0.5)'], [0.94, 8.6, 0.21, 'rgba(150, 110, 220, 0.45)']],
      spot(v, i, t, on) {
        const [q, , rate] = this.worlds[i];
        const rx = Math.min(260, v.W * 0.46) * q * on;
        const ry = (v.H * 0.36) * q * on;
        const a = t * rate * 1.7 + i * 1.9;
        return { x: v.cx + Math.cos(a) * rx, y: v.H * 0.52 + Math.sin(a) * ry, front: Math.sin(a) > 0, rx, ry, size: 0.8 + 0.3 * Math.sin(a) };
      },
      step(car, t, dt, pose) {
        const on = hold(t, 1.6, 10, 1.4);
        const { world } = car;
        pose.dy = on * Math.max(6, world.H / world.S * 0.48 - car.h / world.S / 2);
        pose.dx = t < 0.7 ? Math.sin(t * 60) * 0.4 : 0;
        pose.scale = 1 - 0.12 * on;
      },
      planet(v, i) {
        const [, r, , tint] = this.worlds[i];
        return baked(`orrery.world.${i}`, r * 2 + 2, r * 2 + 2, fine(v), (c) => {
          const p = oval(r + 1, r + 1, r);
          marble.stone(c, p, [1, 1, r * 2, r * 2], 331 + i, 2);
          if (tint) {
            c.save();
            c.globalCompositeOperation = 'multiply';
            fill(c, p, tint.replace(/[\d.]+\)$/, '1)'));
            c.restore();
          }
        });
      },
      half(g, v, t, on, front) {
        this.worlds.forEach(([, r], i) => {
          const s = this.spot(v, i, t, on);
          hoop(g, v.cx, v.H * 0.52, Math.max(1, s.rx), Math.max(1, s.ry), 0, front ? 1 : 0, 0.9);
          if (s.front !== front) return;
          const draw = () => at(g, s.x, s.y, () => {
            g.scale(s.size * on, s.size * on);
            if (i === 3) hoop(g, 0, 0, r * 1.9, r * 0.5, -0.2, 0, 1.6);
            g.translate(-r - 1, -r - 1);
            lay(g, this.planet(v, i));
            g.translate(r + 1, r + 1);
            if (i === 3) hoop(g, 0, 0, r * 1.9, r * 0.5, -0.2, 1, 1.6);
          });
          draw();
        });
      },
      under(car, t) {
        stage(car, (g, v) => {
          if (t > 0.1 && t < 1) this.planet(v, Math.min(4, Math.floor((t - 0.1) / 0.18)));
          const on = hold(t, 1.4, 10, 1.3);
          g.save();
          g.globalAlpha = Math.min(1, on * 1.3);
          lay(g, baked(`orrery.dome.${Math.round(v.W)}`, v.W, v.H, fine(v, 3), (c) => {
            c.fillStyle = down(c, 0, v.H, 'rgba(8, 10, 40, 0.8)', 'rgba(20, 28, 84, 0.97)', 'rgba(58, 74, 150, 1)');
            c.fillRect(0, 0, v.W, v.H);
            for (let i = 0; i < v.W * 0.8; i++) fill(c, oval(hash(i, 71) * v.W, hash(i, 72) * v.H, 0.14 + hash(i, 73) ** 3 * 0.8), hash(i, 74) > 0.75 ? '#ffd98a' : 'rgba(255, 255, 255, 0.9)');
            for (let i = 1; i < 7; i++) ink(c, oval(v.W / 2, v.H * 1.5, v.W * 0.13 * i, v.H * 0.26 * i), 0.4, 'rgba(242, 200, 100, 0.35)');
          }));
          // Constellations, joined up while you watch.
          const size = Math.min(1.9, v.H / 52);
          const n = Math.max(2, Math.floor(v.W / 95));
          for (let i = 0; i < n; i++) {
            const x = ((i + 0.5) / n) * v.W - 13 * size;
            stars(g, x, 5 + (i % 2) * 9, i, size, t, between(t, 1.6 + i * 0.45, 3.6 + i * 0.45));
          }
          g.restore();
          if (on > 0.03) this.half(g, v, t, on, false);
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 1.4, 10, 1.3);
          if (on > 0.03) this.half(g, v, t, on, true);
          for (const [when, y] of [[4, 0.18], [6.3, 0.3], [7.4, 0.12]]) {
            const q = between(t, when, when + 0.8);
            if (q <= 0 || q >= 1) continue;
            const x = v.W * (1.05 - q * 1.1);
            const p = P(`M${x} ${v.H * y + q * 22}L${x + 54} ${v.H * y + q * 22 - 11}`);
            ink(g, p, 2.4, 'rgba(255, 220, 140, 0.35)');
            ink(g, p, 0.7, '#fff6d8');
            g.fillStyle = glow(g, x, v.H * y + q * 22, 6, '#ffffff', 'rgba(255, 230, 160, 0)');
            g.fill(oval(x, v.H * y + q * 22, 6));
          }
          const k = pop(between(t, 8.9, 9.1)) * ease(between(t, 10, 9.8));
          if (k > 0.02) {
            const plate = baked('orrery.plate', 86, 11, v.unit, (c) => {
              marble.gilt(c, P('M0 0H86V11H0Z'), 0, 11, [0, 0, 86, 11]);
              c.font = 'bold 5px Georgia, "Times New Roman", serif';
              c.textAlign = 'center';
              c.textBaseline = 'middle';
              c.fillStyle = 'rgba(70, 40, 6, 0.95)';
              c.fillText('THE UNIVERSE IS NOW CLOSED.', 43, 5.8, 80);
            });
            at(g, clamp(v.cx, 46, v.W - 46), Math.max(8, v.H - v.tall - 16), () => {
              g.scale(1, k);
              g.translate(-43, -5.5);
              lay(g, plate);
            });
          }
        });
      },
    },

    // An ordinary afternoon on the family computer.
    'body.computer': {
      length: 10.4,
      blue: 5.9,
      off: 7.9,
      count: (t) => Math.floor(34 * between(t, 2.4, 5.7) ** 1.7),
      step(car, t, dt, pose) {
        const n = this.count(t);
        const fresh = t > 2.4 && t < 5.7 && (t * 7) % 1 < 0.25;
        pose.dy = fresh ? 3 : 0;
        pose.dx = t > this.blue && t < this.blue + 0.3 ? Math.sin(t * 90) * 1.4 : 0;
        if (n > (car.windows || 0) && n % 2) pose.sy = 0.92;
        car.windows = n;
      },
      desktop: (v) => baked(`computer.desktop.${Math.round(v.W)}`, v.W, v.H, fine(v, 3), (c) => {
        c.fillStyle = down(c, 0, v.H, '#2f7fe0', '#8fc8f8', '#e0f4ff');
        c.fillRect(0, 0, v.W, v.H);
        for (let i = 0; i < v.W / 60; i++) for (const [a, b, r] of [[0, 0, 9], [10, 2, 7], [-10, 2, 7], [4, -4, 7]]) fill(c, oval(20 + i * 62 + a, 14 + (i % 3) * 8 + b, r, r * 0.66), 'rgba(255, 255, 255, 0.9)');
        const hill = P(`M-2 ${v.H + 2}`);
        for (let x = -2; x <= v.W + 6; x += 6) hill.lineTo(x, v.H - 26 - Math.sin(x * 0.018) * 11);
        hill.lineTo(v.W + 6, v.H + 2);
        hill.closePath();
        c.fillStyle = down(c, v.H - 38, v.H, '#b0ec52', '#3f9a1c');
        c.fill(hill);
        aero.sheen(c, box(0, v.H - 9, v.W, 11, 0), [0, v.H - 9, v.W, 11], ['#9fd4ff', '#2f7fd8', '#0f3f90']);
        aero.sheen(c, box(1, v.H - 8.4, 27, 9, 4), [1, v.H - 8.4, 27, 9], ['#eaffc8', '#6fd32c', '#1f8014']);
        neat(c, 'start', 14.4, v.H - 3.8, 5.6, '#ffffff');
        neat(c, '12:00 AM', v.W - 17, v.H - 3.8, 4.4, '#ffffff');
      }),
      under(car, t) {
        stage(car, (g, v) => {
          const mono = (str, x, y, size, color = '#d8e8d8') => {
            g.font = `${size}px Consolas, "Courier New", monospace`;
            g.textAlign = 'left';
            g.textBaseline = 'middle';
            g.fillStyle = color;
            g.fillText(str, x, y);
          };
          const screen = P(`M0 0H${v.W}V${v.H}H0Z`);
          if (t < this.off) {
            const rise = ease(between(t, 0.1, 0.5));
            g.save();
            g.translate(0, (1 - rise) * (v.H + 4));
            if (t < 2) {
              fill(g, screen, '#050805');
              const lines = ['FROGBIOS v2.006   (C) Some Pond Somewhere', `Counting flies... ${Math.min(640, Math.floor(between(t, 0.6, 1.2) * 640))}K`, 'Detecting mouse ........ found, ate it', 'Detecting floppy ....... yes, a bit', 'Press any lily pad to continue_'];
              lines.forEach((line, i) => t > 0.5 + i * 0.26 && mono(line, 7, 12 + i * 11, 7, i ? '#c8d8c8' : '#ffffff'));
            } else if (t < this.blue) {
              lay(g, this.desktop(v));
              const n = this.count(t);
              for (let i = 0; i < n; i++) {
                const [img, w, h] = windowOf(Math.floor(hash(i, 81) * 8), v.unit);
                const born = 2.4 + 3.3 * ((i + 1) / 34) ** (1 / 1.7);
                const k = pop(between(t, born, born + 0.14));
                const x = i % 5 && i > 6 ? hash(i, 82) * (v.W - w) : clamp(v.W * 0.12 + i * 9 % (v.W - w), 0, v.W - w);
                const y = hash(i, 83) * Math.max(4, v.H - h - 8);
                at(g, x + w / 2, y + h / 2, () => {
                  g.scale(k, k);
                  g.translate(-w / 2, -h / 2);
                  lay(g, img);
                });
              }
            } else {
              fill(g, screen, '#0a36c8');
              const c = v.W * 0.08;
              fill(g, P(`M${c} 8h54v9h-54Z`), '#d8dcf0');
              mono('A FROG', c + 14, 12.8, 7, '#0a36c8');
              mono('A fatal croak has occurred at 0x00RIBBIT in module LILYPAD.SYS', c, 28, 6.4, '#ffffff');
              mono('*  Wait. He might come back.', c, 40, 6.4, '#ffffff');
              mono('*  Try turning the pond off and on again.', c, 50, 6.4, '#ffffff');
              if ((t * 2.4) % 1 < 0.6) mono('Press any key to feel better _', c, 64, 6.4, '#ffffff');
            }
            for (let y = 0; y < v.H; y += 2) fill(g, P(`M0 ${y}H${v.W}v0.5H0Z`), 'rgba(0, 0, 0, 0.09)');
            g.restore();
          } else {
            // Somebody has found the switch. The picture falls in on itself.
            const flat = ease(between(t, this.off, this.off + 0.24));
            const thin = ease(between(t, this.off + 0.24, this.off + 0.6));
            if (thin >= 1) return;
            const h = Math.max(1.1, v.H * (1 - flat));
            const w = Math.max(2, v.W * (1 - thin));
            const y = v.H * 0.5;
            const line = box(v.W / 2 - w / 2, y - h / 2, w, h, Math.min(1, h / 2));
            g.save();
            g.shadowColor = '#c8ecff';
            g.shadowBlur = 26;
            fill(g, line, flat < 0.6 ? '#6a9cf8' : '#ffffff');
            g.restore();
          }
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          if (t > 2.3 && t < this.blue) {
            // A pointer doing its best.
            const [x, y] = [v.W * (0.2 + 0.6 * hash(Math.floor(t * 3), 91)), v.H * (0.15 + 0.5 * hash(Math.floor(t * 3), 92))];
            const [px, py] = [v.W * (0.2 + 0.6 * hash(Math.floor(t * 3) - 1, 91)), v.H * (0.15 + 0.5 * hash(Math.floor(t * 3) - 1, 92))];
            const q = ease((t * 3) % 1 * 1.6);
            at(g, px + (x - px) * q, py + (y - py) * q, () => {
              g.scale(1.5, 1.5);
              const arrow = P('M0 0V9L2.2 7.1L3.7 10.5L5.4 9.8L3.9 6.5H6.7Z');
              ink(g, arrow, 1, '#12324a');
              fill(g, arrow, '#ffffff');
            });
          }
          const k = pop(between(t, 8.9, 9.15)) * ease(between(t, 10.4, 10.2));
          if (k > 0.02) {
            const x = clamp(v.cx, 48, v.W - 48);
            at(g, x, Math.max(24, v.H - v.tall - 4), () => {
              g.scale(k, k);
              const p = box(-45, -21, 90, 17, 3.4);
              p.addPath(P('M-4 -5L0 1L4 -5Z'));
              g.save();
              g.shadowColor = 'rgba(0, 20, 60, 0.6)';
              g.shadowBlur = 8;
              fill(g, p, '#ffffe4');
              g.restore();
              ink(g, p, 0.5, 'rgba(60, 60, 30, 0.8)');
              fill(g, P('M-4 -5L0 1L4 -5Z'), '#ffffe4');
              sign(g, -38, -12.6, 3.6, 'i', INFO);
              neat(g, 'Your frog has been restarted', -31, -15.4, 4.6, '#12324a', 'left');
              neat(g, '34 windows were closed. You are welcome.', -31, -9.4, 3.5, '#5a7a94', 'left');
            });
          }
        });
      },
    },
  });

  // ---------- what the new legendaries do all the time ----------
  Object.assign(Moves.always, {
    // Leaves a little track behind.
    'body.train'(car) {
      if (car.y > 3 || car.lifted) return;
      const { S } = car.world;
      if (Math.abs(car.x - (car.track === undefined ? -1e4 : car.track)) < 9 * S) return;
      car.track = car.x;
      stage(car, (g, v) => bit(car, v, car.x / S - 8, v.H + 9, { life: 1.9, art: baked('train.tie', 6, 3, v.unit, (c) => press(c, [[0.4, 0.5], [5.6, 0.4], [5.7, 2.5], [0.4, 2.6]], '#7a5238', rng(3), 0.2)) }));
    },
    // Fires that won't stay behind.
    'body.oni'(car, dt) {
      drip(car, dt, 1.4 + car.speed * 9, (v) => bit(car, v, v.cx - 30 + Math.random() * 30, v.H - 4 - car.y / car.world.S, { vx: car.v * 0.4, vy: 40 + Math.random() * 30, life: 1.1, art: baked('oni.wisp', 6, 11, v.unit, (c) => wisp(c, 3, 8.4, 1.9, 1)) }));
    },
    // Loose hours.
    'body.timemachine'(car, dt) {
      drip(car, dt, 1 + car.speed * 9, (v) => {
        const n = Math.floor(Math.random() * 12);
        bit(car, v, v.cx - 38, v.H - 20 + Math.random() * 14 - car.y / car.world.S, { vx: car.v * 0.2 - 40, vy: 14, life: 1, art: baked(`time.number.${n}`, 9, 7, v.unit, (c) => {
          c.font = 'italic 900 6px Impact, "Arial Black", sans-serif';
          c.textAlign = 'center';
          c.lineJoin = 'round';
          for (const [w, color] of [[2.6, '#ffffff'], [1.4, '#14121c']]) {
            c.lineWidth = w;
            c.strokeStyle = color;
            c.strokeText(`${n + 1}`, 4.5, 5.8);
          }
          c.fillStyle = '#ffe23a';
          c.fillText(`${n + 1}`, 4.5, 5.8);
        }) });
      });
    },
    // Stardust, swept up nightly.
    'body.orrery'(car, dt) {
      drip(car, dt, 4 + car.speed * 20, (v) => bit(car, v, v.cx - 14 - Math.random() * 24, v.H + 6 - Math.random() * 34 - car.y / car.world.S, { vx: car.v * 0.25, vy: -6, life: 1.2, art: baked(`orrery.dust.${Math.floor(Math.random() * 3)}`, 4, 4, v.unit, (c) => {
        const r = 0.6 + Math.random() * 1.1;
        c.fillStyle = glow(c, 2, 2, r * 1.8, 'rgba(255, 246, 210, 1)', 'rgba(255, 210, 110, 0.6)', 'rgba(255, 200, 90, 0)');
        c.fill(oval(2, 2, r * 1.8));
      }) }));
    },
    // Pointer trails, turned all the way up.
    'body.computer'(car, dt) {
      drip(car, dt, 0.8 + car.speed * 11, (v) => bit(car, v, v.cx - 36, v.H - 4 - Math.random() * 16 - car.y / car.world.S, { vx: car.v * 0.15, vy: 6, life: 0.9, art: baked('computer.pointer', 6, 9, v.unit, (c) => {
        const p = P('M0.6 0.4V7L2.2 5.6L3.4 8.2L4.6 7.7L3.5 5.2H5.6Z');
        ink(c, p, 0.8, '#12324a');
        fill(c, p, '#ffffff');
      }) }));
    },
  });
})();
