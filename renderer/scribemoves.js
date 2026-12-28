// Signature moves for the manuscript cars.
(() => {
  const { stage, bit, ease, between, pop, hold, mix, fine, backdrop, reset, cue, spill, put, along, room, hash, wrap, TAU, at, oval, P, baked } = Showtime;
  const { cut, leaf, ill, line, hatch, gold, vine, letters, script, rabbit, eye, INK, VERM, BLUE, GREEN, GOLD, PARCH, FLESH, WHITE, GREY, SKY, BROWN, FONT } = Styles.scribe;
  const big = (v, id, w, h, draw) => cut(`big.${id}`, w, h, fine(v), draw);
  const star = (k, i) => baked(`scribe.spark.${i % 3}`, 5, 5, k, (c) => leaf(c, (g) => { g.translate(2.5, 2.5); const p = new Path2D(); for (let q = 0; q < 10; q++) { const a = (q / 10) * TAU; const r = q % 2 ? 0.8 : 2.1; p.lineTo(Math.cos(a) * r, Math.sin(a) * r); } p.closePath(); ill(g, p, [GOLD, '#ffe98a', VERM][i % 3], 0.3); }, 0.3));
  const curl = (k, i) => baked(`scribe.curl.${i % 6}`, 6, 6, k, (c) => { c.translate(3, 3); Styles.STYLES.scribe.puff(c, i % 3); });
  // What the page says is happening.
  const scroll = (g, v, x, y, z, text, color = VERM, size = 9) => { if (z < 0.02) return; at(g, x, y, () => { g.scale(z, z); g.font = `700 ${size}px ${FONT}`; const w = Math.round(g.measureText(text).width + 12); g.translate(-w / 2 - 6, -size); g.drawImage; Styles.lay(g, big(v, `scroll.${text}`, w + 12, size * 2 + 2, (c) => { const h = size * 1.7; ill(c, `M0 4H8V${h + 3}H0L2.6 ${h / 2 + 3.4}ZM${w + 12} 4H${w + 4}V${h + 3}H${w + 12}L${w + 9.4} ${h / 2 + 3.4}Z`, color, 0.5); ill(c, `M6 1Q${w / 2 + 6} -1 ${w + 6} 1V${h}Q${w / 2 + 6} ${h - 2} 6 ${h}Z`, WHITE, 0.55); letters(c, text, w / 2 + 6, h / 2 + 0.2, size, color, w - 6); })); }); };
  const page = (g, v, on, id) => backdrop(g, v, on, ['#f3e6c2', '#e6d2a0'], () => { const img = cut(`big.lines.${id}`, 44, 60, 2, (c) => { script(c, 2, 4, 38, 24, 2.4, '#8a6a4a'); }, 0); along(v, 50, (x) => put(g, img, x, 0)); if (v.H > 70) { const letter = cut(`big.capital.${id}`, 30, 34, 3, (c) => { ill(c, 'M0 0H29V33H0Z', id === 'a' ? VERM : BLUE, 0.7); gold(c, 'M2 2H27V31H2Z', 0.4, [0, 0, 30]); ill(c, 'M4 4H25V29H4Z', id === 'a' ? BLUE : VERM, 0.4); letters(c, id === 'a' ? 'D' : 'W', 14.6, 17, 24, '#ffe98a'); vine(c, 27, 30, 1, 1); }); along(v, 150, (x) => put(g, letter, x + 30, 10)); } });
  const sky = (g, v, on, color) => backdrop(g, v, on, [color], () => { g.fillStyle = '#ffe98a'; for (let y = 4; y < v.H - 8; y += 7) for (let x = (y % 2) * 4; x < v.W; x += 8) g.fill(oval(x, y, 0.36)); });
  const field = (g, v, on, color = GREEN) => { const h = 6 * on; g.fillStyle = INK; g.fillRect(0, v.H - h - 0.5, v.W, h + 2); g.fillStyle = color; g.fillRect(0, v.H - h, v.W, h + 2); };

  Object.assign(Moves, {
    // ---------- ties itself in a knot, with some fire ----------
    'body.knotdragon': {
      length: 7.6, start: reset,
      way(v, t) { const a = ease(between(t, 0.9, 6)) * TAU * 2; const R = room(v, 92, 0.3); return [Math.sin(a) * R, 13 + Math.sin(a * 1.5) * 13 + 4 * Math.sin(a * 3), a]; },
      step(car, t, dt, pose) {
        const on = hold(t, 0.9, 7.2, 0.9);
        stage(car, (g, v) => { const [x, y] = this.way(v, t); const [x2] = this.way(v, t + 0.05); pose.dx = x * on; pose.dy = y * on; pose.sx = x2 < x - 0.2 ? -1 : 1; pose.spin = Math.sin(t * 5) * 0.09 * on; });
        for (const s0 of [1.6, 2.9, 4.2, 5.4]) cue(car, t, s0, (g, v) => { for (let i = 0; i < 26; i++) bit(car, v, v.cx + pose.dx + pose.sx * 32 - 9, v.H - pose.dy - 14, { vx: pose.sx * (60 + Math.random() * 420), vy: 20 + Math.random() * 110, fall: 50, life: 0.7 + Math.random() * 0.7, front: true, art: baked(`scribe.flame.${i % 3}`, 8, 7, v.unit, (c) => leaf(c, (q) => ill(q, 'M1 4C2 1 4 2 4 0C7 1 8 4 5.6 6C3 7 1 6 1 4Z', [VERM, GOLD, '#e07a2a'][i % 3], 0.35), 0.35)) }); });
        cue(car, t, 6.1, (g, v) => spill(car, v, v.cx, v.H * 0.5, 22, 150, star));
      },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.5, 7.6, 0.6); page(g, v, on, 'a');
          // The tail, over and under and over.
          const from = Math.max(0.9, t - 3.4); const pts = []; for (let q = from; q <= Math.min(t, 6); q += 0.035) { const [x, y] = this.way(v, q); pts.push([v.cx + x, v.H - y - 12]); }
          const tight = ease(between(t, 5.9, 6.3)); g.globalAlpha = on * (1 - ease(between(t, 6.4, 7)));
          if (pts.length > 3) for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]].map(([x, y]) => [mix(x, v.cx, tight * 0.7), mix(y, v.H * 0.45, tight * 0.6)]); const p = new Path2D(); p.moveTo(...a); p.lineTo(...b); const w = 1.6 + (i / pts.length) * 4; const front = i % 26 < 17; if (front) { line(g, p, w + 1.8, PARCH); } line(g, p, w + 0.9, INK); line(g, p, w, i % 26 < 13 ? GREEN : BLUE); if (i % 3) line(g, p, 0.5, '#d8e89a'); }
          g.globalAlpha = on; scroll(g, v, v.cx, v.H * 0.24, Math.min(pop(between(t, 6.1, 6.5)), 1 - ease(between(t, 7, 7.3))), 'finis', VERM, 13); g.globalAlpha = 1;
        });
      },
    },

    // ---------- they lit a fire on it ----------
    'body.islandwhale': {
      length: 9.4, start: reset,
      step(car, t, dt, pose) {
        const sea = ease(between(t, 0.3, 1.2)) * (1 - ease(between(t, 8.5, 9.2)));
        pose.dy = sea * (9 + Math.sin(t * 2) * 1.6); pose.spin = sea * Math.sin(t * 1.6) * 0.04;
        if (t > 4.3 && t < 6.3) { pose.dy = mix(pose.dy, -62, ease(between(t, 4.3, 5.1))); pose.spin = 0.35 * between(t, 4.3, 4.9); }
        if (t >= 6.3 && t < 8.2) { const q = between(t, 6.3, 8.2); pose.dy = mix(-50, 9, q) + Math.sin(q * Math.PI) * 58; pose.spin = mix(-0.7, 0.25, q); }
        for (const [when, n] of [[4.7, 26], [6.45, 40], [8.1, 34]]) cue(car, t, when, (g, v) => spill(car, v, v.cx, v.H - 14, n, 200, (k, i) => baked(`scribe.drop.${i % 3}`, 5, 6, k, (c) => leaf(c, (q) => ill(q, 'M2.5 0C3.4 2 4.6 3 4.4 4.2C4 6 1 6 0.6 4.2C0.4 3 1.6 2 2.5 0Z', [SKY, BLUE, WHITE][i % 3], 0.3), 0.3))));
      },
      sea(g, v, t, n, h, color) { const p = new Path2D(); p.moveTo(-6, v.H + 4); for (let x = -8; x <= v.W + 8; x += 8) { const y = v.H - h + Math.sin(x * 0.05 + t * 1.5 + n * 2) * 1.6; p.quadraticCurveTo(x - 4, y - 3.4, x, y); } p.lineTo(v.W + 8, v.H + 4); p.closePath(); ill(g, p, color, 0.6); for (let i = 0; i < v.W / 13; i++) line(g, `M${i * 13 + ((n * 7 + t * 5) % 13)} ${v.H - h * 0.55 + (i % 2) * 2}q2 -1.8 4 0`, 0.35, WHITE); },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.4, 9.4, 0.5); const sea = ease(between(t, 0.3, 1.2)) * (1 - ease(between(t, 8.5, 9.2))); page(g, v, on, 'b'); g.globalAlpha = on;
          // Two boats of monks, extremely pleased with their new island.
          const boat = big(v, 'monks', 34, 26, (c) => { ill(c, 'M1 15C4 25 30 25 33 14L27 16.6H6Z', BROWN, 0.5); for (let i = 0; i < 3; i++) { const x = 9 + i * 7; ill(c, `M${x - 3} 17C${x - 3} 9 ${x + 3} 9 ${x + 3} 17Z`, [BROWN, VERM, BLUE][i], 0.4); ill(c, oval(x, 8, 2.3), FLESH, 0.35); line(c, `M${x - 2.2} 7Q${x} 5 ${x + 2.2} 7`, 0.9, INK); eye(c, x - 0.7, 8, 0.6); eye(c, x + 0.9, 8, 0.6); } line(c, 'M29 15V0', 0.8, INK); ill(c, 'M29 0.4H38L36 3L38 5.6H29Z', VERM, 0.3); });
          for (const d of [-1, 1]) { const come = ease(between(t, 0.8, 2.2)); const thrown = between(t, 6.4, 8.3); const x = v.cx + d * mix(v.W * 0.7, room(v, 74, 0.25), come) + d * thrown * 60; const y = v.H - 12 - Math.sin(t * 2 + d) * 1.4 - Math.sin(thrown * Math.PI) * 34; put(g, boat, x, y, [17, 20], Math.sin(t * 1.7 + d) * 0.07 + thrown * d * 6.3, -d, 1); }
          this.sea(g, v, t, 0, 15 * sea, SKY); g.globalAlpha = 1;
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          const sea = ease(between(t, 0.3, 1.2)) * (1 - ease(between(t, 8.5, 9.2)));
          const f = Math.floor(t * 8) % 2; const fire = ease(between(t, 2.3, 3.8)) * (t < 4.4 ? 1 : 0);
          if (fire > 0.02) at(g, v.cx + 9, v.H - 36, () => { g.scale(fire * 1.7, fire * 1.7); ill(g, `M-4 6C-6 1 -3 1 -3 -3C0 -1 0 -5 ${f} -8C3 -5 2 -2 5 -3C5 1 6 3 4 6Z`, VERM, 0.4); ill(g, `M-2 6C-3 3 -1 3 0 ${-1 - f}C2 2 3 4 2 6Z`, GOLD, 0.25); });
          this.sea(g, v, t, 1, 10 * sea, '#5a82b8'); this.sea(g, v, t + 1, 2, 5.4 * sea, BLUE);
          scroll(g, v, v.cx, v.H * 0.16, Math.min(pop(between(t, 1.7, 2)), 1 - ease(between(t, 2.7, 2.9))), 'land!', GREEN, 10); scroll(g, v, v.cx, v.H * 0.16, Math.min(pop(between(t, 3.1, 3.4)), 1 - ease(between(t, 4.1, 4.3))), 'is it breathing', BLUE, 9); scroll(g, v, v.cx, v.H * 0.3, Math.min(pop(between(t, 5, 5.2)), 1 - ease(between(t, 6, 6.2))), 'not land', VERM, 11);
        });
      },
    },

    // ---------- the joust ----------
    'body.joustsnail': {
      length: 11.2, start: reset,
      step(car, t, dt, pose) {
        stage(car, (g, v) => { const R = room(v, 86, 0.28); const out = ease(between(t, 0.9, 1.9)); const run = between(t, 2.9, 5.2); const home = ease(between(t, 9.4, 10.5)); const fast = run < 0.8 ? run * 0.55 : mix(0.44, 1.08, (run - 0.8) / 0.2); pose.dx = mix(mix(0, -R, out) + fast * R * 0.95, 0, home); if (t > 5.2) pose.dx += Math.sin(Math.min(1, (t - 5.2) * 4) * Math.PI) * -4 * (1 - home); });
        pose.dy = t > 6.6 && t < 9.2 ? Math.abs(Math.sin(t * 5)) * 4 : 0; pose.spin = t > 5.1 && t < 5.4 ? -0.09 : 0;
        cue(car, t, 5.15, (g, v) => { spill(car, v, v.cx + 34, v.H - 24, 34, 210, star); });
        for (const s0 of [6.8, 7.4, 8, 8.6]) cue(car, t, s0, (g, v) => { for (let i = 0; i < 16; i++) bit(car, v, Math.random() * v.W, 0, { vx: (Math.random() - 0.5) * 30, vy: -30 - Math.random() * 30, fall: 20, life: 2.2, front: true, art: (i % 2 ? curl : star)(v.unit, i) }); });
      },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.6, 11.2, 0.7); const k = fine(v); sky(g, v, on, BLUE); g.globalAlpha = on;
          const cheer = t > 5.2 && t < 9.4;
          const stand = (f) => cut(`big.stands${f}`, 48, 40, k, (c) => { ill(c, 'M-1 41V12H49V41Z', WHITE, 0.5); for (let x = 0; x < 48; x += 8) ill(c, `M${x} 41V26H${x + 4}V41Z`, VERM, 0); line(c, 'M-1 26H49', 0.6); ill(c, 'M-1 3H49V6L44 11L39 6L34 11L29 6L24 11L19 6L14 11L9 6L4 11L-1 7Z', VERM, 0.5); gold(c, 'M-1 1H49V4H-1Z', 0.35, [0, 0, 24]); for (let i = 0; i < 6; i++) { const x = 4 + i * 8; const up = f && (i % 2) ? 2.4 : f ? 0 : i % 3 === 0 ? 1 : 0; ill(c, `M${x - 3} 26.4C${x - 3} ${20 - up} ${x + 3} ${20 - up} ${x + 3} 26.4Z`, [BLUE, GOLD, GREEN][i % 3], 0.35); ill(c, oval(x, 18 - up, 2.8, 3), [FLESH, GREEN, WHITE][i % 3], 0.4); eye(c, x - 1, 17.4 - up, 0.75); eye(c, x + 1.1, 17.4 - up, 0.75); if (f && i % 2) { line(c, `M${x - 1.4} ${19.8 - up}Q${x} ${21.6 - up} ${x + 1.4} ${19.8 - up}`, 0.5); line(c, `M${x - 3} 23L${x - 5} ${15 - up}M${x + 3} 23L${x + 5} ${15 - up}`, 0.8); } else line(c, `M${x - 1} ${20 - up}h2`, 0.35); } }, 0);
          const z = Math.min(1.6, Math.max(1, v.H / 58));
          // Tents, and flags along the top for everyone who isn't winning.
          along(v, 74, (x, i) => { const col = [VERM, GREEN, GOLD][((i % 3) + 3) % 3]; put(g, cut(`big.tent${((i % 3) + 3) % 3}`, 44, 46, k, (c) => { ill(c, 'M4 46V20L22 3L40 20V46Z', col, 0.55); for (const q of [10, 22]) ill(c, `M22 3L${q + 2} 20V46H${q + 7}V20Z`, WHITE, 0.3); ill(c, 'M22 3V-5L31 -2.4L22 0.4Z', BLUE, 0.4); }), x + 10, v.H - 34 * z - 30 + (1 - on) * 50); });
          if (v.H > 70) along(v, 13, (x, i) => { line(g, `M${x} 2Q${x + 6.5} 5 ${x + 13} 2`, 0.5); ill(g, `M${x + 2} 3.2H${x + 11}L${x + 6.5} 14Z`, [VERM, GOLD, WHITE, GREEN][((i % 4) + 4) % 4], 0.4); });
          along(v, 48 * z, (x, i) => put(g, stand(cheer ? (Math.floor(t * 6) + i + 60) % 2 : 0), x, v.H - 35 * z + (1 - on) * 30, [0, 0], 0, z));
          field(g, v, on);
          // The other knight, who came by hound, and the fence.
          const R = room(v, 86, 0.28); const run = between(t, 2.9, 5.15); const fast = run < 0.8 ? run * 0.4 : mix(0.32, 0.62, (run - 0.8) / 0.2);
          const x0 = v.cx + mix(v.W * 0.75, R + 34, ease(between(t, 0.9, 1.9))) - fast * R; const f = Math.floor(t * 9) % 2; const hound = (rider) => cut(`big.hound${f}${rider}`, 50, 40, k, (c) => { if (rider) at(c, 22, 20, () => { c.scale(1.5, 1.5); rabbit(c, 0, 0, { coat: '#7a4a86', arm: (q) => { ill(q, 'M-4.6 -5H-1V-1C-1 0.6 -2.8 1.4 -2.8 1.4C-2.8 1.4 -4.6 0.6 -4.6 -1Z', VERM, 0.3); ill(q, 'M4 -3.6L-20 -4.6L4 -2.4Z', PARCH, 0.3); } }); }); ill(c, 'M10 22C16 18 34 18 40 21C44 24 42 30 38 31H14C9 30 7 26 10 22Z', '#c8a878', 0.5); ill(c, 'M12 24C8 25 0 25 -1 22C0 18 5 17 8 17C12 17 14 20 12 24Z', '#c8a878', 0.45); ill(c, 'M9 17.6C12 15 15 18 13 23C10 23 9 20 9 17.6Z', BROWN, 0.35); eye(c, 5, 20, 0.9, -1); line(c, 'M41 22C46 20 47 15 45 12', 1.4); line(c, 'M41 22C46 20 47 15 45 12', 0.8, '#c8a878'); for (const [x, d] of [[13, f ? -4 : 3], [18, f ? 3 : -3], [34, f ? -4 : 3], [38, f ? 3 : -4]]) { line(c, `M${x} 30L${x + d} 39`, 2.2); line(c, `M${x} 30L${x + d} 39`, 1.4, '#c8a878'); } });
          if (t < 5.15) put(g, hound(1), x0, v.H - 40); else { put(g, hound(0), x0 + (t - 5.15) * 130, v.H - 40, [0, 0], 0, 1); const q = between(t, 5.15, 7.4); if (q < 1) at(g, x0 + 24 + q * 70, v.H - 28 - Math.sin(Math.min(1, q * 1.15) * Math.PI) * 44 + q * 20, () => { g.rotate(q * 11); g.scale(1.5, 1.5); rabbit(g, 0, 4, { coat: '#7a4a86' }); }); }
          along(v, 26, (x) => { ill(g, `M${x} ${v.H - 13}H${x + 26}V${v.H - 9}H${x}Z`, WHITE, 0.45); for (let q = 0; q < 26; q += 8.67) ill(g, `M${x + q} ${v.H - 13}h4.3l-2 4h-4.3Z`, VERM, 0); ill(g, `M${x + 11} ${v.H - 15}h4V${v.H}h-4Z`, BROWN, 0.45); });
          g.globalAlpha = 1;
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          const show = (a, b) => Math.min(pop(between(t, a, a + 0.35)), 1 - ease(between(t, b, b + 0.25)));
          scroll(g, v, v.cx, v.H * 0.2, show(1.5, 2.7), 'snail v. rabbit', VERM, 10); scroll(g, v, v.cx, v.H * 0.2, show(3.1, 4.5), '(this takes a while)', BLUE, 8); scroll(g, v, v.cx, v.H * 0.22, show(6.1, 9.2) * (1 + Math.sin(t * 8) * 0.03), 'huzzah!', VERM, 14);
          if (t > 5.1 && t < 5.4) { g.fillStyle = `rgba(255, 246, 200, ${1 - between(t, 5.1, 5.4)})`; g.fillRect(0, -12, v.W, v.H + 12); }
        });
      },
    },

    // ---------- the uprising ----------
    'body.rabbitsiege': {
      length: 11.6, start: reset,
      step(car, t, dt, pose) {
        const roll = hold(t, 0.8, 10.6, 0.9); pose.dx = roll * Math.sin(Math.floor(t * 8) / 8 * 2) * 3; pose.spin = roll * Math.sin(Math.floor(t * 9)) * 0.035; pose.dy = roll * Math.abs(Math.sin(t * 9)) * 1.2;
        for (let i = 0; i < 9; i++) cue(car, t, 3.2 + i * 0.42, (g, v) => { for (let q = 0; q < 2; q++) bit(car, v, v.cx + 8, v.H - 30, { vx: (q ? 1 : -1) * (90 + Math.random() * 130), vy: 150 + Math.random() * 90, fall: 240, life: 1.9, front: true, art: baked('scribe.shot', 14, 8, v.unit, (c) => leaf(c, (g2) => { ill(g2, 'M4 1.4C2.6 3 2.6 5 4 6.6L13 4Z', '#e07a2a', 0.4); line(g2, 'M4 2.4L0.4 1M4 4L0 4M4 5.6L0.6 7', 0.6, GREEN); }, 0.4)) }); });
        cue(car, t, 7.4, (g, v) => spill(car, v, v.cx, v.H * 0.4, 30, 190, star));
      },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.6, 11.6, 0.7); const k = fine(v); backdrop(g, v, on, ['#a83a2a', '#e0925a', '#f3dca0'], () => { for (let i = 0; i < v.W / 26; i++) { const x = i * 26 + hash(i, 1) * 14; line(g, `M${x} -4Q${x + 10} ${v.H * 0.3} ${x - 6} ${v.H * 0.66}`, 3 + hash(i, 2) * 3, 'rgba(70, 20, 20, 0.2)'); } }); g.globalAlpha = on; along(v, 90, (x, i) => { const h = 22 + hash(i, 4) * 16; ill(g, `M${x - 20} ${v.H}Q${x + 30} ${v.H - h * 2} ${x + 90} ${v.H}Z`, i % 2 ? '#b8643a' : '#a04a34', 0.5); });
          const rise = (1 - ease(between(t, 0.4, 1.4))) * 40;
          const tower = cut('big.tower', 40, 50, k, (c) => { ill(c, 'M4 50V10H36V50Z', '#c8cdd2', 0.55); hatch(c, 'M4 10H14V50H4Z', INK, 1.1, 0.35); ill(c, 'M1 11V3H7V7H12V3H18V7H22V3H28V7H33V3H39V11Z', GREY, 0.5); ill(c, 'M16 28V22C16 18 24 18 24 22V28Z', INK, 0); for (let i = 0; i < 18; i++) line(c, `M${7 + hash(i, 1) * 24} ${14 + hash(i, 2) * 33}h4`, 0.35); });
          for (const d of [-1, 1]) { const x = v.cx + d * room(v, 118, 0.38); const z = Math.min(1.45, Math.max(1, v.H / 66)); put(g, tower, x, v.H + rise, [20, 50], 0, z); at(g, x, v.H - 47 * z + rise, () => { g.scale(z, z); line(g, 'M0 0V-14', 1.2); line(g, 'M0 0V-14', 0.6, GOLD); const mine = t > 7.2; const w = Math.sin(t * 7) * 1; if (!mine) ill(g, `M0 -14C5 ${-15 + w} 8 ${-12 - w} 13 ${-13 + w}V${-5 + w}C8 ${-4 - w} 5 ${-7 + w} 0 -6Z`, BLUE, 0.4); else { const z = pop(between(t, 7.2, 7.6)); g.scale(z, z); ill(g, `M0 -14C5 ${-15 + w} 8 ${-12 - w} 15 ${-13 + w}V${-4 + w}C8 ${-3 - w} 5 ${-6 + w} 0 -5Z`, VERM, 0.4); at(g, 7, -5.6, () => { g.scale(0.62, 0.62); rabbit(g, 0, 0, {}); }); } }); if (t < 7.1) for (const e of [-7, 5]) at(g, x + e * z, v.H - 47 * z + rise, () => { g.scale(z, z); ill(g, oval(0, -3, 2.6), FLESH, 0.4); eye(g, -0.9, -3.4, 0.75, 1, 'scared'); eye(g, 1.1, -3.4, 0.75, 1, 'scared'); ill(g, 'M-3 -4.4C-2.6 -8 2.6 -8 3 -4.4Z', GREY, 0.35); }); }
          field(g, v, on);
          // All of them.
          const troop = (i, f) => cut(`big.troop${i}${f}`, 18, 26, k, (c) => at(c, 9, 23, () => { c.scale(1.25, 1.25); rabbit(c, 0, 0, { flip: -1, coat: [VERM, BLUE, GREEN, '#7a4a86'][i], hop: f, arm: (q) => { line(q, 'M-1 -3L-4 -4.6', 0.85); line(q, 'M-1 -3L-4 -4.6', 0.5, WHITE); line(q, 'M-4 3V-12', 0.75); line(q, 'M-4 3V-12', 0.4, BROWN); if (i === 1) ill(q, 'M-4 -12.6C-6 -11 -6 -8.6 -4 -8.6C-4.6 -10 -4 -11 -4 -12.6Z', GREY, 0.3); else ill(q, 'M-4 -14L-3 -11.6L-4 -10.8L-5 -11.6Z', GREY, 0.28); } }); }));
          for (let i = 0; i < 26; i++) { const go = ease(between(t, 1 + hash(i, 1) * 1.6, 9.8 + hash(i, 2))); const left = i % 2 ? 1 : -1; const x = v.cx + left * mix(v.W * 0.62, -v.W * 0.62, go); const f = Math.floor(t * 8 + i) % 2; put(g, troop(i % 4, f), x, v.H - 1 - (i % 3) * 2.4, [9, 23], 0, -left, 1); }
          g.globalAlpha = 1;
        });
      },
      over(car, t) { stage(car, (g, v) => { const show = (a, b) => Math.min(pop(between(t, a, a + 0.35)), 1 - ease(between(t, b, b + 0.25))); scroll(g, v, v.cx, v.H * 0.16, show(1.3, 2.7), 'they know about the stew', VERM, 9); scroll(g, v, v.cx, v.H * 0.18, show(7.6, 10.4) * (1 + Math.sin(t * 7) * 0.025), 'no more stew!', VERM, 13); }); },
    },
  });
  void vine; void hatch; void SKY; void gold;
})();
