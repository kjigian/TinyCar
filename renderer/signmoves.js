// Signature moves for the neon cars.
(() => {
  const { stage, bit, ease, between, pop, hold, mix, fine, backdrop, reset, cue, spill, put, along, room, hash, wrap, TAU, at, oval, P, baked } = Showtime;
  const { cut, tube, board, words, bulbs, PIN, PINK, BLUE, GREEN, YELLOW, RED, ORANGE, WHITE, PURPLE, MINT } = Styles.sign;
  const { alpha } = Workshop;
  const ALL = [PINK, BLUE, GREEN, YELLOW, ORANGE, PURPLE, MINT];
  const big = (v, id, w, h, draw) => cut(`big.${id}`, w, h, fine(v), draw);
  const spark = (k, i) => baked(`sign.spark.${i % 7}`, 5, 5, k, (c) => { c.translate(2.5, 2.5); const a = (i % 7) * 0.9; tube(c, `M${-Math.cos(a) * 1.6} ${-Math.sin(a) * 1.6}L${Math.cos(a) * 1.6} ${Math.sin(a) * 1.6}`, ALL[i % 7], 1, 0.6); });
  const dark = (g, v, on, colors = ['#0b0916', '#1a1230', '#3a1c4a']) => backdrop(g, v, on, colors, () => { for (let i = 0; i < v.W / 5; i++) { g.fillStyle = `rgba(255, 255, 255, ${0.2 + hash(i, 1) * 0.6})`; g.fill(oval(hash(i, 2) * v.W, hash(i, 3) * v.H * 0.6, 0.14 + hash(i, 4) * 0.22)); } });
  const on = (t, when, off = 1e9) => { if (t < when || t > off) return 0; const q = (t - when) / 0.3; return q > 1 ? 1 : [1, 0, 0.6, 0, 1, 0.3][Math.floor(q * 6)]; };
  const wet = (g, v, a, colors) => { colors.forEach((c, i) => { const x = ((i + 0.5) / colors.length) * v.W; g.fillStyle = alpha(c, 0.3 * a); g.fill(oval(x, v.H - 1, v.W / colors.length / 2, 2.4)); }); };

  Object.assign(Moves, {
    'body.bowling': {
      length: 7.4, start: reset, hit: 3.6,
      step(car, t, dt, pose) {
        stage(car, (g, v) => { const R = room(v, 96, 0.3); const back = ease(between(t, 0.9, 1.7)); const roll = between(t, 2.1, this.hit); const past = between(t, this.hit, 4.6); const home = ease(between(t, 5.4, 6.6)); pose.dx = mix(mix(0, -R * 0.8, back) + roll * roll * R * 1.5 + Math.sin(past * Math.PI * 0.5) * 26, 0, home); pose.spin = Math.sin(t * 24) * 0.03 * roll - back * 0.06 * (1 - roll); });
        cue(car, t, this.hit, (g, v) => { const x = v.cx + room(v, 96, 0.3); for (let i = 0; i < 10; i++) bit(car, v, x + 14 + (i % 4) * 7 - 12, v.H - 16, { vx: 60 + Math.random() * 220, vy: 120 + Math.random() * 210, fall: 330, life: 1.8, spin: 5, front: true, art: baked(`sign.pin.${i % 4}`, 20, 20, v.unit, (c) => { c.translate(10, 10); c.rotate(i * 1.7); c.translate(0, 8); board(c, PIN, 0.6); tube(c, PIN, WHITE, 1, 0.7); tube(c, 'M-1 -11H1M-1 -9.8H1', RED, 1, 0.45); }) }); spill(car, v, x + 20, v.H - 18, 26, 200, spark); });
      },
      under(car, t) {
        stage(car, (g, v) => {
          const a = hold(t, 0.4, 7.4, 0.6); dark(g, v, a, ['#120c24', '#22163e', '#4a2a5a']); g.globalAlpha = a;
          for (let i = 0; i < v.W / 34; i++) { const lit = (i + Math.floor(t * 4)) % 3 === 0 && t > this.hit ? 1 : 0.6; tube(g, `M${i * 34 + 4} 3H${i * 34 + 30}V13H${i * 34 + 4}Z`, ALL[i % 7], lit, 0.5); words(g, ['X', '9 /', 'X', '7 2', 'X X'][i % 5], i * 34 + 17, 8, 5.4, ALL[(i + 3) % 7], { w: 0.5, on: () => lit }); }
          g.fillStyle = '#7a4e2a'; g.fillRect(0, v.H - 5, v.W, 6); g.fillStyle = 'rgba(255, 63, 158, 0.25)'; g.fillRect(0, v.H - 5, v.W, 6); tube(g, `M0 ${v.H - 5}H${v.W}`, PURPLE, 1, 0.6);
          const x = v.cx + room(v, 96, 0.3) + 20; const n = pop(between(t, 0.8, 1.3));
          if (t < this.hit) for (let r = 0; r < 4; r++) for (let q = 0; q <= r; q++) at(g, x + r * 7, v.H - 3 - (q - r / 2) * 2.4 - 2, () => { g.scale(1.25 * n, 1.25 * n); board(g, PIN, 0.5); tube(g, PIN, WHITE, 1, 0.6); tube(g, 'M-1 -11H1M-1 -9.8H1', RED, 1, 0.42); });
          g.globalAlpha = 1;
        });
      },
      over(car, t) { stage(car, (g, v) => { if (t < this.hit) return; const q = t - this.hit; const f = Math.floor(q * 9); if (q < 0.25) { g.fillStyle = `rgba(255, 255, 255, ${0.6 - q * 2.4})`; g.fillRect(0, -12, v.W, v.H + 12); } if (t < 6.8) { const z = Math.min(20, v.H * 0.24); words(g, 'STRIKE', v.cx, v.H * 0.4, z, (i) => ALL[(i + f) % 7], { w: 1.3, squash: 1, gap: 2.6, on: (i) => (q > 0.15 + i * 0.09 && (q < 1.2 || f % 2 || q > 2) ? 1 : 0) }); for (let i = 0; i < 3; i++) at(g, v.cx - 24 + i * 24, v.H * 0.4 - z, () => tube(g, 'M-3 -3L3 3M3 -3L-3 3', RED, on(t, this.hit + 0.9 + i * 0.25), 1)); } }); },
    },

    'body.diner': {
      length: 8.6, start: reset,
      step(car, t, dt, pose) { pose.dy = hold(t, 0.6, 8, 0.7) * Math.abs(Math.sin(t * 5)) * 1; pose.sx = pose.sy = 1 + hold(t, 0.6, 8, 0.7) * Math.sin(t * 5) * 0.012; for (let i = 0; i < 14; i++) cue(car, t, 2.6 + i * 0.16, (g, v) => bit(car, v, v.cx - room(v, 70, 0.22) - 4 + Math.random() * 6, v.H - 10, { vx: (Math.random() - 0.5) * 90, vy: 70 + Math.random() * 60, fall: 260, life: 0.8, front: true, art: baked('sign.coffee', 4, 4, v.unit, (c) => { board(c, oval(2, 2, 0.6), 0.5); tube(c, oval(2, 2, 0.9), ORANGE, 1, 0.5); }) })); },
      under(car, t) {
        stage(car, (g, v) => {
          // One night, at the speed it feels like from the kitchen.
          const a = hold(t, 0.4, 8.6, 0.6); const q = between(t, 1, 7.4); const dawn = ease(between(q, 0.72, 1));
          backdrop(g, v, a, ['#0b0c20', '#1c2450', '#3a4a8a']); backdrop(g, v, a * dawn, ['#5a7ad0', '#ffb08a', '#ffe0a0']); g.globalAlpha = a * (1 - dawn); for (let i = 0; i < v.W / 5; i++) { g.fillStyle = '#ffffff'; g.fill(oval(wrap(hash(i, 2) * v.W - q * 120, v.W), hash(i, 3) * v.H * 0.6, 0.3)); }
          g.globalAlpha = a; const arc = (n) => { const m = Math.PI * (1.05 - n * 1.1); return [v.W / 2 + Math.cos(m) * v.W * 0.46, v.H * 0.96 - Math.sin(m) * v.H * 0.8]; }; const [mx, my] = arc(q / 0.8); board(g, oval(mx, my, 5), 1); tube(g, `M${mx + 2} ${my - 5}A5.4 5.4 0 1 0 ${mx + 2} ${my + 5}A4 4.6 0 1 1 ${mx + 2} ${my - 5}Z`, YELLOW, 1 - dawn, 0.8); if (dawn > 0.02) { const y = v.H - 6 - dawn * 14; g.fillStyle = '#ffd23a'; g.fill(oval(v.W * 0.86, y, 9)); for (let i = 0; i < 9; i++) { const m = Math.PI + (i / 8) * Math.PI; tube(g, `M${v.W * 0.86 + Math.cos(m) * 12} ${y + Math.sin(m) * 12}l${Math.cos(m) * 5} ${Math.sin(m) * 5}`, ORANGE, dawn, 0.8); } }
          const n = Math.floor(t * 5); along(v, 46, (x, i) => { const up = ease(between(t, 0.5 + (i % 5) * 0.1, 1.1 + (i % 5) * 0.1)); const h = 18 + hash(i, 2) * 14; g.fillStyle = dawn > 0.5 ? '#4a3a5a' : '#17142a'; g.fillRect(x, v.H - h * up, 34, h); for (let yy = 4; yy < h - 3; yy += 5) for (let xx = 3; xx < 30; xx += 6) if (hash(i * 9 + xx, yy + (n >> 2)) > 0.6 && dawn < 0.6) { g.fillStyle = '#ffd98a'; g.fillRect(x + xx, v.H - h * up + yy, 3, 2.6); } });
          // The clock, doing its best.
          at(g, v.cx + room(v, 76, 0.24), v.H * 0.36, () => { const z = pop(between(t, 0.8, 1.2)); g.scale(z, z); board(g, oval(0, 0, 11), 1.6); tube(g, oval(0, 0, 11), PINK, 1, 0.9); for (let i = 0; i < 12; i++) { const m = (i / 12) * TAU; tube(g, `M${Math.cos(m) * 8.6} ${Math.sin(m) * 8.6}L${Math.cos(m) * 9.4} ${Math.sin(m) * 9.4}`, WHITE, 1, 0.5); } const m = q * TAU * 7; tube(g, `M0 0L${Math.sin(m) * 7.4} ${-Math.cos(m) * 7.4}`, MINT, 1, 0.6); const h = q * TAU * 0.62 + 5.4; tube(g, `M0 0L${Math.sin(h) * 5} ${-Math.cos(h) * 5}`, YELLOW, 1, 0.8); });
          // The cup, being topped up. It has been full since eleven.
          at(g, v.cx - room(v, 70, 0.22), v.H - 4, () => { const z = 1.5 * pop(between(t, 1.2, 1.6)); g.scale(z, z); const c = 'M-9 -15H9C9 -5 6 -1 0 -1C-6 -1 -9 -5 -9 -15ZM9 -12C15 -13 14 -4 7 -6'; board(g, c, 1.3); tube(g, c, WHITE, 1, 0.9); const full = between(t, 2, 2.9); tube(g, `M${-7.6} ${-3.4 - full * 9}H7.6`, ORANGE, 1, 0.7); if (t > 1.9 && t < 5) { tube(g, `M0 -34C${Math.sin(t * 20) * 0.6} -26 ${Math.sin(t * 17) * 0.6} -18 0 -12`, ORANGE, 1, 1.1); } });
          g.globalAlpha = 1;
        });
      },
      over(car, t) { stage(car, (g, v) => { if (t > 7 && t < 8.1) words(g, 'STILL OPEN', v.cx, v.H * 0.2, 9, PINK, { w: 0.95, squash: 1, gap: 2, on: (i) => on(t, 7 + i * 0.05) }); }); },
    },

    // ---------- lights on at the Hop Inn ----------
    'body.hopinn': {
      length: 12, start: reset,
      step(car, t, dt, pose) { pose.flash = null; if (t > 9.5 && t < 9.7) pose.dy = 2; cue(car, t, 9.5, (g, v) => spill(car, v, v.cx - 8, v.H - 34, 44, 240, spark)); },
      under(car, t) {
        stage(car, (g, v) => {
          const a = hold(t, 0.5, 12, 0.7); const off = t > 9.5 && t < 10.4; dark(g, v, a, ['#07060e', '#120c22', '#241234']); g.globalAlpha = a; const L = (when) => (off ? 0 : on(t, when));
          // The road gets switched on from this end to that one.
          const reach = between(t, 1, 4.4) * v.W * 0.56; along(v, 22, (x) => { if (Math.abs(x + 6 - v.cx) < reach) tube(g, `M${x} ${v.H - 1.6}H${x + 11}`, YELLOW, off ? 0 : 1, 0.7); });
          const spots = [[-1, 58, 'motel'], [1, 60, 'pool'], [-1, 112, 'palm'], [1, 112, 'cactus'], [-1, 150, 'eat'], [1, 156, 'ice'], [-1, 200, 'palm'], [1, 204, 'eat'], [-1, 250, 'pool'], [1, 250, 'palm']];
          spots.forEach(([d, away, kind], i) => { const x = v.cx + d * away; if (x < -30 || x > v.W + 30) return; const l = L(1.4 + i * 0.32); const y = v.H - 3; at(g, x, y, () => {
            if (kind === 'palm') { const p = 'M0 0C1 -10 2 -18 0 -26M0 -26C-6 -34 -12 -31 -14 -24M0 -26C-4 -36 -10 -38 -14 -34M0 -26C6 -34 12 -31 14 -24M0 -26C4 -36 10 -38 14 -34'; board(g, 'M0 0C1 -10 2 -18 0 -26', 1); tube(g, p, GREEN, l, 0.8); }
            else if (kind === 'cactus') { const p = 'M-3 0V-10H-7C-9 -10 -10 -12 -10 -14V-20M-3 -14V-28C-3 -32 3 -32 3 -28V-12H7C9 -12 10 -14 10 -16V-24M3 -16V0'; board(g, p, 0.8); tube(g, p, GREEN, l, 0.8); tube(g, oval(0, -33, 1.6), PINK, l, 0.6); }
            else { const [w1, w2, c1, c2] = { motel: ['MOTEL', '', PINK, BLUE], pool: ['POOL', '', BLUE, MINT], eat: ['EAT', '', RED, YELLOW], ice: ['ICE', '', WHITE, BLUE] }[kind]; const w = w1.length * 7 + 6; board(g, `M0 0V-18`, 0.8); board(g, `M${-w / 2} -18H${w / 2}V-34H${-w / 2}Z`, 1); tube(g, `M${-w / 2} -18H${w / 2}V-34H${-w / 2}Z`, c2, l, 0.7); words(g, w1, 0, -26, 9, c1, { on: (n) => (off ? 0 : on(t, 1.6 + i * 0.32 + n * 0.08)), w: 0.95, squash: 0.9 }); }
          }); });
          // A frog, in nine sheets of glass, hopping over the lot.
          if (t > 4.6 && t < 9.4 && !off) { const n = 9; const f = Math.floor((t - 4.6) * 7) % (n + 3); for (let i = 0; i < n; i++) { const x = v.cx + ((i + 0.5) / n - 0.5) * Math.min(v.W * 0.92, 300); const up = Math.abs(Math.sin((i / 3) * Math.PI)); at(g, x, 12 + (1 - up) * 15, () => { const lit = i === f ? 1 : 0; const d = up > 0.4 ? 'M-6 1C-5 -3 0 -5 3 -2C5 -6 9 -4 8 -1C9 2 6 4 3 3L8 8M-3 2L-9 7' : 'M-5 6C-6 1 -1 -1 2 1C3 -4 8 -4 8 0C9 3 7 6 4 6Z'; tube(g, d, GREEN, lit, 0.85); if (lit) { g.fillStyle = '#ffffff'; g.fill(oval(5.6, up > 0.4 ? -2 : -0.6, 0.7)); } }); } }
          if (!off) wet(g, v, a * between(t, 1.4, 4), [PINK, BLUE, YELLOW, GREEN, RED, MINT]); g.globalAlpha = 1;
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          // The letter. For one second, the letter.
          if (t > 7.6 && t < 9.5) { const q = between(t, 7.6, 9.5); const f = Math.floor(t * 18) % 2; const x = v.cx - v.wide / 2 + 25.6; const y = v.H - v.tall - 3; g.save(); g.globalAlpha = q > 0.4 || f ? 1 : 0.3; const r = 10 + q * 22; const f2 = g.createRadialGradient(x, y, 0, x, y, r); f2.addColorStop(0, alpha(YELLOW, 0.3 + q * 0.5)); f2.addColorStop(1, alpha(YELLOW, 0)); g.fillStyle = f2; g.fill(oval(x, y, r)); g.restore(); words(g, 'N', v.cx, v.H * 0.3, 20 * pop(between(t, 7.7, 8.1)) + 0.01, YELLOW, { w: 1.7, squash: 1, on: () => (q > 0.35 || f ? 1 : 0.2) }); }
          if (t > 9.5 && t < 9.8) { g.fillStyle = `rgba(255, 255, 230, ${1 - between(t, 9.5, 9.8)})`; g.fillRect(0, -12, v.W, v.H + 12); }
          if (t > 10.5 && t < 11.6) words(g, 'OH WELL', v.cx, v.H * 0.24, 8, PINK, { w: 0.9, squash: 1, gap: 2, on: (i) => on(t, 10.5 + i * 0.05) });
        });
      },
    },

    // ---------- the whole strip ----------
    'body.bighat': {
      length: 11.8, start: reset,
      step(car, t, dt, pose) {
        const up = ease(between(t, 3.4, 4.2)) * (1 - ease(between(t, 6.4, 7))); pose.dy = up * (15 + Math.sin(t * 3) * 3); pose.spin = up * Math.sin(t * 4) * 0.14; pose.dx = up * Math.sin(t * 2) * 6;
        for (let i = 0; i < 22; i++) cue(car, t, 8.6 + i * 0.09, (g, v) => { for (let q = 0; q < 3; q++) bit(car, v, v.cx + (Math.random() - 0.5) * 90, 4, { vx: (Math.random() - 0.5) * 120, vy: -10 + Math.random() * 60, fall: 230, life: 1.6, front: true, art: baked('sign.chip', 7, 7, v.unit, (c) => { board(c, oval(3.5, 3.5, 2), 0.7); tube(c, oval(3.5, 3.5, 2.3), YELLOW, 1, 0.65); tube(c, 'M3.5 2.4V4.6', YELLOW, 1, 0.5); }) }); });
      },
      under(car, t) {
        stage(car, (g, v) => {
          const a = hold(t, 0.5, 11.8, 0.7); dark(g, v, a, ['#150a26', '#4a1660', '#ff5a9a']); g.globalAlpha = a;
          for (let i = 0; i < 7; i++) at(g, ((i + 0.5) / 7) * v.W, v.H, () => { g.rotate(Math.sin(t * 1.1 + i * 1.9) * 0.5); g.fillStyle = 'rgba(255, 240, 200, 0.12)'; g.fill(P(`M-1 0L-9 ${-v.H * 1.5}H9L1 0Z`)); });
          along(v, 40, (x, i) => { const h = 20 + hash(i, 3) * 20; const up = ease(between(t, 0.4 + (i % 4) * 0.12, 1 + (i % 4) * 0.12)); const d = `M${x + 3} ${v.H}V${v.H - h * up}L${x + 18} ${v.H - h * up - (i % 2 ? 6 : 0)}L${x + 33} ${v.H - h * up}V${v.H}`; board(g, `${d}Z`, 0.6); tube(g, d, ALL[(((i % 7) + 7) % 7)], 1, 0.75); const n = Math.floor(t * 6); for (let y = 6; y < h - 4; y += 5) tube(g, `M${x + 8} ${v.H - h * up + y}H${x + 28}`, ALL[(((i + 2) % 7) + 7) % 7], (n + Math.floor(y / 5)) % 3 ? 0 : 1, 0.5); });
          // Him, but the size he feels.
          const z = Math.min(1.5, v.H / 38) * pop(between(t, 1.2, 1.8)) * (1 - ease(between(t, 10.6, 11.2))); if (z > 0.03) at(g, v.cx - room(v, 92, 0.29), v.H, () => { g.scale(z, z); board(g, 'M-14 0C-15 -8 -13 -13 -11 -15C-15 -17 -17 -19 -16 -21C-9 -20 -8 -31 -4 -32H4C8 -31 9 -20 16 -21C17 -19 15 -17 11 -15C13 -13 15 -8 14 0Z', 1.4); tube(g, 'M-16 -21C-9 -20 -8 -31 -4 -32H4C8 -31 9 -20 16 -21C12 -16 -12 -16 -16 -21Z', ORANGE, 1, 0.95); tube(g, 'M-7.4 -23.4Q0 -21.4 7.4 -23.4', RED, 1, 0.7); tube(g, 'M-11 -16C-13 -12 -12 -6 -8 -4.6C-3 -3 3 -3 8 -4.6C12 -6 13 -12 11 -16', GREEN, 1, 0.95); tube(g, 'M-6 -8.6C-3 -6 3 -6 6 -8.6', GREEN, 1, 0.7); tube(g, 'M-9 -4C-4 -1.6 4 -1.6 9 -4L4 0H-4Z', RED, 1, 0.75); const w = Math.floor(t * 1.7) % 4 === 3; tube(g, oval(-4, -13, 2.2, 2.6), WHITE, 1, 0.6); tube(g, w ? 'M2 -13H6.4' : oval(4.2, -13, 2.2, 2.6), WHITE, 1, 0.6); g.fillStyle = '#ffffff'; g.fill(oval(-3.6, -12.8, 1)); if (!w) g.fill(oval(4.6, -12.8, 1)); const n = [0, 1, 2, 1][Math.floor(t * 5) % 4]; const arm = [['M11 -8C17 -9 20 -13 19 -18'], ['M11 -8C18 -8 23 -11 24 -16'], ['M11 -8C18 -6 24 -7 28 -11']]; arm.forEach(([d], i) => tube(g, d, GREEN, i === n ? 1 : 0, 0.95)); });
          // The rope.
          if (t > 2.4 && t < 7.2) { const q = t < 3.4 ? between(t, 2.4, 3.4) : 1; const spin = t * 9; const [hx, hy] = [v.cx - room(v, 92, 0.29) + 28 * z, v.H - 16 * z]; const y = t < 3.3 ? 9 : mix(9, v.H - v.tall * 0.55 - 15, ease(between(t, 3.3, 3.7))) + (t > 3.7 ? Math.sin(t * 3) * -3 : 0); const x = t < 3.3 ? hx + 24 + Math.sin(spin) * 6 : mix(hx + 24, v.cx, ease(between(t, 3.3, 3.7))); const r = (t < 3.3 ? 13 : mix(13, v.wide * 0.56, ease(between(t, 3.3, 3.7)))) * q; const fade = 1 - ease(between(t, 6.6, 7.1)); tube(g, `M${hx} ${hy}Q${(hx + x) / 2} ${hy - 12 + Math.sin(spin) * 4} ${x - r * 0.9} ${y}`, YELLOW, fade, 0.8); tube(g, oval(x, y, r, r * 0.3), YELLOW, fade, 0.9); }
          // Three reels, one of them slower than the others.
          const s0 = pop(between(t, 5.6, 6)) * (1 - ease(between(t, 10.6, 11.1))); if (s0 > 0.03) at(g, v.cx + room(v, 84, 0.27), v.H * 0.44, () => { g.scale(s0, s0); board(g, 'M-27 -11H27V11H-27Z', 1.6); tube(g, 'M-27 -11H27V11H-27Z', RED, 1, 0.95); for (let i = 0; i < 3; i++) { const stop = 6.8 + i * 0.7; const done = t > stop; tube(g, `M${-24.6 + i * 17} -8.6h15.2v17.2h-15.2Z`, BLUE, 1, 0.5); const n = done ? 0 : Math.floor(t * 14 + i * 2) % 4; at(g, -17 + i * 17, 0, () => { const d = ['M-4 -6H4L-1 6', 'M0 -5C-7 -5 -7 5 0 5C7 5 7 -5 0 -5ZM0 -5V-7', 'M-4 5C-4 -6 4 -6 4 5ZM-5 5H5M-1 7H1', 'M0 -6L1.6 -1.6L6 -1.6L2.4 1.2L3.8 6L0 3L-3.8 6L-2.4 1.2L-6 -1.6L-1.6 -1.6Z'][n]; tube(g, d, [RED, ORANGE, YELLOW, MINT][n], done && t > 8.5 ? Math.floor(t * 10) % 2 : 1, done ? 1.2 : 0.8); }); } const n = Math.floor(t * 9); bulbs(g, Array.from({ length: 14 }, (_, i) => [-26 + i * 4, -13.4]), (i) => (i + n) % 2 === 0); });
          wet(g, v, a, ALL); g.globalAlpha = 1;
        });
      },
      over(car, t) { stage(car, (g, v) => { const f = Math.floor(t * 9); if (t > 8.5 && t < 10.7) words(g, 'YEE-HAW', v.cx, v.H * 0.22, 13, (i) => ALL[(i + f) % 7], { w: 1.2, squash: 1, gap: 2.4, on: (i) => on(t, 8.5 + i * 0.06) }); }); },
    },
  });
  void wrap;
})();
