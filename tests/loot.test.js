// node --test tests
const test = require('node:test');
const assert = require('node:assert');
const loot = require('../loot');
const Items = require('../shared/items');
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
    const { rarity } = Items.ITEMS[loot.roll()];
    seen[rarity] = (seen[rarity] || 0) + 1;
  }
  assert.deepEqual(Object.keys(seen).sort(), ['common', 'epic', 'legendary', 'rare', 'uncommon']);
  assert.ok(Math.abs(seen.epic / 40000 - 0.05) < 0.006);
  assert.ok(Math.abs(seen.legendary / 40000 - 0.02) < 0.003);
});
test('trading takes exactly 3 spares, keeps one of each, and gives something new', () => {
  const s = fresh({ owned: { 'body.mint': 3, 'topper.duck': 2, 'wheels.donut': 1 } });
  const got = loot.trade(s);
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
test('79 parts to find, and never more than 24 crates in a row without an epic or better', () => {
  assert.equal(Object.values(Items.ITEMS).filter((i) => i.rarity !== 'starter').length, 79);
  assert.equal(Object.values(Items.RARITY).reduce((n, r) => n + r.weight, 0), 100);
  const s = fresh();
  let dry = 0;
  for (let i = 0; i < 3000; i++) {
    const [drop] = loot.drive(s, i ? 8 : 1.01);
    dry = Items.isBig(drop.item) ? 0 : dry + 1;
    assert.ok(dry <= 24);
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
