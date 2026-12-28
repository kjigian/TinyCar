// Signature moves for the ice cars.
(() => {
  const { stage, bit, ease, between, pop, hold, mix, fine, backdrop, reset, cue, spill, put, along, room, hash, wrap, TAU, at, oval, P, baked, lay } = Showtime;
  const { ice, etch, bubbles, drop, star, flake, cut, EDGE, COUPE } = Styles.frozen;
  const { ink, inside } = Styles.tools;
  const big = (v, id, w, h, draw) => cut(`big.${id}`, w, h, fine(v), draw);
  const far = (id, w, h, draw) => cut(`far.${id}`, w, h, 1.6, draw); // mountains, which don't need to be sharp
  const chunk = (k, i) => baked(`frozen.chunk.${i % 6}`, 7, 7, k, (c) => { c.translate(3.5, 3.5); c.rotate(i); ice(c, ['M-2.4 -1.6L1 -2.4L2.6 0.8L-0.6 2.4Z', 'M-1.6 -2L2 -0.6L0.4 2.2Z', 'M-2.4 0L0 -2.2L2.4 0.4L0.4 1.8Z'][i % 3], { chisel: 0.3, rim: 0.25 }); });
  const wet = (k, i) => baked(`frozen.wet.${i % 3}`, 5, 5, k, (c) => drop(c, 2.5, 2.5, 1.2 + (i % 3) * 0.4));
  const snowflake = (k, i) => baked(`frozen.flake.${i % 3}`, 6, 6, k, (c) => { c.translate(3, 3); ink(c, flake(1.5 + (i % 3) * 0.4), 0.8, EDGE); ink(c, flake(1.5 + (i % 3) * 0.4), 0.4, '#ffffff'); });
  const snow = (g, v, t, n, on, wind = 8) => { for (let i = 0; i < n; i++) { const q = wrap(hash(i, 1) + t * (0.14 + hash(i, 2) * 0.16), 1); g.fillStyle = `rgba(255, 255, 255, ${on * (0.5 + hash(i, 3) * 0.5)})`; g.fill(oval(wrap(hash(i, 4) * v.W - t * wind * (0.6 + hash(i, 5)), v.W), -4 + q * (v.H + 6), 0.4 + hash(i, 6) * 0.9)); } };
  const plaque = (g, v, x, y, z, text, size = 11) => { if (z < 0.02) return; at(g, x, y, () => { g.scale(z, z); g.font = `900 ${size}px "Trebuchet MS", system-ui, sans-serif`; const w = Math.round(g.measureText(text).width + size * 1.4); g.translate(-w / 2, -size); lay(g, big(v, `plaque.${text}`, w, size * 2, (c) => { const p = new Path2D(); p.roundRect(0, 0, w, size * 1.8, size * 0.5); ice(c, p, { chisel: 0.45, rim: 0.5, clear: 0.98 }); c.font = `900 ${size}px "Trebuchet MS", system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = size * 0.26; c.strokeStyle = 'rgba(255, 255, 255, 0.92)'; c.strokeText(text, w / 2, size * 0.96); c.fillStyle = '#164a78'; c.fillText(text, w / 2, size * 0.96); })); }); };
  const rink = (g, v, on, h = 7) => { const f = g.createLinearGradient(0, v.H - h, 0, v.H); f.addColorStop(0, '#e6f7fe'); f.addColorStop(1, '#8cc8e8'); g.fillStyle = f; g.fillRect(0, v.H - h * on, v.W, h + 1); g.fillStyle = 'rgba(255, 255, 255, 0.9)'; g.fillRect(0, v.H - h * on, v.W, 0.6); };

  Object.assign(Moves, {
    // ---------- up through the ice ----------
    'body.narwhal': {
      length: 8.8, start: reset, holes: [[2.1, 4, -1, 1], [4.5, 6.6, 1, -1]],
      step(car, t, dt, pose) {
        stage(car, (g, v) => {
          const R = room(v, 88, 0.29); const down = ease(between(t, 0.6, 1.3)); pose.dy = -44 * down; pose.dx = 0;
          for (const [a, b, from, to] of this.holes) if (t >= a - 0.1 && t < b) { const q = between(t, a, b); pose.dx = mix(from * R, to * R, q); pose.dy = mix(-44, -44, q) + Math.sin(q * Math.PI) * (v.H * 0.52 + 44); pose.sx = to; pose.spin = -Math.cos(q * Math.PI) * 0.75 * to; }
          if (t > 6.9) { const q = between(t, 6.9, 7.8); pose.dy = -44 * (1 - ease(q)) + Math.sin(q * Math.PI) * 14; pose.dx = 0; pose.sx = 1; pose.spin = 0; }
        });
        for (const [a, b, from, to] of this.holes) for (const [when, d] of [[a + 0.12, from], [b - 0.12, to]]) cue(car, t, when, (g, v) => { const x = v.cx + d * room(v, 88, 0.29); spill(car, v, x, v.H - 8, 22, 200, chunk); spill(car, v, x, v.H - 8, 26, 230, wet); });
        cue(car, t, 0.95, (g, v) => spill(car, v, v.cx, v.H - 6, 24, 150, wet)); cue(car, t, 7.1, (g, v) => { spill(car, v, v.cx, v.H - 8, 24, 180, chunk); spill(car, v, v.cx, v.H - 8, 20, 180, wet); });
      },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.4, 8.8, 0.6); backdrop(g, v, on, ['#0c1a44', '#1a4a78', '#7ac0dc']); g.globalAlpha = on;
          for (let j = 0; j < 4; j++) { const p = new Path2D(); for (let x = -8; x <= v.W + 8; x += 8) p.lineTo(x, 12 + j * 8 + Math.sin(x * 0.035 + t * 0.7 + j * 1.6) * 7); ink(g, p, 14 - j * 2, ['rgba(80, 255, 170, 0.15)', 'rgba(90, 220, 255, 0.15)', 'rgba(190, 120, 255, 0.14)', 'rgba(80, 255, 200, 0.12)'][j]); }
          along(v, 70, (x, i) => { const n = ((i % 2) + 2) % 2; put(g, far(`berg${n}`, 60, 46, (c) => ice(c, ['M2 46L10 20L20 25L30 2L41 18L48 12L58 46Z', 'M3 46V26L15 16L24 24L38 8L54 20L57 46Z'][n], { cell: 11 })), x, v.H - 46 + (1 - on) * 40); }); snow(g, v, t, Math.round(v.W / 7), on); g.globalAlpha = 1;
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.4, 8.8, 0.6); const R = room(v, 88, 0.29); rink(g, v, on, 11);
          // Cracks first. Then holes.
          const HOLES = [[1.5, -R], [3.9, R], [3.9, R], [6.2, -R], [0.7, 0], [6.6, 0]]; for (const [s0, x] of HOLES) { const q = ease(between(t, s0, s0 + 0.5)); const shut = 1 - ease(between(t, s0 + 3, s0 + 3.6)); if (q <= 0 || shut <= 0) continue; at(g, v.cx + x, v.H - 6, () => { g.fillStyle = '#0c3464'; g.fill(oval(0, 0, 24 * q * shut, 4 * q * shut)); g.strokeStyle = '#ffffff'; g.lineWidth = 0.8; g.stroke(oval(0, 0, 24 * q * shut, 4 * q * shut)); for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU + 0.3; etch(g, `M${Math.cos(a) * 22 * q} ${Math.sin(a) * 3.8 * q}l${Math.cos(a) * 12 * q} ${Math.sin(a) * 3 * q}l${Math.cos(a + 0.6) * 9 * q} ${Math.sin(a + 0.6) * 2 * q}`, 0.7, shut); } }); }
          // Judges, who live here.
          if (t > 6.9) for (const [i, n] of ['9', '10', '9'].entries()) { const z = pop(between(t, 7 + i * 0.12, 7.3 + i * 0.12)) * (1 - ease(between(t, 8.3, 8.7))); if (z > 0.02) at(g, v.cx + (i - 1) * 24, v.H * 0.34, () => { g.scale(z, z); ink(g, P('M0 14V4'), 1.4, EDGE); const p = new Path2D(); p.roundRect(-9, -10, 18, 15, 2.4); ink(g, p, 1.4, EDGE); g.fillStyle = '#ffffff'; g.fill(p); g.fillStyle = '#164a78'; g.font = '900 11px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 0, -2); }); }
        });
      },
    },

    // ---------- short programme ----------
    'body.iceskate': {
      length: 9.6, start: reset,
      way(v, t) { const a = ease(between(t, 1, 6)) * TAU * 2; const R = room(v, 96, 0.31); return [Math.sin(a) * R, Math.sin(a * 2) * 7 + 7]; },
      step(car, t, dt, pose) {
        stage(car, (g, v) => { const [x, y] = this.way(v, t); const [x2] = this.way(v, t + 0.04); pose.dx = x; pose.dy = t < 6 ? y : 7 * (1 - ease(between(t, 8.6, 9.2))); if (t < 6) { pose.sx = x2 < x - 0.1 ? -1 : 1; pose.spin = (x2 - x) * 0.03; } });
        const jump = between(t, 3.2, 3.9); if (jump > 0 && jump < 1) { pose.dy += Math.sin(jump * Math.PI) * 26; pose.sx *= Math.cos(jump * TAU * 2) || 0.05; }
        if (t > 6.1 && t < 8) { const s = (t - 6.1) * (10 + (t - 6.1) * 12); pose.sx = Math.cos(s); if (Math.abs(pose.sx) < 0.08) pose.sx = 0.08; pose.sy = 1 + between(t, 6.1, 7) * 0.12; }
        for (const s0 of [3.9, 6.1, 8]) cue(car, t, s0, (g, v) => spill(car, v, v.cx + pose.dx, v.H - 10, 20, 150, s0 === 8 ? snowflake : chunk));
      },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.4, 9.6, 0.6); backdrop(g, v, on, ['#15123a', '#4a3a8a', '#c87ab0']); g.globalAlpha = on;
          for (let i = 0; i < 3; i++) { const x = v.cx + (t < 6 ? this.way(v, t)[0] : 0); const from = v.W * (0.15 + i * 0.35); g.fillStyle = ['rgba(255, 240, 200, 0.16)', 'rgba(255, 180, 220, 0.16)', 'rgba(180, 220, 255, 0.16)'][i]; g.fill(P(`M${from - 2} -8L${x - 30} ${v.H}H${x + 30}L${from + 2} -8Z`)); }
          along(v, 9, (x, i) => { const y = 6 + Math.abs(((i % 8) + 8) % 8 - 4) * 1; g.fillStyle = ['#ffd23a', '#ff6a7a', '#7af0b0', '#7ac8ff'][((i % 4) + 4) % 4]; const lit = (i + Math.floor(t * 4)) % 2; g.globalAlpha = on * (lit ? 0.4 : 0.15); g.fill(oval(x, y, 2.8)); g.globalAlpha = on; g.fill(oval(x, y, 1)); });
          const HEAD = big(v, 'crowd', 60, 20, (c) => { c.fillStyle = '#1c1640'; for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) { const [x, y] = [i * 7.6 + r * 3.8, 8 + r * 5 + hash(i, r) * 2]; c.fill(oval(x, y, 2.8)); c.fill(P(`M${x - 4} 21C${x - 4} ${y + 2} ${x + 4} ${y + 2} ${x + 4} 21Z`)); if ((i + r) % 3 === 0) { c.fill(oval(x - 1.6, y - 2.6, 0.9)); c.fill(oval(x + 1.6, y - 2.6, 0.9)); } } }); along(v, 60, (x) => put(g, HEAD, x, v.H - 31 + Math.sin(t * 5 + x) * (t > 8 ? 1.6 : 0.3))); if (hash(Math.floor(t * 11), 2) > 0.7) star(g, hash(Math.floor(t * 11), 5) * v.W, v.H - 24, 4);
          rink(g, v, on, 17);
          // Its own track, scratched behind it: an eight, more or less.
          const p = new Path2D(); let first = true; for (let q = 1; q < Math.min(t, 6); q += 0.03) { const [x, y] = this.way(v, q); const [X, Y] = [v.cx + x, v.H - y * 0.9 - 1]; if (first) p.moveTo(X, Y); else p.lineTo(X, Y); first = false; } if (!first) { ink(g, p, 1, 'rgba(60, 130, 190, 0.7)'); ink(g, p, 0.45, '#ffffff'); } g.globalAlpha = 1;
        });
      },
      over(car, t) { stage(car, (g, v) => { if (t > 6.2 && t < 8) { g.strokeStyle = 'rgba(255, 255, 255, 0.7)'; g.lineWidth = 0.7; for (let i = 0; i < 6; i++) { const y = v.H - 9 - i * 8; const r = 24 + Math.sin(t * 20 + i) * 4; g.beginPath(); g.ellipse(v.cx, y, r, 4, 0, t * 14 + i, t * 14 + i + 2); g.stroke(); } } for (const [i, n] of ['6.0', '6.0', '0.4'].entries()) { const z = pop(between(t, 8.1 + i * 0.16, 8.36 + i * 0.16)) * (1 - ease(between(t, 9.2, 9.5))); if (z > 0.02) at(g, v.cx + (i - 1) * 32, v.H * 0.24, () => { g.scale(z, z); const q = new Path2D(); q.roundRect(-13, -8, 26, 16, 2); ink(g, q, 1.4, i === 2 ? '#a02a3a' : EDGE); g.fillStyle = '#ffffff'; g.fill(q); g.fillStyle = i === 2 ? '#c8283a' : '#164a78'; g.font = '900 11px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 0, 0.6); }); } }); },
    },

    // ---------- somebody left the sun on ----------
    'body.coldcase': {
      length: 13, start: reset, STEPS: 12,
      melt: (t) => (t < 2.2 ? 0 : t < 6 ? ease(between(t, 2.2, 6)) : t < 9.8 ? 1 : 0),
      step(car, t, dt, pose) { pose.hidden = t > 2.2 && t < 10; cue(car, t, 9.8, (g, v) => { spill(car, v, v.cx, v.H - 20, 40, 220, snowflake); spill(car, v, v.cx, v.H - 14, 20, 170, chunk); }); if (t > 2.6 && t < 6.2 && Math.random() < dt * 16) stage(car, (g, v) => bit(car, v, v.cx + (Math.random() - 0.5) * 66 - 9, v.H - 8 - 9 + 9, { vx: (Math.random() - 0.5) * 30, vy: 10, fall: 160, life: 0.5, front: true, art: wet(v.unit, Math.floor(Math.random() * 3)) })); },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.5, 13, 0.7); const hot = hold(t - 0.6, 1.4, 7.6, 0.6); const cold = ease(between(t, 9.1, 9.8)) * (1 - ease(between(t, 12.2, 13)));
          backdrop(g, v, on, ['#7ac8f0', '#dff4fd']); backdrop(g, v, on * hot, ['#ff9a4a', '#ffd88a', '#fff0c0']); backdrop(g, v, on * cold, ['#2a5a94', '#8ac4e4', '#e0f4fc']); g.globalAlpha = on;
          // It only wanted to see the car.
          const near = ease(between(t, 0.8, 2.6)) * (1 - ease(between(t, 8, 9))); if (near > 0.01) at(g, v.cx + room(v, 96, 0.3) + (1 - near) * 30, mix(-30, v.H * 0.36, near), () => { const r = 17; g.save(); g.rotate(t * 0.4); for (let i = 0; i < 14; i++) { g.rotate(TAU / 14); const l = r + 9 + Math.sin(t * 6 + i * 2) * 2.4; g.fillStyle = i % 2 ? '#ffb03a' : '#ffd84a'; g.fill(P(`M-3.6 ${-r - 1.6}L0 ${-l}L3.6 ${-r - 1.6}Z`)); } g.restore(); const f = g.createRadialGradient(-4, -5, 1, 0, 0, r); f.addColorStop(0, '#fff6c0'); f.addColorStop(1, '#ffc83a'); g.fillStyle = f; g.fill(oval(0, 0, r)); const sad = t > 5; g.fillStyle = '#7a4a10'; for (const d of [-6, 3]) g.fill(oval(d - 2, sad ? 1 : -1, 1.7, 2.3)); ink(g, P(sad ? 'M-9 9Q-3 5 2 9' : 'M-10 5Q-3 12 4 5'), 1.4, '#7a4a10'); if (sad) for (const d of [-12, 5]) ink(g, P(`M${d} -5l5 ${d < 0 ? -2 : 2}`), 1.1, '#7a4a10'); g.fillStyle = 'rgba(255, 120, 80, 0.4)'; for (const d of [-12, 5]) g.fill(oval(d, 4.4, 2.4, 1.5)); });
          for (let i = 0; i < 4; i++) { g.globalAlpha = on * hot * 0.5; const p = new Path2D(); for (let y = v.H; y > v.H * 0.4; y -= 3) p.lineTo(v.cx - 60 + i * 40 + Math.sin(y * 0.2 + t * 5 + i) * 2, y); ink(g, p, 1.4, 'rgba(255, 255, 255, 0.6)'); } g.globalAlpha = on;
          snow(g, v, t, Math.round((v.W / 4) * cold), cold, 40); g.fillStyle = cold > 0.5 ? '#e8f6fd' : hot > 0.5 ? '#f0d8a0' : '#c8e4f0'; g.fillRect(0, v.H - 5, v.W, 6);
          if (t <= 2.2 || t >= 10) { g.globalAlpha = 1; return; }
          const m = this.melt(t); const lv = Math.round(m * this.STEPS); const pool = ease(between(t, 2.8, 6.2)) * (t < 9.8 ? 1 : 0);
          if (pool > 0) { g.fillStyle = 'rgba(30, 90, 140, 0.75)'; g.fill(oval(v.cx, v.H - 3.4, 22 + pool * 50, 3.8 * pool + 0.6)); g.fillStyle = '#a4dcf4'; g.fill(oval(v.cx, v.H - 3.7, 21.4 + pool * 49.4, 3.4 * pool + 0.4)); g.fillStyle = 'rgba(255, 255, 255, 0.8)'; g.fill(oval(v.cx - 26 * pool, v.H - 4.8, 12 * pool, 0.6)); }
          const swim = t > 6; const back = t > 9.4;
          // Sags one careful step at a time.
          if (lv < this.STEPS || !swim) { const q = lv / this.STEPS; const img = cut(`melt.${lv}`, 70, 34, fine(v), (c) => { c.translate(1, 3); const drop0 = q * 17; c.translate(0, drop0); c.scale(1, 1 - q * 0.62); ice(c, (g2) => { g2.fill(P(COUPE)); g2.fill(P('M6 13L1.4 6.6L10 9.6L14 12.6Z')); }, { melt: q, cell: 5.6 }); }); const gone = 1 - ease(between(m, 0.86, 1)); g.globalAlpha = on * gone; put(g, img, v.cx, v.H - 5 + 0, [34, 28]); g.globalAlpha = on; const wh = big(v, 'disc', 12, 12, (c) => { c.translate(6, 6); ice(c, oval(0, 0, 4.4), { chisel: 0.35 }); etch(c, flake(3.5), 0.45); }); const roll = ease(between(t, 4.2, 6.2)); for (const d of [-1, 1]) at(g, v.cx + d * (18.5 + roll * 46), v.H - 5.4, () => { g.rotate(d * roll * 9); g.globalAlpha = on * (1 - ease(between(t, 6.6, 7.4))); g.translate(-6, -6); lay(g, wh); }); }
          // Out at last. He'd like it noted that the water is lovely.
          const bob = Math.sin(t * 3) * 0.8; const x = swim && !back ? Math.sin((t - 6) * 1.5) * 26 : 0; const y = swim ? 9 + bob : mix(21, 9, ease(between(t, 3, 6))); at(g, v.cx + 4 + x, v.H - y, () => { if (swim) { ink(g, oval(0, 4, 8, 2.8), 3.4, '#a8283a'); ink(g, oval(0, 4, 8, 2.8), 2.6, '#ff6a7a'); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; g.fillStyle = '#ffffff'; g.fill(oval(Math.cos(a) * 8, 4 + Math.sin(a) * 2.8, 1.3, 0.9)); } } Styles.driverAt(g, 'frozen', 0, 0, { look: swim ? (Math.cos((t - 6) * 1.5) > 0 ? 1 : -1) : 1, mood: back ? 'scared' : t % 2 < 0.14 ? 'blink' : 'ok' }, 0, fine(v)); if (swim && !back) { ink(g, P('M-5 -3H5'), 1, '#16405e'); for (const d of [-2, 2]) { const p = new Path2D(); p.roundRect(d - 1.7, -4.4, 3.4, 2.7, 0.9); g.fillStyle = '#16405e'; g.fill(p); g.fillStyle = 'rgba(255, 255, 255, 0.5)'; g.fillRect(d - 1, -4, 0.8, 1.6); } } }); if (swim && !back) at(g, v.cx - 22 + Math.sin(t * 1.1) * 12, v.H - 4.6, () => { g.scale(Math.cos(t * 1.1) > 0 ? 1 : -1, 1); g.fillStyle = '#ff8a3a'; g.fill(P('M-3.6 0C-2 -2.2 1.8 -2 3.4 0ZM-3 0L-5.6 -1.7L-5 0Z')); }); g.globalAlpha = 1;
        });
      },
      over(car, t) { stage(car, (g, v) => { const show = (a, b) => Math.min(pop(between(t, a, a + 0.35)), 1 - ease(between(t, b, b + 0.25))); plaque(g, v, v.cx, v.H * 0.2, show(6.7, 8.4), 'case closed', 9); plaque(g, v, v.cx, v.H * 0.2, show(10.3, 12), 'case reopened', 9); if (t > 9.6 && t < 10.2) { g.fillStyle = `rgba(240, 250, 255, ${1 - Math.abs(t - 9.86) * 3.2})`; if (Math.abs(t - 9.86) < 0.31) g.fillRect(0, -12, v.W, v.H + 12); } }); },
    },

    // ---------- it was never asleep ----------
    'body.mammoth': {
      length: 13.2, start: reset, out: 3.6, back: 10.9,
      step(car, t, dt, pose) {
        pose.hidden = t > this.out && t < this.back; if (t > 1.2 && t < this.out) { const q = between(t, 1.2, this.out); pose.dx = Math.sin(t * (30 + q * 40)) * q * 1.8; pose.spin = Math.sin(t * 24) * q * 0.03; }
        for (const s0 of [1.6, 2.3, 2.9]) cue(car, t, s0, (g, v) => spill(car, v, v.cx, v.H - 24, 8, 110, chunk)); cue(car, t, this.out, (g, v) => { spill(car, v, v.cx, v.H - 24, 60, 290, chunk); spill(car, v, v.cx, v.H - 24, 20, 200, snowflake); }); for (let i = 0; i < 9; i++) cue(car, t, 6.2 + i * 0.42, (g, v) => { for (let q = 0; q < 9; q++) bit(car, v, hash(i, q) * v.W, 0, { vx: (Math.random() - 0.5) * 30, vy: -40, fall: 190, life: 1.2, front: true, art: (q % 3 ? chunk : snowflake)(v.unit, q + i) }); }); cue(car, t, this.back, (g, v) => { spill(car, v, v.cx, v.H - 20, 30, 170, snowflake); });
      },
      beast(v) {
        const fur = (c, d, color) => { ink(c, P(d), 1.4, '#2e1a10'); c.fillStyle = color; c.fill(P(d)); inside(c, P(d), () => { c.strokeStyle = 'rgba(40, 20, 10, 0.4)'; c.lineWidth = 0.6; c.beginPath(); for (let i = 0; i < 90; i++) { const [x, y] = [hash(i, 1) * 74, hash(i, 2) * 60]; c.moveTo(x, y); c.lineTo(x - 1, y + 4.4); } c.stroke(); c.strokeStyle = 'rgba(255, 210, 160, 0.25)'; c.beginPath(); for (let i = 0; i < 50; i++) { const [x, y] = [hash(i, 5) * 74, hash(i, 6) * 40]; c.moveTo(x, y); c.lineTo(x - 0.8, y + 3.4); } c.stroke(); }); };
        return { body: big(v, 'mbody', 74, 56, (c) => fur(c, 'M3 34C0 20 8 10 24 10C32 8 38 12 44 6C50 -2 66 0 69 12C71 22 68 30 62 32C60 38 56 41 50 41L46 45L42 41L37 46L33 42L27 46L23 42L17 46L13 42L7 45C4 42 3.6 38 3 34Z', '#8a5230')), leg: big(v, 'mleg', 14, 24, (c) => { fur(c, 'M1 0H13L12.4 22H1.6Z', '#74421f'); c.fillStyle = '#d8c0a0'; for (const x of [3.4, 7, 10.6]) c.fill(oval(x, 21, 1.5, 1.2)); }), ear: big(v, 'mear', 16, 20, (c) => fur(c, 'M13 1C4 0 0 8 3 16C8 21 14 16 15 8Z', '#6a3a1c')) };
      },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.5, 13.2, 0.7); const stomp = t > 6 && t < 10 ? Math.max(0, Math.sin((t - 6) * 7.5)) : 0; const shake = t > 6 && t < 10 ? Math.sin(t * 60) * (1 - Math.min(1, stomp * 3)) * 0.8 : 0;
          backdrop(g, v, on, ['#12305a', '#3a7aa8', '#bfe4f4']); g.globalAlpha = on; g.save(); g.translate(0, shake);
          along(v, 96, (x, i) => { const n = ((i % 2) + 2) % 2; put(g, far(`cliff${n}`, 98, 80, (c) => ice(c, ['M0 80V30L16 18L30 28L48 4L62 22L80 12L98 34V80Z', 'M0 80V34L20 10L40 26L56 14L74 30L98 30V80Z'][n], { cell: 15, chisel: 0.9 })), x, v.H - 80 + (1 - on) * 60, [0, 0], 0, 1); }); g.fillStyle = 'rgba(16, 48, 90, 0.38)'; g.fillRect(0, -4, v.W, v.H + 8); snow(g, v, t, Math.round(v.W / 5), on, 14);
          // The people with the lamps, reconsidering.
          for (const d of [-1, 1]) { const run = ease(between(t, this.out + 0.2, this.out + 2)); const x = v.cx + d * (room(v, 92, 0.3) + run * v.W * 0.5); const f = Math.floor(t * 10) % 2; at(g, x, v.H - 5, () => { ink(g, P(run > 0 && run < 1 ? (f ? 'M-2 -7L-5 0M2 -7L4 -1' : 'M-2 -7L-1 0M2 -7L6 -2') : 'M-2 -7V0M2 -7V0'), 2, '#16283e'); const p = P('M-4.4 -6C-5 -17 5 -17 4.4 -6Z'); ink(g, p, 1.2, '#16283e'); g.fillStyle = d < 0 ? '#ff8a3a' : '#3aa8e0'; g.fill(p); g.fillStyle = '#5fc080'; ink(g, oval(0, -17, 3.4), 1.1, '#16283e'); g.fill(oval(0, -17, 3.4)); g.fillStyle = '#ffd23a'; g.fill(P('M-4 -18C-4 -23 4 -23 4 -18Z')); g.fillStyle = '#ffffff'; for (const e of [-1.2, 1.4]) g.fill(oval(e, -16.8, 1)); g.fillStyle = '#16283e'; for (const e of [-1.2, 1.4]) g.fill(oval(e - d * 0.3, -16.8, t > this.out - 0.8 ? 0.35 : 0.6)); if (t < this.out) { g.fillStyle = 'rgba(255, 246, 190, 0.3)'; g.fill(P(`M${-d * 2} -21L${-d * 70} -44L${-d * 70} -2Z`)); } }); }
          g.fillStyle = '#eef8fd'; g.fillRect(0, v.H - 5, v.W, 9);
          if (t > this.out && t < this.back) {
            const { body, leg, ear } = this.beast(v); const z = Math.min(1.35, v.H / 72) * mix(0.7, 1, pop(between(t, this.out, this.out + 0.4))); const walk = t > 5.9 && t < 10 ? (t - 6) * 7.5 : 0; const call = ease(between(t, 4.5, 4.9)) * (1 - ease(between(t, 5.7, 6))); const settle = ease(between(t, 10, 10.6));
            at(g, v.cx + (walk ? Math.sin((t - 6) * 1.57) * room(v, 40, 0.14) : 0), v.H - 4, () => { g.scale(z, z); g.rotate(call * -0.07);
              [[-24, 0], [-9, 3.1], [8, 1.5], [20, 4.6]].forEach(([x, o]) => { const up = walk ? Math.max(0, Math.sin(walk + o)) * 6 : 0; put(g, leg, x, -up, [7, 23]); });
              const tail = Math.sin(t * 5) * 0.4; at(g, -33, -32, () => { g.rotate(0.4 + tail); ink(g, P('M0 0Q-4 6 -2 13'), 2.8, '#2e1a10'); ink(g, P('M0 0Q-4 6 -2 13'), 1.7, '#74421f'); }); const breathe = Math.sin(t * 3) * 0.5; put(g, body, 0, -12 - breathe, [36, 46]);
              // Trunk: up for the announcement.
              const c1 = mix(6, 14, call); const d = call > 0.02 ? `M31 -34C${36 + c1} -30 ${40 + c1 * 0.5} ${-36 - call * 12} ${36 + call * 8} ${-42 - call * 14}` : `M31 -34C41 -30 40 -18 ${37 + Math.sin(t * 2) * 2} -12`; ink(g, P(d), 8.4, '#2e1a10'); ink(g, P(d), 6.6, '#8a5230'); g.save(); g.setLineDash([0.8, 2.6]); ink(g, P(d), 6, 'rgba(50, 26, 12, 0.35)'); g.restore(); for (const o of [0, 3]) { const q = P(`M${24 + o} -26C${27 + o} -10 ${43 + o} -8 ${47 + o} ${-21 + o}`); ink(g, q, 4.4, '#5a4a30'); ink(g, q, 3.1, '#fff4d8'); } put(g, ear, 10, -42, [10, 2], Math.sin(t * 4) * 0.1 - call * 0.4);
              const sleepy = t > 10.1; for (const e of [22, 29]) { g.fillStyle = '#ffffff'; if (sleepy) ink(g, P(`M${e - 2} -39q2 1.6 4 0`), 1, '#2e1a10'); else { ink(g, oval(e, -39, 2.5), 0.9, '#2e1a10'); g.fill(oval(e, -39, 2.5)); g.fillStyle = '#1a0e08'; g.fill(oval(e + 0.8, -38.8, 1.3)); } }
              // Whoever's driving never left the roof.
              at(g, -12, -53 - breathe - (walk ? Math.abs(Math.sin(walk)) * 1.4 : 0), () => Styles.driverAt(g, 'frozen', 0, 0, { look: 1, mood: t < 5 ? 'scared' : 'ok' }, 0, fine(v)));
            });
            if (settle > 0) { g.globalAlpha = on * settle * 0.9; const w = v.wide * 1.02 * settle; const fz = big(v, 'refreeze', 60, 70, (c) => ice(c, 'M3 12L20 4L42 6L57 14V70H2Z', { cell: 11, clear: 0.6 })); at(g, v.cx, v.H - 3, () => { g.scale((w / 60) * 2.5, settle * 1.28); g.translate(-30, -70); lay(g, fz); }); g.globalAlpha = on; }
          }
          g.restore(); g.globalAlpha = 1;
        });
      },
      over(car, t) { stage(car, (g, v) => { const show = (a, b) => Math.min(pop(between(t, a, a + 0.3)), 1 - ease(between(t, b, b + 0.25))); if (t < this.out) { const n = [1.6, 2.3, 2.9].filter((s0) => t > s0).length; for (let i = 0; i < n * 3; i++) at(g, v.cx - 14 + hash(i, 1) * 34, v.H - 9 - hash(i, 2) * 24, () => { g.rotate(hash(i, 3) * 6); etch(g, 'M0 0L5 -3L7 1L13 -2M5 -3L4 -8', 0.8); }); } plaque(g, v, v.cx + room(v, 96, 0.3), v.H * 0.2, show(4.6, 5.7) * (1 + Math.sin(t * 40) * 0.03), 'PFFFRRRT', 13); plaque(g, v, v.cx, v.H * 0.14, show(11.2, 12.4), 'who thawed him', 8); if (t > this.out && t < this.out + 0.25) { g.fillStyle = `rgba(255, 255, 255, ${0.8 - (t - this.out) * 3.2})`; g.fillRect(0, -12, v.W, v.H + 12); } }); },
    },
  });
  void bubbles;
})();
