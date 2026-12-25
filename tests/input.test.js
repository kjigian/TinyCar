// Held keys and full-screen apps. Run with: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { Presses, PUSH } = require('../presses');
const { hidesCar } = require('../input');

const random = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// Plays a list of input times (ms) to it the way Windows would: times rounded to 1/64 s, and a clock that looks
// every 33 ms or a little later. Returns the taps counted, the gas given, and when the last of it was.
function play(times, { end = 1000, seed = 7, late = 14, coarse = 15.625 } = {}) {
  const p = new Presses();
  const next = random(seed);
  const all = [...times].sort((a, b) => a - b);
  const stop = (all[all.length - 1] || 0) + end;
  let [taps, most, pushes, last, i, at, held] = [0, 0, 0, 0, 0, 0, false];
  for (let now = 1; now < stop; now += 33 + next() * late) {
    let changed = false;
    for (; i < all.length && all[i] <= now; i++) {
      const stamp = Math.floor(all[i] / coarse) * coarse;
      if (stamp !== at) changed = true;
      at = stamp;
    }
    const r = p.look({ changed, moved: false, at, now });
    taps += r.taps;
    most = Math.max(most, taps);
    if (r.push) { pushes += 1; last = now; }
    held = held || p.held;
  }
  return { taps, most, pushes, last, held, after: p.held };
}
const hold = (from, seconds, gap, delay = 500) => { const out = [from]; for (let t = from + delay; t < from + seconds * 1000; t += gap) out.push(t); return [...out, from + seconds * 1000]; };
// Each key goes down and comes up again, and people are never even.
function typing(seconds, perSecond, seed) {
  const next = random(seed);
  const out = [];
  for (let t = 100; t < seconds * 1000; t += (1000 / perSecond) * (0.45 + next() * 1.1)) out.push(t, t + 45 + next() * 60);
  return out;
}

test('a held key is one press and one push, however fast the keyboard repeats', () => {
  for (const gap of [25, 31.25, 33.3, 40, 50, 66, 100, 125, 250]) {
    for (const delay of [250, 500, 1000]) for (let seed = 1; seed < 9; seed++) {
      const r = play(hold(200, 20, gap, delay), { seed });
      const what = `${gap} ms, delay ${delay}, seed ${seed}: ${JSON.stringify(r)}`;
      assert.ok(r.held, what);
      assert.ok(r.taps >= 1 && r.taps <= 3, what); // the press, and sometimes letting go
      assert.ok(r.last < 200 + delay + PUSH + 900 || r.last > 20000, what); // then nothing until it's let go
      assert.ok(!r.after, what);
    }
  }
});

test('holding it again is a new press', () => {
  const r = play([...hold(200, 6, 33), ...hold(8000, 6, 33), ...hold(16000, 6, 33)]);
  assert.ok(r.taps >= 3 && r.taps <= 6, JSON.stringify(r));
  assert.ok(r.last > 18000, 'the third one still gives gas');
});

test('typing is not taken for a held key, and every burst is counted', () => {
  for (const speed of [2, 5, 8, 11]) for (let seed = 1; seed < 30; seed++) { // 11 a second is 130 words a minute
    const times = typing(40, speed, seed);
    const r = play(times, { seed });
    assert.ok(!r.held, `${speed} keys a second, seed ${seed}`);
    assert.ok(r.taps > 40 * speed * 0.6, `${speed} keys a second counted ${r.taps}`);
    assert.ok(r.last > 38000, 'gas to the end');
  }
});

test('typing after a held key counts straight away', () => {
  const r = play([...hold(200, 8, 33), ...typing(5, 6, 3).map((t) => t + 9000)]);
  assert.ok(r.taps > 18, JSON.stringify(r));
});

test('the car only hides for a full-screen app on its own monitor', () => {
  assert.equal(hidesCar(5, 101, 101), false); // nothing is full screen
  for (const state of [2, 3]) {
    assert.equal(hidesCar(state, 101, 101), true);
    assert.equal(hidesCar(state, 202, 101), false); // a game on the other one
    assert.equal(hidesCar(state, 0, 101), true); // can't tell, so play it safe
    assert.equal(hidesCar(state, 202, 0), true);
  }
  assert.equal(hidesCar(4, 202, 101), true); // presenting: out of the way everywhere
});
