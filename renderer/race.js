// A drag race in a small panel at the bottom of the screen. Click anywhere on the panel to shift.
// Everyone times their own run, so a slow connection never costs anybody the race.
class Race {
  constructor(world, id, players, meId, { onProgress, onEnd, sound }) {
    this.world = world;
    this.id = id;
    this.meId = meId;
    this.onProgress = onProgress;
    this.onEnd = onEnd;
    this.sound = sound;
    this.phase = 'count';
    this.clock = -3; // seconds; the race starts at 0
    this.players = players.map((p) => {
      const car = new Car(world, p.look);
      car.v = 0;
      return { ...p, car, p: 0, shown: 0, ms: 0 };
    });
    this.me = this.players.find((p) => p.id === meId);
    this.engine = Race.newEngine();
    this.call = null;
    this.sendIn = 0;
  }

  // ---------- the car's engine, separate so it can be tested ----------
  static newEngine() {
    return { gear: 1, rev: 0, v: 0, p: 0, tune: 1 };
  }

  static run(e, dt) {
    e.rev = Math.min(1, e.rev + dt / (0.95 + e.gear * 0.14));
    const top = (0.015 + 0.0118 * e.gear) * e.tune * (e.rev >= 1 && e.gear < Race.GEARS ? 0.72 : 1);
    e.v += (top - e.v) * Math.min(1, dt * 1.9);
    e.p = Math.min(1, e.p + e.v * dt);
  }

  static shift(e) {
    if (e.gear >= Race.GEARS) return null;
    const [lo, hi] = Race.SWEET;
    const r = e.rev;
    let grade;
    if (r >= lo && r <= hi) grade = 'PERFECT!';
    else if (r >= lo - 0.14 && r < 1) grade = 'GOOD';
    else grade = r >= 1 ? 'TOO LATE' : 'TOO SOON';
    if (grade === 'PERFECT!') {
      e.tune *= 1.035;
      e.v *= 1.12;
    } else if (grade === 'TOO LATE') {
      e.tune *= 0.965;
      e.v *= 0.8;
    } else if (grade === 'TOO SOON') {
      // Grinds back to the start of the same gear, so mashing the button goes nowhere.
      e.v *= 0.75;
      e.rev = 0;
      return grade;
    }
    e.gear += 1;
    e.rev = 0;
    return grade;
  }

  // ---------- playing ----------
  click() {
    if (this.phase !== 'run' || this.engine.p >= 1) return;
    const grade = Race.shift(this.engine);
    if (!grade) return;
    const good = grade === 'PERFECT!' || grade === 'GOOD';
    this.call = { text: grade, until: this.clock + 0.7, color: grade === 'PERFECT!' ? '#8df0a8' : good ? '#ffffff' : '#ffb3a8' };
    this.sound(() => Sound.fx(good ? 'shift' : 'grind'));
  }

  heard(id, p, ms) {
    const player = this.players.find((x) => x.id === id);
    if (!player || player.ms) return;
    player.p = Math.max(player.p, p);
    if (ms) {
      player.ms = ms;
      player.p = 1;
    }
  }

  step(dt) {
    const was = this.clock;
    this.clock += dt;
    if (this.phase === 'count') {
      if (Math.floor(was) !== Math.floor(this.clock)) this.sound(() => Sound.fx(this.clock >= 0 ? 'go' : 'tick'));
      if (this.clock >= 0) this.phase = 'run';
    }
    if (this.phase === 'run') {
      const { me, engine } = this;
      if (me && !me.ms) {
        Race.run(engine, dt);
        me.p = engine.p;
        if (engine.p >= 1) me.ms = Math.round(this.clock * 1000);
        this.sendIn -= dt;
        if (this.sendIn <= 0 || me.ms) {
          this.sendIn = 0.12;
          this.onProgress(me.p, me.ms);
        }
      }
      for (const bot of this.players.filter((x) => x.bot && !x.ms)) {
        const k = this.clock / bot.bot; // the computer, or a friend's best run played back
        bot.p = Math.min(1, k ** 1.45);
        if (k >= 1) bot.ms = Math.round(bot.bot * 1000);
      }
      if (this.players.every((x) => x.ms) || this.clock > Race.LIMIT) this.finish();
    }
    if (this.phase === 'done' && this.clock > this.closeAt) this.onEnd();
    for (const p of this.players) {
      const before = p.shown;
      p.shown += (p.p - p.shown) * Math.min(1, dt * 10);
      p.car.spin += (p.shown - before) * 130;
    }
  }

  finish() {
    this.phase = 'done';
    this.closeAt = this.clock + 5;
    this.order = [...this.players].sort((a, b) => (a.ms || 1e9) - (b.ms || 1e9));
    if (this.me) {
      const real = this.order.filter((p) => !p.ghost); // a best time isn't here to win or lose
      this.lost = real.length > 1 && real[real.length - 1] === this.me;
      this.won = real[0] === this.me && !!this.me.ms;
      const ghost = this.order.find((p) => p.ghost);
      this.beat = ghost && this.me.ms && this.me.ms < ghost.ms ? ghost.name : null;
    }
  }

  // ---------- drawing ----------
  get box() {
    const { W, H } = this.world;
    const lane = this.players.length > 4 ? 21 : 28;
    const w = Math.min(600, W - 24);
    const h = lane * this.players.length + 52;
    return { x: Math.round((W - w) / 2), y: H - h - 4, w, h, lane };
  }

  hit(px, py) {
    const b = this.box;
    return px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h;
  }

  draw() {
    const { world, engine } = this;
    const { g, dpr } = world;
    const b = this.box;
    const u = Math.max(1, Math.round(dpr)); // one art pixel in this panel
    const px = (n) => Math.round((n * dpr) / u) * u;
    const rect = (color, x, y, w, h) => {
      g.fillStyle = color;
      g.fillRect(px(b.x + x), px(b.y + y), px(w), px(h));
    };
    const write = (str, x, y, color = '#ffffff', scale = 2, align = 0) => {
      const img = Sprites.text(str, color);
      const s = u * scale;
      g.drawImage(img, px(b.x + x) - Math.round((img.width * s * align) / u) * u, px(b.y + y), img.width * s, img.height * s);
    };

    rect(Sprites.INK, 0, 0, b.w, b.h);
    rect('#ffffff', 2, 2, b.w - 4, b.h - 4);
    rect('#45434f', 4, 4, b.w - 8, b.h - 8);

    const startX = 92;
    const endX = b.w - 72;
    this.players.forEach((p, i) => {
      const y = 6 + i * b.lane;
      if (i) for (let x = 8; x < b.w - 12; x += 18) rect('#6d6a7c', x, y - 1, 9, 2);
      write(p.name, 10, y + b.lane / 2 - (p.ghost ? 9 : 5), p.id === this.meId ? '#ffd23f' : p.ghost ? '#a9b6e8' : '#ffffff');
      if (p.ghost) write('BEST', 10, y + b.lane / 2 + 3, '#a9b6e8', 1);
      const place = this.order ? this.order.indexOf(p) + 1 : 0;
      const time = p.ms ? (p.ms / 1000).toFixed(2) : this.phase === 'done' ? 'DNF' : '';
      write(time, b.w - 10, y + b.lane / 2 - 5, place === 1 ? '#8df0a8' : '#ffffff', 2, 1);
    });
    const laneH = b.lane * this.players.length;
    for (let y = 0; y < laneH; y += 4) {
      rect('#ffffff', endX + ((y / 4) % 2) * 4, 5 + y, 4, 4);
      rect(Sprites.INK, endX + (((y / 4) + 1) % 2) * 4, 5 + y, 4, 4);
    }
    this.players.forEach((p, i) => {
      const nose = startX + 40 + (endX - startX - 40) * p.shown;
      if (p.ghost) g.globalAlpha = 0.55;
      p.car.draw({ x: px(b.x + nose - 39), ground: px(b.y + 6 + (i + 1) * b.lane - 4), unit: u });
      g.globalAlpha = 1;
    });

    // Rev bar.
    const y = laneH + 14;
    const left = 50;
    const width = b.w - left - 14;
    if (this.phase === 'done') {
      const text = !this.me ? 'RACE OVER' : this.beat ? `YOU BEAT ${this.beat}'S BEST!` : this.won ? 'YOU WIN!' : this.lost ? 'LAST PLACE GETS THE CONE' : 'NICE RUN';
      write(text, b.w / 2, y + 6, '#ffd23f', 3, 0.5);
      return;
    }
    if (this.phase === 'count') {
      write(`${Math.ceil(-this.clock)}`, 14, y + 3, '#ffd23f', 4);
      write('CLICK HERE TO SHIFT WHEN THE BAR IS GREEN', 50, y + 8, '#ffffff', b.w > 440 ? 2 : 1);
      return;
    }
    if (!this.me || this.me.ms) {
      write('WAITING FOR THE OTHERS', b.w / 2, y + 8, '#ffffff', 2, 0.5);
      return;
    }
    const topGear = engine.gear >= Race.GEARS;
    write(`${engine.gear}`, 18, y, '#ffd23f', 5);
    rect(Sprites.INK, left, y, width, 24);
    const [lo, hi] = Race.SWEET;
    const inner = width - 6;
    if (!topGear) {
      rect('#2f6f45', left + 3 + inner * lo, y + 3, inner * (hi - lo), 18);
      rect('#7a2a35', left + 3 + inner * hi, y + 3, inner * (1 - hi), 18);
    }
    const inZone = engine.rev >= lo && engine.rev <= hi;
    rect(topGear ? '#6fd3f2' : inZone ? '#8df0a8' : engine.rev >= 1 ? '#e8484f' : '#ffd23f', left + 3, y + 6, inner * engine.rev, 12);
    if (topGear) write('TOP GEAR', b.w / 2, y + 7, Sprites.INK, 2, 0.5);
    if (this.call && this.clock < this.call.until) {
      const img = Sprites.label(this.call.text, this.call.color);
      const s = u * 2;
      g.drawImage(img, px(b.x + b.w / 2) - img.width * u, px(b.y + 8), img.width * s, img.height * s);
    }
  }
}
Race.GEARS = 6;
Race.SWEET = [0.78, 0.92];
Race.LIMIT = 30;
