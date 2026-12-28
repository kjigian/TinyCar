// Signature moves for the terminal cars.
(() => {
  const { stage, bit, ease, between, pop, hold, mix, fine, backdrop, reset, cue, spill, put, along, room, hash, wrap, TAU, at, oval, P, baked, lay } = Showtime;
  const { CW, CH, GLASS, INKS, FONT, put: letter, say, middle, glass, type, cut, CAR } = Styles.ascii;
  const { alpha } = Workshop;
  const SET = '01{}<>#%&*+=/?';
  const char = (k, i) => baked(`ascii.char.${i % 14}`, 5, 6, k, (c) => { const ch = SET[i % 14]; c.font = `700 4.6px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 1.5; c.strokeStyle = GLASS; c.strokeText(ch, 2.5, 3); letter(c, ch, 2.5, 3, [INKS.g, INKS.y, INKS.c, INKS.w][i % 4], 1.4); });
  const screen = (g, v, on, color = GLASS, ink = INKS.g) => { backdrop(g, v, on, [color, color]); g.save(); g.globalAlpha = on; g.fillStyle = 'rgba(0, 0, 0, 0.2)'; for (let y = 0; y < v.H; y += 1.6) g.fillRect(0, y, v.W, 0.55); g.fillStyle = alpha(ink, 0.35); g.fillRect(0, 0, v.W, 0.5); g.restore(); };
  // Typed at so many letters a second. Gives back how long it is so far.
  const typed = (g, text, x, y, color, z, s, speed = 24) => { const n = Math.max(0, Math.floor(s * speed)); say(g, text.slice(0, n), x, y, color, z); if (n > 0 && n <= text.length + 6 && Math.floor(s * 6) % 2) { g.fillStyle = color; g.fillRect(x + Math.min(n, text.length) * CW * z, y + 0.3, CW * z * 0.9, CH * z * 0.9); } return n; };
  const rain = (g, v, t, on, words = 'HOP01FLY{}<>*') => { g.save(); const gap = 5.4; for (let i = 0; i < v.W / gap; i++) { const speed = 16 + hash(i, 1) * 26; const y0 = wrap(hash(i, 2) * (v.H + 50) + t * speed, v.H + 50) - 10; for (let j = 0; j < 11; j++) { const y = Math.round(y0 / 3.4) * 3.4 - j * 3.4; if (y < -2 || y > v.H) continue; g.globalAlpha = on * (1 - j / 12) * 0.85; letter(g, words[Math.floor(hash(i, Math.floor(y / 3.4)) * words.length)], i * gap + 2, y, j ? INKS.d : INKS.w, 1.05, false); } } g.restore(); };

  Object.assign(Moves, {
    // ---------- ninety-nine ----------
    'body.installer': {
      length: 9, start: reset,
      at99: (t) => (t < 2.8 ? 0.99 * ease(between(t, 0.8, 2.8)) : t < 6.6 ? 0.99 : 1),
      step(car, t, dt, pose) { pose.dx = t > 6.1 && t < 6.6 ? Math.round(Math.sin(t * 60)) * 2 : 0; pose.dy = t > 6.6 && t < 8.4 ? Math.round(Math.abs(Math.sin((t - 6.6) * 7)) * 9 / 3) * 3 : 0; for (const s0 of [6.62, 6.9, 7.2]) cue(car, t, s0, (g, v) => { for (let i = 0; i < 40; i++) bit(car, v, Math.random() * v.W, v.H * Math.random() * 0.4, { vx: (Math.random() - 0.5) * 120, vy: 40 + Math.random() * 120, fall: 160, life: 1.7, front: true, art: char(v.unit, i) }); }); },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.3, 9, 0.5); screen(g, v, on, '#081226', INKS.b); g.globalAlpha = on; const q = this.at99(t); const cells = Math.floor((v.W - 24) / 4.4); const y = v.H * 0.4;
          for (let i = 0; i < cells; i++) { const lit = i < Math.floor(q * cells); g.fillStyle = lit ? (t > 6.6 ? [INKS.g, INKS.y, INKS.c, INKS.m][(i + Math.floor(t * 12)) % 4] : INKS.g) : '#1a3050'; g.fillRect(12 + i * 4.4, y, 3.7, 8); } g.strokeStyle = INKS.b; g.lineWidth = 0.6; g.strokeRect(10.4, y - 1.6, cells * 4.4 + 2.6, 11.2);
          say(g, `INSTALLING HOP.EXE ${'|/-\\'[Math.floor(t * 9) % 4]}`, 11, y - 9, INKS.w, 1.5); say(g, `${Math.floor(q * 100)}%`, v.W - 26, y - 9, q > 0.98 && q < 1 && Math.floor(t * 4) % 2 ? INKS.r : INKS.y, 1.5);
          // What it says while it thinks.
          const NOTES = [[1, 'copying flies'], [1.7, 'unpacking legs'], [2.4, 'finding pond'], [3.4, 'almost there'], [4.6, 'almost there'], [5.5, 'define "there"']]; const now = NOTES.filter(([s0]) => t > s0).pop(); if (now && t < 6.6) typed(g, now[1], 11, y + 11.4, INKS.g, 1.2, t - now[0], 30);
          // Every one of these says something different and means the same.
          const POP = ['Keep waiting?', 'Still there?', 'Update the update?', 'Rate this bar', 'Try hopping', 'Cookies?', 'Not a virus', 'OK?']; POP.forEach((text, i) => { const s0 = 3.2 + i * 0.34; if (t < s0 || t > 6.6) return; const z = pop(between(t, s0, s0 + 0.18)); const x = 24 + hash(i, 4) * (v.W - 90); const yy = 8 + hash(i, 9) * (v.H * 0.6); at(g, x + 26, yy + 9, () => { g.scale(z, z); const p = P('M-27 -9H27V9H-27Z'); glass(g, p, '#0c1a38', INKS.b); g.fillStyle = '#2a4a9a'; g.fillRect(-27, -9, 54, 4.4); say(g, 'x', 23, -8.6, INKS.r, 1.05); middle(g, text, 0, -0.4, INKS.w, 1.15); middle(g, '[ OK ]', 0, 5.4, INKS.g, 1.1); }); }); g.globalAlpha = 1;
        });
      },
      over(car, t) { stage(car, (g, v) => { if (t > 6.7 && t < 8.6) { const z = 4.6 * pop(between(t, 6.7, 7)); middle(g, 'DONE!', v.cx, v.H * 0.22, Math.floor(t * 8) % 2 ? INKS.g : INKS.w, z); if (t > 7.5) middle(g, '(please restart)', v.cx, v.H * 0.4 - 7, INKS.y, 1.3); } }); },
    },

    // ---------- the oracle ----------
    'body.fortune': {
      length: 8.8, start: reset,
      step(car, t, dt, pose) { pose.dy = hold(t, 0.8, 8.2, 0.7) * Math.round((8 + Math.sin(t * 2) * 3) / 1.5) * 1.5; cue(car, t, 5.35, (g, v) => spill(car, v, v.cx, v.H * 0.3, 40, 170, char)); },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.4, 8.8, 0.6); screen(g, v, on, '#0a0c22', INKS.m); g.globalAlpha = on;
          // Rings of letters going round, both ways, for wisdom.
          for (let r = 0; r < 4; r++) { const R = 24 + r * 15; const n = Math.floor((TAU * R) / 5); for (let i = 0; i < n; i++) { const a = (i / n) * TAU + t * (r % 2 ? 0.7 : -0.5) * (1 + between(t, 4, 5.4) * 3); const [x, y] = [v.cx + Math.cos(a) * R * 1.7, v.H * 0.52 + Math.sin(a) * R * 0.8]; if (y < -3 || y > v.H + 3) continue; letter(g, 'RIBBIT.*~+HOP '[(i + r * 3) % 14], x, y, [INKS.m, INKS.c, INKS.b, INKS.d][r], 1.05, false); } }
          for (let i = 0; i < v.W / 9; i++) letter(g, '.+*'[i % 3], hash(i, 1) * v.W, hash(i, 2) * v.H, hash(i, Math.floor(t * 3)) > 0.3 ? INKS.d : INKS.w, 0.8, false);
          // A third eye opens. It's an @.
          const open = ease(between(t, 1.8, 2.6)) * (1 - ease(between(t, 7.4, 8))); if (open > 0.02) at(g, v.cx, v.H - v.tall - 22, () => { g.scale(1, open); ['  .-----.  ', " /  .-.  \\ ", '(  ( @ )  )', " \\  '-'  / ", "  '-----'  "].forEach((row, j) => [...row].forEach((ch, i) => letter(g, ch, (i - 5) * CW * 1.25, (j - 2) * CH * 1.1, ch === '@' ? INKS.w : INKS.y, 1.3))); }); g.globalAlpha = 1;
        });
      },
      over(car, t) { stage(car, (g, v) => { const ask = 'will i ever finish my work?'; if (t > 0.9 && t < 5.3) { const w = ask.length * CW * 1.3; const x = v.cx - w / 2; glass(g, P(`M${x - 4} 4H${x + w + 4}V12H${x - 4}Z`), GLASS, INKS.d); typed(g, `${ask}`, x, 5.8, INKS.g, 1.3, t - 1, 16); if (t > 3.6) middle(g, `thinking${'.'.repeat(1 + (Math.floor(t * 4) % 3))}`, v.cx, 18, INKS.d, 1.2); } if (t > 5.35 && t < 8) { const z = 6 * pop(between(t, 5.35, 5.75)); const w = 6 * CW * z; const y = v.H * 0.2; glass(g, P(`M${v.cx - w / 2 - 6} ${y - 11}H${v.cx + w / 2 + 6}V${y + 11}H${v.cx - w / 2 - 6}Z`), GLASS, INKS.y); middle(g, 'ribbit', v.cx, y, INKS.y, z); } if (t > 5.35 && t < 5.6) { g.fillStyle = alpha(INKS.w, 0.7 - (t - 5.35) * 2.8); g.fillRect(0, -12, v.W, v.H + 12); } }); },
    },

    // ---------- has stopped hopping ----------
    'body.frogexe': {
      length: 12.6, start: reset, crash: 3.1, boot: 7.4,
      step(car, t, dt, pose) {
        stage(car, (g, v) => { const R = room(v, 96, 0.32); if (t < this.crash) { pose.dx = Math.round(Math.sin(between(t, 0.8, this.crash) * TAU * 1.25) * R / 3) * 3; pose.dy = Math.round(Math.abs(Math.sin(between(t, 0.8, this.crash) * TAU * 2.5)) * 7); } });
        pose.hidden = t > this.crash && t < 10.4; cue(car, t, this.crash, (g, v) => spill(car, v, v.cx + pose.dx, v.H - 16, 40, 220, char)); cue(car, t, 10.4, (g, v) => spill(car, v, v.cx, v.H - 16, 24, 130, char));
      },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.3, 12.6, 0.6); const blue = t > this.crash + 0.5 && t < this.boot;
          if (!blue) { screen(g, v, on); if (t < this.crash) rain(g, v, t, on * 0.8); g.globalAlpha = on; }
          // It drags itself, the way a window does when nobody's home.
          if (t > 1.4 && t < this.crash + 0.5) { const R = room(v, 96, 0.32); const img = cut('big.ghost', 68, 24, fine(v), (c) => type(c, CAR[0], CAR[1])); const from = 1.4; for (let q = from; q < Math.min(t, this.crash); q += 0.07) { const x = Math.round(Math.sin(between(q, 0.8, this.crash) * TAU * 1.25) * R / 3) * 3; const y = Math.round(Math.abs(Math.sin(between(q, 0.8, this.crash) * TAU * 2.5)) * 7); put(g, img, v.cx + x - 32, v.H - 27 - y); } }
          if (t > this.crash && !blue && t < this.boot) for (let i = 0; i < 26; i++) { g.fillStyle = [INKS.m, INKS.c, INKS.g, '#1b2fae'][i % 4]; g.fillRect(hash(i, Math.floor(t * 24)) * v.W, hash(i + 9, Math.floor(t * 24)) * v.H, 20 + hash(i, 3) * 60, 1 + hash(i, 4) * 5); }
          if (blue) { screen(g, v, 1, '#1b2fae', '#aebbff'); const s = t - this.crash - 0.5; const L = [['*** FATAL FLY ***', 2.1, 0], ['A frog has stopped hopping at 0x0000F806.', 1.25, 0.45], ['The last known hop was a good one.', 1.25, 1.05], ['Your work was not saved. It was not that good.', 1.25, 1.7], [`Collecting flies: ${Math.min(100, Math.floor(between(s, 1.9, 3.6) * 100))}%`, 1.25, 2.3]]; let y = v.H * 0.13; for (const [text, z, s0] of L) { const w = text.length * CW * z; if (s > s0) { if (z > 2) { g.fillStyle = '#ffffff'; g.fillRect(v.cx - w / 2 - 3, y - 1, w + 6, CH * z + 1.4); say(g, text.slice(0, Math.floor((s - s0) * 60)), v.cx - w / 2, y, '#1b2fae', z); } else typed(g, text, v.cx - w / 2, y, '#ffffff', z, s - s0, 60); } y += CH * z + (z > 2 ? 7 : 4.4); } }
          // Off, on, and nobody says anything about it.
          if (t >= this.boot && t < 10.4) { screen(g, v, on); g.globalAlpha = on; const s = t - this.boot; const L = ['FROG BIOS v0.1  (c) the pond', 'legs ........ 4 [OK]', 'tyres ....... 4 [OK]', 'regrets ..... 0 [OK]', '> hop --again']; L.forEach((text, i) => { if (s > i * 0.42) typed(g, text, 12, 8 + i * 6.4, i === 4 ? INKS.y : INKS.g, 1.6, s - i * 0.42, i === 4 ? 14 : 80); });
            // Redrawn from the top, one row at a time.
            const rows = Math.floor(between(s, 1.2, 2.9) * (CAR[0].length + 0.99)); at(g, v.cx - 32, v.H - 26, () => type(g, CAR[0].slice(0, rows), CAR[1], { back: rows > 0 })); }
          if (t >= 10.4) rain(g, v, t, on * 0.7); g.globalAlpha = 1;
        });
      },
      over(car, t) { stage(car, (g, v) => { if (t > this.crash && t < this.crash + 0.12) { g.fillStyle = '#ffffff'; g.fillRect(0, -12, v.W, v.H + 12); } if (t > 10.7 && t < 12) middle(g, 'hello again', v.cx, v.H * 0.24, INKS.g, 3 * pop(between(t, 10.7, 11))); }); },
    },

    // ---------- a very old adventure ----------
    'body.mainframe': {
      length: 13, start: reset,
      step(car, t, dt, pose) { const go = t > 7.4 && t < 10.6; pose.dx = go ? Math.round(Math.sin(t * 70)) : 0; pose.dy = Math.round(hold(t, 0.8, 12.4, 0.6) * 2); cue(car, t, 10.6, (g, v) => spill(car, v, v.cx, v.H * 0.36, 60, 230, char)); },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.4, 13, 0.7); screen(g, v, on, GLASS, INKS.c); g.globalAlpha = on;
          // Tape drives, all the way down, all of them busy.
          along(v, 26, (x, i) => { const h = v.H * 0.8; const up = (1 - ease(between(t, 0.3 + (((i % 4) + 4) % 4) * 0.1, 1 + (((i % 4) + 4) % 4) * 0.1))) * h; const img = cut('big.rack', 25, 90, fine(v), (c) => { glass(c, P('M1 1H24V90H1Z'), '#0a1c16', '#2a5a4a'); for (const y of [12, 34]) { c.lineWidth = 0.6; c.strokeStyle = INKS.d; c.stroke(oval(12.5, y, 8.6)); c.stroke(oval(12.5, y, 2.4)); } for (let j = 0; j < 6; j++) for (let q = 0; q < 6; q++) letter(c, '=', 4 + q * 3.4, 52 + j * 5.6, INKS.k, 1, false); }); put(g, img, x, v.H - h + up); const a = t * (3 + (((i % 3) + 3) % 3) * 1.4 + (t > 7.4 ? 8 : 0)); for (const y of [12, 34]) at(g, x + 12.5, v.H - h + up + y, () => { g.rotate(y > 20 ? a : a * 0.8); for (let q = 0; q < 3; q++) { g.rotate(TAU / 3); letter(g, 'o', 0, -5.4, INKS.y, 1.3, false); } }); for (let q = 0; q < 6; q++) if (hash(q + i * 7, Math.floor(t * 9)) > 0.55) letter(g, '*', x + 4 + q * 3.4, v.H - h + up + 46, [INKS.r, INKS.y, INKS.g][q % 3], 1.3, false); });
          // Played the way it was meant to be: on a machine the size of a house.
          const W = Math.min(v.W * 0.7, 190); const x0 = v.cx - W / 2; const top = 4; const h = v.H - v.tall - 12; const z = pop(between(t, 1, 1.4)); if (z > 0.02) at(g, v.cx, top + h / 2, () => { g.scale(1, z); g.translate(-v.cx, -top - h / 2); glass(g, P(`M${x0} ${top}H${x0 + W}V${top + h}H${x0}Z`), '#04100a', INKS.g); });
          const L = [[1.4, 'YOU ARE IN A POND. EXITS: UP.', INKS.g], [2.9, '> GO UP', INKS.y], [3.7, 'YOU HOP. IT IS A GOOD HOP.', INKS.g], [5.1, '> EAT FLY', INKS.y], [5.9, 'THE FLY HAS A PASSWORD.', INKS.g], [7, '> HACK FLY', INKS.y]]; const row = 5.6; const seen = L.filter(([s0]) => t > s0); const fit = Math.max(2, Math.floor((h - 4) / row)); if (t < 7.7) seen.slice(-fit).forEach(([s0, text, color], i) => typed(g, text, x0 + 4, top + 3 + i * row, color, 1.45, t - s0, text[0] === '>' ? 14 : 34));
          if (t >= 7.7 && t < 10.6) { const q = between(t, 7.7, 10.4); const PASS = 'HOP4EVER'; const n = Math.floor(q * 8.5); const zz = 3.2; for (let i = 0; i < 8; i++) { const done = i < n; letter(g, done ? PASS[i] : SET[Math.floor(hash(i, Math.floor(t * 26)) * 14)], v.cx + (i - 3.5) * CW * zz * 1.5, top + h * 0.4, done ? INKS.w : INKS.d, zz); } const c = Math.floor(W / 4) - 4; for (let i = 0; i < c; i++) letter(g, i < q * c ? '#' : '.', x0 + 8 + i * 4, top + h * 0.8, INKS.g, 1.5, false); }
          if (t >= 10.6) { const f = Math.floor(t * 7) % 2; middle(g, 'ACCESS GRANTED', v.cx, top + h * 0.36, f ? INKS.g : INKS.w, Math.min(3.2, W / (15 * CW))); if (t > 11.2) typed(g, 'YOU ATE THE FLY. IT WAS OK.', v.cx - 27 * CW * 0.725, top + h * 0.72, INKS.y, 1.45, t - 11.2, 40); } g.globalAlpha = 1;
        });
      },
      over(car, t) { if (t > 10.6 && t < 10.8) stage(car, (g, v) => { g.fillStyle = alpha(INKS.g, 0.5 - (t - 10.6) * 2.5); g.fillRect(0, -12, v.W, v.H + 12); }); },
    },
  });
  void mix; void lay;
})();
