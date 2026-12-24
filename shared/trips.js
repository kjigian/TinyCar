// Group road trips. Everyone who drives in a convoy together shares one, and every mile any of them drives
// counts, alone or together. There's no server: each copy keeps a count per person, and when friends meet,
// the higher count for each person wins. So nobody's miles get lost, and nothing counts twice.
//
// A trip is { id, no, miles: { player: miles }, names: { player: name } }.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./items'));
  else root.Trips = make(root.Items);
})(typeof self !== 'undefined' ? self : this, (Items) => {
  // Where to, and the stops on the way. They come round again after the last one.
  const PLACES = [
    ['The Beach', 'Burger Stop', 'Foggy Bridge', 'Crab Shack', 'Lighthouse'],
    ['Frog Lake', 'Covered Bridge', 'Pancake House', 'Lily Pad Motel', 'Boat Ramp'],
    ['The Big City', 'Truck Stop', 'Corn Maze', 'Toll Booth', 'Traffic Jam'],
    ['Snowy Peak', 'Gas and Snacks', 'Switchbacks', 'Goat Crossing', 'Cocoa Hut'],
    ['The Desert', 'Dusty Diner', 'Giant Cactus', 'Ghost Town', 'Hot Springs'],
    ['Candy Canyon', 'Gumdrop Hill', 'Soda Springs', 'Licorice Loop', 'Taffy Falls'],
    ['The Moon', 'Observatory', 'Launch Pad', 'Low Orbit', 'Moon Diner'],
    ['Home', 'The Long Way', 'Grandma\'s House', 'That One Tree', 'Your Street'],
  ];
  const LENGTHS = [100, 250, 500, 750, 1000]; // miles; every trip after the fifth is as long as the fifth
  const LEGS = 5; // four stops, then you're there
  const MOST = 9; // kept at once, counting finished ones a friend may not have heard about
  const OWN = 1; // miles you have to have driven yourself to get the prize

  const isId = (id) => typeof id === 'string' && /^[a-z0-9]{8,32}$/.test(id);
  const place = (trip) => PLACES[(trip.no - 1) % PLACES.length][0];
  const length = (trip) => LENGTHS[Math.min(trip.no, LENGTHS.length) - 1];
  const total = (trip) => Math.min(length(trip), Object.values(trip.miles).reduce((a, b) => a + b, 0));
  const done = (trip) => total(trip) >= length(trip) - 1e-6;
  const legs = (trip) => (done(trip) ? LEGS : Math.floor((total(trip) / length(trip)) * LEGS)); // how many are behind you
  const stop = (trip, leg) => (leg >= LEGS ? place(trip) : PLACES[(trip.no - 1) % PLACES.length][leg]);
  const next = (trip) => ({ name: stop(trip, legs(trip) + 1), miles: ((legs(trip) + 1) * length(trip)) / LEGS - total(trip) });

  // Nothing off the network or out of a save is used unchecked.
  function clean(list) {
    if (!Array.isArray(list)) return [];
    return list.slice(0, MOST).map((t) => {
      if (!t || !isId(t.id) || !Number.isInteger(t.no) || t.no < 1 || t.no > 9999 || !t.miles || typeof t.miles !== 'object') return null;
      const who = Object.keys(t.miles).filter((id) => isId(id) && Number.isFinite(t.miles[id]) && t.miles[id] >= 0).slice(0, 24);
      return {
        id: t.id, no: t.no,
        miles: Object.fromEntries(who.map((id) => [id, Math.min(t.miles[id], 1000)])),
        names: Object.fromEntries(who.map((id) => [id, Items.cleanName(t.names && t.names[id]) || 'FROG'])),
      };
    }).filter(Boolean);
  }

  function merge(mine, theirs) {
    const out = mine.map((t) => ({ ...t, miles: { ...t.miles }, names: { ...t.names } }));
    for (const t of theirs) {
      const same = out.find((x) => x.id === t.id);
      if (!same) out.push({ ...t, miles: { ...t.miles }, names: { ...t.names } });
      else {
        for (const [id, n] of Object.entries(t.miles)) same.miles[id] = Math.max(same.miles[id] || 0, n);
        Object.assign(same.names, t.names);
      }
    }
    return out;
  }

  // Which one these people are on: the one most of them share, then the furthest along. Everybody works this
  // out for themselves from the same list, so they all arrive at the same answer.
  function choose(trips, present) {
    const shared = (t) => present.filter((id) => id in t.miles).length;
    return trips.filter((t) => !done(t)).sort((a, b) => shared(b) - shared(a) || total(b) - total(a) || (a.id < b.id ? -1 : 1))[0] || null;
  }

  // Keeps the current one, others you've driven some of, and the last few finished.
  function prune(trips, current) {
    const open = trips.filter((t) => !done(t) && (t.id === current || total(t) > 0.05)).sort((a, b) => (b.id === current) - (a.id === current) || total(b) - total(a));
    const over = trips.filter(done).sort((a, b) => b.no - a.no);
    return [...open.slice(0, MOST - 4), ...over.slice(0, 4)];
  }

  return { PLACES, LENGTHS, LEGS, MOST, OWN, place, length, total, done, legs, stop, next, clean, merge, choose, prune };
});
