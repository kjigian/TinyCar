// Signature moves for the 1930s cars. Same units as stylemoves.js: art pixels from the top left of
// the strip, with the road at y = H.
(() => {
  const { P, oval, ink, inside, hash, wrap, TAU, at } = Styles.tools;
  const { stage, bit, ease, between, pop, hold, drip } = Moves.kit;
  const { baked, lay } = Styles;
  const { INK, WHITE, PALE, GREY, DIM, DARK, CREAM, cut, cel, pie, smile, hose, glove, note, bone, starry, grave, cloud, PLAYERS, MOON } = Styles.toon;
  const fine = (v) => Math.min(v.unit, 4); // big pictures don't need every last pixel
  const mix = (a, b, t) => a + (b - a) * t;
  const BEAT = 6.4; // everything in here keeps the same time as the cars do

  const star = (k, i) => baked(`toon.bit.star.${i % 4}`, 9, 9, k, (c) => { c.translate(4.5, 4.5); c.rotate(i); ink(c, P(starry(3 + (i % 2), 0.5)), 1.8, CREAM); cel(c, starry(3 + (i % 2), 0.5), [CREAM, INK, GREY, CREAM][i % 4], { w: 0.45, shade: 0 }); });
  const scrap = (k, i) => baked(`toon.bit.scrap.${i % 6}`, 6, 6, k, (c) => { c.translate(3, 3); c.rotate(i * 1.1); cel(c, i % 2 ? 'M-2 -1H2V1H-2Z' : 'M-1.4 -1.4H1.4V1.4H-1.4Z', [CREAM, INK, GREY][i % 3], { w: 0.35, shade: 0 }); });
  const spill = (car, v, x, y, n, speed, make, o = {}) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU;
      const q = speed * (0.35 + Math.random() * 0.65);
      bit(car, v, x - 13, y + 13, { vx: Math.cos(a) * q, vy: Math.sin(a) * q + speed * 0.5, fall: 210, life: 1.1 + Math.random() * 0.8, art: make(v.unit, Math.floor(Math.random() * 12)), front: true, ...o });
    }
  };
  // The picture closes to a circle, the way they always did.
  const iris = (g, v, x, y, r) => {
    const p = new Path2D();
    p.rect(-4, -14, v.W + 8, v.H + 28);
    p.addPath(oval(x, y, Math.max(0.01, r)));
    g.fillStyle = '#0d0b10';
    g.fill(p, 'evenodd');
    if (r > 0.5) ink(g, oval(x, y, r), 0.7, 'rgba(255, 252, 240, 0.8)');
  };
  // Grain and scratches over the whole screen while the film's running.
  const film = (g, v, t, on) => {
    const tick = Math.floor(t * 14);
    g.fillStyle = `rgba(255, 250, 235, ${(0.02 + hash(tick, 2) * 0.05) * on})`;
    g.fillRect(0, -12, v.W, v.H + 12);
    for (let i = 0; i < 3; i++) { const x = hash(Math.floor(tick / (5 + i)), i) * v.W; ink(g, P(`M${x} -10L${x + 0.6} ${v.H}`), 0.22, `rgba(255, 252, 240, ${0.45 * on})`); }
    for (let i = 0; i < 12; i++) { if (hash(tick, i) > 0.4) continue; g.fillStyle = i % 2 ? `rgba(255, 252, 240, ${0.8 * on})` : `rgba(20, 16, 24, ${0.7 * on})`; g.fill(oval(hash(tick, i + 20) * v.W, hash(tick, i + 40) * v.H, 0.3 + hash(tick, i + 60) * 0.7)); }
  };
  const board = (g, v, x, y, z, text, size, id) => { // a title card
    if (z < 0.02) return;
    at(g, x, y, () => {
      g.scale(z, z);
      const w = size * text.length * 0.66 + 14;
      const h = size * 1.7;
      g.translate(-w / 2, -h / 2);
      lay(g, cut(`card.${id || text}.${Math.round(size)}`, w, h, fine(v), (c) => {
        cel(c, `M4 0H${w - 4}L${w} ${h / 2}L${w - 4} ${h}H4L0 ${h / 2}Z`, CREAM, { w: 0.9, shade: 0 });
        ink(c, P(`M6 1.6H${w - 6}M6 ${h - 1.6}H${w - 6}`), 0.4, INK);
        c.fillStyle = INK; c.font = `italic 900 ${size}px Georgia, "Times New Roman", serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h / 2 + size * 0.05, w - 10);
      }));
    });
  };

  // ---------- the bone rattler ----------
  // A frog without the frog. Feet on 0,0, about 34 tall.
  function bones(g, k, t, o, { kick = 0, off = 0, bow = 0 } = {}) {
    const b = Math.sin(t * BEAT + o);
    const hip = [0, -13 + Math.abs(b) * 1.6];
    for (const d of [-1, 1]) {
      const up = Math.max(0, d * Math.sin((t * BEAT) / 2 + o)) * kick;
      const a = mix(0.3, 1.75, up) * d;
      const knee = [hip[0] + Math.sin(a) * 6.4, hip[1] + Math.cos(a) * 6.4];
      const c = mix(-0.35, 1.5, up) * d;
      const foot = [knee[0] + Math.sin(c) * 6.4, knee[1] + Math.cos(c) * 6.4];
      bone(g, ...hip, ...knee, 1.3);
      bone(g, ...knee, ...foot, 1.2);
      cel(g, oval(foot[0] + d * 1.6, foot[1] + 0.4, 2.8, 1.1, up * -d), CREAM, { w: 0.5, shade: 0 });
    }
    at(g, ...hip, () => {
      g.rotate(b * 0.12 + bow);
      ink(g, P('M0 0V-9'), 2.6, INK); g.setLineDash([1.2, 0.7]); ink(g, P('M0 0V-9'), 1.5, CREAM); g.setLineDash([]);
      for (let i = 0; i < 3; i++) { const d = P(`M${-3.8 + i * 0.4} ${-7.6 + i * 2.2}Q0 ${-5 + i * 2.2} ${3.8 - i * 0.4} ${-7.6 + i * 2.2}`); ink(g, d, 2, INK); ink(g, d, 1, CREAM); }
      cel(g, 'M-3.4 -1.4Q0 0.4 3.4 -1.4L2.4 1.6Q0 2.4 -2.4 1.6Z', CREAM, { w: 0.5, shade: 0 });
      for (const d of [-1, 1]) { const w = Math.sin(t * BEAT + o + d); const e = [d * 8, -9.4 + w * 2]; bone(g, d * 2, -9, ...e, 1.1); bone(g, ...e, e[0] + d * 3.4, e[1] - 5 - w * 2, 1); glove(g, e[0] + d * 3.6, e[1] - 5.6 - w * 2, 0.34, 'wave', d * 0.3 + w * 0.3); }
      at(g, 0, -10 - off, () => {
        g.rotate(b * 0.16 + off * 0.3);
        g.translate(-7, -10);
        lay(g, cut('bones.froghead', 14, 12, k, (c) => {
          cel(c, 'M0.6 8C0.4 4 1.4 0.6 4.2 0.6C6 0.6 6.4 2.2 7 2.2C7.6 2.2 8 0.6 9.8 0.6C12.6 0.6 13.6 4 13.4 8C13 11.4 10 11.8 7 11.8C4 11.8 1 11.4 0.6 8Z', CREAM, { w: 0.7, shade: 0 });
          c.fillStyle = INK;
          for (const x of [4.1, 9.9]) c.fill(oval(x, 4.4, 1.7, 2.2));
          for (const x of [6.3, 7.7]) c.fill(oval(x, 7, 0.35, 0.5));
          ink(c, P('M2.4 8.6Q7 10.6 11.6 8.6M4.6 8.6V10M7 9V10.6M9.4 8.6V10'), 0.45, INK);
        }));
      });
    });
  }
  Object.assign(Moves, {
    'body.bonerattler': {
      length: 7.4,
      step(car, t, dt, pose) {
        const on = hold(t, 0.8, 7.2, 0.6);
        pose.dy = Math.abs(Math.sin(t * BEAT)) * 5 * on;
        pose.spin = Math.sin(t * BEAT) * 0.07 * on;
        pose.sx = 1 + Math.sin(t * BEAT * 2) * 0.03 * on;
      },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.4, 7.4, 0.5);
          const k = fine(v);
          const sky = g.createLinearGradient(0, 0, 0, v.H);
          sky.addColorStop(0, `rgba(18, 15, 22, ${0.94 * on})`);
          sky.addColorStop(1, `rgba(84, 78, 80, ${0.94 * on})`);
          g.fillStyle = sky;
          g.fillRect(0, -12, v.W, v.H + 12);
          for (let i = 0; i < v.W / 9; i++) { g.fillStyle = `rgba(255, 252, 240, ${on * (0.3 + 0.6 * Math.abs(Math.sin(t * 2 + i)))})`; g.fill(oval(hash(i, 1) * v.W, hash(i, 2) * v.H * 0.6, 0.3 + hash(i, 3) * 0.5)); }
          const r = Math.min(34, v.H * 0.36);
          at(g, v.cx, mix(v.H + r + 6, v.H * 0.44, pop(between(t, 0.2, 1)) * on), () => {
            g.scale(1 + Math.sin(t * BEAT) * 0.02, 1 - Math.sin(t * BEAT) * 0.02);
            g.fillStyle = 'rgba(255, 252, 240, 0.16)';
            g.fill(oval(0, 0, r * 1.22));
            g.translate(-r, -r);
            lay(g, baked(`toon.bones.moon.${Math.round(r)}`, r * 2, r * 2, k, (c) => { cel(c, oval(r, r, r), WHITE, { w: 0.8, shade: 0 }); for (const [x, y, q] of [[0.55, 0.5, 0.14], [1.4, 0.7, 0.2], [0.8, 1.45, 0.17], [1.5, 1.4, 0.09]]) { c.fillStyle = 'rgba(130, 122, 112, 0.35)'; c.fill(oval(x * r, y * r, q * r, q * r * 0.85)); } }));
          });
          // The rest of the graveyard keeps time.
          const n = Math.ceil(v.W / 44);
          for (let i = 0; i <= n; i++) {
            const x = i * 44 + 8;
            const up = pop(between(t, 0.4 + hash(i, 5) * 0.5, 0.9 + hash(i, 5) * 0.5)) * on;
            at(g, x, v.H + 1 + (1 - up) * 26, () => { const b = Math.sin(t * BEAT + i * 1.57); g.transform(1, 0, Math.sin((t * BEAT) / 2 + i) * 0.16, 1 + b * 0.06, 0, 0); g.scale(1.15, 1.15); g.translate(-8, -20); lay(g, grave(k, i % 3)); });
          }
          // The chorus line, out of the ground in pairs.
          const each = 27;
          const side = Math.min(5, Math.floor((v.W / 2 - 30) / each));
          const z = Math.min(1.25, v.H / 58);
          for (let i = 1; i <= side; i++) for (const d of [-1, 1]) {
            const x = v.cx + d * (v.wide * 0.5 + 2 + (i - 0.4) * each * z * 0.8);
            if (x < -10 || x > v.W + 10) continue;
            const up = pop(between(t, 0.9 + i * 0.16, 1.4 + i * 0.16)) * (1 - ease(between(t, 6.4 + (side - i) * 0.08, 6.9 + (side - i) * 0.08)));
            if (up < 0.02) continue;
            const solo = i === 2 && d > 0 && t > 3.8 && t < 5.2 ? Math.sin(between(t, 3.8, 5.2) * Math.PI) : 0;
            const bow = t > 5.7 && t < 6.5 ? Math.sin(between(t, 5.7, 6.5) * Math.PI) * 0.9 : 0;
            at(g, x, v.H - 1 + (1 - up) * 44 * z - Math.abs(Math.sin(t * BEAT + (i % 2) * 1.57)) * 2, () => { g.scale(z, z); bones(g, k, t, (i % 2) * Math.PI, { kick: t > 2.2 && t < 5.6 ? 1 : 0.15, off: solo * 14, bow: bow * -d }); });
          }
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.4, 7.4, 0.5);
          // His ribs are the xylophone.
          if (t > 1.3 && t < 5.7) for (let i = 0; i < 5; i++) { const q = wrap(t * 0.9 + i / 5, 1); g.save(); g.globalAlpha *= Math.min(1, (1 - q) * 3, q * 6); note(g, v.cx - 16 + i * 8 + Math.sin(q * 8 + i) * 3, v.H - 30 - q * 34, 1, i % 2, Math.sin(t * 5 + i) * 0.3); g.restore(); }
          film(g, v, t, on);
        });
      },
    },

    // ---------- the paper moon ----------
    'body.papermoon': {
      length: 7.8,
      step(car, t, dt, pose) {
        const up = ease(between(t, 0.7, 1.9)) * (1 - ease(between(t, 6.4, 7.3)));
        const top = car.world.H / car.world.S;
        pose.dy = up * (Math.min(24, Math.max(6, top - 72)) + Math.sin(t * 1.6) * 3);
        pose.dx = up * Math.sin(t * 1.6 + 1) * 9;
        pose.spin = up * Math.sin(t * 1.6 + 0.4) * 0.12;
        if (t > 5.6 && !car.wished) { car.wished = true; stage(car, (g, v) => { for (const s of [-1, 1]) spill(car, v, v.cx + s * 40, v.H * 0.35, 14, 120, star, { fall: 90 }); }); }
      },
      start: (car) => (car.wished = false),
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.5, 7.8, 0.6);
          const k = fine(v);
          const sky = g.createLinearGradient(0, 0, 0, v.H);
          sky.addColorStop(0, `rgba(18, 15, 22, ${0.95 * on})`);
          sky.addColorStop(1, `rgba(120, 112, 106, ${0.95 * on})`);
          g.fillStyle = sky;
          g.fillRect(0, -12, v.W, v.H + 12);
          // Rays, and a very big one of him, singing.
          const r = Math.min(40, v.H * 0.42);
          const rise = pop(between(t, 0.6, 1.5)) * (1 - ease(between(t, 6.8, 7.4)));
          const [mx, my] = [v.cx - Math.min(74, v.W * 0.2), mix(v.H + r * 1.5, v.H * 0.4, rise)];
          for (let i = 0; i < 18; i++) { if (i % 2) continue; const a = (i / 18) * TAU + t * 0.12; g.fillStyle = `rgba(255, 252, 240, ${0.1 * on})`; g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + Math.cos(a) * v.W, my + Math.sin(a) * v.W); g.lineTo(mx + Math.cos(a + TAU / 18) * v.W, my + Math.sin(a + TAU / 18) * v.W); g.fill(); }
          const sing = Math.abs(Math.sin(t * 3.2)) * (t > 1.6 && t < 6 ? 1 : 0.1);
          at(g, mx, my, () => {
            g.rotate(Math.sin(t * 1.6) * 0.08);
            const z = r / 22;
            g.scale(z, z);
            g.translate(-21, -5);
            at(g, 0, -20, () => lay(g, baked('toon.moon.big', 46, 52, k, (c) => { c.translate(0, 20); ink(c, P(MOON), 2.6, CREAM); cel(c, MOON, WHITE, { w: 0.8, box: [-2, -18, 46, 46], shade: 0.26 }); for (const [x, y, q] of [[6, 2, 1.9], [12, 21, 2.4], [5, 13, 1.2], [26, 23, 1.6]]) { c.fillStyle = 'rgba(120, 112, 104, 0.4)'; c.fill(oval(x, y, q, q * 0.8)); } })));
            if (t > 6) ink(g, P('M13 2.4Q16.4 5 19.6 2'), 1, INK); else pie(g, 16.2, 1.6, 2.7, 3.7, 0.8, 'ok', -0.5);
            ink(g, P(`M12.4 ${-4 - sing}Q16.4 ${-6.6 - sing} 20 -3.8`), 1, INK);
            g.fillStyle = 'rgba(106, 101, 95, 0.45)'; g.fill(oval(15.4, 10.6, 3, 2.2));
            const m = P(`M24.8 11.4Q19 ${11 - sing} 18.4 ${13.6 + sing * 1.4}Q21 ${15.4 + sing * 4} 26.2 ${14.6 + sing * 1.6}Z`);
            g.fillStyle = INK; g.fill(m); ink(g, m, 0.7, INK);
          });
          // Stars on strings, let down one at a time.
          const n = Math.round(v.W / 22);
          for (let i = 0; i < n; i++) {
            const x = (i + 0.5) * (v.W / n) + (hash(i, 1) - 0.5) * 8;
            const down = pop(between(t, 0.5 + hash(i, 2) * 0.9, 1.1 + hash(i, 2) * 0.9)) * (1 - ease(between(t, 6.6 + hash(i, 3) * 0.4, 7.1 + hash(i, 3) * 0.4)));
            const y = mix(-14, 8 + hash(i, 4) * v.H * 0.46, down);
            const w = Math.sin(t * 2 + i) * 2;
            if (Math.abs(x - mx) < r + 3) continue; // not in his eye
            ink(g, P(`M${x} -14L${x + w} ${y}`), 0.3, 'rgba(255, 252, 240, 0.7)');
            at(g, x + w, y, () => { const z = 0.8 + hash(i, 5) * 0.9; g.rotate(w * 0.1); g.scale(z, z); g.translate(-4.5, -4.5); lay(g, star(k, i * 3)); });
          }
          for (const [i, y, z] of [[0, 34, 2.4], [1, 26, 2]]) this.clouds(g, v, t, on, y, z, i ? 9 : -7, k, i ? 'mid' : 'far');
          // And his own strings, all the way up.
          const [cx, dy] = [v.cx + car.pose.dx, car.pose.dy];
          if (on > 0.3) for (const x of [2, 16]) ink(g, P(`M${v.cx + x} -14L${cx + x} ${v.H - dy - 30}`), 0.45, 'rgba(255, 252, 240, 0.9)');
        });
      },
      clouds(g, v, t, on, y, z, speed, k, id) {
        const img = baked(`toon.prop.${id}`, 60, 20, k, (c) => { const d = 'M0 20V11C2 5 10 5 13 9C16 1 28 1 31 8C35 3 44 4 46 9C50 5 58 6 60 11V20Z'; ink(c, P(d), 1.6, CREAM); cel(c, d, id === 'mid' ? PALE : id === 'far' ? GREY : WHITE, { w: 0.8, shade: 0 }); ink(c, P('M8 14Q12 9 17 13M34 13Q39 8 44 13'), 0.7, INK); });
        const w = 60 * (z / 2);
        const lift = pop(between(t, 0.3, 0.9)) * on;
        for (let x = -wrap(t * speed + 400, w) - 4; x < v.W + w; x += w) at(g, x, v.H - y * lift + (1 - lift) * 10, () => { g.scale(z / 2, z / 2); lay(g, img); g.fillStyle = id === 'mid' ? PALE : id === 'far' ? GREY : WHITE; g.fillRect(-0.3, 19, 60.6, 40); });
      },
      over(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.5, 7.8, 0.6);
          this.clouds(g, v, t, on, 9, 2.2, 16, fine(v), 'near');
          if (t > 1.6 && t < 6) for (let i = 0; i < 4; i++) { const q = wrap(t * 0.4 + i / 4, 1); g.save(); g.globalAlpha *= Math.min(1, (1 - q) * 3, q * 6); note(g, v.cx - Math.min(40, v.W * 0.1) + q * 60, v.H * 0.5 - q * 26 + Math.sin(q * 9 + i) * 4, 1.3, i % 2, Math.sin(t * 4 + i) * 0.3); g.restore(); }
          film(g, v, t, on);
        });
      },
    },
  });

  // ---------- the big band ----------
  // One of the players, feet on 0,0, with a face on.
  const MEMBERS = {
    drum(g, k, t, o) { const b = Math.abs(Math.sin(t * BEAT + o)); at(g, 0, -11, () => { g.scale(1 + b * 0.05, 1 - b * 0.05); g.translate(-12, -12); lay(g, PLAYERS.drum(k)); for (const x of [9, 15]) pie(g, x, 9.6, 1.9, 2.6, Math.sin(t)); smile(g, 12, 14.4, 3.4, 1.8, 0.2 + b * 0.7); }); for (const [d, q] of [[-1, 0], [1, 1.57]]) { const h = Math.abs(Math.sin(t * BEAT + o + q)); hose(g, d * 9, -12, d * 8, -23 - h * 7, -d * 0.35, 1.2); ink(g, P(`M${d * 8} ${-25 - h * 7}L${d * 2.4} ${-21 - h * 11}`), 1.6, CREAM); ink(g, P(`M${d * 8} ${-25 - h * 7}L${d * 2.4} ${-21 - h * 11}`), 0.9, INK); glove(g, d * 8, -23 - h * 7, 0.46, 'fist', d * 0.3); } },
    bass(g, k, t, o) { at(g, 0, 0, () => { g.rotate(Math.sin((t * BEAT) / 2 + o) * 0.14); const b = Math.sin(t * BEAT + o); g.scale(1 - b * 0.03, 1 + b * 0.04); g.translate(-9, -38.4); lay(g, PLAYERS.bass(k)); for (const x of [6.8, 11.2]) pie(g, x, 20, 1.5, 2.1, 0.5); smile(g, 9, 25.4, 2.1, 1.1, 0.3); }); const p = Math.sin(t * BEAT * 2); hose(g, 5, -20, 10 + p, -11, 0.5, 1); glove(g, 9 + p, -10, 0.4, 'fist', -1.4); },
    trumpet(g, k, t, o) { const b = Math.abs(Math.sin(t * BEAT + o)); for (const d of [-1, 1]) hose(g, d * 2.4, -9, d * 3.4, -0.4, d * 0.2, 1.1); for (const d of [-1, 1]) cel(g, oval(d * 3.4 + 1, -0.4, 2.4, 1.1), INK, { w: 0.3, shade: 0 }); at(g, 0, -12, () => { g.rotate(-0.5 - b * 0.5); g.scale(1, 1 + b * 0.16); g.translate(-8, -9); lay(g, PLAYERS.trumpet(k)); for (const x of [18.4, 21]) pie(g, x, 5.4, 1, 1.5, 0.6); }); },
    piano(g, k, t, o) { at(g, 0, 0, () => { const b = Math.sin(t * BEAT + o); g.rotate(b * 0.06); g.scale(1 + b * 0.03, 1 - b * 0.04); g.translate(-12, -25); lay(g, PLAYERS.piano(k)); for (const x of [8.6, 14.6]) pie(g, x, 6.6, 2.1, 2.9, Math.sin(t * 1.3)); cel(g, 'M3.6 12H22V16.4H3.6Z', CREAM, { w: 0.5, shade: 0 }); for (let i = 0; i < 9; i++) { g.fillStyle = Math.sin(t * 13 + i * 2.3) > 0.4 ? GREY : CREAM; g.fillRect(3.8 + i * 2, 12.2, 1.9, 4); ink(g, P(`M${5.7 + i * 2} 12V16.4`), 0.3, INK); if (i % 7 !== 2 && i % 7 !== 6) { g.fillStyle = INK; g.fillRect(5.2 + i * 2, 12, 1, 2.3); } } }); },
  };
  const curtain = (k, w, h) => baked(`toon.curtain.${w}.${h}`, w, h, Math.min(k, 3), (c) => {
    const n = Math.max(3, Math.round(w / 9));
    for (let i = 0; i < n; i++) { const x = (i / n) * w; const f = c.createLinearGradient(x, 0, x + w / n, 0); f.addColorStop(0, INK); f.addColorStop(0.4, '#8d867b'); f.addColorStop(0.6, '#6a655f'); f.addColorStop(1, INK); c.fillStyle = f; c.fillRect(x, -9, w / n + 0.2, h + 7); }
    for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n) * w; cel(c, `M${x - w / n / 2} ${h - 4}H${x + w / n / 2}L${x} ${h + 2}Z`, CREAM, { w: 0.5, shade: 0 }); }
  });
  Object.assign(Moves, {
    'body.bigband': {
      length: 10.8,
      step(car, t, dt, pose) {
        const on = hold(t - 1, 0.5, 8, 0.4);
        const out = Math.max(0, on);
        const last = between(t, 8.1, 8.8);
        pose.dy = out * (3 + Math.abs(Math.sin(t * BEAT)) * 5) + Math.sin(last * Math.PI) * 18;
        pose.spin = out * Math.sin(t * BEAT) * 0.04;
        if (t > 8.1 && !car.big) { car.big = true; stage(car, (g, v) => { for (let i = 0; i < 6; i++) spill(car, v, ((i + 0.5) / 6) * v.W, v.H * 0.5, 9, 170, i % 2 ? scrap : star); }); }
      },
      start: (car) => (car.big = false),
      open: (t) => ease(between(t, 0.9, 1.7)) * (1 - ease(between(t, 9.1, 9.5))),
      under(car, t) {
        stage(car, (g, v) => {
          const on = Math.min(ease(between(t, 0, 0.5)), 1 - ease(between(t, 9.9, 10.2)));
          if (on < 0.02) return;
          const k = fine(v);
          g.globalAlpha = on;
          g.fillStyle = '#4a454a';
          g.fillRect(0, -12, v.W, v.H + 12);
          // Sunburst, all angles.
          for (let i = 0; i < 26; i++) { const a = Math.PI + ((i + wrap(t * 0.5, 2)) / 26) * Math.PI * 1.08 - 0.1; g.fillStyle = i % 2 ? '#ddd6c6' : '#8d867b'; g.beginPath(); g.moveTo(v.cx, v.H + 8); g.lineTo(v.cx + Math.cos(a) * v.W, v.H + 8 + Math.sin(a) * v.W); g.lineTo(v.cx + Math.cos(a + 0.133) * v.W, v.H + 8 + Math.sin(a + 0.133) * v.W); g.fill(); }
          for (const [r, c] of [[0.62, INK], [0.59, CREAM], [0.53, INK], [0.5, GREY]]) { g.fillStyle = c; g.fill(oval(v.cx, v.H + 6, v.H * r * 1.5)); }
          // Lights over the stage.
          for (const [i, o] of [[0, 0], [1, 2], [2, 4]]) { const a = Math.sin(t * 1.5 + o) * 0.5; const x = v.W * (0.25 + i * 0.25); g.fillStyle = 'rgba(255, 252, 240, 0.2)'; g.beginPath(); g.moveTo(x - 2, -12); g.lineTo(x + Math.sin(a) * v.H - 16, v.H); g.lineTo(x + Math.sin(a) * v.H + 16, v.H); g.lineTo(x + 2, -12); g.fill(); }
          g.fillStyle = INK;
          g.fillRect(0, v.H - 6, v.W, 7);
          for (let x = -wrap(t * 0, 12); x < v.W; x += 12) { g.fillStyle = CREAM; g.fill(P(`M${x} ${v.H - 5}h6l-2 5h-6Z`)); }
          // The Eleven. Bigger than they look on the wagon.
          const z = Math.min(1.75, v.H / 48);
          const cast = [['trumpet', 0], ['bass', 1.57], ['drum', 0], ['piano', 1.57], ['trumpet', 0.8], ['bass', 0]];
          const gap = 34 * z;
          for (let i = 0; i < 12; i++) {
            const d = i % 2 ? 1 : -1;
            const n = Math.floor(i / 2);
            const x = v.cx + d * (v.wide * 0.5 + 12 * z + n * gap);
            if (x < -20 || x > v.W + 20) continue;
            const [who, o] = cast[(n + (d > 0 ? 3 : 0)) % 6];
            const up = pop(between(t, 1.5 + n * 0.25 + (d > 0 ? 0.12 : 0), 2 + n * 0.25 + (d > 0 ? 0.12 : 0)));
            const jump = Math.sin(between(t, 8.1, 8.8) * Math.PI) * 16;
            at(g, x, v.H - 5 + (1 - up) * 70 - jump - Math.abs(Math.sin(t * BEAT + o)) * 2.6, () => { g.scale(z * (who === 'trumpet' ? d * -1 : 1), z); MEMBERS[who](g, k, t, o); });
          }
          for (let i = 0; i < 8; i++) { const q = wrap(t * 0.55 + i / 8, 1); if (t < 2 || t > 8.4) break; g.save(); g.globalAlpha *= Math.min(1, (1 - q) * 3, q * 6); note(g, ((i * 0.618) % 1) * v.W + Math.sin(q * 7 + i) * 6, v.H * 0.72 - q * v.H * 0.72, 1.7, i % 2, Math.sin(t * 4 + i) * 0.35); g.restore(); }
          g.globalAlpha = 1;
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          const k = fine(v);
          const on = Math.min(ease(between(t, 0, 0.5)), 1 - ease(between(t, 9.9, 10.2)));
          // Hands from the front row.
          if (t > 3 && t < 8.8) { const up = Math.min(pop(between(t, 3, 3.5)), 1 - ease(between(t, 8.4, 8.8))); const n = Math.ceil(v.W / 60); for (let i = 0; i < n; i++) { const x = (i + 0.5) * (v.W / n); if (Math.abs(x - v.cx) < 46) continue; const c = Math.abs(Math.sin(t * BEAT + i * 0.4)); for (const d of [-1, 1]) { hose(g, x + d * 9, v.H + 6, x + d * (1.6 + c * 5), v.H - 9 * up, -d * 0.15, 1.5); glove(g, x + d * (1.6 + c * 5), v.H - 8 * up, 0.62, 'wave', d * (-0.35 + c * 0.6)); } } }
          for (const [a, b, text, x, y] of [[2.8, 4.1, 'HOT!', 0.24, 0.3], [4.6, 5.9, 'SWELL!', 0.75, 0.26], [6.3, 7.6, 'OH, FROG!', 0.27, 0.27]]) if (t > a && t < b) board(g, v, v.W * x, v.H * y + Math.sin(t * BEAT) * 1.4, Math.min(pop(between(t, a, a + 0.3)), 1 - ease(between(t, b - 0.2, b))), text, 13);
          const open = this.open(t);
          const half = Math.ceil(v.W / 2) + 2;
          const fall = on < 1 && t < 1 ? on : 1;
          const gone = ease(between(t, 9.9, 10.6));
          if (open < 0.999 || t < 9.2) for (const d of [-1, 1]) at(g, d < 0 ? 0 : v.W, -(1 - fall) * (v.H + 20) - gone * (v.H + 20), () => { g.scale(-d * mix(1, 0.07, open), 1); lay(g, curtain(k, half, Math.round(v.H))); });
          if (t > 9.3) board(g, v, v.cx, v.H * 0.46 - gone * (v.H + 20), pop(between(t, 9.4, 9.8)), 'THE END', 17);
          film(g, v, t, on);
        });
      },
    },

    // ---------- the big top ----------
    'body.bigtop': {
      length: 11.4,
      load: 6.1, bang: 7.1, land: 8.7,
      step(car, t, dt, pose) {
        const reach = car.world.W / car.world.S;
        const back = Math.min(120, reach * 0.3);
        if (t < 5.3) { const on = hold(t, 0.8, 5.3, 0.4); pose.dy = Math.abs(Math.sin(t * BEAT)) * 3 * on; pose.spin = Math.sin(t * BEAT) * 0.03 * on; } else if (t < this.load) { const q = between(t, 5.3, this.load); pose.dx = -back * q; pose.dy = Math.sin(q * Math.PI) * 26 + q * 6; pose.scale = 1 - q * 0.45; pose.spin = -q * 0.5; } else if (t < this.bang) pose.hidden = true;
        else if (t < this.land) { const q = between(t, this.bang, this.land); pose.dx = mix(-back, 0, ease(q)); pose.dy = Math.sin(q * Math.PI) * Math.max(24, reach * 0 + car.world.H / car.world.S - 50) + (1 - q) * 14; pose.spin = q * TAU * 2; pose.scale = mix(0.55, 1, Math.min(1, q * 2)); } else { const q = between(t, this.land, this.land + 0.6); pose.sy = 1 - Math.sin(q * Math.PI) * 0.22; pose.sx = 1 + Math.sin(q * Math.PI) * 0.16; }
        if (t > this.bang && !car.shot) { car.shot = true; stage(car, (g, v) => { spill(car, v, v.cx - back + 16, v.H - 34, 16, 190, star); spill(car, v, v.cx - back + 16, v.H - 34, 10, 120, scrap); }); }
        if (t > this.land && !car.tada) { car.tada = true; stage(car, (g, v) => { for (const x of [0.2, 0.5, 0.8]) spill(car, v, v.W * x, v.H * 0.45, 16, 150, x === 0.5 ? star : scrap); }); }
      },
      start: (car) => { car.shot = false; car.tada = false; },
      // Everybody in the parade, feet on 0,0, walking to the right.
      walker(g, k, t, i) {
        const kind = i % 5;
        const step = t * BEAT + i;
        const legs = (x0, x1, h, w = 2) => { for (const [x, o] of [[x0, 0], [x1, Math.PI]]) { const s = Math.sin(step + o); hose(g, x, -h, x + s * 3.4, -Math.max(0, Math.cos(step + o)) * 2.4, 0.12, w); cel(g, oval(x + s * 3.4 + 1.2, -0.4 - Math.max(0, Math.cos(step + o)) * 2.4, w * 1.5, w * 0.66), INK, { w: 0.4, shade: 0 }); } };
        const bob = Math.abs(Math.sin(step)) * 1.4;
        if (kind === 0) { // an elephant, upright, with a drum
          legs(-3, 5, 10, 3);
          at(g, 0, -bob, () => {
            g.translate(-15, -44);
            lay(g, cut('parade.jumbo', 30, 38, k, (c) => { cel(c, 'M6 34C2 24 6 14 14 13C24 13 27 24 24 34C20 38 10 38 6 34Z', GREY, { box: [4, 12, 22, 25] }); cel(c, 'M9 9C9 1 24 0 25 9C25 15 21 18 16.4 18C12 18 9 14 9 9Z', GREY, { box: [9, 1, 17, 17] }); cel(c, 'M12 4C4 1 0 9 4 15C8 19 13 15 13 9Z', PALE, { shade: 0.2, box: [2, 2, 11, 15] }); cel(c, 'M13 1.4L17.6 -5L21 1Z', CREAM, { w: 0.7, shade: 0 }); for (const x of [17, 21.6]) pie(c, x, 7, 1.5, 2.1, 1); }));
            const lift = Math.sin(step) * 3;
            const tr = P(`M23.6 11C29 12 ${31 + lift} 16 ${30 + lift * 0.6} ${9 - lift}`); ink(g, tr, 5, CREAM); ink(g, tr, 4.2, INK); ink(g, tr, 2.8, GREY);
            at(g, 20, 30, () => { g.scale(0.62, 0.62); g.translate(-12, -12); lay(g, PLAYERS.drum(k)); });
            const hit = Math.abs(Math.sin(step)); hose(g, 8, 20, 17, 17 - hit * 4, -0.3, 1.6); glove(g, 17, 18 - hit * 4, 0.5, 'fist', 0.8);
          });
        } else if (kind === 1) { // a seal, balancing something
          at(g, 0, -bob, () => { g.translate(-13, -25); lay(g, cut('parade.seal', 28, 26, k, (c) => { cel(c, 'M2 25C0 20 6 19 9 21C8 12 12 5 18 3.6C22 3 25 5 24 8C23 11 20 12 19.4 15C19 20 21 23 17 25Z', DIM, { box: [2, 3, 23, 22], shine: [[14, 11, 0.9, 3.4, 0.4]] }); cel(c, 'M14 15C19 16 24 20 24 24C19 24 14 21 13 17Z', DARK, { w: 0.7, shade: 0 }); pie(c, 19.4, 6, 1.3, 1.9, 1); c.fillStyle = INK; c.fill(oval(24, 5.6, 0.9)); })); const bx = 24.6 + Math.sin(step) * 1.4; at(g, bx, -1.6 - Math.abs(Math.sin(step)) * 2, () => { g.rotate(step * 0.8); cel(g, oval(0, 0, 5), CREAM, { w: 0.7, shade: 0 }); inside(g, oval(0, 0, 4.9), () => { g.fillStyle = INK; for (let n = 0; n < 6; n += 2) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 6, (n / 6) * TAU, ((n + 1) / 6) * TAU); g.fill(); } }); }); });
        } else if (kind === 2) { // the strongman, who is mostly shoulders
          legs(-2.4, 3, 11, 1.8);
          at(g, 0, -bob, () => { for (const d of [-1, 1]) { hose(g, d * 7, -25, d * 11, -40, d * -0.35, 2.4, PALE); } ink(g, P('M-22 -42H22'), 2.4, CREAM); ink(g, P('M-22 -42H22'), 1.3, INK); for (const x of [-22, 22]) { ink(g, oval(x, -42, 6), 1.8, CREAM); cel(g, oval(x, -42, 6), DARK, { w: 0.6, shade: 0, shine: [[x - 2, -45, 1.5, 0.8, -0.5]] }); } for (const d of [-1, 1]) glove(g, d * 11, -38.6, 0.5, 'fist'); g.translate(-11, -34); lay(g, cut('parade.strong', 22, 26, k, (c) => { cel(c, 'M2 11C6 7 16 7 20 11C20 17 16 19 15 24H7C6 19 2 17 2 11Z', PALE, { box: [2, 8, 18, 16] }); cel(c, 'M5 14L17 9.4L16 20L15 25H7L6 20Z', DARK, { w: 0.6, shade: 0 }); cel(c, oval(11, 4.4, 4.6, 5), PALE, { w: 0.8, shade: 0 }); for (const x of [9.4, 13]) pie(c, x, 3, 1.1, 1.6, 1); ink(c, P('M7 7.4Q9.4 5.6 11.2 7.2Q13 5.6 15.4 7.4'), 1.3, INK); })); });
        } else if (kind === 3) { // a giraffe. The neck has been let out
          for (const [x, o] of [[-6, 0], [-3, 2], [4, 3.1], [7, 5]]) { const s = Math.sin(step + o); hose(g, x, -16, x + s * 3, -Math.max(0, Math.cos(step + o)) * 2, 0.1, 1.5, PALE); }
          at(g, 0, -bob, () => { const w = Math.sin(step * 0.5) * 5; const n = P(`M6 -20C${10 + w} -32 ${8 - w} -44 ${13 + w * 0.6} -54`); ink(g, n, 6.4, CREAM); ink(g, n, 5.6, INK); ink(g, n, 4, PALE); g.setLineDash([2, 3.6]); ink(g, n, 2.2, DIM); g.setLineDash([]); cel(g, 'M-9 -23C-6 -27 6 -27 9 -22C10 -16 6 -14 0 -14C-7 -14 -11 -17 -9 -23Z', PALE, { box: [-10, -27, 20, 13] }); g.fillStyle = DIM; for (const [x, y, r] of [[-5, -20, 1.7], [0, -23, 1.5], [3, -18, 1.8], [-1, -17, 1.2]]) g.fill(oval(x, y, r)); at(g, 13 + w * 0.6, -55, () => { g.rotate(w * 0.03); ink(g, P('M-1 -3L-2 -8M2 -3.4L2.4 -8.4'), 1.4, INK); for (const [x, y] of [[-2, -8.4], [2.4, -8.8]]) cel(g, oval(x, y, 1), DARK, { w: 0.3, shade: 0 }); cel(g, 'M-4 -2C-3 -6 3 -6 5 -3C9 -3 11 -1 10.6 1.4C10 3.4 5 3 2 2.6C-1 3 -4 2 -4 -2Z', PALE, { w: 0.8, shade: 0 }); pie(g, 1.4, -2.6, 1.2, 1.7, 1); smile(g, 7.4, 0.8, 1.6, 0.6); }); });
        } else { // three frogs in one coat
          legs(-1.6, 2, 7, 1.3);
          at(g, 0, -bob, () => { for (let n = 0; n < 3; n++) at(g, Math.sin(step + n * 0.7) * 1.4 * n, -10 - n * 9, () => { if (!n) cel(g, 'M-6 4L-4 -3H4L6 4Z', DARK, { w: 0.6, shade: 0 }); g.scale(1.15, 1.15); STYLES_FROG(g, 0, 0, 1, 'ok'); }); at(g, Math.sin(step + 1.4) * 2.8, -33, () => cel(g, 'M-5 0H5V-1.4H3.4V-7H-3.4V-1.4H-5Z', INK, { w: 0.4, shade: 0 })); });
        }
      },
      under(car, t) {
        stage(car, (g, v) => {
          const on = Math.min(ease(between(t, 0, 0.5)), t > 10.6 ? 0 : 1);
          if (on < 0.02) return;
          const k = fine(v);
          g.globalAlpha = on;
          // Inside the tent: stripes to the top, faces round the back.
          g.fillStyle = '#b8b0a2';
          g.fillRect(0, -12, v.W, v.H + 12);
          for (let i = -14; i < 14; i++) { g.fillStyle = i % 2 ? '#b8b0a2' : '#e6dfcf'; const a = v.W / 14; g.beginPath(); g.moveTo(v.cx, -v.H * 0.5); g.lineTo(v.cx + i * a, v.H); g.lineTo(v.cx + (i + 1) * a, v.H); g.fill(); }
          const dusk = g.createLinearGradient(0, 0, 0, v.H);
          dusk.addColorStop(0, 'rgba(23, 20, 26, 0.62)'); dusk.addColorStop(0.7, 'rgba(23, 20, 26, 0.08)'); dusk.addColorStop(1, 'rgba(23, 20, 26, 0.3)');
          g.fillStyle = dusk;
          g.fillRect(0, -12, v.W, v.H + 12);
          for (let r = 0; r < 2; r++) for (let i = 0; i < v.W / 9 + 1; i++) { const x = i * 9 + (r % 2) * 4.5; const y = v.H - 27 + r * 7 - Math.max(0, Math.sin(t * BEAT + i * 0.9 + r)) * 1.6; g.fillStyle = ['#8d867b', '#6a655f'][r]; g.fill(oval(x, y, 3.6, 4)); g.fillRect(x - 4.5, y + 2, 9, 30); g.fillStyle = INK; for (const d of [-1, 1]) g.fill(oval(x + d * 1.1, y - 0.6, 0.4, 0.7)); }
          g.fillStyle = '#d8d1c1'; g.fillRect(0, v.H - 9, v.W, 10);
          for (let i = 0; i < v.W / 16 + 1; i++) cel(g, `M${i * 16} ${v.H - 13}h16v6h-16Z`, i % 2 ? CREAM : DARK, { w: 0.45, shade: 0 });
          // High wire.
          const wire = v.H * 0.2;
          const fx = mix(-20, v.W + 20, between(t, 1, 6.6));
          const sag = (x) => wire + Math.sin((x / v.W) * Math.PI) * 4 + 3 * Math.exp(-(((x - fx) / 22) ** 2));
          const p = new Path2D(); for (let x = 0; x <= v.W; x += 6) p.lineTo(x, sag(x)); ink(g, p, 1.1, CREAM); ink(g, p, 0.55, INK);
          at(g, fx, sag(fx), () => { g.rotate(Math.sin(t * 4) * 0.16); at(g, 0, -4.4, () => { cel(g, oval(0, 0, 4), CREAM, { w: 0.7, shade: 0 }); for (let i = 0; i < 3; i++) { const a = t * 5 + (i / 3) * Math.PI; ink(g, P(`M${Math.cos(a) * 3.6} ${Math.sin(a) * 3.6}L${-Math.cos(a) * 3.6} ${-Math.sin(a) * 3.6}`), 0.4, INK); } }); ink(g, P('M0 -5V-10'), 1.2, INK); ink(g, P('M-16 -12Q0 -15 16 -12'), 1.6, CREAM); ink(g, P('M-16 -12Q0 -15 16 -12'), 0.8, INK); at(g, 0, -15, () => STYLES_FROG(g, 0, 0, 1, 'scared')); });
          // The parade.
          const z = Math.min(1.15, v.H / 66);
          const n = Math.ceil(v.W / 58) + 3;
          for (let i = 0; i < n; i++) {
            const x = (t - 0.5) * 62 - i * 58 * z - 20 + Math.max(0, t - 5.4) * 90;
            if (x < -40 || x > v.W + 50 || t > 9) continue;
            at(g, x, v.H - 3, () => { g.scale(z, z); this.walker(g, k, t, i); });
          }
          this.cannon(g, v, t, k, false);
          for (let i = 0; i < 3; i++) if (t > this.land && t < 10.8) { const q = between(t, this.land + i * 0.3, this.land + 0.9 + i * 0.3); if (q <= 0 || q >= 1) continue; const [x, y] = [v.W * (0.2 + i * 0.3), v.H * (0.3 + (i % 2) * 0.1)]; for (let n2 = 0; n2 < 14; n2++) { const a = (n2 / 14) * TAU; const [r0, r1] = [ease(q) * 24, ease(q) * 24 + 6 * (1 - q)]; const d = P(`M${x + Math.cos(a) * r0} ${y + Math.sin(a) * r0}L${x + Math.cos(a) * r1} ${y + Math.sin(a) * r1}`); ink(g, d, 3, INK); ink(g, d, 1.8, CREAM); } }
          g.globalAlpha = 1;
        });
      },
      cannon(g, v, t, k) {
        const up = Math.min(pop(between(t, 5, 5.5)), 1 - ease(between(t, 8.2, 8.7)));
        if (up < 0.02) return;
        const back = Math.min(120, v.W * 0.3);
        const fuse = between(t, this.load, this.bang);
        const kick = t > this.bang ? Math.exp(-(t - this.bang) * 5) : 0;
        const swell = fuse > 0 && fuse < 1 ? Math.sin(fuse * fuse * 40) * 0.05 * fuse + fuse * 0.12 : 0;
        at(g, v.cx - back - 14 - kick * 12, v.H - 2 + (1 - up) * 60, () => {
          at(g, 4, -14, () => {
            g.rotate(-0.62 + kick * -0.12);
            g.scale(1 + swell + kick * -0.14, 1 - swell * 0.4 + kick * 0.2);
            g.translate(-14, -15);
            lay(g, cut('parade.cannon', 60, 30, k, (c) => { cel(c, 'M10 3C24 1 40 1 52 -1V31C40 29 24 29 10 27C-1 26 -1 4 10 3Z', DARK, { box: [0, 0, 54, 30], shade: 0, shine: [[24, 6, 14, 1, -0.03]] }); cel(c, oval(52, 15, 4.4, 16.4), INK, { w: 0.8, shade: 0 }); ink(c, oval(52, 15, 3.4, 14.6), 0.5, CREAM); cel(c, 'M18 2.4H22V27.6H18Z', GREY, { w: 0.6, shade: 0 }); cel(c, 'M38 1.2H42V28.8H38Z', GREY, { w: 0.6, shade: 0 }); cel(c, starry(6, 0.5), CREAM, { w: 0, shade: 0 }); }));
            for (const x of [27, 34]) pie(g, x, 13, 2.6, 3.6, 0.7, fuse > 0.6 && fuse < 1 ? 'scared' : 'ok');
            if (fuse > 0 && fuse < 1) { const [fx, fy] = [6 - (1 - fuse) * 8, -3 - (1 - fuse) * 7]; ink(g, P(`M8 3Q2 0 ${fx} ${fy}`), 0.9, CREAM); for (let i = 0; i < 6; i++) { const a = hash(Math.floor(t * 24), i) * TAU; ink(g, P(`M${fx} ${fy}l${Math.cos(a) * 5} ${Math.sin(a) * 5}`), 0.8, CREAM); } }
          });
          at(g, 4, -10, () => { ink(g, oval(0, 0, 10.4), 1.6, CREAM); cel(g, oval(0, 0, 10), DIM, { w: 0.8, shade: 0 }); cel(g, oval(0, 0, 7.4), CREAM, { w: 0.4, shade: 0 }); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; ink(g, P(`M0 0L${Math.cos(a) * 7.4} ${Math.sin(a) * 7.4}`), 1.3, INK); } cel(g, oval(0, 0, 2.2), GREY, { w: 0.5, shade: 0 }); });
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          const back = Math.min(120, v.W * 0.3);
          const b = between(t, this.bang, this.bang + 0.7);
          if (b > 0 && b < 1) { const z = pop(Math.min(1, b * 3)) * (1 - ease(between(b, 0.7, 1))); at(g, v.cx - back + 26, v.H * 0.4, () => { g.scale(z, z); g.rotate(-0.1); const d = P(starry(34, 0.62)); ink(g, d, 4, INK); g.fillStyle = CREAM; g.fill(d); g.fillStyle = INK; g.font = 'italic 900 17px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BANG!', 0, 1); }); }
          if (t > this.land + 0.1 && t < 9.9) board(g, v, v.cx, v.H * 0.24, Math.min(pop(between(t, this.land + 0.1, this.land + 0.5)), 1 - ease(between(t, 9.6, 9.9))), 'TA-DA!', 15);
          film(g, v, t, Math.min(1, t * 2));
          // That's the end. No, wait.
          const q = between(t, 9.7, 10.4);
          if (q > 0) {
            const y = v.H - 17;
            const poke = t > 10.55 && t < 11 ? Math.sin(between(t, 10.55, 11) * Math.PI) : 0;
            const r = t > 11 ? mix(11, v.W, ease(between(t, 11, 11.4))) : mix(v.W * 0.75, 11, ease(q)) + poke * 5;
            iris(g, v, v.cx, y, r);
            if (t < 11) board(g, v, v.cx, v.H * 0.3, pop(between(t, 10.2, 10.5)), 'THE END', 13, 'theend');
          }
        });
      },
    },
  });
  function STYLES_FROG(g, x, y, look, mood) { g.save(); ink(g, oval(x, y + 0.6, 4.8, 4.6), 1.6, CREAM); Styles.STYLES.toon.frog(g, x, y, look, mood); g.restore(); }

  // ---------- what the legendaries do all the time ----------
  Object.assign(Moves.always, {
    'body.bigband'(car, dt) { drip(car, dt, 0.8 + car.speed * 7, (v) => { const i = Math.floor(Math.random() * 2); bit(car, v, v.cx - 40 + Math.random() * 60, v.H - 34 - car.y / car.world.S, { vx: car.v * 0.3 - 8, vy: 22, life: 1.4, art: baked(`band.note.${i}`, 10, 12, v.unit, (c) => note(c, 3, 9.4, 0.85, i)) }); }); },
    'body.bigtop'(car, dt) { drip(car, dt, 1 + car.speed * 9, (v) => bit(car, v, v.cx - 38 + Math.random() * 30, v.H - 26 - car.y / car.world.S, { vx: car.v * 0.3 - 10, vy: 26, fall: 40, life: 1.3, art: scrap(v.unit, Math.floor(Math.random() * 6)) })); },
  });
  void cloud; void WHITE;
})();
