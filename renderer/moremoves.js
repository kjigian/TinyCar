// Signature moves for the second set of art-style skins. Same units as stylemoves.js.
(() => {
  const { P, oval, ink, dots, inside, down, glow, rng, lump, hash, TAU } = Styles.tools;
  const { clay, manga, comic, marble, aero } = Styles.STYLES;
  const { kana, baked, lay, level, neat, box } = Styles;
  const { stage, bit, lettering, burst, caption, focusLines, ease, between, pop, hold } = Moves.kit;
  const at = (g, x, y, draw) => {
    g.save();
    g.translate(x, y);
    draw();
    g.restore();
  };
  const fill = (g, path, color) => {
    g.fillStyle = color;
    g.fill(path);
  };
  const wrap = (n, span) => ((n % span) + span) % span;
  // The skin itself, bigger than life and still sharp. x is its middle, y the road.
  function giant(g, v, body, x, y, size, s) {
    const [w, h] = body.size;
    const k = Math.ceil(v.unit * Math.min(3, Math.max(1, size)));
    at(g, x, y, () => {
      g.scale(size, size);
      g.translate(-w / 2, -h - 4);
      Styles.paint(g, body, s, k);
      // Whatever wheels the car is really wearing.
      const { kit, wheel } = v.car;
      const turn = s.time * (s.roll || 0);
      for (const ax of body.axles) at(g, ax + 0.5, h - 0.5, () => {
        if (kit.wheels) return void Styles.wheel(g, kit.wheels, turn, s, k);
        const { frames } = wheel;
        const img = frames[Math.floor(Math.abs(turn) * 2) % frames.length];
        g.imageSmoothingEnabled = false;
        g.drawImage(img, -img.width / 2, -img.height / 2);
        g.imageSmoothingEnabled = true;
      });
    });
  }

  // ---------- shapes a lump of clay passes through on its way to being a dinosaur again ----------
  const N = 24;
  const SHAPES = {
    ball: () => 13,
    star: (a) => 10.5 + 5.5 * Math.cos(5 * (a + Math.PI / 2)),
    cube: (a) => Math.min(17, 12 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)))),
    heart: (a) => {
      const up = -Math.sin(a);
      return 12.5 - 5.5 * Math.max(0, up) ** 6 + (up < 0 ? 4.4 * (-up) ** 5 : 1.6 * Math.abs(Math.cos(a)));
    },
    cat: (a) => 12 + 7 * (Math.max(0, Math.cos((a + Math.PI * 0.3) * 1)) ** 60 + Math.max(0, Math.cos(a + Math.PI * 0.7)) ** 60),
    pancake: (a) => 22 / Math.sqrt(Math.cos(a) ** 2 + 26 * Math.sin(a) ** 2),
  };
  const ROUTE = [[4.62, 'pancake'], [5.05, 'ball'], [5.4, 'star'], [5.75, 'cube'], [6.1, 'cat'], [6.45, 'heart'], [6.8, 'ball']];
  function blob(t) {
    let i = 0;
    while (i < ROUTE.length - 1 && ROUTE[i + 1][0] <= t) i++;
    const [t0, from] = ROUTE[i];
    const [t1, to] = ROUTE[Math.min(i + 1, ROUTE.length - 1)];
    const k = t1 > t0 ? ease(between(t, t0 + (t1 - t0) * 0.35, t1)) : 1;
    return Array.from({ length: N }, (_, n) => {
      const a = (n / N) * TAU;
      const r = SHAPES[from](a) * (1 - k) + SHAPES[to](a) * k;
      return [Math.cos(a) * r, Math.sin(a) * r];
    });
  }

  Object.assign(Moves, {
    // The Cretaceous, start to finish, in modelling clay.
    'body.dino': {
      length: 8.2,
      hit: 4.6,
      step(car, real, dt, pose) {
        const t = Math.floor(real * 12) / 12;
        pose.sy = t > 1.1 && t < 2.2 ? 1 + Math.sin(t * 16) * 0.1 : t > 7 ? 1 + Math.sin((t - 7) * 15) * Math.max(0, 1 - (t - 7)) * 0.35 : 1;
        pose.sx = 2 - pose.sy;
        pose.dx = t > 2.5 && t < 4.5 ? Math.round(Math.sin(t * 50)) * 0.8 : 0;
        pose.hidden = real > this.hit && real < 7;
      },
      // Which way the volcano stands: wherever there's more room.
      side: (v) => (v.cx > v.W * 0.5 ? -1 : 1),
      under(car, real) {
        const t = Math.floor(real * 12) / 12;
        stage(car, (g, v) => {
          const soft = Math.min(v.unit, 4);
          const fit = Math.min(1, v.H / 98);
          const up = (from) => Math.min(pop(between(t, from, from + 0.4)), 1 - ease(between(t, 7.4 + from * 0.3, 7.8 + from * 0.3)));
          const side = this.side(v);
          const stand = (img, w, h, x, k, size = 1) => k > 0.02 && at(g, x, v.H, () => {
            g.scale(size * fit, size * fit * k);
            g.translate(-w / 2, -h);
            lay(g, img);
          });
          // Hills first, one after another across the whole road.
          const hill = (n) => baked(`dino.hill.${n}`, 130, 34, soft, (c) => clay.piece(c, lump([[0, 34], [16, 18], [40, 6 + n * 3], [70, 3 + n * 2], [100, 10], [122, 22], [130, 34]], 1, rng(n + 3)), ['#6cb046', '#8cc152', '#5a9a4a'][n], '', '', rng(n + 8), [0, 2, 130, 32]));
          for (let i = 0; i * 92 < v.W + 60; i++) {
            const from = 0.08 + (i % 5) * 0.09;
            if (t > from) stand(hill(i % 3), 130, 34, i * 92 + 10, up(from));
          }
          // The volcano, then what comes out of it.
          const vx = v.cx + side * Math.min(118, v.W * 0.3);
          if (t > 0.5) {
            const cone = baked('dino.volcano', 108, 76, soft, (c) => {
              const rand = rng(9);
              clay.piece(c, lump([[0, 76], [20, 50], [36, 18], [43, 7], [65, 7], [72, 20], [88, 52], [108, 76]], 1.4, rand), '#80505c', '', '', rand, [0, 6, 108, 70]);
              clay.piece(c, lump([[42, 10], [54, 5], [66, 10], [67, 20], [62, 18], [61, 38], [57, 42], [54, 24], [50, 23], [49, 32], [45, 33], [44, 20]], 0.6, rand), '#ff6a2a', '', '', rand, [42, 5, 25, 38]);
            });
            const shake = t > 2.3 && t < 4.6 ? Math.round(Math.sin(t * 70)) * 0.9 : 0;
            stand(cone, 108, 76, vx + shake, up(0.5));
            if (t > 2.6 && t < 4.7) {
              // A fountain of lava, re-made every frame.
              const take = Math.floor(t * 12) % 3;
              const jet = baked(`dino.jet.${take}`, 34, 30, soft, (c) => {
                const rand = rng(take + 2);
                clay.piece(c, lump([[11, 30], [9, 18], [3, 10], [6, 6], [12, 11], [15, 1], [19, 1.6], [21, 11], [28, 5], [31, 9], [25, 18], [23, 30]], 2, rand), '#ff8c2e', '', '', rand, [3, 1, 28, 29]);
              });
              const k = Math.min(pop(between(t, 2.6, 2.9)), ease(between(t, 4.7, 4.5)));
              at(g, vx, v.H - 70 * fit, () => {
                g.scale(fit, fit * k);
                g.translate(-17, -30);
                lay(g, jet);
              });
            }
          }
          // Palms and ferns between the hills.
          for (let i = 0; i < 9; i++) {
            const x = ((i + 0.35 + hash(i, 4) * 0.4) / 9) * v.W;
            if (Math.abs(x - v.cx) < 34) continue;
            const from = 0.7 + (i % 4) * 0.09;
            const palm = baked(`dino.palm.${i % 2}`, 34, 42, soft, (c) => {
              const rand = rng(i % 2 + 20);
              for (let q = 0; q < 8; q++) clay.ball(c, 16 + Math.sin(q * 0.4) * (i % 2 ? 3 : -3), 39 - q * 3.7, 2.7, '#a06a3c', '', '', rand);
              const [cx, cy] = [16 + Math.sin(3) * 2, 11];
              for (const [dx, dy] of [[-15, 5], [-13, -5], [-3, -10], [10, -8], [15, 0], [13, 8]]) clay.piece(c, lump([[cx, cy], [cx + dx * 0.5 - dy * 0.14, cy + dy * 0.5 - 2.6], [cx + dx, cy + dy], [cx + dx * 0.5, cy + dy * 0.5 + 2]], 0.4, rand), '#4f9a3c', '', '', rand, [Math.min(cx, cx + dx) - 1, Math.min(cy, cy + dy) - 3, Math.abs(dx) + 2, Math.abs(dy) + 6]);
            });
            if (t > from) stand(palm, 34, 42, x, up(from), 0.75 + hash(i, 6) * 0.4);
          }
        });
      },
      over(car, real) {
        const t = Math.floor(real * 12) / 12;
        stage(car, (g, v) => {
          const side = this.side(v);
          if (t > 1.1 && t < 2.2) {
            // ROAR, cut out of clay.
            const roar = baked('dino.roar', 62, 22, v.unit, (c) => {
              const rand = rng(6);
              const L = [['M2 20V3H9Q14 3 14 8Q14 12 10 13L15 20H10L6.6 14V20Z', 0], ['M22 3Q30 3 30 11.6Q30 20 22 20Q14.6 20 14.6 11.6Q14.6 3 22 3Z', 1], ['M31 20L37 3H42L48 20H43.6L42.4 16H36.6L35.4 20Z', 2], ['M49 20V3H56Q61 3 61 8Q61 12 57 13L62 20H57L53.6 14V20Z', 3]];
              for (const [d, i] of L) clay.piece(c, P(d), ['#e8484f', '#ffb52e', '#4fa3d9', '#e8484f'][i], '', '', rand, [[2, 3, 13, 17], [14.6, 3, 15.4, 17], [31, 3, 17, 17], [49, 3, 13, 17]][i]);
              clay.ball(c, 22.3, 11.6, 2.6, '#80505c', '', '', rand);
            });
            const k = Math.min(pop(between(t, 1.1, 1.35)), ease(between(t, 2.2, 2.05)));
            at(g, clamp(v.cx, 36, v.W - 36) + Math.sin(t * 40) * 0.6, v.H - v.tall - 14, () => {
              g.scale(Math.max(0.05, k), Math.max(0.05, k));
              g.rotate(-0.06);
              g.translate(-31, -11);
              lay(g, roar);
            });
          }
          // Lava lands wherever it likes.
          if (t > 2.6 && t < 4.4 && real - (car.lava || 0) > 0.09) {
            car.lava = real;
            const vx = v.cx + side * Math.min(118, v.W * 0.3);
            const drop = baked(`dino.drop.${Math.floor(real * 9) % 3}`, 9, 9, v.unit, (c) => clay.ball(c, 4.5, 4.5, 3 + (Math.floor(real * 9) % 3) * 0.5, '#ff6a2a', '', '', rng(4)));
            bit(car, v, vx, v.H - 78 * Math.min(1, v.H / 98), { vx: (Math.random() - 0.5) * 520, vy: 150 + Math.random() * 190, fall: 560, life: 1.5, art: drop, front: true });
          }
          // The meteor. The wire is not a mistake.
          if (t > 3.5 && t < 4.85) {
            const k = between(t, 3.5, this.hit) ** 2;
            const [x, y] = [v.cx - side * 90 * (1 - k), -20 + (v.H - 6) * k];
            if (t < this.hit) {
              ink(g, P(`M${x} -5V${y - 12}`), 0.5, 'rgba(70, 70, 80, 0.8)');
              const rock = baked(`dino.rock.${Math.floor(t * 12) % 2}`, 40, 34, v.unit, (c) => {
                const rand = rng(Math.floor(t * 12) % 2);
                clay.piece(c, lump([[2, 1], [14, 5], [24, 8], [34, 16], [32, 28], [22, 32], [12, 26], [8, 14]], 1.6, rand), '#ff8c2e', '', '', rand, [2, 1, 33, 32]);
                clay.ball(c, 24, 21, 9.4, '#8a7468', '', '', rand);
                for (const [a, b] of [[21, 18], [27, 22], [22, 26]]) clay.ball(c, a, b, 1.7, '#6a564e', '', '', rand);
              });
              at(g, x, y, () => {
                g.scale(side, 1);
                g.translate(-24, -21);
                lay(g, rock);
              });
            }
          }
          if (real > this.hit && real < this.hit + 0.09) {
            for (let i = 0; i < 9; i++) bit(car, v, v.cx + (Math.random() - 0.5) * 40, v.H - 3, { vx: (Math.random() - 0.5) * 460, vy: 120 + Math.random() * 190, fall: 600, life: 1, art: Styles.puff('clay', v.unit), front: true });
          }
          // One lump of dino, having a think.
          if (t >= this.hit && t < 7) {
            const frame = Math.floor(t * 12);
            const flat = ease(between(t, 4.62, 5));
            const pts = blob(t);
            const low = Math.max(...pts.map((p) => p[1]));
            const img = baked(`dino.blob.${frame}`, 52, 44, v.unit, (c) => clay.piece(c, lump(pts.map(([x, y]) => [x + 26, y + 22]), 0.7, rng(frame)), '#46b39a', '', '', rng(3), [26 - 21, 22 - 18, 42, 36]));
            const hop = Math.abs(Math.sin((t - 5.05) * Math.PI / 0.35)) * 3 * flat;
            at(g, v.cx, v.H - low - 1 - hop, () => {
              at(g, -26, -22, () => lay(g, img));
              // The eyes come along for the ride.
              for (const e of [-1, 1]) {
                const y = -low * 0.1 - 1;
                at(g, e * 3.6 - 3, y - 3, () => lay(g, baked('dino.eye', 6, 6, v.unit, (c) => clay.ball(c, 3, 3, 2.5, '#fbf6ea', '', '', rng(2)))));
                fill(g, oval(e * 3.6 + Math.sin(t * 5) * 0.8, y + 0.2, 1.05), '#241c1a');
              }
            });
          }
        });
      },
    },

    // A very small frog in a very convincing suit.
    'body.kaiju': {
      length: 6.6,
      steps: [1.7, 2.3, 2.9],
      walk: (t) => ease(between(t, 1.45, 1.7)) + ease(between(t, 2.05, 2.3)) + ease(between(t, 2.65, 2.9)),
      way: (v) => (v.cx > v.W * 0.5 ? -1 : 1),
      size: (t) => 1 + 1.25 * Math.min(pop(between(t, 0.7, 1.15)), 1 - ease(between(t, 5.6, 5.95))),
      step(car, t, dt, pose) {
        pose.hidden = t > 0.7 && t < 5.95;
        pose.dx = t < 0.7 ? (Math.random() - 0.5) * 2.4 * t : 0;
        if ((t > 0.55 && t < 0.95) || (t > 5.6 && t < 5.95)) {
          stage(car, (g, v) => {
            for (let i = 0; i < 3; i++) bit(car, v, v.cx - 13 + (Math.random() - 0.5) * 60, v.H + 8 - Math.random() * 46, { vx: (Math.random() - 0.5) * 170, vy: 40, life: 0.6, art: Styles.puff('manga', v.unit), front: true });
          });
        }
        for (const [i, when] of this.steps.entries()) {
          if (t > when && (car.stomped || 0) <= i) {
            car.stomped = i + 1;
            stage(car, (g, v) => {
              for (let q = 0; q < 8; q++) bit(car, v, v.cx - 13 + this.way(v) * this.walk(t) * 9 + (q - 3.5) * 9, v.H + 9, { vx: (q - 3.5) * 55, vy: 40 + Math.random() * 60, fall: 160, life: 0.6, art: Styles.puff('manga', v.unit), front: true });
            });
          }
        }
      },
      start: (car) => (car.stomped = 0),
      under(car, t) {
        stage(car, (g, v) => {
          const way = this.way(v);
          const rise = Math.min(ease(between(t, 0.2, 0.9)), ease(between(t, 6.5, 5.9)));
          const jolt = this.steps.reduce((n, when) => n + (t > when ? Math.exp(-(t - when) * 7) * Math.sin((t - when) * 50) : 0), 0) * 2.4;
          const roar = between(t, 3.5, 4.9);
          // A whole city, inked, rising out of the road on both sides.
          for (let i = 0; i < 26; i++) {
            const slot = i - 12.5;
            const x = v.cx + slot * 21 + Math.sign(slot) * 16;
            if (x < -24 || x > v.W + 8) continue;
            const h = (24 + hash(i, 21) * 34) * Math.min(1, v.H / 90) * rise;
            const w = 15 + hash(i, 22) * 5;
            // Anything in front of the roar falls over, nearest first.
            const near = (x + w / 2 - v.cx) * way;
            const lean = near > 0 && near < 210 ? ease(between(roar, near / 420, near / 420 + 0.3)) * 1.25 : 0;
            at(g, x + (lean ? (way > 0 ? w : 0) : 0), v.H + 1 + Math.abs(jolt) * -1, () => {
              g.rotate(lean * way + jolt * 0.006 * (i % 2 ? 1 : -1));
              if (lean && way > 0) g.translate(-w, 0);
              const p = P(`M0 0V${-h}H${w * 0.3}V${-h - 4 * rise}H${w * 0.75}V${-h}H${w}V0Z`);
              const dark = hash(i, 23) > 0.55;
              ink(g, p, 2.6, '#ffffff');
              fill(g, p, dark ? '#14121c' : '#ffffff');
              if (!dark) inside(g, p, () => lay(g, baked('kaiju.shade', 24, 66, v.unit, (c) => {
                c.translate(0, 0);
                dots(c, [10, 0, 24, 66], 1.3, 0.36, '#14121c');
              })));
              ink(g, p, 0.9);
              for (let a = 0; a < 3; a++) for (let b = 0; b < 9; b++) if (hash(i * 5 + a, b + 60) > 0.35 && 5 + b * 5.4 < h - 2) fill(g, P(`M${2.4 + a * 4.4} ${-h + 4 + b * 5.4}h2.4v2.8h-2.4Z`), dark ? '#ffffff' : '#14121c');
            });
          }
          if (t < 1.2) focusLines(g, v, v.cx, v.H - 30, 60, 54, Math.floor(t * 9), 0.7 * (1 - between(t, 0.9, 1.2)) + 0.01);
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          const way = this.way(v);
          const fit = Math.min(1, (v.H - 8) / 88);
          const seed = Math.floor(t * 10);
          const roar = t > 3.5 && t < 4.9;
          const x = v.cx + way * this.walk(t) * 9 * (1 - ease(between(t, 5.2, 5.7)));
          if (t > 0.7 && t < 5.95) {
            const size = this.size(t) * fit + (1 - fit) * 0.3;
            const stride = t > 1.4 && t < 3 ? Math.sin((t - 1.4) * Math.PI / 0.6 * 2) : 0;
            at(g, x, v.H - Math.max(0, stride) * 3, () => {
              g.rotate(stride * 0.05 + (roar ? -0.1 * way + (Math.random() - 0.5) * 0.02 : 0));
              g.scale(way, 1);
              giant(g, v, car.body, 0, 0, Math.max(0.6, size), { time: t, speed: 0, look: 1, mood: roar ? 'scared' : 'ok', roll: 2 });
            });
          }
          if (roar) {
            // The roar itself: rings of ink, and the word, enormous.
            const k = Math.min(ease(between(t, 3.5, 3.65)), ease(between(t, 4.9, 4.7)));
            const [mx, my] = [x + way * 40 * fit, v.H - 44 * fit];
            const rand = rng(seed);
            for (let i = 0; i < 5; i++) {
              const r = 14 + ((t * 3 + i / 5) % 1) * 150;
              const arc = new Path2D();
              for (let a = -0.62; a <= 0.62; a += 0.07) arc.lineTo(mx + way * Math.cos(a) * r, my + Math.sin(a) * r + (rand() - 0.5) * 3);
              ink(g, arc, 4.4 * k, '#ffffff');
              ink(g, arc, 2.1 * k);
            }
            ['ga', 'o', 'long', 'long'].forEach((c, i) => {
              const size = (30 - i * 2.4) * fit * k;
              const wx = way > 0 ? mx + 14 + i * 31 * fit : mx - 14 - (4 - i) * 31 * fit;
              kana(g, c, wx + (Math.random() - 0.5) * 2, my - 32 * fit + Math.sin(i * 1.4 + seed) * 2 + i * 3, Math.max(1, size), -0.08);
            });
          }
          this.steps.forEach((when, i) => {
            const k = pop(between(t, when, when + 0.15));
            if (t > when && t < when + 0.5) ['zu', 'n'].forEach((c, q) => kana(g, c, x - way * (62 + i * 8) + q * 17 - 8, v.H - 78 * fit + i * 6 + q * 4, 17 * fit * k, -0.1));
          });
        });
      },
    },

    // Three panels, one frog, no survivors among the exclamation marks.
    'body.rocket': {
      length: 9,
      step(car, t, dt, pose) {
        pose.hidden = t > 0.75 && t < 7.9;
        const land = between(t, 7.9, 8.4);
        pose.dy = t > 7.9 ? (1 - land * land) * car.world.H / car.world.S : 0;
        pose.sy = t > 8.4 && t < 8.6 ? 0.78 : 1;
        pose.dx = t < 0.7 ? Math.sin(t * 60) * 0.6 : 0;
        if (t > 8.4 && !car.boomed) {
          car.boomed = true;
          stage(car, (g, v) => {
            for (let i = 0; i < 9; i++) bit(car, v, v.cx - 13 + (i - 4) * 5, v.H + 9, { vx: (i - 4) * 50, vy: 40 + Math.random() * 40, life: 0.7, art: Styles.puff('comic', v.unit), front: true });
          });
        }
      },
      start: (car) => (car.boomed = false),
      over(car, t) {
        stage(car, (g, v) => {
          const drop = pop(between(t, 0.35, 0.8));
          const gone = ease(between(t, 7.4, 7.95));
          if (t < 0.35 || gone >= 1) {
            if (t > 8.4) {
              const k = pop(between(t, 8.4, 8.6));
              burst(g, v, clamp(v.cx, 34, v.W - 34), Math.max(20, v.H - v.tall - 27), k * Math.min(1, between(t, 9, 8.85) + 0.02), 32, 17, ['#6fd3f2', '#ffffff'], 21);
              if (t < 8.9) lettering(g, 'TA-DA!', clamp(v.cx, 34, v.W - 34), Math.max(20, v.H - v.tall - 27), 12 * Math.max(0.1, k), { fill: '#ffe23a', turn: 0.06 });
            }
            return;
          }
          const s = { time: t, speed: 0.6, look: 1, mood: 'ok' };
          const [ew, gap] = [v.W, 5];
          const pw = (ew - gap * 4) / 3;
          const top = 7;
          const ph = v.H - 13;
          g.save();
          // The page falls in, and at the end it gets turned.
          g.translate(-gone * (v.W + 30), -(1 - drop) * (v.H + 20) + Math.sin(gone * 3) * 4);
          const page = P(`M-3 -3H${v.W + 3}V${v.H + 3}H-3Z`);
          fill(g, page, '#f6ecd2');
          ink(g, page, 1.4);
          const panel = (i, from, paint) => {
            const k = pop(between(t, from, from + 0.3));
            const x = gap + i * (pw + gap);
            const skew = [0, 9, 9, 0];
            const frame = P(`M${x} ${top}H${x + pw + (i < 2 ? skew[i + 1] - 4 : 0)}L${x + pw - (i < 2 ? 5 : 0)} ${top + ph}H${x - (i ? 5 : 0)}Z`);
            // Not drawn yet: only the artist's blue pencil.
            if (k <= 0.02) return void ink(g, frame, 0.6, 'rgba(70, 140, 215, 0.6)');
            g.save();
            g.translate(x + pw / 2, top + ph / 2);
            g.scale(k, k);
            g.translate(-x - pw / 2, -top - ph / 2);
            inside(g, frame, () => paint(x, pw));
            ink(g, frame, 2);
            g.restore();
          };
          const tones = (name, flat, color, shade) => baked(`page.${name}`, pw + 14, ph + 2, Math.min(v.unit, 4), (c) => {
            fill(c, P(`M-9 -9H${pw + 30}V${ph + 20}H-9Z`), flat);
            dots(c, [-6, -6, pw + 20, ph + 8], 2.6, shade, color);
          });

          // 1. The countdown.
          panel(0, 0.8, (x) => {
            at(g, x - 6, top - 1, () => lay(g, tones('sky', '#fff1b8', '#ff9a3a', (a, b) => 1.25 * (b / ph))));
            const n = Math.floor((t - 1) / 0.42);
            const fire = between(t, 2.25, 2.4);
            const lift = between(t, 2.4, 3.3) ** 2 * (ph + 60);
            const shake = fire ? (Math.random() - 0.5) * 1.2 : 0;
            const px = x + pw * 0.66;
            // Tower and smoke.
            const tower = P(`M${px + 19} ${top + ph}V${top + 22}M${px + 27} ${top + ph}V${top + 22}M${px + 19} ${top + 22}H${px + 27}${Array.from({ length: 7 }, (_, i) => `M${px + 19} ${top + 26 + i * 10}L${px + 27} ${top + 36 + i * 10}M${px + 27} ${top + 26 + i * 10}L${px + 19} ${top + 36 + i * 10}`).join('')}`);
            ink(g, tower, 1.3);
            at(g, px + shake, top + ph - 6 - lift, () => {
              g.rotate(-Math.PI / 2);
              const big = Math.min(1.25, ph / 66);
              g.scale(big, big);
              g.translate(0, -12);
              Styles.paint(g, car.body, { ...s, speed: fire }, v.unit);
            });
            if (fire) for (let i = 0; i < 13; i++) {
              const grow = between(t, 2.25, 3) * (7 + hash(i, 31) * 9);
              const c = oval(px - 40 + i * 7, top + ph - hash(i, 32) * 6 + 3, grow, grow * 0.8);
              fill(g, c, '#ffffff');
              comic.tint(g, c, [px - 60, top + ph - 6, px + 70, top + ph + 10], '#6fd3f2', 0.4);
              ink(g, c, 0.9);
            }
            if (n >= 0 && n < 3) {
              const k = pop(between(t, 1 + n * 0.42, 1.18 + n * 0.42));
              burst(g, v, x + pw * 0.28, top + ph * 0.5, k, 25, 21, [['#ffd91a', '#ff8c1a'], ['#ff9a3a', '#ee2a2a'], ['#ee2a2a', '#ffb0a0']][n], 30 + n);
              lettering(g, `${3 - n}`, x + pw * 0.28, top + ph * 0.5, 27 * Math.max(0.1, k), { fill: '#ffffff', turn: -0.08 });
            } else if (n >= 3) lettering(g, 'FWOOOSH!', x + pw * 0.32, top + ph * 0.42, Math.min(17, pw * 0.11), { fill: '#ffe23a', turn: -0.16 });
            caption(g, 'T-MINUS THREE HOPS...', x + 4, top + 4, 4);
          });

          // 2. Space, and somebody who lives there.
          panel(1, 3, (x) => {
            at(g, x - 6, top - 1, () => lay(g, tones('space', '#2b1a6b', '#e0408f', (a, b) => 1.1 * Math.max(0, 1 - Math.hypot(a - pw * 0.7, b - ph * 0.5) / (pw * 0.6)))));
            for (let i = 0; i < 26; i++) {
              const r = 0.6 + hash(i, 41) * 1.3;
              fill(g, oval(x + wrap(hash(i, 42) * pw - (t - 3) * (4 + r * 9), pw), top + hash(i, 43) * ph, r * 0.6), i % 5 ? '#ffffff' : '#ffe23a');
            }
            // The Thing from behind the panel border.
            const peek = pop(between(t, 3.7, 4.05));
            at(g, x + pw - 6, top + ph + 34 - 60 * peek * Math.min(1, ph / 80), () => {
              const thing = P('M-26 46C-30 20 -26 0 0 -2C24 0 30 20 26 46Z');
              for (let i = 0; i < 3; i++) {
                const wave = Math.sin(t * 5 + i * 1.6) * 7;
                const arm = P(`M${-16 + i * 5} 26C${-40 - i * 6} ${18 + wave} ${-38 - i * 9} ${-8 + i * 6 + wave} ${-52 - i * 9} ${-4 + i * 13 - wave}`);
                ink(g, arm, 9.4, '#ffffff');
                ink(g, arm, 7.4);
                ink(g, arm, 5.2, '#7ccf4e');
              }
              fill(g, thing, '#ffffff');
              comic.color(g, thing, '#7ccf4e');
              comic.tint(g, thing, [-30, 12, 30, 46], '#1f8f4a', 0.5);
              ink(g, thing, 1.5);
              const eye = oval(-3, 15, 11, 9.6);
              fill(g, eye, '#ffffff');
              ink(g, eye, 1.2);
              fill(g, oval(-8, 15, 4.4), '#ee2a2a');
              fill(g, oval(-8.6, 15, 2.2), '#14121c');
              ink(g, P('M-14 5L8 2'), 1.8);
            });
            at(g, x + pw * 0.36 + Math.sin(t * 2.4) * 4, top + ph * 0.62 + Math.sin(t * 3.3) * 4, () => {
              g.rotate(-0.13 + Math.sin(t * 3) * 0.06);
              const big = Math.min(1.35, pw / 105);
              g.scale(big, big);
              g.translate(-27, -12);
              Styles.paint(g, car.body, { ...s, mood: t > 4 ? 'scared' : 'ok' }, v.unit * 2);
            });
            if (t > 4.15) {
              // Speech balloon.
              const k = pop(between(t, 4.15, 4.35));
              at(g, x + pw * 0.44, top + ph * 0.3, () => {
                g.scale(k, k);
                const b = oval(0, 0, Math.min(41, pw * 0.3), 10.4);
                const tail = P('M-14 8L-13 17L-6 8Z');
                for (const p of [tail, b]) ink(g, p, 2);
                for (const p of [tail, b]) fill(g, p, '#ffffff');
                g.font = 'bold 5.6px "Comic Sans MS", "Segoe UI", sans-serif';
                g.textAlign = 'center';
                g.textBaseline = 'middle';
                g.fillStyle = '#14121c';
                g.fillText('GREAT CROAKING COMETS!', 0, 0.5, Math.min(72, pw * 0.53));
              });
            }
            caption(g, 'DEEP SPACE! PARKING: NONE.', x + 9, top + 4, 4);
          });

          // 3. Coming home rather quickly.
          panel(2, 5, (x) => {
            at(g, x - 6, top - 1, () => lay(g, tones('home', '#6fd3f2', '#2456d6', (a, b) => 1.15 * Math.max(0, 1 - b / ph))));
            const [cx, cy] = [x + pw * 0.52, top + ph * 0.52];
            const rand = rng(Math.floor(t * 10));
            for (let i = 0; i < 30; i++) {
              const a = rand() * TAU;
              ink(g, P(`M${cx + Math.cos(a) * 30} ${cy + Math.sin(a) * 24}L${cx + Math.cos(a) * 150} ${cy + Math.sin(a) * 120}`), 0.6 + rand() * 1.6, '#ffffff');
            }
            const ground = P(`M${x - 8} ${top + ph + 3}V${top + ph - 10}H${x + pw + 8}V${top + ph + 3}Z`);
            fill(g, ground, '#3a3a4a');
            ink(g, ground, 1.4);
            for (let i = 0; i < 5; i++) fill(g, P(`M${x + 6 + i * pw / 5} ${top + ph - 7}h7v6h-7Z`), '#6fd3f2'); // a taskbar, naturally
            const fall = between(t, 5.2, 5.95) ** 1.6;
            if (t < 5.95) {
              at(g, cx - 40 * (1 - fall), top - 26 + (ph + 6) * fall, () => {
                g.rotate(0.95);
                const big = 1.1 + fall * 0.5;
                g.scale(big, big);
                g.translate(-27, -12);
                Styles.paint(g, car.body, { ...s, speed: 1, mood: 'scared' }, v.unit * 2);
              });
              lettering(g, 'EEEEEEE!', x + pw * 0.72, top + ph * 0.24, Math.min(13, pw * 0.09), { fill: '#ffffff', turn: 0.5 });
            } else {
              const k = pop(between(t, 5.95, 6.2));
              const rx = Math.min(pw * 0.5, 74);
              burst(g, v, cx, cy + 4, k * 1.14, rx, ph * 0.5, ['#ee2a2a', '#ff9a1a'], 51);
              burst(g, v, cx, cy + 4, k * 0.86, rx, ph * 0.5, ['#ffd91a', '#ffffff'], 52);
              lettering(g, 'KRA-KOOM!', cx, cy + 3, Math.min(23, pw * 0.135) * Math.max(0.1, k), { fill: '#ffffff', edge: '#8f0f2a', turn: -0.09 });
            }
            if (t > 6.5) caption(g, 'TO BE CONTINUED?', x + pw - 58, top + ph - 13, 4);
            else caption(g, 'BUT WHAT GOES UP...', x + 9, top + 4, 4);
          });
          g.restore();
        });
      },
    },

    // Two thousand years of holding still, and then this.
    'body.pegasus': {
      length: 9,
      // Where it is in the air: two long laps of the whole strip, then home.
      path(car, t) {
        const { world } = car;
        const k = ease(between(t, 1.9, 7.6));
        const W = world.W / world.S;
        const cx = car.cx / world.S;
        const reach = Math.max(40, W / 2 - 40);
        const settle = Math.sin(Math.PI * between(t, 1.9, 7.6)) ** 0.5;
        const a = k * TAU * 2;
        return {
          x: (W / 2 + Math.sin(a) * reach - cx) * settle,
          y: (Math.min(40, world.H / world.S - 58) + Math.sin(a * 2) * 9) * settle,
          way: Math.cos(a) >= -0.02 || settle < 0.1 ? 1 : -1,
          tip: -Math.cos(a * 2) * 0.16 * settle,
        };
      },
      step(car, t, dt, pose) {
        const q = this.path(car, t);
        pose.dx = t < 1.5 ? Math.sin(t * 70) * 0.5 * between(t, 0.2, 1.4) : q.x;
        pose.dy = Math.max(0, q.y);
        pose.spin = q.tip * q.way;
        // Turning at each end is a turn, not a flip.
        car.facing = (car.facing === undefined ? 1 : car.facing) + clamp(q.way - (car.facing === undefined ? 1 : car.facing), -dt * 7, dt * 7);
        pose.sx = Math.abs(car.facing) < 0.12 ? 0.12 : car.facing;
        if (t > 1.9 && t < 7.4 && Math.random() < dt * 30) {
          stage(car, (g, v) => bit(car, v, v.cx + pose.dx - 4 - q.way * 18, v.H - 16 - pose.dy, { vx: (Math.random() - 0.5) * 40, vy: -26, life: 1.5, art: baked('pegasus.fluff', 8, 5, v.unit, (c) => {
            const f = P('M0.4 2.6Q3 0 7.6 1.4Q5 4.6 0.4 2.6Z');
            fill(c, f, down(c, 0, 5, '#ffffff', '#ffe6a8', '#e0ac3c'));
            ink(c, f, 0.25, 'rgba(140, 90, 20, 0.6)');
          }) }));
        }
        if (t > 1.5 && !car.boomed) {
          car.boomed = true;
          stage(car, (g, v) => {
            for (let i = 0; i < 12; i++) bit(car, v, v.cx - 13 + (Math.random() - 0.5) * 40, v.H - Math.random() * 30, { vx: (Math.random() - 0.5) * 340, vy: 70 + Math.random() * 180, fall: 420, life: 1, art: Styles.puff('marble', v.unit), front: true });
          });
        }
      },
      start(car) {
        car.boomed = false;
        car.facing = 1;
      },
      // The temple comes in blocks, carved one per frame while the stone is still cracking.
      PLAN: [[2, -6, 66], [1, 0, 0], ...Array.from({ length: 7 }, (_, i) => [0, 2.4 + i * 16.4, 28.6])],
      stone: (n, k) => baked(`pegasus.temple.${n}`, [13, 116, 128][n], [38, 29, 8][n], k, [
        (c) => {
          marble.stone(c, P('M1.6 3.4H11.2L12 37.4H0.8Z'), [0.6, 3.4, 12, 34], 153, 1, (px) => Math.sin(px * 3.8) * 0.3);
          marble.stone(c, P('M0 0H12.8L11.2 3.8H1.6Z'), [0, 0, 13, 4], 163, 0);
        },
        (c) => {
          marble.stone(c, P('M2 22L58 0L114 22Z'), [2, 0, 112, 22], 151, 1);
          fill(c, P('M20 19.6L58 5L96 19.6Z'), 'rgba(120, 100, 130, 0.35)');
          Styles.crest(c, 58, 13.6, 4.4);
          marble.stone(c, P('M0 22H116V28H0Z'), [0, 22, 116, 6], 152, 1);
          marble.gilt(c, P('M0 26.6H116V28.6H0Z'), 26.6, 28.6, [0, 26.6, 116, 2]);
        },
        (c) => {
          marble.stone(c, P('M4 0H124V4H4Z'), [4, 0, 120, 4], 171, 1);
          marble.stone(c, P('M0 4H128V8H0Z'), [0, 4, 128, 4], 172, 1);
        },
      ][n]),
      under(car, t) {
        stage(car, (g, v) => {
          const soft = Math.min(v.unit, 4);
          if (t > 0.3 && t < 1.4) {
            const n = Math.floor((t - 0.3) / 0.18);
            if (n < 3) this.stone(n, soft);
            else if (n < 6) this.puffs(n - 3, soft);
          }
          const on = Math.min(ease(between(t, 1.5, 2.5)), ease(between(t, 8.8, 7.7)));
          if (on <= 0.01) return;
          const fit = Math.min(1, v.H / 98);
          g.save();
          g.globalAlpha = on;
          g.fillStyle = down(g, 0, v.H, 'rgba(70, 130, 215, 0.5)', 'rgba(140, 185, 240, 0.95)', '#ffd9c4', '#fff2d6');
          g.fillRect(0, 0, v.W, v.H);
          // Sun behind the temple.
          const sx = v.W * 0.5;
          for (let i = 0; i < 17; i++) {
            const a = -Math.PI * (i / 16) + Math.sin(t * 0.4) * 0.04;
            g.fillStyle = glow(g, sx, v.H, v.W * 0.55, 'rgba(255, 244, 190, 0.75)', 'rgba(255, 240, 190, 0)');
            g.beginPath();
            g.moveTo(sx, v.H);
            g.lineTo(sx + Math.cos(a - 0.05) * v.W, v.H + Math.sin(a - 0.05) * v.W);
            g.lineTo(sx + Math.cos(a + 0.05) * v.W, v.H + Math.sin(a + 0.05) * v.W);
            g.fill();
          }
          const up = ease(between(t, 1.8, 2.9)) * ease(between(t, 8.6, 7.8));
          at(g, sx, v.H + 78 * (1 - up) - 4, () => {
            g.scale(fit, fit);
            g.translate(-58, -74);
            for (const [n, x, y] of this.PLAN) at(g, x, y, () => lay(g, this.stone(n, soft)));
          });
          this.clouds(g, v, t, soft, 0.55, 26, 0.3);
          g.restore();
        });
      },
      puffs: (n, soft) =>
        baked(`pegasus.cloud.${n}`, 104, 46, soft, (c) => {
          for (let i = 0; i < 12; i++) {
            const x = 14 + (i / 11) * 76;
            const r = (9 + hash(i, n + 5) * 7) * (1 - Math.abs(i - 5.5) * 0.06);
            const y = 32 - hash(i, n + 9) * 9;
            c.fillStyle = glow(c, x - r * 0.3, y - r * 0.5, r * 1.8, '#ffffff', n % 2 ? '#ffe4d2' : '#fff2dc', '#f7e2dc');
            c.fill(oval(x, y, r * 1.25, r));
          }
        }),
      clouds(g, v, t, soft, size, base, rate) {
        for (let i = 0; i * 66 < v.W + 130; i++) {
          at(g, wrap(i * 66 - t * 22 * rate, Math.ceil((v.W + 130) / 66) * 66) - 100, v.H - base - (i % 2) * 4, () => {
            g.scale(size * 1.6, size * 1.2);
            lay(g, this.puffs(i % 3, soft));
          });
        }
      },
      over(car, t) {
        stage(car, (g, v) => {
          // Light leaking out of the cracks.
          if (t < 1.9) {
            const k = between(t, 0.25, 1.4);
            const fade = 1 - between(t, 1.5, 1.9);
            const rand = rng(12);
            g.save();
            g.shadowColor = '#ffd86a';
            g.shadowBlur = 10;
            for (let i = 0; i < 9; i++) {
              let [x, y] = [v.cx + (rand() - 0.5) * 34, v.H - 5 - rand() * 28];
              const p = P(`M${x} ${y}`);
              const turn = rand() * TAU;
              for (let n = 0; n < 5 * k; n++) {
                x += Math.cos(turn + (rand() - 0.5) * 1.8) * 3;
                y += Math.sin(turn + (rand() - 0.5) * 1.8) * 3;
                p.lineTo(x, Math.min(v.H - 1, y));
              }
              ink(g, p, 1.1 * fade, `rgba(255, 196, 60, ${fade})`);
              ink(g, p, 0.45 * fade, `rgba(255, 255, 230, ${fade})`);
            }
            g.restore();
            const flash = Math.min(between(t, 1.35, 1.5), between(t, 1.9, 1.5));
            if (flash > 0) {
              g.fillStyle = glow(g, v.cx, v.H - 18, 120, `rgba(255, 250, 225, ${flash})`, `rgba(255, 226, 140, ${flash * 0.55})`, 'rgba(255, 220, 130, 0)');
              g.fillRect(v.cx - 120, 0, 240, v.H);
            }
          }
          const on = Math.min(ease(between(t, 1.9, 2.8)), ease(between(t, 8.6, 7.5)));
          if (on > 0.01) {
            g.save();
            g.globalAlpha = on;
            this.clouds(g, v, t, Math.min(v.unit, 4), 0.62, 14 * on, 0.8);
            g.restore();
          }
          if (t > 8.1 && t < 9) {
            const k = pop(between(t, 8.1, 8.35)) * ease(between(t, 9, 8.8));
            const plate = baked('pegasus.plate', 74, 11, v.unit, (c) => {
              marble.gilt(c, P('M0 0H74V11H0Z'), 0, 11, [0, 0, 74, 11]);
              c.font = 'bold 5px Georgia, "Times New Roman", serif';
              c.textAlign = 'center';
              c.textBaseline = 'middle';
              c.fillStyle = 'rgba(70, 40, 6, 0.95)';
              c.fillText('IT DID NOT MOVE.', 37, 5.8);
            });
            at(g, clamp(v.cx, 40, v.W - 40), v.H - v.tall - 14, () => {
              g.scale(1, Math.max(0.02, k));
              g.translate(-37, -5.5);
              lay(g, plate);
            });
          }
        });
      },
    },

    // Full screen visualiser. Press any key. No, any key.
    'body.player': {
      length: 7,
      step(car, t, dt, pose) {
        const on = hold(t, 0.8, 7, 0.8);
        const hop = Math.abs(Math.sin(t * Math.PI * 2));
        pose.dy = on * (12 + hop * 9);
        pose.spin = Math.sin(t * Math.PI * 2) * 0.09 * on;
        pose.sy = 1 - (1 - hop) * 0.1 * on;
        if (on > 0.6 && Math.random() < dt * 9) {
          stage(car, (g, v) => {
            const i = Math.floor(Math.random() * 4);
            bit(car, v, v.cx - 8 + (Math.random() - 0.5) * 50, v.H - v.tall - 12, { vx: (Math.random() - 0.5) * 120, vy: 60, life: 1.3, front: true, art: baked(`player.note.${i}`, 13, 13, v.unit, (c) => {
              const color = [['#d0f4ff', '#38b6f5', '#0a62c0'], ['#eaffc8', '#7fe02c', '#2f8f14'], ['#ffe0f0', '#ff7ab8', '#c4286e'], ['#fff0c8', '#ffc23a', '#e07a10']][i];
              ink(c, P('M4 9.6V2.6L11 1.2V8.2'), 1.2, color[2]);
              for (const [x, y] of [[2.8, 10], [9.8, 8.6]]) aero.gel(c, oval(x, y, 2.3, 1.8, -0.3), [x - 2.3, y - 1.8, 4.6, 3.6], color);
            }) });
          });
        }
      },
      under(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.7, 7, 0.8);
          const kick = Math.exp(-((t * 2) % 1) * 4);
          g.save();
          g.globalAlpha = on;
          g.fillStyle = down(g, 0, v.H, 'rgba(4, 8, 30, 0.55)', 'rgba(6, 20, 60, 0.92)', 'rgba(10, 70, 120, 0.97)');
          g.fillRect(0, 0, v.W, v.H);
          g.globalCompositeOperation = 'lighter';
          // Rings on every beat.
          for (let i = 0; i < 4; i++) {
            const q = (t * 2 + i) % 4 / 4;
            ink(g, oval(v.cx, v.H - 26, q * 230, q * 120), 2.6 * (1 - q), `rgba(${i % 2 ? '120, 230, 255' : '255, 130, 220'}, ${0.55 * (1 - q)})`);
          }
          g.fillStyle = glow(g, v.cx, v.H - 26, 110, `rgba(130, 210, 255, ${0.25 + kick * 0.45})`, 'rgba(70, 90, 255, 0)');
          g.fillRect(v.cx - 110, 0, 220, v.H);
          for (let r = 0; r < 6; r++) {
            const p = new Path2D();
            for (let x = -6; x <= v.W + 6; x += 6) p.lineTo(x, v.H * 0.36 + Math.sin(x * 0.021 + t * (1.4 + r * 0.2) + r) * (10 + r * 2.4) + Math.sin(x * 0.06 - t * 2.3 + r * 2) * 5 * (0.6 + kick));
            const color = ['80, 220, 255', '140, 255, 120', '255, 120, 220', '255, 200, 80', '150, 120, 255', '90, 255, 220'][r];
            ink(g, p, 5, `rgba(${color}, 0.14)`);
            ink(g, p, 1.7, `rgba(${color}, 0.38)`);
            ink(g, p, 0.5, `rgba(${color}, 0.95)`);
          }
          g.restore();
          // Bars from edge to edge, standing on a wet floor.
          g.save();
          g.globalAlpha = on;
          const n = Math.floor(v.W / 7);
          const paint = down(g, v.H - 52, v.H, '#ff5ab4', '#8f7bff', '#5ad8ff', '#7dffb0');
          for (let i = 0; i < n; i++) {
            const mid = Math.abs(i / n - v.cx / v.W) * 2;
            const h = level(i, n, t) * 46 * Math.min(1, v.H / 96) * (1.05 - mid * 0.45) * ease(between(t, 0.2 + mid * 0.6, 0.9 + mid * 0.6));
            const x = (i + 0.12) * (v.W / n);
            const w = (v.W / n) * 0.76;
            fill(g, box(x, v.H - h, w, h + 3, 1.4), paint);
            fill(g, box(x + w * 0.12, v.H - h + 0.8, w * 0.32, Math.max(0, h - 1.6), 0.8), 'rgba(255, 255, 255, 0.38)');
            fill(g, P(`M${x} ${v.H - Math.max(h, level(i, n, t - 0.2) * 44 * (1 - mid * 0.4)) - 4}h${w}v1.5h${-w}Z`), 'rgba(255, 255, 255, 0.92)');
          }
          g.restore();
        });
      },
      over(car, t) {
        stage(car, (g, v) => {
          const on = hold(t, 0.6, 7, 0.7);
          // The one control anybody needs.
          const w = Math.min(190, v.W * 0.5);
          const x = clamp(v.cx - w / 2, 4, Math.max(4, v.W - w - 4));
          const y = -18 + 22 * pop(on);
          const bar = box(x, y, w, 13, 6.4);
          aero.sheen(g, bar, [x, y, w, 13], ['#f4fbff', '#a9cbe2', '#4a7c9f']);
          aero.sheen(g, oval(x + 7.6, y + 6.5, 4.8), [x + 2.8, y + 1.7, 9.6, 9.6], ['#e8ffd0', '#7fe02c', '#1f8a14']);
          fill(g, t < 0.9 ? P(`M${x + 6} ${y + 3.8}L${x + 10.6} ${y + 6.5}L${x + 6} ${y + 9.2}Z`) : P(`M${x + 5.4} ${y + 4}h1.7v5h-1.7ZM${x + 8.2} ${y + 4}h1.7v5h-1.7Z`), '#ffffff');
          const track = box(x + 16, y + 8.6, w - 24, 1.9, 0.9);
          fill(g, track, 'rgba(10, 50, 90, 0.55)');
          fill(g, box(x + 16, y + 8.6, Math.max(1, (w - 24) * (t / 7)), 1.9, 0.9), '#7dffb0');
          aero.sheen(g, oval(x + 16 + (w - 24) * (t / 7), y + 9.5, 2.2), [x + 13.8 + (w - 24) * (t / 7), y + 7.3, 4.4, 4.4], ['#ffffff', '#e8f4fc', '#8fb4cc']);
          neat(g, `now playing: croak (radio edit)   0:0${Math.floor(t)} / 0:07`, x + 16, y + 4.6, 4.2, '#0b2f50', 'left');
        });
      },
    },
  });

  // ---------- what the new legendaries do all the time ----------
  const drip = (car, dt, rate, make) => Math.random() < dt * rate && stage(car, (g, v) => make(v));
  Object.assign(Moves.always, {
    // Leaves three-toed prints pressed into the road.
    'body.dino'(car, dt) {
      if (car.y > 3 || car.lifted) return;
      const { S } = car.world;
      if (Math.abs(car.x - (car.track === undefined ? -1e4 : car.track)) < 17 * S) return;
      car.track = car.x;
      stage(car, (g, v) => bit(car, v, car.x / S + 4, v.H + 8.6, { vx: 0, vy: 0, life: 2.2, art: baked('dino.print', 9, 5, v.unit, (c) => {
        for (const [x, y] of [[3, 1.6], [4.8, 1], [6.6, 1.6]]) clay.ball(c, x, y + 0.6, 0.8, '#3fa58e', '', '', rng(2));
        clay.ball(c, 4.8, 3.6, 1.5, '#3fa58e', '', '', rng(3));
      }) }));
    },
    // Sparks in four colours.
    'body.rocket'(car, dt) {
      drip(car, dt, 3 + car.speed * 20, (v) => {
        const i = Math.floor(Math.random() * 3);
        bit(car, v, v.cx - 32, v.H - 13 + Math.random() * 6, { vx: car.v * 0.2 - 60, vy: (Math.random() - 0.5) * 70, life: 0.6, art: baked(`rocket.spark.${i}`, 7, 7, v.unit, (c) => {
          const p = P('M3.5 0L4.3 2.7L7 3.5L4.3 4.3L3.5 7L2.7 4.3L0 3.5L2.7 2.7Z');
          ink(c, p, 1.6, '#ffffff');
          fill(c, p, ['#ee2a2a', '#ffd91a', '#ff9a1a'][i]);
          ink(c, p, 0.5);
        }) });
      });
    },
    // Loses a feather now and then. They're heavier than they look.
    'body.pegasus'(car, dt) {
      drip(car, dt, 0.5 + car.speed * 5 + (car.y > 4 ? 14 : 0), (v) => bit(car, v, v.cx - 18, v.H - 22 - car.y / car.world.S, { vx: car.v * 0.3 - 20, vy: -20, life: 1.4, art: baked('pegasus.fluff', 8, 5, v.unit, (c) => {
        const f = P('M0.4 2.6Q3 0 7.6 1.4Q5 4.6 0.4 2.6Z');
        fill(c, f, down(c, 0, 5, '#ffffff', '#ffe6a8', '#e0ac3c'));
        ink(c, f, 0.25, 'rgba(140, 90, 20, 0.6)');
      }) }));
    },
  });

  Object.assign(Moves.kit, { giant, drip });
})();
