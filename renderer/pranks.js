// The bigger pranks: a pie, a tow hook, a shrink ray and a mud bomb (drawn in mud.js). The app of whoever gets pranked runs it, and says so
// along with the car's position, so everybody sees the same thing. Peels are in game.js, hats in thief.js.
class Pranks {
  constructor({ world, mine, friends, busy, quiet, sound, mud, tell }) {
    Object.assign(this, { world, mine, friends, busy, quiet, sound, mud, tell });
    this.pie = null; // cream all over your car: { until, shaken }
    this.hook = null; // someone's towing you: { by, name, until }
    this.tinyUntil = 0;
    this.safe = {}; // kind -> until when it can't happen to you again
    this.shots = []; // pies, hooks and rays on their way: { kind, from, to, t }
    this.at = null;
  }

  // ---------- being pranked ----------
  // `mailed` ones waited for you, so they always work.
  hit(kind, who, mailed = false) {
    const { world, mine } = this;
    const { time } = world;
    if (this.busy() || (!mailed && time < (this.safe[kind] || 0)) || (kind === 'tow' && mine.lifted)) return;
    this.safe[kind] = time + Pranks.LASTS[kind] + 20;
    this.launch(kind, this.friends.get(who.id), mine, () => {
      if (kind === 'pie') {
        this.pie = { until: world.time + Pranks.LASTS.pie, shaken: 0 };
        mine.say(`${who.name} PIED YOU! PICK ME UP AND SHAKE!`, 6, '#ffb3a8');
        this.splat(mine, 26);
        mine.sagV += 20;
      } else if (kind === 'tow') {
        this.hook = { by: who.id, name: who.name, until: world.time + Pranks.LASTS.tow };
        mine.say(`${who.name} IS TOWING YOU!`, 3, '#ffb3a8');
      } else if (kind === 'mud') {
        mine.say(`${who.name} MUDDIED YOUR SCREEN! WIPE IT WITH YOUR MOUSE!`, 7, '#ffb3a8');
        this.tell('muddy');
        this.mud.start((wiped, seconds) => {
          mine.say(wiped ? `ALL CLEAN IN ${seconds} SECONDS!` : 'IT SLID OFF', 3, '#8df0a8');
          this.sound(() => Sound.pop());
          this.tell('wiped');
        });
      } else {
        this.tinyUntil = world.time + Pranks.LASTS.shrink;
        mine.say(`${who.name} SHRANK YOU!`, 4, '#ffb3a8');
        mine.move = mine.pose = null;
      }
      this.show();
      this.sound(() => (kind === 'shrink' ? Sound.boing() : kind === 'mud' ? Sound.splat() : Sound.shift(false)));
    });
  }

  // What the others get told about your car.
  show() {
    const { mine } = this;
    mine.goo = !!this.pie;
    mine.tiny = this.world.time < this.tinyUntil;
    mine.tow = this.hook && this.hook.by;
  }

  clear() {
    this.pie = this.hook = null;
    this.tinyUntil = 0;
    this.mud.stop();
    this.show();
  }

  // While you're on the hook: the speed that keeps you right behind them.
  pull() {
    const car = this.hook && this.friends.get(this.hook.by);
    if (!car) return null;
    const { ring, S } = this.world;
    let gap = car.x - this.mine.w - 13 * S - this.mine.x;
    gap -= Math.round(gap / ring) * ring;
    return clamp(gap * 3.5 + car.v, -650, 900);
  }

  splat(car, n) {
    this.world.burst(car.cx, car.y + car.h * 0.6, n, () => ({
      vx: (Math.random() - 0.5) * 420, vy: 60 + Math.random() * 220, fall: 700, life: 0.9, size: 1 + Math.round(Math.random() * 2),
      color: any(['#fff6e6', '#ffffff', '#f0dcb8', '#fff6e6', '#e8484f']), front: true,
    }));
  }

  step(dt) {
    const { world, mine, pie, hook } = this;
    if ((pie || hook || this.tinyUntil || this.mud.on) && this.quiet()) this.clear();
    if (this.mud.on) {
      if (this.busy()) this.mud.stop();
      else if (mine.lifted) this.mud.wipe(mine.cx, world.H - mine.y - mine.h / 2, 'car'); // it makes a fine sponge
      this.mud.step(dt);
    }
    if (pie) {
      const moved = mine.lifted && this.at ? Math.hypot(mine.x - this.at.x, mine.y - this.at.y) : 0;
      pie.shaken += moved;
      if (moved > 3 && Math.random() < 0.5) this.splat(mine, 2);
      if (pie.shaken > Pranks.SHAKE || world.time > pie.until) {
        this.pie = null;
        this.splat(mine, 40);
        mine.say(pie.shaken > Pranks.SHAKE ? 'ALL CLEAN!' : 'IT DRIED AND FELL OFF', 2, '#8df0a8');
        this.sound(() => Sound.pop());
        this.show();
      }
    }
    this.at = { x: mine.x, y: mine.y };
    if (hook) {
      const car = this.friends.get(hook.by);
      const lost = !car || !car.target || car.target.away || car.target.visit || this.busy();
      if (lost || mine.lifted || world.time > hook.until) {
        this.hook = null;
        this.show();
        if (mine.lifted) mine.say('BROKE FREE!', 1.6, '#8df0a8');
        else if (!lost) {
          // The rope lets go and off you fly.
          mine.v = 760;
          mine.hop(430);
          mine.hat.loose = true;
          mine.say('SLINGSHOT!', 1.6, '#ffd23f');
          this.sound(() => Sound.boing());
        }
      }
    }
    if (this.tinyUntil && world.time > this.tinyUntil) {
      this.tinyUntil = 0;
      this.show();
      mine.say('BIG AGAIN!', 2, '#8df0a8');
      this.sound(() => Sound.boing());
    }
    for (const s of this.shots) {
      s.t += dt / Pranks.FLIGHT[s.kind];
      if (s.t >= 1 && s.landed) s.landed();
    }
    this.shots = this.shots.filter((s) => s.t < 1);
  }

  // ---------- drawing ----------
  launch(kind, from, to, landed = null) {
    const seen = (car) => car && !car.hidden && (car === this.mine || (car.target && !car.target.away));
    if (seen(from) && seen(to)) this.shots.push({ kind, from, to, landed, t: 0 });
    else if (landed) landed();
  }

  drawShots() {
    const { world } = this;
    const { g, unit, S } = world;
    const ground = world.cv.height;
    for (const { kind, from, to, t } of this.shots) {
      const [ax, ay] = [from.cx, from.y + from.h * 0.7];
      const [bx, by] = [to.cx, to.y + to.h * 0.55];
      const x = ax + (bx - ax) * t;
      const y = ay + (by - ay) * t + Math.sin(t * Math.PI) * (kind === 'shrink' ? 0 : 34 * S);
      if (kind === 'shrink') {
        // Rings that get smaller as they go.
        for (let i = 0; i < 5; i++) {
          const k = t * 1.4 - i * 0.1;
          if (k < 0 || k > 1) continue;
          const n = Math.max(2, Math.round(9 - k * 7));
          const [rx, ry] = [world.snap(ax + (bx - ax) * k), ground - world.snap(ay + (by - ay) * k)];
          g.fillStyle = i % 2 ? '#8df0a8' : '#59e3ff';
          g.fillRect(rx - unit, ry - n * unit, 2 * unit, unit);
          g.fillRect(rx - unit, ry + n * unit, 2 * unit, unit);
          g.fillRect(rx - 2 * unit, ry - (n - 1) * unit, unit, (2 * n - 1) * unit);
          g.fillRect(rx + unit, ry - (n - 1) * unit, unit, (2 * n - 1) * unit);
        }
      } else {
        const img = { pie: Pranks.PIE, tow: Pranks.HOOK, mud: Pranks.BOMB }[kind];
        world.tipped(img, world.snap(x) - Math.round(img.width / 2) * unit, ground - world.snap(y) - img.height * unit, unit, Math.sin(t * 14) * 0.4);
        if (kind === 'tow') this.rope(ax, ay, x, y);
      }
    }
  }

  // The rope between a towed car and whoever has it. Under the cars.
  drawRopes(me) {
    const { S } = this.world;
    for (const car of [this.mine, ...this.friends.values()]) {
      const by = car.tow && (car.tow === me ? this.mine : this.friends.get(car.tow));
      if (!by || by === car || car.hidden || by.hidden) continue;
      this.rope(car.x + car.w - 3 * S, car.y + 7 * S, by.x + 3 * S, by.y + 7 * S);
    }
  }

  rope(ax, ay, bx, by) {
    const { world } = this;
    const { g, unit, W, S } = world;
    const far = Math.abs(bx - ax);
    if (far > W * 0.6) return; // one of them is about to come round again
    const n = Math.max(2, Math.ceil(far / S));
    const sag = clamp(9 - far / (20 * S), 0, 5) * S;
    for (const [color, off] of [[Sprites.INK, 0], ['#d9a566', 1]]) {
      g.fillStyle = color;
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        const x = world.snap(ax + (bx - ax) * k);
        const y = world.cv.height - world.snap(Math.max(S, ay + (by - ay) * k - Math.sin(k * Math.PI) * sag));
        g.fillRect(x, y + (off - 1) * unit, unit, (off ? 1 : 3) * unit);
      }
    }
  }

  // Cream over a car w by h art pixels, in three splats. Kept per size.
  static cream(w, h, faceX) {
    return Sprites.tools.remember(`cream${w},${h},${faceX}`, () => {
      const c = Sprites.canvas(w + 2, h + 8);
      const px = Sprites.tools.painter(c);
      const splats = [[Math.round(w * 0.24), h * 0.42, 5.4], [faceX, h * 0.3, 5], [Math.round(w * 0.8), h * 0.56, 4.4]];
      splats.forEach(([cx, cy, r], n) => {
        for (let y = 0; y < c.height; y++) {
          for (let x = 0; x < c.width; x++) {
            const a = Math.atan2(y - cy, x - cx);
            const d = Math.hypot(x - cx, (y - cy) * 1.15);
            if (d < r + Math.sin(a * 5 + n * 2) * 1.1) px(d < r * 0.45 && y < cy ? '#ffffff' : y > cy + r * 0.4 ? '#f0dcb8' : '#fff6e6', x, y);
          }
        }
        // Drips.
        for (const [dx, len] of [[-3, 5], [0, 7 - n], [3, 4 + n]]) px('#f0dcb8', Math.round(cx + dx), Math.round(cy + r * 0.6), 1, len);
      });
      px('#e8484f', faceX - 1, Math.max(0, Math.round(h * 0.3) - 4), 3, 3);
      px('#ff9a8f', faceX - 1, Math.max(0, Math.round(h * 0.3) - 4));
      return Sprites.tools.edged(c);
    });
  }
}
Pranks.KINDS = ['pie', 'tow', 'shrink', 'mud'];
Pranks.LASTS = { pie: 90, tow: 8, shrink: 60, mud: 100 }; // seconds; mud is gone sooner, but once every two minutes is plenty
Pranks.FLIGHT = { pie: 0.65, tow: 0.5, shrink: 0.5, mud: 0.7 };
Pranks.GAP = 8; // seconds before you can do the same one again
Pranks.SHAKE = 800; // pixels of shaking to get a pie off
Pranks.PIE = Sprites.tools.edged(Sprites.rows('...rr....', '..wwww...', '.wwwwwww.', 'wwewwewww', 'ttttttttt', '.TTTTTTT.', '..TTTTT..'));
Pranks.HOOK = Sprites.tools.edged(Sprites.rows('.ss..', '.ss..', '.SS..', '..S..', 's..S.', 'S..S.', '.SS..'));
Pranks.BOMB = Sprites.tools.edged(Sprites.rows('...nnn...', '.nnnnnnn.', '.nTTnnnn.', 'nnTnnnnnn', 'nnnnnnnnn', 'nnnnnnnnn', '.nnnnnnn.', '.nnnnnnn.', '...nnn...'));
