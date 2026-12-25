// The third set of art-style skins, part two: vintage comics, marble and the glossy 2000s.
(() => {
  const { P, oval, ink, dots, inside, down, glow, rng, lump, hash, wrap, scenery, sweep, TAU, at, box, fill, sheet } = Styles.tools;
  const { comic, marble, aero } = Styles.STYLES;
  const { add, baked, lay, neat, crest } = Styles;

  // ==================== vintage comic book ====================

  // Flat colour, dots in the shade, a black line round it.
  const print = (g, d, color, dot, area, w = 0.9, size = 0.45) => {
    const p = typeof d === 'string' ? P(d) : d;
    fill(g, p, '#ffffff');
    comic.color(g, p, color);
    if (dot) comic.tint(g, p, area, dot, size);
    ink(g, p, w);
    return p;
  };
  // A strip that repeats forever. It must be `span` wide and match up at both ends.
  const roll = (g, img, k, span, dist, y) => {
    const from = -wrap(dist, span) - 40;
    for (let x = from; x < 40; x += span) at(g, x, y, () => g.drawImage(img, 9 * k, 0, span * k, img.height, 0, -9, span, img.height / k));
  };
  Object.assign(Styles.tools, { print });

  add('body.noir', {
    style: 'comic', size: [47, 18], axles: [10, 36], seat: [21, 7], top: [19, 0.6], nose: [43, 9], pipe: [1, 15],
    window: P('M10.6 8.4L13.4 4C16 2.8 25 2.6 28.4 4L32 8.4Z'),
    draw(g) {
      const shell = P('M1 15.6C0 11.4 2 8.8 6.6 8.2C9 3.6 13.4 0.8 20.4 0.6C27.6 0.6 32 3 35.2 7.8L43.4 8.8C46.4 9.8 47.4 12 47 17.4L1.6 17.8Z');
      sheet(g, shell);
      comic.color(g, shell, '#4a5f9a');
      comic.tint(g, shell, [0, 0, 48, 5], '#a8bde8', 0.5);
      comic.tint(g, shell, [0, 9, 48, 18], '#14121c', 0.44);
      const glass = P('M10.6 8.4L13.4 4C16 2.8 25 2.6 28.4 4L32 8.4Z');
      fill(g, glass, '#ffe9a0');
      ink(g, glass, 0.6);
      ink(g, P('M20 3.2V8.4'), 0.5);
      for (const ax of [10, 36]) {
        const fender = P(`M${ax - 9} 17.8C${ax - 8} 10.4 ${ax - 3} 9 ${ax + 1} 9.2C${ax + 6} 9.6 ${ax + 8.4} 13 ${ax + 9} 17.8Z`);
        fill(g, fender, '#4a5f9a');
        inside(g, fender, () => dots(g, [ax - 9, 12, ax + 9, 18], 1.75, 0.56, '#14121c'));
        ink(g, P(`M${ax - 5} 11.8Q${ax - 2} 10.2 ${ax + 1.6} 10.6`), 0.7, '#ffffff');
        ink(g, fender, 0.8);
      }
      for (let i = 0; i < 4; i++) ink(g, P(`M${43.4 + i * 0.9} ${10.6 + i * 0.2}V15.4`), 0.4);
      const lamp = oval(42.4, 11, 1.7);
      fill(g, lamp, '#ffef9a');
      ink(g, lamp, 0.6);
      ink(g, P('M13 15.4H27'), 0.5, '#ffffff');
      // Bullet holes, decorative.
      for (const [x, y] of [[23.4, 11.6], [25.6, 12.8], [21.6, 13.2]]) {
        fill(g, oval(x, y, 0.62), '#14121c');
        for (let i = 0; i < 5; i++) ink(g, P(`M${x} ${y}l${Math.cos(i * 1.26) * 1.2} ${Math.sin(i * 1.26) * 1.2}`), 0.2);
      }
      ink(g, shell, 1.15);
    },
    live(g, s) {
      // The hat, and the beam it works under.
      inside(g, P('M10.6 8.4L13.4 4C16 2.8 25 2.6 28.4 4L32 8.4Z'), () => {
        const hat = P('M16.6 4.8Q21 5.8 25.6 4.6L24.2 3.6L23.6 1.4Q21 0.4 18.8 1.6L18 3.8Z');
        fill(g, hat, '#6b5a48');
        ink(g, hat, 0.45);
        ink(g, P('M18 3.7Q21 4.5 24.2 3.5'), 0.6);
      });
      const beam = P('M43.6 10L78 1V24L43.6 12.4Z');
      g.save();
      g.globalAlpha *= 0.55 + 0.06 * Math.sin(s.time * 9);
      inside(g, beam, () => dots(g, [43, 0, 78, 24], 1.75, (x) => 0.78 * Math.max(0, 1 - (x - 43) / 35), '#ffe23a'));
      g.restore();
    },
    scene: {
      shout: 'SCREECH!',
      captions: ['IT WAS A DARK AND STORMY DESKTOP.', 'I HAD A HUNCH. AND A PERMIT.', 'THE CURSOR KNEW TOO MUCH.', 'SHE WALKED IN. I PARALLEL PARKED.', 'RAIN. ALWAYS RAIN.'],
      draw(g, s, k) {
        fill(g, P('M-40 -46H40V2H-40Z'), '#1d2a52');
        const bricks = baked('noir.wall', 60, 46, k, (c) => {
          fill(c, P('M-9 0H69V46H-9Z'), '#27366a');
          for (let y = 0; y < 46; y += 4) for (let x = -12; x < 70; x += 10) if (hash(x, y) > 0.35) ink(c, P(`M${x + (y % 8 ? 5 : 0)} ${y}h8.6v3h-8.6Z`), 0.28, 'rgba(10, 10, 26, 0.6)');
          for (const x of [6, 34]) {
            const w = P(`M${x} 9h13v15h-13Z`);
            fill(c, w, '#ffe23a');
            dots(c, [x, 9, x + 13, 24], 1.75, 0.4, '#ff9a1a');
            for (let i = 0; i < 6; i++) ink(c, P(`M${x} ${10.4 + i * 2.6}h13`), 1, '#14121c'); // blinds, half shut
            ink(c, w, 0.9);
          }
          // Somebody is watching from the second one.
          fill(c, P('M36 24V18Q36.4 15 39 14.6L37 14.2Q38 13.6 38.8 13.4L39.4 11.4Q41 10.8 42.4 11.4L43 13.4Q44 13.6 45 14.2L43 14.6Q45.6 15 46 18V24Z'), '#14121c');
        });
        scenery(g, s.dist * 0.35, 120, 2, (x) => at(g, x - 30, -45, () => lay(g, bricks)));
        // Street lamps with a proper cone of light.
        scenery(g, s.dist * 0.7, 92, 2, (x) => {
          const cone = P(`M${x + 5} -34L${x - 9} 0H${x + 21}L${x + 9} -34Z`);
          inside(g, cone, () => dots(g, [x - 10, -34, x + 22, 0], 1.75, (a, b) => 0.95 + b * 0.016, '#ffe23a'));
          ink(g, P(`M${x} 0V-36Q${x} -39 ${x + 6} -38.4`), 2.4, '#14121c');
          print(g, `M${x + 3} -38.4H${x + 11}L${x + 9.4} -34H${x + 4.6}Z`, '#ffef9a', '#ff9a1a', [x + 3, -36, x + 11, -34], 0.7);
        });
        for (let i = 0; i < 34; i++) {
          const x = 44 - wrap(i * 7.3 + s.time * (18 + (i % 4) * 5) + s.dist * 0.6, 88);
          const y = -48 + wrap(i * 11.7 + s.time * (62 + (i % 5) * 9), 50);
          ink(g, P(`M${x} ${y}l-1.6 4.6`), i % 3 ? 0.3 : 0.55, '#c9e4ff');
        }
        for (let i = 0; i < 5; i++) {
          const q = (s.time * 1.7 + i * 0.37) % 1;
          ink(g, oval(-30 + i * 15, -1.8, 1 + q * 3, 0.3 + q * 0.6), 0.35, `rgba(200, 230, 255, ${1 - q})`);
        }
      },
    },
  });

  add('body.wagon', {
    style: 'comic', size: [45, 25], axles: [11, 34], seat: [37.4, 11.4], open: true, top: [37, 6], nose: [43, 17], pipe: [1, 21],
    draw(g) {
      const cover = P('M3 14.4C-1.4 6 1.6 -1.6 7 -2.4C15 -3.6 24 -3.4 29.6 -2.2C35 -0.6 34 8 32 14.4Z');
      sheet(g, cover);
      comic.tint(g, cover, [0, 3, 35, 15], '#f2b85a', 0.4);
      for (const x of [9.6, 17.6, 25.4]) ink(g, P(`M${x} 14.4C${x - 3.6} 7 ${x - 2.4} 0 ${x + 0.6} -3`), 0.6);
      ink(g, P('M6 14.4Q9 12 12 14.4T18 14.4T24 14.4T30 14.4'), 0.5);
      print(g, 'M19 3.4L24.4 2.8L25 7.6L19.6 8.2Z', '#ee2a2a', null, null, 0.5);
      ink(g, P('M18.4 4.4l1.4 0M18.6 7l1.4 0M24 3.8l1.6 0M24.4 6.4l1.4 0'), 0.35);
      ink(g, cover, 1.1);
      const wood = P('M0.6 14H33L34.4 16H45V22.4H2.4Z');
      sheet(g, wood, 2);
      comic.color(g, wood, '#c9803a');
      comic.tint(g, wood, [0, 18, 46, 23], '#7a3a14', 0.45);
      inside(g, wood, () => ink(g, P('M0 17.2H46M0 20H46M8 14V17.2M20 17.2V20M28 14V17.2M14 20V23M38 17.2V20'), 0.4));
      ink(g, wood, 1.1);
      print(g, 'M40.6 21.6H45.4V23.6H40.6Z', '#ffd91a', null, null, 0.6);
      // Barrel, for water. Or beans.
      print(g, 'M0.4 15.4Q-3.4 19 0.4 22.8H5Q7 19 5 15.4Z', '#a8602a', '#5a2a10', [-3, 19, 7, 23], 0.7);
      ink(g, P('M-1.2 17.4H6M-1.2 20.8H6'), 0.5);
    },
    live(g, s) {
      // Hangs clear of the driver, and trails behind when the wagon gets going.
      const sway = 0.06 + s.speed * 0.3 + Math.sin(Sprites.pace(s, 4, 8)) * 0.13;
      at(g, 31.2, 3.4, () => {
        g.rotate(sway);
        ink(g, P('M0 0V2.4'), 0.5);
        print(g, 'M-1.6 2.4H1.6L2 7H-2Z', '#ffe23a', '#ff9a1a', [-2, 5, 2, 7], 0.6);
      });
      // Reins leading to a horse that has clearly been replaced by an engine.
      ink(g, P(`M41 14.4Q46 ${11 + sway * 8} 50 ${15 + sway * 4}`), 0.6);
    },
    scene: {
      shout: 'YEE-HAW!',
      captions: ['HIGH NOON, LOW TASKBAR.', "THIS SCREEN AIN'T BIG ENOUGH.", 'THE POND LAY THREE DAYS EAST.', 'HE RODE ALONE. MOSTLY.', 'WANTED: ONE FROG. REWARD: FLIES.'],
      draw(g, s, k) {
        const sky = baked('wagon.sky', 76, 46, k, (c) => {
          fill(c, P('M0 0H76V46H0Z'), '#ffc23a');
          dots(c, [0, 0, 76, 34], 1.9, (x, y) => 0.98 * Math.max(0, 1 - y / 30), '#ee4a2a');
          print(c, oval(20, 21, 9), '#fff3a0', '#ff9a1a', [11, 20, 30, 32], 0.8);
        });
        at(g, -38, -45, () => lay(g, sky));
        const mesa = baked('wagon.mesa', 120, 26, k, (c) => {
          print(c, 'M-9 26V20H6L10 6H30L35 19L48 21L52 12H62L66 20H84L89 3H104L110 17L120 20H140V26Z', '#d8552a', '#7a1f2a', [-9, 9, 140, 26], 0.9, 0.42);
          ink(c, P('M14 8L12 19M20 7V17M26 8L28 18M93 5L91 17M99 5V15'), 0.45);
        });
        roll(g, mesa, k, 120, s.dist * 0.2, -28);
        // A vulture with nothing better to do.
        const vx = Math.sin(s.time * 0.5) * 24;
        const vy = -36 + Math.sin(s.time * 0.9) * 3;
        ink(g, P(`M${vx - 5} ${vy - 1.6 + Math.sin(s.time * 3)}Q${vx - 2} ${vy - 2} ${vx} ${vy}Q${vx + 2} ${vy - 2} ${vx + 5} ${vy - 1.6 + Math.sin(s.time * 3)}`), 1.2);
        const cactus = baked('wagon.cactus', 15, 25, k, (c) => print(c, 'M5.6 25V16H3.4Q0.6 16 0.6 12.6V8.6Q0.6 7 2 7T3.4 8.6V12.6H5.6V3Q5.6 0.4 7.6 0.4T9.6 3V15H11.6V6.6Q11.6 5 13 5T14.4 6.6V15Q14.4 18.4 11.6 18.4H9.6V25Z', '#4fb04a', '#1a5a3a', [0, 10, 15, 25], 0.8));
        const skull = baked('wagon.skull', 15, 10, k, (c) => {
          print(c, 'M0.6 1Q1 5 5 4.6L10 4.6Q14 5 14.4 1Q15.4 6.4 10.4 6.6L9 9.6H6L4.6 6.6Q-0.4 6.4 0.6 1Z', '#ffffff', '#c9a86a', [3, 6, 12, 10], 0.6);
          for (const x of [6, 9]) fill(c, oval(x, 6.2, 0.7), '#14121c');
        });
        fill(g, P('M-40 -7H40V2H-40Z'), '#f2b04a');
        inside(g, P('M-40 -7H40V2H-40Z'), () => dots(g, [-40, -5, 40, 0], 1.75, 0.4, '#c9602a'));
        ink(g, P('M-40 -7H40'), 0.8);
        scenery(g, s.dist * 0.6, 112, 4, (x, i) => at(g, x - 7, i === 2 ? -12 : -27 + (i % 2) * 2, () => lay(g, i === 2 ? skull : cactus)));
        // Tumbleweed: contractually required.
        const tx = 42 - wrap(s.time * 17 + s.dist * 0.4, 92);
        at(g, tx, -6 - Math.abs(Math.sin(s.time * 4)) * 5, () => {
          g.rotate(-s.time * 5);
          for (let i = 0; i < 5; i++) ink(g, oval(0, 0, 3.8, 1.4 + i * 0.5, i * 0.66), 0.5, '#7a3a14');
        });
      },
    },
  });

  add('body.crypt', {
    style: 'comic', size: [51, 19], axles: [11, 40], seat: [38, 7.4], top: [22, 0], nose: [48, 9], pipe: [1, 15],
    window: P('M32.6 9L33.6 3.4H40L45 9Z'),
    draw(g) {
      const fin = P('M1 11L-6 -1.4L4 3L9 9Z');
      sheet(g, fin);
      print(g, fin, '#7a3fae', '#2b1048', [-6, 3, 9, 11]);
      const shell = P('M1 11.6L3 2.4Q4 0.6 7 0.6H37Q42 0.6 46 8.4L50 9.6Q51.6 11 51.4 18L1.6 18.4Z');
      sheet(g, shell);
      comic.color(g, shell, '#6a3aa0');
      comic.tint(g, shell, [0, 0, 52, 4], '#b98af0', 0.5);
      comic.tint(g, shell, [0, 11, 52, 19], '#1f0c3a', 0.5);
      // A picture window, so the passenger can enjoy the ride.
      const glass = P('M6 9.4L7 3.4H30V9.4Z');
      fill(g, glass, '#b8f05a');
      inside(g, glass, () => dots(g, [6, 3, 30, 7], 1.75, 0.5, '#2f9a3a'));
      const box0 = P('M9 9.4L10.4 6.4H24.6L28 8L24.6 9.4Z');
      fill(g, box0, '#a8602a');
      ink(g, box0, 0.6);
      ink(g, P('M12 7.8H17M14 6.9V8.8'), 0.5, '#ffd91a');
      ink(g, glass, 0.8);
      for (const x of [7.4, 29.6]) {
        const drape = P(`M${x - 1.4} 3.4H${x + 2}Q${x + 1.8} 6.6 ${x - 0.4} 9.4H${x - 1.6}Z`);
        fill(g, drape, '#c21f4a');
        ink(g, drape, 0.4);
      }
      const front = P('M32.6 9L33.6 3.4H40L45 9Z');
      fill(g, front, '#ffffff');
      comic.tint(g, front, [32, 3, 45, 9], '#9be23a', 0.42);
      ink(g, front, 0.7);
      ink(g, P('M20 11.4Q24 11 24 13.4T21.6 15.4T19.4 13.8M20 15.6Q16 16 16 13.6T18.4 11.6'), 0.8, '#ffd91a');
      for (const y of [11.2, 13.4]) ink(g, P(`M43.6 ${y}H50`), 0.6, '#d8c8f0');
      print(g, 'M46.6 9.4L51.6 10L50.6 12.6L47 12.2Z', '#ffe23a', null, null, 0.6);
      // Hood ornament: a bat, mid-flap.
      print(g, 'M47 8.6Q44 5 41.6 6.6Q43 3.4 46.2 5L46.6 3.6L47.4 4.4L48.2 3.6L48.6 5Q52 3.4 53.2 6.6Q51 5 48 8.6Z', '#2b1a3a', null, null, 0.4);
      ink(g, shell, 1.2);
    },
    live(g, s) {
      // Green light escaping, and one hand that keeps trying.
      const peek = Math.max(0, Math.sin(s.time * 1.1)) ** 4;
      if (peek > 0.05) inside(g, P('M6 9.4L7 3.4H30V9.4Z'), () => {
        const y = 7.4 - peek * 3;
        const hand = P(`M20 8V${y + 1.4}Q19 ${y} 19.4 ${y - 0.6}L20.4 ${y + 0.4}V${y - 1.2}Q20.8 ${y - 1.8} 21.2 ${y - 1.2}V${y - 1.6}Q21.6 ${y - 2.2} 22 ${y - 1.6}V${y - 1}Q22.6 ${y - 1.4} 22.8 ${y - 0.8}V${y + 1.6}L22.4 8Z`);
        fill(g, hand, '#7ccf4e');
        ink(g, hand, 0.45);
      });
      for (let i = 0; i < 3; i++) {
        const q = (s.time * 0.5 + i / 3) % 1;
        const x = 4 - q * (10 + s.speed * 18);
        const y = 2 - q * 10 + Math.sin(q * 8 + i) * 1.4;
        g.save();
        g.globalAlpha *= Math.sin(q * Math.PI);
        const ghost = P(`M${x - 2.2} ${y + 2.6}V${y - 0.6}a2.2 2.4 0 0 1 4.4 0V${y + 2.6}l-1.1 -0.9l-1.1 0.9l-1.1 -0.9Z`);
        fill(g, ghost, '#ffffff');
        ink(g, ghost, 0.55);
        for (const e of [-0.8, 0.8]) fill(g, oval(x + e, y - 0.6, 0.4, 0.6), '#14121c');
        g.restore();
      }
    },
    scene: {
      shout: 'EEEEEK!',
      captions: ['THE ENGINE WAS ALREADY DEAD.', 'IT CAME... FROM THE SYSTEM TRAY!', 'DO NOT LOOK IN THE BACK SEAT.', 'THE FROG CROAKED. LITERALLY.', 'MIDNIGHT. RUSH HOUR.'],
      draw(g, s, k) {
        const flash = (s.time % 6.3) < 0.09 || ((s.time + 0.17) % 6.3) < 0.06;
        const sky = baked('crypt.sky', 76, 46, k, (c) => {
          fill(c, P('M0 0H76V46H0Z'), '#2b1a5a');
          dots(c, [0, 0, 76, 46], 1.9, (x, y) => 1.05 * Math.max(0, 1 - Math.hypot(x - 54, y - 14) / 40), '#4fae3a');
          print(c, oval(54, 14, 9.6), '#e8f56a', '#9ac22a', [44, 14, 64, 25], 0.9);
          for (const [x, y, r] of [[51, 11, 2], [57, 17, 1.5], [57, 9, 1]]) ink(c, oval(x, y, r), 0.4, '#7aa22a');
        });
        at(g, -38, -45, () => lay(g, sky));
        if (flash) fill(g, P('M-40 -46H40V2H-40Z'), '#ffffff');
        const house = baked('crypt.house', 40, 36, k, (c) => {
          print(c, 'M3 36V20L1 20L9 9L10 10V3L8.6 3L12 -3L15.4 3L14 3V9L22 5L31 13V7L30 7L33 1L36 7L35 7V20L39 22L37 23V36Z', '#3a2068', '#120828', [0, 8, 40, 36], 0.9);
          for (const [x, y] of [[6.4, 23], [15, 15], [22, 23], [31, 25], [11.2, 5]]) {
            const w = P(`M${x} ${y + 4.4}v-3q1.6 -2.4 3.2 0v3Z`);
            fill(c, w, '#ffe23a');
            ink(c, w, 0.5);
          }
          fill(c, P('M15 36V29q2.4 -3 4.8 0v7Z'), '#14121c');
        });
        scenery(g, s.dist * 0.22, 118, 1, (x) => at(g, x - 20, -40, () => lay(g, house)));
        const grave = (id) => baked(`crypt.grave.${id}`, 13, 15, k, (c) => {
          print(c, id ? 'M1 15V5Q1 0.6 6.4 0.6T11.8 5V15Z' : 'M4.6 15V8.6H0.8V5H4.6V0.8H8.2V5H12V8.6H8.2V15Z', '#a8b0c8', '#4a4f7a', [0, 6, 13, 15], 0.8);
          if (!id) return;
          c.font = 'bold 3px Georgia, serif';
          c.textAlign = 'center';
          c.fillStyle = '#14121c';
          c.fillText(id === 1 ? 'R.I.P.' : 'BRB', 6.4, 7);
        });
        const tree = baked('crypt.tree', 26, 34, k, (c) => {
          const p = P('M11 34Q13 26 11 19Q5 17 1 9Q6 14 10.6 14.6Q9 8 11 1Q12.4 8 13.4 13Q17 10 18 4Q19 11 15.4 16.6Q20 15 25 16Q18 18 14.6 21Q14 28 17 34Z');
          ink(c, p, 1.6, 'rgba(180, 230, 120, 0.7)');
          fill(c, p, '#14121c');
        });
        fill(g, P('M-40 -6Q-20 -9 0 -6.6T40 -7V2H-40Z'), '#2f6a3a');
        inside(g, P('M-40 -6Q-20 -9 0 -6.6T40 -7V2H-40Z'), () => dots(g, [-40, -6, 40, 0], 1.75, 0.5, '#0f2f2a'));
        scenery(g, s.dist * 0.65, 124, 5, (x, i) => at(g, x - 7, [-18, -36, -19, -18, -19][i], () => lay(g, i === 1 ? tree : grave([1, 0, 0, 2, 0][i]))));
        for (let i = 0; i < 4; i++) {
          const x = Math.sin(s.time * 0.9 + i * 1.6) * 32;
          const y = -34 + Math.sin(s.time * 1.5 + i * 2.1) * 8;
          const f = Math.sin(s.time * 15 + i) * 1.8;
          const bat = P(`M${x} ${y}Q${x - 2} ${y - 1 - f} ${x - 4.4} ${y - f}Q${x - 3.4} ${y + 1.2 - f * 0.5} ${x - 1} ${y + 1.4}L${x} ${y + 2}L${x + 1} ${y + 1.4}Q${x + 3.4} ${y + 1.2 - f * 0.5} ${x + 4.4} ${y - f}Q${x + 2} ${y - 1 - f} ${x} ${y}Z`);
          ink(g, bat, 0.9, 'rgba(232, 245, 106, 0.8)');
          fill(g, bat, '#14121c');
        }
      },
    },
  });

  // A clock face whose hands have given up on order.
  const dial = (g, x, y, r, a, b) => {
    print(g, oval(x, y, r), '#fff3c0', '#f2a83a', [x - r, y, x + r, y + r], r * 0.11, 0.36);
    for (let i = 0; i < 12; i++) {
      const q = (i / 12) * TAU;
      ink(g, P(`M${x + Math.cos(q) * r * 0.74} ${y + Math.sin(q) * r * 0.74}L${x + Math.cos(q) * r * 0.88} ${y + Math.sin(q) * r * 0.88}`), r * (i % 3 ? 0.05 : 0.1));
    }
    for (const [q, l, w] of [[a, 0.68, 0.09], [b, 0.44, 0.14]]) ink(g, P(`M${x} ${y}L${x + Math.cos(q) * r * l} ${y + Math.sin(q) * r * l}`), r * w);
    fill(g, oval(x, y, r * 0.1), '#ee2a2a');
  };
  Styles.tools.dial = dial;

  add('body.timemachine', {
    style: 'comic', size: [47, 24], axles: [11, 36], seat: [25, 8], open: true, top: [25, 3], nose: [43, 14], pipe: [1, 20],
    behind(g, s) {
      // The great wheel: brass teeth, and time itself in the middle.
      const turn = Sprites.pace(s, 0.6, 7);
      const gear = new Path2D();
      for (let i = 0; i < 64; i++) {
        const a = turn + (i / 64) * TAU;
        const r = i % 4 < 2 ? 13 : 11.4;
        gear.lineTo(11 + Math.cos(a) * r, 5 + Math.sin(a) * r);
      }
      gear.closePath();
      ink(g, gear, 2.4, '#ffffff');
      fill(g, gear, '#ffffff');
      comic.color(g, gear, '#f2b01a');
      comic.tint(g, gear, [-3, 6, 25, 19], '#a85a0a', 0.45);
      ink(g, gear, 0.9);
      dial(g, 11, 5, 8.6, -turn * 3, turn * 1.3);
      // Velvet chair.
      const chair = P('M18.4 19V2.4Q18.4 -1.6 22.4 -1.6T26.6 2V12H33V19Z');
      ink(g, chair, 2.4, '#ffffff');
      print(g, chair, '#d3203a', '#6a0a2a', [18, 6, 33, 19], 1);
      for (const [x, y] of [[21.4, 2], [23.6, 5], [21.4, 8]]) fill(g, oval(x, y, 0.5), '#ffd91a');
    },
    draw(g) {
      const sled = P('M-1 17.4Q-1 14.4 3 14.4H36Q43 14.4 46.4 8.6Q48.4 9.6 48 12Q46.6 20.4 38 22.6H6Q-1 22.6 -1 17.4Z');
      sheet(g, sled);
      comic.color(g, sled, '#f2b01a');
      comic.tint(g, sled, [-1, 17, 49, 24], '#a85a0a', 0.45);
      ink(g, P('M3 16.4H36Q42 16 45 12'), 0.7, '#fff3b0');
      ink(g, sled, 1.15);
      for (let i = 0; i < 9; i++) fill(g, oval(5 + i * 3.6, 20.4, 0.4), '#14121c');
      // The controls. All of them are labelled "later".
      const desk = P('M33.6 15L35 8.4L41.4 7.4L42.6 13Q40 15.4 33.6 15Z');
      sheet(g, desk, 1.6);
      print(g, desk, '#2a8fa0', '#0f3f5a', [33, 11, 43, 15], 0.9);
      for (const [x, y, c] of [[36.6, 10, '#ee2a2a'], [39, 9.6, '#9be23a']]) print(g, oval(x, y, 0.9), c, null, null, 0.4);
      const tube = P('M43.4 8.4V-1.4Q43.4 -3.4 45.2 -3.4T47 -1.4V8.4Z');
      sheet(g, tube, 1.6);
      print(g, tube, '#6fd3f2', '#2456d6', [43, 3, 47, 9], 0.8);
      print(g, 'M42.6 7.4H47.8V9.6H42.6Z', '#f2b01a', null, null, 0.6);
    },
    live(g, s) {
      const pull = -0.02 + s.speed * 0.5 + Math.sin(s.time * 2) * 0.05;
      at(g, 32.4, 14.4, () => {
        g.rotate(pull);
        ink(g, P('M0 0V-8'), 1.7, '#ffffff');
        ink(g, P('M0 0V-8'), 0.9);
        print(g, oval(0, -8.4, 1.5), '#ee2a2a', null, null, 0.6);
      });
      // Lightning, in a jar.
      const rand = rng(Math.floor(s.time * 13));
      const p = P('M45.2 7');
      for (let y = 5.6; y > -3; y -= 1.4) p.lineTo(45.2 + (rand() - 0.5) * 2.2, y);
      ink(g, p, 0.9, '#ffffff');
      ink(g, p, 0.4, '#ffe23a');
    },
    scene: {
      shout: 'TICK-TOCK!',
      captions: ['THE YEAR: LATER.', 'YESTERDAY, HE ARRIVED TOMORROW.', 'HE HAD ALREADY READ THIS CAPTION.', 'MEANWHILE, EARLIER...', 'TIME FLIES. FROGS EAT FLIES.'],
      draw(g, s, k) {
        const deep = baked('time.deep', 76, 46, k, (c) => {
          fill(c, P('M0 0H76V46H0Z'), '#1a1a5a');
          dots(c, [0, 0, 76, 46], 1.9, (x, y) => 1.05 * Math.max(0, 1 - Math.hypot(x - 38, y - 23) / 30), '#ff5a9a');
        });
        at(g, -38, -45, () => lay(g, deep));
        // The tunnel: a two-colour spiral, turning.
        at(g, 0, -22, () => {
          g.rotate(Sprites.pace(s, 0.5, 2.4));
          for (const [off, color, w] of [[0, '#6fd3f2', 1], [Math.PI, '#ffe23a', 1]]) {
            const p = new Path2D();
            for (let i = 0; i < 70; i++) {
              const a = off + i * 0.2;
              const r = 1.5 + i * 0.075 * (i * 0.12);
              p.lineTo(Math.cos(a) * r, Math.sin(a) * r);
            }
            for (let i = 69; i >= 0; i--) {
              const a = off + i * 0.2 + 0.42;
              const r = 1.5 + i * 0.075 * (i * 0.12);
              p.lineTo(Math.cos(a) * r, Math.sin(a) * r);
            }
            p.closePath();
            fill(g, p, color);
            ink(g, p, 0.7 * w);
          }
        });
        // Lost property.
        const years = ['1066', '1999', '3021', '-65M', '1776', '2006'];
        for (let i = 0; i < 6; i++) {
          const q = wrap(Sprites.pace(s, 0.13, 0.3) + i / 6, 1);
          const a = i * 2.4 + s.time * 0.4;
          const r = 6 + q * q * 42;
          const [x, y] = [Math.cos(a) * r, -22 + Math.sin(a) * r * 0.62];
          at(g, x, y, () => {
            g.scale(0.3 + q * 1.2, 0.3 + q * 1.2);
            g.rotate(Math.sin(s.time + i) * 0.5);
            if (i % 2) return dial(g, 0, 0, 5, s.time * 5 + i, -s.time * 2);
            g.font = 'italic 900 8px Impact, "Arial Black", sans-serif';
            g.textAlign = 'center';
            g.lineJoin = 'round';
            g.lineWidth = 2;
            g.strokeStyle = '#14121c';
            g.strokeText(years[i], 0, 3);
            g.fillStyle = '#ffffff';
            g.fillText(years[i], 0, 3);
            return undefined;
          });
        }
      },
    },
  });

  // ==================== marble ====================

  add('body.column', {
    style: 'marble', size: [50, 17], axles: [11, 39], seat: [24, 0.8], open: true, top: [24, -4], nose: [46, 8], pipe: [1, 13],
    draw(g) {
      marble.stone(g, P('M8 3.4H39L39.6 14.6H7.4Z'), [7, 3.4, 33, 11.4], 201, 2, (px, py) => Math.abs(Math.sin(py * 1.65)) * 0.55);
      marble.stone(g, P('M1.6 1.4H5V16.6H1.6Z'), [1.6, 1.4, 3.4, 15.2], 202, 1);
      marble.stone(g, P('M4.6 2.4Q8 3 8.4 5V13Q8 15 4.6 15.6Z'), [4.6, 2.4, 4, 13.2], 203, 0);
      // The end everybody recognises.
      marble.stone(g, P('M39 2.4H43.4V15.6H39Z'), [39, 2.4, 4.4, 13.2], 204, 0);
      for (const y of [3, 15]) {
        marble.stone(g, oval(42.4, y, 3.6), [38.8, y - 3.6, 7.2, 7.2], 205 + y, 0);
        const curl = new Path2D();
        for (let i = 0; i < 26; i++) curl.lineTo(42.4 + Math.cos(i * 0.5) * (0.3 + i * 0.1), y + Math.sin(i * 0.5) * (0.3 + i * 0.1));
        ink(g, curl, 0.5, 'rgba(110, 112, 140, 0.8)');
      }
      marble.stone(g, P('M45 -1H48.6V19H45Z'), [45, -1, 3.6, 20], 206, 1);
      marble.gilt(g, P('M43.6 5H45.2V13H43.6Z'), 5, 13, [43.6, 5, 1.6, 8]);
      // Moss has moved in.
      const rand = rng(6);
      for (let i = 0; i < 46; i++) {
        const x = 9 + rand() * 28;
        if (Math.abs(x - 24) < 5.4) continue;
        fill(g, oval(x, 3.7 + rand() * 1.5, 0.5 + rand() * 0.6), ['#5f8a3a', '#7fa84a', '#46702c'][i % 3]);
      }
    },
    live(g, s) {
      for (const [x, h] of [[12, 3.4], [14, 4.6], [35.4, 4]]) {
        const lean = Math.sin(s.time * 2 + x) * 0.6 - s.speed * 2.4;
        ink(g, P(`M${x} 4Q${x} ${4 - h * 0.6} ${x + lean} ${4 - h}`), 0.4, '#5f8a3a');
        for (let i = 0; i < 5; i++) fill(g, oval(x + lean + Math.cos(i * 1.26) * 0.7, 4 - h + Math.sin(i * 1.26) * 0.7, 0.5), '#ffffff');
        fill(g, oval(x + lean, 4 - h, 0.45), '#f2b01a');
      }
    },
    scene: {
      id: 'ruins', label: 'SOME ASSEMBLY REQUIRED',
      wall(c) {
        c.fillStyle = down(c, 0, 46, '#6a5a9a', '#e08a8a', '#ffc98a', '#ffe8b8');
        c.fillRect(0, 0, 80, 48);
        c.fillStyle = glow(c, 22, 31, 26, 'rgba(255, 250, 215, 1)', 'rgba(255, 214, 130, 0.5)', 'rgba(255, 200, 120, 0)');
        c.fillRect(0, 0, 80, 48);
        fill(c, P('M0 38Q14 29 30 34T62 31T80 35V48H0Z'), '#8a6a9a');
        fill(c, P('M0 42Q24 37 46 40T80 39V48H0Z'), '#6a7a4a');
      },
      draw(g, s, k) {
        const broken = (id, h) => baked(`ruins.${id}`, 13, h + 6, k, (c) => {
          marble.stone(c, P(`M2.6 6L4.4 ${id ? 2 : 0}L6.4 4L8.4 ${id ? 1 : 3}L10.4 5V${h + 1}H2.4Z`), [2.4, 0, 8.4, h + 1], 211 + id, 1, (px) => Math.sin(px * 4.6) * 0.3);
          marble.stone(c, P(`M0.6 ${h}H12.4V${h + 6}H0.6Z`), [0.6, h, 11.8, 6], 215 + id, 0);
        });
        const arch = baked('ruins.arch', 38, 36, k, (c) => {
          marble.stone(c, P('M2 36V13Q2 1 19 1T36 13V36H29V15Q29 8 19 8T9 15V36Z'), [2, 1, 34, 35], 219, 2);
        });
        scenery(g, s.dist * 0.3, 122, 1, (x) => at(g, x - 19, -38, () => lay(g, arch)));
        scenery(g, s.dist * 0.6, 118, 4, (x, i) => at(g, x - 6, [-38, -23, -30, -21][i], () => lay(g, broken(i % 2, [31, 15, 23, 13][i]))));
        for (let i = 0; i < 26; i++) {
          const x = wrap(i * 3.1 - s.dist, 78) - 39;
          const h = 2.6 + hash(i, 4) * 4;
          const bend = Math.sin(s.time * 1.6 + i) * 0.8;
          fill(g, P(`M${x - 0.5} 0Q${x} ${-h * 0.5} ${x + bend} ${-h}Q${x + 0.7} ${-h * 0.5} ${x + 0.6} 0Z`), i % 2 ? '#7f9a4a' : '#5a7a38');
          if (i % 7 === 0) fill(g, oval(x + bend, -h, 0.9), '#e0483a');
        }
      },
    },
  });

  add('body.swan', {
    style: 'marble', size: [48, 28], axles: [12, 33], seat: [20, 9.4], open: true, top: [20, 5], nose: [45, 4], pipe: [1, 23],
    draw(g) {
      const plume = (px, py) => Math.sin((px * 0.6 + py) * 1.9 + Math.sin(px * 0.5) * 1.4) * 0.34;
      marble.stone(g, P('M9 15C3 13 -1 9 -3 4C-2.6 12 1 19 8 22Z'), [-3, 4, 12, 18], 221, 0, plume);
      marble.stone(g, P('M2 17C8 13.6 22 14 32 16C36 16.4 38 14.4 38 11.4C38 8.4 35 7 34.4 3C33.8 -1.6 36.6 -5 40.6 -5C44 -5 46 -3 46 -0.4C46 1.6 44.6 2.8 42.8 2.6C41.4 2.4 41 1 41.8 0.2C40 -0.6 38.6 0.6 38.8 2.6C39.2 6 43 8.4 43 14C43 22 36 27.4 26 27.8H14C6 27.4 1.4 23 2 17Z'), [2, -5, 44, 33], 222, 2);
      marble.stone(g, P('M5 22C4 12 12 5.6 24 7C20 9 28 10.4 34 14.4C30 14 32 18 33 20.6C28 18.6 27 22 25 24.6C20 26 10 26 5 22Z'), [5, 6, 29, 20], 223, 1, plume);
      marble.gilt(g, P('M45 -2.4L51 0.6Q49 2.4 45.4 1.6Z'), -2, 2, [45, -2.4, 6, 4.4]);
      ink(g, P('M44.8 -1.8Q45.8 0 45.2 1.6'), 0.6, 'rgba(60, 58, 80, 0.85)');
      fill(g, oval(43, -2.4, 0.55), 'rgba(60, 58, 80, 0.9)');
      marble.gilt(g, P('M37.4 -4.4L37.6 -8.6L39.6 -6.6L41 -9.4L42.4 -6.4L44.6 -7.8L44 -3.8Q41 -5.4 37.4 -4.4Z'), -9, -4, [37.4, -9.4, 7.2, 5.6]);
      crest(g, 38.4, 19.6, 2);
    },
    scene: {
      id: 'lake', label: 'DO NOT FEED THE ART',
      wall(c) {
        c.fillStyle = down(c, 0, 46, '#141a4a', '#2f4a8f', '#6f8fc8', '#a8c4e0');
        c.fillRect(0, 0, 80, 48);
        for (let i = 0; i < 40; i++) fill(c, oval(hash(i, 91) * 78, hash(i, 92) * 24, 0.14 + hash(i, 93) * 0.26), 'rgba(255, 255, 255, 0.85)');
        c.fillStyle = glow(c, 24, 13, 20, 'rgba(255, 252, 232, 0.6)', 'rgba(200, 220, 255, 0.18)', 'rgba(200, 220, 255, 0)');
        c.fillRect(0, 0, 80, 48);
        marble.stone(c, oval(24, 13, 6.6), [17.4, 6.4, 13.2, 13.2], 231, 0);
        fill(c, P('M0 33Q12 26 26 30T54 28T80 31V36H0Z'), '#22345f');
        c.fillStyle = down(c, 34, 46, '#4a6aa8', '#1a2a5a');
        c.fillRect(0, 34, 80, 14);
      },
      draw(g, s, k) {
        const willow = baked('lake.willow', 30, 40, k, (c) => {
          ink(c, P('M14 40Q17 26 13 14'), 2.4, '#3a3450');
          for (let i = 0; i < 34; i++) {
            const x = 15 + (hash(i, 95) - 0.5) * 26;
            const y = 5 + Math.abs(x - 15) * 0.4;
            ink(c, P(`M15 8Q${x} ${y - 3} ${x + (x - 15) * 0.12} ${y + 15 + hash(i, 96) * 15}`), 0.5, ['#4f7a6a', '#6a9a7a', '#38605a'][i % 3]);
          }
        });
        scenery(g, s.dist * 0.3, 112, 2, (x) => at(g, x - 15, -44, () => lay(g, willow)));
        // Moonlight on the water, broken up.
        for (let i = 0; i < 16; i++) {
          const y = -11 + i * 0.72;
          const w = (1.6 + i * 0.5) * (0.7 + 0.5 * Math.sin(s.time * 2 + i * 1.7));
          ink(g, P(`M${-15 - w + Math.sin(i * 3) * 2} ${y}h${w * 2}`), 0.34, `rgba(255, 252, 230, ${0.75 - i * 0.03})`);
        }
        const lily = baked('lake.lily', 15, 9, k, (c) => {
          const pad = new Path2D();
          pad.ellipse(7, 6.4, 6.4, 2, 0, 0.4, TAU - 0.1);
          pad.lineTo(7, 6.4);
          pad.closePath();
          c.fillStyle = down(c, 4, 9, '#6fae5a', '#2f6a4a');
          c.fill(pad);
          for (const a of [-1, -0.5, 0, 0.5, 1]) at(c, 8, 5.6, () => {
            c.rotate(a);
            marble.stone(c, P('M0 0Q-1.7 -2.4 0 -4.8Q1.7 -2.4 0 0Z'), [-1.7, -4.8, 3.4, 4.8], 235, 0);
          });
          fill(c, oval(8, 4.4, 0.8), '#f2c04a');
        });
        scenery(g, s.dist * 0.7, 96, 5, (x, i) => at(g, x - 7, -10 + (i % 3) * 1.6 + Math.sin(s.time * 1.4 + i) * 0.4, () => lay(g, lily)));
        // The wake.
        for (let i = 0; i < 4; i++) {
          const q = (Sprites.pace(s, 0.4, 1) + i / 4) % 1;
          ink(g, oval(-q * 8, -1.4, 18 + q * 22, 0.8 + q * 2), 0.4, `rgba(230, 240, 255, ${0.6 * (1 - q)})`);
        }
      },
    },
  });

  // Striped royal headcloth.
  const nemes = (g, x, y) => {
    const cloth = P(`M${x - 7} ${y + 13}C${x - 9} ${y + 4} ${x - 7} ${y - 6} ${x} ${y - 6.6}C${x + 7} ${y - 6} ${x + 9} ${y + 4} ${x + 7} ${y + 13}L${x + 3.6} ${y + 12}L${x + 3.4} ${y + 5}H${x - 3.4}L${x - 3.6} ${y + 12}Z`);
    marble.gilt(g, cloth, y - 7, y + 13, [x - 9, y - 6.6, 18, 19.6]);
    inside(g, cloth, () => {
      for (let i = 0; i < 9; i++) ink(g, P(`M${x - 10} ${y - 3 + i * 2.1}Q${x} ${y - 7 + i * 2.1} ${x + 10} ${y - 3 + i * 2.1}`), 0.85, 'rgba(30, 60, 140, 0.85)');
    });
  };
  add('body.sphinx', {
    style: 'marble', size: [52, 27], axles: [12, 38], seat: [16, 7], open: true, top: [16, 2], nose: [47, 10], pipe: [1, 23],
    draw(g) {
      const ribs = (px) => Math.sin(px * 1.1) * 0.22;
      ink(g, P('M4 18Q-4 16 -3 9Q-2.4 5 1.4 6'), 2.6, 'rgba(60, 60, 80, 0.4)');
      marble.stone(g, P('M5 19C-3 18.6 -6 12 -4 7C-3 4 1 3.4 2 5.6C2.6 7.6 0 8.6 -1 7.6C-2.6 11 0 15.4 6 16Z'), [-6, 3.4, 12, 16], 241, 0);
      marble.stone(g, P('M3 23C2 15 7 10.4 14 11C20 11.6 26 13 31 11.4L42 11.6L41 23Z'), [3, 10, 39, 13], 242, 2, ribs);
      marble.stone(g, P('M4 23.6C4 16.4 9 13.6 13.6 15C18 16.6 18.6 21 17 23.6Z'), [4, 14, 15, 9.6], 243, 1);
      marble.stone(g, P('M33 19.4H47.4Q51.4 19.6 51.4 23H33Z'), [33, 19.4, 18.4, 3.6], 244, 1);
      for (const x of [47.4, 49.2]) ink(g, P(`M${x} 20.6V22.8`), 0.35, 'rgba(110, 112, 140, 0.8)');
      nemes(g, 40, 7);
      // The face: a frog, two and a half thousand years old, unimpressed.
      const face = P('M35.6 8C35 3.4 36.4 2 37.4 1.4C37.6 -0.6 39.6 -0.6 39.8 1.2H40.4C40.6 -0.6 42.6 -0.6 42.8 1.4C43.8 2 45 3.4 44.6 8C44 11.6 42.4 13 40 13C37.8 13 36.2 11.6 35.6 8Z');
      marble.stone(g, face, [35, -1, 10, 14], 246, 0);
      for (const x of [38.4, 41.8]) {
        ink(g, P(`M${x - 1.3} 3.8Q${x} 2.6 ${x + 1.3} 3.8Q${x} 4.8 ${x - 1.3} 3.8Z`), 0.35, 'rgba(60, 58, 80, 0.9)');
        fill(g, oval(x + 0.2, 3.8, 0.5), 'rgba(60, 58, 80, 0.9)');
        ink(g, P(`M${x + 1.2} 4L${x + 2.4} 5`), 0.3, 'rgba(60, 58, 80, 0.8)');
      }
      ink(g, P('M37 8.4Q40 9.4 43.2 8.2'), 0.45, 'rgba(60, 58, 80, 0.8)');
      marble.gilt(g, P('M38.8 13H41.4L41 18.6Q40 19.6 39.2 18.6Z'), 13, 19, [38.8, 13, 2.6, 6]);
      marble.gilt(g, P('M39 0.4Q39 -4.6 40.2 -6Q41.6 -4.6 41.2 0.4Z'), -6, 1, [39, -6, 2.4, 6.4]);
      marble.stone(g, P('M1 22.8H50.6L52 27H0Z'), [0, 22.8, 52, 4.2], 247, 2);
      marble.gilt(g, P('M5 24.2H46.6V25.6H5Z'), 24, 26, [5, 24.2, 41.6, 1.4]);
    },
    scene: {
      id: 'desert', label: 'ASK ME ANYTHING',
      wall(c) {
        c.fillStyle = down(c, 0, 46, '#3a4a9a', '#e07a6a', '#ffb45a', '#ffe0a0');
        c.fillRect(0, 0, 80, 48);
        c.fillStyle = glow(c, 54, 26, 30, 'rgba(255, 252, 220, 1)', 'rgba(255, 220, 130, 0.55)', 'rgba(255, 200, 120, 0)');
        c.fillRect(0, 0, 80, 48);
        fill(c, oval(54, 26, 6.4), '#fffbe0');
      },
      draw(g, s, k) {
        const pyramid = baked('desert.pyramid', 50, 32, k, (c) => {
          const course = (px, py) => (Math.abs(((py + 50) % 2.2) - 1.1) < 0.2 ? -0.4 : 0) + (Math.abs(((px + Math.floor((py + 50) / 2.2) * 1.7 + 50) % 3.8) - 1.9) < 0.16 ? -0.3 : 0);
          marble.stone(c, P('M0 32L25 1L50 32Z'), [0, 1, 50, 31], 251, 1, course);
          fill(c, P('M25 1L50 32H34Z'), 'rgba(90, 60, 110, 0.35)');
          marble.gilt(c, P('M20 7.2L25 1L30 7.2Q25 8.4 20 7.2Z'), 1, 8, [20, 1, 10, 7]);
        });
        scenery(g, s.dist * 0.2, 124, 2, (x, i) => at(g, x - 25, -36 + i * 4, () => lay(g, pyramid)));
        const dune = (id, y, color, light, rate, amp) => {
          const p = P('M-39 1');
          for (let x = -39; x <= 40; x += 3) p.lineTo(x, y - Math.sin((x + s.dist * rate) * 0.075) * amp - Math.abs(Math.sin((x + s.dist * rate) * 0.0375)) * amp);
          p.lineTo(40, 1);
          p.closePath();
          g.fillStyle = down(g, y - amp * 2, 0, light, color);
          g.fill(p);
        };
        dune(0, -7, '#c97a4a', '#ffd08a', 0.35, 2.2);
        const palm = baked('desert.palm', 24, 28, k, (c) => {
          ink(c, P('M12 28Q14 18 11 9'), 1.8, '#6a4a3a');
          for (const [x, y] of [[1, 12], [2, 4], [9, 0], [17, 1], [23, 7], [21, 14]]) {
            const p = P(`M11 9Q${(11 + x) / 2 - 1} ${(9 + y) / 2 - 4} ${x} ${y}Q${(11 + x) / 2 + 1} ${(9 + y) / 2} 11 9Z`);
            fill(c, p, x % 2 ? '#4f7a4a' : '#3a6048');
          }
        });
        scenery(g, s.dist * 0.6, 116, 3, (x) => at(g, x - 12, -30, () => lay(g, palm)));
        dune(1, -3.4, '#b8643a', '#ffc070', 0.8, 1.3);
        for (let i = 0; i < 12; i++) {
          const x = 38 - wrap(i * 7 + s.time * (14 + (i % 3) * 6) + s.dist, 78);
          ink(g, P(`M${x} ${-3 - (i % 4) * 2.4 + Math.sin(s.time * 2 + i)}h${2 + (i % 3)}`), 0.25, 'rgba(255, 236, 190, 0.7)');
        }
      },
    },
  });

  // Gold hoop seen at an angle. half: which side of the globe it's on (0 behind, 1 in front).
  const hoop = (g, x, y, rx, ry, turn, half, w = 1.1) => {
    const p = new Path2D();
    p.ellipse(x, y, rx, ry, turn, half ? 0 : Math.PI, half ? Math.PI : TAU);
    ink(g, p, w, half ? '#7a4a0c' : '#5a360a');
    ink(g, p, w * 0.72, half ? '#e8b440' : '#a87420');
    ink(g, p, w * 0.24, half ? '#fff3c0' : '#d8a850');
  };
  Styles.tools.hoop = hoop;
  const tilt = (s, i) => [[14, 4.4, 0.42 + Math.sin(s.time * 0.5) * 0.1], [15.6, 6, -0.5 + s.time * 0.12 + s.speed * Math.sin(s.time * 3) * 0.2], [13, 3, Math.PI / 2 + Math.sin(s.time * 0.7) * 0.3]][i];

  add('body.orrery', {
    style: 'marble', size: [46, 31], axles: [11, 35], seat: [23, -0.6], open: true, foremost: true, top: [23, -5.6], nose: [40, 26], pipe: [2, 28],
    behind(g, s) {
      for (let i = 0; i < 3; i++) hoop(g, 23, 13.4, ...tilt(s, i), 0);
    },
    draw(g) {
      marble.stone(g, P('M19 22H27L29 26H17Z'), [17, 22, 12, 4], 261, 0);
      const globe = oval(23, 13.4, 9.6);
      marble.stone(g, globe, [13.4, 3.8, 19.2, 19.2], 262, 1);
      // Continents, in gold leaf. Slightly wrong, like all the best maps.
      inside(g, globe, () => {
        for (const d of ['M14 8Q17 4 22 6Q24 8 21 10Q22 13 18 13.4Q13 13 14 8Z', 'M25 11Q29 8 32 11Q33 15 30 18Q26 20 26 16Q23 14 25 11Z', 'M17 17Q21 16 22 19Q21 23 18 22Q15 20 17 17Z']) marble.gilt(g, P(d), 4, 22, [13, 4, 20, 19]);
      });
      ink(g, P('M13.8 11.4Q23 14.4 32.2 11.4M14.6 17.6Q23 20.4 31.4 17.6'), 0.25, 'rgba(90, 92, 120, 0.6)');
      marble.stone(g, P('M8 25.4H38L40 28H6Z'), [6, 25.4, 34, 2.6], 263, 1);
      marble.stone(g, P('M2 27.6H44V31H2Z'), [2, 27.6, 42, 3.4], 264, 2);
      marble.gilt(g, P('M6 28.6H40V29.8H6Z'), 28, 30, [6, 28.6, 34, 1.2]);
    },
    live(g, s, k) {
      for (let i = 0; i < 3; i++) hoop(g, 23, 13.4, ...tilt(s, i), 1);
      // Small planets on the rings.
      for (let i = 0; i < 3; i++) {
        const [rx, ry, turn] = tilt(s, i);
        const a = Sprites.pace(s, 0.9 + i * 0.35, 4) + i * 2;
        if (Math.sin(a) < -0.1) continue; // it's round the back
        const [x, y] = [Math.cos(a) * rx, Math.sin(a) * ry];
        const r = 1.5 + i * 0.35;
        const ball = baked(`orrery.moon.${i}`, 6, 6, k, (c) => {
          if (i === 1) marble.gilt(c, oval(3, 3, r), 1, 5, [3 - r, 3 - r, r * 2, r * 2]);
          else marble.stone(c, oval(3, 3, r), [3 - r, 3 - r, r * 2, r * 2], 266 + i, 0);
        });
        at(g, 23 + x * Math.cos(turn) - y * Math.sin(turn) - 3, 13.4 + x * Math.sin(turn) + y * Math.cos(turn) - 3, () => lay(g, ball));
      }
    },
    scene: {
      id: 'heavens', label: 'PLEASE DO NOT SPIN',
      wall(c) {
        c.fillStyle = glow(c, 39, 30, 50, '#3a4a9a', '#1a2260', '#0a0e30');
        c.fillRect(0, 0, 80, 48);
        for (let i = 0; i < 120; i++) fill(c, oval(hash(i, 97) * 78, hash(i, 98) * 44, 0.1 + hash(i, 99) * 0.24), hash(i, 96) > 0.7 ? '#ffd98a' : 'rgba(255, 255, 255, 0.85)');
        for (const r of [15, 24, 33]) ink(c, oval(39, 44, r * 1.15, r), 0.25, 'rgba(242, 200, 100, 0.55)');
      },
      draw(g, s, k) {
        // Constellations nobody else has noticed.
        scenery(g, s.dist * 0.25, 114, 3, (x, i) => stars(g, x - 14, -38 + (i % 2) * 5, i, 1, s.time, 0.9));
        const pillar = baked('heavens.pillar', 10, 44, k, (c) => {
          marble.stone(c, P('M2 4H8V40H2Z'), [2, 4, 6, 36], 271, 1, (px) => Math.sin(px * 5) * 0.3);
          marble.gilt(c, P('M0.6 0.6H9.4L8 4H2Z'), 0, 4, [0.6, 0.6, 8.8, 3.4]);
          marble.gilt(c, P('M1 40H9V44H1Z'), 40, 44, [1, 40, 8, 4]);
        });
        scenery(g, s.dist * 0.6, 120, 3, (x) => at(g, x - 5, -43.6, () => lay(g, pillar)));
      },
    },
  });

  // Star maps. Each is a list of stars, then the lines between them.
  const CHARTS = [
    ['RANA MAJOR', [[3, 14], [5, 7], [9, 3], [13, 6], [17, 3], [21, 7], [23, 14], [18, 18], [8, 18], [13, 13]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 0], [0, 9], [9, 6]]],
    ['ROTA', [[13, 2], [20, 5], [24, 11], [20, 17], [13, 20], [6, 17], [2, 11], [6, 5], [13, 11]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0], [8, 0], [8, 2], [8, 4], [8, 6]]],
    ['CURRUS MINOR', [[1, 14], [4, 9], [9, 8], [12, 3], [18, 3], [21, 8], [26, 10], [27, 14], [8, 16], [20, 16]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 9], [9, 8], [8, 0], [2, 5]]],
  ];
  function stars(g, x, y, which, size, time, done) {
    const [name, dotsAt, lines] = CHARTS[which % 3];
    at(g, x, y, () => {
      g.scale(size, size);
      lines.forEach(([a, b], i) => {
        const q = clamp(done * lines.length - i, 0, 1);
        if (q <= 0) return;
        const [[x0, y0], [x1, y1]] = [dotsAt[a], dotsAt[b]];
        const p = P(`M${x0} ${y0}L${x0 + (x1 - x0) * q} ${y0 + (y1 - y0) * q}`);
        ink(g, p, 0.9, 'rgba(255, 200, 90, 0.2)');
        ink(g, p, 0.3, '#f2cf7a');
      });
      dotsAt.forEach(([a, b], i) => {
        const r = (0.5 + (i % 3) * 0.2) * (0.8 + 0.35 * Math.sin(time * 3 + i * 1.7));
        g.fillStyle = glow(g, a, b, r * 3.4, 'rgba(255, 244, 200, 0.9)', 'rgba(255, 220, 130, 0)');
        g.fill(oval(a, b, r * 3.4));
        fill(g, oval(a, b, r * 0.8), '#ffffff');
      });
      if (done > 0.85) {
        g.font = 'italic 2.6px Georgia, "Times New Roman", serif';
        g.textAlign = 'center';
        g.fillStyle = `rgba(242, 207, 122, ${(done - 0.85) * 6.6})`;
        g.fillText(name, 13, 23.4);
      }
    });
  }
  Styles.tools.stars = stars;

  // ==================== glossy 2000s ====================

  // A small desktop window, painted once. body(c, w, h) fills the inside.
  const popup = (key, k, w, h, title, paint, tint = ['#dff3ff', '#4fa8ec', '#0f58b0']) => baked(`popup.${key}`, w, h, k, (c) => {
    const p = box(0, 0, w, h, 1.6);
    c.save();
    c.shadowColor = 'rgba(0, 20, 60, 0.55)';
    c.shadowBlur = k * 2;
    c.shadowOffsetY = k * 0.8;
    fill(c, p, '#f4f8fc');
    c.restore();
    const bar = new Path2D();
    bar.roundRect(0, 0, w, 5, [1.6, 1.6, 0, 0]);
    aero.sheen(c, bar, [0, 0, w, 5], tint);
    neat(c, title, 1.6, 2.7, 2.6, '#ffffff', 'left');
    const x = box(w - 4.4, 0.9, 3.4, 3.2, 0.7);
    aero.sheen(c, x, [w - 4.4, 0.9, 3.4, 3.2], ['#ffd0c4', '#e8513a', '#8f1408']);
    ink(c, P(`M${w - 3.5} 1.7l1.6 1.6M${w - 1.9} 1.7l-1.6 1.6`), 0.4, '#ffffff');
    at(c, 0, 5, () => paint(c, w, h - 5));
    ink(c, p, 0.3, 'rgba(10, 50, 100, 0.75)');
  });
  const okay = (c, x, y, str = 'OK') => {
    const p = box(x, y, 9, 4, 1.4);
    aero.sheen(c, p, [x, y, 9, 4], ['#ffffff', '#e4edf6', '#a8bccc']);
    neat(c, str, x + 4.5, y + 2.2, 2.3, '#12324a');
  };
  const sign = (c, x, y, r, mark, colors) => {
    aero.sheen(c, oval(x, y, r), [x - r, y - r, r * 2, r * 2], colors);
    neat(c, mark, x, y + r * 0.1, r * 1.5, '#ffffff');
  };
  const BAD = ['#ffd0c4', '#e8513a', '#8f1408'];
  const INFO = ['#d0f4ff', '#38b6f5', '#0a62c0'];
  const WARN = ['#fff3b0', '#ffc21a', '#c47a00'];
  const DIALOGS = [
    ['frog', 40, 19, 'Tiny Car', (c) => (sign(c, 5.4, 6, 3, '!', WARN), neat(c, 'Frog is not responding.', 10, 4.6, 2.5, '#12324a', 'left'), neat(c, "(He's thinking.)", 10, 8, 2.2, '#5a7a94', 'left'), okay(c, 29, 9))],
    ['win', 40, 19, 'Success', (c) => (sign(c, 5.4, 6, 3, '×', BAD), neat(c, 'Everything went fine.', 10, 4.6, 2.5, '#12324a', 'left'), neat(c, 'We are as surprised as you.', 10, 8, 2, '#5a7a94', 'left'), okay(c, 29, 9))],
    ['copy', 42, 17, 'Copying files', (c, w) => (neat(c, 'Copying lilypad.bmp', 3, 2.8, 2.4, '#12324a', 'left'), fill(c, box(3, 5, w - 6, 3, 1), '#cfdde8'), aero.sheen(c, box(3, 5, (w - 6) * 0.7, 3, 1), [3, 5, (w - 6) * 0.7, 3], ['#e8ffd0', '#7fe02c', '#1f8a14']), neat(c, '3 seconds left (or 9 hours)', 3, 10, 2, '#5a7a94', 'left'))],
    ['sure', 38, 19, 'Confirm', (c) => (sign(c, 5.4, 6, 3, '?', INFO), neat(c, 'Are you sure', 10, 4.6, 2.5, '#12324a', 'left'), neat(c, "you're sure?", 10, 7.6, 2.5, '#12324a', 'left'), okay(c, 17, 9.4, 'Yes'), okay(c, 27.4, 9.4, 'Yes'))],
  ];
  Object.assign(Styles.tools, { popup, okay, sign, DIALOGS, BAD, INFO, WARN });

  const PILL = box(1, 0.6, 44, 16.4, 8);
  add('body.button', {
    style: 'aero', size: [46, 17], axles: [11, 35], seat: [11.6, 9], top: [26, 0], nose: [41, 7], pipe: [1, 13],
    window: oval(11.6, 8.4, 5.9),
    draw(g) {
      aero.gel(g, PILL, [1, 0.6, 44, 16.4], ['#eaffc8', '#6fd32c', '#1f8014'], 6);
      aero.gel(g, oval(11.6, 8.4, 6.7), [4.9, 1.7, 13.4, 13.4], ['#ffffff', '#dfe9f2', '#8fa8bc']);
      fill(g, oval(11.6, 8.4, 5.9), down(g, 2, 15, '#1b7fd6', '#8fdcff', '#eafcff'));
    },
    live(g, s) {
      inside(g, oval(11.6, 8.4, 5.9), () => fill(g, oval(10.4, 3.4, 6, 3, -0.2), 'rgba(255, 255, 255, 0.5)'));
      // Somebody is pressing it. Repeatedly.
      const push = s.speed > 0.12 ? Math.max(0, Math.sin(s.time * 13)) : 0;
      g.save();
      g.shadowColor = `rgba(${push ? '255, 255, 160' : '10, 70, 10'}, 0.8)`;
      g.shadowBlur = 4 + push * 14;
      neat(g, s.speed > 0.12 ? 'GO!' : 'START', 31, 8.8 + push * 0.6, s.speed > 0.12 ? 9 : 6.4, '#ffffff');
      g.restore();
      if (push > 0.3) {
        g.save();
        g.globalAlpha *= push * 0.4;
        g.globalCompositeOperation = 'lighter';
        fill(g, PILL, '#f8ffa0');
        g.restore();
      }
      sweep(g, s, PILL, [46, 17]);
      // The pointer that's doing it.
      const [x, y] = [37 - push * 1.4, 10.6 - push * 1.4];
      const arrow = P(`M${x} ${y}V${y + 8.4}L${x + 2} ${y + 6.6}L${x + 3.4} ${y + 9.8}L${x + 5} ${y + 9.1}L${x + 3.6} ${y + 6}H${x + 6.2}Z`);
      ink(g, arrow, 0.9, '#12324a');
      fill(g, arrow, '#ffffff');
    },
    scene: {
      draw(g, s, k) {
        g.fillStyle = down(g, -40, 0, '#0a62c0', '#38b6f5', '#a8ecff', '#eafff0');
        g.fillRect(-36, -40, 72, 40);
        aero.sun(g, -22, -8, 26);
        for (const [y, rate, amp, color] of [[-26, 0.7, 5, 'rgba(255, 255, 255, 0.3)'], [-15, 1, 6, 'rgba(180, 255, 160, 0.35)']]) {
          const p = new Path2D();
          for (let x = -38; x <= 38; x += 4) p.lineTo(x, y + Math.sin(x * 0.07 + s.time * rate) * amp);
          for (let x = 38; x >= -38; x -= 4) p.lineTo(x, y + 5 + Math.sin(x * 0.08 + s.time * rate + 1) * amp);
          fill(g, p, color);
        }
        // One dialog too many, leaving copies of itself behind.
        scenery(g, s.dist * 0.4, 124, 3, (x, i) => {
          const [id, w, h, title, paint] = DIALOGS[i];
          const img = popup(id, k, w, h, title, paint);
          for (let q = 3; q >= 0; q--) at(g, x - w / 2 + q * 2.2, -36 + (i % 2) * 9 + q * -1.5 + Math.sin(s.time + i) * 0.6, () => lay(g, img));
        });
        // The taskbar in the taskbar's taskbar.
        aero.sheen(g, box(-36, -5, 72, 6, 0), [-36, -5, 72, 6], ['#9fd4ff', '#2f7fd8', '#0f3f90']);
        aero.sheen(g, oval(-31, -2.4, 3), [-34, -5.4, 6, 6], ['#eaffc8', '#6fd32c', '#1f8014']);
        neat(g, '12:00', 30, -2, 2.8, '#ffffff');
      },
    },
  });

  const KEYS = Array.from({ length: 12 }, (_, i) => [13.4 + (i % 6) * 4.6, 13.6 + Math.floor(i / 6) * 3.2]);
  add('body.phone', {
    style: 'aero', size: [47, 20], axles: [12, 36], seat: [28, 8.8], open: true, top: [28, 3], nose: [44, 14], pipe: [1, 16],
    // The lid, swung further open the faster it goes.
    behind(g, s, size, k) {
      const lid = baked('phone.lid', 27, 14, k, (c) => {
        const p = box(0, 0, 27, 14, 3.4);
        aero.gel(c, p, [0, 0, 27, 14], ['#ffd0ec', '#ff4fa8', '#a80f68']);
        const glass = box(3, 2, 18, 10, 1.2);
        aero.gel(c, box(2.2, 1.2, 19.6, 11.6, 1.8), [2.2, 1.2, 19.6, 11.6], ['#ffffff', '#dfe6ee', '#8f9fb0']);
        fill(c, glass, down(c, 2, 12, '#0a3a8f', '#38b6f5', '#d0fff0'));
        for (let i = 0; i < 3; i++) fill(c, oval(23.8, 5.4 + i * 1.6, 0.4), '#5a0a38');
      });
      at(g, 6.4, 12.6, () => {
        g.rotate(-1.32 - s.speed * 0.45 + Math.sin(s.time * 2) * 0.015);
        g.translate(0, -8);
        lay(g, lid);
        // Screen, sideways, because the phone is.
        for (let i = 0; i < 4; i++) fill(g, box(4 + i * 1.5, 9.8 - i * 0.7, 1, 1 + i * 0.7, 0.2), '#ffffff');
        at(g, 13, 6.6, () => {
          g.rotate(Math.PI / 2);
          neat(g, s.speed > 0.12 ? 'typing' : ['1 new msg', 'hello?', 'u there'][Math.floor(s.time / 3) % 3], 0, 0, 2.1, '#ffffff');
        });
        // Aerial.
        ink(g, P('M24 1L24 -2H32'), 1, '#c0ccd8');
        const on = 0.5 + 0.5 * Math.sin(s.time * 8);
        g.fillStyle = glow(g, 33, -2, 3.4, `rgba(140, 255, 220, ${on})`, 'rgba(140, 255, 220, 0)');
        g.fill(oval(33, -2, 3.4));
        fill(g, oval(33, -2, 1), '#c8fff0');
      });
    },
    draw(g) {
      const slab = box(1.6, 11, 44, 9.4, 4.2);
      aero.gel(g, slab, [1.6, 11, 44, 9.4], ['#ffd0ec', '#ff4fa8', '#a80f68'], 5);
      aero.gel(g, oval(6.4, 12.8, 3), [3.4, 9.8, 6, 6], ['#ffffff', '#dfe6ee', '#8f9fb0']);
      aero.gel(g, box(37.4, 13, 6.4, 4.6, 2.3), [37.4, 13, 6.4, 4.6], ['#ffffff', '#ffe0f2', '#d88ab8']);
    },
    live(g, s) {
      KEYS.forEach(([x, y], i) => {
        const lit = s.speed > 0.12 && hash(i, Math.floor(s.time * 10)) > 0.7;
        const p = box(x - 1.7, y - 1.1, 3.6, 2.2, 0.9);
        if (lit) {
          g.fillStyle = glow(g, x, y, 4.4, 'rgba(255, 255, 255, 0.95)', 'rgba(255, 190, 240, 0)');
          g.fill(oval(x, y, 4.4));
        }
        fill(g, p, lit ? '#ffffff' : 'rgba(255, 235, 248, 0.88)');
        neat(g, '123456789*0#'[i], x + 0.1, y + 0.15, 1.7, lit ? '#ff2a90' : '#a80f68');
      });
      // A charm on a string, as was the law.
      const a = Math.sin(s.time * 2.6) * 0.35 + s.speed * 0.9;
      at(g, 2.4, 15, () => {
        g.rotate(a);
        ink(g, P('M0 0V5'), 0.35, '#ffffff');
        aero.sheen(g, oval(0, 6.4, 1.7), [-1.7, 4.7, 3.4, 3.4], ['#fff3b0', '#ffc21a', '#c47a00']);
      });
    },
    scene: {
      draw(g, s) {
        g.fillStyle = down(g, -40, 0, '#1a0a4a', '#6a1fa8', '#e8409a', '#ffb06a');
        g.fillRect(-36, -40, 72, 40);
        // City lights, out of focus.
        g.save();
        g.globalCompositeOperation = 'lighter';
        scenery(g, s.dist * 0.2, 90, 16, (x, i) => {
          const r = 2 + hash(i, 5) * 4.4;
          const y = -34 + hash(i, 6) * 26;
          const color = ['255, 120, 220', '120, 220, 255', '255, 210, 120', '160, 255, 190'][i % 4];
          const a = 0.16 + 0.12 * Math.sin(s.time * 1.4 + i);
          fill(g, oval(x, y, r), `rgba(${color}, ${a})`);
          ink(g, oval(x, y, r), 0.3, `rgba(${color}, ${a + 0.25})`);
        });
        // Reception.
        for (let i = 0; i < 4; i++) {
          const q = (s.time * 0.5 + i / 4) % 1;
          ink(g, oval(-14, -34, q * 52, q * 40), 1.4 * (1 - q), `rgba(150, 255, 230, ${0.7 * (1 - q)})`);
        }
        g.restore();
        scenery(g, s.dist * 0.45, 90, 9, (x, i) => {
          const h = 9 + hash(i, 15) * 15;
          g.fillStyle = down(g, -h, 0, 'rgba(60, 20, 110, 0.95)', 'rgba(20, 6, 50, 0.95)');
          g.fill(box(x, -h, 9, h + 2, 1));
          for (let a = 0; a < 3; a++) for (let b = 0; b < 6; b++) if (hash(i * 5 + a, b) > 0.5 && b * 3 + 3 < h) fill(g, box(x + 1.4 + a * 2.4, -h + 1.6 + b * 3, 1.3, 1.5, 0.3), ['#ffd98a', '#9fe8ff', '#ff9ad8'][(i + a + b) % 3]);
        });
        // Messages on their way to somebody.
        for (let i = 0; i < 5; i++) {
          const q = wrap(s.time * (0.12 + (i % 3) * 0.03) + i / 5, 1);
          const x = -40 + q * 84;
          const y = -26 - Math.sin(q * Math.PI) * 9 + i * 3.6;
          at(g, x, y, () => {
            g.rotate(Math.sin(s.time * 2 + i) * 0.16);
            const p = box(-4, -2.8, 8, 5.6, 0.8);
            aero.sheen(g, p, [-4, -2.8, 8, 5.6], ['#ffffff', '#f2f8ff', '#a8c4e0']);
            ink(g, P('M-3.6 -2.2L0 0.9L3.6 -2.2'), 0.45, '#5a7aa8');
          });
        }
      },
    },
  });

  // Half a pair of glass wings. Root at 0, 13.
  const pane = (k, hue) => baked(`butterfly.wing.${hue}`, 26, 32, k, (c) => {
    const [upper, lower] = [P('M0 13C2 2 12 -5 22 -3C28 0 24 12 14 14.6C8 16 2 16 0 13Z'), P('M0 14C6 14.6 14 15 19 20C21 26 15 31 9 27C4 24 0 19 0 14Z')];
    for (const [p, a, b] of [[lower, ['#fff0d0', '#ff9ad8', '#8a4fe8'], [0, 14, 21, 17]], [upper, hue ? ['#e0fff0', '#4fe0d8', '#2a6fe8'] : ['#d8fff8', '#38d0f0', '#5a4fe8'], [0, -4, 26, 20]]]) {
      aero.gel(c, p, b, a);
      inside(c, p, () => {
        for (let i = 0; i < 6; i++) ink(c, P(`M0 13.6Q10 ${8 + i * 3} 28 ${-8 + i * 8}`), 0.4, 'rgba(255, 255, 255, 0.75)');
      });
      ink(c, p, 0.5, 'rgba(20, 30, 110, 0.6)');
    }
    for (const [x, y, r] of [[18, 2, 2.4], [13, 8, 1.4], [12, 23, 1.9]]) {
      aero.gel(c, oval(x, y, r), [x - r, y - r, r * 2, r * 2], ['#ffffff', '#ffe25a', '#ff8a1a']);
    }
  });
  const flap = (s) => 0.35 + 0.65 * Math.abs(Math.sin(Sprites.pace(s, 1.6 + (s.fly ? 6 : 0), 8)));
  add('body.butterfly', {
    style: 'aero', size: [43, 18], axles: [10, 33], seat: [24, 7.4], top: [22, 0], nose: [39, 9], pipe: [1, 13],
    window: P('M15.6 9.4C15.6 4 19 1.8 24 1.8C29 1.8 32.4 4.4 33 9.4Z'),
    behind(g, s, size, k) {
      at(g, 17, 6, () => {
        g.rotate(-0.12);
        g.scale(-flap(s) * 0.86, 0.9);
        g.translate(0, -13);
        lay(g, pane(k, 1));
      });
    },
    draw(g) {
      const shell = P('M1 13.6C1 9.6 5 8 12 7.6C14 3 18.6 0.6 24 0.6C30 0.6 34 3.6 35.4 7.8C40.4 8.6 43 10.6 43 13.6C43 16.6 41 17.8 37 17.8H7C3 17.8 1 16.4 1 13.6Z');
      aero.gel(g, shell, [1, 0.6, 42, 17.2], ['#e0fff4', '#3fd0b0', '#0f7a78'], 8);
      const glass = P('M15.6 9.4C15.6 4 19 1.8 24 1.8C29 1.8 32.4 4.4 33 9.4Z');
      fill(g, glass, down(g, 1.8, 9.4, '#2a8fe0', '#bff4ff'));
      ink(g, glass, 0.35, 'rgba(255, 255, 255, 0.95)');
      aero.gel(g, oval(39.4, 11.6, 1.9, 1.5), [37.5, 10.1, 3.8, 3], ['#ffffff', '#fff6c0', '#ffc24a']);
    },
    live(g, s, k) {
      inside(g, P('M15.6 9.4C15.6 4 19 1.8 24 1.8C29 1.8 32.4 4.4 33 9.4Z'), () => fill(g, oval(22, 3, 7, 2.6, -0.15), 'rgba(255, 255, 255, 0.5)'));
      for (const [x, d] of [[33, 0], [35, 1]]) {
        const w = Math.sin(s.time * 3 + d) * 0.8 - s.speed * 3;
        ink(g, P(`M${x} 6.6Q${x + 2} 0 ${x + 6 + w} ${-3 + d}`), 0.6, '#0f7a78');
        aero.sheen(g, oval(x + 6 + w, -3 + d, 1.1), [x + 4.9 + w, -4.1 + d, 2.2, 2.2], ['#fff3b0', '#ffc21a', '#c47a00']);
      }
      at(g, 14.6, 8.4, () => {
        g.scale(-flap(s), 1);
        g.translate(0, -13);
        g.globalAlpha *= 0.93;
        lay(g, pane(k, 0));
      });
      sweep(g, s, P('M1 13.6C1 9.6 5 8 12 7.6C14 3 18.6 0.6 24 0.6C30 0.6 34 3.6 35.4 7.8C40.4 8.6 43 10.6 43 13.6C43 16.6 41 17.8 37 17.8H7C3 17.8 1 16.4 1 13.6Z'), [43, 18]);
    },
    scene: {
      draw(g, s, k) {
        g.fillStyle = down(g, -40, 0, '#3fa8f0', '#b8ecff', '#f4fff0', '#d0f8a0');
        g.fillRect(-36, -40, 72, 40);
        // A rainbow with too much shine on it.
        ['255, 90, 110', '255, 180, 70', '255, 240, 90', '110, 230, 130', '90, 180, 255', '180, 120, 255'].forEach((c, i) => {
          const p = new Path2D();
          p.arc(4, 4, 38 - i * 1.7, Math.PI, TAU);
          ink(g, p, 1.8, `rgba(${c}, 0.5)`);
        });
        aero.sun(g, -23, -33, 15);
        for (let i = 0; i < 2; i++) {
          const p = P('M-38 1');
          for (let x = -38; x <= 40; x += 3) p.lineTo(x, -11 + i * 5 - Math.sin((x + s.dist * (0.25 + i * 0.3)) * (0.05 + i * 0.02)) * 3);
          p.lineTo(40, 1);
          p.closePath();
          g.fillStyle = down(g, -14 + i * 5, 0, '#d0f88a', '#4fb82a');
          g.fill(p);
        }
        scenery(g, s.dist * 0.8, 96, 9, (x, i) => {
          const h = 9 + hash(i, 25) * 13;
          const lean = Math.sin(s.time * 1.5 + i) * 1.2 - s.speed * 3;
          ink(g, P(`M${x} 1Q${x} ${-h * 0.6} ${x + lean} ${-h}`), 0.8, '#3f9a1c');
          at(g, x + lean, -h, () => {
            g.scale(0.62, 0.62);
            g.translate(-8, -8);
            lay(g, bloom(k, i % 3));
          });
        });
        for (let i = 0; i < 9; i++) aero.bubble(g, -34 + wrap(i * 23 - s.dist * 0.3, 68), -4 - wrap(s.time * (3 + (i % 3)) + i * 9, 34), 0.8 + (i % 4) * 0.6);
      },
    },
  });
  // Glass flowers.
  const bloom = (k, i) => baked(`bloom.${i}`, 16, 16, k, (c) => {
    const colors = [['#ffe0f2', '#ff6ab8', '#c41f78'], ['#fff3d0', '#ffb03a', '#e05a0a'], ['#e8e0ff', '#a07aff', '#5a2fd0']][i];
    for (let q = 0; q < 6; q++) at(c, 8, 8, () => {
      c.rotate((q / 6) * TAU);
      aero.gel(c, oval(0, -4.4, 2.5, 3.4), [-2.5, -7.8, 5, 6.8], colors);
    });
    aero.gel(c, oval(8, 8, 2.2), [5.8, 5.8, 4.4, 4.4], ['#ffffff', '#fff08a', '#ffb01a']);
  });
  Object.assign(Styles.tools, { bloom });

  add('body.computer', {
    style: 'aero', size: [46, 28], axles: [12, 34], seat: [23.4, 12.4], top: [22, -1], nose: [41, 24], pipe: [1, 25],
    window: box(12.4, 3.4, 22, 14.6, 2),
    behind(g, s) {
      // The mouse, coming along for the ride.
      const p = P('M3 25');
      const reach = 12 + s.speed * 9;
      for (let q = 0; q <= 1.001; q += 0.1) p.lineTo(3 - q * reach, 25 + Math.sin(q * 7 + s.time * 7) * (1.2 + s.speed) * q + q * 1.6);
      ink(g, p, 0.9, '#8fa8bc');
      ink(g, p, 0.35, '#ffffff');
      const [x, y] = [2 - reach, 26.4 + Math.sin(7 + s.time * 7) * (1.2 + s.speed)];
      const body = oval(x, y, 3.4, 2.1);
      aero.sheen(g, body, [x - 3.4, y - 2.1, 6.8, 4.2], ['#ffffff', '#e4edf6', '#a8bccc']);
      ink(g, P(`M${x - 0.6} ${y - 2}Q${x - 1.4} ${y - 0.6} ${x - 3} ${y - 0.4}`), 0.35, '#5a7a94');
    },
    draw(g) {
      // Tower lying flat, tube on top: the family model.
      aero.gel(g, P('M9 3Q9 0 12.4 0H34.4Q38 0 38 3.4L39.6 18Q39.6 21 36.4 21H10.6Q7.4 21 7.4 18Z'), [7.4, 0, 32.2, 21], ['#e0fbff', '#5ac8e0', '#1a7f9a'], 7);
      aero.gel(g, box(11, 2, 24.8, 17.2, 3), [11, 2, 24.8, 17.2], ['#ffffff', '#e8eef4', '#a8b8c8']);
      fill(g, box(12.4, 3.4, 22, 14.6, 2), down(g, 3, 18, '#1b6fd0', '#5ab8f5', '#c0f0ff'));
      aero.gel(g, P('M16 20.6H31L33 23H14Z'), [14, 20.6, 19, 2.4], ['#ffffff', '#dfe6ee', '#8f9fb0']);
      aero.gel(g, box(1.4, 22, 43.4, 6.4, 2), [1.4, 22, 43.4, 6.4], ['#ffffff', '#e4ecf4', '#9fb2c4']);
      fill(g, box(24, 23.6, 12, 1.3, 0.5), '#5a6f84');
      fill(g, box(24, 25.8, 7, 0.9, 0.4), '#8fa2b4');
      aero.gel(g, oval(40.6, 25, 1.5), [39.1, 23.5, 3, 3], ['#eaffc8', '#6fd32c', '#1f8014']);
    },
    live(g, s) {
      const glass = box(12.4, 3.4, 22, 14.6, 2);
      inside(g, glass, () => {
        // A little desktop around the frog, plus the lines every tube had.
        fill(g, P('M12 16H35V18.4H12Z'), '#2a5fd0');
        fill(g, box(12.8, 16.3, 5, 1.5, 0.6), '#5ac83a');
        for (let i = 0; i < 3; i++) {
          fill(g, box(13.6, 4.8 + i * 3.4, 1.9, 1.6, 0.3), ['#ffe25a', '#ffffff', '#ff9ad8'][i]);
          fill(g, P(`M13.4 ${6.9 + i * 3.4}h2.3v0.4h-2.3Z`), 'rgba(255, 255, 255, 0.8)');
        }
        for (let y = 3.4; y < 18; y += 0.8) fill(g, P(`M12 ${y}h23v0.26h-23Z`), 'rgba(0, 20, 60, 0.13)');
        const roll = 2 + ((s.time * 7) % 20);
        g.fillStyle = down(g, roll, roll + 4, 'rgba(255, 255, 255, 0)', 'rgba(255, 255, 255, 0.28)', 'rgba(255, 255, 255, 0)');
        g.fillRect(12, roll, 23, 4);
        fill(g, oval(20, 4.6, 12, 4.4, -0.16), 'rgba(255, 255, 255, 0.34)');
      });
      const busy = hash(Math.floor(s.time * 11), 3) > (s.speed > 0.12 ? 0.3 : 0.8);
      fill(g, oval(36.8, 25, 0.6), busy ? '#ffb01a' : '#7a5a2a');
      // Pointer trails: a feature.
      for (let i = 4; i >= 0; i--) {
        const t = s.time - i * 0.07;
        const [x, y] = [26 + Math.sin(t * 1.9) * 6, 9 + Math.sin(t * 2.7) * 4];
        const p = P(`M${x} ${y}v3.4l0.8 -0.7l0.6 1.3l0.6 -0.3l-0.5 -1.2h1.1Z`);
        g.save();
        g.globalAlpha *= i ? 0.4 - i * 0.08 : 1;
        ink(g, p, 0.4, '#12324a');
        fill(g, p, '#ffffff');
        g.restore();
      }
    },
    scene: {
      draw(g, s, k) {
        g.fillStyle = down(g, -40, 0, '#3f8fe8', '#8fc8f8', '#d8f0ff');
        g.fillRect(-36, -40, 72, 40);
        scenery(g, s.dist * 0.12, 104, 4, (x, i) => {
          for (const [a, b, r] of [[0, 0, 4], [4.6, 0.8, 3], [-4.6, 1, 3], [1.6, -1.8, 3]]) fill(g, oval(x + a, -33 + i * 4 + b, r, r * 0.68), 'rgba(255, 255, 255, 0.92)');
        });
        const hill = P('M-38 1');
        for (let x = -38; x <= 40; x += 3) hill.lineTo(x, -13 - Math.sin((x + s.dist * 0.3) * 0.045) * 5);
        hill.lineTo(40, 1);
        hill.closePath();
        g.fillStyle = down(g, -18, 0, '#a8e84a', '#3f9a1c');
        g.fill(hill);
        // Shortcuts to things nobody has opened in years.
        const icon = (i) => baked(`computer.icon.${i}`, 14, 15, k, (c) => {
          if (i === 0) {
            aero.gel(c, P('M2 3.4H6L7.4 5H12V10.6H2Z'), [2, 3.4, 10, 7.2], ['#fff6c8', '#ffd23a', '#d89a0a']);
          } else if (i === 1) {
            aero.gel(c, P('M3.4 4H10.6L9.8 11H4.2Z'), [3.4, 4, 7.2, 7], ['#ffffff', '#c8e4f4', '#7fa8c4']);
            aero.gel(c, box(2.6, 2.4, 8.8, 1.8, 0.8), [2.6, 2.4, 8.8, 1.8], ['#ffffff', '#c8e4f4', '#7fa8c4']);
          } else if (i === 2) {
            aero.gel(c, oval(7, 6.6, 4.4), [2.6, 2.2, 8.8, 8.8], ['#d0f4ff', '#38b6f5', '#0a62c0']);
            ink(c, P('M2.8 6.6H11.2M7 2.2V11M4 3.8Q7 6 10 3.8M4 9.4Q7 7.2 10 9.4'), 0.4, 'rgba(255, 255, 255, 0.85)');
          } else {
            aero.gel(c, box(2.8, 2.4, 8.4, 8.4, 1), [2.8, 2.4, 8.4, 8.4], ['#e8e0ff', '#7a5fe0', '#3a1f9a']);
            fill(c, P('M4.6 2.6H9.4V5.6H4.6ZM4.4 7H9.6V10.6H4.4Z'), '#ffffff');
          }
          c.shadowColor = 'rgba(0, 20, 60, 0.9)';
          c.shadowBlur = k;
          neat(c, ['My Pond', 'Compost', 'Flynet', 'floppy'][i], 7, 13, 2.2, '#ffffff');
        });
        scenery(g, s.dist * 0.5, 104, 6, (x, i) => at(g, x - 7, i % 2 ? -21 : -38, () => lay(g, icon(i % 4))));
        const [id, w, h, title, paint] = DIALOGS[2];
        at(g, 40 - wrap(s.dist * 0.4 + 40, 124), -33, () => lay(g, popup(id, k, w, h, title, paint)));
        aero.sheen(g, box(-36, -5, 72, 6, 0), [-36, -5, 72, 6], ['#9fd4ff', '#2f7fd8', '#0f3f90']);
        aero.sheen(g, box(-35.6, -4.6, 13, 5, 2.2), [-35.6, -4.6, 13, 5], ['#eaffc8', '#6fd32c', '#1f8014']);
        neat(g, 'start', -29, -2, 3, '#ffffff');
        neat(g, '12:00 AM', 28, -2, 2.6, '#ffffff');
      },
    },
  });
})();
