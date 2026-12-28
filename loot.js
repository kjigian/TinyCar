// What you own and how you get more of it. Pure functions over the save object, no Electron.
const Items = require('./shared/items');
const { EMOTES, cleanText } = require('./shared/emotes');
const Goals = require('./shared/goals');
const Trips = require('./shared/trips');
const History = require('./shared/history');

const FIRST_DROP = 1; // miles
const DROP_EVERY = 8; // about 30 minutes of cruising, or 10 of steady typing
const TRADE_COST = 3;
const SET_HELP = 0.9; // how often a trade goes toward the set you're closest to finishing
// How many of the parts in these tiers are set parts, so the everyday ones can't bury them.
const SET_SHARE = { common: 0.42, uncommon: 0.42, rare: 0.5 };
const EMOTE_CHANCE = 0.4; // that a crate has an emote in it too, until you have them all
const STATS = ['taps', 'crates', 'trades', 'wins', 'honks', 'visits', 'days', 'hopWins', 'hopBest', 'hats', 'trips', 'raceBest', 'pranks'];
const MAX_OUTFITS = 12;
const MAX_SCORES = 40;
const FASTEST = 6000; // milliseconds; nobody can finish a race quicker than this
const { LUCKY_AFTER } = Items;
const SOUVENIRS = Object.values(Items.ITEMS).filter((i) => i.rarity === 'souvenir');
const SEASON_SHARE = 0.35; // of the parts in a tier while a season is on
const DROPS = Object.values(Items.ITEMS).filter((i) => Items.RARITY[i.rarity].weight > 0);
// What can turn up on a given day: everything, minus the parts whose season isn't on.
function droppable(now = new Date()) {
  const season = Items.seasonOn(now);
  return DROPS.filter((i) => !i.season || (season && i.season === season.id));
}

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
  const tidy = (counts) => Object.fromEntries(STATS.map((k) => [k, counts && Number.isFinite(counts[k]) && counts[k] > 0 ? Math.floor(counts[k]) : 0]));
  save.stats = tidy(save.stats);
  save.goals = Object.fromEntries(Goals.GOALS.filter((g) => save.goals && Object.hasOwn(save.goals, g.id)).map((g) => [g.id, 1]));
  save.outfits = (Array.isArray(save.outfits) ? save.outfits : []).filter((o) => o && o.look).slice(0, MAX_OUTFITS).map((o) => ({ name: outfitName(o.name) || 'OUTFIT', look: Items.cleanLook(o.look) }));
  save.shopName = Items.cleanSign(save.shopName);
  save.fresh = (save.fresh || []).filter((id) => owned[id]);
  save.combos = (save.combos || []).filter((id) => Items.COMBOS.some((c) => c.id === id));
  save.emotes = Object.fromEntries(Object.keys(save.emotes || {}).filter((id) => Object.hasOwn(EMOTES, id) && EMOTES[id].rarity !== 'starter').map((id) => [id, 1]));
  save.souvenirDays = save.souvenirDays || {};
  save.scores = Object.fromEntries(Object.entries(save.scores && typeof save.scores === 'object' ? save.scores : {}).map(([id, s]) => [id, cleanScore(s)]).filter(([, s]) => s).slice(-MAX_SCORES)); // friends' best scores
  const mail = (list, more) => (Array.isArray(list) ? list : []).map((m) => cleanMail(m) && more(m) && { ...cleanMail(m), ...more(m) }).filter(Boolean).slice(0, MOST_MAIL);
  save.outbox = mail(save.outbox, (m) => typeof m.to === 'string' && { to: m.to });
  save.inbox = mail(save.inbox, (m) => typeof m.from === 'string' && { from: m.from, name: Items.cleanName(m.name) || 'FROG' });
  save.mailSeen = (Array.isArray(save.mailSeen) ? save.mailSeen : []).filter((id) => typeof id === 'string').slice(-300);
  save.cars = Object.fromEntries(Object.entries(save.cars && typeof save.cars === 'object' ? save.cars : {}).filter(([id]) => Object.hasOwn(Items.ITEMS, id) && Items.ITEMS[id].slot === 'body').map(([id, c]) => [id, History.clean(c)])); // what each car has done
  save.badges = Object.fromEntries(Object.keys(save.cars).map((id) => [id, save.badges && Array.isArray(save.badges[id]) ? save.badges[id].filter((b) => History.BADGES.some((x) => x.id === b)) : []])); // the ones you've been told about
  save.trips = Trips.clean(save.trips);
  if (!save.trips.some((t) => t.id === save.trip)) save.trip = null; // the one you're on
  save.tripSeen = save.tripSeen && Number.isInteger(save.tripSeen.legs) ? save.tripSeen : null; // the last stop you heard about
  save.tripsDone = Object.fromEntries(Object.entries(save.tripsDone || {}).filter(([, no]) => Number.isInteger(no)).slice(-60)); // id -> number, prize handed out
  if (typeof save.mudDay !== 'string') save.mudDay = save.mudMail = null; // the day you last threw one, and which mail it was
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

function roll(rand = Math.random, pool = droppable()) {
  const tiers = [...new Set(pool.map((i) => i.rarity))];
  const total = tiers.reduce((n, t) => n + Items.RARITY[t].weight, 0);
  let r = rand() * total;
  const tier = tiers.find((t) => (r -= Items.RARITY[t].weight) < 0) || tiers[tiers.length - 1];
  let items = pool.filter((i) => i.rarity === tier);
  const festive = items.filter((i) => i.season);
  if (festive.length) {
    items = items.filter((i) => !i.season);
    if (!items.length || rand() < SEASON_SHARE) return pick(festive, rand).id;
  }
  const inSets = items.filter((i) => i.style);
  const others = items.filter((i) => !i.style);
  if (!SET_SHARE[tier] || !inSets.length || !others.length) return pick(items, rand).id;
  return pick(rand() < SET_SHARE[tier] ? inSets : others, rand).id;
}

// Some crates have an emote in them as well, always one you don't have.
function findEmote(save, rand = Math.random) {
  const missing = Object.values(EMOTES).filter((e) => e.rarity !== 'starter' && !save.emotes[e.id]);
  if (!missing.length || rand() >= EMOTE_CHANCE) return null;
  const total = missing.reduce((n, e) => n + Items.RARITY[e.rarity].weight, 0);
  let r = rand() * total;
  const { id } = missing.find((e) => (r -= Items.RARITY[e.rarity].weight) < 0) || missing[missing.length - 1];
  save.emotes[id] = 1;
  return id;
}

// Adds distance and returns any drops it earned.
function drive(save, miles, rand = Math.random, now = new Date()) {
  const drops = [];
  const pool = droppable(now);
  save.miles += miles;
  carDid(save, 'miles', miles);
  while (save.miles >= save.nextDrop) {
    save.nextDrop += DROP_EVERY;
    const lucky = save.dry >= LUCKY_AFTER;
    const id = roll(rand, lucky ? pool.filter((i) => Items.isBig(i.id)) : pool);
    save.dry = Items.isBig(id) ? 0 : save.dry + 1;
    const emote = findEmote(save, rand);
    drops.push(emote ? { ...grant(save, id), emote } : grant(save, id));
  }
  return drops;
}

// Parts that would bring the set closest to done one step closer.
function nextForSet(save) {
  const open = Items.STYLES.map(({ id }) => ({ id, ...Items.setProgress(save.owned, id) })).filter((s) => !s.done);
  if (!open.length) return [];
  const { id, have } = open.sort((a, b) => b.have.length - a.have.length)[0];
  return DROPS.filter((i) => i.style === id && !have.includes(i.slot) && !Items.isBig(i.id));
}

// Swaps three spare parts for a common, uncommon or rare one you don't have yet. Epics and legendaries
// have to come out of a crate, or trading would hand them all over in the end.
function trade(save, rand = Math.random) {
  if (totalExtras(save) < TRADE_COST) return null;
  const gave = [];
  for (let i = 0; i < TRADE_COST; i++) {
    const most = Object.keys(save.owned).sort((a, b) => extras(save, b) - extras(save, a))[0];
    save.owned[most] -= 1;
    gave.push(most);
  }
  const pool = droppable().filter((i) => !Items.isBig(i.id));
  const missing = pool.filter((i) => !save.owned[i.id]);
  const needed = nextForSet(save);
  if (needed.length && rand() < SET_HELP) return { ...grant(save, roll(rand, needed)), gave };
  return { ...grant(save, roll(rand, missing.length ? missing : pool)), gave };
}

// ---------- achievements ----------
function tally(save, stat, n = 1) {
  if (STATS.includes(stat)) save.stats[stat] += n;
  if (stat !== 'hop' && History.KEPT.includes(stat)) carDid(save, stat, n);
}
// Goes on the record of the car you're in.
function carDid(save, what, n) {
  const { body } = save.look;
  const car = History.of(save.cars, body);
  car[what] = what === 'hop' ? Math.max(car.hop, n) : car[what] + n;
  save.cars[body] = car;
}
// Badges the car you're in has earned since this was last asked.
function newBadges(save) {
  const { body } = save.look;
  const now = History.earned(History.of(save.cars, body)).map((b) => b.id);
  const known = save.badges[body] || [];
  if (now.length > known.length) save.badges[body] = now;
  return now.filter((id) => !known.includes(id));
}
// After a round of Frog Hop: how many cars you cleared, and whether you beat your friends.
function hopped(save, score, won) {
  if (Number.isInteger(score) && score >= 0 && score < 10000) {
    save.stats.hopBest = Math.max(save.stats.hopBest, score);
    if (score) carDid(save, 'hop', score);
  }
  if (won) tally(save, 'hopWins');
}

// Your own quarter mile, in milliseconds. Anything too quick to be real is ignored.
function raced(save, ms) {
  if (Number.isInteger(ms) && ms >= FASTEST && ms <= 60000 && (!save.stats.raceBest || ms < save.stats.raceBest)) save.stats.raceBest = ms;
}

// ---------- friends' best scores ----------
function cleanScore(s) {
  if (!s || typeof s !== 'object') return null;
  const whole = (n, lo, hi) => (Number.isInteger(n) && n >= lo && n <= hi ? n : 0);
  return { name: Items.cleanName(s.name) || 'FROG', hop: whole(s.hop, 1, 9999), race: whole(s.race, FASTEST, 60000), look: s.look ? Items.cleanLook(s.look) : null };
}
// Writes down a friend's bests and says which of yours they've just beaten. Only news counts: not the first
// time you hear their score, and not one that was ahead of you already.
function friendScore(save, id, said) {
  const now = cleanScore(said);
  if (!now) return [];
  const old = save.scores[id];
  const { hopBest, raceBest } = save.stats;
  if (old) {
    now.hop = Math.max(now.hop, old.hop);
    now.race = Math.min(now.race || 1e9, old.race || 1e9) % 1e9;
    now.look = now.look || old.look;
  }
  delete save.scores[id];
  const ids = Object.keys(save.scores);
  if (ids.length >= MAX_SCORES) delete save.scores[ids[0]];
  if (now.hop || now.race) save.scores[id] = now;
  if (!old) return [];
  const beaten = [];
  if (hopBest && now.hop > hopBest && old.hop <= hopBest) beaten.push({ game: 'hop', name: now.name, theirs: now.hop, yours: hopBest });
  if (raceBest && now.race && now.race < raceBest && !(old.race && old.race < raceBest)) beaten.push({ game: 'race', name: now.name, theirs: now.race, yours: raceBest });
  return beaten;
}

// Counts today, the first time the car moves on it.
function newDay(save, now = new Date()) {
  const day = now.toDateString();
  if (save.lastDay === day) return;
  save.lastDay = day;
  tally(save, 'days');
}
// Hands out a crate for everything newly achieved. A prize can finish another achievement, so it
// looks again until there's nothing left.
function reward(save, rand = Math.random, now = new Date()) {
  const done = [];
  const drops = [];
  const pool = droppable(now);
  const better = pool.filter((i) => ['rare', 'epic', 'legendary'].includes(i.rarity));
  for (let found = Goals.reached(save); found.length; found = Goals.reached(save)) {
    for (const goal of found) {
      save.goals[goal.id] = 1;
      done.push(goal.id);
      drops.push({ ...grant(save, roll(rand, goal.prize === 'rare' ? better : pool)), goal: goal.name });
    }
  }
  return { done, drops };
}

// While a season is on, the first drive of each day brings a present: a seasonal part you don't have yet.
function present(save, rand = Math.random, now = new Date()) {
  const season = Items.seasonOn(now);
  const day = now.toDateString();
  if (!season || save.presentDay === day) return [];
  save.presentDay = day;
  const all = DROPS.filter((i) => i.season === season.id);
  const missing = all.filter((i) => !save.owned[i.id]);
  return [{ ...grant(save, roll(rand, missing.length ? missing : all)), present: true }];
}

// ---------- the mud bomb ----------
// One a day, thrown or mailed, whoever it's for. It comes back if it never landed.
const mudReady = (save, now = new Date()) => save.mudDay !== now.toDateString();
function throwMud(save, now = new Date()) {
  if (!mudReady(save, now)) return false;
  save.mudDay = now.toDateString();
  save.mudMail = null;
  return true;
}
function mudBack(save) {
  save.mudDay = save.mudMail = null;
}

// ---------- mail between friends ----------
// It waits in the sender's save until both are online, so a gift leaves your garage when you send it and
// comes back if you change your mind. Every piece has its own id, so nothing arrives twice.
const MAIL_PRANKS = ['peel', 'pie', 'shrink', 'mud'];
const MOST_MAIL = 24;
const MAIL_EACH = 5; // waiting for one friend

// A piece of mail with only what belongs in it, or null.
function cleanMail(m) {
  if (!m || typeof m !== 'object' || !/^[a-z0-9]{8,32}$/.test(m.id || '')) return null;
  if (m.kind === 'gift') return typeof m.item === 'string' && Object.hasOwn(Items.ITEMS, m.item) && !isStarter(m.item) ? { id: m.id, kind: 'gift', item: m.item } : null;
  if (m.kind === 'note') return cleanText(m.text) ? { id: m.id, kind: 'note', text: cleanText(m.text) } : null;
  return m.kind === 'prank' && MAIL_PRANKS.includes(m.prank) ? { id: m.id, kind: 'prank', prank: m.prank } : null;
}

function sendMail(save, to, mail, now = new Date()) {
  const m = cleanMail(mail);
  if (!m || save.outbox.length >= MOST_MAIL || save.outbox.filter((x) => x.to === to).length >= MAIL_EACH) return false;
  if (m.kind === 'gift' && !giveAway(save, m.item)) return false;
  if (m.prank === 'mud') {
    if (!throwMud(save, now)) return false;
    save.mudMail = m.id;
  }
  save.outbox.push({ ...m, to });
  return true;
}
function mailBack(save, test) {
  const back = save.outbox.filter(test);
  save.outbox = save.outbox.filter((m) => !back.includes(m));
  for (const m of back) {
    if (m.kind === 'gift') save.owned[m.item] = (save.owned[m.item] || 0) + 1;
    if (m.id === save.mudMail) mudBack(save);
  }
  return back.length;
}
// True if it's safely here, whether or not it already was.
function mailIn(save, from, name, mail) {
  const m = cleanMail(mail);
  if (!m) return false;
  if (save.mailSeen.includes(m.id)) return true;
  if (save.inbox.length >= MOST_MAIL) return false; // they'll keep it for now
  save.mailSeen = [...save.mailSeen, m.id].slice(-300);
  save.inbox.push({ ...m, from, name: Items.cleanName(name) || 'FROG' });
  return true;
}
function openMail(save, id) {
  const m = save.inbox.find((x) => x.id === id);
  if (!m) return null;
  save.inbox = save.inbox.filter((x) => x !== m);
  return m.kind === 'gift' ? { ...m, drop: { ...grant(save, m.item), from: m.name } } : m;
}

// ---------- group road trips ----------
const onTrip = (save) => save.trips.find((t) => t.id === save.trip) || null;

// Your own miles. They count whether or not anyone's with you.
function tripMiles(save, miles) {
  const trip = onTrip(save);
  if (!trip || Trips.done(trip)) return;
  trip.miles[save.playerId] = Math.min(1000, (trip.miles[save.playerId] || 0) + miles);
  trip.names[save.playerId] = save.name || 'FROG';
}

// Settles which trip you're on. `others` are the players in your convoy; `fresh` makes a new id, when it's
// this copy's turn to start one.
function tripPick(save, others, fresh = null) {
  if (others.length) {
    const present = [save.playerId, ...others];
    let trip = Trips.choose(save.trips, present);
    if (!trip && fresh) {
      const no = 1 + Math.max(0, ...Object.values(save.tripsDone), ...save.trips.filter(Trips.done).map((t) => t.no));
      trip = { id: fresh, no, miles: {}, names: {} };
      save.trips.push(trip);
    }
    if (trip) {
      trip.miles[save.playerId] = trip.miles[save.playerId] || 0;
      trip.names[save.playerId] = save.name || 'FROG';
    }
    save.trip = trip ? trip.id : null;
  }
  save.trips = Trips.prune(save.trips, save.trip);
}

// What's happened since last time: stops you've reached, and prizes for trips that are over, which
// includes ones your friends finished without you.
function tripNews(save, rand = Math.random, now = new Date()) {
  const news = { stops: [], drops: [], started: null };
  for (const trip of save.trips.filter((t) => Trips.done(t) && !save.tripsDone[t.id])) {
    save.tripsDone[trip.id] = trip.no;
    if (!((trip.miles[save.playerId] || 0) >= Trips.OWN)) continue;
    tally(save, 'trips');
    const better = droppable(now).filter((i) => ['rare', 'epic', 'legendary'].includes(i.rarity));
    news.drops.push({ ...grant(save, roll(rand, better)), goal: `Road trip to ${Trips.place(trip)}` });
    news.stops.push({ name: Trips.place(trip), there: true });
  }
  const trip = onTrip(save);
  if (!trip || Trips.done(trip)) return news;
  const legs = Trips.legs(trip);
  const seen = save.tripSeen && save.tripSeen.id === trip.id ? save.tripSeen.legs : null;
  if (seen === null) news.started = { name: Trips.place(trip), miles: Trips.length(trip), begun: Trips.total(trip) > 1 };
  else if (legs > seen) news.stops.push({ name: Trips.stop(trip, legs), left: Trips.LEGS - legs });
  save.tripSeen = { id: trip.id, legs: Math.max(legs, seen || 0) };
  return news;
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
  if (slot === 'driver') {
    if (!Items.isDriver(id)) return false;
    save.look.driver = id;
    return true;
  }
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

// ---------- outfits: whole looks, saved by name ----------
const outfitName = (name) => String(name || '').replace(/[^\p{L}\p{N} .,!?'&+-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 20).trim();

// Saves what's on now. The same name again replaces that outfit.
function saveOutfit(save, typed) {
  const name = outfitName(typed) || Items.ITEMS[save.look.body].name.slice(0, 20);
  const outfit = { name, look: { ...save.look } };
  const at = save.outfits.findIndex((o) => o.name.toLowerCase() === name.toLowerCase());
  if (at >= 0) save.outfits[at] = outfit;
  else if (save.outfits.length >= MAX_OUTFITS) return false;
  else save.outfits.push(outfit);
  return true;
}

// Puts on every part you still have; anything else in it stays as it is now.
function wear(save, look) {
  equip(save, 'body', look.body);
  for (const { id: slot } of Items.SLOTS) if (slot !== 'body') equip(save, slot, look[slot]);
  equip(save, 'driver', look.driver);
  equip(save, 'scene', look.scene);
}
function wearOutfit(save, index) {
  const outfit = save.outfits[index];
  if (!outfit) return false;
  wear(save, outfit.look);
  return true;
}
function dropOutfit(save, index) {
  if (!save.outfits[index]) return false;
  save.outfits.splice(index, 1);
  return true;
}

// Something from everything you have.
function surprise(save, rand = Math.random) {
  const look = {};
  for (const { id: slot } of Items.SLOTS) {
    const mine = Object.values(Items.ITEMS).filter((i) => i.slot === slot && count(save, i.id));
    look[slot] = mine.length ? pick(mine, rand).id : null;
  }
  look.driver = pick(Items.DRIVERS, rand).id;
  const scenes = Object.keys(save.owned).filter((id) => Items.canUseScene(save.owned, id));
  look.scene = scenes.length && rand() < 0.5 ? pick(scenes, rand) : null;
  wear(save, look);
}

module.exports = {
  MAIL_PRANKS, sendMail, mailBack, mailIn, openMail,
  mudReady, throwMud, mudBack, tally, newBadges, onTrip, tripMiles, tripPick, tripNews, hopped, raced, friendScore, newDay, reward, MAX_OUTFITS, saveOutfit, wearOutfit, dropOutfit, surprise,
  DROP_EVERY, TRADE_COST, LUCKY_AFTER, repair, grant, roll, droppable, drive, findEmote, present, trade, giveAway, souvenir, equip, extras,
  totalExtras, count,
};
