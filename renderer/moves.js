// Signature moves for epic parts, played by honking. Legendaries are in legends.js.
// They are only for show. The car keeps driving underneath, and `pose` shifts how it is drawn
// (dx and dy in art pixels, turn in quarter turns), so friends see the same thing with no extra data.
const Moves = (() => {
  const wave = (k) => Math.sin(clamp(k, 0, 1) * Math.PI); // 0 up to 1 and back
  const ease = (k) => {
    const c = clamp(k, 0, 1);
    return c * c * (3 - 2 * c);
  };
  const tall = (car) => Math.floor(car.world.H / car.world.S); // art pixels from road to top
  const wide = (car) => car.body.front.width;

  // Paints in art pixels measured from the car's bottom left corner, with y going up.
  const brush = (car, x, y) => {
    const { g, unit } = car.world;
    return (color, ax, ay, w = 1, h = 1, alpha = 1) => {
      g.globalAlpha = alpha;
      g.fillStyle = color;
      g.fillRect(x + Math.round(ax) * unit, y - Math.round(ay + h) * unit, Math.round(w) * unit, Math.round(h) * unit);
      g.globalAlpha = 1;
    };
  };
  const put = (car, img, x, y, ax, ay) => {
    const { unit } = car.world;
    car.world.stamp(img, x + Math.round(ax) * unit, y - (Math.round(ay) + img.height) * unit);
  };
  // Particles from a point in the same art pixel space.
  const spray = (car, ax, ay, bit) => {
    const { S } = car.world;
    car.world.emit({ x: car.x + ax * S, y: car.y + ay * S, ...bit });
  };

  return {
    // Boomerang: spins away and comes back.
    'body.banana': {
      length: 1.7,
      step(car, t, dt, pose) {
        const k = t / 1.7;
        const room = (car.world.W - car.x - car.w) / car.world.S;
        const way = room > 60 ? 1 : -1;
        pose.dx = way * 95 * wave(k);
        pose.dy = 20 * wave(k) + 5 * Math.sin(k * Math.PI * 2);
        pose.turn = Math.floor(t * 15);
        if (Math.random() < dt * 40) spray(car, wide(car) / 2 + pose.dx, 12 + pose.dy, { life: 0.45, size: 2, grow: -1, color: any(['#ffd93d', '#fff0a0', '#e0a91b']) });
      },
    },

    // Abduction: beams up a passing cow, thinks better of it, and puts it back.
    'body.ufo': {
      length: 4,
      step(car, t, dt, pose) {
        pose.dy = 34 * Math.min(ease(t / 0.7), ease((4 - t) / 0.7));
        if (t > 0.9 && t < 3.1 && Math.random() < dt * 18) {
          spray(car, 12 + Math.random() * 18, Math.random() * 26, { vy: 70, vx: car.v, life: 0.4, color: '#d9fff0', front: true });
        }
      },
      under(car, t, x, y) {
        const p = brush(car, x, y);
        const mid = car.body.front.width >> 1;
        if (t > 0.6 && t < 3.4) {
          const h = 34 + car.wheel.r;
          for (let i = 0; i < h; i += 2) p('#8df0a8', mid - 5 - (h - i) * 0.32, i, 11 + (h - i) * 0.64, 2, 0.28 + ((i + Math.floor(t * 20)) % 8 < 4 ? 0.14 : 0));
        }
        const up = t < 2 ? ease((t - 0.9) / 1) : ease((3.2 - t) / 1);
        if (t > 0.5 && t < 3.7 && up < 0.98) {
          const { g, unit } = car.world;
          const cow = Sprites.cow;
          g.save();
          g.translate(x + mid * unit, y - Math.round(up * 30 + 5) * unit);
          g.rotate(Math.floor(up * 7) * (Math.PI / 2));
          g.drawImage(cow, -7 * unit, -4 * unit, cow.width * unit, cow.height * unit);
          g.restore();
        }
      },
    },

    // Barrel roll on a cushion of light.
    'wheels.hover': {
      length: 1.7,
      step(car, t, dt, pose) {
        const k = t / 1.7;
        pose.dy = 34 * wave(k);
        pose.turn = Math.floor(clamp((k - 0.2) / 0.6, 0, 0.999) * 8);
        if (Math.random() < dt * 40) spray(car, Math.random() * wide(car), pose.dy, { vx: car.v, vy: -80, life: 0.3, color: any(['#59e3ff', '#ffffff']) });
      },
      under(car, t, x, y) {
        const p = brush(car, x, y);
        for (const wait of [0, 0.25, 0.5, 0.75]) {
          const k = (t - wait) / 0.8;
          if (k < 0 || k > 1) continue;
          const r = 10 + k * 46;
          const mid = wide(car) / 2;
          for (const side of [-1, 1]) p('#59e3ff', mid + side * r - 4, 1, 8, 2, 1 - k);
          p('#59e3ff', mid - r, 0, r * 2, 1, (1 - k) * 0.6);
        }
      },
    },

    // The planets grow up and go into orbit.
    'wheels.planets': (() => {
      const balls = [['#ff8c2e', '#ffb347', 5], ['#3f7fd6', '#8fd0ec', 4], ['#e8484f', '#ff9a8f', 3], ['#4fc9a4', '#a8f0d8', 4], ['#8a63d2', '#d3b8ff', 3]];
      const orbit = (front) => (car, t, x, y) => {
        const p = brush(car, x, y);
        const grow = Math.min(ease(t / 0.6), ease((3.4 - t) / 0.6));
        balls.forEach(([dark, light, size], i) => {
          const a = t * 2.6 + (i / balls.length) * Math.PI * 2;
          if (Math.sin(a) > 0 !== front) return;
          const r = Math.max(1, Math.round(size * grow * (Math.sin(a) > 0 ? 1.25 : 0.85)));
          const cx = wide(car) / 2 + Math.cos(a) * (wide(car) / 2 + 13) * grow;
          const cy = 26 - Math.sin(a) * 9 * grow;
          for (let dy = -r; dy <= r; dy++) {
            const half = Math.round(Math.sqrt(r * r - dy * dy));
            p(Sprites.INK, cx - half - 1, cy + dy, half * 2 + 3);
            p(dy > 0 ? light : dark, cx - half, cy + dy, half * 2 + 1);
          }
          if (i === 0) p('#ffe9b0', cx - r - 3, cy, r * 2 + 7);
        });
      };
      return {
        length: 3.4,
        step(car, t, dt, pose) {
          pose.dy = 14 * Math.min(ease(t / 0.6), ease((3.4 - t) / 0.6)) + Math.sin(t * 4);
          if (Math.random() < dt * 14) spray(car, Math.random() * wide(car) * 1.8 - wide(car) * 0.4, Math.random() * 55, { vx: car.v, life: 0.7, art: Sprites.star });
        },
        under: orbit(false),
        over: orbit(true),
      };
    })(),

    // Dance floor.
    'topper.disco': {
      length: 3.4,
      step(car, t, dt, pose) {
        pose.dy = Math.round(Math.abs(Math.sin(t * 5.8)) * 5) + 3;
        pose.dx = Math.round(Math.sin(t * 5.8)) * 2;
        if (Math.random() < dt * 14) spray(car, Math.random() * wide(car) * 1.6 - 10, 20 + Math.random() * 40, { vx: car.v, life: 0.35, art: Sprites.star, front: true });
      },
      under(car, t, x, y) {
        const p = brush(car, x, y);
        const on = Math.min(1, t * 4, (3.4 - t) * 4);
        const beat = Math.floor(t * 3.7);
        for (let i = -2; i < 9; i++) p(CONFETTI[(((i * 2 + beat) % 5) + 5) % 5], i * 7 - 3, 0, 6, 3, on);
        const top = Math.min(tall(car) - 10, 74);
        ['#f7a8ff', '#59e3ff', '#ffd23f', '#8df0a8'].forEach((color, i) => {
          const sweep = Math.sin(t * 2.1 + i * 1.7) * 38;
          for (let k = 0; k < 1; k += 0.05) p(color, wide(car) / 2 + sweep * k - 1 - k * 4, top * (1 - k), 3 + k * 8, Math.ceil(top * 0.05), 0.2 * on);
        });
      },
      over(car, t, x, y) {
        const top = Math.min(tall(car) - 11, 73) + Math.round(30 * (1 - Math.min(ease(t / 0.4), ease((3.4 - t) / 0.4))));
        put(car, Sprites.topper('topper.disco', { time: t * 2 }), x, y, wide(car) / 2 - 4, top);
      },
    },

    // All hail the frog.
    'topper.crown': {
      length: 3.2,
      step(car, t, dt, pose) {
        pose.dy = t > 0.8 && t < 2.6 ? Math.round(Math.abs(Math.sin(t * 4)) * 3) + 2 : 2 * Math.min(1, t * 3, (3.2 - t) * 3);
        if (t > 0.5 && t < 2.5 && Math.random() < dt * 26) {
          spray(car, Math.random() * (wide(car) + 40) - 20, Math.min(tall(car) - 4, 78), { vx: car.v, vy: -40, fall: 420, life: 1.1, art: Sprites.coin, front: true });
        }
      },
      under(car, t, x, y) {
        const p = brush(car, x, y);
        const run = Math.min(ease(t / 0.7), ease((3.2 - t) / 0.5));
        const w = (wide(car) + 36) * run;
        p('#8f1f2e', -18, 0, w, 3);
        p('#e8484f', -18, 1, w, 2);
        p('#ffd23f', -18, 2, w, 1);
        // A banner either side, once the carpet reaches it.
        [[-16, 0.25], [wide(car) + 9, 0.75]].forEach(([bx, when]) => {
          const h = 40 * Math.min(ease((t - when * 0.7) / 0.35), ease((3.2 - t) / 0.4));
          if (h < 3) return;
          p(Sprites.INK, bx + 3, 0, 2, h + 3);
          p('#8f1f2e', bx - 1, h - 15, 10, 16);
          p('#e8484f', bx, h - 14, 8, 14);
          p('#ffd23f', bx + 2, h - 9, 4, 3);
          p('#ffd23f', bx + 1, h - 6, 1, 2);
          p('#ffd23f', bx + 6, h - 6, 1, 2);
        });
      },
      over(car, t) {
        if (t > 0.8 && t < 2.6) car.world.tag('ALL HAIL THE FROG', car.cx, car.y + 60 * car.world.S, '#ffd23f');
      },
    },

    // Liftoff, then home by parachute.
    'exhaust.rocket': {
      length: 4,
      step(car, t, dt, pose) {
        const top = tall(car) + 14;
        const mid = wide(car) / 2;
        if (t < 0.7) {
          pose.turn = t > 0.25 ? 3 : 0;
          pose.dy = t > 0.25 ? 8 : 0;
          pose.dx = Math.random() < 0.5 ? 1 : 0;
          if (Math.random() < 0.7) spray(car, mid + (Math.random() - 0.5) * 20, 2, { vx: (Math.random() - 0.5) * 260, vy: 24, size: 3, grow: 4, life: 0.7, color: '#eeedf5', under: '#a9a7b8' });
        } else if (t < 1.7) {
          pose.turn = 3;
          pose.dy = 8 + top * ((t - 0.7) / 0.85) ** 2.2;
          for (let i = 0; i < 4; i++) spray(car, mid + (Math.random() - 0.5) * 9, pose.dy - 14, { vx: car.v + (Math.random() - 0.5) * 60, vy: -160, size: 3, grow: 2, life: 0.4, color: any(['#ffd23f', '#ff8c2e', '#e8484f', '#fff3b8']) });
        } else {
          pose.dy = top * Math.max(0, 1 - (t - 1.7) / 2.1);
          pose.dx = Math.sin(t * 3) * 5 * Math.min(1, (4 - t) * 2);
        }
      },
      over(car, t, x, y) {
        if (t > 1.7 && t < 3.85) put(car, Sprites.chute, x, y, wide(car) / 2 - 11 + car.pose.dx, car.pose.dy + car.h / car.world.S);
      },
    },

    // Ascension, briefly.
    'horn.choir': {
      length: 3.4,
      step(car, t, dt, pose) {
        pose.dy = 26 * Math.min(ease(t / 1.2), ease((3.4 - t) / 0.8)) + Math.sin(t * 5);
        if (Math.random() < dt * 9) spray(car, Math.random() * wide(car), 20 + pose.dy, { vx: car.v + (Math.random() - 0.5) * 60, vy: -25, life: 1.3, size: 2, color: '#ffffff', under: '#d5d3e0', front: true });
      },
      under(car, t, x, y) {
        const p = brush(car, x, y);
        const on = Math.min(1, t * 2, (3.4 - t) * 2);
        const h = tall(car);
        for (let i = 0; i < 4; i++) p('#fff3b8', -8 + i * 5, 0, wide(car) + 16 - i * 10, h, 0.13 * on);
        const flap = Math.floor(t * 6) % 2;
        const { g, unit } = car.world;
        for (const side of [-1, 1]) {
          const wing = Sprites.wing;
          g.save();
          g.translate(x + Math.round(wide(car) / 2 + side * (wide(car) / 2 - 9)) * unit, y - Math.round(car.pose.dy + 15 + flap * 3) * unit);
          g.scale(-side * 2, 2);
          g.globalAlpha = on;
          g.drawImage(wing, -wing.width * unit, -4 * unit, wing.width * unit, wing.height * unit);
          g.restore();
        }
      },
      over(car, t, x, y) {
        const p = brush(car, x, y);
        const top = car.pose.dy + (car.roof || car.h) / car.world.S + 4;
        const mid = wide(car) / 2;
        const glow = Math.floor(t * 6) % 2 ? '#ffd23f' : '#fff3b8';
        p(glow, mid - 5, top + 2, 11, 1);
        p(glow, mid - 5, top - 1, 11, 1);
        p(glow, mid - 7, top, 2, 2);
        p(glow, mid + 6, top, 2, 2);
      },
    },

    // Double rainbow with gold at the end of it.
    'trail.rainbow': {
      length: 3,
      step(car, t, dt, pose) {
        pose.dy = 16 * wave((t - 0.5) / 1.2);
        if (t > 0.9 && t < 2.3 && Math.random() < dt * 26) {
          const side = Math.random() < 0.5 ? -1 : 1;
          spray(car, wide(car) / 2 + side * 50, 3, { vx: car.v + (Math.random() - 0.5) * 150, vy: 160 + Math.random() * 110, fall: 560, life: 0.9, art: Sprites.coin, front: true });
        }
      },
      under(car, t, x, y) {
        const p = brush(car, x, y);
        const drawn = ease(t / 0.9);
        const erased = ease((t - 2.3) / 0.7);
        const colors = ['#e8484f', '#ff8c2e', '#ffd23f', '#4fc9a4', '#6a7fe8'];
        const lift = Math.min(1, (tall(car) - 4) / 62);
        for (const [outer, faint] of [[62, 0.4], [50, 0.95]]) {
          const list = faint < 0.5 ? [...colors].reverse() : colors;
          const n = 70;
          for (let i = Math.floor(erased * n); i < drawn * n; i++) {
            const a = Math.PI * (1 - i / n);
            list.forEach((color, band) => {
              const r = outer - band * 2;
              p(color, wide(car) / 2 + Math.cos(a) * r - 1, Math.sin(a) * r * lift, 4, 3, faint);
            });
          }
        }
      },
    },

    // One bolt, two flickers, a slightly crispy frog.
    'trail.lightning': {
      length: 2,
      step(car, t, dt, pose) {
        const hit = (t > 0.55 && t < 0.7) || (t > 1 && t < 1.12);
        pose.flash = hit ? (t < 0.62 ? '#ffffff' : '#ffd23f') : null;
        pose.dy = t > 0.55 && t < 1.2 ? 5 * wave((t - 0.55) / 0.65) : 0;
        if (hit) {
          for (let i = 0; i < 5; i++) spray(car, wide(car) / 2, 20, { vx: (Math.random() - 0.5) * 460, vy: Math.random() * 240, fall: 500, life: 0.5, color: any(['#ffd23f', '#ffffff', '#59e3ff']), front: true });
        }
        if (t > 1.1 && Math.random() < dt * 12) spray(car, Math.random() * wide(car), 18, { vx: car.v, vy: 30, size: 1, grow: 3, life: 0.8, color: '#6a6779' });
      },
      over(car, t, x, y) {
        const { unit } = car.world;
        const top = Math.min(tall(car) - 20, 66) + Math.round(24 * (1 - Math.min(ease(t / 0.35), ease((2 - t) / 0.35))));
        const cloud = Sprites.cloud;
        car.world.stamp(cloud, x + (Math.round(wide(car) / 2) - cloud.width) * unit, y - (top + cloud.height * 2) * unit, unit * 2);
        const hit = (t > 0.55 && t < 0.7) || (t > 1 && t < 1.12);
        if (!hit) return;
        const p = brush(car, x, y);
        let bx = wide(car) / 2;
        const roof = (car.roof || car.h) / car.world.S;
        for (let h = top; h > roof; h -= 5) {
          const nx = bx + (Math.floor(h / 5) % 2 ? 5 : -5);
          for (let k = 0; k < 5; k++) {
            p('#ffd23f', bx + ((nx - bx) * k) / 5 - 2, h - k, 5, 1);
            p('#ffffff', bx + ((nx - bx) * k) / 5 - 1, h - k, 3, 1);
          }
          bx = nx;
        }
      },
    },
  };
})();
