// Scenery for five of the first skins, which used to share a place with another skin in their style.
// Same rules as the scenes in moreskins.js.
(() => {
  const { P, oval, ink, dots, down, glow, lump, hash, wrap, scenery, at, fill, print } = Styles.tools;
  const { clay, manga, marble, aero } = Styles.STYLES;
  const { BODIES, baked, lay } = Styles;

  // A forest floor at dusk, from about a snail's height.
  BODIES['body.claysnail'].scene = {
    id: 'forest', board: '#3f6078', ground: '#5f8a3f',
    draw(g, s, { thing, place, wobble }) {
      const moon = thing('moon', 14, 14, (c, rand) => {
        clay.ball(c, 7, 7, 6, '#fbf0c8', '', '', rand);
        for (const [x, y, r] of [[5, 5, 1.3], [9, 8, 1.6], [6, 10, 0.9]]) clay.ball(c, x, y, r, '#e6d59a', '', '', rand);
      }, true);
      ink(g, P('M-22 -46V-38'), 0.25, 'rgba(20, 30, 40, 0.7)');
      place(moon, -29 + wobble(2), -40);
      const cap = (id, w, h, color) => thing(`cap${id}`, w, h, (c, rand) => {
        clay.piece(c, lump([[w * 0.36, h * 0.4], [w * 0.64, h * 0.4], [w * 0.7, h], [w * 0.3, h]], 0.4, rand), '#fbf0dc', '', '', rand, [w * 0.3, h * 0.4, w * 0.4, h * 0.6]);
        clay.piece(c, lump([[0.6, h * 0.48], [w * 0.14, h * 0.18], [w * 0.5, 0.8], [w * 0.86, h * 0.18], [w - 0.6, h * 0.48], [w * 0.5, h * 0.58]], 0.6, rand), color, '', '', rand, [0.6, 0.8, w - 1.2, h * 0.58]);
        for (const [x, y, r] of [[0.3, 0.26, 0.07], [0.56, 0.16, 0.08], [0.76, 0.32, 0.06], [0.5, 0.4, 0.05]]) clay.ball(c, w * x, h * y, w * r, '#fbf6ee', '', '', rand);
      });
      const [big, small, tiny] = [cap(0, 30, 34, '#d2453c'), cap(1, 17, 18, '#e8883a'), cap(2, 11, 11, '#b05ac0')];
      scenery(g, s.dist * 0.35, 104, 2, (x) => place(big, x - 15, -36));
      scenery(g, s.dist * 0.75, 100, 5, (x, i) => place(i % 2 ? tiny : small, x - 7, (i % 2 ? -13 : -20) + wobble(i) * 0.7));
      const beat = Math.floor(s.time * 12) / 12;
      const spark = thing('spark', 4, 4, (c, rand) => clay.ball(c, 2, 2, 1.1, '#fff08a', '', '', rand));
      for (let i = 0; i < 7; i++) place(spark, Math.sin(beat * 0.6 + i * 2.1) * 31, -24 + Math.sin(beat * 0.9 + i * 1.4) * 13);
    },
  };

  // The hangar, and the ones that didn't get picked today.
  BODIES['body.mecha'].scene = {
    calm: ['go', 'go', 'go'], loud: ['go', 'o', 'o', 'o'],
    draw(g, s, k) {
      const back = baked('hangar.back', 84, 46, k, (c) => {
        dots(c, [0, 0, 84, 46], 1.15, (x, y) => 0.5 - y * 0.005, '#14121c');
        for (let i = 0; i < 6; i++) manga.stroke(c, i * 17, 0, i * 17 + 5, 46, 1.4);
      });
      at(g, -42, -45.4, () => lay(g, back));
      const giant = baked('hangar.giant', 30, 46, k, (c) => {
        const plate = (d, dark) => {
          const p = P(d);
          ink(c, p, 1.6, '#ffffff');
          fill(c, p, dark ? '#14121c' : '#ffffff');
          if (!dark) manga.tone(c, p, [0, 6, 30, 46], 0.34);
          ink(c, p, 0.8);
        };
        plate('M6 46V30L9 27H13.4V46Z');
        plate('M24 46V30L21 27H16.6V46Z');
        plate('M8 28L6 14L11 10H19L24 14L22 28Z');
        plate('M1 27V14L6 11L8 16V27Z');
        plate('M29 27V14L24 11L22 16V27Z');
        plate('M10.6 10V4.6L13 2H17L19.4 4.6V10Z', true);
        fill(c, P('M12 6H18V7.8H12Z'), '#ffffff');
        plate('M11 16H19L17.6 22H12.4Z', true);
        ink(c, P('M10.8 4L7.4 -1M19.2 4L22.6 -1'), 0.9);
      });
      scenery(g, s.dist * 0.3, 108, 3, (x) => at(g, x - 15, -46, () => lay(g, giant)));
      // Gantry, railings and warning stripes going by up front.
      scenery(g, s.dist * 0.8, 88, 2, (x) => {
        const post = P(`M${x} 1V-46H${x + 4}V1Z`);
        fill(g, post, '#ffffff');
        ink(g, post, 0.7);
        for (let i = 0; i < 7; i++) fill(g, P(`M${x} ${-6 - i * 7}L${x + 4} ${-9.4 - i * 7}V${-6 - i * 7}L${x} ${-2.6 - i * 7}Z`), '#14121c');
      });
      ink(g, P('M-42 -10H42M-42 -7H42'), 0.6);
      const lift = Math.sin(s.time * 0.9) * 6;
      ink(g, P(`M12 -46V${-34 + lift}`), 0.6);
      const hook = P(`M8 ${-34 + lift}H16L14.6 ${-30 + lift}H9.4Z`);
      fill(g, hook, '#14121c');
    },
  };

  // Rooftops, and a light in the sky asking for somebody.
  BODIES['body.caped'].scene = {
    shout: 'WHOOSH!',
    captions: ['THE CITY SLEPT. THE TASKBAR DID NOT.', 'SOMEBODY HAD TO PARK UP HERE.', 'NO CRIME WAS TOO SMALL.', 'THE SIGNAL! AGAIN! DURING LUNCH!'],
    draw(g, s, k) {
      const night = baked('roof.night', 76, 46, k, (c) => {
        fill(c, P('M0 0H76V46H0Z'), '#2a2a8a');
        dots(c, [0, 0, 76, 46], 1.9, (x, y) => 0.95 * (y / 46), '#c42a9a');
        for (let i = 0; i < 22; i++) fill(c, oval(hash(i, 31) * 76, hash(i, 32) * 26, 0.2 + hash(i, 33) * 0.4), '#ffffff');
      });
      at(g, -38, -45, () => lay(g, night));
      const sway = Math.sin(s.time * 0.5) * 7;
      const beam = P(`M-30 2L${sway + 4} -40L${sway + 26} -34L-20 2Z`);
      g.save();
      g.globalAlpha *= 0.5;
      fill(g, beam, '#ffe98a');
      g.restore();
      at(g, sway + 15, -36, () => {
        print(g, oval(0, 0, 11, 7.6), '#fff3a0', '#ffc21a', [-11, 0, 12, 8], 0.8);
        // The emblem: a hatchback with a cape.
        fill(g, P('M-6 2.6V0.6L-3.4 0L-1.6 -2.6H2.4L4.4 0L6.4 0.8V2.6Z'), '#14121c');
        fill(g, P('M-3 0L-8.6 -3L-7 -0.6L-9 0.8Z'), '#14121c');
        for (const x of [-3, 3.6]) fill(g, oval(x, 2.8, 1.4), '#14121c');
      });
      const roof = baked('roof.row', 100, 34, k, (c) => {
        print(c, 'M-9 34V16H14V10H30V20H44V8H46V4H58V8H60V20H78V13H100V16H120V34Z', '#4a3ab8', '#1a1450', [-9, 14, 120, 34], 0.9, 0.42);
        // Water tower.
        print(c, 'M64 20L66 12M78 20L76 12', '#4a3ab8', null, null, 1);
        print(c, 'M63 13V2H79V13Z', '#a8602a', '#5a2a10', [63, 7, 80, 13], 0.8);
        print(c, 'M61.6 2.4L71 -5L80.4 2.4Z', '#ee4a2a', '#8f0f2a', [62, -1, 81, 3], 0.8);
        for (const [x, y] of [[18, 14], [24, 14], [18, 20], [24, 26], [49, 12], [53, 12], [49, 18], [53, 24], [85, 18], [91, 18], [85, 25], [4, 21]]) fill(c, P(`M${x} ${y}h2.8v3.6h-2.8Z`), hash(x, y) > 0.35 ? '#ffe23a' : '#14121c');
      });
      const from = -wrap(s.dist * 0.4, 100) - 40;
      for (const x of [from, from + 100]) at(g, x, -32, () => g.drawImage(roof, 9 * k, 0, 100 * k, roof.height, 0, -9, 100, roof.height / k));
      scenery(g, s.dist * 0.8, 96, 2, (x) => {
        print(g, `M${x - 5} 1V-9H${x + 5}V1Z`, '#c9d4e6', '#5a6a9a', [x - 5, -5, x + 6, 1], 0.8);
        for (let i = 0; i < 3; i++) ink(g, P(`M${x - 3} ${-7 + i * 2.2}h6`), 0.6);
      });
    },
  };

  // The blue room: portraits of the family.
  BODIES['body.bust'].scene = {
    id: 'portraits', label: 'IT STARTED IT',
    wall(c) {
      c.fillStyle = down(c, 0, 46, '#17384a', '#1f5a66');
      c.fillRect(0, 0, 80, 48);
      for (let x = 2; x < 80; x += 5) fill(c, P(`M${x} 0h2.2v36h-2.2Z`), 'rgba(255, 255, 255, 0.05)');
      c.fillStyle = glow(c, 39, 22, 36, 'rgba(255, 236, 190, 0.5)', 'rgba(255, 220, 170, 0.12)', 'rgba(0, 10, 20, 0.4)');
      c.fillRect(0, 0, 80, 48);
      c.fillStyle = down(c, 36, 46, '#6a4426', '#3a2214');
      c.fillRect(0, 36, 80, 11);
      for (let i = 0; i < 9; i++) ink(c, P(`M${i * 10} 36L${39 + (i * 10 - 39) * 1.7} 47`), 0.25, 'rgba(0, 0, 0, 0.35)');
    },
    draw(g, s, k) {
      const portrait = (i) => baked(`portrait.${i}`, 20, 25, k, (c) => {
        marble.gilt(c, P('M0 0H20V25H0Z'), 0, 25, [0, 0, 20, 25]);
        const inner = P('M2.4 2.4H17.6V22.6H2.4Z');
        c.fillStyle = glow(c, 10, 9, 15, ['#8a5a3a', '#4a5a7a', '#6a3a4a', '#3a5a4a'][i], '#1a1210');
        c.fill(inner);
        const skin = ['#7fae5a', '#8fb86a', '#6f9e5a', '#9ab86a'][i];
        c.save();
        c.clip(inner);
        c.fillStyle = down(c, 15, 23, ['#2a2a3a', '#7a1f2f', '#2a3f6a', '#3a3a2a'][i], '#120c10');
        c.fill(P('M2 24Q3 16.6 10 16.4T18 24Z'));
        fill(c, P('M7 16.4L10 19.6L13 16.4L12 21L10 19.6L8 21Z'), '#f4ecd8');
        c.fillStyle = glow(c, 8, 10, 7, '#c8e09a', skin);
        c.fill(oval(10, 12.4, 4.6, 4));
        for (const x of [7.8, 12.2]) {
          fill(c, oval(x, 9, 1.8), skin);
          fill(c, oval(x, 9, 1.2), '#f8f4e4');
          fill(c, oval(x + 0.4, 9.1, 0.6), '#1a1210');
        }
        ink(c, P('M7.4 13.8Q10 14.8 12.6 13.6'), 0.45, '#3a5a2a');
        if (i === 0) fill(c, P('M5.6 7.6H14.4V6.6H13V1.6H7V6.6H5.6Z'), '#1a1418');
        if (i === 1) for (let q = 0; q < 7; q++) fill(c, oval(5 + q * 1.7, 6.2 + Math.abs(q - 3) * 0.7, 1.6), '#f4f0e8');
        if (i === 2) fill(c, P('M7.6 14.4Q10 13.4 12.4 14.4Q14.6 15 15 13.4Q14 16.6 10 15.6Q6 16.6 5 13.4Q5.4 15 7.6 14.4Z'), '#4a3424');
        if (i === 3) ink(c, oval(12.2, 9, 1.9), 0.4, '#e8b440');
        c.restore();
        ink(c, inner, 0.4, 'rgba(60, 34, 6, 0.8)');
      });
      scenery(g, s.dist * 0.4, 116, 4, (x, i) => {
        ink(g, P(`M${x} -40L${x - 6} -35M${x} -40L${x + 6} -35`), 0.3, 'rgba(240, 210, 130, 0.8)');
        at(g, x - 10, -35, () => lay(g, portrait(i)));
      });
      // Velvet rope.
      for (const x0 of [-wrap(s.dist * 0.8, 30) - 30, -wrap(s.dist * 0.8, 30), 30 - wrap(s.dist * 0.8, 30), 60 - wrap(s.dist * 0.8, 30)]) {
        ink(g, P(`M${x0} -9Q${x0 + 15} -2 ${x0 + 30} -9`), 1.7, '#5a0f1f');
        ink(g, P(`M${x0} -9.4Q${x0 + 15} -2.4 ${x0 + 30} -9.4`), 0.6, '#d8485a');
        marble.gilt(g, P(`M${x0 - 0.8} -11H${x0 + 0.8}V0H${x0 - 0.8}Z`), -11, 0);
        marble.gilt(g, oval(x0, -11.4, 1.5), -13, -10);
      }
    },
  };

  // A much bigger bowl.
  BODIES['body.fishbowl'].scene = {
    draw(g, s) {
      g.fillStyle = down(g, -40, 0, '#7ff0ff', '#1fa8e8', '#0a5ab0', '#06387a');
      g.fillRect(-36, -40, 72, 40);
      g.save();
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 6; i++) {
        const x = -34 + i * 13 + Math.sin(s.time * 0.5 + i) * 4;
        fill(g, P(`M${x} -40H${x + 5}L${x + 14} 0H${x - 2}Z`), `rgba(190, 255, 255, ${0.1 + 0.06 * Math.sin(s.time + i * 2)})`);
      }
      g.restore();
      const ripple = P('M-36 -40');
      for (let x = -36; x <= 36; x += 3) ripple.lineTo(x, -37.6 + Math.sin(x * 0.3 + s.time * 3) * 0.7);
      ripple.lineTo(36, -40);
      ripple.closePath();
      fill(g, ripple, 'rgba(255, 255, 255, 0.75)');
      scenery(g, s.dist * 0.5, 90, 9, (x, i) => {
        const h = 9 + hash(i, 41) * 17;
        const p = P(`M${x - 1.2} 1`);
        const back = [];
        for (let q = 0; q <= 1.001; q += 0.2) {
          const w = Math.sin(q * 5 + s.time * 1.6 + i) * 2 * q;
          p.lineTo(x + w - 1.3 * (1 - q), 1 - q * h);
          back.unshift([x + w + 1.3 * (1 - q), 1 - q * h]);
        }
        for (const [a, b] of back) p.lineTo(a, b);
        p.closePath();
        g.fillStyle = down(g, -h, 0, ['#a8ff6a', '#ff9ad8', '#ffd84a'][i % 3], ['#1f8a3a', '#a81f78', '#d8780a'][i % 3]);
        g.fill(p);
        ink(g, p, 0.25, 'rgba(255, 255, 255, 0.7)');
      });
      // Fish made of the same stuff as the buttons.
      for (let i = 0; i < 5; i++) {
        const way = i % 2 ? 1 : -1;
        const x = way * (-44 + wrap(s.time * (4 + i) + i * 27, 88));
        const y = -33 + i * 5.6 + Math.sin(s.time * 1.7 + i) * 1.4;
        at(g, x, y, () => {
          g.scale(way * (0.8 + (i % 3) * 0.2), 0.8 + (i % 3) * 0.2);
          const colors = [['#fff0c8', '#ff9a2a', '#d84a0a'], ['#e8d8ff', '#a06aff', '#4a1fc0'], ['#e0fff0', '#3fe0a0', '#0f8a5a']][i % 3];
          const tail = P(`M-4 0L-7.6 ${-2.6 + Math.sin(s.time * 9 + i)}L-6.8 0L-7.6 ${2.6 + Math.sin(s.time * 9 + i)}Z`);
          fill(g, tail, colors[1]);
          aero.sheen(g, oval(0, 0, 4.6, 2.8), [-4.6, -2.8, 9.2, 5.6], colors);
          fill(g, oval(2.6, -0.5, 0.9), '#ffffff');
          fill(g, oval(2.8, -0.5, 0.5), '#12324a');
        });
      }
      g.fillStyle = down(g, -4, 0, '#fff0c0', '#d8a850');
      g.fillRect(-36, -3, 72, 4);
      scenery(g, s.dist, 78, 22, (x, i) => aero.sheen(g, oval(x, -2 - (i % 3) * 0.4, 1.6, 1.2), [x - 1.6, -3.6, 3.2, 2.6], [['#ffffff', '#8fe0ff', '#2a8fd0'], ['#ffffff', '#ff9ad8', '#c42a88'], ['#ffffff', '#c8ff8a', '#4fae1c']][i % 3]));
      for (let i = 0; i < 13; i++) aero.bubble(g, -34 + wrap(i * 19 - s.dist * 0.3, 68) + Math.sin(s.time * 3 + i) * 0.8, -2 - wrap(s.time * (7 + (i % 4) * 2) + i * 9, 36), 0.6 + (i % 4) * 0.5);
    },
  };
})();
