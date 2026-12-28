// The parts that turn an art style into a set: its wheels, topper, exhaust, horn and trail.
// They fit every car, pixel ones included. Bodies and scenery are in styles.js and the skins files.
(() => {
  const { P, oval, ink, dots, down, glow, rng, lump, hash, TAU, at, fill, print } = Styles.tools;
  const { clay, manga, comic, marble, aero } = Styles.STYLES;
  const { baked, lay, neat, kana } = Styles;
  const EDGE = 9;

  // topper(g, s, k): drawn standing on 0,0. tall: how high it reaches.
  // trail: how far apart, how long it lasts, and drop(k, n), the picture for the nth piece.
  // horn(c): a picture for the garage, 26 by 18.
  const KITS = {
    clay: {
      tall: 13,
      topper(g, s, k) {
        const beat = Math.floor(s.time * 12);
        const take = beat % 3;
        const hop = Math.max(0, Math.sin(Sprites.pace({ ...s, time: beat / 12 }, 5.4, 4.8))) * (1 + s.speed * 3);
        const chick = baked(`kit.chick.${take}`, 15, 14, k, (c) => {
          const rand = rng(take + 3);
          for (const x of [5.6, 9]) clay.piece(c, lump([[x - 0.5, 11], [x + 0.5, 11], [x + 1.6, 13.4], [x - 1, 13.4]], 0.15, rand), '#f0883a', '', '', rand, [x - 1, 11, 3, 2.6]);
          clay.ball(c, 7.4, 7.6, 4.6, '#ffd84a', '', '', rand);
          clay.piece(c, lump([[2.4, 7], [5.6, 6.4], [6.8, 8.6], [4, 10.4], [1.6, 9.2]], 0.25, rand), '#f2bd2e', '', '', rand, [1.6, 6.4, 5.4, 4]);
          clay.piece(c, lump([[11, 6.4], [14.4, 7.2], [11.2, 8.4]], 0.15, rand), '#f0883a', '', '', rand, [11, 6.2, 3.6, 2.4]);
          clay.ball(c, 9.4, 5.6, 1.15, '#fbf6ea', '', '', rand);
          fill(c, oval(9.8, 5.7, 0.55), '#241c1a');
          for (const [x, y] of [[6.4, 2.4], [7.6, 1.8], [8.6, 2.6]]) clay.ball(c, x, y, 0.7, '#ffd84a', '', '', rand);
        });
        at(g, -7.4, -13.2 - hop, () => lay(g, chick));
      },
      trail: {
        gap: 7, life: 2.4,
        drop: (k, n) => baked(`kit.crumb.${n % 5}`, 5, 4, k, (c) => {
          const r = 0.9 + (n % 3) * 0.45;
          clay.ball(c, 2.5, 4 - r, r, ['#e8586a', '#ffd84a', '#4f9fd0', '#6cb046', '#f0883a'][n % 5], '', '', rng((n % 5) + 2));
        }),
      },
      horn(c) {
        const rand = rng(5);
        clay.piece(c, lump([[9, 7], [18, 3], [23, 1], [23.4, 16], [18, 13.6], [9, 11]], 0.3, rand), '#ffd84a', '', '', rand, [9, 1, 15, 15]);
        clay.ball(c, 5.4, 9, 4, '#e0524a', '', '', rand);
        clay.ball(c, 23.2, 8.4, 1.6, '#f0883a', '', '', rand);
      },
    },

    manga: {
      tall: 15,
      topper(g, s) {
        const jolt = Math.sin(Math.floor(s.time * 8) * 2.1) * (0.05 + s.speed * 0.12);
        g.rotate(jolt);
        const p = new Path2D();
        for (let i = 0; i < 22; i++) {
          const a = (i / 22) * TAU;
          const r = i % 2 ? 0.68 : 0.95 + hash(i, Math.floor(s.time * 4) % 2) * 0.2;
          p.lineTo(Math.cos(a) * 8 * r, -8.6 + Math.sin(a) * 6.8 * r);
        }
        p.closePath();
        ink(g, p, 2.2, '#ffffff');
        fill(g, p, '#ffffff');
        ink(g, p, 0.75);
        for (const [x, turn] of [[-1.7, -0.12], [1.9, 0.1]]) at(g, x, -8.6, () => {
          g.rotate(turn);
          fill(g, P('M-1.1 -4.2Q0 -5 1.1 -4.2L0.45 1.4H-0.45Z'), '#14121c');
          fill(g, oval(0, 3.2, 0.95), '#14121c');
        });
      },
      trail: {
        gap: 6, life: 0.4, min: 70, high: 17,
        drop: (k, n) => baked(`kit.speed.${n % 6}`, 26, 3, k, (c) => {
          const w = 0.7 + (n % 3) * 0.6;
          ink(c, P('M1 1.5H25'), w + 0.8, 'rgba(255, 255, 255, 0.9)');
          manga.stroke(c, 25, 1.5, 2 + (n % 4) * 3, 1.5, w * 2.1);
        }),
      },
      horn(c) {
        // A taiko on its stand.
        const drum = P('M5 3Q13 0.4 21 3L22.6 9L21 15Q13 17.6 5 15L3.4 9Z');
        ink(c, drum, 1.8, '#ffffff');
        fill(c, drum, '#14121c');
        const skin = oval(13, 9, 6.4, 6);
        fill(c, skin, '#ffffff');
        dots(c, [6, 9, 20, 15], 0.95, 0.24, '#14121c');
        ink(c, skin, 0.8);
        for (let i = 0; i < 12; i++) fill(c, oval(13 + Math.cos((i / 12) * TAU) * 7.6, 9 + Math.sin((i / 12) * TAU) * 6.9, 0.45), '#ffffff');
        kana(c, 'do', 8.8, 5.2, 7.4, 0);
      },
    },

    comic: {
      tall: 19,
      topper(g, s) {
        const float = Math.sin(s.time * 2) * 0.5;
        const puffs = [[-0.6, -1, 0.9], [0.8, -3.6, 1.4]];
        const cloud = P('M-7.6 -7.4A3.4 3.4 0 0 1 -7.8 -13.4A4 4 0 0 1 -2 -16.6A4.4 4.4 0 0 1 5.4 -16A3.6 3.6 0 0 1 9 -11A3.3 3.3 0 0 1 6 -6.6A5 5 0 0 1 -0.6 -5.8A4.6 4.6 0 0 1 -7.6 -7.4Z');
        g.translate(0, float);
        for (const [x, y, r] of puffs) {
          ink(g, oval(x, y, r), 1.4, '#ffffff');
          fill(g, oval(x, y, r), '#ffffff');
          ink(g, oval(x, y, r), 0.5);
        }
        ink(g, cloud, 2.2, '#ffffff');
        fill(g, cloud, '#ffffff');
        comic.tint(g, cloud, [-9, -9.6, 10, -5], '#6fd3f2', 0.4);
        ink(g, cloud, 0.85);
        const [x, y] = [0.4, -11.4];
        const mind = s.speed > 0.35 ? 3 : Math.floor(s.time / 3.5) % 3;
        if (mind === 0) {
          // A fly. Always a fly.
          const buzz = Math.sin(s.time * 40) * 0.5;
          for (const side of [-1, 1]) {
            const w = oval(x + side * 1.8, y - 1.6 + buzz * side, 2, 1.1, side * -0.5);
            fill(g, w, '#bfeafa');
            ink(g, w, 0.35);
          }
          fill(g, oval(x, y + 0.4, 1.3, 1.9), '#14121c');
          for (const side of [-1, 1]) fill(g, oval(x + side * 0.7, y - 1.4, 0.6), '#ee2a2a');
        } else if (mind === 1) {
          print(g, P(`M${x - 3.6} ${y + 1}Q${x} ${y + 3.4} ${x + 3.6} ${y + 1}Q${x + 2} ${y - 0.6} ${x} ${y - 0.4}T${x - 3.6} ${y + 1}Z`), '#4fb04a', null, null, 0.45);
          print(g, P(`M${x} ${y}Q${x - 2} ${y - 2} ${x - 0.6} ${y - 3.4}L${x} ${y - 2.6}L${x + 0.6} ${y - 3.4}Q${x + 2} ${y - 2} ${x} ${y}Z`), '#ff8ab8', null, null, 0.4);
        } else if (mind === 2) {
          g.font = 'italic 900 5.4px Impact, "Arial Black", sans-serif';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillStyle = '#14121c';
          g.fillText('?', x, y + 0.2);
        } else {
          print(g, P(`M${x + 1.4} ${y - 3.6}L${x - 2.4} ${y + 0.6}H${x}L${x - 1.2} ${y + 3.8}L${x + 2.8} ${y - 0.8}H${x + 0.4}Z`), '#ffd91a', null, null, 0.5);
        }
      },
      trail: {
        gap: 3.4, life: 0.8, high: 13,
        drop: (k, n) => baked(`kit.dot.${n % 12}`, 5, 5, k, (c) => {
          const r = 0.8 + (n % 3) * 0.6;
          ink(c, oval(2.5, 2.5, r), 0.8, 'rgba(255, 255, 255, 0.9)');
          fill(c, oval(2.5, 2.5, r), ['#2aa8e8', '#ee2a7a', '#ffd91a', '#14121c'][n % 4]);
        }),
      },
      horn(c) {
        const rand = rng(17);
        const p = new Path2D();
        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * TAU;
          const r = i % 2 ? 0.7 : 0.9 + rand() * 0.2;
          p.lineTo(13 + Math.cos(a) * 13 * r, 9 + Math.sin(a) * 8.6 * r);
        }
        p.closePath();
        ink(c, p, 1.8, '#ffffff');
        print(c, p, '#ffd91a', '#ff8c1a', [0, 9, 26, 18], 0.8);
        c.font = 'italic 900 7px Impact, "Arial Black", sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.lineJoin = 'round';
        c.lineWidth = 1.9;
        c.strokeStyle = '#14121c';
        c.strokeText('POW', 13, 9.4);
        c.fillStyle = '#ffffff';
        c.fillText('POW', 13, 9.4);
      },
    },

    marble: {
      tall: 17,
      topper(g, s, k) {
        const bowl = baked('kit.brazier', 14, 10, k, (c) => {
          marble.stone(c, P('M5.4 4.6H8.6L9.4 8H4.6Z'), [4.6, 4.6, 4.8, 3.4], 301, 0);
          marble.stone(c, P('M3 7.6H11V10H3Z'), [3, 7.6, 8, 2.4], 302, 0);
          marble.gilt(c, P('M0.6 1H13.4Q12.6 5 9 5.4H5Q1.4 5 0.6 1Z'), 1, 5.4, [0.6, 1, 12.8, 4.4]);
        });
        const lean = -s.speed * 4;
        for (const [q, wide, color] of [[1, 3.8, 'rgba(255, 130, 40, 0.9)'], [0.72, 2.7, 'rgba(255, 205, 70, 0.95)'], [0.42, 1.5, 'rgba(255, 252, 220, 1)']]) {
          const w = Math.sin(s.time * 9 + q * 4) * 0.9;
          const h = 8.6 * q * (0.92 + 0.1 * Math.sin(s.time * 13 + q * 7));
          fill(g, P(`M${-wide} -8.6Q${-wide * 1.1} ${-8.6 - h * 0.5} ${w * 0.4 + lean * 0.5 * q} ${-8.6 - h * 0.6}Q${w + lean * 0.7 * q} ${-8.6 - h * 0.9} ${w * 0.7 + lean * q} ${-8.6 - h}Q${wide * 1.2 + lean * 0.4 * q} ${-8.6 - h * 0.45} ${wide} -8.6Z`), color);
        }
        at(g, -7, -10, () => lay(g, bowl));
        g.fillStyle = glow(g, lean * 0.4, -12, 9, `rgba(255, 190, 80, ${0.3 + 0.07 * Math.sin(s.time * 11)})`, 'rgba(255, 170, 60, 0)');
        g.fill(oval(lean * 0.4, -12, 9));
      },
      trail: {
        gap: 9, life: 1.7, high: 14, vy: -9,
        drop: (k, n) => baked(`kit.leaf.${n % 5}`, 6, 5, k, (c) => {
          c.translate(3, 2.5);
          c.rotate(n * 1.3);
          marble.gilt(c, P('M-2.4 0Q-0.6 -1.7 2.4 -0.4Q0.8 1.5 -2.4 0Z'), -1.6, 1.4);
          ink(c, P('M-2 0Q0 -0.2 1.8 -0.3'), 0.18, 'rgba(120, 76, 16, 0.8)');
        }),
      },
      horn(c) {
        // A lyre: two gold arms, seven strings.
        const frame = P('M8.4 15C3 12 3.6 6 6.6 1.6L8.4 2.8C6.4 6.6 6.8 10.4 10 12.4H16C19.2 10.4 19.6 6.6 17.6 2.8L19.4 1.6C22.4 6 23 12 17.6 15Z');
        marble.gilt(c, frame, 1, 15, [3, 1.6, 20, 13.4]);
        marble.gilt(c, P('M7 4H19V5.4H7Z'), 4, 5.4, [7, 4, 12, 1.4]);
        for (let i = 0; i < 5; i++) ink(c, P(`M${10.2 + i * 1.4} 5.2V12.8`), 0.3, '#fff3c0');
        marble.stone(c, P('M7 14.6H19V17H7Z'), [7, 14.6, 12, 2.4], 303, 0);
      },
    },

    aero: {
      tall: 13,
      topper(g, s, k) {
        // Twelve beads. One of them knows how long this will take.
        const lead = Math.floor(Sprites.pace(s, 9, 16)) % 12;
        for (let i = 0; i < 12; i++) {
          const behind = (lead - i + 12) % 12;
          const level = Math.max(0, 3 - Math.floor(behind / 2));
          const a = (i / 12) * TAU - Math.PI / 2;
          const bead = baked(`kit.bead.${level}`, 4, 4, k, (c) => aero.gel(c, oval(2, 2, 1.35), [0.65, 0.65, 2.7, 2.7], [['#ffffff', '#d4e4f0', '#94aec2'], ['#e8fbff', '#a8e0f8', '#5aa8d0'], ['#d8f8ff', '#5cc8f4', '#1a86c8'], ['#eaffd8', '#8cf03c', '#2f9a1c']][level]));
          at(g, Math.cos(a) * 5 - 2, -6.8 + Math.sin(a) * 5 - 2, () => lay(g, bead));
        }
        const pct = Math.min(99, Math.floor((s.time * 3) % 104));
        neat(g, `${pct}`, 0, -6.6, 3.6, '#ffffff');
      },
      trail: {
        gap: 3.2, life: 2,
        drop: (k, n) => baked(`kit.grass.${n % 9}`, 6, 9, k, (c) => {
          const tall = 4 + hash(n % 9, 4) * 4;
          for (const [x, lean, q] of [[1.6, -0.9, 0.8], [3, 0.3, 1], [4.2, 1.1, 0.7]]) {
            c.fillStyle = down(c, 9 - tall, 9, '#dcff9a', '#3fa51c');
            c.fill(P(`M${x - 0.55} 9Q${x} ${9 - tall * q * 0.5} ${x + lean} ${9 - tall * q}Q${x + 0.8} ${9 - tall * q * 0.5} ${x + 0.6} 9Z`));
          }
          if (n % 9 === 4) {
            for (let i = 0; i < 5; i++) fill(c, oval(3.3 + Math.cos((i / 5) * TAU) * 1, 2.4 + Math.sin((i / 5) * TAU) * 1, 0.8), '#ffffff');
            fill(c, oval(3.3, 2.4, 0.65), '#ffc21a');
          } else if (n % 3 === 0) aero.bead(c, 3.2, 9 - tall + 0.6, 0.6);
        }),
      },
      horn(c) {
        const cone = P('M3 6H8L15 1V17L8 12H3Z');
        aero.gel(c, cone, [3, 1, 12, 16], ['#ffffff', '#d8e8f4', '#7fa0b8']);
        for (const [r, a] of [[4, 1], [7, 0.75], [10, 0.5]]) {
          const p = new Path2D();
          p.arc(15, 9, r, -0.8, 0.8);
          ink(c, p, 1.5, `rgba(20, 110, 200, ${a})`);
          ink(c, p, 0.6, `rgba(190, 245, 255, ${a})`);
        }
      },
    },

    leaded: {
      tall: 17,
      topper(g, s, k) {
        // A sun on a string, hung from a brass hook. It swings behind when the car pulls away.
        const { glaze, round, poly, lead, BRASS } = Styles.glass;
        const hook = P('M-4.4 0V-12.6Q-4.2 -16 -0.6 -16Q2.4 -16 2.4 -13.6');
        lead(g, hook, 1.5);
        ink(g, hook, 0.75, BRASS);
        ink(g, P('M-6.4 -0.5H-2.4'), 1.4, '#23222c');
        ink(g, P('M-6.2 -0.5H-2.6'), 0.7, BRASS);
        const swing = Math.sin(s.time * 2.3) * 0.12 + s.speed * (0.45 + Math.sin(s.time * 9) * 0.1);
        const sun = baked('kit.sun', 13, 13, k, (c) => {
          c.translate(6.5, 6.5);
          const spikes = Array.from({ length: 10 }, (_, i) => {
            const spot = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
            const a = (i / 10) * TAU;
            return poly([spot(a - 0.3, 3), spot(a, i % 2 ? 4.8 : 6), spot(a + 0.3, 3)], ['#d3202f', '#f2a516'][i % 2]);
          });
          glaze(c, [...spikes, round(0, 0, 3.1, 3.1, '#ffd45a'), round(0, 0, 1.5, 1.5, '#f0662a')], { wide: 0.42 });
        });
        at(g, 2.4, -13.8, () => {
          g.rotate(swing);
          ink(g, P('M0 0V2.4'), 0.35, '#23222c');
          const flash = 0.35 + 0.35 * Math.sin(s.time * 2.3 + 1);
          g.fillStyle = glow(g, 0, 6.6, 9, `rgba(255, 226, 130, ${flash})`, 'rgba(255, 210, 110, 0)');
          g.fill(oval(0, 6.6, 9));
          g.translate(-5.2, 1.6);
          g.scale(0.8, 0.8);
          lay(g, sun);
        });
      },
      trail: {
        gap: 10, life: 1.6,
        drop: (k, n) => baked(`kit.light.${n % 5}`, 16, 4, k, (c) => {
          const { css, shade, hex } = Styles.glass;
          const color = ['#d3202f', '#f2a516', '#12924f', '#1c55c4', '#7a2bb0'][n % 5];
          c.translate(8, 2.4);
          c.scale(1, 0.24);
          const pool = c.createRadialGradient(0, 0, 0, 0, 0, 8);
          pool.addColorStop(0, css(shade(color, 1.35), 0.95));
          pool.addColorStop(0.55, css(hex(color), 0.7));
          pool.addColorStop(1, css(hex(color), 0));
          c.fillStyle = pool;
          c.fill(oval(0, 0, 8));
        }),
      },
      horn(c) {
        // A bell with a window in it.
        const { cut, round, glaze, BRASS } = Styles.glass;
        const bell = P('M13 1.4C18 1.6 18.4 7 19.2 11Q20 13.4 22 14.4H4Q6 13.4 6.8 11C7.6 7 8 1.6 13 1.4Z');
        glaze(c, [round(13, 15.4, 1.9, 1.7, '#d3202f')], { wide: 0.5 });
        glaze(c, [cut('M4 1H10.4V11H4Z', BRASS), cut('M10.4 1H15.6V11H10.4Z', '#ffd45a'), cut('M15.6 1H22V11H15.6Z', BRASS), cut('M3 11H10V15H3Z', '#d3202f'), cut('M10 11H16V15H10Z', '#1c55c4'), cut('M16 11H23V15H16Z', '#d3202f')], { shape: bell, wide: 0.55, rim: 1 });
        glaze(c, [round(13, 1.2, 1.3, 1, BRASS)], { wide: 0.4 });
        for (const [x, d] of [[3.4, -1], [22.6, 1]]) for (const r of [1.4, 3]) ink(c, P(`M${x + d * r * 0.6} ${7 - r}Q${x + d * r * 1.3} 7 ${x + d * r * 0.6} ${7 + r}`), 0.6, '#ffd45a');
      },
    },

    print: {
      tall: 17,
      topper(g, s, k) {
        // Bamboo and oiled paper. It turns, because he turns it.
        const { block, key, cut, PAPER, RED, GOLD, INDIGO, SUMI, TAN } = Styles.print;
        const lean = -s.speed * 0.22 + Math.sin(Sprites.pace(s, 2, 7)) * 0.05;
        g.rotate(lean);
        ink(g, P('M0 0V-13'), 2, PAPER); key(g, 'M0 0V-13', 1.2); ink(g, P('M0 0V-13'), 0.5, TAN);
        const turn = Sprites.pace(s, 0.9, 6);
        const rim = 'M-10.4 -8.6C-9 -13.4 -4 -15.8 0 -16.2C4 -15.8 9 -13.4 10.4 -8.6C7 -7.4 3.4 -7 0 -7C-3.4 -7 -7 -7.4 -10.4 -8.6Z';
        block(g, rim, RED, { w: 0.75, fade: [-14, -7, '#8a2418'] });
        g.save();
        g.clip(P(rim));
        for (let i = 0; i < 16; i++) { // the ribs that are on this side
          const a = turn + (i / 16) * TAU;
          if (Math.cos(a) < 0) continue;
          const x = Math.sin(a) * 10.4;
          key(g, `M0 -16.2Q${x * 0.8} -13.6 ${x} ${-7 - Math.abs(Math.sin(a)) * 1.6}`, 0.35);
        }
        ink(g, P('M-8.4 -11C-4 -9.4 4 -9.4 8.4 -11'), 1.5, PAPER); key(g, 'M-8.8 -11.8C-4 -10.2 4 -10.2 8.8 -11.8M-8 -10.2C-4 -8.6 4 -8.6 8 -10.2', 0.3);
        g.restore();
        key(g, rim, 0.75);
        block(g, 'M-1.1 -17.6H1.1V-15.6H-1.1Z', SUMI, { w: 0.3, edge: 0.3 });
        void k; void cut; void GOLD; void INDIGO;
      },
      trail: {
        gap: 10, life: 2.4, high: 7, vy: -2,
        drop: (k, n) => baked(`kit.maple.${n % 8}`, 8, 8, k, (c) => {
          const { block, key, RED, GOLD } = Styles.print;
          c.translate(4, 4);
          c.rotate(n * 0.8);
          c.scale(1, 1 - (n % 3) * 0.16);
          block(c, 'M0 2.6L-1.6 2.8L-1.4 1.4L-3.4 1.2L-2.6 0.2L-3.6 -1.4L-1.9 -1.2L-1.6 -2.2L-0.8 -1.3L0 -3.8L0.8 -1.3L1.6 -2.2L1.9 -1.2L3.6 -1.4L2.6 0.2L3.4 1.2L1.4 1.4L1.6 2.8Z', [RED, '#e0702c', GOLD, '#a83020'][n % 4], { w: 0.45, edge: 0.4 });
          key(c, 'M0 -2.6V4M0 1L-2 0.2M0 1L2 0.2', 0.3);
        }),
      },
      horn(c) {
        // Two blocks of oak on a cord, just as they meet.
        const { block, key, TAN, BROWN, RED, GOLD } = Styles.print;
        c.translate(2.4, 3.4);
        c.scale(0.82, 0.82);
        key(c, 'M4 4C8 -3 18 -3 22 4', 1.1, RED);
        for (const d of [-1, 1]) at(c, 13 + d * 4.6, 9.6, () => { c.rotate(d * 0.32); block(c, 'M-2.6 -7H2.6V7.4H-2.6Z', d < 0 ? '#b8763e' : TAN, { w: 0.8, fade: [-6, 8, BROWN] }); key(c, 'M-1 -5V5M0.8 -4V6', 0.35); });
        for (const d of ['M13 0.6V-2.4', 'M10.4 1.4L9 -1', 'M15.6 1.4L17 -1']) { ink(c, P(d), 1.8, '#f3e8cf'); key(c, d, 0.9, GOLD); }
      },
    },

    foil: {
      tall: 17,
      topper(g, s, k) {
        // Three on strings, pulling in slightly different directions.
        const { small, cord, GOLD, PINK, BLUE } = Styles.foil;
        const w = Sprites.pace(s, 2.4, 6);
        [[-4.4, -11, 'star', GOLD, 0.78], [4.4, -11.6, 'heart', PINK, 0.72], [0, -13.4, 'round', BLUE, 0.8]].forEach(([x, y, kind, color, z], i) => {
          const [ax, ay] = [x + Math.sin(w + i * 2) * 0.8 - s.speed * 4, y + Math.cos(w * 0.8 + i) * 0.5 + s.speed * 2.4];
          cord(g, `M0 -0.6Q${ax * 0.3} ${ay * 0.5} ${ax} ${ay + 4}`, 0.3);
          at(g, ax, ay, () => { g.rotate(Math.sin(w + i * 2) * 0.12 - s.speed * 0.3); small(g, k, kind, color, z); });
        });
        ink(g, P('M-2 0V-1.6H2V0Z'), 0.9, '#7a4a10');
        fill(g, P('M-2 0V-1.6H2V0Z'), GOLD);
      },
      trail: {
        gap: 9, life: 2.2,
        drop: (k, n) => baked(`kit.curl.${n % 6}`, 11, 8, k, (c) => {
          const color = Styles.foil.RAINBOW[n % 6];
          // One twist of ribbon: the back of it is darker.
          const turns = (from, to, w, tone) => { const p = new Path2D(); for (let i = from; i <= to; i++) { const a = i * 0.42; p.lineTo(0.6 + i * 0.23 + Math.sin(a) * 1.7, 5 - Math.cos(a) * 2.2); } ink(c, p, w, tone); };
          turns(0, 42, 1.7, 'rgba(60, 30, 80, 0.6)');
          for (let i = 0; i < 42; i += 2) { const facing = Math.sin(i * 0.42 + 0.7) > 0; turns(i, i + 3, 1.2, Styles.foil.css(color, facing ? 1 : 0.62)); if (facing) turns(i, i + 2, 0.35, 'rgba(255, 255, 255, 0.75)'); }
        }),
      },
      horn(c) {
        // A thumb would do it, but a whole round one squeezed in the middle is louder.
        const { foil } = Styles.foil;
        foil(c, 'M2 9C1.6 3 8 0.6 11.4 5C12.4 6.4 13.4 6.4 14.4 5C18 0.8 24.4 3 24 9C24.4 15 18 17.2 14.4 13C13.4 11.6 12.4 11.6 11.4 13C8 17.2 1.6 15 2 9Z', '#ff5a9a', { seam: 0.6, wrinkle: 1.6 });
        for (const d of ['M12.9 3L12.9 0', 'M9.6 1.6L8.6 -0.8', 'M16.2 1.6L17.2 -0.8', 'M12.9 15L12.9 18', 'M9.6 16.4L8.6 18.8', 'M16.2 16.4L17.2 18.8']) { ink(c, P(d), 1.6, 'rgba(60, 30, 80, 0.7)'); ink(c, P(d), 0.9, '#ffe25a'); }
      },
    },

    chalk: {
      tall: 16,
      topper(g, s, k) {
        // Noughts and crosses. It plays itself, and has never once won.
        const { sketch, line, WHITE, YELLOW, PINK, BLUE } = Styles.chalk;
        const GAMES = [[4, 0, 8, 2, 1, 7, 6, 3, 5], [0, 4, 8, 1, 7, 6, 2, 5, 3], [4, 2, 0, 8, 5, 3, 1, 7, 6]]; // every one a draw
        const sway = Math.sin(Sprites.pace(s, 3, 13)) * (0.05 + s.speed * 0.1);
        g.rotate(sway);
        ink(g, P('M-2.4 0L-1 -4M2.4 0L1 -4'), 1.9, '#3a2418');
        ink(g, P('M-2.4 0L-1 -4M2.4 0L1 -4'), 1.1, '#b5793f');
        ink(g, P('M-6 -15.4H6V-3.4H-6Z'), 1.9, '#4a2c1c');
        ink(g, P('M-6 -15.4H6V-3.4H-6Z'), 1.2, '#b5793f');
        g.fillStyle = '#2c3d3a';
        g.fill(P('M-6 -15.4H6V-3.4H-6Z'));
        line(g, 'M-1.8 -14.6V-4.2M1.8 -14.6V-4.2M-5.2 -11.2H5.2M-5.2 -7.6H5.2', 0.55, WHITE);
        const turn = s.time * 1.7;
        const game = GAMES[Math.floor(turn / 14) % 3];
        const now = turn % 14;
        game.forEach((cell, i) => {
          const q = Math.min(1, (now - i) * 2.4);
          if (q <= 0) return;
          const [x, y] = [(cell % 3) * 3.6 - 3.6, Math.floor(cell / 3) * 3.6 - 13];
          g.save();
          g.globalAlpha *= Math.min(1, 14 - now); // wiped clean, and straight on to the next
          if (i % 2) { const p = new Path2D(); p.arc(x, y, 1.05, -1.4, -1.4 + TAU * q); line(g, p, 0.75, BLUE); } else { line(g, `M${x - 1} ${y - 1}L${x - 1 + 2 * Math.min(1, q * 2)} ${y - 1 + 2 * Math.min(1, q * 2)}`, 0.75, PINK); if (q > 0.5) line(g, `M${x + 1} ${y - 1}L${x + 1 - 2 * (q * 2 - 1)} ${y - 1 + 2 * (q * 2 - 1)}`, 0.75, PINK); }
          g.restore();
        });
        void sketch; void k; void YELLOW;
      },
      trail: {
        gap: 12.4, life: 2.6,
        drop: (k, n) => baked(`kit.hop.${n % 10}`, 12, 7, k, (c) => {
          const { drawn, sketch, word, line, WHITE, YELLOW, PINK, BLUE, GREEN, ORANGE } = Styles.chalk;
          const i = 9 - (n % 10); // counts up in the direction you're going... once you turn round
          const color = [WHITE, YELLOW, PINK, BLUE, GREEN, ORANGE][i % 6];
          drawn(c, 0, (g) => {
            sketch(g, 'M2.4 0.6H11.4L9.8 6.4H0.4Z', color, { fill: color, much: 0.2, w: 0.7, out: 0.6 });
            if (i === 6) { g.fillStyle = '#8f98a8'; ink(g, oval(6, 4, 1.5, 1), 0.7, '#1f2c2a'); g.fill(oval(6, 4, 1.5, 1)); g.fillStyle = 'rgba(255, 255, 255, 0.6)'; g.fill(oval(5.6, 3.6, 0.6, 0.3)); }
            else word(g, String(i + 1), 5.9, 3.8, 5, color, { max: 6 });
            void line;
          }, 0.5);
        }),
      },
      horn(c) {
        // The board, the chalk, and the exact angle you shouldn't hold it at.
        const { drawn, line, chalk, WHITE, YELLOW, PINK } = Styles.chalk;
        ink(c, P('M1.4 3H17V17H1.4Z'), 2.2, '#4a2c1c');
        ink(c, P('M1.4 3H17V17H1.4Z'), 1.4, '#b5793f');
        c.fillStyle = '#2c3d3a';
        c.fill(P('M1.4 3H17V17H1.4Z'));
        drawn(c, 0, (g) => line(g, 'M3 14.4L5 11.6L6.6 14L8.6 9.6L10.4 12.6L12.4 7.4L13.6 9.6L14.6 7.2', 1, WHITE), 0.4);
        chalk(c, 14.6, 7, WHITE, -0.75, 1.05);
        for (const [d, color] of [['M19.6 9.6L22 11.4', YELLOW], ['M18.8 12L20.4 15', PINK], ['M12.6 1.4L12 -1', YELLOW], ['M21.4 7L25 7.4', PINK]]) { ink(c, P(d), 1.7, '#1f2c2a'); ink(c, P(d), 1, color); }
      },
    },

    toon: {
      tall: 17,
      topper(g, s) {
        // Somebody's hand. It would like you to have a nice day.
        const { hose, glove, cel, DARK } = Styles.toon;
        const w = Sprites.pace(s, 5, 12);
        const lean = Math.sin(w) * 2.6 - s.speed * 4;
        hose(g, 0, -1.4, lean * 0.6, -8.4, Math.sin(w - 0.8) * 0.3, 1.5);
        glove(g, lean * 0.6, -7.6, 0.72, 'wave', Math.sin(w) * 0.42 - s.speed * 0.3);
        ink(g, P('M-3.4 0V-1.2Q0 -3.4 3.4 -1.2V0Z'), 2.1, '#fffaf0');
        cel(g, 'M-3.4 0V-1.2Q0 -3.4 3.4 -1.2V0Z', DARK, { w: 0.4, shade: 0 });
      },
      trail: {
        gap: 12, life: 2.4,
        drop: (k, n) => baked(`kit.daisy.${n % 4}`, 11, 13, k, (c) => {
          const { halo, cel, pie, smile, INK, CREAM, GREY, PALE } = Styles.toon;
          halo(c, 0.6, (g) => {
            const lean = [-1.4, 1.2, -0.4, 1.8][n % 4];
            ink(g, P(`M5.5 13.6Q${5.5 - lean} 10 ${5.5 + lean * 0.3} 6`), 1, INK);
            for (const d of [-1, 1]) cel(g, `M5.5 12.4Q${5.5 + d * 3} ${10 + d * lean * 0.4} ${5.5 + d * 4} 11.8Q${5.5 + d * 2.4} 13.4 5.5 12.4Z`, GREY, { w: 0.4, shade: 0 });
            for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + n * 0.3; cel(g, oval(5.5 + lean * 0.3 + Math.cos(a) * 3, 5 + Math.sin(a) * 3, 1.5), n % 2 ? CREAM : PALE, { w: 0.4, shade: 0 }); }
            cel(g, oval(5.5 + lean * 0.3, 5, 2.7), CREAM, { w: 0.4, shade: 0 });
            for (const d of [-1, 1]) pie(g, 5.5 + lean * 0.3 + d * 0.95, 4.4, 0.6, 0.95);
            smile(g, 5.5 + lean * 0.3, 5.8, 1.1, 0.6);
          });
        }),
      },
      horn(c) {
        // Brass, a squeeze bulb, and a view of its tonsils.
        const { halo, cel, INK, CREAM, GREY, PALE, DARK, pie } = Styles.toon;
        halo(c, 0.7, (g) => {
          cel(g, 'M9 7.6H15C18 7.4 20 4.6 21.6 1C25 5 25 13 21.6 17C20 13.4 18 10.6 15 10.4H9Z', PALE, { box: [9, 1, 16, 16], shade: 0.26, w: 0.7 });
          cel(g, oval(21.8, 9, 2.2, 7.6), DARK, { w: 0.5, shade: 0 });
          g.fillStyle = GREY; g.fill(oval(21.9, 13, 1.2, 2.4));
          cel(g, 'M9.4 5.6C5 3 1 5.6 1 9C1 12.4 5 15 9.4 12.4Z', DARK, { w: 0.7, shade: 0, shine: [[4, 7, 1.3, 0.7, -0.5]] });
          for (const x of [13.2, 16.8]) pie(g, x, 5.4 - (x > 15 ? 1.2 : 0), 1.4, 2);
          void INK; void CREAM;
        });
      },
    },

    felt: {
      tall: 13,
      topper(g, s, k) {
        // A ball of yarn, two needles, and as much scarf as there's been time for.
        const { ball, needle, knitted, yarn } = Styles.felt;
        const w = Sprites.pace(s, 3, 13);
        const reach = 9 + s.speed * 13;
        const drop = 1 - s.speed * 0.75;
        const spine = (q) => [-3 - q * reach, -6 + q * q * 5.6 * drop + Math.sin(w - q * 4) * q * (1 + s.speed * 1.6)];
        for (let i = 11; i >= 0; i--) {
          const [a, b] = [spine(i / 12), spine((i + 1) / 12)];
          const p = P(`M${a[0] + 0.15} ${a[1] - 2.1}L${b[0]} ${b[1] - 2.1}L${b[0]} ${b[1] + 2.1}L${a[0] + 0.15} ${a[1] + 2.1}Z`);
          ink(g, p, 0.7, '#5a2440');
          fill(g, p, ['#ffc84a', '#5ad0b8', '#f0487a'][Math.floor(i / 2) % 3]);
          fill(g, p, 'rgba(255, 255, 255, 0.001)');
          for (let n = 0; n < 5; n++) { const x = (a[0] + b[0]) / 2; const y = (a[1] + b[1]) / 2 - 1.6 + n * 0.8; ink(g, P(`M${x - 0.4} ${y - 0.3}L${x} ${y + 0.25}L${x + 0.4} ${y - 0.3}`), 0.22, 'rgba(50, 10, 40, 0.45)'); }
        }
        const [ex, ey] = spine(1);
        for (let i = 0; i < 5; i++) yarn(g, `M${ex} ${ey - 1.7 + i * 0.85}l${-2.2} ${Math.sin(w - 4 + i) * 0.5}`, 0.4, '#fff4de');
        const click = Math.sin(Sprites.pace(s, 5, 18)) * 0.09;
        needle(g, 1, -4, 0.62 + click, 9, '#5ad0f0');
        needle(g, -1, -4, -0.42 - click, 9, '#ffd84a');
        at(g, 0, -4.6, () => ball(g, k, 4.6, s.time * 0.2 + (s.run || 0), 'topper'));
      },
      trail: {
        gap: 9, life: 2.6,
        drop: (k, n) => baked(`kit.strand.${n % 4}`, 11, 7, k, (c) => {
          const d = ['M-0.4 6C3 6 7.4 6.4 7.4 3.4C7.4 0.6 3 0.6 3 3.4C3 6.2 6 6 9.4 6', 'M-0.4 6C2 4.6 4 7 6 5.6S8 6 9.4 6', 'M-0.4 6C4 6 8 5.4 7.6 2.6C7.2 0 2.6 0.4 3.4 3C4 5.6 7 6 9.4 6', 'M-0.4 6C1.6 7 2.6 4.4 4.6 5.4S7.6 6.4 9.4 6'][n % 4];
          Styles.felt.yarn(c, d, 0.9, '#f0487a');
        }),
      },
      horn(c) {
        // Half done up.
        const { patch } = Styles.felt;
        patch(c, 'M1 2L13 6.6L25 2V7L13.4 9L25 11V16L13 11.4L1 16Z', '#4a78c8', { lift: 0.6 });
        for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const x = 13.6 + i * 1.75; fill(c, P(`M${x} ${9 - s * 1.5}h1.1v${s * 1.3}h-1.1Z`), '#e8c060'); }
        for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const x = 2 + i * 1.9; fill(c, oval(x, 9 + s * (5.4 - i * 0.86), 0.62), '#e8c060'); }
        fill(c, P('M11.4 7.2H15V10.8H11.4Z'), '#a87a24'); fill(c, P('M11.8 7.6H14.6V10.2H11.8Z'), '#ffe08a');
        ink(c, oval(11, 13.4, 1.4, 2.2), 0.9, '#a87a24'); ink(c, oval(11, 13.4, 1.4, 2.2), 0.4, '#ffe08a');
      },
    },

    paper: {
      tall: 16,
      topper(g, s, k) {
        // A pinwheel on a stick: four corners folded to the middle.
        const { fold } = Styles.paper;
        ink(g, P('M0 0V-9'), 1.3, 'rgba(54, 30, 44, 0.7)');
        ink(g, P('M0 0V-9'), 0.8, '#d8a868');
        at(g, 0, -9.4, () => {
          g.rotate(Sprites.pace(s, 1.6, 15));
          g.translate(-7, -7);
          lay(g, baked('kit.pinwheel.sails', 14, 14, k, (c) => {
            c.translate(7, 7);
            ['#d6202f', '#f2b91f', '#2f8fd8', '#4fae4a'].forEach((color, i) => {
              c.save();
              c.rotate((i / 4) * TAU);
              fold(c, [[[[0, 0], [0, -6.4], [4.4, -4.4]], color, 1.1, { pat: ['waves', 'dots', 'leaves', 'checks'][i], lift: 0.4 }], [[[0, 0], [4.4, -4.4], [3.4, -1.2]], color, 0.72]], k, 0.7);
              c.restore();
            });
            fill(c, oval(0, 0, 1.1), '#2a1a22');
            fill(c, oval(0, 0, 0.7), '#ffe58a');
          }));
        });
      },
      trail: {
        gap: 8, life: 2, high: 5,
        drop: (k, n) => baked(`kit.lucky.${n % 6}`, 6, 6, k, (c) => {
          const { fold } = Styles.paper;
          c.translate(3, 3);
          c.rotate(n * 1.1);
          const color = ['#ff8ab0', '#ffd45a', '#6fc4f0', '#9be07a', '#c8a0f0', '#ff9a5a'][n % 6];
          const spot = (i, r) => [Math.cos((i / 10) * TAU - Math.PI / 2) * r, Math.sin((i / 10) * TAU - Math.PI / 2) * r];
          fold(c, Array.from({ length: 5 }, (_, i) => [[[[0, 0], spot(i * 2 - 1, 1.5), spot(i * 2, 2.6)], color, 1.12], [[[0, 0], spot(i * 2, 2.6), spot(i * 2 + 1, 1.5)], color, 0.82]]).flat(), k, 0.6);
        }),
      },
      horn(c) {
        // The popper, mid-pop.
        const { fold } = Styles.paper;
        fold(c, [
          [[[2, 13], [13, 2], [14, 11]], '#f2ecdf', 0.8, { pat: 'news', turn: 0.6, lift: 0.5 }],
          [[[2, 13], [14, 11], [19, 16.4]], '#f2ecdf', 1.04, { pat: 'news', turn: 0.1 }],
          [[[13, 2], [20, 8.4], [14, 11]], '#d8452f', 1.04, { pat: 'waves' }],
          [[[14, 11], [20, 8.4], [19, 16.4]], '#d8452f', 0.8, { pat: 'waves' }],
        ], 6);
        for (const d of ['M21.4 5.6L25 3.4', 'M22.4 9.6L26 10', 'M21.4 13.6L24.6 15.6', 'M18.4 3.6L20 1']) { ink(c, P(d), 1.5, 'rgba(54, 30, 44, 0.7)'); ink(c, P(d), 0.8, '#ffb52e'); }
      },
    },

    retro: {
      tall: 17,
      topper(g, s, k) {
        // A save point: a crystal turning in the air, over a ring on the floor.
        const { render, gem, tex, drum, plain, view } = Styles.retro;
        const t = tex('save', 8, 8, (c) => { c.fillStyle = '#3fe0c8'; c.fillRect(0, 0, 8, 8); c.fillStyle = '#c8fff4'; c.fillRect(1, 0, 2, 8); c.fillStyle = '#1a9aa8'; c.fillRect(6, 0, 2, 8); });
        const y = 7 + Math.sin(s.time * 2.4) * 0.8;
        g.fillStyle = glow(g, 0, y - 17, 8, `rgba(90, 255, 220, ${0.42 + 0.14 * Math.sin(s.time * 3)})`, 'rgba(60, 220, 220, 0)');
        g.fill(oval(0, y - 17, 8));
        const base = Array.from({ length: 8 }, (_, i) => { const [a, b] = [(i / 8) * TAU, ((i + 1) / 8) * TAU]; const spot = (q, r) => [8 + Math.cos(q) * r, 16.4, Math.sin(q) * r]; return { tex: plain(i % 2 ? '#3fe0c8' : '#ffffff'), glow: true, uv: [[0, 0], [1, 0], [1, 1], [0, 1]], p: [spot(a, 3.6), spot(b, 3.6), spot(b, 5), spot(a, 5)] }; });
        render('save', [...gem(t, 8, y, 0, 3.6, 6, Sprites.pace(s, 2, 9), true), ...base], { w: 16, h: 17, k, ...view(s), cx: 8, cy: 9 })(g, -8, -17);
      },
      trail: {
        gap: 8, life: 1.5, high: 10,
        drop: (k, n) => baked(`kit.poly.${n % 8}`, 7, 7, k, (c) => {
          const { render, spike, plain } = Styles.retro;
          const color = ['#14b8ae', '#ff4f9a', '#ffd93a', '#4b2a9e', '#4a7ae8'][n % 5];
          render(`poly${n % 8}`, spike(plain(color), 3.5, 5.4, 0, 2.4, 4.2), { w: 7, h: 7, k, yaw: n * 1.3, pitch: 0.4 + (n % 3) * 0.5, cx: 3.5, cy: 3.5 })(c);
        }),
      },
      horn(c) {
        // The menu, with the cursor on the only thing worth picking.
        const px = (color, x, y, w, h) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
        px('#f4f4ff', 1, 1, 24, 16);
        c.fillStyle = down(c, 2, 16, '#2a3fb8', '#141a5a');
        c.fillRect(2, 2, 22, 14);
        c.imageSmoothingEnabled = false;
        for (const [i, w] of [['HONK', 1], ['SAVE', 0.5]].entries()) { c.globalAlpha = w[1]; const word = Sprites.text(w[0], '#ffffff'); c.drawImage(word, 7.6, 3.8 + i * 6, word.width * 0.8, word.height * 0.9); }
        c.globalAlpha = 1;
        for (let i = 0; i < 3; i++) px('#ffd93a', 3.4 + i, 4 + i, 1, 5 - i * 2);
      },
    },
  };

  for (const [id, style] of Object.entries(Styles.STYLES)) if (style.kit) KITS[id] = style.kit; // the newer ones keep theirs in newkits.js

  const styleOf = (id) => (id && !id.startsWith('body.') && Items.ITEMS[id] ? Items.ITEMS[id].style : null);

  // One piece of a style's trail, ready for world.emit. x and y are where it should sit, in CSS pixels.
  let count = 0;
  function trailBit(style, world, x, y) {
    const { trail } = KITS[style];
    const { S } = world;
    const art = trail.drop(world.unit, count++);
    const w = art.width / art.k;
    return { x: x - (w / 2) * S, y: y - EDGE * S + (trail.high ? Math.random() * trail.high * S : 0), vy: trail.vy || 0, life: trail.life, art };
  }

  // Garage and reveal pictures for everything that isn't a body.
  function partIcon(id, size) {
    const [slot] = id.split('.');
    const style = styleOf(id);
    const kit = KITS[style];
    const k = 4;
    const c = Sprites.canvas(size.w * k, size.h * k);
    const g = c.getContext('2d');
    const s = { time: 0.7, speed: 0, look: 1, mood: 'ok' };
    const put = (x, y, scale, draw) => {
      g.save();
      g.setTransform(k * scale, 0, 0, k * scale, x * k, y * k);
      draw();
      g.restore();
    };
    const [mx, my] = [size.w / 2, size.h / 2];
    if (slot === 'wheels') put(mx, my, 2.3, () => Styles.wheel(g, style, 0.4, s, k * 3));
    else if (slot === 'topper') put(mx, size.h - 1.5, Math.min(1.7, (size.h - 3) / kit.tall), () => kit.topper(g, s, k * 2));
    else if (slot === 'horn') put(mx - 17, my - 11.7, 1.3, () => kit.horn(g));
    else if (slot === 'exhaust') for (const [x, y, scale, n] of [[38, 16, 2, 0], [26, 12, 2.4, 1], [12, 9, 2.7, 2]]) put(x - 4 * scale, y - 4 * scale, scale, () => {
      lay(g, Styles.puff(style, k * 3, n));
      if (style === 'aero') ink(g, oval(4, 4, 1.2 + n * 0.8), 0.25, 'rgba(60, 150, 210, 0.8)'); // or it vanishes on white
    });
    else {
      const { trail } = kit;
      const [n, scale] = { clay: [7, 2], manga: [4, 1.5], comic: [16, 1.6], marble: [8, 2], aero: [12, 1.9], leaded: [6, 1.7], paper: [6, 1.6], felt: [6, 1.15], toon: [5, 1.35], chalk: [4, 1.2], foil: [4, 1.25], print: [6, 1.25], retro: [7, 1.7] }[style] || kit.icon;
      for (let i = 0; i < n; i++) {
        const art = trail.drop(k * 2, i);
        const w = art.width / art.k - EDGE * 2;
        const h = art.height / art.k - EDGE * 2;
        const x = 3 + ((i + 0.5) / n) * (size.w - 6);
        const y = trail.high ? 3 + ((i * 7) % 11) / 10 * (size.h - 8) : size.h - 3 - h * scale / 2;
        put(style === 'manga' ? mx - (w * scale) / 2 + (i % 2) * 4 : x - (w * scale) / 2, (style === 'manga' ? 4 + i * 5.4 : y) - (h * scale) / 2 + (trail.high ? 1 : 0), scale, () => lay(g, art));
      }
    }
    c.k = k;
    return c;
  }

  // A small view of a scene, for picking one. It has to be painted bit by bit, so this returns
  // null until it's finished; ask again on the next frame.
  function sceneIcon(id, size) {
    const k = 4;
    const body = Styles.BODIES[id];
    const c = Sprites.canvas(size.w * k, size.h * k);
    const g = c.getContext('2d');
    const fit = size.h / 49;
    g.setTransform(k * fit, 0, 0, k * fit, (size.w / 2) * k, (size.h - 0.6) * k);
    if (!Styles.set(g, body, { time: 5, speed: 0, v: 40, dist: 40 }, 2, Items.ITEMS[id].name)) return null;
    c.k = k;
    return c;
  }

  Object.assign(Styles, { KITS, kitOf: styleOf, trailBit, partIcon, sceneIcon });
})();
