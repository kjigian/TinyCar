// Signature moves for the felt cars. Same units as stylemoves.js: art pixels from the top left of
// the strip, with the road at y = H.
(() => {
  const { P, oval, ink, inside, hash, wrap, TAU, at } = Styles.tools;
  const { stage, bit, ease, between, pop, hold, drip } = Moves.kit;
  const { baked, lay } = Styles;
  const { css, shade } = Styles.glass;
  const { patch, yarn, button, pom, tick, running, wool, prints, ball, needle, star5, SKY, WHALE, DARK, THREAD } = Styles.felt;
  const fine = (v) => Math.min(v.unit, 4); // big pictures don't need every last pixel
  const mix = (a, b, t) => a + (b - a) * t;
  const show = (g, img, x, y, scale = 1, turn = 0, ox = 0, oy = 0) => at(g, x, y, () => { if (turn) g.rotate(turn); g.scale(scale, scale); g.translate(-ox, -oy); lay(g, img); });

  // Little things that fly about.
  const tuft = (k, i) => baked(`felt.tuft.${i % 5}`, 12, 12, k, (c) => pom(c, 6, 6, 3 + (i % 5) * 0.6, ['#fffaf0', '#fff4e4', '#f8f0fa', '#ffffff', '#fdeee6'][i % 5], i % 5 + 2));
  const spare = (k, i) => baked(`felt.spare.${i % 5}`, 6, 6, k, (c) => button(c, 3, 3, 2, ['#ff6a8a', '#ffc84a', '#5ad0b8', '#5ab4f0', '#fff4de'][i % 5]));
  const love = (k, i) => baked(`felt.love.${i % 3}`, 11, 11, k, (c) => patch(c, 'M5.5 10C-1 5.6 1 0.6 3.4 0.8C4.8 0.9 5.5 2 5.5 3C5.5 2 6.2 0.9 7.6 0.8C10 0.6 12 5.6 5.5 10Z', ['#ff5a7a', '#ff9ab0', '#e83a5c'][i % 3], { lift: 0.5 }));
  const spill = (car, v, x, y, n, speed, make, o = {}) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU;
      const q = speed * (0.35 + Math.random() * 0.65);
      bit(car, v, x - 14, y + 14, { vx: Math.cos(a) * q, vy: Math.sin(a) * q + speed * 0.5, fall: 210, life: 1.2 + Math.random() * 0.8, art: make(v.unit, Math.floor(Math.random() * 15)), front: true, ...o });
    }
  };
  // Cloth hanging in folds, w wide. Baked once.
  const drape = (k, id, w, h, color, lines) => baked(`felt.drape.${id}.${w}.${h}`, w, h, Math.min(k, 3), (c) => {
    const n = Math.max(2, Math.round(w / 7));
    let d = 'M0 -6';
    d += `H${w}V${h - 2}`;
    for (let i = n; i > 0; i--) d += `Q${((i - 0.5) / n) * w} ${h + 3} ${((i - 1) / n) * w} ${h - 2}`;
    patch(c, `${d}Z`, color, { stitch: null, lift: 0, fuzz: 0 });
    inside(c, P(`${d}Z`), () => {
      for (let i = 0; i < n; i++) {
        const x = (i / n) * w;
        const f = c.createLinearGradient(x, 0, x + w / n, 0);
        for (const [q, col] of [[0, 'rgba(40, 0, 20, 0.5)'], [0.35, 'rgba(255, 255, 255, 0.24)'], [0.7, 'rgba(255, 255, 255, 0)'], [1, 'rgba(40, 0, 20, 0.5)']]) f.addColorStop(q, col);
        c.fillStyle = f;
        c.fillRect(x, -6, w / n + 0.1, h + 12);
      }
      for (let i = 0; i < lines; i++) running(c, `M-4 ${h - 5 - i * 3.4}H${w + 4}V${h + 30}H-4Z`, '#ffd86a', 0, 1.6);
    });
  });

  Object.assign(Moves, {
    // ---------- the sock puppet ----------
    // Curtain up. Two other socks have notes. Everybody bows.
    'body.sockpuppet': {
      length: 7.6,
      step(car, t, dt, pose) {
        const on = between(t, 1.1, 1.5) * (1 - between(t, 6.4, 6.8));
        pose.dy = on * Math.abs(Math.sin(t * 5.2)) * 4;
        pose.spin = on * Math.sin(t * 5.2) * 0.05 + (t > 5.4 && t < 6.2 ? Math.sin(between(t, 5.4, 6.2) * Math.PI) * 0.2 : 0);
        if (t > 5.3 && !car.bowed) { car.bowed = true; stage(car, (g, v) => { spill(car, v, v.cx - 40, v.H - 60, 9, 60, love); spill(car, v, v.cx + 40, v.H - 60, 9, 60, spare); }); }
      },
      start: (car) => (car.bowed = false),
      frame: (v) => { const h = Math.min(v.H - 3, 96); return { h, w: Math.min(v.W, 190), top: v.H - h }; },
      under(car, t) {
        stage(car, (g, v) => {
          const { w, h, top } = this.frame(v);
          const on = Math.min(pop(between(t, 0, 0.6)), 1 - ease(between(t, 7, 7.6)));
          if (on < 0.02) return;
          at(g, v.cx - w / 2, v.H - h * on, () => {
            const k = fine(v);
            lay(g, baked(`puppet.back.${w}.${h}`, w, h, Math.min(k, 3), (c) => {
              c.beginPath();
              c.rect(0, 0, w, h + 9);
              c.clip();
              patch(c, `M0 0H${w}V${h}H0Z`, '#4a7ac0', { stitch: null, lift: 0, fuzz: 0 });
              for (let i = 0; i < 5; i++) patch(c, `M${i * (w / 4) - 26} ${h}Q${i * (w / 4)} ${h - 46 - (i % 2) * 12} ${i * (w / 4) + 30} ${h}Z`, ['#6ab46a', '#88c878'][i % 2], { thread: '#e0ffc0', fuzz: 0.5 });
              for (const [x, y, z] of [[0.24, 24, 1], [0.7, 19, 1.2]]) at(c, w * x, y, () => { c.scale(z, z); patch(c, 'M-12 6C-18 6 -18 -1 -12 -1.6C-11 -8 -2 -9 1 -5C5 -9 12 -6 12 -1C18 -0.6 18 6 12 6Z', '#ffffff', { thread: '#9ab8d8' }); });
              patch(c, star5(w * 0.5, 17, 7), '#ffd84a', { thread: '#a86a10' });
            }));
          });
          // The other two, coming up from behind the hills.
          for (const [i, side] of [-1, 1].entries()) {
            const up = Math.min(pop(between(t, 1.6 + i * 0.5, 2.1 + i * 0.5)), 1 - ease(between(t, 6.2, 6.6)));
            if (up < 0.02) continue;
            const talk = Math.floor(t * 1.25) % 2 === i && t > 2.2 && t < 5.4;
            const gape = talk ? Math.abs(Math.sin(t * 15)) * 0.5 : 0.06;
            const bow = t > 5.4 && t < 6.2 ? Math.sin(between(t, 5.4, 6.2) * Math.PI) * 0.7 : 0;
            const colors = [['#ff7a5a', '#ffe08a'], ['#4ab8a4', '#ff9ac0']][i];
            const deep = Math.min(1, h / 86);
            at(g, v.cx + side * w * 0.33, v.H + 4 + (1 - up) * 70, () => {
              g.scale(-side * deep, deep);
              g.rotate(Math.sin(t * 5.2 + i * 2) * 0.06 + bow);
              const k = fine(v);
              lay(g, baked(`puppet.arm.${i}`, 1, 1, k, () => {}));
              at(g, 0, -47, () => { g.rotate(gape); show(g, baked(`puppet.jaw.${i}`, 34, 20, k, (c) => { patch(c, 'M4 2C14 0 28 1 32 4C33 9 26 13 16 13H4Z', colors[0], { knit: 1.8, stitch: null, tone: 0.86 }); patch(c, 'M8 3C16 2 26 2.6 29 5C26 8 16 9 8 8Z', '#c82a4a', { stitch: null, lift: 0 }); }), 0, 0, 1, 0, 6, 2); });
              show(g, baked(`puppet.sock.${i}`, 44, 72, k, (c) => {
                patch(c, 'M8 70C5 50 8 34 6 24C4 8 18 0 30 3C39 5 43 12 41 19C34 22 24 22 22 24C24 38 21 56 24 70Z', colors[0], { knit: 1.8, stitch: null, print(q) { q.fillStyle = colors[1]; q.globalAlpha = 0.85; for (const y of [40, 47, 54]) q.fillRect(0, y, 44, 3.4); q.globalAlpha = 1; } });
                button(c, 20, 11, 4, '#fffaf0', DARK);
                button(c, 30, 10, 3.2, '#fffaf0', DARK);
                if (i) patch(c, 'M10 5L2 0L4 9ZM10 5L18 -2L17 7Z', '#ffe08a', { lift: 0.6, stitch: null }); else for (let n = 0; n < 6; n++) yarn(c, `M${10 + n * 3} ${4 - Math.sin(n / 5 * Math.PI) * 2}q-2 -5 ${n - 2} -8`, 1.1, colors[1]);
              }), 0, -70, 1, 0, 14, 0);
            });
            if (talk) at(g, v.cx + side * w * 0.17, top + 25 + i * 5, () => {
              const p = pop(between((t * 1.25) % 1, 0, 0.25));
              g.scale(p, p);
              show(g, baked(`puppet.say.${Math.floor(t * 1.25) % 3}.${i}`, 34, 22, fine(v), (c) => {
                patch(c, i ? 'M6 1H28C33 1 33 16 28 16H12L4 21L7 16C1 16 1 1 6 1Z' : 'M6 1H28C33 1 33 16 27 16L30 21L22 16H6C1 16 1 1 6 1Z', '#fffdf4', { thread: colors[0], lift: 0.8 });
                c.fillStyle = DARK; c.font = 'bold 8px "Segoe Print", "Comic Sans MS", cursive'; c.textAlign = 'center'; c.fillText(['HONK?', 'BLAH!', 'SOCK!'][Math.floor(t * 1.25) % 3], 17, 11.6);
              }), 0, 0, 1, 0, 17, 9);
            });
          }
          const lit = g.createRadialGradient(v.cx, v.H - 14, 4, v.cx, v.H - 14, 50);
          lit.addColorStop(0, `rgba(255, 244, 190, ${0.75 * Math.min(1, on)})`);
          lit.addColorStop(1, 'rgba(255, 244, 190, 0)');
          g.fillStyle = lit;
          g.fillRect(v.cx - 52, v.H - 64, 104, 64);
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          const { w, h, top } = this.frame(v);
          const on = Math.min(pop(between(t, 0, 0.6)), 1 - ease(between(t, 7, 7.6)));
          if (on < 0.02) return;
          const k = fine(v);
          const y = v.H - h * on;
          // Shut, open, and shut again.
          const open = ease(between(t, 0.9, 1.5)) * (1 - ease(between(t, 6.3, 6.8)));
          const half = Math.round(w / 2);
          inside(g, P(`M${v.cx - w / 2} ${y - 2}h${w}v${h + 4}h${-w}Z`), () => {
            for (const side of [-1, 1]) at(g, v.cx + side * (w / 2), y, () => { g.scale(-side * mix(1, 0.17, open), 1); lay(g, drape(k, 'show', half + 2, Math.round(h), '#d02a44', 1)); });
          });
          at(g, v.cx - w / 2 - 3, y - 2, () => lay(g, drape(k, 'swag', w + 6, 13, '#a81c38', 1)));
          for (const side of [-1, 1]) at(g, v.cx + side * (w / 2), y - 3, () => { g.scale(side, 1); lay(g, baked(`puppet.post.${h}`, 8, h + 4, k, (c) => { patch(c, `M-3 0H4V${h + 6}H-3Z`, '#e8b04a', { lift: 1, thread: '#8a4a10', print: prints.stripes }); button(c, 0.5, 2, 3.6, '#d02a44'); })); });
          at(g, v.cx, y - 1, () => show(g, baked('puppet.sign', 78, 15, k, (c) => { patch(c, 'M2 2H76V13H2Z', '#fff4de', { thread: '#d02a44', lift: 1 }); c.fillStyle = '#a81c38'; c.font = 'bold 7.4px Georgia, serif'; c.textAlign = 'center'; c.fillText('THE SOCK SHOW', 39, 10.2); }), 0, 0, 1, 0, 39, 5));
          void top;
        });
      },
    },

    // ---------- the patchwork bear ----------
    // Too much stuffing. It goes, then somebody with a very big needle sorts it out.
    'body.patchbear': {
      length: 7.6,
      step(car, t, dt, pose) {
        const swell = t < 1.7 ? ease(between(t, 0.2, 1.6)) : 0;
        const flat = between(t, 1.7, 1.85) * (1 - pop(between(t, 5.4, 6)));
        pose.scale = 1 + swell * 0.5;
        pose.sx = 1 + Math.sin(t * 34) * 0.03 * swell + flat * 0.22;
        pose.sy = 1 - flat * 0.42;
        if (t > 1.7 && !car.burst) { car.burst = true; stage(car, (g, v) => { spill(car, v, v.cx, v.H - 24, 34, 210, tuft, { fall: 60, life: 2.4 }); spill(car, v, v.cx, v.H - 24, 14, 230, spare); }); }
        if (t > 5.9 && !car.mended) { car.mended = true; stage(car, (g, v) => spill(car, v, v.cx, v.H - 30, 22, 110, love, { fall: -10, life: 1.7 })); }
      },
      start: (car) => { car.burst = false; car.mended = false; },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.4, 7.6, 0.6);
          g.fillStyle = `rgba(255, 226, 206, ${0.62 * on})`;
          g.fillRect(0, 0, v.W, v.H);
          // It snows stuffing until the tear is shut.
          if (t < 1.7) return;
          const n = Math.round(v.W / 9);
          const away = ease(between(t, 5.2, 6.4));
          for (let i = 0; i < n; i++) {
            const late = hash(i, 3) * 1.2;
            const q = t - 1.75 - late * 0.4;
            if (q < 0) continue;
            const side = hash(i, 1) - 0.5;
            const x = v.cx + side * v.W * 1.1 * ease(q / 0.9) + Math.sin(t * 1.4 + i) * 5;
            const y = mix(v.H - 26, 8 + hash(i, 2) * v.H * 0.45, ease(q / 0.7)) + Math.max(0, q - 0.7) * (6 + hash(i, 4) * 7);
            // And then it all goes back in.
            show(g, tuft(fine(v), i), mix(x, v.cx, away), mix(Math.min(y, v.H - 3), v.H - 22, away), (0.8 + hash(i, 5) * 1.1) * (1 - away * 0.8), t * (hash(i, 6) - 0.5), 6, 6);
          }
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          if (t < 1) return;
          // The needle comes in on the left, and sews all the way across.
          const q = between(t, 2.7, 5);
          const x0 = -20;
          const x1 = v.W + 26;
          const wave = (x) => v.H - 24 - Math.sin(((x - v.cx) / 24) * Math.PI) * 11 * Math.exp(-(((x - v.cx) / 120) ** 2)) - (1 - Math.exp(-(((x - v.cx) / 90) ** 2))) * 12;
          const tight = ease(between(t, 5, 5.5));
          const gone = ease(between(t, 6.2, 6.8));
          if (q > 0 && gone < 1) {
            const reach = mix(x0, x1, ease(q));
            const level = (x) => mix(wave(x), v.H - 25, tight);
            g.globalAlpha = 1 - gone;
            let on = true;
            for (let x = x0; x < reach; x += 6) {
              const b = Math.min(reach, x + 6);
              if (on || Math.abs(x - v.cx) > v.wide * 0.55) {
                const d = P(`M${x} ${level(x)}L${b} ${level(b)}`);
                ink(g, d, 2.6, 'rgba(80, 10, 30, 0.75)');
                ink(g, d, 1.7, '#ff5a7a');
                ink(g, d, 0.4, 'rgba(255, 255, 255, 0.6)');
              }
              on = !on;
            }
            g.globalAlpha = 1;
            const slope = Math.atan2(level(reach + 1) - level(reach - 1), 2);
            if (q < 1) at(g, reach, level(reach), () => {
              g.rotate(slope);
              show(g, baked('bear.needle', 52, 8, fine(v), (c) => {
                const p = P('M2 4C3 1.6 9 1.4 12 2L50 4L12 6C9 6.6 3 6.4 2 4Z');
                ink(c, p, 1.2, '#4a4a66');
                const s = c.createLinearGradient(0, 1, 0, 7); s.addColorStop(0, '#ffffff'); s.addColorStop(0.5, '#c8d0e4'); s.addColorStop(1, '#8088a8');
                c.fillStyle = s; c.fill(p);
                c.fillStyle = '#4a4a66'; c.fill(oval(7, 4, 3, 0.9));
              }), 0, 0, 1, 0, 6, 4);
            });
          }
          // All better: a patch, sewn on last.
          const heart = Math.min(pop(between(t, 5.7, 6.1)), 1 - ease(between(t, 7.1, 7.5)));
          if (heart > 0.02) at(g, v.cx - 8, v.H - 52 - Math.sin(t * 5) * 1.6, () => { g.scale(heart * 2.6, heart * 2.6); g.translate(-5.5, -5.5); lay(g, love(v.unit, 0)); });
        });
      },
    },
  });

  // ---------- the great ball of yarn ----------
  // Rolls off across the screen getting smaller, and knits what came off it into one enormous jumper pattern.
  const HUES = ['#f0487a', '#fff4de', '#5ad0b8', '#ffc84a', '#4a78d0'];
  const FROG = ['..gg..gg..', '.gwkggkwg.', '.gggggggg.', 'gggggggggg', 'gkggggggkg', 'ggkkkkkkgg', '.gggggggg.'];
  const HEARTS = ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'];
  const CAR = ['....xxxxx.....', '...xwwxwwx....', '..xwwwxwwwx...', 'xxxxxxxxxxxxx.', 'xxxxxxxxxxxxxx', 'xxkkxxxxxkkxxx', '.kkkk...kkkk..', '..kk.....kk...'];
  const colorAt = (col, row, mid) => {
    const band = (r0, art, gap, pal, shift = 0) => { const r = row - r0; if (r < 0 || r >= art.length) return null; const c = wrap(col - mid + shift, gap); const ch = c < art[0].length ? art[r][c] : '.'; return pal[ch] || null; };
    if (row === 1 || row === 2) return HUES[(row + Math.floor(col / 2)) % 2 ? 1 : 0];
    return band(4, HEARTS, 11, { x: '#ff8aa8' }) || band(11, CAR, 22, { x: '#ffc84a', w: '#bfe8ff', k: '#fff4de' }, 7) || band(20, FROG, 16, { g: '#7ad06a', w: '#ffffff', k: '#2b2230' }, 5) || (row > 30 && (row + col) % 4 === 0 ? '#fff4de' : null) || (row < 10 ? '#d83468' : row < 19 ? '#2f9a94' : row < 28 ? '#3a5cb8' : '#d83468');
  };
  const CELL = 4;
  const fabric = (v) => {
    const cols = Math.ceil(v.W / CELL) + 2;
    const rows = Math.ceil(v.H / CELL) + 1;
    const k = Math.min(2.5, fine(v));
    return { rows, img: baked(`yarn.fabric.${cols}.${rows}`, cols * CELL, rows * CELL, k, (c) => {
      c.fillStyle = '#3a1830';
      c.fillRect(0, 0, cols * CELL, rows * CELL);
      const mid = Math.floor(cols / 2);
      const loop = P(`M${CELL * 0.5} ${CELL * 1.08}C${CELL * 0.02} ${CELL * 0.7} ${CELL * 0.02} ${CELL * 0.2} ${CELL * 0.2} ${CELL * 0.02}C${CELL * 0.46} ${CELL * 0.1} ${CELL * 0.5} ${CELL * 0.6} ${CELL * 0.5} ${CELL * 1.08}Z`);
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
        const color = colorAt(q, r, mid);
        for (const s of [0, 1]) {
          c.save();
          c.translate(q * CELL + (s ? CELL : 0), r * CELL);
          c.scale(s ? -1 : 1, 1);
          c.fillStyle = css(shade(color, s ? 0.86 : 1.04));
          c.fill(loop);
          c.restore();
        }
      }
    }) };
  };
  Object.assign(Moves, {
    'body.yarnball': {
      length: 10,
      roll: [0.6, 3], knit: [2.4, 6.2], tug: 7.4,
      step(car, t, dt, pose) {
        const away = between(t, 0.35, 0.6) * (1 - between(t, 9.1, 9.4));
        const rest = between(t, 6.2, 6.6) * (1 - between(t, 7.4, 7.7));
        pose.dy = away * 2 + rest * Math.abs(Math.sin(t * 6)) * 5;
        pose.spin = Math.sin(t * 7) * 0.04 * away;
      },
      under(car, t) {
        stage(car, (g, v) => {
          const { rows, img } = fabric(v);
          // Row by row, down from the top; the tug takes it back the same way.
          const done = ease(between(t, ...this.knit)) * rows;
          const lost = ease(between(t, this.tug, 9.2)) * rows;
          const n = Math.max(0, done - lost);
          if (n > 0) {
            const full = Math.floor(n);
            const part = (n - full) * v.W;
            const right = full % 2 === 0;
            const edge = full * CELL;
            g.save();
            const p = new Path2D();
            p.rect(0, -10, v.W, edge + 10);
            p.rect(right ? 0 : v.W - part, edge - 0.2, part, CELL + 0.2);
            g.shadowColor = 'rgba(30, 6, 30, 0.6)';
            g.shadowBlur = 5 * v.unit;
            g.fillStyle = '#3a1830';
            g.fill(p);
            g.shadowColor = 'transparent';
            g.clip(p);
            const breath = Math.sin(t * 2) * 0.5;
            at(g, -CELL, breath * 0.2, () => lay(g, img));
            const fall = g.createLinearGradient(0, 0, 0, v.H);
            fall.addColorStop(0, 'rgba(255, 255, 255, 0.12)');
            fall.addColorStop(1, 'rgba(30, 0, 30, 0.28)');
            g.fillStyle = fall;
            g.fillRect(0, 0, v.W, v.H);
            g.restore();
            const x = right ? part : v.W - part;
            if (n < rows && (done < rows || lost > 0)) {
              const busy = lost > 0 ? 0 : Math.sin(t * 40) * 0.24;
              if (!lost) { needle(g, x, edge + 5, 0.9 + busy, 40, '#5ad0f0'); needle(g, x, edge + 5, -0.9 - busy, 40, '#ffd84a'); }
              // The loose end, down to the ball or off to the cat.
              yarn(g, lost ? `M${x} ${edge + 4}C${mix(x, v.W, 0.4)} ${v.H * 0.9} ${v.W * 0.8} ${v.H * 0.55} ${v.W - 26} ${v.H * 0.6}` : `M${x} ${edge + 4}C${x} ${v.H - 4} ${v.cx + 40} ${v.H + 4} ${v.cx + 6} ${v.H - 26}`, 1.7, '#f0487a');
            }
          }
          // The ball has a run round first, with a thread behind it.
          const q = between(t, ...this.roll);
          if (q > 0 && q < 1) {
            const span = v.W * 0.5 + 30;
            const away = Math.sin(q * TAU) * span;
            const r = 12 + Math.abs(Math.cos(q * TAU)) * 6;
            const [x, y] = [v.cx + away, v.H - r + 1];
            yarn(g, `M${v.cx} ${v.H - 20}Q${(v.cx + x) / 2} ${v.H + 6 - Math.abs(away) * 0.02} ${x} ${v.H - 1.4}`, 1.5, '#f0487a');
            at(g, x, y, () => { g.scale(r / 14.6, r / 14.6); ball(g, fine(v), 14.6, away / r); });
          }
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          // A paw. There's always a paw.
          const q = between(t, 6.7, 9.4);
          if (q <= 0 || q >= 1) return;
          const k = fine(v);
          const reach = Math.min(pop(between(t, 6.7, 7.3)), 1 - ease(between(t, 8.9, 9.4)));
          const bat = t > 7.3 && t < 8.9 ? Math.sin((t - 7.3) * 9) * 0.16 : 0;
          const fit = Math.min(1, v.H / 100);
          at(g, v.W + 6 + (1 - reach) * 80, v.H * 0.36, () => {
            g.scale(fit, fit);
            g.rotate(-0.12 + bat);
            show(g, baked('yarn.paw', 84, 46, k, (c) => {
              patch(c, 'M86 6C60 4 40 6 26 8C10 6 2 14 3 24C4 35 14 40 28 37C44 40 66 40 86 40Z', '#f0a050', { thread: '#ffe0b0', lift: 1.4 });
              for (const x of [50, 62, 74]) patch(c, `M${x} 6Q${x + 5} 16 ${x + 2} 24Q${x + 9} 16 ${x + 7} 6Z`, '#c87028', { stitch: null, lift: 0 });
              patch(c, 'M27 9C10 7 3 14 4 24C5 34 14 39 28 36C34 28 34 16 27 9Z', '#fff4e4', { thread: '#e0a870', lift: 0.4 });
              for (const [x, y, r] of [[10, 15, 3.4], [7.4, 23, 3.4], [10, 31, 3.4], [19, 23, 5]]) patch(c, `M${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}A${r} ${r} 0 0 1 ${x - r} ${y}Z`, '#ff9ab0', { stitch: null, lift: 0.2, fuzz: 0.3 });
            }), 0, 0, 1, 0, 80, 22);
          });
        });
      },
    },

    // ---------- the quilt whale ----------
    // The whole sky is a quilt, and somebody turns it over. The whale's mother is on the other side.
    'body.quiltwhale': {
      length: 11,
      step(car, t, dt, pose) {
        const swim = ease(between(t, 1.8, 3)) * (1 - ease(between(t, 9, 10)));
        const top = car.world.H / car.world.S;
        pose.dy = swim * (Math.min(26, top - 62) + Math.sin(t * 1.9) * 6);
        pose.spin = swim * Math.cos(t * 1.9) * -0.13;
        if (t > 7.35 && !car.splash) { car.splash = true; stage(car, (g, v) => { for (const s of [-1, 1]) { spill(car, v, v.cx + s * v.W * 0.2, v.H - 16, 14, 190, spare); spill(car, v, v.cx + s * v.W * 0.2, v.H - 16, 14, 170, (k, i) => baked(`whale.star.${i % 2}`, 9, 9, k, (c) => patch(c, star5(4.5, 4.8, 4), ['#ffe08a', '#a8d8ff'][i % 2], { stitch: null, lift: 0.4 }))); } }); }
      },
      start: (car) => (car.splash = false),
      square: (k, i, size) => baked(`whale.square.${i}.${size}`, size, size, k, (c) => {
        const color = [...SKY, '#1a2456'][i % 6];
        patch(c, `M0 0H${size}V${size}H0Z`, color, { stitch: null, lift: 0, fuzz: 0, print: [prints.stars, null, prints.dots, null, prints.stars, prints.check][i % 6] });
        if (i % 6 === 1) patch(c, star5(size / 2, size / 2, size * 0.32), '#ffe08a', { lift: 0.7, thread: '#c88a2a' });
        if (i % 6 === 3) for (const [x, y, r] of [[0.3, 0.34, 0.1], [0.7, 0.62, 0.14], [0.34, 0.76, 0.07]]) patch(c, star5(x * size, y * size, r * size), '#fff4c8', { stitch: null, lift: 0.4 });
        running(c, `M0 0H${size}V${size}H0Z`, 'rgba(210, 222, 255, 0.85)', 1.4, 1.7);
      }),
      under(car, t) {
        stage(car, (g, v) => {
          const k = fine(v);
          const size = Math.max(22, Math.round(v.H / 4));
          const [cols, rows] = [Math.ceil(v.W / size), Math.ceil(v.H / size)];
          for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
            const x = (q + 0.5) * size - (cols * size - v.W) / 2;
            const y = (r + 0.5) * size;
            const far = Math.hypot(x - v.cx, y - v.H) / v.W;
            const turn = Math.min(ease(between(t, 0.2 + far * 1.7, 0.75 + far * 1.7)), 1 - ease(between(t, 9.2 + far * 1.4, 9.7 + far * 1.4)));
            if (turn <= 0.01) continue;
            at(g, x, y, () => {
              g.scale(Math.abs(Math.sin((turn * Math.PI) / 2)), 1);
              g.translate(-size / 2, -size / 2);
              lay(g, this.square(k, (q * 2 + r * 3) % 6, size));
              if (turn < 1) { g.fillStyle = `rgba(255, 244, 222, ${(1 - turn) * 0.8})`; g.fillRect(0, 0, size, size); }
            });
          }
          const night = Math.min(ease(between(t, 1.6, 2.4)), 1 - ease(between(t, 8.8, 9.4)));
          if (night < 0.01) return;
          // Moon up, lanterns of thread, then the sea.
          const mr = Math.min(20, v.H * 0.2);
          at(g, v.W * 0.8, mix(v.H + 30, mr + 7, pop(between(t, 1.7, 2.5)) * night), () => { g.scale(mr / 20, mr / 20); show(g, baked('whale.moon', 44, 44, k, (c) => { patch(c, 'M2 22A20 20 0 0 1 42 22A20 20 0 0 1 2 22Z', '#fff0b8', { lift: 2, thread: '#e0b050' }); for (const [x, y, r] of [[15, 15, 4], [29, 25, 5], [17, 31, 3]]) patch(c, `M${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}A${r} ${r} 0 0 1 ${x - r} ${y}Z`, '#f0d890', { stitch: null, lift: 0 }); }), 0, 0, 1, 0, 22, 22); });
          // The mother, going over.
          const q = between(t, 4.4, 7.4);
          if (q > 0 && q < 1) {
            const big = Math.min(2.6, v.H / 36);
            const x = mix(v.cx - v.W * 0.36, v.cx + v.W * 0.36, q);
            const y = v.H + 26 * big - Math.sin(q * Math.PI) * (v.H * 0.62 + 24 * big);
            at(g, x, y, () => {
              g.rotate(-Math.cos(q * Math.PI) * 0.75);
              g.scale(big, big);
              g.translate(-30, -13);
              Styles.wheelhouse.who = 'frog';
              const body = Styles.BODIES['body.quiltwhale'];
              const s = { time: t, run: t, speed: 0.3, look: 1, mood: 'ok' };
              Styles.felt.fluke(g, k, s);
              lay(g, baked('whale.mother', 60, 27, Math.min(5, k * big), (c) => body.draw(c)));
              Styles.felt.fin(g, k, s);
            });
          }
          this.sea(g, v, t, night, 0);
        });
      },
      sea(g, v, t, night, front) {
        const k = fine(v);
        const heave = t > 7.3 ? Math.exp(-(t - 7.3) * 1.6) * Math.sin((t - 7.3) * 9) * 9 : 0;
        for (const [n, color, print, y, speed] of [[0, '#3a4c9c', prints.dots, 27, 6], [0, '#4a68c0', prints.stripes, 19, 11], [1, '#5a8ad8', null, 8, 18]]) {
          if (n !== front) continue;
          const w = 48;
          const img = baked(`whale.sea.${color}`, w, 40, k, (c) => { c.beginPath(); c.rect(0, -9, w, 58); c.clip(); patch(c, `M${-w / 2} 6C${-w / 4} -3 ${-w / 4} -3 0 6S${w / 4} 15 ${w / 2} 6S${w * 0.75} -3 ${w} 6S${w * 1.25} 15 ${w * 1.5} 6V60H${-w / 2}Z`, color, { thread: '#e0f0ff', print, lift: 1.6 }); });
          const off = wrap(t * speed, w);
          for (let x = -off; x < v.W + w; x += w) at(g, x, v.H - (y + heave * (1 - Math.min(1, Math.abs(x - v.cx) / v.W))) * night + (1 - night) * 14, () => lay(g, img));
        }
      },
      over(car, t) {
        stage(car, (g, v) => {
          const night = Math.min(ease(between(t, 1.6, 2.4)), 1 - ease(between(t, 8.8, 9.4)));
          if (night > 0.01) this.sea(g, v, t, night, 1);
        });
      },
    },
  });

  // ---------- what the legendaries do all the time ----------
  Object.assign(Moves.always, {
    // Loses a little fluff.
    'body.yarnball'(car, dt) {
      drip(car, dt, 0.8 + car.speed * 7, (v) => bit(car, v, v.cx - 20 + Math.random() * 30, v.H - 24 - car.y / car.world.S, { vx: car.v * 0.3 - 14, vy: 8 + Math.random() * 14, life: 1.5, art: baked(`yarn.lint.${Math.floor(Math.random() * 3)}`, 8, 6, v.unit, (c) => yarn(c, 'M1 4Q3 0 4 3T7 3', 0.6, HUES[Math.floor(Math.random() * 4)])) }));
    },
    // Stars come loose and float off.
    'body.quiltwhale'(car, dt) {
      drip(car, dt, 0.9 + car.speed * 8, (v) => { const i = Math.floor(Math.random() * 2); bit(car, v, v.cx - 34 + Math.random() * 20, v.H - 20 - car.y / car.world.S, { vx: car.v * 0.3 - 10, vy: 12, life: 1.6, art: baked(`whale.drift.${i}`, 7, 7, v.unit, (c) => patch(c, star5(3.5, 3.7, 2.6), ['#ffe08a', '#a8d8ff'][i], { stitch: null, lift: 0.3 })) }); });
    },
  });
})();
