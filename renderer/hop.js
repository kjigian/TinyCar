// Frog Hop. The drivers get out and stand in the road, and everyone's cars come the other way. Click to hop,
// hold to hop higher, click in the air to drop. Whoever is out drives their own car at the ones still in.
//
// Each computer judges only its own hopper, so a slow connection can make a friend look a bit late but
// never costs anybody the round. The rules are in shared/hoprules.js.
class Hop {
  constructor(world, id, players, meId, { seed, best, rivals, tell, sound, onRound, onEnd }) {
    Object.assign(this, { world, id, meId, tell, sound, onRound, onEnd });
    this.best = best || 0;
    this.rivals = (rivals || []).sort((a, b) => a.score - b.score); // friends' best scores, to pass on the way
    this.round = 0;
    this.wins = new Map();
    this.king = null; // won the last round
    this.everyone = players; // { id, name, look }
    this.begin(seed, players.map((p) => p.id));
  }

  begin(seed, who) {
    this.round += 1;
    this.seed = seed;
    this.course = new HopRules.Course(seed);
    // Places in line, the same on every screen but different each round.
    const next = HopRules.random(seed + 5);
    const order = this.everyone.filter((p) => who.includes(p.id)).sort((a, b) => (a.id < b.id ? -1 : 1)).map((p) => [next(), p]).sort((a, b) => a[0] - b[0]);
    this.players = order.map(([, p], i) => ({ ...p, slot: i, body: HopRules.newBody(), score: 0, out: false, heard: 0, squash: 0, car: this.carFor(p) }));
    this.me = this.players.find((p) => p.id === this.meId);
    this.phase = 'count';
    this.clock = this.round === 1 ? -3.4 : -1.9;
    this.bits = [];
    this.calls = [];
    this.again = new Set();
    this.sendIn = 0;
    this.nextCar = 0;
    this.asked = false;
    this.shake = 0;
    this.k = 0; // the next thing I have to clear
    this.closest = 99;
  }

  get solo() {
    return this.everyone.length < 2;
  }

  // Their car without its hat, so what you see is what you have to clear.
  carFor({ look }) {
    const { world } = this;
    return new Car(world, { ...look, topper: null, trail: null, horn: null, scene: null });
  }

  // The cars nobody you know is driving.
  stranger(n) {
    if (!Hop.pool) Hop.pool = Object.values(Items.ITEMS).filter((i) => i.slot === 'body' && !i.style && !i.season && ['starter', 'common', 'uncommon'].includes(i.rarity)).map((i) => i.id);
    this.cast = this.cast || new Map();
    const body = Hop.pool[Math.floor(n * Hop.pool.length)];
    if (!this.cast.has(body)) {
      const look = { ...Items.STARTER, body, driver: Items.DRIVERS[Math.floor(n * 997) % Items.DRIVERS.length].id };
      this.cast.set(body, this.carFor({ look }));
    }
    return this.cast.get(body);
  }

  // ---------- playing ----------
  click(x, y) {
    const at = this.inside(x, y);
    if (at.x > Hop.W - 15 && at.y > Hop.H - 13) return this.quit();
    if (this.phase === 'done') return this.clock - this.doneAt > 0.45 && this.more();
    if (!this.me || this.phase !== 'run') return undefined;
    if (this.me.out) return this.sendCar(at.y > Hop.H * 0.52 ? 'fly' : 'car');
    const what = HopRules.press(this.me.body);
    if (what === 'hop') this.hopped(this.me);
    else if (what === 'slam') this.sound(() => Sound.fx('drop'));
    return this.report();
  }

  release() {
    if (this.phase !== 'run' || !this.me || this.me.out || !this.me.body.hold) return;
    HopRules.release(this.me.body);
    this.report();
  }

  hopped(p) {
    p.squash = 0;
    this.puff(this.xOf(p), 3);
    if (p === this.me) this.sound(() => Sound.fx('hop'));
  }

  report(extra = {}) {
    if (this.solo || !this.me) return;
    const { body, score, out } = this.me;
    this.sendIn = 0.25;
    this.tell({ t: 'hop-at', y: body.y, vy: body.vy, hold: body.hold, score, out, ...extra });
  }

  // Your turn to be the traffic: takes over the next car nobody can see yet.
  sendCar(kind) {
    if (this.solo || this.clock < this.nextCar || !this.players.some((p) => !p.out)) return;
    let k = this.k;
    while (this.screenX(this.course.get(k)) < Hop.W + HopRules.speedAt(this.clock) * 0.35 || this.course.get(k).by) k += 1;
    if (!this.course.take(k, this.meId, kind)) return;
    this.nextCar = this.clock + 2.2;
    this.tell({ t: 'hop-car', k, kind });
    this.call(kind === 'fly' ? 'SENT IT HIGH' : 'SENT IT LOW', '#ffd23f');
    this.sound(() => Sound.fx('sent'));
  }

  more() {
    if (this.again.has(this.meId)) return;
    this.again.add(this.meId);
    if (this.solo) return this.begin(Hop.seed(), [this.meId]);
    this.tell({ t: 'hop-again' });
    this.sound(() => Sound.fx('tick'));
  }

  quit() {
    if (this.me && !this.me.out && this.phase !== 'done') {
      this.me.out = true;
      this.report();
    }
    this.onEnd();
  }

  crash() {
    const { me } = this;
    me.out = true;
    me.outAt = this.clock;
    this.tumble(me);
    this.shake = 0.3;
    this.nextCar = this.clock + 0.9;
    this.sound(() => Sound.fx('splat'));
    this.report();
  }

  tumble(p) {
    p.fall = { x: this.xOf(p), y: p.body.y, vx: -70, vy: 230, turn: 0, age: 0 };
    this.puff(this.xOf(p), 10, '#ffd23f');
  }

  // ---------- what the others say ----------
  heard(id, msg) {
    const p = this.players.find((x) => x.id === id);
    if (msg.t === 'hop-again') this.again.add(id);
    else if (msg.t === 'hop-go') {
      // Two people may call the next round at once; everyone goes with the lower id.
      const newer = msg.round > this.round || (msg.round === this.round && this.phase === 'count' && this.caller && id < this.caller);
      if (!newer) return;
      if (!msg.who.includes(this.meId)) return void this.onEnd();
      this.round = msg.round - 1;
      this.begin(msg.seed, msg.who);
      this.caller = id;
    } else if (!p) return;
    else if (msg.t === 'hop-car') {
      const item = this.course.get(msg.k);
      if (p.out && this.screenX(item) > Hop.W - 12) this.course.take(msg.k, id, msg.kind);
    } else if (msg.t === 'hop-at' && !p.out) {
      p.heard = this.clock;
      p.score = Math.max(p.score, msg.score);
      const up = !p.body.air && msg.y + msg.vy > 5;
      Object.assign(p.body, { y: msg.y, vy: msg.vy, hold: msg.hold, air: msg.y > 0 || msg.vy > 0 });
      if (up) this.hopped(p);
      if (msg.out) {
        p.out = true;
        this.tumble(p);
        if (this.phase === 'run') this.call(`${p.name} IS OUT`, '#ffb3a8');
        this.sound(() => Sound.fx('splat', 0.5));
      }
    }
  }

  // Somebody left the convoy.
  left(id) {
    this.everyone = this.everyone.filter((p) => p.id !== id);
    this.again.delete(id);
    const p = this.players.find((x) => x.id === id);
    if (p && !p.out) p.out = true;
  }

  // ---------- time ----------
  screenX(item) {
    return Hop.FRONT + item.d - HopRules.distanceAt(this.clock);
  }
  xOf(p) {
    return Hop.FRONT - p.slot * HopRules.SLOT;
  }

  step(dt) {
    const was = this.clock;
    this.clock += dt;
    this.shake = Math.max(0, this.shake - dt);
    if (this.phase === 'count') {
      if (Math.floor(was) !== Math.floor(this.clock)) this.sound(() => Sound.fx(this.clock >= 0 ? 'go' : 'tick'));
      if (this.clock >= 0) {
        this.phase = 'run';
        for (const p of this.players) p.heard = this.clock;
      }
    }
    if (this.phase === 'run') this.play(dt);
    if (this.phase === 'done') this.wait();
    for (const p of this.players) {
      p.squash = Math.max(0, p.squash - dt);
      if (!p.fall) continue;
      const f = p.fall;
      f.age += dt;
      f.vy -= 620 * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.turn += dt * 11;
    }
    for (const b of this.bits) {
      b.age += dt;
      b.vy -= 260 * dt;
      b.x += b.vx * dt;
      b.y = Math.max(0, b.y + b.vy * dt);
    }
    this.bits = this.bits.filter((b) => b.age < b.life);
  }

  play(dt) {
    const { me } = this;
    for (const p of this.players) {
      if (p === me || p.out) continue;
      // Their hops carry on here between messages.
      if (HopRules.run(p.body, dt) === 'land') p.squash = 0.1;
      if (this.clock - p.heard > 4) p.out = true;
    }
    if (me && !me.out) {
      const start = this.clock - dt;
      const steps = Math.max(1, Math.ceil(dt * 120));
      for (let i = 1; i <= steps && !me.out; i++) this.tick(dt / steps, start + (dt * i) / steps);
      this.sendIn -= dt;
      if (this.sendIn <= 0) this.report();
    }
    const alive = this.players.filter((p) => !p.out);
    const top = Math.max(0, ...this.players.filter((p) => p.out).map((p) => p.score));
    // The last one in still has to beat the score to beat.
    if (!alive.length || (!this.solo && alive.length === 1 && alive[0].score > top)) this.finish();
  }

  tick(dt, clock) {
    const { me } = this;
    const { body } = me;
    const did = HopRules.run(body, dt);
    if (did === 'land') {
      me.squash = 0.1;
      this.puff(this.xOf(me), 2);
    } else if (did === 'hop') this.hopped(me);
    for (let k = this.k; k < this.k + 2; k++) {
      const item = this.course.get(k);
      const x = item.d - HopRules.distanceAt(clock) + me.slot * HopRules.SLOT;
      const { low, high } = HopRules.KINDS[item.kind];
      if (x < 2 && x + item.w > -2) this.closest = Math.min(this.closest, body.y >= high ? body.y - high : low > 0 && body.y + 9 <= low ? 20 : 99);
      const hit = HopRules.touch(body, item, x);
      if (hit === 'hit') return this.crash();
      if (hit === 'bounce') {
        HopRules.bounce(body);
        this.call('BOING!', '#8df0a8');
        this.puff(this.xOf(me), 6, '#ffffff', body.y);
        this.sound(() => Sound.fx('boing'));
        this.report();
      }
      if (k === this.k && HopRules.passed(item, x)) {
        this.k += 1;
        me.score += 1;
        if (this.closest < 3) this.call('CLOSE!', '#ffffff');
        this.closest = 99;
        if (me.score % 10 === 0) {
          this.call(`${me.score}!`, '#ffd23f');
          this.sound(() => Sound.fx('ten'));
        }
        for (const r of this.rivals) if (me.score === r.score + 1) this.call(`PAST ${r.name}'S BEST!`, '#8df0a8');
        if (me.score === this.best + 1 && this.best > 4) this.call('NEW BEST!', '#8df0a8');
      }
    }
    return undefined;
  }

  finish() {
    this.phase = 'done';
    this.doneAt = this.clock;
    this.calls = [];
    if (this.me && !this.me.out) this.report(); // so everyone sees the same winning score
    this.order = [...this.players].sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1));
    const top = this.order[0].score;
    const winners = this.order.filter((p) => p.score === top);
    const low = this.order[this.order.length - 1];
    this.tie = winners.length > 1;
    this.king = this.solo || this.tie ? null : winners[0].id;
    if (this.king) this.wins.set(this.king, (this.wins.get(this.king) || 0) + 1);
    if (!this.me) return;
    const { score } = this.me;
    this.record = score > this.best;
    this.best = Math.max(this.best, score);
    const won = this.king === this.meId;
    this.onRound({ score, won, first: !this.solo && this.order.filter((p) => p.score === low.score).length === 1 && low === this.me });
    if (won || (this.solo && this.record && score > 4)) this.sound(() => Sound.fx('epic'));
  }

  // Next round as soon as everyone has clicked, or with whoever has after a few seconds.
  wait() {
    const since = this.clock - this.doneAt;
    if (!this.again.has(this.meId)) return since > (this.solo ? 9 : 13) && this.onEnd();
    const here = this.everyone.map((p) => p.id);
    const all = here.every((id) => this.again.has(id));
    if (!all && since < 8) return undefined;
    const who = here.filter((id) => this.again.has(id)).sort();
    // The first in line starts it. If they've gone quiet, the next one does.
    const turn = who.indexOf(this.meId);
    if (since < 8 + turn && !(all && turn === 0) && !(all && since > (this.allAt = this.allAt || since) + turn)) return undefined;
    this.allAt = 0;
    const seed = Hop.seed();
    this.everyone = this.everyone.filter((p) => who.includes(p.id));
    this.tell({ t: 'hop-go', round: this.round + 1, seed, who });
    this.begin(seed, who);
    this.caller = this.meId;
    return undefined;
  }

  call(text, color) {
    this.calls = [...this.calls.filter((c) => this.clock - c.at < 1.1), { text, color, at: this.clock }].slice(-3);
  }

  puff(x, n, color = '#eeedf5', y = 0) {
    for (let i = 0; i < n; i++) this.bits.push({ x: x + (Math.random() - 0.5) * 6, y, vx: (Math.random() - 0.5) * 70 - 20, vy: 20 + Math.random() * 60, age: 0, life: 0.35 + Math.random() * 0.3, color });
  }

  // ---------- drawing ----------
  get unit() { // screen pixels to one art pixel
    const { world } = this;
    return Math.max(1, Math.min(Math.round(3 * world.dpr), Math.floor(((world.W - 16) * world.dpr) / (Hop.W + 4))));
  }
  get box() {
    const { world, unit } = this;
    const [w, h] = [((Hop.W + 4) * unit) / world.dpr, ((Hop.H + 4) * unit) / world.dpr];
    return { x: Math.round((world.W - w) / 2), y: world.H - h - 3, w, h };
  }
  inside(px, py) {
    const b = this.box;
    const k = this.world.dpr / this.unit;
    return { x: (px - b.x) * k - 2, y: Hop.H - ((py - b.y) * k - 2) };
  }
  hit(px, py) {
    const b = this.box;
    return px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h;
  }

  draw() {
    const { world } = this;
    const { g, dpr } = world;
    const s = this.unit;
    const b = this.box;
    const left = Math.round(b.x * dpr);
    const top = world.cv.height - Math.round((world.H - b.y) * dpr);
    const jolt = this.shake ? Math.round(Math.sin(this.clock * 90) * this.shake * 8) * s : 0;
    g.save();
    g.fillStyle = Sprites.INK;
    g.fillRect(left, top, (Hop.W + 4) * s, (Hop.H + 4) * s);
    g.fillStyle = '#ffffff';
    g.fillRect(left + s, top + s, (Hop.W + 2) * s, (Hop.H + 2) * s);
    const [ox, oy] = [left + 2 * s, top + 2 * s];
    g.beginPath();
    g.rect(ox, oy, Hop.W * s, Hop.H * s);
    g.clip();
    // Everything below counts from the bottom left corner, in art pixels.
    const rect = (color, x, y, w, h, alpha = 1) => {
      g.globalAlpha = alpha;
      g.fillStyle = color;
      g.fillRect(ox + Math.round(x) * s + jolt, oy + (Hop.H - Math.round(y) - Math.round(h)) * s, Math.round(w) * s, Math.round(h) * s);
      g.globalAlpha = 1;
    };
    const art = (img, x, y, k = 1) => g.drawImage(img, ox + Math.round(x) * s + jolt, oy + (Hop.H - Math.round(y)) * s - img.height * k * s, img.width * k * s, img.height * k * s);
    const tag = (text, cx, y, bg, k = 1) => {
      const img = Sprites.label(text, bg);
      art(img, clamp(cx - (img.width * k) / 2, 1, Hop.W - img.width * k - 1), y, k);
    };
    this.scenery(rect);
    this.traffic(art, tag, { g, s, ox, oy, jolt });
    for (const b2 of this.bits) rect(b2.color, b2.x, Hop.ROAD + b2.y, 2, 2, 1 - b2.age / b2.life);
    for (const p of [...this.players].sort((x, y) => y.slot - x.slot)) this.hopper(p, rect, { g, s, ox, oy, jolt });
    this.words(rect, art, tag);
    g.restore();
    g.imageSmoothingEnabled = false;
  }

  // The day goes by as you last longer.
  scenery(rect) {
    const d = HopRules.distanceAt(Math.max(0, this.clock));
    const at = Math.min(Hop.SKIES.length - 1.001, d / 3400);
    const [a, b] = [Hop.SKIES[Math.floor(at)], Hop.SKIES[Math.floor(at) + 1]];
    const k = clamp((at % 1) * 4 - 3, 0, 1); // holds, then changes over
    const mix = (i) => Hop.blend(a[i], b[i], k);
    for (let i = 0; i < 4; i++) rect(mix(i), 0, Hop.H - ((i + 1) * Hop.H) / 4, Hop.W, Hop.H / 4 + 1);
    const night = Math.floor(at) + k > 1.5;
    if (night) for (let i = 0; i < 26; i++) rect('#ffffff', (i * 53) % Hop.W, 40 + ((i * 29) % 38), 1, 1, 0.4 + 0.6 * Math.abs(Math.sin(this.clock * 2 + i)));
    rect(night ? '#fff3b8' : '#ffd23f', 236, 56, 11, 11);
    rect(night ? '#fff3b8' : '#ffd23f', 234, 58, 15, 7);
    for (let x = 0; x < Hop.W; x += 2) {
      const far = x + d * 0.12;
      const near = x + d * 0.35;
      rect(mix(4), x, Hop.ROAD, 2, 14 + Math.sin(far * 0.03) * 7 + Math.sin(far * 0.071) * 4);
      rect(mix(5), x, Hop.ROAD, 2, 5 + Math.abs(Math.sin(near * 0.09)) * 4 + Math.sin(near * 0.31));
    }
    rect('#45434f', 0, 0, Hop.W, Hop.ROAD);
    rect('#6d6a7c', 0, Hop.ROAD - 1, Hop.W, 1);
    for (let x = -(d % 24); x < Hop.W; x += 24) rect('#ffe9b0', x, 3, 12, 1);
  }

  traffic(art, tag, { g, s, ox, oy, jolt }) {
    const drive = (car, cx, up) => {
      car.spin = -this.clock * 14;
      const img = car.picture();
      const k = img.k || 1;
      const { width: w } = car.body.front;
      const tall = car.h / this.world.S;
      const fit = Math.min(1, 46 / w, 23 / tall);
      // They're coming the other way, so everything is mirrored.
      g.save();
      g.translate(ox + Math.round(cx) * s + jolt, oy + (Hop.H - Hop.ROAD - Math.round(up)) * s);
      g.scale(-fit * s / k, (fit * s) / k);
      g.imageSmoothingEnabled = k > 1 || fit < 1;
      g.drawImage(img, -(Car.PAD + w / 2) * k, -(Car.PAD_H - 4) * k);
      g.restore();
      g.imageSmoothingEnabled = false;
    };
    for (let k = Math.max(0, this.k - 4); k < this.k + 9; k++) {
      const item = this.course.get(k);
      const x = this.screenX(item);
      if (x > Hop.W + 30 || x + item.w < -30) continue;
      if (item.kind === 'cone') {
        art(Sprites.post, x + 4, Hop.ROAD, 1);
        art(Hop.cone(), x, Hop.ROAD);
        continue;
      }
      const boss = item.by && this.players.find((p) => p.id === item.by);
      const car = boss ? boss.car : this.stranger(item.look);
      if (boss && !item.honked && x < Hop.W + 6) {
        item.honked = true;
        this.sound(() => Sound.horn(boss.look.horn, 0.5));
      }
      const bob = item.kind === 'fly' ? Math.round(Math.sin(this.clock * 9 + k) * 1.2) : 0;
      const up = item.kind === 'fly' ? 24 + bob : 0;
      if (item.kind === 'long') {
        drive(car, x + 20, 0);
        drive(this.stranger((item.look * 7) % 1), x + 62, 0);
      } else {
        if (up) {
          const flap = Math.floor(this.clock * 11 + k) % 2;
          const wing = Sprites.wing;
          for (const side of [6, 26]) art(wing, x + side, Hop.ROAD + up + (flap ? 15 : 11));
        }
        drive(car, x + 20, up);
      }
      if (boss && x > 70) tag(boss.name, x + 20, Hop.ROAD + up + 25, '#ffd23f');
    }
  }

  hopper(p, rect, { g, s, ox, oy, jolt }) {
    const fall = p.fall;
    if (p.out && (!fall || fall.y < -30)) return;
    const { body } = p;
    const x = fall ? fall.x : this.xOf(p);
    const y = fall ? fall.y : body.y;
    const mood = fall || (body.air && body.vy < -200) ? 'scared' : (this.clock + p.slot) % 3.1 < 0.12 ? 'blink' : 'ok';
    const { img } = Drivers.pixel(p.look.driver, 1, mood);
    const color = Hop.skin(p.look.driver);
    const low = p.squash > 0 ? 1 : 0;
    const stretch = body.air && !fall ? 1 : 0;
    const waiting = !body.air && !fall && this.phase !== 'done' ? Math.floor(this.clock * 5 + p.slot) % 2 : 0;
    g.save();
    g.translate(ox + Math.round(x) * s + jolt, oy + (Hop.H - Hop.ROAD - Math.round(y)) * s);
    if (fall) {
      g.translate(0, -5 * s);
      g.rotate((Math.floor(fall.turn) % 4) * (Math.PI / 2));
      g.translate(0, 5 * s);
    } else {
      // Its shadow stays on the road.
      g.fillStyle = 'rgba(20, 16, 34, 0.35)';
      const w = Math.max(4, 11 - Math.round(y / 6));
      g.fillRect(-Math.floor(w / 2) * s, Math.round(y) * s, w * s, s);
    }
    const dot = (c, dx, dy, w, h) => {
      g.fillStyle = c;
      g.fillRect(dx * s, -(dy + h) * s, w * s, h * s);
    };
    const lift = 3 - low + stretch;
    for (const side of [-4, 1]) { // legs
      dot(Sprites.INK, side - 1, 0, 5, lift);
      dot(color, side, stretch ? 0 : 1, 3, lift);
    }
    const [hx, hy] = [-Math.floor(img.width / 2), lift + waiting - low];
    const line = Hop.outline(p.look.driver, mood, img);
    g.drawImage(line, (hx - 1) * s, -(hy + img.height + 1) * s, line.width * s, line.height * s);
    if (this.king === p.id && !fall) {
      const c = hy + img.height;
      for (const [dx, h] of [[-4, 4], [-1, 5], [2, 4]]) {
        dot(Sprites.INK, dx - 1, c - 1, 5, h + 1);
        dot('#ffd23f', dx, c, 3, h - 1);
      }
      dot('#ffd23f', -4, c, 9, 2);
    }
    g.restore();
    if (p === this.me && !p.out && !this.solo && this.phase !== 'done') {
      const bob = Math.floor(this.clock * 4) % 2;
      const at = Hop.ROAD + y + hy + img.height + 5 + bob + (this.king === p.id ? 6 : 0);
      rect(Sprites.INK, x - 3, at, 7, 4);
      rect('#ffd23f', x - 2, at + 1, 5, 2);
      rect('#ffd23f', x, at - 1, 1, 2);
    }
  }

  words(rect, art, tag) {
    const { me, clock, phase } = this;
    const write = (text, x, y, k = 1, align = 0, color = '#ffffff') => {
      const w = Sprites.text(text).width * k;
      const at = Math.round(x - w * align);
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, 1], [0, -1], [1, -1], [-1, -1], [1, 1], [-1, 1]]) art(Sprites.text(text, Sprites.INK), at + dx, y + dy, k);
      art(Sprites.text(text, color), at, y, k);
    };
    const mid = Hop.W / 2;
    // The way out.
    rect(Sprites.INK, Hop.W - 11, Hop.H - 11, 9, 9);
    write('X', Hop.W - 8, Hop.H - 9, 1, 0, '#ffffff');
    if (phase !== 'count' && me) write(`${me.score}`, 5, Hop.H - 14, 2, 0, '#ffffff');
    if (phase !== 'count' && this.best) write(`BEST ${this.best}`, 5, Hop.H - 22);
    const ahead = phase === 'run' && me && !me.out && this.rivals.find((r) => r.score >= me.score);
    if (ahead) write(`${ahead.name} ${ahead.score}`, 5, Hop.H - 30, 1, 0, '#a9b6e8');
    if (!this.solo && phase === 'run') {
      const n = this.players.filter((p) => !p.out).length;
      write(`${n} LEFT`, Hop.W - 16, Hop.H - 9, 1, 1);
    }
    if (phase === 'count') {
      write('FROG HOP', mid, Hop.H - 18, 2, 0.5, '#8df0a8');
      const left = Math.ceil(-clock);
      if (left <= 3) write(`${left}`, mid, 34, 4, 0.5, '#ffd23f');
      (this.round === 1 ? ['CLICK TO HOP', 'HOLD TO HOP HIGHER', 'CLICK IN THE AIR TO DROP'] : ['READY?']).forEach((line, i) => write(line, 226, 46 - i * 8, 1, 0.5));
      // Who's standing where.
      if (!this.solo) for (const p of this.players) tag(p.name, this.xOf(p), Hop.ROAD + 14 + (p.slot % 3) * 12, p === me ? '#ffd23f' : '#ffffff');
      return;
    }
    this.calls.filter((c) => clock - c.at < 1.1).forEach((c, i) => {
      const age = clock - c.at;
      write(c.text, mid, 44 + i * 14 + Math.min(5, age * 20), i === 0 && c.text.length < 11 ? 2 : 1, 0.5, c.color);
    });
    if (phase === 'run') {
      if (!me || !me.out || this.solo) return;
      const ready = clock >= this.nextCar;
      write(ready ? 'YOU ARE THE TRAFFIC NOW' : 'GETTING YOUR CAR READY', mid, Hop.H - 9, 1, 0.5, ready ? '#ffd23f' : '#c3c9d8');
      if (ready) {
        write('CLICK UP HERE TO FLY IT', mid + 62, 56, 1, 0.5);
        write('CLICK DOWN HERE TO DRIVE IT', mid + 62, 28, 1, 0.5);
      }
      return;
    }
    // Between rounds.
    const since = clock - this.doneAt;
    if (since < 0.35) return;
    rect(Sprites.INK, 40, 11, Hop.W - 80, Hop.H - 15, 0.9);
    const title = this.solo ? (this.record && me.score > 4 ? 'NEW BEST!' : me.score >= this.best - 2 && me.score > 4 ? 'SO CLOSE!' : 'SPLAT') : this.tie ? "IT'S A TIE" : this.king === this.meId ? 'YOU WIN!' : `${(this.order[0] || {}).name} WINS!`;
    write(title, mid, Hop.H - 18, 2, 0.5, '#ffd23f');
    if (this.solo) {
      write(`${me.score} ${me.score === 1 ? 'CAR' : 'CARS'}`, mid, 40, 2, 0.5);
      write(`YOUR BEST IS ${this.best}`, mid, 30, 1, 0.5, '#c3c9d8');
    } else {
      const two = this.order.length > 4;
      this.order.forEach((p, i) => {
        const x = two ? (i % 2 ? 158 : 56) : 96;
        const y = Hop.H - 28 - (two ? Math.floor(i / 2) : i) * 8;
        const wins = this.wins.get(p.id) || 0;
        write(p.name, x, y, 1, 0, p === me ? '#ffd23f' : '#ffffff');
        write(`${p.score}`, x + 58, y, 1, 1, '#8df0a8');
        write(wins === 1 ? '1 WIN' : `${wins} WINS`, x + 88, y, 1, 1, '#c3c9d8');
        if (this.again.has(p.id)) rect('#8df0a8', x - 6, y + 1, 3, 3);
      });
    }
    const waiting = this.again.has(this.meId);
    const names = this.everyone.filter((p) => !this.again.has(p.id)).map((p) => p.name);
    const text = !waiting ? 'CLICK TO GO AGAIN' : names.length === 1 ? `WAITING FOR ${names[0]}` : `WAITING FOR ${names.length} MORE`;
    if (waiting || Math.floor(clock * 3) % 3) write(text, mid, 15, waiting ? 1 : 2, 0.5, waiting ? '#c3c9d8' : '#8df0a8');
  }

  // ---------- small pictures ----------
  static seed() {
    return Math.floor(Math.random() * 2 ** 31);
  }
  static blend(a, b, k) {
    const hex = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
    return `#${[0, 1, 2].map((i) => Math.round(hex(a, i) + (hex(b, i) - hex(a, i)) * k).toString(16).padStart(2, '0')).join('')}`;
  }
  static cone() {
    Hop.coneArt = Hop.coneArt || Sprites.rows('....kkk....', '....kok....', '...kooOk...', '...kwwwk...', '..kwwwwwk..', '..koooOOk..', '.koooooOOk.', '.kkkkkkkkk.', 'koooooooOOk', 'kkkkkkkkkkk');
    return Hop.coneArt;
  }
  // The colour of a driver's legs: whatever colour most of its face is.
  static skin(who) {
    Hop.skins = Hop.skins || {};
    if (!Hop.skins[who]) {
      const { img } = Drivers.pixel(who, 1, 'ok');
      const { data } = img.getContext('2d').getImageData(0, 0, img.width, img.height);
      const seen = {};
      for (let i = 0; i < data.length; i += 4) if (data[i + 3]) seen[`rgb(${data[i]}, ${data[i + 1]}, ${data[i + 2]})`] = (seen[`rgb(${data[i]}, ${data[i + 1]}, ${data[i + 2]})`] || 0) + 1;
      [[Hop.skins[who]]] = Object.entries(seen).sort((a, b) => b[1] - a[1]);
    }
    return Hop.skins[who];
  }
  static outline(who, mood, img) {
    Hop.lines = Hop.lines || {};
    const key = who + mood;
    if (!Hop.lines[key]) {
      const c = Sprites.canvas(img.width + 2, img.height + 2);
      c.getContext('2d').drawImage(img, 1, 1);
      Sprites.tools.outlineAround(c);
      Hop.lines[key] = c;
    }
    return Hop.lines[key];
  }
}
Hop.W = 300;
Hop.H = 82;
Hop.ROAD = 8;
Hop.FRONT = 112; // the first in line; the others stand behind
// Four bands of sky, the hills and the hedge: day, sunset, night, and whatever comes after that.
Hop.SKIES = [
  ['#6fb8ea', '#8fd0ec', '#a9ddf5', '#dcf4fc', '#7cc68a', '#4f9a4a'],
  ['#8a63d2', '#e07ab0', '#ff9a6b', '#ffd98a', '#a8566a', '#6a3a4f'],
  ['#141735', '#1d2350', '#2a3268', '#3f4a86', '#232a4f', '#171b38'],
  ['#2a0f3f', '#5a1f6a', '#a8327a', '#ff6b8a', '#3f1a4f', '#1f0f2e'],
  ['#0a1f2e', '#0f3f4a', '#1f7a6a', '#6ff0b8', '#123a3f', '#0a2328'],
];
