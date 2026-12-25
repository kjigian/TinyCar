// Scenery for the stained glass cars: a leaded window with the sun behind it, one picture per car.
// Same rules as the scenes in moreskins.js: 0,0 is the road under the middle of the car, y goes up to -44.
(() => {
  const { P, oval, inside, hash, wrap, scenery, TAU, at } = Styles.tools;
  const { STYLES, BODIES, baked, lay } = Styles;
  const { pane, lead, cut, poly, round, glaze, css, shade, hex, LEAD } = Styles.glass;

  // ---------- pieces ----------
  // Sky in rays around a sun or a moon. color(i, ring) picks each pane.
  const sky = (id, k, [cx, cy], cuts, rings, color, core) => baked(`leaded.sky.${id}`, 72, 44, k, (c) => {
    c.translate(36, 44);
    const panes = [];
    for (let i = 0; i < cuts; i++) {
      const [a, b] = [(i / cuts) * TAU + 0.1, ((i + 1) / cuts) * TAU + 0.1];
      for (let r = 0; r + 1 < rings.length; r++) {
        const [r0, r1] = [rings[r] * (r ? 0.92 + hash(i, r) * 0.18 : 1), rings[r + 1] * (0.92 + hash(i, r + 1) * 0.18)];
        const spot = (t, q) => [cx + Math.cos(t) * q, cy + Math.sin(t) * q];
        const q = poly([spot(a, r0), spot((a + b) / 2, r0), spot(b, r0), spot(b, r1), spot((a + b) / 2, r1), spot(a, r1)], color(i, r));
        if (q.at[0] + q.r < -38 || q.at[0] - q.r > 38 || q.at[1] - q.r > 2 || q.at[1] + q.r < -46) continue;
        panes.push(q);
      }
    }
    for (const q of core || []) panes.push(q);
    inside(c, P('M-36 -44H36V0H-36Z'), () => {
      glaze(c, panes, { wide: 0.5 });
    });
  });
  const putSky = (g, img) => at(g, -36, -44, () => lay(g, img));
  // A strip of land or water, cut into uneven panes. top(x) is its height at x.
  const strip = (id, k, w, h, top, colors, step = 6) => baked(`leaded.strip.${id}`, w, h, k, (c) => {
    const panes = [];
    for (let x = 0, i = 0; x < w; x += step, i++) {
      const [x0, x1] = [x, Math.min(w, x + step)];
      const mid = (h + top((x0 + x1) / 2)) / 2 + (hash(i, 3) - 0.5) * 2;
      const lean = (hash(i, 5) - 0.5) * 2.4;
      panes.push(poly([[x0, top(x0)], [(x0 + x1) / 2, top((x0 + x1) / 2)], [x1, top(x1)], [x1, mid], [x0, mid]], colors[i % colors.length]));
      panes.push(poly([[x0, mid], [x1, mid], [Math.min(w, x1 + lean), h], [Math.max(0, x0 + lean), h]], colors[(i + 1 + (i % 3)) % colors.length]));
    }
    glaze(c, panes, { wide: 0.5 });
  });
  // The same strip over and over. Its top has to be the same at both ends.
  const roll = (g, img, w, y, offset) => {
    for (let x = -36 - wrap(offset, w); x < 37; x += w) at(g, x, y, () => lay(g, img));
  };
  const thing = (k, id, w, h, draw) => baked(`leaded.thing.${id}`, w, h, k, draw);
  const shine = (g, x, y, r, color, a) => {
    const lit = g.createRadialGradient(x, y, 0, x, y, r);
    lit.addColorStop(0, css(shade(color, 1.4), a));
    lit.addColorStop(1, css(hex(color), 0));
    g.fillStyle = lit;
    g.fill(oval(x, y, r));
  };

  // ---------- the window ----------
  STYLES.leaded.set = (g, s, k, name, { draw }) => {
    const hole = P('M-34.6 -42.4H34.6V-0.6H-34.6Z');
    g.save();
    g.beginPath();
    g.rect(-38, -46.4, 76, 46.8);
    g.fillStyle = '#17161f';
    g.fill();
    g.restore();
    inside(g, hole, () => {
      draw(g, s, k);
      // The sun moves, so the window is never lit the same way twice.
      const x = Math.sin(s.time * 0.22) * 34;
      const lit = g.createLinearGradient(x - 26, -44, x + 14, 0);
      lit.addColorStop(0, 'rgba(255, 250, 220, 0)');
      lit.addColorStop(0.5, `rgba(255, 250, 220, ${0.2 + 0.07 * Math.sin(s.time * 0.9)})`);
      lit.addColorStop(1, 'rgba(255, 250, 220, 0)');
      g.fillStyle = lit;
      g.fillRect(-36, -44, 72, 44);
    });
    const frame = baked('leaded.frame', 76, 47, k, (c) => {
      c.translate(38, 46.4);
      const panes = [];
      const colors = ['#d3202f', '#1c55c4', '#d3202f', '#12924f'];
      for (let i = 0; i < 23; i++) for (const y of [-46, -0.6]) panes.push(cut(`M${-34.5 + i * 3} ${y}H${-31.5 + i * 3}V${y + (y < -40 ? 3 : 0.9)}H${-34.5 + i * 3}Z`, i % 2 ? '#ffd45a' : colors[(i / 2) % 4]));
      for (let i = 0; i < 14; i++) for (const x of [-37.6, 34.6]) panes.push(cut(`M${x} ${-42.8 + i * 3.02}H${x + 3}V${-39.78 + i * 3.02}H${x}Z`, i % 2 ? '#ffd45a' : colors[(i / 2) % 4]));
      glaze(c, panes, { wide: 0.45 });
      for (const [x, y] of [[-36.1, -44.5], [36.1, -44.5]]) glaze(c, [round(x, y, 1.9, 1.9, '#7a2bb0'), round(x, y, 0.9, 0.9, '#ffd45a')], { wide: 0.5, soft: false });
      lead(c, P('M-34.6 -42.8H34.6V-0.4H-34.6Z'), 1.1);
      lead(c, P('M-37.8 -46.2H37.8V0.2H-37.8Z'), 1.3);
    });
    at(g, -38, -46.4, () => lay(g, frame));
    // Who paid for the window, on a ribbon.
    const label = baked(`leaded.label.${name}`, 44, 7, k, (c) => {
      c.font = 'bold 3.3px "Old English Text MT", Georgia, "Times New Roman", serif';
      const w = Math.min(34, c.measureText(name).width + 5);
      const [a, b] = [22 - w / 2, 22 + w / 2];
      glaze(c, [cut(`M${a - 3.4} 2H${a + 1}V6.6H${a - 3.4}L${a - 1.8} 4.3Z`, '#c89a4a'), cut(`M${b + 3.4} 2H${b - 1}V6.6H${b + 3.4}L${b + 1.8} 4.3Z`, '#c89a4a'), cut(`M${a} 0.8H${b}V5.8H${a}Z`, '#fff0c8')], { wide: 0.5, soft: false });
      c.fillStyle = LEAD;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(name, 22, 3.4, 33);
    });
    at(g, -22, -46.6, () => lay(g, label));
  };

  // ---------- one picture each ----------
  // Rose Window: morning in the valley.
  BODIES['body.rosewindow'].scene = {
    draw(g, s, k) {
      putSky(g, sky('valley', k, [14, -27], 20, [5, 13, 24, 40, 62], (i, r) => [['#ffd45a', '#ffe58a'], ['#f2a516', '#ffc24a'], ['#8fd0f0', '#b8e4f4'], ['#3f8fe0', '#5aa8ea']][r][i % 2], [round(14, -27, 5, 5, '#fff3b8')]));
      shine(g, 14, -27, 22, '#ffd45a', 0.35 + 0.1 * Math.sin(s.time));
      roll(g, strip('far', k, 60, 20, (x) => 6 + Math.sin((x / 60) * TAU) * 4, ['#7a6ac0', '#9a86d0', '#6a78c8'], 6.7), 60, -22, s.dist * 0.15);
      roll(g, strip('mid', k, 48, 16, (x) => 4 + Math.cos((x / 48) * TAU) * 2.6, ['#2f9a4a', '#5cb04a', '#8fc23a', '#3aa860'], 5.4), 48, -15, s.dist * 0.4);
      const cypress = thing(k, 'cypress', 8, 24, (c) => glaze(c, [cut('M4 0Q0.4 8 1 17L4 17Z', '#0f6a3a'), cut('M4 0Q7.6 8 7 17L4 17Z', '#1f8f4a'), cut('M3.2 17H4.8V24H3.2Z', '#8a5a1e')], { wide: 0.55 }));
      scenery(g, s.dist * 0.6, 96, 4, (x, i) => at(g, x - 4, -27 + (i % 2) * 3, () => lay(g, cypress)));
      roll(g, strip('river', k, 44, 6, () => 0.4, ['#1c55c4', '#0f9cb8', '#3f8fe0', '#2f6fe0'], 7.4), 44, -6, s.dist * 0.8);
      flowers(g, s, k, ['#d3202f', '#f2a516', '#c42a88']);
    },
  };
  function flowers(g, s, k, colors, rate = 1) {
    scenery(g, s.dist * rate, 84, 9, (x, i) => {
      const c = colors[i % colors.length];
      const img = thing(k, `tulip.${c}`, 8, 13, (q) => glaze(q, [
        cut('M3.6 6H4.4V13H3.6Z', '#12924f'), cut('M4 12.6Q0.4 11 0.6 6.6Q3.6 8.6 4 12.6Z', '#2fae5a'), cut('M4 12.6Q7.6 11 7.4 7.6Q4.6 9 4 12.6Z', '#8fc23a'),
        cut('M1.4 0.8L4 2.6L4 6.6Q0.8 6.4 1.4 0.8Z', c), cut('M6.6 0.8L4 2.6L4 6.6Q7.2 6.4 6.6 0.8Z', c), cut('M4 0L5.4 2L4 6.6L2.6 2Z', '#ffd45a'),
      ], { wide: 0.42 }));
      at(g, x, 0, () => {
        g.rotate(Math.sin(s.time * 1.4 + i) * 0.06 - s.speed * 0.14);
        g.translate(-4, -11 - (i % 3) * 1.2);
        lay(g, img);
      });
    });
  }

  // Peacock: a palace terrace, all gold, with wisteria.
  BODIES['body.peacock'].scene = {
    draw(g, s, k) {
      putSky(g, sky('palace', k, [0, -8], 22, [9, 20, 33, 52], (i, r) => [['#ffe58a', '#ffd45a'], ['#ffc24a', '#f2a516'], ['#f0862a', '#e8622a']][r][i % 2], [round(0, -8, 9, 9, '#fff3b8')]));
      const arch = thing(k, 'arch', 24, 40, (c) => {
        const [out, hole] = [P('M0 40V10Q1 1 12 0Q23 1 24 10V40Z'), P('M4 40V13Q6 5 12 3.6Q18 5 20 13V40Z')];
        const solid = new Path2D(out);
        solid.addPath(hole);
        const panes = [];
        for (let r = 0; r < 9; r++) for (let q = 0; q < 5; q++) panes.push(cut(`M${-1 + q * 6 - (r % 2) * 3} ${-1 + r * 4.7}H${5 + q * 6 - (r % 2) * 3}V${3.7 + r * 4.7}H${-1 + q * 6 - (r % 2) * 3}Z`, ['#fff0d8', '#f4d8b8', '#e8c8d8'][Math.floor(hash(q, r + 7) * 3)]));
        glaze(c, panes, { shape: solid, rule: 'evenodd', wide: 0.4, rim: 0.95 });
      });
      scenery(g, s.dist * 0.35, 108, 4, (x) => at(g, x - 12, -36, () => lay(g, arch)));
      const bush = strip('hedge', k, 40, 10, (x) => 2 + Math.abs(Math.sin((x / 40) * TAU)) * -1.6 + 1, ['#12924f', '#0f6a3a', '#2fae5a', '#1f8f4a'], 4.5);
      roll(g, bush, 40, -9.4, s.dist * 0.7);
      // Wisteria from above.
      scenery(g, s.dist * 0.9, 90, 8, (x, i) => {
        const n = 4 + (i % 3) * 2;
        const vine = thing(k, `wisteria.${n}`, 8, 20, (c) => {
          const beads = [];
          for (let r = 0; r < n; r++) for (const d of r === n - 1 ? [0] : [-1, 1]) beads.push(round(4 + d * (2 - (r / n) * 1.1), 1.6 + r * 2, 1.5, 1.35, ['#7a2bb0', '#a85ad8', '#c89af0'][(r + (d > 0 ? 1 : 0)) % 3]));
          glaze(c, beads, { wide: 0.36 });
        });
        at(g, x, -43, () => {
          g.rotate(Math.sin(s.time * 1.2 + i * 1.3) * 0.08 + s.speed * 0.16);
          g.translate(-4, 0);
          lay(g, vine);
        });
      });
    },
  };

  // Cathedral: the old town under a very busy sky.
  BODIES['body.cathedral'].scene = {
    draw(g, s, k) {
      putSky(g, sky('town', k, [-18, -31], 18, [4.6, 10, 18, 30, 46, 70], (i, r) => [['#8fb0f0', '#6a90e8'], ['#3f6fe0', '#2f55c4'], ['#2a3fa8', '#3a50c0'], ['#221f7a', '#2f2a90'], ['#1a1560', '#241c70']][r][i % 2], [round(-18, -31, 4.6, 4.6, '#fff3c8'), round(-16.6, -32, 3.4, 3.4, '#ffe08a')]));
      const star = thing(k, 'star', 7, 7, (c) => {
        const pts = Array.from({ length: 8 }, (_, i) => [3.5 + Math.cos((i / 8) * TAU - Math.PI / 2) * (i % 2 ? 1.2 : 3.3), 3.5 + Math.sin((i / 8) * TAU - Math.PI / 2) * (i % 2 ? 1.2 : 3.3)]);
        glaze(c, [poly(pts, '#ffd45a')], { wide: 0.4, soft: false });
      });
      for (let i = 0; i < 9; i++) {
        const [x, y] = [-32 + wrap(i * 23.7 - s.dist * 0.04, 68), -39 + hash(i, 8) * 17];
        shine(g, x, y, 5, '#ffd45a', 0.3 + 0.3 * Math.sin(s.time * 2.2 + i * 1.9));
        at(g, x, y, () => { const z = 0.5 + hash(i, 9) * 0.5; g.scale(z, z); g.translate(-3.5, -3.5); lay(g, star); });
      }
      const house = (n) => thing(k, `house.${n}`, 16, 28, (c) => {
        const tall = [16, 20, 13, 18][n];
        const [wall, roof] = [['#c4623a', '#7a2bb0'], ['#3f8f9a', '#b0243a'], ['#d8a04a', '#1c55c4'], ['#8f6ac0', '#c4623a']][n];
        const y = 28 - tall;
        const panes = [cut(`M1 ${y}H15V${y + tall / 2}H1Z`, wall), cut(`M1 ${y + tall / 2}H15V28H1Z`, wall), cut(`M-0.4 ${y}L8 ${y - 7}L8 ${y}Z`, roof), cut(`M8 ${y - 7}L16.4 ${y}L8 ${y}Z`, roof)];
        for (const [wx, wy] of [[3, 2.4], [9.6, 2.4], [3, 8.4], [9.6, 8.4]]) panes.push(cut(`M${wx} ${y + wy}H${wx + 3.4}V${y + wy + 3.8}H${wx}Z`, hash(n, wx + wy) > 0.3 ? '#ffd45a' : '#2a3fa8'));
        glaze(c, panes, { wide: 0.5 });
      });
      scenery(g, s.dist * 0.3, 100, 7, (x, i) => at(g, x - 8, -31 + (i % 2) * 1.6, () => lay(g, house((i * 3 + 1) % 4))));
      scenery(g, s.dist * 0.65, 102, 5, (x, i) => at(g, x - 8, -25.6, () => lay(g, house(i % 4))));
      roll(g, strip('cobbles', k, 40, 5, () => 0.4, ['#6a62a8', '#8f86c8', '#4a4488', '#7a72b8'], 4.5), 40, -4.6, s.dist);
    },
  };

  // Carousel: the fair at dusk.
  BODIES['body.glasscarousel'].scene = {
    draw(g, s, k) {
      putSky(g, sky('fair', k, [0, 4], 20, [14, 26, 37, 54], (i, r) => [['#ff9a5a', '#ffb87a'], ['#e0588a', '#d0407a'], ['#6a2f9a', '#7a3fb0']][r][i % 2]));
      // The big wheel turns whether you're moving or not.
      const wx = 38 - wrap(s.dist * 0.18 + 54, 112);
      const bigWheel = thing(k, 'bigwheel', 32, 32, (c) => {
        c.translate(16, 16);
        for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; lead(c, P(`M0 0L${Math.cos(a) * 14} ${Math.sin(a) * 14}`), 0.6); }
        lead(c, oval(0, 0, 14), 1.1);
        lead(c, oval(0, 0, 9), 0.6);
        glaze(c, [round(0, 0, 2.4, 2.4, '#ffd45a')], { wide: 0.5, soft: false });
      });
      lead(g, P(`M${wx} -26L${wx - 8} 0M${wx} -26L${wx + 8} 0`), 1.3);
      at(g, wx, -26, () => { g.rotate(s.time * 0.2); g.translate(-16, -16); lay(g, bigWheel); });
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU + s.time * 0.2;
        const c = ['#d3202f', '#ffd45a', '#0f9cb8', '#8fc23a'][i % 4];
        at(g, wx + Math.cos(a) * 14, -26 + Math.sin(a) * 14, () => { shine(g, 0, 1.6, 4, c, 0.4); at(g, -2, 0, () => lay(g, thing(k, `cabin.${c}`, 4, 4, (q) => glaze(q, [cut('M0 1.6Q2 -0.6 4 1.6L3.4 4H0.6Z', c)], { wide: 0.45, soft: false })))); });
      }
      const tent = (n) => thing(k, `tent.${n}`, 24, 26, (c) => {
        const [a, b] = [['#d3202f', '#fff2dc'], ['#1c55c4', '#ffd45a'], ['#12924f', '#fff2dc']][n];
        const panes = [];
        for (let i = 0; i < 6; i++) {
          const [x0, x1] = [1 + i * 3.67, 4.67 + i * 3.67];
          panes.push(cut(`M12 1L${x1} 12H${x0}Z`, i % 2 ? a : b), cut(`M${x0} 12H${x1}V26H${x0}Z`, i % 2 ? b : a));
        }
        glaze(c, panes, { wide: 0.48 });
        glaze(c, [cut('M10 26V19Q12 16.6 14 19V26Z', '#5a1f4a')], { wide: 0.5, soft: false });
      });
      scenery(g, s.dist * 0.5, 108, 4, (x, i) => at(g, x - 12, -25.4, () => lay(g, tent(i % 3))));
      // String lights, always a little further along.
      for (let n = 0; n < 4; n++) {
        const x = -58 + n * 34 - wrap(s.dist * 0.9, 34) + 24;
        lead(g, P(`M${x} -40Q${x + 17} -30 ${x + 34} -40`), 0.4);
        for (let i = 1; i < 8; i++) {
          const q = i / 8;
          const [bx, by] = [x + 34 * q, -40 + 20 * q * (1 - q) + 0.9];
          const c = ['#ffd45a', '#d3202f', '#8fc23a', '#0f9cb8'][i % 4];
          shine(g, bx, by, 2.8, c, Math.sin(s.time * 3 + i * 2 + n) > 0 ? 0.8 : 0.3);
          pane(g, oval(bx, by, 0.8), c, [bx, by], 0.8, k, 1);
          lead(g, oval(bx, by, 0.8), 0.25);
        }
      }
      roll(g, strip('boards', k, 42, 4, () => 0.4, ['#a8662a', '#c4823a', '#8a4a2a'], 6), 42, -3.8, s.dist);
    },
  };

  // Lamp: a garden at night, and everything in it that likes a light.
  BODIES['body.lamp'].scene = {
    draw(g, s, k) {
      putSky(g, sky('garden', k, [20, -31], 16, [5, 12, 22, 36, 64], (i, r) => [['#5a9ab0', '#7ab4c0'], ['#2f7a9a', '#246a8a'], ['#1f4f7a', '#285a88'], ['#1c3a66', '#23446f']][r][i % 2], [round(20, -31, 5, 5, '#fff3d0')]));
      shine(g, 20, -31, 17, '#fff0c0', 0.3);
      const willow = thing(k, 'willow', 26, 40, (c) => {
        const panes = [cut('M11.6 12L14.4 12L15.6 40H10.4Z', '#7a4a2a')];
        for (let i = 0; i < 9; i++) {
          const x = 1 + i * 3;
          const drop = 20 + hash(i, 4) * 12;
          panes.push(cut(`M13 1Q${x - 2} ${3 + Math.abs(i - 4)} ${x - 1.4} ${drop}L${x + 0.6} ${drop + 2.4}Q${x + 2.6} ${6 + Math.abs(i - 4)} 13 1Z`, ['#12924f', '#2fae5a', '#8fc23a', '#1f7f5a'][i % 4]));
        }
        glaze(c, panes, { wide: 0.5 });
      });
      scenery(g, s.dist * 0.35, 112, 2, (x) => at(g, x - 13, -40, () => lay(g, willow)));
      roll(g, strip('lawn', k, 46, 12, (x) => 2.6 + Math.sin((x / 46) * TAU) * 1.6, ['#0f6a4a', '#1f7f5a', '#12924f', '#0f5a5a'], 5.2), 46, -11.4, s.dist * 0.6);
      flowers(g, s, k, ['#f0662a', '#e0385a', '#ffd45a']);
      // Moths. They have opinions about the bulb.
      for (let i = 0; i < 5; i++) {
        const t = s.time * (0.5 + i * 0.09) + i * 2.3;
        const [x, y] = [Math.sin(t) * (15 + i * 4), -26 + Math.sin(t * 1.7 + i) * 10];
        const flap = 0.25 + 0.75 * Math.abs(Math.sin(s.time * 13 + i));
        const c = ['#fff0c8', '#ffd45a', '#8fe0f0', '#ffb8c8', '#c8f07a'][i];
        for (const d of [-1, 1]) at(g, x, y, () => {
          g.scale(d * flap, 1);
          lay(g, thing(k, `moth.${c}`, 5, 5, (q) => glaze(q, [cut('M0 2.4Q2 -0.8 4.6 0.4Q4.4 2.6 0 3Z', c), cut('M0 3Q3 2.6 3.2 4.8Q1 5.2 0 3.4Z', c)], { wide: 0.38, soft: false })));
        });
        lead(g, P(`M${x} ${y + 1.6}V${y + 4.4}`), 0.7);
      }
    },
  };

  // Turtle: the reef.
  const fishes = (k, a, b) => thing(k, `fish.${a}`, 12, 8, (c) => glaze(c, [
    cut('M3.4 4L0 0.8L0.6 4L0 7.2Z', b), cut('M3 4Q5 0.6 8 0.8L8 7.2Q5 7.4 3 4Z', a), cut('M8 0.8Q11 1.4 12 4Q11 6.6 8 7.2Z', b), round(9.8, 3.2, 0.6, 0.6, '#fff2c4'),
  ], { wide: 0.45, soft: false }));
  BODIES['body.glassturtle'].scene = {
    draw(g, s, k) {
      putSky(g, sky('reef', k, [-8, -52], 26, [6, 18, 29, 41, 60], (i, r) => [['#c8f4f0', '#a0ecec'], ['#5ad0d8', '#3fc0d0'], ['#1f9cc0', '#1488b4'], ['#0f6aa8', '#125a98']][r][i % 2]));
      for (let i = 0; i < 4; i++) { // shafts of light from the surface
        const x = -24 + i * 15 + Math.sin(s.time * 0.4 + i) * 4;
        const beam = g.createLinearGradient(0, -44, 0, -4);
        beam.addColorStop(0, `rgba(230, 255, 250, ${0.3 + 0.12 * Math.sin(s.time * 0.9 + i * 2)})`);
        beam.addColorStop(1, 'rgba(230, 255, 250, 0)');
        g.fillStyle = beam;
        g.fill(P(`M${x} -44H${x + 5}L${x + 15} -2H${x + 3}Z`));
      }
      [['#f2a516', '#d3202f'], ['#ffd45a', '#1c55c4'], ['#c42a88', '#ffd45a'], ['#8fc23a', '#7a2bb0']].forEach(([a, b], i) => {
        const x = -44 + wrap(s.time * (5 + i * 1.6) - s.dist * 0.35 + i * 27, 88);
        at(g, x, -36 + i * 6.4 + Math.sin(s.time * 1.6 + i * 2) * 1.6, () => lay(g, fishes(k, a, b)));
      });
      const coral = (n) => thing(k, `coral.${n}`, 18, 20, (c) => {
        const col = ['#e0385a', '#f0862a', '#a85ad8'][n];
        if (n === 1) return void glaze(c, Array.from({ length: 7 }, (_, i) => { const a = -Math.PI + ((i + 0.5) / 7) * Math.PI; const [p, q] = [a - 0.22, a + 0.22]; return poly([[9, 20], [9 + Math.cos(p) * 9, 18 + Math.sin(p) * 13], [9 + Math.cos(a) * 10, 18 + Math.sin(a) * 15], [9 + Math.cos(q) * 9, 18 + Math.sin(q) * 13]], i % 2 ? col : '#ffc24a'); }), { wide: 0.5 });
        glaze(c, [cut('M7 20L7.6 11L10.4 11L11 20Z', col), cut('M7.6 11L2 5Q1 2.4 3 2.4L9 8.6L10.4 11Z', col), cut('M10.4 11L9 8.6L10 1Q11.4 -0.4 12.4 1.4L12 8Z', col), cut('M10.4 11L12 8L16 4.4Q18 4.4 17 6.4L11 13Z', col), cut('M7.4 14L2.4 12Q1 13 2 14.6L7.2 17Z', col)], { wide: 0.5 });
      });
      scenery(g, s.dist * 0.65, 100, 6, (x, i) => at(g, x - 9, -19.6 + (i % 2) * 3, () => lay(g, coral(i % 3))));
      roll(g, strip('sand', k, 44, 6, (x) => 1.4 + Math.sin((x / 44) * TAU) * 0.8, ['#f2d08a', '#e8b85a', '#ffe0a0', '#d8a04a'], 5.6), 44, -5.4, s.dist);
      for (let i = 0; i < 9; i++) {
        const q = (s.time * (0.14 + (i % 3) * 0.05) + i / 9) % 1;
        const [x, y, r] = [-32 + wrap(i * 19 - s.dist * 0.4, 66) + Math.sin(s.time * 2 + i), -4 - q * 40, 0.8 + (i % 3) * 0.5];
        pane(g, oval(x, y, r), '#c8f4f4', [x, y], r, k, 0.55);
        lead(g, oval(x, y, r), 0.32);
      }
    },
  };

  // Sailboat: the harbor at sunset.
  BODIES['body.sailboat'].scene = {
    draw(g, s, k) {
      putSky(g, sky('harbor', k, [8, -13], 20, [7, 16, 27, 40, 60], (i, r) => [['#ffd45a', '#ffe58a'], ['#ffa83a', '#f28a24'], ['#e8583a', '#e0486a'], ['#8f3f9a', '#6a3aa0']][r][i % 2], [round(8, -13, 7, 7, '#fff3b8')]));
      shine(g, 8, -13, 24, '#ffb03a', 0.35 + 0.08 * Math.sin(s.time * 1.3));
      const light = thing(k, 'lighthouse', 14, 34, (c) => glaze(c, [
        cut('M3.6 12H10.4L10.9 17H3.1Z', '#fff2dc'), cut('M3.1 17H10.9L11.4 22H2.6Z', '#d3202f'), cut('M2.6 22H11.4L12 27H2Z', '#fff2dc'), cut('M2 27H12L12.6 34H1.4Z', '#d3202f'),
        cut('M4 6H10V12H4Z', '#ffe066'), cut('M3 6L7 1.4L11 6Z', '#1c55c4'),
      ], { wide: 0.55 }));
      const lx = 44 - wrap(s.dist * 0.2 + 20, 104);
      const a = s.time * 0.9;
      const [sweep, far] = [Math.cos(a), Math.abs(Math.cos(a)) * 46];
      const beam = g.createLinearGradient(lx, 0, lx + Math.sign(sweep) * far, 0);
      beam.addColorStop(0, 'rgba(255, 244, 180, 0.75)');
      beam.addColorStop(1, 'rgba(255, 244, 180, 0)');
      g.fillStyle = beam;
      g.fill(P(`M${lx} -32L${lx + Math.sign(sweep) * far} -38V-24L${lx} -30Z`));
      at(g, lx - 7, -40, () => lay(g, light));
      const wave = (n, colors) => strip(`sea.${n}`, k, 40, 12, (x) => 2.4 + Math.sin((x / 20) * TAU) * 1.5, colors, 3.4);
      roll(g, wave(0, ['#7a4aa8', '#a0508f', '#5a4ab0']), 40, -14 + Math.sin(s.time) * 0.5, s.dist * 0.3 + s.time * 1.5);
      const sloop = thing(k, 'sloop', 13, 15, (c) => glaze(c, [cut('M6 0V10H0.6Z', '#fff2dc'), cut('M7 1.6L12 10H7Z', '#f2a516'), cut('M0 11H13L11 15H2Z', '#7a1a3a')], { wide: 0.5 }));
      scenery(g, s.dist * 0.45 + s.time, 106, 2, (x, i) => at(g, x, -9, () => { g.rotate(Math.sin(s.time * 1.5 + i * 2) * 0.09); g.translate(-6.5, -13.6); lay(g, sloop); }));
      roll(g, wave(1, ['#1c55c4', '#2f6fe0', '#0f9cb8']), 40, -9 + Math.sin(s.time * 1.2 + 1) * 0.7, s.dist * 0.65 + s.time * 3);
      roll(g, wave(2, ['#0f6aa8', '#0f9cb8', '#1c55c4', '#5ad0d8']), 40, -5 + Math.sin(s.time * 1.5 + 2) * 0.7, s.dist + s.time * 5);
      for (let i = 0; i < 3; i++) { // gulls
        const [x, y, f] = [-34 + wrap(i * 27 + s.time * 3 - s.dist * 0.25, 70), -36 + i * 3 + Math.sin(s.time + i) * 1.4, Math.sin(s.time * 5 + i * 2) * 1.3];
        const p = P(`M${x - 3.6} ${y - f}Q${x - 1.4} ${y - 1.4} ${x} ${y}Q${x + 1.4} ${y - 1.4} ${x + 3.6} ${y - f}Q${x + 1.4} ${y + 0.2} ${x} ${y + 1.1}Q${x - 1.4} ${y + 0.2} ${x - 3.6} ${y - f}Z`);
        pane(g, p, '#fff2dc', [x, y], 3, k, 1);
        lead(g, p, 0.35);
      }
    },
  };

  // Koi: a pond, seen from inside it.
  BODIES['body.koi'].scene = {
    draw(g, s, k) {
      putSky(g, sky('pond', k, [10, -24], 18, [7, 15, 25, 37, 58], (i, r) => [['#a8e8d8', '#c8f4e0'], ['#4fc0b0', '#3aa8a0'], ['#1f8a90', '#177a88'], ['#0f5f78', '#124f70']][r][i % 2], [round(10, -24, 7, 7, '#eafce8')]));
      for (let i = 0; i < 4; i++) { // rings, wherever something touched the water
        const q = (s.time * 0.3 + i / 4) % 1;
        const [x, y] = [-26 + wrap(i * 31 - s.dist * 0.3, 60), -34 + (i % 3) * 10];
        g.lineWidth = 0.6;
        g.strokeStyle = `rgba(230, 255, 245, ${0.75 * (1 - q)})`;
        g.stroke(oval(x, y, 2 + q * 11, 0.8 + q * 4.4));
      }
      const pad = (n) => thing(k, `pad.${n}`, 24, 12, (c) => {
        const [rx, ry] = [11.4, 5.4];
        const list = [];
        for (let i = 0; i < 8; i++) {
          const [a, b] = [0.35 + (i / 8) * (TAU - 0.7), 0.35 + ((i + 1) / 8) * (TAU - 0.7)];
          list.push(poly([[12, 6], [12 + Math.cos(a) * rx, 6 + Math.sin(a) * ry], [12 + Math.cos((a + b) / 2) * rx * 1.03, 6 + Math.sin((a + b) / 2) * ry * 1.03], [12 + Math.cos(b) * rx, 6 + Math.sin(b) * ry]], ['#2fae5a', '#8fc23a', '#12924f', '#5cb04a'][(i + n) % 4]));
        }
        glaze(c, list, { wide: 0.48 });
        if (n) glaze(c, [[-1, 4.4], [1, 4.4], [-0.5, 2.6], [0.5, 2.6], [0, 0]].map(([d, w], i) => cut(`M12 6Q${12 + d * w - 1.8} ${3 - (i > 1 ? 2 : 0)} ${12 + d * w} ${i > 1 ? -2.4 : 0.6}Q${12 + d * w + 1.8} ${3 - (i > 1 ? 2 : 0)} 12 6Z`, ['#ffb8d0', '#ffb8d0', '#ff8ab0', '#ff8ab0', '#fff0f4'][i])), { wide: 0.42 });
      });
      scenery(g, s.dist * 0.3, 104, 4, (x, i) => at(g, x - 9, -39 + (i % 3) * 7 + Math.sin(s.time + i) * 0.5, () => { g.scale(0.72, 0.72); lay(g, pad(i % 2)); }));
      [['#f58a24', '#fff2dc'], ['#fff2dc', '#e8401f']].forEach(([a, b], i) => {
        const x = -44 + wrap(s.time * (4 + i * 2.4) - s.dist * 0.4 + i * 40, 88);
        at(g, x, -21 + i * 7 + Math.sin(s.time * 1.3 + i * 3) * 2, () => lay(g, fishes(k, a, b)));
      });
      const reed = thing(k, 'reed', 10, 26, (c) => glaze(c, [cut('M4.6 6H5.4V26H4.6Z', '#5cb04a'), cut('M3.6 2Q5 -0.6 6.4 2V8.6Q5 10 3.6 8.6Z', '#8a4a2a'), cut('M4.8 26Q0.6 18 0.4 9Q3.8 16 4.8 26Z', '#2fae5a'), cut('M5.2 26Q9.4 20 9.6 12Q6.4 18 5.2 26Z', '#8fc23a')], { wide: 0.45 }));
      scenery(g, s.dist * 0.7, 98, 6, (x, i) => at(g, x, 0, () => { g.rotate(Math.sin(s.time * 1.1 + i * 1.7) * 0.05 - s.speed * 0.1); g.translate(-5, -24 + (i % 3) * 3); lay(g, reed); }));
      scenery(g, s.dist, 94, 4, (x, i) => at(g, x - 12, -8.6 + (i % 2) * 1.4, () => lay(g, pad((i + 1) % 2))));
    },
  };
})();
