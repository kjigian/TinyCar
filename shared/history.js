// What each car has been through: its own miles, wins and so on, and the badges it has earned.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make();
  else root.History = make();
})(typeof self !== 'undefined' ? self : this, () => {
  const KEPT = ['miles', 'wins', 'hop', 'hats', 'trips'];
  // [id, name, what it takes, count, how many]
  const BADGES = [
    ['miles1', 'Broken In', 'Drive it 25 miles', 'miles', 25],
    ['miles2', 'Road Worn', 'Drive it 100 miles', 'miles', 100],
    ['miles3', 'Old Faithful', 'Drive it 500 miles', 'miles', 500],
    ['miles4', 'Classic', 'Drive it 1,500 miles', 'miles', 1500],
    ['wins', 'Racer', 'Win 5 races in it', 'wins', 5],
    ['hop', 'Jumper', 'Clear 25 cars in one Frog Hop with it', 'hop', 25],
    ['hats', 'Getaway Car', 'Steal 5 hats in it', 'hats', 5],
    ['trips', 'Traveler', 'Finish a road trip in it', 'trips', 1],
  ].map(([id, name, what, count, goal]) => ({ id, name, what, count, goal }));

  const blank = () => Object.fromEntries(KEPT.map((k) => [k, 0]));
  const of = (cars, body) => (cars && Object.hasOwn(cars, body) ? cars[body] : blank());
  const earned = (car) => BADGES.filter((b) => car[b.count] >= b.goal);
  function clean(car) {
    const out = blank();
    for (const k of KEPT) if (car && Number.isFinite(car[k]) && car[k] > 0) out[k] = k === 'miles' ? car[k] : Math.floor(car[k]);
    return out;
  }
  return { BADGES, KEPT, blank, of, earned, clean };
});
