// The road, the particles on it, and the Car class. Used by the desktop strip and the garage.
// Distances are CSS pixels, heights are measured up from the road, and `S` is how many
// CSS pixels one art pixel covers.
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const CONFETTI = ['#e8484f', '#ffd23f', '#4fc9a4', '#3f7fd6', '#f48fb8', '#ffffff'];
const any = (list) => list[Math.floor(Math.random() * list.length)];

class World {
  constructor(cv) {
    this.cv = cv;
    this.g = cv.getContext('2d');
    this.S = 3;
    this.dpr = 1;
    this.anySize = false; // draw a little too big and let the page shrink it, so S can be anything
    this.W = 0;
    this.H = 0;
    this.time = 0;
    this.pointer = { x: -999, y: -999 };
    this.bits = [];
    this.skin = null;
    this.sky = 0; // how high the car can go while the tall window is open, in place of H
    this.sets = true; // art-style skins bring their own scenery
  }

  resize() {
    this.dpr = window.devicePixelRatio || 1;
    // An art pixel has to be a whole number of screen pixels, or some come out fatter than others. In between,
    // everything is drawn at the next whole size up and the canvas is shown smaller, which looks even.
    if (this.anySize) this.dpr = Math.max(1, Math.ceil(this.S * this.dpr - 0.02)) / this.S;
    this.W = this.cv.clientWidth;
    this.H = this.cv.clientHeight;
    this.cv.width = Math.round(this.W * this.dpr);
    this.cv.height = Math.round(this.H * this.dpr);
  }

  // The road is a loop slightly wider than the screen, so cars leave fully before returning.
  get margin() {
    return 44 * this.S + 40;
  }
  get ring() {
    return this.W + 30 + this.margin;
  }

  // Art always lands on whole art pixels, which keeps it crisp at any display scale.
  get unit() {
    return Math.max(1, Math.round(this.S * this.dpr));
  }
  snap(n) {
    return Math.round((n * this.dpr) / this.unit) * this.unit;
  }

  // Anything let go or drawn in here belongs to this car, so it's made of the same stuff.
  dressed(car, draw) {
    this.skin = (car.body.hd && car.body.style) || null;
    draw();
    this.skin = null;
  }

  emit(bit) {
    if (this.bits.length < 800) {
      this.bits.push({ vx: 0, vy: 0, fall: 0, grow: 0, size: 1, life: 0.6, age: 0, alpha: 1, skin: this.skin, ...bit });
    }
  }

  burst(x, y, n, make) {
    for (let i = 0; i < n; i++) this.emit({ x, y, ...make(i) });
  }

  confetti(x, y, n = 26) {
    this.burst(x, y, n, () => ({
      vx: (Math.random() - 0.5) * 420,
      vy: 180 + Math.random() * 280,
      fall: 620,
      life: 0.9 + Math.random() * 0.6,
      color: any(CONFETTI),
      front: true,
    }));
  }

  step(dt) {
    this.time += dt;
    for (const b of this.bits) {
      b.age += dt;
      b.vy -= b.fall * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.y < 0 && b.fall) {
        b.y = 0;
        b.vy *= -0.3;
        b.vx *= 0.6;
      }
    }
    this.bits = this.bits.filter((b) => b.age < b.life);
  }

  clear() {
    this.g.imageSmoothingEnabled = false;
    this.g.clearRect(0, 0, this.cv.width, this.cv.height);
  }

  drawBits(front) {
    const { g, unit } = this;
    const ground = this.cv.height;
    for (const b of this.bits) {
      if (!!b.front !== front) continue;
      const k = b.age / b.life;
      g.globalAlpha = b.alpha * Math.min(1, (1 - k) * 1.6);
      const x = this.snap(b.x);
      const y = ground - this.snap(b.y);
      if (b.flip) b.art = b.flip[Math.floor(b.age * 9) % b.flip.length]; // flapping
      if (b.art && !b.art.k && b.skin && b.art.width * b.art.height < 900) { // made of whatever the car it came off is made of
        Match.stamp(g, b.art, b.skin, x, y - b.art.height * unit, unit, 'bit');
        continue;
      }
      if (b.art) {
        // Smooth art comes with its own sharpness, k; pixel art is one pixel to the art pixel.
        const s = unit / (b.art.k || 1);
        g.imageSmoothingEnabled = !!b.art.k;
        g.drawImage(b.art, x, y - b.art.height * s, b.art.width * s, b.art.height * s);
        g.imageSmoothingEnabled = false;
        continue;
      }
      const n = Math.max(1, Math.round(b.size + k * b.grow));
      if (b.skin) {
        Match.speck(g, b.skin, x + (n * unit) / 2, y - ((b.ring ? n + 2 : n) * unit) / 2, (Math.max(1, b.size + k * b.grow) * unit) / 2, b.color, b.ring);
        continue;
      }
      if (b.ring) {
        g.fillStyle = b.color;
        g.fillRect(x + unit, y - (n + 2) * unit, n * unit, unit);
        g.fillRect(x + unit, y - unit, n * unit, unit);
        g.fillRect(x, y - (n + 1) * unit, unit, n * unit);
        g.fillRect(x + (n + 1) * unit, y - (n + 1) * unit, unit, n * unit);
        g.fillStyle = '#ffffff';
        g.fillRect(x + unit, y - (n + 1) * unit, unit, unit);
      } else {
        g.fillStyle = b.color;
        g.fillRect(x, y - n * unit, n * unit, n * unit);
        if (b.under && n > 1) {
          g.fillStyle = b.under;
          g.fillRect(x, y - unit, n * unit, unit);
        }
      }
    }
    g.globalAlpha = 1;
  }

  // `style`: made of clay, stone or whatever else the car is, instead of pixels.
  stamp(img, x, y, unit = this.unit, style = this.skin, slot = 'bit') {
    if (style) return Match.stamp(this.g, img, style, x, y, unit, slot);
    return this.g.drawImage(img, x, y, img.width * unit, img.height * unit);
  }

  // Tipped by sliding columns instead of turning, so the pixels stay square.
  tipped(img, x, y, unit, rock, style = null, slot = '') {
    if (style) {
      const { g } = this;
      g.save();
      g.translate(x + (img.width / 2) * unit, y + img.height * unit);
      g.rotate(rock);
      this.stamp(img, (-img.width / 2) * unit, -img.height * unit, unit, style, slot);
      return g.restore();
    }
    const slide = (c) => Math.round((c - img.width / 2) * rock);
    for (let from = 0, c = 1; c <= img.width; c++) {
      if (c < img.width && slide(c) === slide(from)) continue;
      this.g.drawImage(img, from, 0, c - from, img.height, x + from * unit, y + slide(from) * unit, (c - from) * unit, img.height * unit);
      from = c;
    }
    return undefined;
  }

  // A tag centred over a point given in CSS pixels, kept on screen.
  tag(str, cx, height, bg, fg) {
    const img = Sprites.label(str, bg, fg);
    const { unit, cv } = this;
    const x = clamp(
      this.snap(cx) - Math.round(img.width / 2) * unit, 0, Math.max(0, cv.width - img.width * unit)
    );
    const y = Math.max(0, cv.height - this.snap(height) - img.height * unit);
    this.stamp(img, x, y);
  }
}

class Car {
  constructor(world, look) {
    this.world = world;
    this.x = 60;
    this.y = 0;
    this.v = 45;
    this.vy = 0;
    this.gas = 0;
    this.spin = 0;
    this.driven = 0; // px, for scenery
    this.run = 0; // speed added up over time, for Sprites.pace
    this.tilt = 0; // art pixels the nose is raised
    this.sag = 0; // suspension offset, art pixels
    this.sagV = 0;
    this.airborne = false;
    this.lifted = false; // someone is holding it
    this.slip = 0;
    this.hats = []; // stolen ones, stacked on its own
    this.goo = false; // hit by a pie
    this.tiny = false; // hit by the shrink ray
    this.small = 1; // how big it is drawn
    this.tow = null; // who's towing it
    this.incoming = 0; // how many of those are still in the air
    this.hat = { up: 0, v: 0, peak: 0, plop: 0, y: 0, speed: 0, loose: false }; // `up` is how far it is off the roof, in art pixels
    this.shaken = 0;
    this.bags = 3;
    this.bagTimer = 0;
    this.cone = false;
    this.napping = false;
    this.note = null;
    this.duckUntil = 0;
    this.debt = { smoke: 0, trail: 0, crumb: 0 };
    this.move = null; // signature move in progress: { id, t }
    this.pose = null; // where the move puts the car, relative to where it really is
    this.past = []; // recent positions, for Time Echo
    this.setLook(look);
  }

  setLook(look) {
    this.look = Items.cleanLook(look);
    this.combos = new Set(Items.combosFor(this.look));
    this.body = Styles.BODIES[this.look.body] || Sprites.body(this.look.body);
    this.wheel = Sprites.wheel(this.look.wheels);
    this.scene = Styles.BODIES[this.look.scene] || null;
    // Small habits of the everyday parts, if they have any.
    this.habit = Object.fromEntries(['body', 'wheels', 'topper', 'exhaust', 'trail'].map((slot) => [slot, Parts[slot][this.look[slot]] || {}]));
    // Parts drawn in an art style: wheels, topper, exhaust and trail each name theirs, or null.
    this.kit = Object.fromEntries(['wheels', 'topper', 'exhaust', 'trail'].map((slot) => [slot, Styles.kitOf(this.look[slot])]));
    this.fits = {};
    this.bags = 3;
    this.past = [];
    if (this.move && !Items.worn(this.look).includes(this.move.id)) this.cutMove();
  }

  // Where the roof item goes on this car. The cone goes wherever a hat would.
  fitted(id = this.cone ? 'topper.party' : this.look.topper) {
    if (!id) return { x: this.body.top[0], y: this.body.top[1], rack: null };
    if (!this.fits[id]) {
      const art = id === 'topper.eyes' ? null : Styles.kitOf(id) ? Fit.outlineOf(Styles.KITS[Styles.kitOf(id)]) : Sprites.topper(id, { time: 0, bags: 3, shaken: false, speed: 0, v: 0 });
      this.fits[id] = Fit.place(this.world, this.body, this.body.id || this.look.body, id, art);
    }
    return this.fits[id];
  }
  get top() {
    const { x, y } = this.fitted();
    return [x, y - Math.round(this.hat.up)];
  }

  // Drop or throw the car and whatever's on the roof is left behind in the air. It falls slower than the
  // car, so it hangs above the driver's head, then comes down onto it. Worked out from the car's height
  // alone, so it looks the same on a friend's screen.
  hatFlight(dt) {
    const { hat, world } = this;
    const speed = (this.y - hat.y) / Math.max(dt, 0.001);
    hat.y = this.y;
    hat.speed += (speed - hat.speed) * Math.min(1, dt * 30);
    hat.plop = Math.max(0, hat.plop - dt);
    if (this.lifted) hat.loose = true;
    // Things that hold the car up stay in the driver's hands, and lights are tied to their poles.
    const stays = !this.cone && !this.hats.length && (this.look.topper === 'topper.propeller' || this.habit.topper.floaty || this.look.topper === 'topper.stringlights');
    if (!hat.loose || stays || this.pose) {
      hat.up = hat.v = hat.peak = 0;
      hat.loose = this.lifted;
      return;
    }
    const down = this.y > 0 ? Math.max(0, -hat.speed) : 0;
    if (!hat.up && !hat.v && down < 90) {
      if (this.y <= 0 && !this.airborne && !this.lifted) hat.loose = false;
      return;
    }
    hat.v = Math.max(-230, hat.v - 700 * dt);
    hat.up = Math.min(24, hat.up + ((down + hat.v) * dt) / world.S);
    hat.peak = Math.max(hat.peak, hat.up);
    if (hat.up > 0) return;
    hat.up = 0;
    // Onto the head, with a squash and one little bounce.
    if (hat.peak > 5) hat.plop = 0.13;
    hat.v = hat.peak > 9 ? 95 : 0;
    hat.peak = 0;
  }

  // Epic and legendary parts being worn. Honking plays their moves in turn.
  get bigParts() {
    return Items.worn(this.look).filter((id) => Items.isBig(id));
  }

  // Mid-way through a legendary move, which needs the car to hold still.
  get onStage() {
    return !!this.move && Items.isLegendary(this.move.id);
  }

  // Stops the show early, sound and all.
  cutMove() {
    if (this.move && this.hush) this.hush();
    this.move = this.pose = this.hush = null;
  }

  startMove(id) {
    if (!Items.isBig(id) || !Moves[id] || this.move) return false;
    this.move = { id, t: 0 };
    return true;
  }

  // Tractors and the like puff from a stack on the hood, but anything bigger than a pipe goes on the back.
  get pipe() {
    return this.body.stack && this.look.exhaust === 'exhaust.stock' ? this.body.stack : this.body.pipe;
  }

  get w() {
    return this.body.front.width * this.world.S;
  }
  get h() {
    return (this.body.front.height + this.wheel.r - (this.body.low || 0)) * this.world.S;
  }
  get cx() {
    return this.x + this.w / 2;
  }
  get speed() {
    return clamp((Math.abs(this.v) - 45) / 340, 0, 1);
  }

  pace(calm, wild) {
    return Sprites.pace({ time: this.world.time, run: this.run }, calm, wild);
  }

  say(text, seconds = 1, bg = '#ffffff', fg = Sprites.INK) {
    this.note = { text, bg, fg, until: this.world.time + seconds };
  }

  hop(speed) {
    this.vy = speed;
    this.airborne = true;
  }

  // ---------- driving (your own car only) ----------
  drive(dt, target) {
    const { world, look } = this;
    const before = this.v;
    this.slip = Math.max(0, this.slip - dt);

    if (this.lifted) {
      this.v = 0;
      this.tilt += (-3 - this.tilt) * Math.min(1, dt * 10);
      return null;
    }

    if (this.airborne) {
      this.vy -= 1800 * dt;
      if (look.topper === 'topper.propeller' && !this.cone) this.vy = Math.max(this.vy, -110);
      if (this.habit.topper.floaty && !this.cone) this.vy = Math.max(this.vy, this.habit.topper.floaty);
      this.x += this.v * dt;
      this.y += this.vy * dt;
      this.tilt += (clamp(this.vy * 0.008, -4, 4) - this.tilt) * Math.min(1, dt * 12);
      const ceiling = (world.sky || world.H) - this.h;
      if (this.y > ceiling) {
        this.y = ceiling;
        this.vy = Math.min(0, this.vy);
      }
      if (this.y <= 0) this.land(-this.vy);
      return null;
    }

    const banana = look.body === 'body.banana';
    const grip = (target > this.v ? 2.2 : 1.5) * (banana ? 0.45 : this.habit.body.grip || 1);
    this.v += ((this.slip ? 25 : target) - this.v) * Math.min(1, dt * grip);
    if (Math.abs(this.v) < 0.5 && target === 0) this.v = 0;
    this.x += this.v * dt;
    const accel = (this.v - before) / dt;
    const lean = this.slip ? Math.sin(world.time * 22) * 4 : clamp(accel * 0.012, -2, 3);
    this.tilt += (lean - this.tilt) * Math.min(1, dt * (this.slip ? 25 : 9));

    if (look.body === 'body.sneaker' && this.gas > 0.35 && Math.random() < dt * 1.4) this.hop(150);
    if (this.combos.has('slip') && this.v > 70 && Math.random() < dt * 1.5) this.hop(130 + this.v * 0.3);
    if (look.exhaust === 'exhaust.rocket' && this.gas > 0.45 && Math.random() < dt / 5) return 'backfire';
    return null;
  }

  land(impact) {
    const { world, look } = this;
    this.y = 0;
    this.squash(impact);
    const keep = this.habit.wheels.bounce ? this.habit.wheels.bounce : look.wheels === 'wheels.ball' ? 0.72 : look.body === 'body.box' ? 0.15 : 0.35;
    if (impact > (look.wheels === 'wheels.ball' || this.habit.wheels.bounce ? 120 : 260)) {
      this.vy = impact * keep;
    } else {
      this.vy = 0;
      this.airborne = false;
    }
    if (impact > 1150) { // from a long way up
      this.thud();
      this.say(any(['OOF!', 'STUCK IT!', 'AGAIN!', 'OW.', 'WHEEE!']), 1.2, '#ffd23f');
    }
    if (impact > 260) {
      world.burst(this.cx, 2, 6, (i) => ({
        vx: (i % 2 ? 1 : -1) * (40 + i * 16), vy: 20, size: 2, grow: 1, life: 0.45, color: '#eeedf5', under: '#a9a7b8',
      }));
    }
  }

  // ---------- parts reacting (every car on screen) ----------
  thud() {
    this.world.burst(this.cx, 2, 22, (i) => ({
      vx: (i % 2 ? 1 : -1) * (60 + i * 22), vy: 30 + Math.random() * 130, fall: 260, size: 2 + (i % 3), grow: 3, life: 0.8, color: '#eeedf5', under: '#a9a7b8',
    }));
  }

  squash(impact) {
    const soft = { 'body.box': 1.8, 'body.couch': 1.4 }[this.look.body] || this.habit.body.soft || 1;
    this.sagV += clamp(impact * 0.045 * soft, 0, 34 * soft);
    this.shaken = Math.max(this.shaken, clamp(impact / 300, 0, 1.5));
    if (this.look.body === 'body.bathtub') this.splash(clamp(Math.round(impact / 45), 2, 12));
    if (impact > 330) this.loseBag();
  }

  splash(n) {
    this.world.burst(this.cx, this.y + this.h - 4 * this.world.S, n, () => ({
      vx: this.v * 0.5 + (Math.random() - 0.5) * 200, vy: 90 + Math.random() * 130, fall: 700,
      life: 0.7, color: any(['#8fd0ec', '#bfe6f7', '#ffffff']), front: true,
    }));
  }

  loseBag() {
    if (this.look.topper !== 'topper.luggage' || !this.bags || this.cone) return;
    this.bags -= 1;
    this.bagTimer = 9;
    this.world.emit({
      x: this.x + 4 * this.world.S, y: this.y + this.h, vx: this.v * 0.3 - 60, vy: 210, fall: 800,
      life: 2.6, art: Sprites.suitcases[this.bags], front: true,
    });
  }

  backfire(mine) {
    const { world, body, combos } = this;
    const px = this.x + this.pipe[0] * world.S;
    const py = this.y + (this.h / world.S - this.pipe[1]) * world.S;
    const big = combos.has('space');
    world.burst(px, py - 2 * world.S, big ? 34 : 16, () => ({
      vx: -90 - Math.random() * 260, vy: (Math.random() - (big ? 0.8 : 0.4)) * 130, size: 2, grow: 2,
      life: 0.35 + Math.random() * 0.35, color: any(['#ffd23f', '#ff8c2e', '#e8484f']),
    }));
    this.say('BANG!', 0.7, '#ffd23f');
    if (!mine) return;
    this.v += 300;
    this.hop(combos.has('brick') ? 520 : combos.has('copter') ? 480 : big ? 440 : 120);
  }

  react(dt) {
    const { world, look, wheel, debt } = this;
    const { S } = world;
    const v = Math.abs(this.v);
    this.driven += this.lifted ? 0 : this.v * dt;
    this.run += this.speed * dt;
    const onRoad = !this.airborne && !this.lifted && this.y < 3;
    this.spin += this.lifted ? dt * 9 : (this.v / (S * (wheel.r + 0.5))) * dt;
    this.shaken = this.lifted ? 1 : Math.max(0, this.shaken - dt);

    // Jolts from the road, more often the faster it goes.
    const rough = look.wheels === 'wheels.hover' ? 0 : look.wheels === 'wheels.monster' ? 0.4 : look.body === 'body.couch' ? 0.15 : look.body === 'body.cart' ? 2.5 : this.habit.body.rough || 1;
    if (onRoad && v > 5 && Math.random() < dt * rough * (0.3 + v / 90)) {
      this.sagV += 5;
      if (look.body === 'body.bathtub') this.splash(2);
      if (this.combos.has('airport') && Math.random() < 0.25) this.loseBag();
    }
    this.sagV += (-this.sag * 260 - this.sagV * 16) * dt;
    this.sag = clamp(this.sag + this.sagV * dt, -1, look.body === 'body.box' ? 5 : look.body === 'body.couch' ? 3 : 2);

    if (this.bags < 3 && (this.bagTimer -= dt) <= 0) {
      this.bags += 1;
      this.bagTimer = 3;
    }

    this.hatFlight(dt);
    const size = this.tiny ? Math.max(1, Math.floor(world.unit / 2)) / world.unit : 1;
    this.small = Math.abs(size - this.small) < 0.02 ? size : this.small + (size - this.small) * Math.min(1, dt * 9);
    if (this.small < 0.95) return this.stepMove(dt); // too small to make a mess
    world.dressed(this, () => this.smoke(dt, v));
    if (onRoad) this.wheelBits(dt, v);
    if (this.habit.body.tick && !this.lifted) this.habit.body.tick(this, dt, v);
    if (look.topper === 'topper.disco' && !this.cone && v > 110 && Math.random() < dt * 9) {
      world.emit({
        x: this.x + this.top[0] * S + (Math.random() - 0.5) * 70, y: this.y + this.h + Math.random() * 40,
        life: 0.4, art: Sprites.star, front: true,
      });
    }
    if (!this.cone) this.topperBits(dt);
    for (const id of Items.worn(this.look)) if (Moves.always[id]) Moves.always[id](this, dt);
    if (this.combos.has('solar') && Math.random() < dt * 5) {
      world.emit({ x: this.x + (Math.random() * 1.6 - 0.3) * this.w, y: this.y + Math.random() * this.h * 1.6, vx: this.v * 0.8, life: 0.8, art: Sprites.star });
    }
    if (!this.lifted) world.dressed(this, () => this.leaveTrail(dt, v, onRoad));

    this.past.push({ x: this.x, y: this.y, t: world.time });
    while (this.past.length > 1 && world.time - this.past[0].t > 1.2) this.past.shift();
    if (this.past.length > 1 && Math.abs(this.past[this.past.length - 2].x - this.x) > world.ring / 2) this.past = [];
    return this.stepMove(dt);
  }

  stepMove(dt) {
    if (this.move) {
      const move = Moves[this.move.id];
      this.pose = { dx: 0, dy: 0, turn: 0, scale: 1, sx: 1, sy: 1, spin: 0, hidden: false, flash: null };
      if (this.move.t === 0 && move.start) move.start(this);
      this.move.t += dt;
      if (this.move.t >= move.length) this.move = this.pose = null;
      else move.step(this, this.move.t, dt, this.pose);
    }
  }

  wheelBits(dt, v) {
    const { world, look, debt } = this;
    const own = this.habit.wheels;
    if (own.gap) {
      debt.crumb += (v / own.gap) * dt;
      while (debt.crumb >= 1) {
        debt.crumb -= 1;
        const bit = own.bit ? own.bit() : { y: 2, vy: 50, fall: 500, life: 1.1, color: any(own.colors) };
        world.emit({ x: this.x + Math.random() * this.w, vx: -20, ...bit });
      }
      return;
    }
    const kind = {
      'wheels.donut': ['#a5672f', '#f48fb8', '#ffd23f'], 'wheels.cookie': ['#d9a05b', '#4a2c17', '#d9a05b'],
      'wheels.saw': ['#ffd23f', '#ffffff', '#ff8c2e'], 'wheels.vinyl': true,
    }[look.wheels];
    if (!kind) return;
    const saw = look.wheels === 'wheels.saw';
    const music = look.wheels === 'wheels.vinyl';
    if (saw && v < 90) return;
    debt.crumb += (v / (saw ? 16 : music ? 170 : 90)) * dt;
    while (debt.crumb >= 1) {
      debt.crumb -= 1;
      const x = this.x + (saw ? this.body.axles[Math.random() < 0.5 ? 0 : 1] * world.S : Math.random() * this.w);
      if (music) world.emit({ x, y: this.y + this.h * 0.7, vx: this.v * 0.4, vy: 45, life: 1.1, art: Sprites.music, front: true });
      else if (saw) world.emit({ x, y: 1, vx: -this.v * 0.6 - Math.random() * 90, vy: 60 + Math.random() * 110, fall: 600, life: 0.45, color: any(kind) });
      else world.emit({ x, y: 2, vx: -20, vy: 50, fall: 500, life: 1.1, color: any(kind) });
    }
  }

  topperBits(dt) {
    const { world, look, body } = this;
    const { S } = world;
    const x = this.x + this.top[0] * S;
    const y = this.y + (this.h / S - this.top[1]) * S;
    if (this.habit.topper.tick) this.habit.topper.tick(this, dt, x, y);
    if (look.topper === 'topper.campfire' && Math.random() < dt * (this.combos.has('cozy') ? 12 : 5)) {
      world.emit({ x: x + (Math.random() - 0.5) * 8 * S, y: y + 9 * S, vx: this.v * 0.4 - 10, vy: 50 + Math.random() * 40, life: 0.9, color: any(['#ffd23f', '#ff8c2e', '#e8484f']), front: true });
    }
    if (look.topper === 'topper.cloud') {
      if (Math.random() < dt * 22) {
        world.emit({ x: x + (Math.random() - 0.5) * 14 * S, y: y + 7 * S, vx: this.v * 0.9, vy: -120, fall: 200, life: 0.35, color: any(['#6fb8ea', '#a9ddf5']), front: true });
      }
      if (this.combos.has('storm') && Math.random() < dt * 0.9) {
        world.emit({ x: x + (Math.random() - 0.5) * 10 * S, y: y + 1 * S, vx: this.v, life: 0.2, art: Sprites.bolt, front: true });
      }
    }
  }

  smoke(dt, v) {
    const { world, look, debt, body } = this;
    const { S } = world;
    if (this.lifted || v < 5) return;
    const x = this.x + this.pipe[0] * S;
    const y = this.y + (this.h / S - this.pipe[1] - 1) * S;
    const own = this.habit.exhaust;
    const rate = own.rate ? (own.rate[0] + this.speed * own.rate[1]) * (this.combos.has('winter') || this.combos.has('dusty') ? 3 : 1) : {
      'exhaust.stock': 1.2 + this.speed * 12,
      'exhaust.bubbles': (1.5 + this.speed * 7) * (this.combos.has('spa') ? 3 : 1),
      'exhaust.stack': 1.6 + this.speed * 6,
      'exhaust.confetti': 1 + this.speed * 5,
      'exhaust.rocket': 5 + this.speed * 26,
      'exhaust.kettle': 3 + this.speed * 9,
      'exhaust.toaster': (0.35 + this.speed * 1.6) * (this.combos.has('toast') ? 3 : 1),
      'exhaust.popcorn': (1.5 + this.speed * 9) * (this.combos.has('movie') ? 3 : 1),
      'exhaust.blackhole': 9 + this.speed * 10,
    }[look.exhaust] || 1.2 + this.speed * 12;
    debt.smoke += rate * dt;
    while (debt.smoke >= 1) {
      debt.smoke -= 1;
      if (own.emit) {
        own.emit(this, x, y, S);
        continue;
      }
      const back = this.v * 0.25;
      switch (look.exhaust) {
        case 'exhaust.bubbles': {
          const spa = this.combos.has('spa') && Math.random() < 0.7;
          world.emit({
            x: spa ? this.x + Math.random() * this.w : x - 8 * S, y: spa ? this.y + this.h - 3 * S : y,
            vx: back - 10 + Math.random() * 20, vy: 30 + Math.random() * 40, size: 1 + Math.random() * 2, life: 1.3,
            ring: true, color: '#7cc7ea', front: spa,
          });
          break;
        }
        case 'exhaust.kettle':
          world.emit({ x: x - 9 * S, y: y + 3 * S, vx: back - 34, vy: 34, size: 1, grow: 3, life: 0.8, alpha: 0.8, color: '#ffffff', under: '#d5d3e0' });
          break;
        case 'exhaust.toaster':
          world.emit({ x: x - 8 * S, y: y + 4 * S, vx: back - 50, vy: 260, fall: 640, life: 1.5, art: Sprites.toast, front: true });
          break;
        case 'exhaust.popcorn':
          world.emit({ x: x - 5 * S, y: y + 4 * S, vx: back - 60 + Math.random() * (this.combos.has('movie') ? 260 : 80), vy: 130 + Math.random() * 130, fall: 620, life: 1.3, art: Sprites.pop, front: true });
          break;
        case 'exhaust.blackhole': {
          // Specks fall inward from all around.
          const a = Math.random() * Math.PI * 2;
          const d = (12 + Math.random() * 10) * S;
          world.emit({ x: x - 5 * S + Math.cos(a) * d, y: Math.max(2, y + Math.sin(a) * d), vx: this.v - (Math.cos(a) * d) / 0.5, vy: -(Math.sin(a) * d) / 0.5, life: 0.45, color: any(['#f7a8ff', '#8a63d2', '#ffffff', '#59e3ff']), front: true });
          break;
        }
        case 'exhaust.stack':
          world.emit({ x: x - 4 * S, y: y + 7 * S, vx: back - 20, vy: 45, size: 2, grow: 4, life: 1, color: '#d5d3e0', under: '#8b899c' });
          break;
        case 'exhaust.confetti':
          world.emit({ x: x - 6 * S, y, vx: back - 60, vy: 40 + Math.random() * 60, fall: 300, life: 0.8, color: any(CONFETTI) });
          break;
        case 'exhaust.rocket':
          world.emit({ x: x - 9 * S, y: y + (Math.random() - 0.5) * 3 * S, vx: back - 90, vy: 0, size: 2, grow: -1, life: 0.25, color: any(['#ffd23f', '#ff8c2e', '#e8484f']) });
          break;
        default:
          if (this.kit.exhaust) {
            // Smoke in an art style. The picture has a wide empty border.
            world.emit({ x: x - 15 * S, y: y - 13 * S, vx: back - 30, vy: 22 + Math.random() * 18, life: 0.9, art: Styles.puff(this.kit.exhaust, world.unit) });
            break;
          }
          world.emit({ x: x - 3 * S, y, vx: back - 30, vy: 16 + Math.random() * 16, size: 1 + this.speed, grow: 2, life: 0.7, alpha: 0.85, color: '#eeedf5', under: '#a9a7b8' });
      }
    }
  }

  leaveTrail(dt, v, onRoad) {
    const { world, look, debt } = this;
    const { S } = world;
    if (look.trail === 'trail.none' || v < 5) return;
    const kit = this.kit.trail && Styles.KITS[this.kit.trail].trail;
    const gap = { 'trail.rainbow': 2, 'trail.stars': 14, 'trail.feet': 11, 'trail.flames': 4, 'trail.petals': 16, 'trail.fireflies': 18, 'trail.paint': 2, 'trail.lightning': 6, 'trail.leaves': this.combos.has('lawn') ? 3 : 10, 'trail.echo': 1e6 }[look.trail];
    const own = this.habit.trail;
    const every = (kit ? kit.gap : own.gap || gap) * S;
    debt.trail += v * dt;
    while (debt.trail >= every) {
      debt.trail -= every;
      const x = this.x + 3 * S - debt.trail * Math.sign(this.v);
      if (own.gap) {
        const bit = (!own.road || onRoad) && own.emit && own.emit(this, x);
        if (bit) world.emit(look.trail === 'trail.glitch' ? { ...bit, skin: null } : bit); // that one's meant to be broken pixels
        continue;
      }
      if (kit) {
        // Whatever lies on the road stays there; the rest can be in the air.
        if (v > (kit.min || 0) && (onRoad || kit.high)) world.emit(Styles.trailBit(this.kit.trail, world, x, kit.high ? this.y + 3 * S : 0));
        continue;
      }
      switch (look.trail) {
        case 'trail.rainbow':
          if (v > 90) world.emit({ x, y: this.y + 5 * S, life: 0.55, art: Car.rainbow, alpha: 0.95 });
          break;
        case 'trail.stars':
          world.emit({ x, y: this.y + (3 + Math.random() * 12) * S, vy: 8, life: 0.9, art: Sprites.star });
          break;
        case 'trail.leaves': {
          const wild = this.combos.has('lawn');
          world.emit({ x, y: this.y + (wild ? 4 : 3 + Math.random() * 12) * S, vx: wild ? -200 + Math.random() * 260 : -14, vy: wild ? 120 + Math.random() * 160 : 14, fall: wild ? 420 : 60, life: 1.4, art: any(Sprites.leaves) });
          break;
        }
        case 'trail.paint': {
          const hues = ['#e8484f', '#ff8c2e', '#ffd23f', '#4fc9a4', '#3f7fd6', '#8a63d2'];
          if (onRoad) world.emit({ x, y: 0, size: 2, life: 1.6, color: hues[Math.floor(world.time * 0.8) % hues.length] });
          break;
        }
        case 'trail.lightning':
          if (v > 90) world.emit({ x: x - 4 * S, y: this.y + (3 + Math.random() * 9) * S, life: 0.22, art: Sprites.bolt });
          break;
        case 'trail.fireflies':
          world.emit({ x, y: this.y + (4 + Math.random() * 16) * S, vx: (Math.random() - 0.5) * 24, vy: (Math.random() - 0.3) * 22, life: 2, art: Sprites.glow });
          break;
        case 'trail.feet':
          if (onRoad) world.emit({ x, y: 0, life: 2.2, art: Sprites.foot });
          break;
        case 'trail.flames':
          if (onRoad && v > 90) world.emit({ x, y: 0, vy: 26, size: 3, grow: -2, life: 0.45, color: any(['#ffd23f', '#ff8c2e', '#e8484f']) });
          break;
        default:
          world.emit({ x, y: this.y + (8 + Math.random() * 10) * S, vx: -10, vy: -14, life: 1.4, art: Sprites.petal });
      }
    }
  }

  // ---------- drawing ----------
  // `at` overrides position and scale, for the race panel and the garage.
  draw(at) {
    Styles.wheelhouse.who = this.look.driver;
    if (at) return this.paint(at);
    const { world, pose, move } = this;
    const { g, unit } = world;
    const ground = world.cv.height;
    if (this.small < 1 && !pose) return this.drawSmall();
    if (this.look.trail === 'trail.echo' && Math.abs(this.v) > 90 && !pose) this.drawEchoes();
    if (this.look.horn === 'horn.giant' && !this.lifted) Moves.froglets(this);
    if (!pose) {
      const glow = this.lifted || this.napping ? [] : Items.worn(this.look).map((id) => Moves.aura[id]).filter(Boolean);
      for (const a of glow) if (a.under) a.under(this);
      if (this.habit.trail.draw && !this.lifted) this.world.dressed(this, () => this.habit.trail.draw(this));
      if (this.habit.exhaust.draw && !this.napping) this.habit.exhaust.draw(this);
      this.paint();
      for (const a of glow) if (a.over) a.over(this);
      return undefined;
    }

    // During a signature move the car is drawn as one picture, so it can turn, shrink and flash.
    const x = world.snap(this.x);
    const y = ground - world.snap(this.y);
    const art = Moves[move.id];
    if (art.under) art.under(this, move.t, x, y);
    if (!pose.hidden && pose.scale > 0.04) {
      let img = this.picture();
      if (pose.flash) img = Sprites.ghost(img, pose.flash);
      const cx = x + Math.round(this.body.front.width / 2 + pose.dx) * unit;
      // On its side the car is taller than usual, so keep its nose out of the road.
      const lift = pose.turn % 2 ? Math.max(0, ((this.body.front.width - this.h / world.S) / 2) * pose.scale - pose.dy) : 0;
      const cy = y - Math.round(this.h / world.S / 2 + pose.dy + lift) * unit;
      g.save();
      g.translate(cx, cy);
      // Squashing keeps the wheels on the road. Free spin is for smooth skins; pixels turn in quarters.
      g.translate(0, ((1 - pose.sy) * this.h * world.dpr) / 2);
      g.rotate((pose.turn % 4) * (Math.PI / 2) + pose.spin);
      g.scale(pose.scale * pose.sx * this.small, pose.scale * pose.sy * this.small);
      const mid = Car.PAD + Math.round(this.body.front.width / 2);
      const up = Car.PAD_H - 4 - Math.round(this.h / world.S / 2);
      const k = img.k || 1;
      g.imageSmoothingEnabled = k > 1;
      g.drawImage(img, -mid * unit, -up * unit, (img.width / k) * unit, (img.height / k) * unit);
      g.restore();
      g.imageSmoothingEnabled = false;
    }
    if (art.over) art.over(this, move.t, x, y);
    return undefined;
  }

  // After the shrink ray: its own picture, smaller, still standing on the road.
  drawSmall() {
    const { world, small } = this;
    const { g, unit } = world;
    const img = this.picture();
    const k = (unit * small) / (img.k || 1);
    g.imageSmoothingEnabled = (img.k || 1) > 1;
    g.drawImage(img, Math.round(world.snap(this.cx) - (img.width * k) / 2), Math.round(world.cv.height - world.snap(this.y) - (img.height - 4 * (img.k || 1)) * k), img.width * k, img.height * k);
    g.imageSmoothingEnabled = false;
    this.roof = (this.h + 16 * world.S) * small;
  }

  // The whole car on its own canvas: one pixel per art pixel, or full sharpness for smooth skins.
  picture() {
    const { world } = this;
    const c = (this.sheet = this.sheet || Sprites.canvas(1, 1));
    const smooth = this.body.hd || this.kit.wheels || this.kit.topper;
    const k = smooth ? world.unit : 1;
    c.k = k;
    c.width = (this.body.front.width + Car.PAD * 2) * k; // also clears it
    c.height = Car.PAD_H * k;
    const real = world.g;
    world.g = c.getContext('2d');
    world.g.imageSmoothingEnabled = false;
    this.paint({ unit: k, x: Car.PAD * k, ground: c.height - 4 * k, live: true });
    world.g = real;
    return c;
  }

  // The scenery stays on the road, so a car that jumps leaves its own picture. Drawn before every
  // car, so nobody's background hides somebody else. A signature move takes it down for a moment.
  drawSet() {
    const { world, body, scene } = this;
    if (!scene || !world.sets || this.pose) return;
    Styles.wheelhouse.who = this.look.driver;
    const { g, unit, S } = world;
    g.save();
    g.imageSmoothingEnabled = true;
    g.translate((body.hd ? this.steppedX() : world.snap(this.x)) + Math.round((body.front.width / 2) * unit), world.cv.height);
    g.scale(unit, unit);
    Styles.set(g, scene, { time: world.time, run: this.run, speed: this.speed, v: Math.abs(this.v), dist: this.driven / S }, unit, Items.ITEMS[scene.id].name);
    g.restore();
  }

  // Clay moves in steps, like the real thing: a new position twelve times a second. That's a nudge at a cruise but a
  // leap at full gas, so the faster it goes the less it's allowed to lag, and before long it just drives.
  steppedX() {
    const { world } = this;
    const lag = this.body.style === 'clay' && !this.lifted ? 4.5 * this.posed() : 0;
    const beat = Math.floor(world.time * 12);
    if (beat !== this.beat || !lag) this.beatX = this.x;
    this.beat = beat;
    this.beatX = clamp(this.beatX, this.x - lag, this.x + lag);
    return Math.round(this.beatX * world.dpr);
  }
  // How much it still moves like stop motion: 1 at a cruise, 0 from a quarter of full gas.
  posed() {
    return clamp(1 - this.speed * 4, 0, 1);
  }

  // Stone doesn't lean. Clay is never put back in quite the same place.
  handled(tilt) {
    const { style } = this.body;
    if (style === 'marble') return 0;
    if (style !== 'clay') return tilt;
    const v = Math.sin(Math.floor(this.world.time * 12) * 127.1) * 43758.5453;
    const posed = this.posed();
    return tilt + (Math.round(tilt * 2) / 2 - tilt + (v - Math.floor(v) - 0.5) * 1.5) * posed;
  }

  drawEchoes() {
    const { world } = this;
    const { g, unit } = world;
    const img = this.picture();
    const tints = ['#59e3ff', '#8a63d2', '#f7a8ff'];
    [0.42, 0.28, 0.14].forEach((ago, i) => {
      const old = this.past.find((p) => world.time - p.t <= ago);
      if (!old) return;
      g.globalAlpha = 0.22 + i * 0.13;
      const shade = Sprites.ghost(img, tints[i]);
      g.drawImage(shade, world.snap(old.x) - Car.PAD * unit, world.cv.height - world.snap(old.y) - (Car.PAD_H - 4) * unit, (img.width / img.k) * unit, (img.height / img.k) * unit);
    });
    g.globalAlpha = 1;
  }

  paint(at) {
    const { world, body, wheel, look } = this;
    Styles.wheelhouse.who = look.driver; // the smooth styles draw whoever this says
    const { g, time, pointer } = world;
    const still = at && !at.live; // a parked picture: race panel
    const unit = at ? at.unit : world.unit;
    const x = at ? at.x : body.hd ? this.steppedX() : world.snap(this.x);
    const ground = at ? at.ground : world.cv.height;
    const height = at ? 0 : Math.round((this.y * world.dpr) / unit);
    const { front, back } = body;
    const w = front.width;
    const like = body.hd ? body.style : null; // pixel parts on a smooth car are made to match it

    // Shadow, fading as the car leaves the road.
    if (!at || still) {
      const near = clamp(1 - this.y / 160, 0.25, 1);
      const sw = Math.round((w - 5) * near);
      g.fillStyle = `rgba(20, 16, 34, ${0.28 * near})`;
      g.fillRect(x + Math.round((w - sw) / 2) * unit, ground - unit, sw * unit, unit);
    }

    const liftBack = wheel.lift(this.spin);
    const liftFront = wheel.lift(this.spin + Math.PI / 4);
    const bob = look.wheels === 'wheels.hover' ? Math.round(1 + Math.sin(time * 3.2)) : 0;
    const axleY = ground - (wheel.r + 1 + height + bob) * unit;
    const bodyY = axleY - (front.height - 1 + Math.round((liftBack + liftFront) / 2) - Math.min(Math.round(this.sag) + (body.low || 0), body.low ? wheel.r : 99) + (body.float ? body.float + Math.round(Math.sin(time * 2.6)) : 0)) * unit;
    const sway = this.habit.body.sway && !still ? this.habit.body.sway(this, time) : look.body === 'body.van' ? Math.sin(time * 5) * (0.4 + this.speed * 2.2) : 0;
    const tilt = this.tilt + sway + (liftFront - liftBack) * 1.2 + (look.body === 'body.cart' && this.speed > 0.05 ? Math.sin(time * 40) * this.speed * 1.6 : 0);
    const pose = body.hd && !still ? this.handled(tilt) : tilt;

    // Leaning slides columns up or down instead of rotating, which would blur the art.
    const shift = (col) => Math.round(-(tilt / w) * (col - w / 2));
    const lean = (img) => {
      let from = 0;
      for (let c = 1; c <= w; c++) {
        if (c < w && shift(c) === shift(from)) continue;
        g.drawImage(img, from, 0, c - from, img.height, x + from * unit, bodyY + shift(from) * unit, (c - from) * unit, img.height * unit);
        from = c;
      }
    };

    const smooth = { time, run: this.run, speed: still ? 0 : this.speed, look: 1, mood: 'ok' };
    const pipe = this.kit.exhaust || (body.hd && look.exhaust === 'exhaust.stock') ? null : Sprites.exhaust(look.exhaust, time);
    if (pipe) {
      const py = look.exhaust === 'exhaust.stack' ? this.pipe[1] - 6 : this.pipe[1] - Math.floor(pipe.height / 2);
      world.stamp(pipe, x + (this.pipe[0] - pipe.width + 1) * unit, bodyY + (py + shift(0)) * unit, unit, like, look.exhaust);
    }

    if (back) lean(back);
    // The frog watches your mouse.
    const mid = this.x + this.w * 0.55;
    const lookX = still || pointer.x < -900 ? 1 : pointer.x < mid - 60 ? -1 : pointer.x > mid + 60 ? 1 : 0;
    const scared = this.lifted || this.slip > 0 || (this.airborne && this.y > 40);
    const mood = scared ? 'scared' : this.napping || time % 4.2 < 0.13 || (this.combos.has('cozy') && this.speed < 0.15 && time % 9 > 3) ? 'blink' : 'ok';
    if (body.hd) {
      const s = { time, run: this.run, speed: still ? 0 : this.speed, look: lookX, mood, fly: !still && (this.y > 4 || (!!this.move && this.move.id === body.id && this.move.t > 1.4 && this.move.t < 7.7)) };
      g.save();
      g.imageSmoothingEnabled = true;
      g.translate(x + (w / 2) * unit, bodyY);
      g.transform(1, -pose / w, 0, 1, 0, 0);
      g.scale(unit, unit);
      g.translate(-w / 2, 0);
      Styles.paint(g, body, s, unit);
      g.restore();
      g.imageSmoothingEnabled = false;
    } else {
      if (body.behind) for (const o of body.behind(time)) world.stamp(o.img, x + o.x * unit, bodyY + (o.y + shift(o.x + 4)) * unit, unit);
      const [fx, fy] = body.frog;
      const seat = Drivers.edged(look.driver, lookX, mood);
      world.stamp(seat.img, x + (fx + seat.dx) * unit, bodyY + (fy + seat.dy + shift(fx + 4)) * unit, unit);
      lean(front);
    }

    const step = (a) => ((Math.floor((a / Math.PI) * Sprites.FRAMES) % Sprites.FRAMES) + Sprites.FRAMES) % Sprites.FRAMES;
    if (this.kit.wheels) {
      for (const ax of body.axles) {
        g.save();
        g.imageSmoothingEnabled = true;
        g.translate(x + (ax + 0.5) * unit, axleY + (0.5 + (this.y > 4 ? -(tilt / w) * (ax - w / 2) : 0)) * unit);
        g.scale(unit, unit);
        Styles.wheel(g, this.kit.wheels, this.spin, smooth, unit);
        g.restore();
      }
      g.imageSmoothingEnabled = false;
    } else body.axles.forEach((ax, i) => {
      const a = this.spin + (i ? Math.PI / 4 : 0);
      const turned = look.wheels === 'wheels.gear' ? Math.floor(a * 1.6) / 1.6 : wheel.spun ? a * 0.9 + i : wheel.whole ? a / 2 : a;
      const img = wheel.frames[wheel.flat && !wheel.spun ? Math.floor(time * 12) % Sprites.FRAMES : step(turned)];
      const drop = this.y > 4 ? shift(ax) : 0; // on the road, wheels stay on the road
      const up = Math.round(wheel.lift(a));
      const top = wheel.flat ? -1 : (wheel.size - 1) / 2;
      world.stamp(img, x + (ax - (wheel.size - 1) / 2) * unit, axleY + (drop - up - (wheel.flat ? 0 : top)) * unit, unit, like, `${look.wheels}${i}`);
    });

    if (body.over) {
      for (const o of body.over(time, this.speed > 0.2 || this.airborne || !!this.move)) {
        world.stamp(o.img, x + o.x * unit, bodyY + (o.y + shift(o.x + 9)) * unit, unit);
      }
    }

    if (this.goo && !still) {
      const face = body.hd ? (body.seat ? body.seat[0] : w * 0.55) : body.frog[0] + 4;
      world.stamp(Pranks.cream(w, front.height, Math.round(face)), x - unit, bodyY + (shift(w >> 1) - 1) * unit, unit);
    }

    let roof = 0;
    // The roof item while the car is falling: up off the car, rocking in the wind, then squashed as it lands.
    const up = at ? 0 : Math.round(this.hat.up);
    const rock = up ? Math.sin(time * 13) * 0.17 * Math.min(1, up / 8) : 0;
    const flat = !at && this.hat.plop > 0 && !up ? 1 : 0;
    if (look.topper === 'topper.eyes') {
      const lookY = !still && pointer.y > -900 && pointer.y > world.H - this.y - this.h ? 1 : 0;
      const img = Sprites.eyes(clamp(lookX, -1, 1), lookY);
      world.stamp(img, x + (body.nose[0] - 6) * unit, bodyY + (body.nose[1] - 6 + shift(body.nose[0])) * unit, unit, like, look.topper);
    }
    const kit = !this.cone && this.kit.topper;
    if (kit) {
      const { x: tx, y: ty, rack } = this.fitted();
      if (rack) world.stamp(rack.img, x + rack.x * unit, bodyY + (rack.y + shift(tx)) * unit, unit, like, 'rack');
      g.save();
      g.imageSmoothingEnabled = true;
      g.translate(x + (tx + 0.5) * unit, bodyY + (ty + shift(tx) - up) * unit);
      g.rotate(rock);
      g.scale(unit * (1 + flat * 0.12), unit * (1 - flat * 0.2));
      Styles.KITS[kit].topper(g, smooth, unit);
      g.restore();
      g.imageSmoothingEnabled = false;
      roof = Math.max(0, Styles.KITS[kit].tall - ty + up);
    }
    const hat = this.cone
      ? Sprites.dunce
      : kit
      ? null
      : Sprites.topper(look.topper, { time, bags: this.bags, shaken: this.shaken > 0, run: this.run, speed: still ? 0 : this.speed, v: still ? 0 : Math.abs(this.v) });
    const fit = hat && this.fitted();
    if (hat && fit.strung) {
      const { a, top } = fit.strung;
      world.stamp(Fit.lights(fit.strung, Math.floor(Sprites.pace(smooth, 3, 8)) % 4), x + (a - 1) * unit, bodyY + (top + shift(w >> 1)) * unit, unit, like, 'strung');
      roof = Math.max(0, -top);
    } else if (hat) {
      const { x: tx, y: ty, rack } = fit;
      if (rack) world.stamp(rack.img, x + rack.x * unit, bodyY + (rack.y + shift(tx)) * unit, unit, like, 'rack');
      const wobble = look.topper === 'topper.duck' && time < this.duckUntil ? 3 : 0;
      const left = x + (tx - Math.floor(hat.width / 2)) * unit;
      const top = bodyY + (ty - hat.height + shift(tx) - wobble - up) * unit;
      if (rock) {
        world.tipped(hat, left, top, unit, rock, like, look.topper);
      } else if (flat && hat.height > 4 && like) {
        g.save();
        g.translate(left + (hat.width / 2) * unit, top + hat.height * unit);
        g.scale(1.12, 0.8);
        world.stamp(hat, (-hat.width / 2) * unit, -hat.height * unit, unit, like, look.topper);
        g.restore();
      } else if (flat && hat.height > 4) {
        const less = Math.max(1, Math.round(hat.height * 0.2));
        g.drawImage(hat, left - unit, top + less * unit, (hat.width + 2) * unit, (hat.height - less) * unit);
      } else world.stamp(hat, left, top, unit, like, look.topper);
      roof = Math.max(0, hat.height - ty + up);
    }
    const stolen = still ? [] : this.hats.slice(0, Math.max(0, this.hats.length - this.incoming));
    if (stolen.length) {
      // On the head, or on the hat that's already there.
      const spot = this.fitted('topper.party');
      const own = kit ? [this.fitted().x, this.fitted().y - Styles.KITS[kit].tall] : hat && !fit.strung ? [fit.x, fit.y - hat.height] : null;
      let base = own && Math.abs(own[0] - spot.x) <= 4 ? own[1] + 2 : spot.y;
      stolen.forEach((id, i) => {
        const piece = Car.item(world, id, unit, like);
        const off = Math.round(up * (1 + (i + 1) * 0.3));
        piece.draw(x + (spot.x + 0.5) * unit, bodyY + (base + shift(spot.x) - off) * unit, rock * (i % 2 ? 1 : -1));
        base -= piece.tall - 2;
        roof = Math.max(roof, off - base);
      });
    }
    if (!at) this.roof = (front.height + wheel.r - (body.low || 0) + roof) * world.S; // where labels go
  }

  // A roof item on its own, for stolen hats: how tall it is, and a way to draw it standing at a point.
  static item(world, id, unit, like = null) {
    const { g, time } = world;
    const kit = Styles.kitOf(id);
    if (kit) {
      const { tall, topper } = Styles.KITS[kit];
      return {
        tall,
        draw(x, y, rock) {
          g.save();
          g.imageSmoothingEnabled = true;
          g.translate(x, y);
          g.rotate(rock);
          g.scale(unit, unit);
          topper(g, { time, speed: 0, look: 1, mood: 'ok' }, unit);
          g.restore();
          g.imageSmoothingEnabled = false;
        },
      };
    }
    const img = Sprites.topper(id, { time, bags: 3, shaken: false, speed: 0, v: 0 });
    return { tall: img.height, draw: (x, y, rock) => world.tipped(img, x - Math.floor(img.width / 2) * unit, y - img.height * unit, unit, rock, like, id) };
  }

  emote(id, seconds = 3) {
    this.feeling = { id, from: this.world.time, until: this.world.time + seconds };
  }

  // Up out of the roof with a bounce, and gone.
  drawEmote() {
    const { world, feeling } = this;
    if (!feeling || world.time > feeling.until) return false;
    const { g, cv, unit, S } = world;
    const age = world.time - feeling.from;
    const left = feeling.until - world.time;
    const grow = age < 0.22 ? 0.4 + 0.75 * (age / 0.22) : age < 0.32 ? 1.15 - 1.5 * (age - 0.22) : left < 0.15 ? Math.max(0.1, left / 0.15) : 1;
    const img = Emotes.bubble(feeling.id, world.time);
    const px = Math.max(1, Math.round((unit * grow * 0.72)));
    const [w, h] = [img.width * px, img.height * px];
    const x = clamp(world.snap(this.cx) - Math.round(w / 2), 0, cv.width - w);
    const y = Math.max(0, cv.height - world.snap(this.y + (this.roof || this.h) + 2 * S) - h);
    g.drawImage(img, x, y, w, h);
    return true;
  }

  drawNote() {
    if (this.drawEmote()) return true;
    const { world, note } = this;
    if (!note || world.time > note.until) return false;
    world.tag(note.text, this.cx, this.y + (this.roof || this.h) + 3 * world.S, note.bg, note.fg);
    return true;
  }

  drawSnore() {
    const { world } = this;
    const { g, unit } = world;
    const x = world.snap(this.x);
    const top = world.cv.height - world.snap(this.y + (this.roof || this.h));
    for (let i = 0; i < 3; i++) {
      const k = (world.time * 0.4 + i / 3) % 1;
      g.globalAlpha = 1 - k;
      const zx = x + (25 + Math.round(k * 12)) * unit;
      const zy = top - (4 + Math.round(k * 24)) * unit;
      world.stamp(Sprites.text('Z', '#ffffff'), zx + unit, zy + unit);
      world.stamp(Sprites.text('Z'), zx, zy);
    }
    g.globalAlpha = 1;
  }

  hit(px, py, pad = 6) {
    if (this.small < 1) return Math.abs(px - this.cx) <= (this.w * this.small) / 2 + 12 && py >= this.world.H - this.y - this.h * this.small - 12 && py <= this.world.H - this.y + 6;
    const top = this.world.H - this.y - this.h;
    return px >= this.x - pad && px <= this.x + this.w + pad && py >= top - pad && py <= top + this.h + pad;
  }
}

Car.PAD = 46; // room around the car for toppers, exhausts and kites
Car.PAD_H = 64;

Car.rainbow = (() => {
  const c = Sprites.canvas(2, 10);
  const g = c.getContext('2d');
  ['#e8484f', '#ff8c2e', '#ffd23f', '#4fc9a4', '#6a7fe8'].forEach((color, i) => {
    g.fillStyle = color;
    g.fillRect(0, i * 2, 2, 2);
  });
  return c;
})();
