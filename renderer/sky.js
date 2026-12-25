// The rest of the monitor. The strip is short on purpose: it's always there, so it should cost little and
// cover little. While a car is up high, yours or a friend's, a second see-through window as tall as the
// screen opens over it, and closes once everyone is back down. It belongs to this page, so the same code draws both.
const WARM = 120; // ms Windows gets to really show it before anything is drawn there
const HOLD = 1; // frames both show the same picture, so it can't blink either
const SETTLE = 270; // everyone has been down this long
const LINGER = 1500; // stays open a bit, empty, in case you grab the car again
class Sky {
  constructor(world, desk) {
    Object.assign(this, { world, desk, page: null, cv: null, height: 0, asked: -9999, step: 'ready', since: 0, last: 0, hold: 0 });
  }

  get on() {
    return this.height > 0;
  }

  // Makes the window ahead of time, hidden, the first time the mouse is over the car.
  prepare() {
    if (this.page && !this.page.closed) return;
    this.page = window.open('about:blank', 'sky');
    if (!this.page) return;
    const { document: doc } = this.page;
    doc.title = 'Tiny Car sky';
    Object.assign(doc.body.style, { margin: 0, overflow: 'hidden', background: 'transparent', userSelect: 'none' });
    this.cv = doc.createElement('canvas');
    this.cv.style.display = 'block';
    doc.body.append(this.cv);
    this.g = this.cv.getContext('2d');
  }

  open() {
    const now = performance.now();
    if (this.on || !this.page || this.page.closed || now - this.asked < 1000) return;
    this.asked = now;
    this.desk.sky(true);
  }

  // The window is up, and this tall.
  opened(height) {
    if (this.on || !this.page || this.page.closed) return;
    const { world, cv } = this;
    cv.style.width = `${world.W}px`;
    cv.style.height = `${height}px`;
    cv.width = world.cv.width;
    cv.height = Math.round(height * world.dpr);
    this.height = height;
    world.sky = height;
    this.step = 'ready';
    this.since = this.last = performance.now();
  }

  close() {
    if (!this.on && performance.now() - this.asked > 1500) return;
    if (this.g) this.wipe();
    this.height = 0;
    this.asked = -9999;
    this.world.sky = 0;
    this.desk.sky(false);
  }

  // Whether a car is above the strip, or on its way there.
  high(car) {
    const { H, S } = this.world;
    const rising = car.airborne && car.vy > 0 ? (car.vy * car.vy) / 3600 : 0;
    return !car.hidden && Math.max(car.y + rising, car.goal || 0) + (car.roof || car.h) > H - 12 * S;
  }

  // Two windows never reach the screen at quite the same moment, so if both drew a moving car you'd see it twice.
  // Going up: the strip's last picture is copied across and held still, the strip is wiped, and only then does
  // anything move again. Coming down is the same the other way round. `busy` asks for quick frames meanwhile.
  paint(draw, held, cars) {
    if (!this.on) return draw();
    const { world } = this;
    const now = performance.now();
    const needed = held || cars.some((c) => this.high(c)) || world.bits.some((b) => b.y > world.H);
    if (needed) this.last = now;
    const drop = this.cv.height - world.cv.height; // how much higher this window starts
    switch (this.step) {
      case 'ready': // open, but empty
        // No time for that if a car is about to go out of the top of the strip.
        if (needed && (now - this.since > WARM || cars.some((c) => !c.hidden && c.y + c.h > world.H - 60))) {
          this.wipe();
          this.g.drawImage(world.cv, 0, drop);
          this.step = 'wipe strip';
          this.hold = HOLD;
          return undefined;
        }
        draw();
        if (now - this.last > LINGER) this.close();
        return undefined;
      case 'wipe strip':
        if (this.hold-- > 0) return undefined;
        world.clear();
        this.step = 'up';
        return undefined;
      case 'wipe sky':
        if (this.hold-- > 0) return undefined;
        this.wipe();
        this.last = now;
        this.step = 'ready';
        return undefined;
      default:
        if (now - this.last > SETTLE) {
          world.clear();
          world.g.drawImage(this.cv, 0, -drop);
          this.step = 'wipe sky';
          this.hold = HOLD;
          return undefined;
        }
    }
    const strip = [world.cv, world.g];
    [world.cv, world.g] = [this.cv, this.g];
    draw();
    [world.cv, world.g] = strip;
    return undefined;
  }

  get busy() {
    return this.on && this.step.startsWith('wipe');
  }

  wipe() {
    this.g.clearRect(0, 0, this.cv.width, this.cv.height);
  }
}
