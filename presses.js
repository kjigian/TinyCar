// Turns "there was input just now" into presses, and tells a held key from a busy one.
//
// Windows repeats a held key about 30 times a second, and each repeat looks exactly like a press. Nothing here
// knows which key it is, so it goes by the rhythm: nobody types for seconds without a gap, or as evenly as a clock.
// A held key counts as one press and is worth PUSH milliseconds of gas. After that it does nothing until it's let go.
const PUSH = 3000;
const STREAK = 75; // looks, two or three seconds, with input in nearly all of them. No hurry: the push is as long
const BEATS = 14; // for keyboards set to repeat more slowly: this many gaps that are all the same
const EVEN = 17; // ms. Windows only says when to the nearest 16
const PAUSE = 230; // ms. Windows waits at least this long before it starts repeating

class Presses {
  constructor() {
    this.burst = null; // input without a pause: { from, counted, after }
    this.run = null; // input in look after look: { looks, slips, quiet, waiting }
    this.gaps = [];
    this.kept = null; // what a held key is doing: { gap }
    this.lastAt = null; // when the last input was, by Windows' clock
    this.lastSeen = -1e9; // and by ours
  }

  get held() {
    return !!this.kept;
  }

  // changed: there was input since the last look. moved: the mouse moved, so it could have been only that.
  // at: when that input was, in Windows' milliseconds. now: our own clock.
  // Returns push, whether it gives gas, and taps, how many to add to the counter. That can be below zero,
  // when what looked like presses turns out to have been one key all along.
  look({ changed, moved, at, now }) {
    if (moved) {
      this.lastAt = null;
      this.gaps = [];
      return { push: false, taps: 0 };
    }
    const gap = changed && this.lastAt !== null ? at - this.lastAt : null;
    let taps = 0;
    if (this.kept && (changed ? !this.inTime(gap) : now - this.lastSeen > this.kept.gap * 2 + 100)) this.stop();
    if (!this.kept) taps += changed ? this.press(gap, now) : this.quiet();
    if (changed) {
      this.lastAt = at;
      this.lastSeen = now;
    }
    return { push: changed && (!this.kept || now - this.burst.from < PUSH), taps };
  }

  // The first in a run counts straight away. The rest wait until it's clear they aren't one held key.
  press(gap, now) {
    const steady = gap !== null && Math.abs(gap - this.gaps[this.gaps.length - 1]) <= EVEN; // a very slow repeat isn't a pause
    if (!this.burst || (now - this.lastSeen > PAUSE && !steady)) this.burst = { from: now, counted: 0, after: now - this.lastSeen };
    const { burst } = this;
    let taps = 0;
    if (this.run) {
      this.run.looks += 1;
      this.run.quiet = 0;
      if (gap > 80) this.run.slips += 1.5; // a repeat this fast never leaves so much room
      this.run.waiting += 1;
    } else {
      this.run = { looks: 1, slips: 0, quiet: 0, waiting: 0 };
      taps = 1;
    }
    this.gaps = gap === null ? [] : [...this.gaps, gap].slice(-BEATS);
    const even = this.gaps.length === BEATS && Math.min(...this.gaps) > 24 && this.gaps.reduce((a, b) => a + b, 0) > 38 * BEATS && Math.max(...this.gaps) - Math.min(...this.gaps) <= EVEN;
    if (even || this.run.looks >= STREAK) {
      this.kept = { gap: even ? this.gaps.reduce((a, b) => a + b, 0) / BEATS : 33, even };
      this.run = null;
      this.gaps = [];
      // Take back all of it except the press itself, which came just before the repeating began.
      return (burst.after < 1300 ? 0 : 1) - burst.counted;
    }
    burst.counted += taps;
    return taps;
  }

  quiet() {
    const { run } = this;
    if (!run) return 0;
    run.looks += 1;
    run.quiet += 1;
    run.slips += 1;
    if (run.quiet < 2 && run.slips <= 2 + run.looks * 0.06) return 0; // our clock and the keyboard's don't quite agree
    this.run = null;
    this.burst.counted += run.waiting;
    return run.waiting;
  }

  // Whether this is only the held key again. An even repeat has to stay even; a fast one only has to keep coming.
  inTime(gap) {
    if (gap === null || !this.kept.even) return true;
    const steps = Math.max(1, Math.round(gap / this.kept.gap)); // two repeats can land in one look
    return (steps <= 2 && Math.abs(gap - steps * this.kept.gap) <= EVEN + 4) || (this.kept.gap < 60 && gap < 100);
  }

  stop() {
    this.kept = null;
    this.burst = null;
    this.gaps = [];
  }
}

module.exports = { Presses, PUSH };
