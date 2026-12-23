// What you own and how you get more of it. Pure functions over the save object, no Electron.
const Items = require('./shared/items');

const FIRST_DROP = 1; // miles
const DROP_EVERY = 8; // about 30 minutes of cruising, or 10 of steady typing
const TRADE_COST = 3;
const SET_HELP = 0.9; // how often a trade goes toward the set you're closest to finishing
// How many of the parts in these tiers are set parts, so the everyday ones can't bury them.
const SET_SHARE = { common: 0.42, uncommon: 0.42, rare: 0.5 };
const LUCKY_AFTER = 24; // this many crates without an epic or better, and the next one has one
const SOUVENIRS = Object.values(Items.ITEMS).filter((i) => i.rarity === 'souvenir');
const DROPPABLE = Object.values(Items.ITEMS).filter((i) => Items.RARITY[i.rarity].weight > 0);

const isStarter = (id) => Items.ITEMS[id].rarity === 'starter';
const count = (save, id) => (isStarter(id) ? 1 : save.owned[id] || 0);
const extras = (save, id) => Math.max(0, (save.owned[id] || 0) - 1);
const totalExtras = (save) => Object.keys(save.owned).reduce((n, id) => n + extras(save, id), 0);
const pick = (list, rand) => list[Math.min(list.length - 1, Math.floor(rand() * list.length))];

// Fills in anything missing or damaged, including saves from the version before drops.
function repair(save) {
  save.miles = Number.isFinite(save.miles) && save.miles >= 0 ? save.miles : 0;
  if (!Number.isFinite(save.nextDrop)) save.nextDrop = save.miles + FIRST_DROP;
  const owned = {};
  for (const [id, n] of Object.entries(save.owned || {})) {
    if (Object.hasOwn(Items.ITEMS, id) && !isStarter(id) && n > 0) owned[id] = Math.floor(n);
  }
  save.owned = owned;
  // Skins used to bring their own wheels and smoke. Now those are parts, so anyone who already had
  // a skin keeps the ones that came with it.
  if (!save.split) {
    for (const id of Object.keys(owned)) {
      const { slot, style } = Items.ITEMS[id];
      if (slot === 'body' && style) for (const part of [`wheels.${style}`, `exhaust.${style}`]) owned[part] = owned[part] || 1;
    }
    const { style } = Items.ITEMS[Items.cleanLook(save.look).body];
    if (style && save.look && owned[save.look.body]) {
      if (save.look.wheels === 'wheels.stock') save.look.wheels = `wheels.${style}`;
      if (save.look.exhaust === 'exhaust.stock') save.look.exhaust = `exhaust.${style}`;
    }
    save.split = true;
  }
  save.look = Items.cleanLook(save.look);
  for (const { id: slot } of Items.SLOTS) {
    if (save.look[slot] && !count(save, save.look[slot])) save.look[slot] = Items.STARTER[slot];
  }
  if (!Items.canUseScene(owned, save.look.scene)) save.look.scene = null;
  save.fresh = (save.fresh || []).filter((id) => owned[id]);
  save.combos = (save.combos || []).filter((id) => Items.COMBOS.some((c) => c.id === id));
  save.souvenirDays = save.souvenirDays || {};
  save.dry = Number.isInteger(save.dry) && save.dry > 0 ? save.dry : 0;
  return save;
}

// Adds a part. If it was the last one a set needed, the result says which set.
function grant(save, id) {
  const isNew = !save.owned[id];
  const { style } = Items.ITEMS[id];
  const wasDone = style && Items.setProgress(save.owned, style).done;
  save.owned[id] = (save.owned[id] || 0) + 1;
  if (isNew) save.fresh.push(id);
  const drop = { item: id, isNew };
  if (style && !wasDone && Items.setProgress(save.owned, style).done) drop.set = style;
  return drop;
}

function roll(rand = Math.random, pool = DROPPABLE) {
  const tiers = [...new Set(pool.map((i) => i.rarity))];
  const total = tiers.reduce((n, t) => n + Items.RARITY[t].weight, 0);
  let r = rand() * total;
  const tier = tiers.find((t) => (r -= Items.RARITY[t].weight) < 0) || tiers[tiers.length - 1];
  const items = pool.filter((i) => i.rarity === tier);
  const inSets = items.filter((i) => i.style);
  const others = items.filter((i) => !i.style);
  if (!SET_SHARE[tier] || !inSets.length || !others.length) return pick(items, rand).id;
  return pick(rand() < SET_SHARE[tier] ? inSets : others, rand).id;
}

// Adds distance and returns any drops it earned.
function drive(save, miles, rand = Math.random) {
  const drops = [];
  save.miles += miles;
  while (save.miles >= save.nextDrop) {
    save.nextDrop += DROP_EVERY;
    const lucky = save.dry >= LUCKY_AFTER;
    const id = roll(rand, lucky ? DROPPABLE.filter((i) => Items.isBig(i.id)) : DROPPABLE);
    save.dry = Items.isBig(id) ? 0 : save.dry + 1;
    drops.push(grant(save, id));
  }
  return drops;
}

// Parts that would bring the set closest to done one step closer.
function nextForSet(save) {
  const open = Items.STYLES.map(({ id }) => ({ id, ...Items.setProgress(save.owned, id) })).filter((s) => !s.done);
  if (!open.length) return [];
  const { id, have } = open.sort((a, b) => b.have.length - a.have.length)[0];
  return DROPPABLE.filter((i) => i.style === id && !have.includes(i.slot));
}

// Swaps three spare parts for one you don't have yet (or a random one if you have them all).
function trade(save, rand = Math.random) {
  if (totalExtras(save) < TRADE_COST) return null;
  for (let i = 0; i < TRADE_COST; i++) {
    const most = Object.keys(save.owned).sort((a, b) => extras(save, b) - extras(save, a))[0];
    save.owned[most] -= 1;
  }
  const missing = DROPPABLE.filter((i) => !save.owned[i.id]);
  const needed = nextForSet(save);
  if (needed.length && rand() < SET_HELP) return grant(save, roll(rand, needed));
  return grant(save, roll(rand, missing.length ? missing : DROPPABLE));
}

function giveAway(save, id) {
  if (!extras(save, id)) return false;
  save.owned[id] -= 1;
  return true;
}

// One souvenir per friend per day: a new keepsake first, then ordinary parts.
function souvenir(save, friendId, day, rand = Math.random) {
  if (save.souvenirDays[friendId] === day) return null;
  save.souvenirDays = Object.fromEntries(
    Object.entries(save.souvenirDays).filter(([, d]) => d === day)
  );
  save.souvenirDays[friendId] = day;
  const missing = SOUVENIRS.filter((i) => !save.owned[i.id]);
  return grant(save, missing.length ? pick(missing, rand).id : roll(rand));
}

function equip(save, slot, id) {
  if (slot === 'scene') {
    if (id !== null && !Items.canUseScene(save.owned, id)) return false;
    save.look.scene = id;
    return true;
  }
  if (id === null) {
    save.look[slot] = Items.STARTER[slot];
    return true;
  }
  const item = Object.hasOwn(Items.ITEMS, id) ? Items.ITEMS[id] : null;
  if (!item || item.slot !== slot || !count(save, id)) return false;
  // Scenery that belonged to the last body gives way to the new one's, if that's unlocked too.
  if (slot === 'body' && save.look.scene && save.look.scene === save.look.body && Items.canUseScene(save.owned, id)) save.look.scene = id;
  save.look[slot] = id;
  for (const c of Items.combosFor(save.look)) if (!save.combos.includes(c)) save.combos.push(c);
  return true;
}

module.exports = {
  DROP_EVERY, TRADE_COST, LUCKY_AFTER, repair, grant, roll, drive, trade, giveAway, souvenir, equip, extras,
  totalExtras, count,
};
