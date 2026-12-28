// node --test tests
const test = require('node:test');
const assert = require('node:assert');
const loot = require('../loot');
const Items = require('../shared/items');
const JUNE = new Date(2026, 5, 1); // nothing seasonal
const fresh = (extra) => loot.repair({ ...extra });

test('first crate after a mile, then every 8', () => {
  const s = fresh();
  assert.equal(loot.drive(s, 0.9).length, 0);
  assert.equal(loot.drive(s, 0.2).length, 1);
  assert.equal(loot.drive(s, 7.8).length, 0);
  assert.equal(loot.drive(s, 0.2).length, 1);
});
test('a save from the first version keeps its miles and gets no backlog of crates', () => {
  const s = fresh({ miles: 412.5 });
  assert.equal(s.miles, 412.5);
  assert.equal(loot.drive(s, 0.5).length, 0);
});
test('drops never include starters or souvenirs, and rarities roughly match their weights', () => {
  const seen = {};
  for (let i = 0; i < 40000; i++) {
    const { rarity } = Items.ITEMS[loot.roll(Math.random, loot.droppable(JUNE))];
    seen[rarity] = (seen[rarity] || 0) + 1;
  }
  assert.deepEqual(Object.keys(seen).sort(), ['common', 'epic', 'legendary', 'rare', 'uncommon']);
  assert.ok(Math.abs(seen.epic / 40000 - Items.RARITY.epic.weight / 100) < 0.005);
  assert.ok(Math.abs(seen.legendary / 40000 - Items.RARITY.legendary.weight / 100) < 0.002);
});
test('trading takes exactly 3 spares, keeps one of each, and gives something new', () => {
  const s = fresh({ owned: { 'body.mint': 3, 'topper.duck': 2, 'wheels.donut': 1 } });
  const got = loot.trade(s);
  assert.equal(got.gave.length, loot.TRADE_COST); // the garage shows them going into the machine
  assert.ok(got.isNew);
  assert.equal(s.owned['body.mint'], 1);
  assert.equal(s.owned['topper.duck'], 1);
  assert.equal(s.owned['wheels.donut'], 1);
  assert.equal(loot.trade(s), null);
});
test('you can only give away spares', () => {
  const s = fresh({ owned: { 'body.mint': 2 } });
  assert.ok(loot.giveAway(s, 'body.mint'));
  assert.ok(!loot.giveAway(s, 'body.mint'));
});
test('one souvenir per friend per day, new keepsakes first', () => {
  const s = fresh();
  const got = ['a', 'b', 'c'].map((f) => loot.souvenir(s, f, 'mon').item);
  assert.equal(new Set(got).size, 3);
  assert.equal(loot.souvenir(s, 'a', 'mon'), null);
  assert.ok(loot.souvenir(s, 'a', 'tue'));
});
test('only owned parts go on, and combos are remembered', () => {
  const s = fresh({ owned: { 'wheels.square': 1, 'exhaust.rocket': 1 } });
  assert.ok(!loot.equip(s, 'body', 'body.banana'));
  assert.ok(!loot.equip(s, 'body', 'wheels.square'));
  loot.equip(s, 'wheels', 'wheels.square');
  loot.equip(s, 'exhaust', 'exhaust.rocket');
  assert.deepEqual(s.combos, ['brick']);
});
test('damaged saves and hostile looks are cleaned', () => {
  const s = fresh({ miles: 'x', owned: { nope: 4, 'body.mint': -1, constructor: 2 }, look: { body: 'body.banana' } });
  assert.deepEqual(s.owned, {});
  assert.equal(s.look.body, 'body.hatch');
  assert.equal(Items.cleanLook({ body: '__proto__', horn: 5 }).body, 'body.hatch');
  assert.equal(Items.cleanName('<b>Frog!!</b> the great one'), 'BFROGB THE');
});
test('967 parts to find, and never more than 60 crates in a row without an epic or better', () => {
  assert.equal(Object.values(Items.ITEMS).filter((i) => i.rarity !== 'starter').length, 967);
  assert.equal(Object.values(Items.RARITY).reduce((n, r) => n + r.weight, 0), 100);
  const s = fresh();
  let dry = 0;
  for (let i = 0; i < 3000; i++) {
    const [drop] = loot.drive(s, i ? 8 : 1.01);
    dry = Items.isBig(drop.item) ? 0 : dry + 1;
    assert.ok(dry <= 60);
  }
});
test('every combo uses real parts from two different slots', () => {
  for (const c of Items.COMBOS) {
    const slots = c.parts.map((p) => Items.ITEMS[p].slot);
    assert.equal(new Set(slots).size, 2, c.id);
  }
});
test('every kind of part has a legendary', () => {
  for (const { id } of Items.SLOTS) {
    assert.ok(Object.values(Items.ITEMS).some((i) => i.slot === id && Items.isLegendary(i.id)), id);
  }
});

const kit = (style, body) => Object.fromEntries([body, ...['wheels', 'topper', 'exhaust', 'horn', 'trail'].map((s) => `${s}.${style}`)].map((id) => [id, 1]));

test('every art style has one part for each slot and eight bodies', () => {
  for (const { id, bodies } of Items.STYLES) {
    assert.equal(bodies.length, 8);
    for (const b of bodies) assert.equal(Items.ITEMS[`body.${b}`].style, id);
    for (const slot of ['wheels', 'topper', 'exhaust', 'horn', 'trail']) assert.equal(Items.ITEMS[`${slot}.${id}`].style, id);
  }
});
test('scenery needs the whole set and the body it belongs to', () => {
  const s = fresh({ split: true, owned: kit('clay', 'body.pig') });
  delete s.owned['horn.clay'];
  assert.ok(!loot.equip(s, 'scene', 'body.pig'));
  const drop = loot.grant(s, 'horn.clay');
  assert.equal(drop.set, 'clay');
  assert.equal(loot.grant(s, 'horn.clay').set, undefined);
  assert.ok(loot.equip(s, 'scene', 'body.pig'));
  assert.ok(!loot.equip(s, 'scene', 'body.dino')); // not found yet
  assert.ok(!loot.equip(s, 'scene', 'body.mint')); // has none
  assert.equal(s.look.scene, 'body.pig');
  loot.equip(s, 'body', 'body.mint'); // any car can use it
  assert.equal(s.look.body, 'body.hatch');
  assert.equal(s.look.scene, 'body.pig');
  assert.ok(loot.equip(s, 'scene', null));
  assert.equal(s.look.scene, null);
});
test('scenery follows the car only when it was that car\'s own', () => {
  const s = fresh({ split: true, owned: { ...kit('clay', 'body.pig'), 'body.dino': 1 } });
  loot.equip(s, 'body', 'body.pig');
  loot.equip(s, 'scene', 'body.pig');
  loot.equip(s, 'body', 'body.dino');
  assert.equal(s.look.scene, 'body.dino');
  loot.equip(s, 'scene', 'body.pig');
  loot.equip(s, 'body', 'body.pig');
  loot.equip(s, 'scene', 'body.dino');
  loot.equip(s, 'body', 'body.dino');
  loot.equip(s, 'body', 'body.pig');
  assert.equal(s.look.scene, 'body.pig');
});
test('a save from before sets keeps the wheels and smoke its skins came with', () => {
  const s = fresh({ miles: 90, owned: { 'body.mecha': 1, 'body.mint': 1 }, look: { ...Items.STARTER, body: 'body.mecha' } });
  assert.equal(s.owned['wheels.manga'], 1);
  assert.equal(s.owned['exhaust.manga'], 1);
  assert.equal(s.owned['wheels.clay'], undefined);
  assert.equal(s.look.wheels, 'wheels.manga');
  s.owned['wheels.manga'] = 0;
  assert.equal(loot.repair(s).owned['wheels.manga'], undefined); // only once
});
test('scenery from a friend is only accepted if it is real, and never counts as a worn part', () => {
  assert.equal(Items.cleanLook({ scene: 'body.dino' }).scene, 'body.dino');
  for (const scene of ['body.mint', 'wheels.clay', '__proto__', 7, {}]) assert.equal(Items.cleanLook({ scene }).scene, null);
  assert.ok(!Items.worn(Items.cleanLook({ scene: 'body.dino' })).includes('body.dino'));
});
test('trades mostly help the set closest to done', () => {
  let helped = 0;
  for (let i = 0; i < 400; i++) {
    const s = fresh({ split: true, owned: { ...kit('aero', 'body.pod'), 'body.mint': 4 } });
    delete s.owned['trail.aero'];
    if (loot.trade(s).set === 'aero') helped++;
  }
  assert.ok(helped > 335 && helped < 385, `${helped}`);
});

test('each tier has more parts than the one above it, and set parts turn up more often', () => {
  const size = (rarity) => Object.values(Items.ITEMS).filter((i) => i.rarity === rarity).length;
  const sizes = ['common', 'uncommon', 'rare', 'epic', 'legendary'].map(size);
  for (let i = 1; i < sizes.length; i++) assert.ok(sizes[i - 1] > sizes[i], sizes.join(' '));
  let sets = 0;
  let commons = 0;
  for (let i = 0; i < 40000; i++) {
    const item = Items.ITEMS[loot.roll(Math.random, loot.droppable(JUNE))];
    if (item.rarity !== 'common') continue;
    commons += 1;
    if (item.style) sets += 1;
  }
  assert.ok(Math.abs(commons / 40000 - Items.RARITY.common.weight / 100) < 0.015, 'commons match their weight');
  assert.ok(sets / commons > 0.39 && sets / commons < 0.45, `${sets / commons}`);
});

test('every part has its own name in its slot, a note, and an id that is used once', () => {
  const all = Object.values(Items.ITEMS);
  assert.strictEqual(new Set(all.map((i) => `${i.slot} ${i.name}`)).size, all.length);
  const listed = [...require('fs').readFileSync(require('path').join(__dirname, '../shared/items.js'), 'utf8').matchAll(/^    \['([a-z]+\.[^']+)'/gm)].map((m) => m[1]);
  const ids = [...listed, ...require('../shared/more').map(([id]) => id)];
  assert.strictEqual(new Set(ids).size, ids.length);
  assert.strictEqual(ids.length, all.length);
  for (const i of all) assert.ok(i.note && i.name && !/undefined/.test(i.note), i.id);
});

test('the winter season runs from December 1 to January 6, every year', () => {
  const on = (y, m, d) => (Items.seasonOn(new Date(y, m - 1, d)) || {}).id;
  for (const day of [[2026, 12, 1], [2026, 12, 25], [2027, 1, 1], [2027, 1, 6], [2030, 12, 31]]) assert.equal(on(...day), 'winter', day.join());
  for (const day of [[2026, 11, 30], [2027, 1, 7], [2027, 7, 4]]) assert.equal(on(...day), undefined, day.join());
});
test('holiday parts drop only in season, and never change the odds of a tier', () => {
  const december = new Date(2026, 11, 24);
  assert.ok(loot.droppable(JUNE).every((i) => !i.season));
  let festive = 0;
  let commons = 0;
  for (let i = 0; i < 30000; i++) {
    const item = Items.ITEMS[loot.roll(Math.random, loot.droppable(december))];
    if (item.season) festive += 1;
    if (item.rarity === 'common') commons += 1;
  }
  assert.ok(Math.abs(commons / 30000 - Items.RARITY.common.weight / 100) < 0.015);
  assert.ok(festive / 30000 > 0.28 && festive / 30000 < 0.36, `${festive / 30000}`);
});
test('one present a day in season, never a repeat until you have them all, and yours to keep', () => {
  const s = fresh();
  assert.deepEqual(loot.present(s, Math.random, JUNE), []);
  const got = [];
  for (let d = 1; d <= 20; d++) {
    const [drop] = loot.present(s, Math.random, new Date(2026, 11, d));
    assert.ok(drop.isNew && drop.present);
    got.push(drop.item);
    assert.deepEqual(loot.present(s, Math.random, new Date(2026, 11, d)), []);
  }
  assert.equal(new Set(got).size, 20);
  assert.equal(loot.present(s, Math.random, new Date(2026, 11, 21))[0].isNew, false);
  assert.ok(loot.equip(loot.repair(s), 'body', 'body.reindeer'));
});

test('crates sometimes have an emote you do not have yet, and stop once you have them all', () => {
  const { EMOTES } = require('../shared/emotes');
  const s = fresh({ emotes: { cool: 1, wave: 1, nope: 1, constructor: 1 } });
  assert.deepEqual(s.emotes, { cool: 1 }); // the free ones aren't stored, and junk is dropped
  const got = [];
  for (let i = 0; i < 300; i++) for (const d of loot.drive(s, i ? 8 : 1.01)) if (d.emote) got.push(d.emote);
  const findable = Object.values(EMOTES).filter((e) => e.rarity !== 'starter');
  assert.equal(got.length, findable.length - 1);
  assert.equal(new Set(got).size, got.length);
  assert.ok(!got.includes('cool') && got.every((id) => EMOTES[id].rarity !== 'starter'));
});
test('typed lines keep to letters the car can show', () => {
  const { cleanText, has, MAX_TEXT } = require('../shared/emotes');
  assert.equal(cleanText('  hey <b>you</b>!  race?\n'), 'HEY B YOU B ! RACE?');
  assert.equal(cleanText('x'.repeat(200)).length, MAX_TEXT);
  for (const junk of [null, undefined, {}, '   ', '\u{1F438}']) assert.ok(!/[^A-Z ]/.test(cleanText(junk)));
  assert.equal(cleanText('\u{1F438}'), '');
  assert.ok(has({}, 'wave') && !has({}, 'cool') && has({ cool: 1 }, 'cool') && !has({ toString: 1 }, 'toString'));
});

test('anyone can drive, but only drivers can', () => {
  const s = fresh();
  assert.equal(Items.DRIVERS.length, 13);
  assert.equal(s.look.driver, 'frog');
  assert.ok(loot.equip(s, 'driver', 'raccoon'));
  assert.equal(loot.repair(JSON.parse(JSON.stringify(s))).look.driver, 'raccoon');
  assert.ok(!loot.equip(s, 'driver', 'body.mint'));
  assert.ok(!loot.equip(s, 'driver', null));
  for (const driver of ['__proto__', 'constructor', 7, {}, undefined]) assert.equal(Items.cleanLook({ driver }).driver, 'frog');
  assert.ok(!Items.worn(s.look).includes('raccoon'));
});

test('outfits save a whole look, replace by name, and only put on what you own', () => {
  const s = fresh({ split: true, owned: { ...kit('clay', 'body.pig'), 'topper.duck': 1 } });
  for (const [slot, id] of [['body', 'body.pig'], ['topper', 'topper.duck'], ['driver', 'koala'], ['scene', 'body.pig']]) assert.ok(loot.equip(s, slot, id));
  const look = { ...s.look };
  assert.ok(loot.saveOutfit(s, '  Pig   day <b>'));
  assert.equal(s.outfits[0].name, 'Pig day b');
  for (const slot of ['body', 'topper']) loot.equip(s, slot, null);
  loot.equip(s, 'driver', 'frog');
  loot.equip(s, 'scene', null);
  assert.ok(loot.wearOutfit(s, 0));
  assert.deepEqual(s.look, look);
  loot.equip(s, 'topper', null);
  loot.saveOutfit(s, 'PIG DAY B');
  assert.equal(s.outfits.length, 1);
  assert.equal(s.outfits[0].look.topper, null);
  s.outfits[0].look.wheels = 'wheels.saw'; // not found
  loot.wearOutfit(s, 0);
  assert.notEqual(s.look.wheels, 'wheels.saw');
  for (let i = 0; i < 20; i++) loot.saveOutfit(s, `n${i}`);
  assert.equal(s.outfits.length, loot.MAX_OUTFITS);
  assert.equal(loot.repair(JSON.parse(JSON.stringify(s))).outfits.length, loot.MAX_OUTFITS);
  assert.ok(loot.dropOutfit(s, 0) && !loot.dropOutfit(s, 99) && !loot.wearOutfit(s, -1));
  assert.deepEqual(loot.repair({ outfits: 'x' }).outfits, []);
});
test('a surprise outfit only uses what you own', () => {
  const s = fresh({ split: true, owned: { ...kit('manga', 'body.ninja'), 'wheels.saw': 1 } });
  for (let i = 0; i < 200; i++) {
    loot.surprise(s);
    for (const id of Items.worn(s.look)) assert.ok(loot.count(s, id), id);
    assert.ok(s.look.scene === null || Items.canUseScene(s.owned, s.look.scene));
  }
});

test('achievements pay out once, chain when a prize finishes another, and survive a restart', () => {
  const Goals = require('../shared/goals');
  assert.equal(new Set(Goals.GOALS.map((g) => g.id)).size, Goals.GOALS.length);
  const s = fresh({ miles: 9.5 });
  assert.deepEqual(loot.reward(s), { done: [], drops: [] });
  loot.drive(s, 0.6);
  const first = loot.reward(s);
  assert.ok(first.done.includes('miles1'));
  assert.equal(first.drops.length, first.done.length);
  assert.equal(loot.reward(s).done.length, 0);
  assert.equal(loot.reward(loot.repair(JSON.parse(JSON.stringify(s)))).done.length, 0);
  s.miles = 600;
  const more = loot.reward(s);
  assert.ok(more.done.includes('miles2') && more.done.includes('miles3'));
  const prize = more.drops.find((d) => d.goal === 'Long Hauler');
  assert.ok(['rare', 'epic', 'legendary'].includes(Items.ITEMS[prize.item].rarity));
  // 24 parts and one more from a prize makes 25, which is another achievement.
  const t = fresh({ split: true, owned: Object.fromEntries(Object.values(Items.ITEMS).filter((i) => i.rarity === 'common' && !i.season).slice(0, 24).map((i) => [i.id, 1])), miles: 11 });
  const { done } = loot.reward(t, () => 0.7);
  assert.ok(done.includes('miles1') && done.includes('parts1'), done.join());
});
test('everything can be finished, and damaged counts are repaired', () => {
  const Goals = require('../shared/goals');
  const { EMOTES } = require('../shared/emotes');
  const s = fresh({
    split: true, miles: 99999, owned: Object.fromEntries(Object.values(Items.ITEMS).filter((i) => i.rarity !== 'starter').map((i) => [i.id, 1])),
    emotes: Object.fromEntries(Object.keys(EMOTES).map((id) => [id, 1])), combos: Items.COMBOS.map((c) => c.id),
    stats: { taps: 1e7, crates: 999, trades: 99, wins: 99, honks: 999, visits: 99, days: 999, hopWins: 99, hopBest: 99, hats: 99, trips: 99, pranks: 999 },
  });
  assert.equal(loot.reward(s).done.length, Goals.GOALS.length);
  const bad = loot.repair({ stats: { taps: -5, wins: 'x', junk: 9 }, goals: { nope: 1, miles1: 1 } });
  assert.deepEqual([bad.stats.taps, bad.stats.wins, bad.stats.junk], [0, 0, undefined]);
  assert.deepEqual(bad.goals, { miles1: 1 });
});
test('a day counts once', () => {
  const s = fresh();
  for (const d of [1, 1, 1, 2, 5]) loot.newDay(s, new Date(2026, 5, d));
  assert.equal(s.stats.days, 3);
});

test('every kind of part has at least 3 legendaries and 5 epics', () => {
  for (const { id } of Items.SLOTS) {
    const n = (r) => Object.values(Items.ITEMS).filter((i) => i.slot === id && i.rarity === r).length;
    assert.ok(n('legendary') >= 3 && n('epic') >= 5, `${id}: ${n('legendary')} and ${n('epic')}`);
  }
});
test('the chart shows what really comes out of crates', () => {
  const odds = Items.odds();
  assert.ok(Math.abs(Object.values(odds).reduce((a, b) => a + b, 0) - 100) < 1e-9);
  const s = fresh();
  const got = {};
  const N = 150000;
  for (let i = 0; i < N; i++) {
    s.owned = {};
    s.fresh = [];
    const { rarity } = Items.ITEMS[loot.drive(s, i ? 8 : 1.01)[0].item];
    got[rarity] = (got[rarity] || 0) + 1;
  }
  for (const r of ['common', 'uncommon', 'rare', 'epic', 'legendary']) {
    const share = (got[r] / N) * 100;
    assert.ok(Math.abs(share - odds[r]) < Math.max(0.12, odds[r] * 0.05), `${r}: ${share} against ${odds[r]}`);
  }
  const readme = require('fs').readFileSync(require('path').join(__dirname, '../README.md'), 'utf8');
  for (const r of ['common', 'uncommon', 'rare', 'epic', 'legendary']) {
    const n = Object.values(Items.ITEMS).filter((i) => i.rarity === r).length;
    assert.ok(readme.includes(`| ${Items.RARITY[r].name} | ${+odds[r].toFixed(1)}% | ${n} |`), r);
  }
});
test('trades never hand out an epic or a legendary, even when nothing else is left', () => {
  const s = fresh({ split: true, owned: Object.fromEntries(Object.values(Items.ITEMS).filter((i) => i.rarity !== 'starter' && !Items.isBig(i.id)).map((i) => [i.id, 9])) });
  for (let i = 0; i < 400; i++) assert.ok(!Items.isBig(loot.trade(s).item));
});

// ---------- Frog Hop ----------
const Hop = require('../shared/hoprules');
// Plays with perfect foresight: hops only when standing still would end it, at the last moment that works.
function careful(seed, traffic, slot = 0, limit = 120) {
  const course = new Hop.Course(seed);
  const next = Hop.random(seed + 9);
  if (traffic) for (let k = 0; k < limit + 3; k++) if (next() < 0.6) course.take(k, 'friend', next() < 0.5 ? 'fly' : 'car');
  const dt = 1 / 120;
  const survives = (from, clock, k, holdFor) => {
    const b = { ...from };
    if (holdFor) Hop.press(b);
    for (let i = 1; i < 110; i++) {
      if (i * dt > holdFor) Hop.release(b);
      Hop.run(b, dt);
      for (const item of [course.get(k), course.get(k + 1)]) {
        const touch = Hop.touch(b, item, item.d - Hop.distanceAt(clock + i * dt) + slot);
        if (touch === 'hit') return false;
        if (touch) Hop.bounce(b);
      }
      if (!b.air && i > 50) return true;
    }
    return true;
  };
  const b = Hop.newBody();
  let letGoAt = 0;
  let k = 0;
  for (let clock = dt; k < limit; clock += dt) {
    if (!b.air && !survives(b, clock, k, 0)) {
      const hold = [0.02, 0.12, 0.3].find((h) => survives(b, clock, k, h));
      if (hold) {
        Hop.press(b);
        letGoAt = clock + hold;
      }
    }
    if (clock > letGoAt) Hop.release(b);
    Hop.run(b, dt);
    const item = course.get(k);
    const x = item.d - Hop.distanceAt(clock) + slot;
    const touch = Hop.touch(b, item, x);
    if (touch === 'hit') return k;
    if (touch) Hop.bounce(b);
    if (Hop.passed(item, x)) k += 1;
  }
  return k;
}
test('every Frog Hop course can be survived, from any place in line and whatever friends drive at you', () => {
  for (let seed = 1; seed <= 25; seed++) {
    assert.equal(careful(seed * 101, false, (seed % 8) * Hop.SLOT), 120, `plain ${seed}`);
    assert.equal(careful(seed * 101, true, (seed % 8) * Hop.SLOT), 120, `traffic ${seed}`);
  }
});
test('the same seed is the same course, and two friends after one car agree on who gets it', () => {
  const [a, b] = [new Hop.Course(7), new Hop.Course(7)];
  assert.ok(a.take(5, 'bbb', 'fly') && a.take(5, 'aaa', 'car'));
  assert.ok(b.take(5, 'aaa', 'car') && !b.take(5, 'bbb', 'fly'));
  for (let k = 0; k < 60; k++) assert.deepEqual(a.get(k), b.get(k));
});
test('the best Frog Hop only goes up, and nonsense is ignored', () => {
  const s = fresh();
  for (const n of [12, 7, NaN, -3, 1e9, '40']) loot.hopped(s, n, false);
  loot.hopped(s, 3, true);
  assert.deepEqual([s.stats.hopBest, s.stats.hopWins], [12, 1]);
});

const Trips = require('../shared/trips');
const player = (id, extra) => fresh({ playerId: id, name: id.slice(0, 3), ...extra });
const [ZACH, LUKE, MO] = ['zach00000001', 'luke00000001', 'mo0000000001'];
const swap = (a, b) => {
  const [x, y] = [Trips.clean(JSON.parse(JSON.stringify(a.trips))), Trips.clean(JSON.parse(JSON.stringify(b.trips)))];
  a.trips = Trips.merge(a.trips, y);
  b.trips = Trips.merge(b.trips, x);
};
test('friends share a road trip: solo miles count, nothing counts twice, everyone who drove gets the prize', () => {
  const a = player(ZACH);
  const b = player(LUKE);
  loot.tripPick(a, [LUKE], 'trip00000001');
  swap(a, b);
  loot.tripPick(b, [ZACH]);
  assert.equal(a.trip, b.trip);
  assert.equal(loot.tripNews(a, Math.random, JUNE).started.miles, 100);
  loot.tripMiles(a, 30);
  loot.tripMiles(b, 15);
  for (let i = 0; i < 5; i++) swap(a, b);
  assert.equal(Trips.total(loot.onTrip(a)), 45);
  assert.deepEqual(loot.onTrip(a).miles, loot.onTrip(b).miles);
  assert.deepEqual(loot.tripNews(a, Math.random, JUNE).stops, [{ name: 'Pancake House', left: 3 }].map((s) => ({ ...s, name: Trips.stop(loot.onTrip(a), 2) })));
  assert.equal(loot.tripNews(a, Math.random, JUNE).stops.length, 0); // told once
  loot.tripMiles(a, 60); // finishes it while Luke's away
  const end = loot.tripNews(a, Math.random, JUNE);
  assert.equal(end.drops.length, 1);
  assert.ok(['rare', 'epic', 'legendary'].includes(Items.ITEMS[end.drops[0].item].rarity));
  assert.equal(loot.tripNews(a, Math.random, JUNE).drops.length, 0);
  loot.tripPick(a, [LUKE], 'trip00000002');
  assert.equal(loot.onTrip(a).no, 2);
  assert.equal(Trips.length(loot.onTrip(a)), 250);
  swap(a, b); // they meet again, and he hears about it
  loot.tripPick(b, [ZACH]);
  assert.equal(loot.tripNews(b, Math.random, JUNE).drops.length, 1);
  assert.equal(b.trip, a.trip);
  assert.deepEqual([a.stats.trips, b.stats.trips], [1, 1]);
});
test('groups that mix all land on the same trip, and the other one is kept', () => {
  const [a, b, c] = [player(ZACH), player(LUKE), player(MO)];
  loot.tripPick(a, [LUKE], 'trip0000000a');
  swap(a, b);
  loot.tripPick(b, [ZACH]);
  loot.tripMiles(a, 10);
  loot.tripPick(c, [LUKE], 'trip0000000c');
  loot.tripMiles(c, 60);
  for (const [x, y] of [[a, b], [b, c], [a, c], [a, b]]) swap(x, y);
  loot.tripPick(a, [LUKE, MO]);
  loot.tripPick(b, [ZACH, MO]);
  loot.tripPick(c, [ZACH, LUKE]);
  assert.deepEqual([a.trip, b.trip, c.trip], Array(3).fill('trip0000000a')); // two of the three were on it
  assert.ok(c.trips.some((t) => t.id === 'trip0000000c'));
  swap(a, c);
  loot.tripPick(c, [ZACH, LUKE]);
  assert.equal(c.trip, 'trip0000000a');
});
test('trips from the network are checked', () => {
  const bad = Trips.clean([{ id: 'x' }, null, { id: 'trip00000001', no: 1, miles: { [ZACH]: 1e9, '<b>': 5, [LUKE]: -4, [MO]: 'x' }, names: { [ZACH]: '<script>' } }, { id: 'trip00000002', no: -1, miles: {} }]);
  assert.equal(bad.length, 1);
  assert.deepEqual(bad[0].miles, { [ZACH]: 1000 });
  assert.ok(!/[<>]/.test(bad[0].names[ZACH]));
  assert.deepEqual(Trips.clean('nope'), []);
  assert.deepEqual(loot.repair({ trips: 7, trip: 'zz', tripsDone: null }).trips, []);
});

test("a friend passing your best is news once, and only when it's really news", () => {
  const s = fresh();
  loot.hopped(s, 20, false);
  loot.raced(s, 15000);
  loot.raced(s, 16000);
  loot.raced(s, 10); // impossible
  assert.equal(s.stats.raceBest, 15000);
  const say = (hop, race) => loot.friendScore(s, LUKE, { name: 'luke', hop, race }).map((b) => b.game);
  assert.deepEqual(say(50, 0), []); // first time we've heard from him
  assert.deepEqual(say(55, 0), []); // he was ahead already
  loot.hopped(s, 60, false);
  assert.deepEqual(say(61, 14000), ['hop', 'race']);
  assert.deepEqual(say(61, 14000), []);
  assert.deepEqual(say(3, 0), []);
  assert.deepEqual([s.scores[LUKE].hop, s.scores[LUKE].race], [61, 14000]); // an old message doesn't undo it
  assert.deepEqual(loot.friendScore(s, MO, null), []);
  for (let i = 0; i < 60; i++) loot.friendScore(s, `friend${1000 + i}`, { hop: 5 });
  assert.ok(Object.keys(s.scores).length <= 40);
});

test('mail: a gift leaves when sent, arrives once, and comes back if taken back', () => {
  const a = player(ZACH, { owned: { 'topper.tophat': 3 } });
  const b = player(LUKE);
  const mail = (id, more) => ({ id: `mail${id}0000`, ...more });
  assert.ok(loot.sendMail(a, LUKE, mail(1, { kind: 'gift', item: 'topper.tophat' })));
  assert.ok(loot.sendMail(a, LUKE, mail(2, { kind: 'gift', item: 'topper.tophat' })));
  assert.ok(!loot.sendMail(a, LUKE, mail(3, { kind: 'gift', item: 'topper.tophat' }))); // that would be the last one
  assert.equal(a.owned['topper.tophat'], 1);
  assert.equal(loot.mailBack(a, (m) => m.id === 'mail20000'), 1);
  assert.equal(a.owned['topper.tophat'], 2);
  const { to, ...piece } = a.outbox[0];
  for (let i = 0; i < 3; i++) assert.ok(loot.mailIn(b, ZACH, 'zach', piece));
  assert.equal(b.inbox.length, 1);
  assert.equal(loot.openMail(b, piece.id).drop.from, 'ZACH');
  assert.equal(b.owned['topper.tophat'], 1);
  assert.ok(loot.mailIn(b, ZACH, 'zach', piece)); // sent again because the answer got lost
  assert.equal(b.inbox.length, 0);
  assert.equal(loot.openMail(b, piece.id), null);
  for (const bad of [null, {}, mail(5, { kind: 'gift', item: 'body.hatch' }), mail(6, { kind: 'gift', item: '__proto__' }), mail(7, { kind: 'note', text: '   ' }), mail(8, { kind: 'prank', prank: 'constructor' }), { id: '../x', kind: 'note', text: 'hi' }]) assert.ok(!loot.mailIn(b, ZACH, 'zach', bad));
  for (let i = 0; i < 9; i++) loot.sendMail(a, MO, mail(`x${i}`, { kind: 'note', text: 'hi' }));
  assert.equal(a.outbox.filter((m) => m.to === MO).length, 5);
  assert.equal(loot.repair(JSON.parse(JSON.stringify(a))).outbox.length, a.outbox.length);
});

test('each car keeps its own record and tells you about a badge once', () => {
  const s = fresh({ owned: { 'body.bathtub': 1 } });
  loot.drive(s, 26, Math.random, JUNE);
  assert.deepEqual(loot.newBadges(s), ['miles1']);
  assert.deepEqual(loot.newBadges(s), []);
  loot.equip(s, 'body', 'body.bathtub');
  loot.drive(s, 3, Math.random, JUNE);
  for (let i = 0; i < 5; i++) loot.tally(s, 'wins');
  loot.hopped(s, 30, false);
  loot.hopped(s, 4, false);
  assert.deepEqual(loot.newBadges(s), ['wins', 'hop']);
  assert.deepEqual([s.cars['body.hatch'].miles, s.cars['body.bathtub'].miles, s.cars['body.bathtub'].hop], [26, 3, 30]);
  assert.equal(s.miles, 29);
  const back = loot.repair(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(back.cars, s.cars);
  assert.deepEqual(loot.newBadges(back), []);
  assert.deepEqual(loot.repair({ cars: { junk: { miles: 5 }, 'body.hatch': { miles: 'x', wins: -3 } }, badges: 4 }).cars, { 'body.hatch': { miles: 0, wins: 0, hop: 0, hats: 0, trips: 0 } });
});

test('the mud bomb: one a day, mailed ones count, and it comes back if it never got there', () => {
  const save = loot.repair({});
  const [mon, late, tue] = [new Date(2026, 11, 21, 9), new Date(2026, 11, 21, 23, 59), new Date(2026, 11, 22, 0, 1)];
  const mud = (id) => ({ id: `mudmail${id}`, kind: 'prank', prank: 'mud' });
  assert.ok(loot.mudReady(save, mon));
  assert.ok(loot.throwMud(save, mon));
  assert.ok(!loot.throwMud(save, late));
  assert.ok(!loot.sendMail(save, 'luke', mud(1), late));
  assert.equal(save.outbox.length, 0);
  assert.ok(loot.sendMail(save, 'luke', { id: 'piemail1', kind: 'prank', prank: 'pie' }, late)); // the others are still free
  assert.ok(!loot.mudReady(loot.repair(JSON.parse(JSON.stringify(save))), late)); // a restart doesn't help
  loot.mudBack(save); // it missed
  assert.ok(loot.sendMail(save, 'luke', mud(2), late));
  assert.ok(!loot.throwMud(save, late));
  loot.mailBack(save, (m) => m.id === 'mudmail2');
  assert.ok(loot.throwMud(save, late));
  assert.ok(loot.sendMail(save, 'luke', mud(3), tue)); // a new day
  assert.ok(!loot.throwMud(save, tue));
  // Yesterday's mail coming back doesn't hand out a second one today.
  const old = loot.repair({});
  loot.sendMail(old, 'luke', mud(4), mon);
  loot.throwMud(old, tue);
  loot.mailBack(old, () => true);
  assert.ok(!loot.mudReady(old, tue));
});

test('the shop sign keeps only what can be painted', () => {
  assert.equal(Items.cleanSign("  zach\u2019s   auto & hats! <b>"), "ZACH'S AUTO & HATS");
  assert.equal(Items.cleanSign('\u{1F438}'), '');
  assert.equal(fresh({ shopName: 'x'.repeat(60) }).shopName.length, Items.SIGN_LONGEST);
  assert.equal(fresh({ shopName: { a: 1 } }).shopName.length <= Items.SIGN_LONGEST, true);
  assert.equal(fresh().shopName, '');
});
test('every part, driver, emote and background has a picture, and they match how things look now', () => {
  const fs = require('node:fs');
  const { DIR, STAMP, stamp } = require('../build/pictures');
  const { EMOTES } = require('../shared/emotes');
  const need = [
    ...Object.keys(Items.ITEMS),
    ...Items.DRIVERS.map((d) => `driver.${d.id}`),
    ...Object.keys(EMOTES).map((id) => `emote.${id}`),
    ...Items.STYLES.flatMap((s) => s.bodies.map((b) => `scene.${b}`)),
  ];
  const there = new Set(fs.readdirSync(DIR));
  assert.deepEqual(need.filter((name) => !there.has(`${name}.webp`)), []);
  assert.equal(fs.readFileSync(STAMP, 'utf8').trim(), stamp(), 'something looks different now: run npm run pictures');
});
