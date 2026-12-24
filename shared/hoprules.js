// Frog Hop without the pictures: the course, the jump, and what counts as a hit. Distances are art pixels.
// Everyone builds the same course from the same seed, so nothing about it needs to be sent.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make();
  else root.HopRules = make();
})(typeof self !== 'undefined' ? self : this, () => {
  const SLOW = 130; // speed at the start, per second
  const FAST = 290;
  const GAIN = 4.4; // how much faster each second
  const TOP_AT = (FAST - SLOW) / GAIN;
  const SLOT = 13; // how far apart the hoppers stand
  // How wide each thing is, and the band of heights it fills.
  const KINDS = {
    car: { w: 40, low: 0, high: 14 },
    long: { w: 82, low: 0, high: 14 },
    cone: { w: 11, low: 0, high: 9 },
    fly: { w: 40, low: 24, high: 38 },
  };

  const random = (seed) => {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), a | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  const speedAt = (t) => Math.min(FAST, SLOW + GAIN * Math.max(0, t));
  const distanceAt = (t) => (t <= 0 ? SLOW * t : t < TOP_AT ? SLOW * t + (GAIN * t * t) / 2 : SLOW * TOP_AT + (GAIN * TOP_AT * TOP_AT) / 2 + FAST * (t - TOP_AT));
  const speedOver = (d) => Math.min(FAST, Math.sqrt(SLOW * SLOW + 2 * GAIN * Math.max(0, d)));

  // The course, made as far ahead as it's asked for. Friends who are out can take over a car that hasn't
  // come into view yet, so the spaces are always wide enough for any kind of thing.
  class Course {
    constructor(seed) {
      this.next = random(seed);
      this.items = [];
      this.end = 250;
    }

    get(k) {
      while (this.items.length <= k) {
        const n = this.items.length;
        const { next } = this;
        const v = speedOver(this.end);
        const roll = next();
        const kind = n > 5 && roll < 0.22 ? 'fly' : v > 185 && roll < 0.38 ? 'long' : roll > 0.78 ? 'cone' : 'car';
        this.items.push({ k: n, d: this.end, kind, w: KINDS[kind].w, look: next(), by: null });
        const wait = 0.98 - Math.min(0.16, n * 0.004) + next() * (0.95 - Math.min(0.6, n * 0.013));
        this.end += Math.max(KINDS[kind].w, KINDS.car.w) + speedOver(this.end) * wait;
      }
      return this.items[k];
    }

    // Someone who's out drives this one now. If two people want the same car, the lower id gets it, on every screen.
    take(k, by, kind) {
      const item = this.get(k);
      if (item.by && item.by <= by) return false;
      Object.assign(item, { by, kind, w: KINDS[kind].w });
      return true;
    }
  }

  // ---------- jumping ----------
  const newBody = () => ({ y: 0, vy: 0, air: false, hold: false, soon: 0 });
  function press(b) {
    if (!b.air) {
      Object.assign(b, { vy: 290, air: true, hold: true, soon: 0 });
      return 'hop';
    }
    if (b.vy < 0 && b.y < 9) { // a hair early: it counts when you land
      b.soon = 0.12;
      b.hold = true;
      return null;
    }
    Object.assign(b, { vy: Math.min(b.vy, -430), hold: false }); // straight back down
    return 'slam';
  }
  const release = (b) => (b.hold = false);
  function run(b, dt) {
    if (!b.air) return null;
    b.soon = Math.max(0, b.soon - dt);
    b.vy -= (b.hold && b.vy > 0 ? 760 : 1150) * dt;
    b.y += b.vy * dt;
    if (b.y > 0) return null;
    const again = b.soon > 0;
    const { hold } = b;
    Object.assign(b, { y: 0, vy: 0, air: false, soon: 0 });
    if (!again) return 'land';
    press(b);
    b.hold = hold;
    return 'hop';
  }
  function bounce(b) {
    Object.assign(b, { vy: 270, air: true, hold: false, soon: 0 });
  }

  // `x` is how far the thing's front is ahead of the hopper's middle. Edges are forgiving.
  function touch(b, item, x) {
    const { low, high } = KINDS[item.kind];
    if (x + 4 > 3.5 || x + item.w - 4 < -3.5) return null;
    if (b.y >= high || b.y + 9 <= low) return null;
    // Coming down on the roof is a bounce, not a crash.
    return b.vy < 0 && b.y > high - 6 ? 'bounce' : 'hit';
  }
  const passed = (item, x) => x + item.w < -4;

  return { SLOT, KINDS, Course, random, speedAt, distanceAt, newBody, press, release, run, bounce, touch, passed };
});
