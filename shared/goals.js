// Achievements: what there is to do, how far along you are, and what each one earns.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./items'), require('./emotes'));
  else root.Goals = make(root.Items, root.EmoteList);
})(typeof self !== 'undefined' ? self : this, (Items, EmoteList) => {
  const PARTS = Object.values(Items.ITEMS).filter((i) => i.rarity !== 'starter');
  const owns = (save, test) => PARTS.filter((i) => save.owned[i.id] > 0 && test(i)).length;
  const stat = (name) => (save) => save.stats[name] || 0;

  // How each count is worked out from a save.
  const COUNT = {
    miles: (save) => Math.floor(save.miles),
    taps: stat('taps'),
    crates: stat('crates'),
    trades: stat('trades'),
    wins: stat('wins'),
    hopBest: stat('hopBest'),
    hopWins: stat('hopWins'),
    honks: stat('honks'),
    visits: stat('visits'),
    days: stat('days'),
    hats: stat('hats'),
    trips: stat('trips'),
    pranks: stat('pranks'),
    parts: (save) => owns(save, () => true),
    epics: (save) => owns(save, (i) => i.rarity === 'epic'),
    legendaries: (save) => owns(save, (i) => i.rarity === 'legendary'),
    sets: (save) => Items.STYLES.filter((s) => Items.setProgress(save.owned, s.id).done).length,
    combos: (save) => save.combos.length,
    emotes: (save) => Object.values(EmoteList.EMOTES).filter((e) => EmoteList.has(save.emotes, e.id)).length,
  };

  // [id, name, what to do, count, how many, prize]. A prize is one crate; 'rare' means rare or better.
  const GOALS = [
    ['miles1', 'Out of the Driveway', 'Drive 10 miles', 'miles', 10],
    ['miles2', 'Road Trip', 'Drive 100 miles', 'miles', 100],
    ['miles3', 'Long Hauler', 'Drive 500 miles', 'miles', 500, 'rare'],
    ['miles4', 'Coast to Coast', 'Drive 2,500 miles', 'miles', 2500, 'rare'],
    ['taps1', 'Warming Up', 'Tap 1,000 times', 'taps', 1000],
    ['taps2', 'Touch Typist', 'Tap 25,000 times', 'taps', 25000],
    ['taps3', 'Sticky Keys', 'Tap 250,000 times', 'taps', 250000, 'rare'],
    ['taps4', 'Needs a New Keyboard', 'Tap 1,000,000 times', 'taps', 1000000, 'rare'],
    ['days1', 'Regular', 'Drive on 7 different days', 'days', 7],
    ['days2', 'Season Ticket', 'Drive on 30 different days', 'days', 30, 'rare'],
    ['days3', 'Part of the Taskbar', 'Drive on 100 different days', 'days', 100, 'rare'],
    ['crates1', 'Unboxing', 'Open 25 crates', 'crates', 25],
    ['crates2', 'Warehouse Worker', 'Open 200 crates', 'crates', 200, 'rare'],
    ['parts1', 'Spare Room', 'Find 25 parts', 'parts', 25],
    ['parts2', 'Two-Car Garage', 'Find 100 parts', 'parts', 100],
    ['parts3', 'Scrapyard Royalty', 'Find 300 parts', 'parts', 300, 'rare'],
    ['parts4', 'One of Everything', `Find all ${PARTS.length} parts`, 'parts', PARTS.length, 'rare'],
    ['epics1', 'Something Special', 'Find an epic', 'epics', 1],
    ['epics2', 'Show-Off', 'Find 10 epics', 'epics', 10, 'rare'],
    ['legend1', 'Stuff of Legend', 'Find a legendary', 'legendaries', 1, 'rare'],
    ['sets1', 'Matching Luggage', 'Finish an art style set', 'sets', 1],
    ['sets2', 'Art Collector', 'Finish all 5 art style sets', 'sets', 5, 'rare'],
    ['combos1', 'Better Together', 'Find 3 combos', 'combos', 3],
    ['combos2', 'Mad Scientist', 'Find 12 combos', 'combos', 12, 'rare'],
    ['emotes1', 'Expressive', 'Find 15 emotes', 'emotes', 15],
    ['emotes2', 'So Many Feelings', `Find all ${Object.keys(EmoteList.EMOTES).length} emotes`, 'emotes', Object.keys(EmoteList.EMOTES).length, 'rare'],
    ['trades1', 'Swap Meet', 'Make 10 trades', 'trades', 10],
    ['wins1', 'Checkered Past', 'Win a race', 'wins', 1],
    ['wins2', 'Undefeated, Mostly', 'Win 25 races', 'wins', 25, 'rare'],
    ['hop1', 'Look Both Ways', 'Clear 25 cars in one Frog Hop', 'hopBest', 25],
    ['hop2', 'Leapfrog', 'Clear 70 cars in one Frog Hop', 'hopBest', 70, 'rare'],
    ['hop3', 'King of the Road', 'Win 15 rounds of Frog Hop', 'hopWins', 15, 'rare'],
    ['trips1', 'Are We There Yet', 'Finish a road trip with friends', 'trips', 1],
    ['trips2', 'Seen It All', 'Finish 8 road trips with friends', 'trips', 8, 'rare'],
    ['pranks1', 'Class Clown', 'Pull 15 pranks', 'pranks', 15],
    ['pranks2', 'Public Menace', 'Pull 200 pranks', 'pranks', 200, 'rare'],
    ['hats1', 'Sticky Fingers', 'Steal a friend\'s hat', 'hats', 1],
    ['hats2', 'Hat Trick', 'Steal 30 hats', 'hats', 30, 'rare'],
    ['honks1', 'Noise Complaint', 'Honk 250 times', 'honks', 250],
    ['visits1', 'Good Neighbor', 'Finish a visit to a friend', 'visits', 1],
    ['visits2', 'Always Over', 'Finish 15 visits to friends', 'visits', 15, 'rare'],
  ].map(([id, name, what, count, goal, prize = 'crate']) => ({ id, name, what, count, goal, prize }));

  const progress = (save, { count, goal }) => Math.min(goal, COUNT[count](save));
  const reached = (save) => GOALS.filter((g) => !save.goals[g.id] && progress(save, g) >= g.goal);
  return { GOALS, progress, reached };
});
