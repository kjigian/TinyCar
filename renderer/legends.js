// Legendary moves. These use the whole width of the screen, so everything here is measured in art
// pixels from the left edge of the screen (sx) and up from the road, not from the car.
(() => {
  const ease = (k) => {
    const c = clamp(k, 0, 1);
    return c * c * (3 - 2 * c);
  };
  const between = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  // Rises over `up` seconds, holds, and falls over the last `down` seconds of `length`.
  const hold = (t, up, length, down) => Math.min(ease(t / up), ease((length - t) / down));
  const FIRE = ['#fff3b8', '#ffd23f', '#ffd23f', '#ff8c2e', '#ff8c2e', '#e8484f'];
  // The same "random" number every time for the same input, so shapes flicker without jumping.
  const noise = (n) => {
    const v = Math.sin(n * 127.1) * 43758.5453;
    return v - Math.floor(v);
  };

  const view = (car) => {
    const { world, body } = car;
    const { S, g, unit, cv } = world;
    const W = world.W / S;
    const H = world.H / S;
    const mid = car.x / S + body.front.width / 2; // the car's centre
    const tall = car.h / S;
    return {
      W, H, mid, tall,
      rect(color, sx, y, w = 1, h = 1, alpha = 1) {
        g.globalAlpha = alpha;
        g.fillStyle = color;
        g.fillRect(Math.round(sx) * unit, cv.height - Math.round(y + h) * unit, Math.round(w) * unit, Math.round(h) * unit);
        g.globalAlpha = 1;
      },
      // Centred on sx, with its bottom at y.
      art(img, sx, y, k = 1, alpha = 1) {
        g.globalAlpha = alpha;
        k /= img.k || 1; // smooth pictures have more pixels than art pixels
        g.drawImage(img, Math.round(sx - (img.width * k) / 2) * unit, cv.height - Math.round(y + img.height * k) * unit, img.width * k * unit, img.height * k * unit);
        g.globalAlpha = 1;
      },
      bit: (sx, y, b) => world.emit({ x: sx * S, y: y * S, ...b, vx: (b.vx || 0) * (S / 3), vy: (b.vy || 0) * (S / 3) }),
      // Moves the car so its centre is at sx, y above where its own centre rests.
      place(pose, sx, y) {
        pose.dx = sx - mid;
        pose.dy = y;
      },
      word(str, sx, y, k, face, shade, t) {
        const whole = Sprites.text(str);
        let x = clamp(sx - (whole.width * k) / 2, 2, Math.max(2, W - whole.width * k - 2));
        [...str].forEach((ch, i) => {
          const size = Sprites.text(ch).width * k;
          const jump = Math.max(0, Math.sin(t * 9 - i * 0.6)) * 2;
          for (const [dx, dy, c] of [[-1, 0, Sprites.INK], [1, 0, Sprites.INK], [0, 1, Sprites.INK], [0, -2, Sprites.INK], [-1, -1, Sprites.INK], [1, -1, Sprites.INK], [0, -1, shade], [0, 0, face]]) {
            const img = Sprites.text(ch, c);
            g.drawImage(img, Math.round(x + dx) * unit, cv.height - Math.round(y + jump + dy + 5 * k) * unit, img.width * k * unit, img.height * k * unit);
          }
          x += size + k;
        });
      },
    };
  };

  // A burning strip of road from sx a to b.
  // With `peak`, the flames are tallest there and taper off to both ends.
  const burningRoad = (v, t, a, b, power, peak) => {
    const f = Math.floor(t * 12);
    for (let sx = Math.max(0, Math.floor(a / 3) * 3); sx < Math.min(v.W, b); sx += 3) {
      const h = (4 + noise(sx + f * 7.3) * 11) * power * (peak === undefined ? 1 : 1.5 * Math.sqrt(Math.max(0, 1 - Math.abs(sx - peak) / ((b - a) / 2))));
      if (h < 1.5) continue;
      v.rect('#e8484f', sx, 0, 3, h, 0.95);
      v.rect('#ff8c2e', sx, 0, 3, h * 0.68, 0.95);
      v.rect('#ffd23f', sx, 0, 3, h * 0.34, 0.95);
    }
  };

  // Past selves for Time Echo: the car as it might have been, in one flat colour each.
  const pastSelves = (car) => {
    const bodies = ['body.hatch', 'body.sneaker', 'body.van', 'body.bathtub', 'body.taxi', 'body.couch', 'body.cart', 'body.banana', 'body.box'];
    const tints = ['#59e3ff', '#8a63d2', '#f7a8ff'];
    return bodies.map((body, i) => {
      const old = new Car(car.world, { ...car.look, body, topper: null, exhaust: null, trail: null, horn: null });
      const img = Sprites.ghost(old.picture(), tints[i % 3]);
      const lane = noise(i + 3);
      return { img, from: i * 0.24, speed: 0.75 + lane * 0.5, y: Math.floor(lane * 34), start: noise(i + 40) };
    });
  };

  Object.assign(Moves, {
    // Takes off, comes back twice the size and sets fire to the whole road.
    'body.dragon': {
      length: 6.6,
      step(car, t, dt, pose) {
        const v = view(car);
        if (t < 1) {
          pose.dy = 18 * ease(t) + Math.sin(t * 14) * 1.5;
        } else if (t < 1.8) {
          const k = between(t, 1, 1.8) ** 2;
          v.place(pose, v.mid + k * (v.W - v.mid + 60), 18 + k * 50);
        } else if (t < 2.1) {
          pose.hidden = true;
        } else if (t < 4.2) {
          const k = between(t, 2.1, 4.2);
          const sx = -60 + k * (v.W + 120);
          pose.scale = 2;
          v.place(pose, sx, Math.min(v.H - 40, 48) + Math.sin(t * 6) * 3);
          const mouthY = v.tall / 2 + pose.dy + 4;
          for (let i = 0; i < 9; i++) {
            v.bit(sx + 52, mouthY, { vx: 860 + Math.random() * 260, vy: -300 - Math.random() * 170, size: 3, grow: 7, life: 0.3 + Math.random() * 0.2, color: any(FIRE), front: true });
          }
        } else if (t < 4.6) {
          pose.hidden = true;
        } else {
          const k = ease(between(t, 4.6, 6.2));
          v.place(pose, v.mid * k - 40 * (1 - k), (1 - k) * Math.min(v.H - 30, 55));
        }
        if (t > 3 && t < 6 && Math.random() < 0.6) v.bit(Math.random() * v.W, 6, { vy: 60 + Math.random() * 60, life: 1, color: any(FIRE) });
      },
      under(car, t) {
        if (t < 2.5) return;
        const v = view(car);
        const front = -60 + between(t, 2.1, 4.2) * (v.W + 120) + 60;
        burningRoad(v, t, 0, front, ease(between(t, 6.3, 4.6)));
      },
    },

    // A hole big enough for the whole screen, then a supernova.
    'exhaust.blackhole': {
      length: 6.4,
      step(car, t, dt, pose) {
        const v = view(car);
        const cy = Math.min(v.H / 2, 48);
        if (t < 2.7) {
          const pull = between(t, 0.5, 2.7);
          for (let i = 0; i < 9; i++) {
            // Streaks from all the way across the screen.
            const a = Math.random() * Math.PI * 2;
            const far = 50 + Math.random() * (60 + pull * v.W * 0.55);
            const sx = v.mid + Math.cos(a) * far;
            const y = clamp(cy + Math.sin(a) * 55, 1, v.H);
            v.bit(sx, y, { vx: ((v.mid - sx) * 3) / 0.5, vy: ((cy - y) * 3) / 0.5, life: 0.47, size: 1 + Math.random() * 1.5, color: any(['#f7a8ff', '#8a63d2', '#ffffff', '#59e3ff', '#ffd23f']), front: true });
          }
          // The car circles the drain.
          const k = ease(between(t, 0.9, 2.6));
          const a = k * Math.PI * 5;
          const r = 30 * Math.sin(k * Math.PI) + 0.01;
          v.place(pose, v.mid + Math.cos(a) * r - r * (1 - k), k * (cy - v.tall / 2) + Math.sin(a) * r * 0.5);
          pose.scale = 1 - k * 0.96;
          pose.turn = Math.floor(k * 13);
          pose.hidden = k > 0.97;
        } else if (t < 4.1) {
          pose.hidden = true;
          if (t > 3.4 && !car.boomed) {
            car.boomed = true;
            for (let i = 0; i < 130; i++) {
              const a = Math.random() * Math.PI * 2;
              const push = 120 + Math.random() * 900;
              v.bit(v.mid, cy, { vx: Math.cos(a) * push, vy: Math.sin(a) * push * 0.4, life: 0.8 + Math.random() * 1.2, size: 1 + Math.random() * 3, grow: -1, color: any(['#ffffff', '#f7a8ff', '#ffd23f', '#59e3ff', '#c77dff']), front: true });
            }
          }
        } else {
          const k = between(t, 4.1, 5.6);
          pose.dy = Math.abs(Math.cos(k * Math.PI * 2.5)) * (1 - k) ** 1.6 * Math.max(20, v.H - 30);
          pose.turn = k < 0.35 ? Math.floor(k * 23) : 0;
        }
        if (t > 3.5 && Math.random() < dt * 30) v.bit(Math.random() * v.W, Math.random() * v.H, { life: 0.7, art: Sprites.star });
      },
      start: (car) => (car.boomed = false),
      under(car, t) {
        const v = view(car);
        const cy = Math.min(v.H / 2, 48);
        const open = t < 2.8 ? ease(t / 1.6) : ease(1 - between(t, 2.8, 3.3));
        if (open > 0.04) {
          const size = Math.max(3, Math.round(open * 15) * 3) | 1;
          const k = v.H > 90 ? 2 : 1.6;
          v.art(Sprites.hole(size, t), v.mid, cy - (size * k) / 2, k);
          // Light bending around it.
          for (const [r, alpha] of [[1.25, 0.5], [1.5, 0.25]]) {
            const n = 60;
            for (let i = 0; i < n; i++) {
              const a = (i / n) * Math.PI * 2 + t * 2;
              if (i % 6 < 4) v.rect('#f7a8ff', v.mid + (Math.cos(a) * size * k * r) / 2, cy + (Math.sin(a) * size * k * r) / 4, 2, 1, alpha * open);
            }
          }
        } else if (t < 3.4) v.rect('#ffffff', v.mid - 1, cy - 1, 3, 3);
        for (const wait of [3.4, 3.6, 3.9]) {
          const k = between(t, wait, wait + 1.3);
          if (k <= 0 || k >= 1) continue;
          const r = ease(k) * Math.max(v.mid, v.W - v.mid);
          const thick = wait === 3.4 ? 6 : 3;
          for (let y = 0; y < v.H; y += 2) {
            const across = 1 - ((y - cy) / Math.max(20, r * 0.8)) ** 2;
            if (across <= 0) continue;
            for (const side of [-1, 1]) v.rect(wait === 3.6 ? '#ffd23f' : '#f7a8ff', v.mid + side * r * Math.sqrt(across), y, thick, 2, (1 - k) * 0.85);
          }
        }
      },
    },

    // The clock runs backwards and every car you might have been comes past.
    'trail.echo': {
      length: 6.6,
      start: (car) => (car.selves = pastSelves(car)),
      step(car, t, dt, pose) {
        pose.dx = t > 0.7 && t < 5.4 ? Math.round(Math.sin(t * 40)) : 0;
        pose.dy = 6 * hold(t, 0.8, 6.2, 0.8);
        pose.flash = t > 5.5 && t < 5.66 ? '#ffffff' : null;
        car.spin -= dt * 20;
        if (t > 5.5 && t < 5.6) {
          const v = view(car);
          for (let i = 0; i < 14; i++) v.bit(v.mid, 20, { vx: (Math.random() - 0.5) * 700, vy: (Math.random() - 0.3) * 420, life: 0.7, size: 2, color: any(['#59e3ff', '#f7a8ff', '#8a63d2', '#ffffff']), front: true });
        }
      },
      under(car, t) {
        const v = view(car);
        const size = hold(t, 0.8, 6.4, 0.5);
        const r = Math.min(44, v.H / 2 - 3) * size;
        const cy = Math.min(v.H / 2, 48);
        if (r > 3) {
          for (let y = -r; y <= r; y += 1) {
            const half = Math.sqrt(r * r - y * y);
            v.rect('#2b1d52', v.mid - half, cy + y, half * 2, 1, 0.96);
          }
          for (let i = 0; i < 120; i++) {
            const a = (i / 120) * Math.PI * 2;
            v.rect(i % 2 ? '#ffd23f' : '#fff3b8', v.mid + Math.cos(a) * r - 1, cy + Math.sin(a) * r - 1, 3, 3);
          }
          for (let i = 0; i < 12; i++) {
            const a = (i / 12) * Math.PI * 2;
            for (let k = i % 3 ? 0.86 : 0.76; k < 0.92; k += 0.04) v.rect('#ffffff', v.mid + Math.cos(a) * r * k, cy + Math.sin(a) * r * k, 2, 2);
          }
          const back = t * t * 1.6;
          for (const [speed, long, wide, color] of [[1, 0.5, 3, '#f7a8ff'], [7, 0.78, 2, '#59e3ff']]) {
            const a = Math.PI / 2 + back * speed * 0.35; // counter-clockwise
            for (let k = 0; k < r * long; k += 1) v.rect(color, v.mid + Math.cos(a) * k - 1, cy + Math.sin(a) * k - 1, wide, wide);
          }
          v.rect('#ffd23f', v.mid - 2, cy - 2, 5, 5);
        }
        const { g } = car.world;
        for (const s of car.selves || []) {
          // Out across the screen from right to left, then back into the car.
          const k = (between(t, 0.7, 4.6) * 2.1 * s.speed + s.start) % 1;
          let sx = v.W + 60 - k * (v.W + 120);
          let y = s.y;
          let alpha = 0.75 * ease(between(t, 0.7 + s.from, 1.2 + s.from));
          const home = ease(between(t, 4.6, 5.5));
          sx += (v.mid - sx) * home;
          y *= 1 - home;
          if (t > 5.5) alpha = 0;
          if (alpha > 0.02) {
            v.art(s.img, sx, y - 4, 1, alpha);
            v.art(s.img, sx + 12 * (1 - home), y - 4, 1, alpha * 0.35);
          }
        }
        g.globalAlpha = 1;
      },
      over(car, t) {
        const v = view(car);
        const cy = Math.min(v.H / 2, 48);
        for (let i = 0; i < 7; i++) {
          v.rect('#ffffff', 0, (i * 17 + Math.floor(t * 55)) % v.H, v.W, 1, 0.22 * hold(t, 0.5, 5.4, 0.4));
        }
        if (t > 0.8 && t < 5 && Math.floor(t * 3) % 2 === 0) v.word('REWIND', v.mid, cy + 8, 2, '#59e3ff', '#472a7d', 0);
      },
    },

    // A phoenix climbs out of the flames, circles the screen and dives back in.
    'wheels.phoenix': {
      length: 6.4,
      fly(v, t) {
        const top = v.H - 42 * (v.H > 90 ? 1.5 : 1) - 5;
        if (t < 2.9) {
          const k = between(t, 1, 2.9);
          return { sx: v.mid + ease(k) ** 1.3 * (v.W - v.mid + 80), y: 4 + top * ease(k * 2.4) + Math.sin(t * 5) * 5, on: t > 1 };
        }
        const k = between(t, 3.1, 5);
        return { sx: -80 + k * (v.mid + 80), y: 4 + top * (1 - k ** 5) + Math.sin(t * 5) * 6 * (1 - k), on: t > 3.1 && t < 5 };
      },
      step(car, t, dt, pose) {
        const v = view(car);
        car.spin += dt * 30 * hold(t, 1, 5.4, 0.6);
        pose.dx = t < 1 ? Math.round(Math.sin(t * 60)) : 0;
        pose.dy = t > 5 ? 26 * Math.sin(between(t, 5, 6.2) * Math.PI) : 0;
        pose.turn = t > 5 && t < 5.9 ? Math.floor(between(t, 5, 5.9) * 8) : 0;
        const bird = this.fly(v, t);
        if (bird.on) {
          for (let i = 0; i < 5; i++) v.bit(bird.sx - 30 + Math.random() * 40, bird.y + 12 + Math.random() * 16, { vx: -60, vy: -30 - Math.random() * 60, size: 2, grow: -1, life: 0.6 + Math.random() * 0.5, color: any(FIRE) });
        }
        if (t < 1.4 || t > 5) {
          for (let i = 0; i < 4; i++) v.bit(v.mid + (Math.random() - 0.5) * 34, 2, { vx: (Math.random() - 0.5) * 60, vy: 150 + Math.random() * 190, size: 3, grow: -2, life: 0.5, color: any(FIRE) });
        }
        if (t >= 5 && !car.boomed) {
          car.boomed = true;
          for (let i = 0; i < 90; i++) {
            const a = Math.random() * Math.PI;
            const push = 160 + Math.random() * 620;
            v.bit(v.mid, 8, { vx: Math.cos(a) * push, vy: Math.sin(a) * push * 0.6, fall: 260, size: 2 + Math.random() * 2, grow: -1, life: 0.9 + Math.random() * 0.8, color: any(FIRE), front: true });
          }
        }
      },
      start: (car) => (car.boomed = false),
      under(car, t) {
        const v = view(car);
        const spread = t < 5 ? 26 * ease(t) : 26 + between(t, 5, 5.7) * v.W;
        burningRoad(v, t, v.mid - spread, v.mid + spread, t < 5 ? ease(t) : ease(between(t, 6.4, 5.4)), t < 5 ? v.mid : undefined);
      },
      over(car, t) {
        const v = view(car);
        const bird = this.fly(v, t);
        if (!bird.on) return;
        v.art(Sprites.phoenix(Math.floor(t * 7) % 2 === 0), bird.sx, bird.y, v.H > 90 ? 1.5 : 1);
      },
    },

    // The tide comes in, and so does its mother.
    'topper.kraken': {
      length: 7.4,
      depth: (t) => 30 * hold(t, 1.4, 7, 1.2),
      grab: (t) => Math.min(ease(between(t, 2.6, 3.4)), ease(between(t, 5.1, 4.8))),
      step(car, t, dt, pose) {
        const v = view(car);
        const sea = this.depth(t);
        const held = this.grab(t);
        const afloat = Math.max(0, sea - 9) + Math.sin(t * 3.2) * 2 * Math.min(1, sea / 12);
        pose.dy = afloat + held * Math.min(28, v.H - v.tall - 42);
        pose.dx = held * Math.sin(t * 9) * 9;
        if (t > 5 && t < 5.9) {
          // Let go with a flick.
          const k = between(t, 5, 5.9);
          pose.dy = afloat + Math.sin(k * Math.PI) * Math.min(48, v.H - 45);
          pose.turn = Math.floor(k * 8);
        }
        if (t > 5.88 && !car.boomed) {
          car.boomed = true;
          for (let i = 0; i < 50; i++) v.bit(v.mid, sea, { vx: (Math.random() - 0.5) * 520, vy: 140 + Math.random() * 330, fall: 640, life: 1.2, size: 1 + Math.random() * 2, color: any(['#8fd0ec', '#ffffff', '#4a9fd8']), front: true });
        }
        if (sea > 14 && Math.random() < dt * 26) v.bit(Math.random() * v.W, Math.random() * sea * 0.6, { vy: 40, life: 0.8, size: 1 + Math.random() * 1.6, ring: true, color: '#d9f3ff', front: true });
      },
      start: (car) => (car.boomed = false),
      tentacle(v, sx, reach, t, phase, thick, tip) {
        for (let k = 0; k <= 1; k += 0.03) {
          const sway = Math.sin(k * 3.4 + t * 2.6 + phase) * k * 15;
          const x = sx + sway + (tip ? (tip - sx - Math.sin(3.4 + t * 2.6 + phase) * 15) * k * k : 0);
          const w = Math.max(2, thick * (1 - k * 0.8));
          v.rect(Sprites.INK, x - w / 2 - 1, k * reach, w + 2, reach * 0.03 + 1);
          v.rect('#d1477f', x - w / 2, k * reach, w, reach * 0.03 + 1);
          v.rect('#8f2a58', x - w / 2, k * reach, Math.max(1, w * 0.25), reach * 0.03 + 1);
          if (Math.round(k / 0.03) % 4 === 0 && w > 3) v.rect('#f7b3cf', x + w * 0.18, k * reach, Math.max(1, w * 0.3), 2);
        }
      },
      under(car, t) {
        const v = view(car);
        const sea = this.depth(t);
        // Mother, peering over the water behind the car.
        const up = hold(t - 1.5, 0.9, 4.9, 0.7);
        if (t > 1.5 && up > 0) {
          const at = v.mid + (v.mid > v.W / 2 ? -82 : 82);
          const top = sea - 26 + up * 34;
          for (let y = -12; y < 40; y++) {
            const half = Math.sqrt(Math.max(0, 1 - ((y - 14) / 27) ** 2)) * 34;
            const line = top + 14 - y;
            if (half < 1 || line < 0) continue;
            v.rect(Sprites.INK, at - half - 1, line + 12, half * 2 + 2, 1);
            v.rect(y < -10 ? Sprites.INK : '#d1477f', at - half, line + 12, half * 2, 1);
            if (y > -9 && y < -4) v.rect('#f28bb4', at - half * 0.6, line + 12, half * 0.6, 1);
          }
          for (const [dx, dy, s] of [[22, 27, 4], [16, 32, 3], [-24, 26, 3], [4, 34, 3]]) v.rect('#a8326a', at + dx, top + dy, s, s);
          const blink = t % 1.9 < 0.12;
          for (const side of [-1, 1]) {
            const ex = at + side * 14;
            if (blink) v.rect(Sprites.INK, ex - 7, top + 14, 14, 2);
            else {
              v.rect(Sprites.INK, ex - 7, top + 7, 14, 16);
              v.rect(Sprites.INK, ex - 9, top + 9, 18, 12);
              v.rect('#ffffff', ex - 6, top + 8, 12, 14);
              v.rect('#ffffff', ex - 8, top + 10, 16, 10);
              v.rect(Sprites.INK, ex - 3 + (at < v.mid ? 3 : -3), top + 11, 6, 8);
            }
          }
        }
        const n = Math.max(4, Math.round(v.W / 75));
        for (let i = 0; i < n; i++) {
          const sx = ((i + 0.5) / n) * v.W;
          if (Math.abs(sx - v.mid) < 34) continue;
          const reach = (46 + noise(i) * 34) * hold(t - 1 - noise(i + 9) * 0.7, 0.8, 4.9, 0.7) * Math.min(1, v.H / 95);
          if (t > 1 && reach > 5) this.tentacle(v, sx, reach, t, i * 1.9, 11);
        }
        const held = this.grab(t);
        if (held > 0.02) this.tentacle(v, v.mid - 30, (v.tall / 2 + car.pose.dy) * Math.min(1, held * 1.4), t, 0.5, 13, v.mid + car.pose.dx);
      },
      over(car, t) {
        const v = view(car);
        const sea = this.depth(t);
        if (sea < 1) return;
        const held = this.grab(t);
        if (held > 0.7) {
          // The tip wraps around the car.
          const sx = v.mid + car.pose.dx;
          const y = v.tall / 2 + car.pose.dy;
          v.rect(Sprites.INK, sx - 6, y - v.tall / 2 + 2, 12, v.tall * 0.75);
          v.rect('#d1477f', sx - 5, y - v.tall / 2 + 3, 10, v.tall * 0.75 - 2);
          for (let i = 0; i < 4; i++) v.rect('#f7b3cf', sx - 2, y - v.tall / 2 + 4 + i * 4, 4, 2);
        }
        for (let sx = 0; sx < v.W; sx += 2) {
          const h = sea + Math.sin(sx * 0.07 + t * 3) * 2 + Math.sin(sx * 0.023 - t * 1.7) * 2;
          if (h < 1) continue;
          v.rect('#2b7fc0', sx, 0, 2, h, 0.62);
          v.rect('#1d5f9a', sx, 0, 2, h * 0.45, 0.4);
          v.rect('#8fd0ec', sx, h - 2, 2, 2, 0.9);
          if (Math.sin(sx * 0.07 + t * 3) > 0.6) v.rect('#ffffff', sx, h - 1, 2, 2);
        }
        // Fish making the best of it.
        for (let i = 0; i < 5; i++) {
          const k = (t * 0.55 + noise(i + 21)) % 1;
          if (t < 1.4 || t > 5.9) continue;
          const sx = v.W * noise(i + 60 + Math.floor(t * 0.55 + noise(i + 21))) + k * 34;
          const y = sea - 6 + Math.sin(k * Math.PI) * 30;
          const color = ['#ff8c2e', '#ffd23f', '#4fc9a4'][i % 3];
          v.rect(Sprites.INK, sx - 5, y - 1, 11, 6);
          v.rect(color, sx - 4, y, 9, 4);
          v.rect(color, sx - 7, y, 3, 1);
          v.rect(color, sx - 7, y + 3, 3, 1);
          v.rect('#ffffff', sx + 2, y + 2, 2, 1);
        }
      },
    },

    // Something answers the horn.
    'horn.giant': {
      length: 7.6,
      rise: (t) => ease(between(t, 1, 2)) * ease(between(t, 6.9, 6.2)),
      at: (v) => (v.mid > v.W - 100 ? v.mid - 74 : v.mid + 74),
      fly(v, t) {
        const at = v.mid > v.W - 100 ? v.mid - 74 : v.mid + 74;
        const k = between(t, 2.2, 4.3);
        return { sx: at + 150 * (1 - k) + Math.sin(t * 7) * 9 + 34, y: Math.min(v.H - 14, 66) + Math.sin(t * 11) * 5 };
      },
      step(car, t, dt, pose) {
        const v = view(car);
        if (t < 2) pose.dx = Math.round(Math.sin(t * 55)) * ease(t);
        if (t > 4.9 && t < 5.7) pose.dy = Math.sin(between(t, 4.9, 5.7) * Math.PI) * 26;
        if (t > 1 && t < 2 && Math.random() < 0.8) {
          v.bit(this.at(v) + (Math.random() - 0.5) * 90, 1, { vx: (Math.random() - 0.5) * 90, vy: 90 + Math.random() * 110, fall: 400, size: 2, life: 0.8, color: any(['#9a6238', '#744526', '#6cc24a']) });
        }
        if (t > 4.42 && t < 4.5) for (let i = 0; i < 3; i++) v.bit(this.at(v), 26, { vx: (Math.random() - 0.5) * 160, vy: 100, life: 0.5, art: Sprites.star, front: true });
      },
      under(car, t) {
        const v = view(car);
        for (const wait of [0, 0.25, 0.5]) {
          const k = between(t, wait, wait + 0.9);
          if (k <= 0 || k >= 1) continue;
          const r = k * v.W * 0.5;
          for (const side of [-1, 1]) for (let y = 0; y < 34; y += 2) v.rect('#ffd23f', v.mid + side * (r - (y - 17) ** 2 * 0.03), 4 + y, 3, 2, (1 - k) * 0.8);
        }
        const up = this.rise(t);
        if (up <= 0) return;
        const at = this.at(v);
        const fly = this.fly(v, t);
        const shout = t > 4.8 && t < 5.8;
        const lick = t > 4.2 && t < 4.5;
        const mood = shout || lick ? 'open' : t % 2.3 < 0.12 || (t > 4.5 && t < 4.8) ? 'blink' : 'ok';
        const look = t < 4.4 && t > 2.2 ? clamp(Math.round((fly.sx - at) / 35), -2, 2) : at > v.mid ? -2 : 2;
        const shake = shout ? Math.round(Math.sin(t * 70)) : 0;
        v.art(Sprites.giantFrog(look, mood), at + shake, -62 + up * 62 * Math.min(1, v.H / 66));
        if (lick) {
          const k = Math.sin(between(t, 4.2, 4.5) * Math.PI);
          for (let i = 0; i < 1; i += 0.03) {
            const sx = at + (fly.sx - at) * i * k;
            const y = 15 + (fly.y - 15) * i * k;
            v.rect(Sprites.INK, sx - 3, y - 3, 7, 7);
          }
          for (let i = 0; i < 1; i += 0.03) v.rect('#f48fb8', at + (fly.sx - at) * i * k - 2, 13 + (fly.y - 13) * i * k, 5, 5);
        }
      },
      over(car, t) {
        const v = view(car);
        if (t > 2.2 && t < 4.35) {
          const { sx, y } = this.fly(v, t);
          v.rect(Sprites.INK, sx - 4, y - 1, 9, 4);
          v.rect(Sprites.INK, sx - 3, y - 2, 7, 6);
          v.rect('#77748a', sx - 3, y - 1, 7, 4);
          v.rect('#e8484f', sx + 2, y + 1, 2, 2);
          v.rect('#ffffff', sx - 3, y + 4 + (Math.floor(t * 24) % 2) * 2, 4, 2, 0.9);
          v.rect('#ffffff', sx + 2, y + 4 + (Math.floor(t * 24) % 2) * 2, 4, 2, 0.9);
        }
        if (t > 4.8 && t < 5.9) {
          const k = between(t, 4.8, 5.8);
          for (const side of [-1, 1]) for (let y = 0; y < 60; y += 2) v.rect('#8df0a8', this.at(v) + side * (30 + k * v.W * 0.9) - (y - 24) ** 2 * 0.02 * side, y, 4, 2, 1 - k);
          v.word('RIBBIT!', this.at(v), Math.min(v.H - 22, 66), 3, '#8df0a8', '#2f5f21', t);
        }
        // Everyone small enough to run, runs.
        if (t > 5) {
          const n = Math.round(v.W / 26);
          for (let i = 0; i < n; i++) {
            const k = between(t, 5 + noise(i) * 0.7, 7.5);
            const sx = noise(i + 31) * v.W * 0.5 - v.W * 0.5 - 10 + k * v.W * 1.9;
            if (k <= 0 || sx < -10 || sx > v.W + 10) continue;
            const y = Math.abs(Math.sin(t * 9 + i)) * (7 + noise(i + 5) * 8);
            froglet(v, sx, y, i);
          }
        }
      },
    },
  });

  const froglet = (v, sx, y, i) => {
    const foot = y > 2 ? 1 : 2;
    for (const x of [sx - 5, sx + 2]) {
      v.rect(Sprites.INK, x - 1, y - (y > 2 ? 1 : 0), 5, foot + (y > 2 ? 2 : 1));
      v.rect('#3f7d2c', x, y, 3, foot);
    }
    v.art(Drivers.edged('frog', 1, y > 4 && i % 3 === 0 ? 'scared' : 'ok').img, sx, y + 1);
  };

  Moves.big = { view, ease, between, hold, noise, froglet, FIRE }; // shared with big.js and big2.js

  // ---------- what each legendary does all the time ----------
  Moves.always = {
    // Smoke and the odd ember from the nostrils.
    'body.dragon'(car, dt) {
      if (Math.random() > dt * (2 + car.speed * 14)) return;
      const { S } = car.world;
      const hot = Math.random() < 0.3 + car.speed * 0.6;
      car.world.emit({ x: car.x + car.body.mouth[0] * S, y: car.y + car.h - car.body.mouth[1] * S, vx: car.v + 40, vy: 24, size: 1, grow: hot ? 1 : 3, life: 0.7, alpha: 0.85, color: hot ? any(FIRE) : '#b9b7c9', front: true });
    },
    // The wheels burn, and so does the road behind them.
    'wheels.phoenix'(car, dt) {
      const { S } = car.world;
      for (const ax of car.body.axles) {
        if (Math.random() < dt * (9 + car.speed * 16)) {
          car.world.emit({ x: car.x + (ax - 3 + Math.random() * 4) * S, y: car.y + (2 + Math.random() * 5) * S, vx: car.v * 0.35 - 20, vy: 46 + Math.random() * 40, size: 2, grow: -1, life: 0.5, color: any(FIRE) });
        }
      }
      if (car.y < 3 && !car.lifted && Math.abs(car.v) > 60 && Math.random() < dt * (12 + car.speed * 28)) {
        car.world.emit({ x: car.x + Math.random() * 12 * S, y: 0, vy: 14, size: 3, grow: -2, life: 1.3, color: any(FIRE) });
      }
    },
    // Drips and bubbles.
    'topper.kraken'(car, dt) {
      if (car.cone || Math.random() > dt * 5) return;
      const { S } = car.world;
      const x = car.x + (car.top[0] + (Math.random() - 0.5) * 16) * S;
      const y = car.y + car.h - car.top[1] * S;
      if (Math.random() < 0.5) car.world.emit({ x, y: y + 8 * S, vx: car.v * 0.6, vy: 36, size: 1 + Math.random(), life: 1.1, ring: true, color: '#7cc7ea' });
      else car.world.emit({ x, y, vx: car.v * 0.8, vy: -10, fall: 420, life: 0.8, color: '#6fb8ea', front: true });
    },
  };

  // Three froglets hop along behind the Giant's Horn. Drawn with the car rather than as particles.
  Moves.froglets = (car) => {
    const v = view(car);
    const moving = Math.min(1, Math.abs(car.v) / 45);
    for (let i = 0; i < 3; i++) {
      const hop = Math.abs(Math.sin(car.world.time * (6 + car.speed * 7) + i * 1.1)) * (4 + car.speed * 6) * moving;
      const lag = Math.sin(car.world.time * 1.3 + i * 2) * 1.5 * moving;
      froglet(v, car.x / car.world.S - 14 - i * (13 + car.speed * 5) + lag, hop, 1);
    }
  };
})();
