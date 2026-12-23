// Signature moves for the epic and legendary art-style skins, drawn in the skin's own style.
// Unlike the pixel moves, these paint smooth shapes. Units are still art pixels, measured from the
// top left of the strip with y going down; the road is at y = H.
(() => {
  const { P, oval, ink, dots, inside, down, glow, rng, lump, TAU } = Styles.tools;
  const { clay, manga, comic, marble, aero } = Styles.STYLES;
  const ease = (k) => {
    const c = clamp(k, 0, 1);
    return c * c * (3 - 2 * c);
  };
  const between = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const pop = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 + Math.sin(k * Math.PI * 1.5) * (1 - k) * 0.6 - (1 - k) ** 3); // overshoots, then settles
  const hold = (t, up, length, away) => Math.min(ease(t / up), ease((length - t) / away));

  function stage(car, draw) {
    const { world } = car;
    const { g, dpr, S } = world;
    g.save();
    g.setTransform(dpr * S, 0, 0, dpr * S, 0, 0);
    g.imageSmoothingEnabled = true;
    const v = { W: world.W / S, H: world.H / S, cx: car.cx / S, tall: car.h / S, wide: car.w / S, unit: world.unit };
    draw(g, v);
    g.restore();
  }
  const bit = (car, v, sx, y, b) => car.world.emit({ x: sx * car.world.S, y: (v.H - y) * car.world.S, ...b });

  const lettering = (g, str, x, y, size, { fill = '#ffffff', edge = '#14121c', halo = '#ffffff', font = 'italic 900 SIZEpx Impact, "Arial Black", sans-serif', turn = 0 } = {}) => {
    g.save();
    g.translate(x, y);
    g.rotate(turn);
    g.font = font.replace('SIZE', size);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    if (halo) {
      g.lineWidth = size * 0.42;
      g.strokeStyle = halo;
      g.strokeText(str, 0, 0);
    }
    g.lineWidth = size * 0.24;
    g.strokeStyle = edge;
    g.strokeText(str, 0, 0);
    g.fillStyle = fill;
    g.fillText(str, 0, 0);
    g.restore();
  };

  // ---------- comic book ----------
  const burstShape = (x, y, rx, ry, points, seed) => {
    const rand = rng(seed);
    const p = new Path2D();
    for (let i = 0; i < points * 2; i++) {
      const a = (i / (points * 2)) * TAU;
      const r = i % 2 ? 0.68 : 0.9 + rand() * 0.25;
      p.lineTo(x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r);
    }
    p.closePath();
    return p;
  };
  function burst(g, v, x, y, k, rx, ry, colors, seed) {
    if (k <= 0.02) return;
    const img = Styles.baked(`burst.${seed}`, rx * 2.4, ry * 2.4, v.unit, (c) => paintBurst(c, rx * 1.2, ry * 1.2, rx, ry, colors, seed));
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    g.translate(-rx * 1.2, -ry * 1.2);
    Styles.lay(g, img);
    g.restore();
  }
  function paintBurst(g, x, y, rx, ry, [flat, dot], seed) {
    const p = burstShape(x, y, rx, ry, 13, seed);
    ink(g, p, 3.4, '#ffffff');
    g.fillStyle = '#ffffff';
    g.fill(p);
    comic.color(g, p, flat);
    comic.tint(g, p, [x - rx, y - ry, x + rx, y + ry * 1.1], dot, 0.45);
    ink(g, p, 1.2);
  }
  function caption(g, str, x, y, size = 5) {
    g.font = `bold ${size}px "Comic Sans MS", "Segoe UI", sans-serif`;
    const w = g.measureText(str).width + size * 1.6;
    const p = P(`M${x} ${y}h${w}v${size * 2}h${-w}Z`);
    ink(g, p, 2.4, '#ffffff');
    g.fillStyle = '#ffffff';
    g.fill(p);
    comic.color(g, p, '#ffe23a');
    ink(g, p, 0.9);
    g.fillStyle = '#14121c';
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText(str, x + size * 0.8, y + size * 1.05);
    return w;
  }

  // ---------- manga ----------
  // Katakana sound effects, drawn as strokes so they don't depend on installed fonts.
  const KANA = {
    do: [[[0.35, 0.02], [0.35, 0.98]], [[0.35, 0.34], [0.76, 0.6]], [[0.62, 0.04], [0.7, 0.22]], [[0.82, 0], [0.9, 0.18]]],
    go: [[[0.12, 0.2], [0.72, 0.2], [0.7, 0.88]], [[0.08, 0.86], [0.74, 0.86]], [[0.8, 0.0], [0.86, 0.17]], [[0.97, -0.04], [1.03, 0.13]]],
  };
  function kana(g, which, x, y, size, turn = 0.12) {
    g.save();
    g.translate(x, y);
    g.rotate(turn);
    const p = new Path2D();
    for (const line of KANA[which]) line.forEach(([a, b], i) => (i ? p.lineTo(a * size, b * size) : p.moveTo(a * size, b * size)));
    ink(g, p, size * 0.36, '#ffffff');
    ink(g, p, size * 0.2);
    g.restore();
  }

  // Tapered lines rushing in from every edge toward one point.
  function focusLines(g, v, x, y, clear, n, seed, strength) {
    const rand = rng(seed);
    const far = Math.hypot(v.W, v.H);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + rand() * 0.05;
      const r = clear * (0.9 + rand() * 0.6);
      const wide = (0.008 + rand() * 0.02) * strength;
      const tip = [x + Math.cos(a) * r * 1.9, y + Math.sin(a) * r];
      const p = new Path2D();
      p.moveTo(...tip);
      p.lineTo(x + Math.cos(a - wide) * far, y + Math.sin(a - wide) * far);
      p.lineTo(x + Math.cos(a + wide) * far, y + Math.sin(a + wide) * far);
      p.closePath();
      ink(g, p, 1, '#ffffff');
      g.fillStyle = '#14121c';
      g.fill(p);
    }
  }

  function paintEyes(g, mx, my) {
    const brow = P(`M${mx - 140} ${my - 24}H${mx + 140}V${my + 24}H${mx - 140}Z`);
    g.fillStyle = '#ffffff';
    g.fill(brow);
    manga.tone(g, brow, [mx - 140, my - 30, mx + 140, my + 24], 0.36);
    ink(g, P(`M${mx - 140} ${my - 24}H${mx + 140}M${mx - 140} ${my + 24}H${mx + 140}`), 1.4);
    for (const side of [-1, 1]) {
      const ex = mx + side * 33;
      const eye = P(`M${ex - 21} ${my + side * -3}Q${ex} ${my - 20} ${ex + 21} ${my + side * 3}Q${ex} ${my + 17} ${ex - 21} ${my + side * -3}Z`);
      g.fillStyle = '#ffffff';
      g.fill(eye);
      inside(g, eye, () => {
        g.fillStyle = '#14121c';
        g.fill(oval(ex, my - 1, 9.5, 12));
        g.fillStyle = '#ffffff';
        g.fill(oval(ex + 3.4, my - 6, 3.2, 4));
        g.fill(oval(ex - 4, my + 4.4, 1.6, 2));
        dots(g, [ex - 9, my + 2, ex + 9, my + 11], 1.4, 0.4, '#ffffff');
      });
      ink(g, eye, 1.6);
      manga.stroke(g, ex - side * 23, my - 9, ex + side * 25, my - 21, 5.5);
    }
  }

  // The mecha standing up. x is its middle, y its feet. aim: 0 arm down, 1 cannon level.
  // Painted once in layers (legs, body, cannon) and then moved around.
  function robotPart(g, part) {
    const plate = (d, tone = 0, w = 0.9) => {
      const p = P(d);
      ink(g, p, 2.6, '#ffffff');
      g.fillStyle = '#ffffff';
      g.fill(p);
      if (tone) manga.tone(g, p, [-40, -72, 60, 0], tone);
      ink(g, p, w);
    };
    const glass = P('M-6 -36L-7 -47L10 -47L9 -36Z');
    if (part === 'legs') {
    // Legs with wheels at the heels.
    for (const side of [-1, 1]) {
      const lx = side * 11;
      g.save();
      g.translate(lx + side * 5.4, -4.8);
      manga.wheel(g, 0, false);
      g.restore();
      plate(`M${lx - 6} 0L${lx - 5} -7L${lx - 4} -17L${lx + 4} -17L${lx + 5} -7L${lx + 8} 0Z`, 0.34);
      plate(`M${lx - 4.4} -16L${lx - 3} -26L${lx + 4} -26L${lx + 4.6} -16Z`);
      plate(`M${lx - 5} -14L${lx} -20.5L${lx + 5.4} -14L${lx} -11.6Z`);
    }
    } else if (part === 'body') {
    plate('M-13 -24L-9 -32L10 -32L14 -24L6 -21L-5 -21Z', 0.4);
    // Far arm.
    plate('M-20 -46L-13 -48L-11 -34L-15 -26L-21 -28Z', 0.4);
    plate('M-23 -29L-13 -28L-14 -19L-22 -19Z');
    // Chest and cockpit.
    plate('M-15 -50L-6 -55L10 -55L17 -48L13 -31L-10 -31Z', 0, 1.1);
    g.fillStyle = '#ffffff';
    g.fill(glass);
    inside(g, glass, () => dots(g, [-8, -48, 11, -36], 1, 0.2, '#14121c'));
    ink(g, glass, 0.9);
    manga.stroke(g, -14, -33.4, 13, -33.8, 1);
    // Head.
    plate('M-5 -55L-6 -63L-1 -67L7 -66L10 -61L8 -55Z');
    plate('M0 -66L2 -75L4 -66Z');
    g.fillStyle = '#14121c';
    g.fill(P('M0 -62L9.4 -61L8.4 -58.4L0.6 -58.8Z'));
    g.fillStyle = '#ffffff';
    g.fill(P('M5 -61.2L8.6 -60.8L8 -59.6L5.2 -59.8Z'));
    plate('M-23 -52L-13 -56L-9 -47L-14 -42L-24 -44Z', 0.26, 1.1);
    } else {
      plate('M-6 -7L6 -8L9 2L0 6L-7 3Z', 0.26, 1.1);
      plate('M2 -4L30 -4.6L30 -7L44 -7.6L44 6.4L30 5.8L30 4L2 4.4Z', 0.32, 1.1);
      plate('M43 -8.8L48 -9.4L48 8L43 7.4Z');
      manga.stroke(g, 6, 0, 28, -0.4, 0.8);
    }
  }
  function robot(g, v, x, y, k, aim, time) {
    const layer = (part, w, h, ox, oy) => {
      const img = Styles.baked(`robot.${part}`, w, h, v.unit, (c) => {
        c.translate(ox, oy);
        robotPart(c, part);
      });
      g.translate(-ox, -oy);
      Styles.lay(g, img);
      g.translate(ox, oy);
    };
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    layer('legs', 60, 30, 30, 30);
    g.translate(0, Math.sin(time * 3) * 0.5);
    layer('body', 48, 60, 26, 78);
    const glass = P('M-6 -36L-7 -47L10 -47L9 -36Z');
    inside(g, glass, () => {
      g.translate(1.5, -40.4);
      g.scale(1.15, 1.15);
      manga.frog(g, 0, 0, 1, time % 1.7 < 0.1 ? 'blink' : 'ok');
    });
    ink(g, glass, 0.9);
    g.translate(15, -47);
    g.rotate((1 - aim) * 1.1);
    layer('arm', 58, 20, 8, 10);
    g.restore();
  }

  // ---------- glossy 2000s ----------
  const DOLPHIN = P('M-30 4C-24 -8 -8 -14 6 -11C8 -14 10 -18 14 -20C13 -15 14 -12 15 -9C22 -6 26 -2 30 1C34 1 37 2 38 4C34 6 30 6 27 6C18 9 6 9 -4 6C-6 10 -9 14 -14 15C-13 11 -12 8 -12 4C-18 4 -24 6 -28 9C-29 13 -32 16 -37 17C-36 13 -36 10 -34 7C-37 5 -40 2 -41 -2C-37 -1 -33 1 -30 4Z');
  function dolphin(g, x, y, turn, k) {
    g.save();
    g.translate(x, y);
    g.rotate(turn);
    g.scale(k, k);
    aero.gel(g, DOLPHIN, [-41, -20, 79, 37], ['#d6f6ff', '#3aa4e6', '#0f5ca8']);
    inside(g, DOLPHIN, () => {
      g.fillStyle = 'rgba(255, 255, 255, 0.85)';
      g.fill(P('M36 5C26 5 12 4 -10 6L-4 14H34Z'));
      g.fillStyle = 'rgba(255, 255, 255, 0.7)';
      g.fill(oval(4, -7, 18, 2.4, 0.06));
    });
    g.fillStyle = '#0b2f50';
    g.fill(oval(24, 0.4, 1.3));
    g.fillStyle = '#ffffff';
    g.fill(oval(23.6, 0, 0.45));
    g.restore();
  }

  Object.assign(Moves, {
    // A giant thumb. Clay forgives.
    'body.claysnail': {
      length: 4.2,
      beat: (t) => Math.floor(t * 12) / 12,
      press: (t) => ease(between(t, 0.95, 1.1)) * (1 - ease(between(t, 2.3, 2.36))),
      step(car, real, dt, pose) {
        const t = this.beat(real);
        const flat = this.press(t);
        const spring = t > 2.3 ? Math.sin((t - 2.3) * 13) * Math.max(0, 1 - (t - 2.3) / 1.4) * 0.45 : 0;
        pose.sy = 1 - flat * 0.8 + spring;
        pose.sx = 1 + flat * 0.65 - spring * 0.5;
        pose.dx = t > 2 && t < 2.3 ? Math.round(Math.sin(t * 60)) * 1.2 : t < 0.95 && t > 0.4 ? Math.round(Math.sin(t * 50)) * 0.6 : 0;
      },
      over(car, real) {
        const t = this.beat(real);
        stage(car, (g, v) => {
          const tip = t < 1.1
            ? -30 + (v.H - v.tall + 30) * ease(between(t, 0.3, 0.95)) + v.tall * 0.8 * between(t, 0.95, 1.1)
            : v.H - v.tall * 0.2 - (v.H + 40) * ease(between(t, 1.6, 2.1));
          if (tip > -28) {
            const x = v.cx;
            const take = Math.floor(real * 12) % 4;
            const thumb = Styles.baked(`thumb.${take}`, 54, 122, v.unit, (c) => {
              const rand = rng(take);
              const shape = lump([[2, -4], [2, 60], [2, 96], [4, 111], [14, 119.6], [27, 121], [40, 119.6], [49, 111], [52, 96], [52, 60], [52, -4]], 0.7, rand);
              clay.piece(c, shape, '#5b8fd0', '#2f5a94', '#a4c8f2', rand, [2, 20, 50, 102]);
              for (let ring = 2; ring < 17; ring += 1.7) {
                c.beginPath();
                c.ellipse(27, 107, ring, ring * 0.72, 0, 0.15 * ring, TAU - 0.1 * ring);
                c.lineWidth = 0.6;
                c.strokeStyle = 'rgba(30, 60, 110, 0.42)';
                c.stroke();
              }
            });
            g.save();
            g.translate(x - 27, tip - 121);
            Styles.lay(g, thumb);
            g.restore();
            for (const dy of [-32, -35]) ink(g, P(`M${x - 17} ${tip + dy}q17 4 34 0`), 0.8, 'rgba(30, 60, 110, 0.4)');
          }
          if (real > 1.06 && real < 1.14) {
            for (let i = 0; i < 4; i++) bit(car, v, v.cx + (Math.random() - 0.5) * 50, v.H - 3, { vx: (Math.random() - 0.5) * 320, vy: 100 + Math.random() * 120, fall: 600, life: 0.9, art: Styles.puff('clay', v.unit) });
          }
        });
      },
    },

    // By day, a sensible hatchback.
    'body.caped': {
      length: 5,
      step(car, t, dt, pose) {
        const k = between(t, 1.5, 2.4);
        const room = car.x + car.w + 60 * car.world.S < car.world.W ? 1 : -1;
        pose.dy = Math.sin(k * Math.PI) * Math.min(44, car.world.H / car.world.S - 40);
        pose.dx = room * 26 * (ease(k) - ease(between(t, 4.2, 4.9)));
        pose.spin = -0.35 * Math.cos(k * Math.PI) * (k > 0 && k < 1 ? 1 : 0);
        pose.sy = t < 1.5 && t > 1.2 ? 0.86 : t > 2.4 && t < 2.55 ? 0.8 : 1;
      },
      under(car, t) {
        stage(car, (g, v) => {
          const at = v.cx + car.pose.dx;
          const k = pop(between(t, 1.5, 1.85)) * (1 - ease(between(t, 4.4, 4.8)));
          if (k <= 0.02) return;
          const y = v.H - v.tall * 0.5 - car.pose.dy * 0.55;
          // Rays, then the burst.
          for (let i = 0; i < 18; i++) {
            const a = (i / 18) * TAU + 0.1;
            g.fillStyle = i % 2 ? 'rgba(255, 226, 58, 0.9)' : 'rgba(238, 42, 42, 0.85)';
            g.beginPath();
            g.moveTo(at, y);
            g.lineTo(at + Math.cos(a) * 74 * k, y + Math.sin(a) * 56 * k);
            g.lineTo(at + Math.cos(a + 0.17) * 74 * k, y + Math.sin(a + 0.17) * 56 * k);
            g.fill();
          }
          burst(g, v, at, y, k, 46, 32, ['#ffffff', '#6fd3f2'], 4);
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          const left = clamp(v.cx - 60, 3, Math.max(3, v.W - 128));
          if (t > 0.1 && t < 1.6) caption(g, 'MEANWHILE, DOWN ON THE TASKBAR...', left, v.H - v.tall - 26 - 6 * (1 - pop(between(t, 0.1, 0.35))));
          const k = pop(between(t, 2.4, 2.65));
          if (k > 0 && t < 3.5) {
            const x = clamp(v.cx + car.pose.dx + 34, 34, v.W - 34);
            const y = Math.max(20, v.H - v.tall - 20);
            burst(g, v, x, y, k, 34, 19, ['#ee2a2a', '#ffb0a0'], 9);
            lettering(g, 'KA-POW!', x, y, 14 * Math.max(0.1, k), { fill: '#ffe23a', turn: -0.1 });
          }
          if (t > 3.5 && t < 4.8) caption(g, 'JUSTICE IS PARKED!', clamp(v.cx - 30, 3, Math.max(3, v.W - 75)), v.H - v.tall - 24);
        });
        if (t > 2.4 && !car.boomed) {
          car.boomed = true;
          stage(car, (g, v) => {
            for (let i = 0; i < 9; i++) bit(car, v, v.cx + car.pose.dx - 13 + (Math.random() - 0.5) * 40, v.H + 9, { vx: (i - 4) * 42, vy: 30 + Math.random() * 30, life: 0.7, art: Styles.puff('comic', v.unit), front: true });
          });
        }
      },
      start: (car) => (car.boomed = false),
    },

    // A temple, briefly.
    'body.bust': {
      length: 5,
      step(car, t, dt, pose) {
        pose.dy = 13 * hold(t, 1, 5, 0.8);
        pose.dx = t < 1 ? Math.sin(t * 60) * 0.4 : 0;
        if (t > 1 && t < 4 && Math.random() < dt * 16) {
          stage(car, (g, v) => bit(car, v, v.cx + (Math.random() - 0.5) * 130, 4, { vy: -46, vx: (Math.random() - 0.5) * 30, life: 2, art: Sprites.petal, front: true }));
        }
      },
      under(car, t) {
        stage(car, (g, v) => {
          const up = hold(t, 1, 5, 0.8);
          const fit = Math.min(1, v.H / 98);
          g.fillStyle = glow(g, v.cx, v.H - 40 * fit, 95, `rgba(255, 224, 140, ${0.6 * up})`, 'rgba(255, 224, 140, 0)');
          g.fillRect(v.cx - 95, 0, 190, v.H);
          for (let i = 0; i < 9; i++) {
            const a = -Math.PI * ((i + 0.5) / 9) + Math.sin(t * 0.6) * 0.06;
            g.fillStyle = glow(g, v.cx, v.H - 26, 130, `rgba(255, 236, 180, ${0.4 * up})`, 'rgba(255, 236, 180, 0)');
            g.beginPath();
            g.moveTo(v.cx, v.H - 26);
            g.lineTo(v.cx + Math.cos(a - 0.06) * 130, v.H - 26 + Math.sin(a - 0.06) * 130);
            g.lineTo(v.cx + Math.cos(a + 0.06) * 130, v.H - 26 + Math.sin(a + 0.06) * 130);
            g.fill();
          }
          const column = Styles.baked('column', 14, 66, v.unit, (c) => {
            marble.stone(c, P('M3 6H11L11.6 60H2.4Z'), [2, 6, 10, 54], 61, 1);
            for (const x of [4.6, 7, 9.4]) ink(c, P(`M${x} 9V58`), 0.4, 'rgba(120, 126, 150, 0.6)');
            marble.stone(c, P('M0 0H14V2.6L12 6H2L0 2.6Z'), [0, 0, 14, 6], 62, 0);
            marble.gilt(c, P('M1.4 5.2H12.6V6.6H1.4Z'), 5, 6.8);
            marble.stone(c, P('M1 60H13V66H1Z'), [1, 60, 12, 6], 63, 0);
          });
          [[-34, 0], [34, 0.12], [-54, 0.3], [54, 0.4]].forEach(([dx, wait], i) => {
            const k = Math.min(ease(between(t, wait, wait + 0.9)), ease(between(t, 5, 4.2)));
            const tall = (i < 2 ? 66 : 50) * fit;
            if (k <= 0) return;
            g.save();
            g.translate(v.cx + dx - 7, v.H - tall * k);
            Styles.lay(g, column);
            g.restore();
          });
          const steps = Styles.baked('steps', 58, 14, v.unit, (c) => {
            marble.stone(c, P('M0 7H58V14H0Z'), [0, 7, 58, 7], 65, 2);
            marble.stone(c, P('M5 0H53V7H5Z'), [5, 0, 48, 7], 66, 2);
            marble.gilt(c, P('M5 0H53V1H5Z'), 0, 1.2);
          });
          g.save();
          g.translate(v.cx - 29, v.H - 13 * up);
          Styles.lay(g, steps);
          g.restore();
        });
      },
    },

    // Blows a bubble, rides in it.
    'body.pod': {
      length: 4.6,
      size: (t) => pop(between(t, 0.2, 1)) * (t < 3.1 ? 1 : 0),
      step(car, t, dt, pose) {
        const top = car.world.H / car.world.S;
        const float = ease(between(t, 0.5, 1.4));
        const drop = between(t, 3.1, 4.2);
        const height = Math.min(38, top / 2 - 14);
        pose.dy = t < 3.1 ? float * height + Math.sin(t * 3) * 2 * float : Math.abs(Math.cos(drop * Math.PI * 1.5)) * (1 - drop) * height;
        pose.spin = t < 3.1 ? Math.sin(t * 2.2) * 0.1 * float : 0;
        if (t > 3.1 && !car.boomed) {
          car.boomed = true;
          stage(car, (g, v) => {
            for (let i = 0; i < 26; i++) {
              const a = (i / 26) * TAU;
              bit(car, v, v.cx - 13 + Math.cos(a) * 30, v.H - v.tall / 2 - height + 13 + Math.sin(a) * 30, { vx: Math.cos(a) * 190, vy: -Math.sin(a) * 190, fall: 260, life: 0.9, art: Styles.puff('aero', v.unit), front: true });
            }
          });
        }
      },
      start: (car) => (car.boomed = false),
      scene(car, t, behind) {
        const k = this.size(t);
        if (k <= 0.02) return;
        stage(car, (g, v) => {
          const y = v.H - v.tall / 2 - car.pose.dy;
          const r = Math.min(36, v.H / 2 - 2) * k;
          const ball = oval(v.cx, y, r + Math.sin(t * 7) * 0.7, r - Math.sin(t * 7) * 0.7);
          if (behind) {
            inside(g, ball, () => {
              g.fillStyle = down(g, y - r, y + r, 'rgba(60, 170, 240, 0.85)', 'rgba(190, 238, 255, 0.85)', 'rgba(240, 255, 240, 0.8)');
              g.fillRect(v.cx - r, y - r, r * 2, r * 2);
              for (const [dx, dy, s] of [[-17, -15, 1], [13, -20, 0.8]]) {
                g.fillStyle = 'rgba(255, 255, 255, 0.9)';
                for (const [a, b, c] of [[0, 0, 5], [5, 1, 4], [-5, 1.4, 3.6]]) g.fill(oval(v.cx + dx + a * s + Math.sin(t) * 2, y + dy + b * s, c * s, c * s * 0.7));
              }
              for (const [base, a, b] of [[12, '#b6ec5a', '#4fae24'], [19, '#8fdc3c', '#2f8f1a']]) {
                g.fillStyle = down(g, y + base - 6, y + r, a, b);
                g.fill(P(`M${v.cx - r} ${y + base}Q${v.cx - r * 0.4} ${y + base - 10} ${v.cx + r * 0.1} ${y + base - 1}T${v.cx + r} ${y + base - 5}V${y + r}H${v.cx - r}Z`));
              }
            });
          } else {
            g.fillStyle = glow(g, v.cx, y, r, 'rgba(255, 255, 255, 0)', 'rgba(255, 255, 255, 0)', 'rgba(170, 230, 255, 0.25)', 'rgba(255, 255, 255, 0.8)');
            g.fill(ball);
            g.fillStyle = down(g, y - r, y, 'rgba(255, 255, 255, 0.8)', 'rgba(255, 255, 255, 0)');
            g.fill(oval(v.cx, y - r * 0.55, r * 0.68, r * 0.34));
            ink(g, ball, 0.6, 'rgba(255, 255, 255, 0.95)');
            aero.flare(g, v.cx + r * 0.6, y - r * 0.62, 8, 0.8 + 0.2 * Math.sin(t * 5));
          }
        });
      },
      under(car, t) {
        this.scene(car, t, true);
      },
      over(car, t) {
        this.scene(car, t, false);
      },
    },

    // Transforms, and settles the matter across the whole page.
    'body.mecha': {
      length: 8,
      // It fires toward whichever side has more road.
      side: (v) => (v.cx > v.W * 0.55 ? -1 : 1),
      step(car, t, dt, pose) {
        pose.dx = t < 1 ? (Math.random() - 0.5) * 2 * t : 0;
        pose.hidden = t > 1 && t < 7.1;
        const smoke = (t > 0.8 && t < 1.3) || (t > 6.8 && t < 7.25);
        stage(car, (g, v) => {
          if (smoke) {
            for (let i = 0; i < 3; i++) bit(car, v, v.cx - 13 + (Math.random() - 0.5) * 46, v.H + 8 - Math.random() * 40, { vx: (Math.random() - 0.5) * 150, vy: 40, life: 0.7, art: Styles.puff('manga', v.unit), front: true });
          }
          if (t > 3.9 && t < 5.4) {
            for (let i = 0; i < 2; i++) bit(car, v, v.cx + this.side(v) * (62 + Math.random() * v.W * 0.7) - 13, v.H - 30, { vx: 300 * this.side(v), vy: (Math.random() - 0.5) * 380, fall: 200, life: 0.6, art: Styles.puff('manga', v.unit), front: true });
          }
        });
      },
      under(car, t) {
        stage(car, (g, v) => {
          const y = v.H - 34;
          const seed = Math.floor(t * 9);
          if (t < 1.4) focusLines(g, v, v.cx, v.H - 14, 34 + 40 * (1 - ease(t)), 64, seed, 1);
          if (t > 5.4 && t < 6) {
            // The impact frame: the page goes black once, then clears.
            const k = 1 - between(t, 5.75, 6);
            g.globalAlpha = k;
            g.fillStyle = '#14121c';
            g.fillRect(0, 0, v.W, v.H);
            const rand = rng(5);
            for (let i = 0; i < 90; i++) {
              const a = rand() * TAU;
              g.fillStyle = '#ffffff';
              g.beginPath();
              g.moveTo(v.cx + this.side(v) * 90 + Math.cos(a) * 26, y + Math.sin(a) * 18);
              g.lineTo(v.cx + this.side(v) * 90 + Math.cos(a - 0.01) * 700, y + Math.sin(a - 0.01) * 700);
              g.lineTo(v.cx + this.side(v) * 90 + Math.cos(a + 0.012) * 700, y + Math.sin(a + 0.012) * 700);
              g.fill();
            }
            g.globalAlpha = 1;
          }
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          const fit = Math.min(1, v.H / 84);
          const seed = Math.floor(t * 9);
          const side = this.side(v);
          const muzzle = [v.cx + 62 * fit, v.H - 47 * fit];
          // Everything between these two is drawn facing right, and mirrored when it fires left.
          const faced = (paint) => {
            g.save();
            if (side < 0) {
              g.translate(v.cx * 2, 0);
              g.scale(-1, 1);
            }
            paint(side < 0 ? { ...v, W: v.cx * 2 } : v);
            g.restore();
          };
          const beam = t > 3.9 && t < 5.4 ? Math.min(ease(between(t, 3.9, 4.05)), ease(between(t, 5.4, 5.2))) : 0;

          if (t > 3.2 && t < 3.95) focusLines(g, v, v.cx + side * 62 * fit, muzzle[1], 46 - between(t, 3.2, 3.95) * 22, 40, seed + 20, 0.6);
          // Close-up: a white panel slides in with the pilot's eyes.
          const slide = Math.min(ease(between(t, 1.9, 2.1)), ease(between(t, 3.1, 2.9)));
          if (t > 0.95 && t < 7.2) {
            const grow = Math.min(pop(between(t, 1, 1.4)), 1 - ease(between(t, 6.9, 7.2)));
            const shake = beam ? (Math.random() - 0.5) * 1.4 : 0;
            if (grow > 0.05) faced(() => robot(g, v, v.cx + shake - beam * 3, v.H, fit * Math.max(0.1, grow), ease(between(t, 2.9, 3.4)) * (1 - ease(between(t, 6.1, 6.5))), t));
          }
          if (slide > 0) {
            const w = Math.min(190, v.W * 0.62);
            const right = v.cx < v.W / 2;
            const x = right ? v.W - w * slide : -w + w * slide;
            const panel = right ? P(`M${x + 16} 4H${x + w + 20}V${v.H - 18}H${x}Z`) : P(`M${x - 20} 4H${x + w - 16}L${x + w} ${v.H - 18}H${x - 20}Z`);
            ink(g, panel, 5, '#ffffff');
            g.fillStyle = '#ffffff';
            g.fill(panel);
            inside(g, panel, () => {
              const rand = rng(seed + 3);
              for (let i = 0; i < 46; i++) manga.stroke(g, x - 20, 4 + rand() * (v.H - 22), x + 40 + rand() * w * 0.9, 4 + rand() * (v.H - 22) * 0.02 + rand() * v.H, 0.5 + rand());
              const mx = x + w * 0.52;
              const my = v.H * 0.46;
              const img = Styles.baked('eyes', 260, 60, v.unit, (c) => paintEyes(c, 130, 30));
              g.translate(mx - 130, my - 30);
              Styles.lay(g, img);
            });
            ink(g, panel, 1.8);
          }

          // Charging, then the beam.
          if (t > 3.2 && t < 3.95) {
            const k = between(t, 3.2, 3.95);
            const orb = oval(v.cx + side * 62 * fit, muzzle[1], 3 + k * 10);
            g.fillStyle = '#ffffff';
            g.fill(orb);
            manga.tone(g, orb, [v.cx + side * 62 * fit - 14, muzzle[1] - 14, v.cx + side * 62 * fit + 14, muzzle[1] + 14], 0.4);
            ink(g, orb, 1);
          }
          if (beam) faced((v) => {
            const [mx, my] = muzzle;
            const rand = rng(seed + 40);
            const edge = (side, r) => {
              let d = '';
              for (let x = mx; x <= v.W + 10; x += 7) d += `L${x} ${my + side * (r * Math.min(1, 0.45 + (x - mx) / 40) + rand() * 5)}`;
              return d;
            };
            const shape = (r) => {
              const lower = edge(1, r).split('L').filter(Boolean).reverse().map((q) => `L${q}`).join('');
              return P(`M${mx - 3} ${my}${edge(-1, r)}${lower}Z`);
            };
            const outer = shape(21 * beam * fit);
            ink(g, outer, 4, '#ffffff');
            g.fillStyle = '#ffffff';
            g.fill(outer);
            inside(g, outer, () => {
              const tile = Styles.baked('beam', 64, 40, v.unit, (c) => dots(c, [-8, -8, 72, 48], 1.6, (_, y) => 0.75 * Math.min(1, Math.abs(y - 20) / 20), '#14121c'));
              for (let x = mx - 4; x < v.W; x += 64) {
                g.drawImage(tile, 9 * v.unit, 0, 64 * v.unit, tile.height, x, my - 29, 64, tile.height / v.unit);
              }
            });
            ink(g, outer, 1.6);
            const core = shape(9 * beam * fit);
            g.fillStyle = '#ffffff';
            g.fill(core);
            for (let i = 0; i < 9; i++) {
              const x = mx + rand() * (v.W - mx);
              manga.stroke(g, x, my + (rand() - 0.5) * 14, x + 40 + rand() * 60, my + (rand() - 0.5) * 14, 0.8);
            }
          });
          // Sound effects.
          if (t > 1.3 && t < 3.6) for (let i = 0; i < 3; i++) kana(g, 'go', v.cx + (v.cx > 130 ? -74 - i * 17 : 50 + i * 17) + Math.sin(t * 30 + i) * 0.6, v.H - 74 * fit + i * 17, 13 * fit, -0.15);
          if (beam) for (let i = 0; i < 4; i++) kana(g, 'do', v.cx + (side > 0 ? 84 + i * 30 : -100 - i * 30) + (Math.random() - 0.5) * 1.6, 5 + (i % 2) * 5, 17 * fit, 0.1);
        });
      },
    },

    // The whole screen becomes a 2006 desktop wallpaper.
    'body.fishbowl': {
      length: 8.2,
      step(car, t, dt, pose) {
        pose.dy = 7 * hold(t - 1.4, 1.6, 6, 1.2) + Math.sin(t * 2.4) * 2 * hold(t, 2, 8.2, 1.2);
        pose.spin = Math.sin(t * 1.9) * 0.06 * hold(t, 2, 8.2, 1.2);
      },
      sea: (t) => ease(between(t, 1.6, 3)) * ease(between(t, 7.9, 6.9)),
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.9, 8.2, 1);
          g.save();
          g.globalAlpha = on;
          g.fillStyle = down(g, 0, v.H, 'rgba(30, 130, 225, 0.35)', 'rgba(70, 175, 245, 0.95)', '#c8f1ff', '#f4ffe8');
          g.fillRect(0, 0, v.W, v.H);
          // Aurora ribbons.
          for (const [y, color, speed] of [[20, 'rgba(140, 255, 210, 0.5)', 0.7], [28, 'rgba(255, 255, 255, 0.55)', 1], [15, 'rgba(180, 160, 255, 0.4)', 0.5]]) {
            const p = new Path2D();
            for (let x = 0; x <= v.W; x += 8) p.lineTo(x, y + Math.sin(x * 0.018 + t * speed) * 8);
            for (let x = v.W; x >= 0; x -= 8) p.lineTo(x, y + 7 + Math.sin(x * 0.02 + t * speed + 0.7) * 11);
            g.fillStyle = color;
            g.fill(p);
          }
          for (let i = 0; i < 7; i++) {
            const x = ((i * 97 + t * 5) % (v.W + 60)) - 30;
            const y = 16 + ((i * 37) % 26);
            const s = 0.8 + (i % 3) * 0.35;
            g.fillStyle = 'rgba(255, 255, 255, 0.92)';
            for (const [a, b, r] of [[0, 0, 7], [8, 2, 5.4], [-8, 2.4, 5], [3, -3, 5]]) g.fill(oval(x + a * s, y + b * s, r * s, r * s * 0.72));
          }
          // Rolling hills that never needed mowing.
          for (const [base, a, b, w, shift] of [[38, '#c9f27a', '#5fbf2c', 0.011, 0], [28, '#a6e84a', '#3a9c1c', 0.016, 2], [15, '#8ede35', '#23800f', 0.022, 4]]) {
            const p = P(`M0 ${v.H}`);
            for (let x = 0; x <= v.W + 6; x += 6) p.lineTo(x, v.H - base - Math.sin(x * w + shift) * 9);
            p.lineTo(v.W + 6, v.H);
            p.closePath();
            g.fillStyle = down(g, v.H - base - 10, v.H, a, b);
            g.fill(p);
            ink(g, p, 0.5, 'rgba(255, 255, 255, 0.65)');
          }
          aero.sun(g, v.W * 0.82, 15, 34);
          for (const [d, r] of [[0.18, 5], [0.32, 9], [0.47, 3.6]]) {
            g.fillStyle = 'rgba(255, 255, 255, 0.22)';
            g.fill(oval(v.W * (0.82 - d), 14 + d * 110, r));
          }
          // Glass orbs drifting by.
          for (let i = 0; i < 6; i++) {
            const x = ((i * 131 + 40) % v.W) + Math.sin(t + i) * 6;
            const y = v.H * 0.42 + Math.sin(t * 1.3 + i * 2) * 9 + (i % 2) * 12;
            const r = 5 + (i % 3) * 2.6;
            aero.gel(g, oval(x, y, r), [x - r, y - r, r * 2, r * 2], [['#eafcff', '#4fc3f7', '#0a6fc2'], ['#f4ffd8', '#9be23a', '#3a8f14'], ['#fff1d8', '#ffb03a', '#d8600f']][i % 3]);
          }
          g.restore();
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          const sea = this.sea(t);
          // Two dolphins, one good leap each.
          for (const [when, from, k] of [[3.1, 0.12, 0.85], [4.5, 0.5, 1]]) {
            const j = between(t, when, when + 1.5);
            if (j <= 0 || j >= 1) continue;
            const x = v.W * from + j * 170;
            const y = v.H - 14 - Math.sin(j * Math.PI) * Math.min(66, v.H - 32);
            dolphin(g, x, y, (j - 0.5) * 1.9, k * 0.72);
            if (j < 0.08 || j > 0.9) for (let i = 0; i < 3; i++) bit(car, v, x - 13, v.H - 6, { vx: (Math.random() - 0.5) * 260, vy: 160 + Math.random() * 130, fall: 520, life: 0.9, art: Styles.puff('aero', v.unit), front: true });
          }
          if (sea > 0.01) {
            const level = 24 * sea;
            const water = P(`M0 ${v.H}`);
            for (let x = 0; x <= v.W + 5; x += 5) water.lineTo(x, v.H - level + Math.sin(x * 0.05 + t * 2.6) * 2 + Math.sin(x * 0.02 - t * 1.4) * 2);
            water.lineTo(v.W + 5, v.H);
            water.closePath();
            g.fillStyle = down(g, v.H - level, v.H, 'rgba(180, 240, 255, 0.62)', 'rgba(40, 165, 235, 0.72)', 'rgba(5, 90, 180, 0.85)');
            g.fill(water);
            inside(g, water, () => {
              for (let i = 0; i < 11; i++) {
                const dir = i % 2 ? 1 : -1;
                const x = (((i * 83 + dir * t * (16 + (i % 4) * 7)) % (v.W + 40)) + v.W + 40) % (v.W + 40) - 20;
                const [c, d] = [['#ff8c2e', '#d8480f'], ['#ffd91a', '#e08a0f'], ['#6f9cff', '#2448b8'], ['#ff6f9c', '#b82458']][i % 4];
                Styles.fish(g, x, v.H - 5 - ((i * 7) % 15), 1.1 + (i % 3) * 0.35, dir, c, d, t + i);
              }
              for (let i = 0; i < 16; i++) {
                const k = (t * 0.4 + i / 16) % 1;
                aero.bubble(g, ((i * 61) % v.W) + Math.sin(t * 2 + i) * 2, v.H - k * level, 0.8 + (i % 4) * 0.5);
              }
            });
            ink(g, water, 1.1, 'rgba(255, 255, 255, 0.9)');
          }
          // One slow glint across the whole pane of glass.
          const k = between(t, 5.6, 6.8);
          if (k > 0 && k < 1) {
            const x = -60 + k * (v.W + 120);
            g.fillStyle = 'rgba(255, 255, 255, 0.35)';
            g.fill(P(`M${x} ${v.H}L${x + 40} 0H${x + 62}L${x + 22} ${v.H}Z`));
            g.fill(P(`M${x + 30} ${v.H}L${x + 70} 0H${x + 76}L${x + 36} ${v.H}Z`));
          }
        });
      },
    },
  });
})();
