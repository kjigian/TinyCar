// The rest of the monitor. The strip is short on purpose: it's always there, so it should cost little and
// cover little. While a car is up high, yours or a friend's, a second see-through window as tall as the
// screen opens over it, and closes once everyone is back down. It belongs to this page, so the same code draws both.
class Sky {
  constructor(world, desk) {
    Object.assign(this, { world, desk, page: null, cv: null, height: 0, asked: -9999, shown: 0, settling: 0, blank: false });
  }

  get on() {
    return this.height > 0;
  }

  // Makes the window ahead of time, hidden, the first time the mouse is over the car.
  prepare(listen) {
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
    // Its mouse positions count from the top of the monitor. Everything else counts from the top of the strip.
    listen(this.cv, () => this.height - this.world.H);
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
    this.shown = 0;
    this.settling = 0;
    this.blank = false;
  }

  close() {
    if (!this.on && performance.now() - this.asked > 1500) return;
    if (this.g) this.g.clearRect(0, 0, this.cv.width, this.cv.height);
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

  // Draws where the cars are. Both windows show the same thing for a few frames at each change, so
  // nothing blinks while Windows gets round to showing one or hiding the other.
  paint(draw, held, cars) {
    const { world } = this;
    if (!this.on) return draw();
    const down = !held && !cars.some((c) => this.high(c)) && !world.bits.some((b) => b.y > world.H);
    this.settling = down ? this.settling + 1 : 0;
    this.shown += 1;
    if (this.shown < 10 || this.settling) {
      draw();
      this.blank = false;
    } else if (!this.blank) {
      world.clear();
      this.blank = true;
    }
    if (this.settling > 8) return this.close();
    const strip = [world.cv, world.g];
    [world.cv, world.g] = [this.cv, this.g];
    draw();
    [world.cv, world.g] = strip;
    return undefined;
  }
}
