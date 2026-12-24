// The mud bomb. It covers the whole monitor, drawn in the tall window from sky.js, and you wipe it off by moving
// the mouse over it. Clicks go straight through, so it's only ever in the way of looking, and what's left
// slides off by itself after a while.
class Mud {
  constructor({ world, open }) {
    Object.assign(this, { world, open });
    this.stop();
  }

  get on() {
    return !!this.phase;
  }

  // `done` gets true if it was wiped off, false if it slid off, and how many seconds that took.
  start(done) {
    this.stop();
    this.phase = 'wait'; // for the tall window
    this.done = done;
  }

  // Gone at once: quiet mode, a race, or a fullscreen app.
  stop() {
    Object.assign(this, { phase: null, age: 0, buffer: null, kinds: [], waiting: [], landing: [], last: null, dirty: false, full: 0, slid: 0, look: 0, done: null });
  }

  // One splat for every patch of screen, in a random order. Sizes are in art pixels from here on.
  lay() {
    const { W, H, S, sky } = this.world;
    const tall = sky || H;
    this.w = Math.ceil(W / S);
    this.h = Math.ceil(tall / S);
    this.buffer = Sprites.canvas(this.w, this.h);
    this.g = this.buffer.getContext('2d', { willReadFrequently: true });
    const cols = Math.max(2, Math.round(W / 310));
    const rows = Math.max(1, Math.round(tall / 270));
    for (let i = 0; i < cols * rows; i++) {
      this.waiting.push({
        x: ((i % cols) + 0.5 + (Math.random() - 0.5) * 0.5) * (this.w / cols),
        y: (Math.floor(i / cols) + 0.45 + (Math.random() - 0.5) * 0.4) * (this.h / rows),
        order: Math.random(),
      });
    }
    this.waiting.sort((a, b) => a.order - b.order).forEach((s, i) => (s.at = i * 0.06));
    this.kinds = []; // six different ones, used in turn, because each takes a moment to draw
    this.phase = 'splat';
    this.age = 0;
  }

  step(dt) {
    if (!this.phase) return;
    const { world } = this;
    this.age += dt;
    if (this.phase === 'wait') {
      this.open();
      if (world.sky || this.age > 3) this.lay(); // with no tall window it stays on the strip
      return;
    }
    while (this.waiting.length && this.age > this.waiting[0].at) {
      const s = this.waiting.shift();
      const n = Math.floor(s.at / 0.06 + 0.5) % 6;
      if (!this.kinds[n]) this.kinds[n] = { r: (88 + n * 8) / world.S };
      const kind = this.kinds[n];
      kind.img = kind.img || Mud.splat(kind.r);
      this.landing.push({ ...s, ...kind, t: 0 });
    }
    for (const s of this.landing) {
      s.t += dt / 0.12;
      if (s.t < 1) continue;
      this.g.drawImage(s.img, Math.round(s.x - s.img.width / 2), Math.round(s.y - s.r * 1.3));
      this.dirty = true;
    }
    this.landing = this.landing.filter((s) => s.t < 1);
    if (this.phase === 'splat' && !this.waiting.length && !this.landing.length) {
      this.full = this.left();
      this.phase = 'wipe';
    }
    if (this.phase === 'wipe') {
      this.look -= dt;
      if (this.dirty && this.look < 0) {
        this.look = 0.2;
        this.dirty = false;
        if (this.left() < this.full * Mud.ENOUGH) this.slide(true);
      }
      if (this.phase === 'wipe' && this.age > Mud.LASTS) this.slide(false);
    } else if (this.phase === 'slide') {
      this.slid += dt / 0.9;
      if (this.slid >= 1) this.stop();
    }
  }

  slide(wiped) {
    this.phase = 'slide';
    if (this.done) this.done(wiped, Math.max(1, Math.round(this.age)));
  }

  left() {
    const { data } = this.g.getImageData(0, 0, this.w, this.h);
    let n = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i]) n += 1;
    return n;
  }

  // Wipes from where this wiper was last to where it is now. Points count from the top left of the strip,
  // so anything above the strip is negative.
  wipe(px, py, who = 'mouse') {
    if (this.phase !== 'splat' && this.phase !== 'wipe') return;
    const { S, H } = this.world;
    const to = [px / S, this.h - (H - py) / S];
    const from = this.last && this.last[who];
    this.last = { ...this.last, [who]: to };
    if (!from) return;
    const far = Math.hypot(to[0] - from[0], to[1] - from[1]);
    if (far < 0.5) return;
    const r = Mud.CLOTH / S;
    const cloth = Mud.cloth(Math.round(r));
    const steps = Math.ceil(far / (r / 3));
    this.g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i <= steps; i++) {
      this.g.drawImage(cloth, Math.round(from[0] + ((to[0] - from[0]) * i) / steps - r), Math.round(from[1] + ((to[1] - from[1]) * i) / steps - r));
    }
    this.g.globalCompositeOperation = 'source-over';
    this.dirty = true;
  }

  // Behind the cars, so you can still see who did it.
  draw() {
    if (!this.buffer) return;
    const { world } = this;
    const { g, cv, S, dpr } = world;
    const k = S * dpr;
    const top = cv.height - this.h * k + this.slid * this.slid * 260 * dpr;
    g.imageSmoothingEnabled = false;
    g.globalAlpha = 1 - this.slid;
    g.drawImage(this.buffer, 0, top, this.w * k, this.h * k);
    for (const { img, x, y, r, t } of this.landing) {
      const size = 0.4 + 0.6 * t;
      g.drawImage(img, (x - (img.width / 2) * size) * k, top + (y - r * 1.3 * size) * k, img.width * size * k, img.height * size * k);
    }
    g.globalAlpha = 1;
  }

  // A blob with a ragged edge, drops flung off it, and drips running down.
  static splat(r) {
    const w = Math.ceil(r * 3.4);
    const h = Math.ceil(r * 3.6);
    const c = Sprites.canvas(w, h);
    const g = c.getContext('2d');
    const [cx, cy] = [w / 2, r * 1.3];
    const spot = (a, d) => [cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.9];
    const some = (n, make) => Array.from({ length: n }, (_, i) => make(((i + Math.random() * 0.8) / n) * Math.PI * 2));
    const lumps = [[cx, cy, r * 0.62], ...some(8, (a) => [...spot(a, r * (0.48 + Math.random() * 0.14)), r * (0.22 + Math.random() * 0.16)])];
    const arms = some(13, (a) => [Math.cos(a), Math.sin(a), r * (0.82 + Math.random() * 0.42), r * (0.035 + Math.random() * 0.035)]);
    const drops = Array.from({ length: 9 }, () => {
      const [a, d] = [Math.random() * Math.PI * 2, r * (1.15 + Math.random() * 0.4)];
      return [...spot(a, d), 1 + Math.random() * r * 0.08];
    });
    const drips = Array.from({ length: 4 }, (_, i) => [cx + r * (-0.6 + i * 0.4 + Math.random() * 0.15), cy + r * (1.15 + Math.random() * 0.95), 1 + Math.random() * r * 0.055]);
    const grit = some(7, (a) => spot(a, r * (0.15 + Math.random() * 0.4)));
    const inside = (x, y) => {
      if (lumps.some(([lx, ly, lr]) => Math.hypot(x - lx, y - ly) < lr)) return true;
      // Thin arms, widest where they leave the blob, with a drop at the end.
      const [dx0, dy0] = [x - cx, y - cy];
      if (arms.some(([ax, ay, len, half]) => {
        const along = dx0 * ax + dy0 * ay;
        const off = Math.abs(dx0 * ay - dy0 * ax);
        return along > 0 && ((along < len && off < half + Math.max(0, r * 0.8 - along) * 0.3) || Math.hypot(along - len, off) < half + 1.2);
      })) return true;
      if (drops.some(([dx, dy, dr]) => Math.hypot(x - dx, y - dy) < dr)) return true;
      return drips.some(([dx, end, half]) => y > cy && ((Math.abs(x - dx) <= half && y < end) || Math.hypot(x - dx, y - end) < half + 1));
    };
    const mask = new Uint8Array(w * h);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) mask[y * w + x] = inside(x, y) ? 1 : 0;
    const picture = g.createImageData(w, h);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (!mask[i]) continue;
        const edge = !mask[i - 1] || !mask[i + 1] || !mask[i - w] || !mask[i + w];
        const at = (dx, dy) => mask[clamp(y + dy, 0, h - 1) * w + clamp(x + dx, 0, w - 1)];
        const shine = Math.hypot(x - (cx - r * 0.3), (y - (cy - r * 0.34)) * 2) < r * 0.14 || Math.hypot(x - (cx - r * 0.06), (y - (cy - r * 0.42)) * 1.6) < r * 0.05;
        const color = edge ? [43, 27, 20] : shine ? [186, 142, 98] : !at(3, 3) || !at(0, 4) ? [80, 51, 32] : !at(-3, -3) || !at(0, -3) ? [138, 94, 59] : grit.some(([gx, gy]) => Math.abs(x - gx) < 1.5 && Math.abs(y - gy) < 1) ? [80, 51, 32] : [108, 71, 44];
        picture.data.set([...color, 255], i * 4);
      }
    }
    g.putImageData(picture, 0, 0);
    return c;
  }

  static cloth(r) {
    return Sprites.tools.remember(`cloth${r}`, () => {
      const c = Sprites.canvas(r * 2 + 1, r * 2 + 1);
      const g = c.getContext('2d');
      for (let y = -r; y <= r; y++) {
        const half = Math.floor(Math.sqrt(r * r - y * y));
        g.fillRect(r - half, y + r, half * 2 + 1, 1);
      }
      return c;
    });
  }
}
Mud.LASTS = 25; // seconds until it slides off by itself
Mud.ENOUGH = 0.1; // the share left that counts as clean
Mud.CLOTH = 62; // how far from the mouse it wipes, in CSS pixels
