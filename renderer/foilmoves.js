// Signature moves for the foil balloon cars. Same units as stylemoves.js: art pixels from the top left of
// the strip, with the road at y = H.
(() => {
  const { P, oval, ink, inside, hash, wrap, TAU, at } = Styles.tools;
  const { stage, bit, ease, between, pop, hold, drip } = Moves.kit;
  const { baked, lay } = Styles;
  const { foil, cut, star, heart, small, cord, words, eyes, css, cloud, claw, FROG, COUPE, GOLD, SILVER, PINK, RED, BLUE, GREEN, PURPLE, TEAL, WHITE, ORANGE, RAINBOW } = Styles.foil;
  const fine = (v) => Math.min(v.unit, 4);
  const mix = (a, b, t) => a + (b - a) * t;
  const thing = (k, id, w, h, draw) => cut(`big.${id}`, w, h, k, draw);

  const fleck = (k, i) => baked(`foil.fleck.${i % 12}`, 5, 5, k, (c) => { c.translate(2.5, 2.5); c.rotate(i * 0.9); const col = RAINBOW[i % 6]; ink(c, P('M-1.4 -0.8H1.4V0.8H-1.4Z'), 0.4, css(col, 0.5)); c.fillStyle = col; c.fill(P('M-1.4 -0.8H1.4V0.8H-1.4Z')); c.fillStyle = 'rgba(255, 255, 255, 0.7)'; c.fill(P('M-1.4 -0.8H0L-0.8 0.8H-1.4Z')); });
  const mini = (kinds, colors) => (k, i) => baked(`foil.mini.${kinds[i % kinds.length]}.${colors[i % colors.length]}`, 8, 8, k, (c) => { c.translate(4, 4); const kind = kinds[i % kinds.length]; foil(c, kind === 'star' ? star(3.4) : kind === 'heart' ? heart(3) : oval(0, 0, 2.8), colors[i % colors.length], { seam: 0.4, puff: 0.7 }); });
  const spill = (car, v, x, y, n, speed, make, o = {}) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU;
      const q = speed * (0.35 + Math.random() * 0.65);
      bit(car, v, x - 13, y + 13, { vx: Math.cos(a) * q, vy: Math.sin(a) * q + speed * 0.5, fall: 200, life: 1.1 + Math.random() * 0.9, art: make(v.unit, Math.floor(Math.random() * 12)), front: true, ...o });
    }
  };
  const rain = (g, v, t, n, on) => { for (let i = 0; i < n; i++) { const q = wrap(t * (0.16 + hash(i, 1) * 0.12) + hash(i, 2), 1); at(g, hash(i, 3) * v.W + Math.sin(t * 2 + i) * 4, -14 + q * (v.H + 20), () => { g.globalAlpha = on; g.rotate(t * 3 + i); g.fillStyle = RAINBOW[i % 6]; g.fillRect(-1.1, -0.7, 2.2, 1.4 * Math.abs(Math.sin(t * 5 + i)) + 0.25); }); } g.globalAlpha = 1; };
  const banner = (g, v, x, y, z, text, color, size = 15, turn = 0) => {
    if (z < 0.02) return;
    at(g, x, y, () => {
      g.rotate(turn);
      g.scale(z, z);
      const w = size * text.length * 0.68 + 14;
      const h = size * 1.7;
      g.translate(-w / 2, -h / 2);
      lay(g, thing(fine(v), `sign.${text}`, w, h, (c) => { foil(c, `M3 1H${w - 3}Q${w + 1} ${h / 2} ${w - 3} ${h - 1}H3Q-1 ${h / 2} 3 1Z`, color, { seam: 0.9, wrinkle: 1.4 }); c.font = `900 ${size}px ${Styles.foil.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = size * 0.26; c.strokeStyle = css(color, 0.32); c.strokeText(text, w / 2, h / 2 + 0.6, w - 9); c.fillStyle = '#ffffff'; c.fillText(text, w / 2, h / 2 + 0.6, w - 9); }));
    });
  };
  const DIGIT = { 3: 'M2 2.6C8 -1.6 13 3 9.4 6.6C15 9.6 9 17 1.6 13.4', 2: 'M2 4C3 -1.4 12 -0.4 11 5C10.4 8.6 4 11 2 15H12', 1: 'M3 4L8 1V15' };

  Object.assign(Moves, {
    // ---------- the lobster ----------
    'body.lobster': {
      length: 7.8,
      snips: [2.5, 3.1, 3.7, 4.9],
      start: (car) => (car.snipped = 0),
      step(car, t, dt, pose) {
        const on = hold(t, 1, 7, 0.9);
        pose.dy = on * (9 + Math.sin(t * 2.4) * 4);
        pose.dx = on * Math.sin(t * 1.2) * 8;
        pose.spin = on * Math.sin(t * 2.4 + 1) * 0.1;
        if (car.snipped < 4 && t > this.snips[car.snipped]) { const n = car.snipped++; stage(car, (g, v) => { const d = n % 2 ? 1 : -1; const big = n === 3; for (const s of big ? [-1, 1] : [d]) spill(car, v, v.cx + s * Math.min(v.W * 0.3, 82), v.H * 0.36, big ? 14 : 9, 110, mini(['star', 'round'], [GOLD, WHITE, TEAL])); }); }
      },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.5, 7.8, 0.6);
          const k = fine(v);
          g.globalAlpha = on * 0.95;
          const f = g.createLinearGradient(0, 0, 0, v.H); f.addColorStop(0, '#2a8ae0'); f.addColorStop(1, '#0c2a70'); g.fillStyle = f; g.fillRect(0, -12, v.W, v.H + 12);
          for (let i = 0; i < 9; i++) { const x = (i + 0.5) * v.W / 9 + Math.sin(t * 0.7 + i) * 9; g.fillStyle = 'rgba(190, 235, 255, 0.12)'; g.fill(P(`M${x - 6} -12h12l22 ${v.H + 16}h-44Z`)); }
          g.globalAlpha = on;
          for (let i = 0; i < 26; i++) { const q = wrap(t * (0.2 + hash(i, 1) * 0.2) + hash(i, 2), 1); const r = 0.7 + hash(i, 3) * 2; const [x, y] = [hash(i, 4) * v.W + Math.sin(q * 11 + i) * 2, v.H - q * (v.H + 16)]; ink(g, oval(x, y, r), 0.45, 'rgba(225, 248, 255, 0.85)'); g.fillStyle = 'rgba(255, 255, 255, 0.7)'; g.fill(oval(x - r * 0.35, y - r * 0.35, r * 0.24)); }
          // A shoal, in a hurry to be elsewhere.
          for (let i = 0; i < 16; i++) { const d = i % 2 ? 1 : -1; const go = wrap(hash(i, 5) + t * (0.1 + hash(i, 6) * 0.08), 1); const x = d > 0 ? mix(-24, v.W + 24, go) : mix(v.W + 24, -24, go); const z = 0.8 + hash(i, 7) * 0.8; at(g, x, 6 + hash(i, 8) * v.H * 0.8 + Math.sin(t * 3 + i) * 2, () => { g.scale(d * z, z); g.rotate(Math.sin(t * 7 + i) * 0.08); g.translate(-11, -7); lay(g, thing(k, `fish${i % 4}`, 22, 14, (c) => { const col = [ORANGE, TEAL, GOLD, PINK][i % 4]; foil(c, 'M7 7L0 1.4C1 5 1 9 0 12.6Z', col); foil(c, oval(12.4, 7, 7.4, 5), col, { print(q) { q.fillStyle = 'rgba(255, 255, 255, 0.75)'; q.fillRect(8, 0, 2.2, 14); q.fillRect(13, 0, 1.8, 14); } }); eyes(c, 16.8, 5.8, 0, 1.3); })); }); }
          for (let i = 0; i < v.W / 26; i++) at(g, i * 26 + 8, v.H + 2, () => { g.rotate(Math.sin(t * 2 + i) * 0.12); g.scale(1, pop(between(t, 0.3 + hash(i, 1) * 0.4, 0.9 + hash(i, 1) * 0.4)) * on); g.translate(-8, -27); lay(g, thing(k, `kelp${i % 3}`, 16, 28, (c) => { for (const [n, x] of [3, 8, 13].entries()) foil(c, { line: `M${x} 28Q${x - 4} 20 ${x} 14T${x} ${2 + ((n + i) % 3) * 4}`, w: 3 }, [GREEN, '#2fa84a', PURPLE][(n + i) % 3], { seam: 0.5 }); })); });
          // Mum.
          const z = Math.min(2.5, v.H / 26);
          for (const d of [-1, 1]) {
            const up = pop(between(t, 1.2 + (d > 0 ? 0.25 : 0), 2.1 + (d > 0 ? 0.25 : 0))) * (1 - ease(between(t, 6.3, 7.1)));
            if (up < 0.01) continue;
            const n = this.snips.findIndex((s0, i) => (i === 3 || (i % 2 ? 1 : -1) === d) && t > s0 - 0.3 && t < s0 + 0.22);
            const shut = n < 0 ? 0 : t < this.snips[n] ? ease(between(t, this.snips[n] - 0.3, this.snips[n])) : 1 - ease(between(t, this.snips[n], this.snips[n] + 0.22));
            at(g, v.cx + d * Math.min(v.W * 0.33, 96), v.H + 8 + (1 - up) * v.H * 1.3, () => {
              g.scale(-d * z, z);
              g.rotate(0.16 + Math.sin(t * 1.8 + d) * 0.06 - shut * 0.16);
              at(g, -4, -10, () => lay(g, thing(Math.min(8, Math.ceil(k * z)), 'wrist', 10, 14, (c) => foil(c, { line: 'M5 1V14', w: 6.4 }, '#c81824'))));
              // The thumb moves; the rest is attitude.
              at(g, 1, -11, () => { g.rotate(0.42 - shut * 0.62); g.translate(-3, -14); lay(g, thing(Math.min(8, Math.ceil(k * z)), 'thumb', 12, 16, (c) => foil(c, 'M2 14C0 8 3 2 9 0C12 5 9 13 5 15.6Z', RED))); });
              at(g, -4, -11, () => { g.rotate(-0.1 + shut * 0.1); g.translate(-8, -20); lay(g, thing(Math.min(8, Math.ceil(k * z)), 'palm', 16, 22, (c) => foil(c, 'M8 21.6C1 19 -1 10 3 4C5.4 0.6 9.6 -1 11.6 0C10 4 11 8.6 13.6 12C15 16 13 21 8 21.6Z', RED, { print(q) { q.fillStyle = '#ff7a5a'; q.fill(oval(5.4, 12, 2.8, 6)); } }))); });
            });
          }
          for (const [i, s0] of this.snips.entries()) { const q = between(t, s0, s0 + 0.6); if (q <= 0 || q >= 1) continue; const d = i % 2 ? 1 : -1; const both = i === 3; for (const e of both ? [-1, 1] : [d]) banner(g, v, v.cx + e * Math.min(v.W * 0.2, 58), v.H * 0.2, pop(Math.min(1, q * 4)) * Math.min(1, (1 - q) * 5), both ? 'CLACK' : 'SNIP', e > 0 ? GOLD : TEAL, 11, e * 0.12); }
          g.globalAlpha = 1;
          void claw;
        });
      },
    },

    // ---------- the fizzy bottle ----------
    'body.popbottle': {
      length: 8,
      blow: 3.7,
      start: (car) => { car.popped = false; car.fizz = 0; },
      step(car, t, dt, pose) {
        if (t < this.blow) { const q = between(t, 0.6, this.blow); pose.dx = Math.sin(t * (20 + q * 26)) * q * 2.2; pose.sy = 1 + Math.sin(t * 40) * 0.02 * q + q * 0.05; pose.sx = 1 + q * 0.06; pose.spin = -between(t, 2.6, this.blow) * 0.22; } else {
          const q = between(t, this.blow, 6.6);
          pose.spin = mix(-0.35, 0, ease(between(q, 0.8, 1)));
          pose.dy = Math.sin(Math.min(1, q * 1.02) * Math.PI) * 20;
          pose.dx = -Math.sin(q * Math.PI) * 34 + Math.sin(t * 30) * (1 - q);
        }
        if (t > this.blow && !car.popped) { car.popped = true; stage(car, (g, v) => { spill(car, v, v.cx + 34, v.H * 0.5, 24, 200, fleck); bit(car, v, v.cx + 26, v.H * 0.4, { vx: 230, vy: 130, fall: 150, life: 1.6, front: true, art: baked('foil.cork', 9, 9, v.unit, (c) => foil(c, 'M2 1H7V8H2Z', '#d8a870', { seam: 0.4 })) }); }); }
        if (t > this.blow && t < 6) { car.fizz += dt * 60; stage(car, (g, v) => { while (car.fizz > 1) { car.fizz -= 1; const a = -0.35 - Math.random() * 0.55; const q = 130 + Math.random() * 130; bit(car, v, v.cx + 12 + car.pose.dx, v.H - 8 - car.pose.dy, { vx: Math.cos(a) * q, vy: -Math.sin(a) * q, fall: 190, life: 1.3, front: Math.random() < 0.5, art: mini(['round', 'star', 'round'], [WHITE, GOLD, '#fff0b0'])(v.unit, Math.floor(Math.random() * 9)) }); } }); }
      },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.4, 8, 0.6);
          const k = fine(v);
          g.globalAlpha = on * 0.95;
          const f = g.createLinearGradient(0, 0, 0, v.H); f.addColorStop(0, '#140f40'); f.addColorStop(0.6, '#3a2a88'); f.addColorStop(1, '#a050b0'); g.fillStyle = f; g.fillRect(0, -12, v.W, v.H + 12);
          g.globalAlpha = on;
          for (let i = 0; i < v.W / 5; i++) { g.fillStyle = `rgba(255, 255, 255, ${on * (0.25 + 0.6 * Math.abs(Math.sin(t * 2 + i)))})`; g.fill(oval(hash(i, 1) * v.W, hash(i, 2) * v.H * 0.6, 0.25 + hash(i, 3) * 0.4)); }
          const n = Math.ceil(v.W / 19);
          for (let i = 0; i < n; i++) { const up = pop(between(t, 0.2 + hash(i, 1) * 0.5, 0.8 + hash(i, 1) * 0.5)) * on; at(g, i * 19 + 9, v.H + 2, () => { g.scale(1.1, up * (1 + Math.sin(t * 6 + i) * 0.02)); g.translate(-9, -34); lay(g, thing(k, `tower${i % 3}`, 18, 34, (c) => { const col = ['#4a5ad8', '#7a4ad0', '#3a8ad8'][i % 3]; foil(c, [`M2 34V10H16V34Z`, 'M3 34V8L9 1L15 8V34Z', 'M2 34V5H9V12H16V34Z'][i % 3], col, { puff: 0.7, print(q) { for (let y = 13; y < 32; y += 4) for (let x = 4; x < 14; x += 3.4) { q.fillStyle = hash(x, y + i) > 0.35 ? '#ffe89a' : '#2a2a70'; q.fillRect(x, y, 2, 2.4); } } }); })); }); }
          // Fireworks, once there's a reason.
          if (t > this.blow) for (let i = 0; i < 8; i++) { const age = t - this.blow - i * 0.3; if (age < 0 || age > 1.6) continue; const q = age / 1.6; const [x, y] = [v.W * (0.08 + ((i * 0.618) % 1) * 0.84), v.H * (0.14 + hash(i, 3) * 0.3)]; const R = 15 + hash(i, 4) * 9; g.globalAlpha = on * Math.min(1, (1 - q) * 1.8); for (let m = 0; m < 14; m++) { const a = (m / 14) * TAU + i; const r = ease(Math.min(1, q * 1.7)) * R; at(g, x + Math.cos(a) * r, y + Math.sin(a) * r + q * q * 12, () => { g.rotate(a + t * 3); small(g, k, m % 2 ? 'star' : 'round', RAINBOW[(i + (m % 2) * 2) % 6], 0.34); }); } g.globalAlpha = on; }
          // Three. Two. One.
          for (const [i, d] of [3, 2, 1].entries()) { const a = 0.8 + i * 0.93; const q = between(t, a, a + 1); if (q <= 0 || q >= 1) continue; at(g, v.cx - Math.min(v.W * 0.22, 62), v.H * 0.44 - q * 5, () => { const z = Math.min(2.4, v.H / 25) * pop(Math.min(1, q * 3.4)) * (q > 0.8 ? 1 + (q - 0.8) * 2 : 1); g.globalAlpha = on * Math.min(1, (1 - q) * 6); g.scale(z, z); g.rotate(Math.sin(t * 5) * 0.06); g.translate(-7, -8); lay(g, thing(Math.min(8, Math.ceil(k * 2)), `digit${d}`, 14, 17, (c) => foil(c, { line: DIGIT[d], w: 4 }, [GOLD, PINK, TEAL][i]))); }); g.globalAlpha = on; }
          g.globalAlpha = 1;
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          if (t > this.blow) { const q = between(t, this.blow, this.blow + 0.5); if (q < 1) { g.fillStyle = `rgba(255, 250, 220, ${(1 - q) * 0.7})`; g.fillRect(0, -12, v.W, v.H + 12); } rain(g, v, t, Math.round(v.W / 5), hold(t - this.blow, 0.4, 4.2, 0.6)); banner(g, v, v.cx - Math.min(v.W * 0.16, 44), v.H * 0.27, Math.min(pop(between(t, 4.2, 4.6)), 1 - ease(between(t, 7, 7.4))), 'HOORAY!', PINK, 15, Math.sin(t * 3) * 0.05); }
        });
      },
    },

    // ---------- the parade frog ----------
    'body.paradefrog': {
      length: 11.6,
      start: (car) => (car.kissed = false),
      step(car, t, dt, pose) {
        const on = hold(t, 0.8, 10.8, 0.6);
        pose.dy = Math.abs(Math.sin(t * 5)) * 2.4 * on + (t > 5.4 && t < 8 ? Math.sin(between(t, 5.4, 8) * Math.PI) * 9 : 0);
        pose.spin = t > 5.4 && t < 8 ? Math.sin(t * 4) * 0.08 : 0;
        if (t > 6.6 && !car.kissed) { car.kissed = true; stage(car, (g, v) => { for (const x of [0.25, 0.5, 0.75]) spill(car, v, v.W * x, v.H * 0.4, 13, 130, mini(['heart', 'star'], [PINK, GOLD, RED])); }); }
      },
      // Something the size of a building, coming down the avenue. x is its middle.
      guests: [['duck', 0.5, 62, 0.9], ['cake', 1.7, 58, 1], ['frog', 2.9, 46, 1], ['bear', 4.7, 60, 0.95]],
      giant(g, k, kind, t, v) {
        const f = Math.min(5, Math.ceil(k * 1.2));
        const swing = Math.sin(t * 1.7);
        if (kind === 'frog') { // the same one, further away, and bigger
          at(g, -10, 9, () => { g.rotate(swing * 0.1); g.translate(-24, -5); lay(g, thing(f, 'leg', 34, 16, (c) => { foil(c, { line: 'M27 5C18 13 11 13 6 9', w: 6 }, '#2fa84a'); foil(c, 'M8 12C2 16 -5 15 -8 10C-4 10 -3.4 8 -6 5C-1 3 6 5 8 8Z', '#2fa84a', { seam: 0.6 }); })); });
          at(g, -33, -8, () => { lay(g, thing(f, 'frog', 64, 22, (c) => foil(c, FROG, '#3fc85a', { print(q) { q.fillStyle = '#d8f8a0'; q.fill(oval(34, 20, 26, 6)); q.fillStyle = '#2a9a44'; for (const [x, y, r] of [[12, 6, 2.6], [20, 5, 1.8], [27, 8, 2.4], [16, 10, 1.4]]) q.fill(oval(x, y, r)); } }))); const wink = t > 6.2 && t < 7.1; eyes(g, 42.2, -3.4, 0, 3.4, 0.2); if (wink) { g.fillStyle = '#3fc85a'; g.fill(oval(52.4, -2.6, 3.4)); ink(g, P('M49.4 -2.4Q52.4 0 55.4 -2.4'), 1.2, '#14602a'); } else eyes(g, 52.4, -2.6, 0, 3.2, 0.2); ink(g, P('M39.6 8.4Q49 14.6 59 7.4'), 1.2, '#14602a'); });
          at(g, 12, 6, () => { g.rotate(-swing * 0.14 + 0.1); g.translate(-3, -3); lay(g, thing(f, 'arm', 26, 12, (c) => { foil(c, { line: 'M3 3C8 8 13 8 17 5', w: 4.6 }, '#2fa84a'); foil(c, 'M16 2.6C20 0.4 24 1 25 3.4C23 3.6 23 5 25 6.6C22 9 18 8.4 16 6.6Z', '#2fa84a', { seam: 0.5 }); })); });
        } else if (kind === 'duck') { g.rotate(swing * 0.05); g.translate(-22, -20); lay(g, thing(f, 'duck', 44, 38, (c) => { foil(c, 'M2 24C0 16 4 15 10 18C14 14 20 14 22 16C16 8 20 -1 29 0C37 1 38 9 35 14C40 20 38 32 28 35C16 38 4 34 2 24Z', GOLD); foil(c, 'M9 22C14 18 24 20 26 25C22 31 14 30 9 22Z', '#ffcf4a'); foil(c, 'M35 6C39 5 43 6 44 8.6C42 11.6 38 12 35 11Z', ORANGE); eyes(c, 30.6, 6.6, 0, 2.2); })); } else if (kind === 'cake') { g.rotate(swing * 0.05); g.translate(-18, -19); lay(g, thing(f, 'cupcake', 36, 38, (c) => { foil(c, 'M6 20H30L27 37H9Z', TEAL, { wrinkle: 0.6, print(q) { for (let i = 0; i < 6; i++) { q.fillStyle = 'rgba(255, 255, 255, 0.5)'; q.fillRect(7 + i * 4, 18, 1.8, 22); } } }); foil(c, 'M4 21C0 21 0 14 5 14C4 9 9 7 12 8C13 3 23 3 24 8C28 7 32 10 31 14C36 15 35 21 31 21Z', PINK, { print(q) { for (let i = 0; i < 16; i++) at(q, 5 + (i * 7) % 26, 9 + (i * 5) % 11, () => { q.rotate(i); q.fillStyle = RAINBOW[i % 6]; q.fillRect(-1, -0.35, 2, 0.7); }); } }); foil(c, oval(18, 3, 3.4), RED); })); } else { g.rotate(swing * 0.05); g.translate(-20, -20); lay(g, thing(f, 'bear', 40, 40, (c) => { for (const x of [8, 32]) foil(c, oval(x, 7, 5), '#b87a44'); foil(c, oval(20, 32, 13, 9), '#b87a44'); foil(c, oval(20, 14, 13.6, 12.4), '#c88a50', { print(q) { q.fillStyle = '#ffe4c0'; q.fill(oval(20, 19, 6, 4.6)); } }); eyes(c, 20, 11, 4.6, 1.8); c.fillStyle = '#3a2418'; c.fill(oval(20, 16.6, 1.8, 1.3)); ink(c, P('M17 20Q20 22.4 23 20'), 0.8, '#3a2418'); })); }
        void v;
      },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.5, 11.6, 0.7);
          const k = fine(v);
          g.globalAlpha = on;
          const f = g.createLinearGradient(0, 0, 0, v.H); f.addColorStop(0, '#58a8f8'); f.addColorStop(1, '#ffe8c8'); g.fillStyle = f; g.fillRect(0, -12, v.W, v.H + 12);
          for (let i = 0; i < 6; i++) at(g, wrap(i * v.W / 5 + t * 4, v.W + 50) - 25, 5 + (i % 3) * 7, () => { g.translate(-12, -6); lay(g, cloud(k)); });
          const n = Math.ceil(v.W / 23);
          for (let i = 0; i < n; i++) at(g, i * 23 + 11, v.H + 2, () => { const z = 0.94 + hash(i, 2) * 0.32; g.scale(1.08, z * (0.2 + 0.8 * pop(between(t, 0.2 + hash(i, 1) * 0.4, 0.8 + hash(i, 1) * 0.4)))); g.translate(-11, -40); lay(g, thing(k, `block${i % 4}`, 22, 40, (c) => { const col = ['#e88a6a', '#8aa0e0', '#e8c06a', '#7ac0a0'][i % 4]; foil(c, [`M1 40V6H21V40Z`, 'M2 40V10H6V3H16V10H20V40Z', 'M1 40V12H21V40Z', 'M3 40V4Q11 -3 19 4V40Z'][i % 4], col, { puff: 0.6, print(q) { for (let y = 13; y < 38; y += 5) for (let x = 4.4; x < 17; x += 4.6) { q.fillStyle = 'rgba(255, 255, 255, 0.8)'; q.fillRect(x, y, 2.8, 3.2); q.fillStyle = 'rgba(60, 90, 160, 0.7)'; q.fillRect(x + 0.4, y + 0.4, 2, 2.4); } } }); })); });
          // The big ones, each with a team underneath.
          const z = Math.min(1.5, v.H / 44);
          for (const [kind, from, dur, size] of this.guests) {
            const frog = kind === 'frog';
            // The star turn stops in the middle and takes a bow.
            const x = frog ? (t < 6 ? mix(-90, v.cx, ease(between(t, from, 5.8))) : mix(v.cx, v.W + 110, ease(between(t, 7.8, 10.6)))) : -60 + (t - from) * dur;
            const zz = z * (frog ? 1.55 : size);
            if (x < -100 || x > v.W + 110) continue;
            const y = v.H * (frog ? 0.36 : 0.33) + Math.sin(t * 1.7 + from) * 2.4;
            for (let i = 0; i < (frog ? 7 : 4); i++) { const w = (frog ? 13 : 9) * z; const fx = x + (i - (frog ? 3 : 1.5)) * w; const hop = Math.abs(Math.sin(t * 6 + i * 1.4)) * 2; cord(g, `M${fx + 1} ${v.H - 12 - hop}L${x + (i - (frog ? 3 : 1.5)) * w * 0.55} ${y + 8 * zz}`, 0.4, '#fff6d0'); at(g, fx, v.H - 4 - hop, () => { g.scale(1.25, 1.25); const col = RAINBOW[(i + dur) % 6]; ink(g, P(`M-1 0L${-1.6 + Math.sin(t * 9 + i)} 3M1 0L${1.6 - Math.sin(t * 9 + i)} 3`), 1.2, '#2a2048'); const d = P('M-2.2 0.4V-3.4Q0 -5.4 2.2 -3.4V0.4Z'); ink(g, d, 0.8, '#2a2048'); g.fillStyle = col; g.fill(d); ink(g, P('M1 -2.6L1.4 -5.6'), 1, col); ink(g, oval(0, -5.8, 1.8), 0.8, '#2a2048'); g.fillStyle = ['#ffd8b0', '#c88a5a', '#8a5a3a'][i % 3]; g.fill(oval(0, -5.8, 1.8)); g.fillStyle = col; g.fill(P('M-2 -6.2H2.2Q1.8 -8.6 0 -8.4T-2 -6.2Z')); }); }
            at(g, x, y, () => { g.scale(zz, zz); g.globalAlpha = on; this.giant(g, k * z, kind, t, v); });
          }
          g.globalAlpha = 1;
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.5, 11.6, 0.7);
          // Front row. Somebody brought a sign.
          const up = pop(between(t, 0.6, 1.2)) * on;
          for (let i = 0; i < v.W / 7; i++) { const x = i * 7 + 3; if (Math.abs(x - v.cx) < v.wide * 0.62 + 4) continue; const y = v.H + 5 - 9 * up - Math.max(0, Math.sin(t * 7 + i * 1.9)) * 2; const col = RAINBOW[(i * 5) % 6]; g.fillStyle = css(col, 0.7); g.fill(P(`M${x - 3.2} ${y + 12}V${y + 2.6}Q${x} ${y} ${x + 3.2} ${y + 2.6}V${y + 12}Z`)); g.fillStyle = ['#ffd8b0', '#c88a5a', '#8a5a3a', '#ffe4c4'][(i * 3) % 4]; g.fill(oval(x, y, 2.3)); g.fillStyle = col; g.fill(P(`M${x - 2.6} ${y - 0.6}H${x + 2.6}Q${x + 2.2} ${y - 3.4} ${x} ${y - 3.2}T${x - 2.6} ${y - 0.6}Z`)); if (i % 5 === 2) at(g, x + 3, y - 3, () => { g.rotate(Math.sin(t * 8 + i) * 0.5); ink(g, P('M0 0V-8'), 0.6, '#5a3a20'); g.fillStyle = RAINBOW[(i + 2) % 6]; g.fill(P('M0 -8L6 -6.4L0 -4.4Z')); }); }
          rain(g, v, t, Math.round(v.W / 4), on);
          if (t > 6.3 && t < 7.9) banner(g, v, v.cx + Math.min(v.W * 0.31, 88), v.H * 0.2, Math.min(pop(between(t, 6.3, 6.7)), 1 - ease(between(t, 7.6, 7.9))), 'RIBBIT!', GREEN, 13, 0.08);
        });
      },
    },

    // ---------- the slow leak ----------
    'body.slowleak': {
      length: 11.8,
      go: 1.2, drop: 5, pump: 5.7, burst: 9.1,
      start: (car) => { car.gone = false; car.pumps = 0; car.air = 0; },
      size(t) { // how much air is left in it
        if (t < this.go) return 1 + between(t, 0.2, this.go) * 0.06;
        if (t < this.drop) return mix(1, 0.34, between(t, this.go, this.drop));
        if (t < this.pump) return 0.34;
        const n = (t - this.pump) / ((this.burst - this.pump) / 6);
        const each = Math.floor(n) + ease(Math.min(1, (n % 1) * 2.2));
        return 0.34 + (each / 6) ** 1.6 * 2.1;
      },
      where(v, t) { // round and round, off the walls
        const q = between(t, this.go, this.drop);
        const a = q * TAU * 3.2;
        const R = Math.min(v.W * 0.42, 150) * Math.sin(Math.min(1, q * 1.25) * Math.PI * 0.5) * (1 - ease(between(q, 0.8, 1)));
        return [Math.sin(a * 0.72) * R, v.H * 0.42 + Math.sin(a * 1.31 + 1) * v.H * 0.32 * Math.min(1, q * 4), a];
      },
      step(car, t, dt, pose) {
        if (t < this.go) { pose.dx = Math.sin(t * 60) * between(t, 0.2, this.go) * 0.8; pose.spin = -between(t, 0.6, this.go) * 0.14; } else if (t < this.burst) pose.hidden = true;
        else { const q = between(t, this.burst, this.burst + 1.2); pose.scale = Math.min(1, pop(Math.min(1, q * 2))); pose.dy = Math.sin(q * Math.PI) * 22; pose.spin = (1 - q) * -0.3; if (t > 10.3) pose.sy = 1 - Math.sin(between(t, 10.3, 10.7) * Math.PI) * 0.16; }
        if (t > this.go && t < this.drop) stage(car, (g, v) => { const [x, y] = this.where(v, t); car.air += dt * 34; while (car.air > 1) { car.air -= 1; bit(car, v, v.cx + x - 13, y + 13, { vx: (Math.random() - 0.5) * 60, vy: (Math.random() - 0.5) * 60, life: 0.7, art: baked(`foil.puffair.${Math.floor(Math.random() * 3)}`, 8, 8, v.unit, (c) => { c.fillStyle = 'rgba(70, 60, 120, 0.35)'; c.fill(oval(4, 4, 3)); c.fillStyle = 'rgba(255, 255, 255, 0.85)'; c.fill(oval(4, 4, 2.4)); }) }); } });
        if (t > this.burst && !car.gone) { car.gone = true; stage(car, (g, v) => { for (const x of [-60, -20, 20, 60]) spill(car, v, v.cx + x, v.H * 0.45, 18, 230, fleck); spill(car, v, v.cx, v.H * 0.4, 16, 170, mini(['star', 'heart', 'round'], [GOLD, PINK, TEAL, PURPLE])); }); }
      },
      // The car as a balloon and nothing else. air: 1 is full.
      skin(g, k, air, t) {
        const flat = air < 0.9 ? 1 - air : 0;
        const f = Math.min(8, Math.max(2, Math.ceil(k * Math.max(1, air))));
        const wob = Math.sin(t * 30) * flat * 0.16;
        g.save();
        const z = air < 1 ? mix(0.62, 1, (air - 0.34) / 0.66) : air;
        g.scale(z * (1 + wob), z * (air < 1 ? mix(0.42, 1, (air - 0.34) / 0.66) : 1 + (air - 1) * 0.12) * (1 - wob));
        g.translate(-33, -10);
        const id = air < 0.62 ? 'limp' : air < 1.5 ? 'full' : 'huge';
        lay(g, thing(f, `skin.${id}`, 68, 24, (c) => {
          foil(c, id === 'limp' ? 'M1 14C4 9 9 11 14 8C18 3 24 1 28 0C33 -4 37 2 41 0C46 3 48 8 52 7C58 10 63 9 65 15C62 19 64 22 58 20C46 24 40 19 30 22C20 20 14 24 6 21C0 22 3 17 1 14Z' : COUPE, '#d6d2ee', { wrinkle: id === 'limp' ? 3.4 : id === 'huge' ? 0.35 : 1, puff: id === 'limp' ? 0.45 : id === 'huge' ? 1.6 : 1.15, chrome: 1, print(q) { const f2 = q.createLinearGradient(0, -4, 66, 20); [['#e8b8f0', 0], ['#a8c0ff', 0.28], ['#98f0e8', 0.5], ['#ffe08a', 0.74], ['#ff9ac8', 1]].forEach(([v, n]) => f2.addColorStop(n, v)); q.fillStyle = f2; q.fillRect(-4, -8, 78, 40); ink(q, P('M0 13.4C20 10 46 10.6 66 15.6'), 1.4, '#ff4fa0'); q.fillStyle = '#3a4a8a'; q.fill(P('M20.4 6.6C24.4 1.6 28.4 -1 34 -1C40.4 -1 44.4 3 47 6.8Z')); for (const x of [14, 52]) { q.fillStyle = '#ff5a9a'; q.fill(oval(x, 21, 5)); } } });
        }));
        g.restore();
      },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.8, 11.8, 0.6);
          const k = fine(v);
          // Birthday paper, with the lights down.
          g.globalAlpha = on * 0.95;
          const f = g.createLinearGradient(0, 0, 0, v.H); f.addColorStop(0, '#2a1f6a'); f.addColorStop(1, '#8a5ad8'); g.fillStyle = f; g.fillRect(0, -12, v.W, v.H + 12);
          for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU + t * 0.14; g.fillStyle = i % 2 ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0)'; g.beginPath(); g.moveTo(v.cx, v.H * 0.5); g.lineTo(v.cx + Math.cos(a) * v.W, v.H * 0.5 + Math.sin(a) * v.W); g.lineTo(v.cx + Math.cos(a + TAU / 24) * v.W, v.H * 0.5 + Math.sin(a + TAU / 24) * v.W); g.fill(); }
          g.globalAlpha = on;
          for (let i = 0; i < v.W / 24; i++) { const y = 7 + hash(i, 1) * 9 + Math.sin(t * 1.6 + i) * 1.6; const x = i * 24 + 12; const near = t > this.go && t < this.drop ? (() => { const [cx, cy] = this.where(v, t); return Math.max(0, 1 - Math.hypot(v.cx + cx - x, cy - y) / 34); })() : 0; cord(g, `M${x} ${y + 4}Q${x + 2} ${y + 14} ${x - 1} ${y + 21}`, 0.25); at(g, x + near * 5 * (i % 2 ? 1 : -1), y - near * 5, () => { g.rotate(Math.sin(t * 2 + i) * 0.1 + near * 0.6 * (i % 2 ? 1 : -1)); small(g, k, ['round', 'star', 'heart'][i % 3], RAINBOW[(i * 5) % 6], 1.15); }); }
          for (let i = 0; i < v.W / 21; i++) { const x = i * 21 + 8; const jump = t > this.burst ? Math.abs(Math.sin((t - this.burst) * 7 + i)) * 7 * Math.max(0, 1 - (t - this.burst) / 1.6) : 0; at(g, x, v.H + 1 - jump, () => { const z = 0.75 + hash(i, 3) * 0.5; g.scale(z, z); g.translate(-8, -15); lay(g, thing(k, `gift${i % 4}`, 16, 16, (c) => { const col = [BLUE, GREEN, PINK, ORANGE][i % 4]; foil(c, 'M1 5H15V15H1Z', col, { puff: 0.7 }); foil(c, { line: 'M8 5V15', w: 2 }, GOLD, { seam: 0.3, puff: 0.5 }); for (const d of [-1, 1]) foil(c, oval(8 + d * 3, 3, 3, 1.9, -d * 0.5), GOLD, { seam: 0.35, puff: 0.6 }); })); }); }
          if (t > this.pump - 0.5 && t < this.burst + 0.1) {
            // A foot pump, and a frog who's never skipped leg day.
            const n = ((t - this.pump) / ((this.burst - this.pump) / 6)) % 1;
            const down = t < this.pump ? 0 : Math.max(0, Math.sin(Math.min(1, n * 2.2) * Math.PI));
            const inn = pop(between(t, this.pump - 0.5, this.pump - 0.05));
            const px = v.cx - Math.min(v.W * 0.36, 98) - (1 - inn) * 90;
            cord(g, `M${px + 15} ${v.H - 4}C${px + 40} ${v.H + 6 - down * 4} ${v.cx - 56} ${v.H - 16 + down * 8} ${v.cx - 30} ${v.H - 9}`, 2, '#ff8a2a');
            at(g, px, v.H - 2, () => { g.translate(-16, -9); lay(g, thing(k, 'pumpbase', 32, 9, (c) => { foil(c, 'M1 5H31V9H1Z', RED); })); at(g, 28, 5, () => { g.rotate(mix(0.5, 0.08, down)); g.translate(-28, -4); lay(g, thing(k, 'pumptop', 30, 6, (c) => { foil(c, { line: 'M3 2.6H27', w: 3.4 }, SILVER); })); }); at(g, 10, 1 - mix(11, 2, down), () => { g.scale(1.25, 1.25 * (1 - down * 0.1)); g.translate(-9, -21); lay(g, thing(k, 'pumper', 18, 22, (c) => { for (const x of [6, 12]) foil(c, { line: `M${x} 16V20.6`, w: 2.6 }, '#3fa84a', { seam: 0.4 }); foil(c, oval(9, 12.4, 5, 5.4), '#4fc85a', { print(q) { q.fillStyle = '#e8232f'; q.fillRect(0, 12, 18, 3); } }); foil(c, 'M3.6 6.4C3 1 6 0 8 2Q9 1.6 10 2C12 0 15 1 14.4 6.4C14 10.4 4 10.4 3.6 6.4Z', '#4fc85a'); eyes(c, 9, 3.4, 2.3, 1.4); ink(c, P('M7 7.4Q9 9 11 7.4'), 0.6, '#14502a'); })); }); });
            for (let i = 0; i < 6; i++) { const a = this.pump + i * ((this.burst - this.pump) / 6); const q = between(t, a + 0.1, a + 0.5); if (q > 0 && q < 1) words(g, ['foof', 'foof', 'FOOF', 'FOOF', 'FOOF!', 'uh oh'][i], px + 4 + i * 4, v.H - 34 - q * 9, 6 + i * 0.8, `rgba(255, 255, 255, ${(1 - q) * on})`, 60, -0.1); }
          }
          const air = this.size(t);
          if (t >= this.go && t < this.drop) { const [x, y, a] = this.where(v, t); at(g, v.cx + x, y, () => { g.rotate(a * 1.7 + Math.sin(t * 26) * 0.3); if (Math.cos(a * 0.72) < 0) g.scale(-1, 1); this.skin(g, k, Math.max(0.36, air), t); }); } else if (t >= this.drop && t < this.burst) {
            const fall = ease(between(t, this.drop, this.drop + 0.35));
            const strain = air > 1.7 ? (air - 1.7) * 1.2 : 0;
            at(g, v.cx + Math.sin(t * 55) * strain, mix(v.H * 0.42, v.H - 3 - 11 * air * (air < 1 ? 0.5 : 1), fall) + (air > 1.6 ? Math.min(14, (air - 1.6) * 16) : 0), () => { g.rotate(Math.sin(t * 5) * 0.02 + (1 - fall) * 0.8); this.skin(g, k, air, air < 0.9 ? 0 : t); });
          }
          if (t < 6 && t > this.go) for (let i = 0; i < 5; i++) { const a = this.go + 0.2 + i * 0.75; const q = between(t, a, a + 0.6); if (q <= 0 || q >= 1) continue; const [x, y] = this.where(v, a); at(g, v.cx + x, Math.max(8, y - 10), () => { g.rotate(-0.2 + i * 0.12); words(g, ['PFFT', 'ffffwwp', 'PFFFF', 'thbbbt', 'pff'][i], 0, -q * 5, 11 - i, `rgba(255, 240, 150, ${Math.min(1, (1 - q) * 2) * on})`, 80); }); }
          g.globalAlpha = 1;
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          const b = between(t, this.burst, this.burst + 0.75);
          if (b > 0 && b < 1) { g.fillStyle = `rgba(255, 255, 255, ${(1 - b) ** 3 * 0.85})`; g.fillRect(0, -12, v.W, v.H + 12); banner(g, v, v.cx, v.H * 0.36, pop(Math.min(1, b * 4)) * Math.min(1, (1 - b) * 5), 'BANG', RED, 26, -0.06); }
          if (t > this.burst) rain(g, v, t, Math.round(v.W / 4), hold(t - this.burst, 0.3, 2.6, 0.7));
          banner(g, v, v.cx + Math.min(v.W * 0.28, 76), v.H * 0.28, Math.min(pop(between(t, 10, 10.4)), 1 - ease(between(t, 11.2, 11.6))), 'GOOD AS NEW', TEAL, 9.4, 0.06);
        });
      },
    },
  });

  // ---------- what the legendaries do all the time ----------
  Object.assign(Moves.always, {
    'body.paradefrog'(car, dt) { drip(car, dt, 1.4 + car.speed * 11, (v) => bit(car, v, v.cx - 34 + Math.random() * 46, v.H - 30 - car.y / car.world.S, { vx: car.v * 0.3 - 10, vy: 30, fall: 60, life: 1.5, art: fleck(v.unit, Math.floor(Math.random() * 12)) })); },
    'body.slowleak'(car, dt) { drip(car, dt, 0.7 + car.speed * 6, (v) => bit(car, v, v.cx - 46, v.H - 4 - Math.random() * 12 - car.y / car.world.S, { vx: car.v * 0.25 - 14, vy: 26, life: 1.5, art: mini(['round', 'star', 'heart'], [TEAL, PINK, GOLD, PURPLE])(v.unit, Math.floor(Math.random() * 12)) })); },
  });
  void inside; void BLUE; void SILVER;
})();
