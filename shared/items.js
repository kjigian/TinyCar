// The catalogue: every part, how rare it is, and which pairs do something special together.
// Loaded by the main process (require) and by both windows (script tag).
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make();
  else root.Items = make();
})(typeof self !== 'undefined' ? self : this, () => {
  const SLOTS = [
    { id: 'body', name: 'Bodies' },
    { id: 'wheels', name: 'Wheels' },
    { id: 'topper', name: 'Toppers' },
    { id: 'exhaust', name: 'Exhausts' },
    { id: 'horn', name: 'Horns' },
    { id: 'trail', name: 'Trails' },
  ];

  // weight is the chance per crate, in percent. Zero means it never comes in an ordinary crate.
  const RARITY = {
    starter: { name: 'Starter', weight: 0, color: '#646a80' },
    common: { name: 'Common', weight: 49, color: '#3f6fd0' },
    uncommon: { name: 'Uncommon', weight: 29, color: '#1f7f4c' },
    rare: { name: 'Rare', weight: 15, color: '#b5600f' },
    epic: { name: 'Epic', weight: 5, color: '#9a2fb0' },
    legendary: { name: 'Legendary', weight: 2, color: '#ffd23f', darkText: true },
    souvenir: { name: 'Souvenir', weight: 0, color: '#c22f3d' },
  };

  const list = [
    ['body.hatch', 'Hatchback', 'starter', 'Red, reliable, seats one frog.'],
    ['body.mint', 'Mint Hatchback', 'common', 'The same car, but fresh.'],
    ['body.midnight', 'Midnight Hatchback', 'common', 'Purple with gold lights.'],
    ['body.taxi', 'Taxi', 'common', 'The meter is always running.'],
    ['body.bathtub', 'Bathtub', 'uncommon', 'Sloshes water on every bump.'],
    ['body.cart', 'Shopping Cart', 'uncommon', 'Rattles more the faster it goes.'],
    ['body.van', 'Ice Cream Van', 'uncommon', 'Top-heavy. Sways at speed.'],
    ['body.sneaker', 'Sneaker', 'uncommon', "Skips along when it's in a hurry."],
    ['body.box', 'Cardboard Box', 'rare', 'Squashes when it lands, then pops back.'],
    ['body.claybuggy', 'Clay Buggy', 'rare', 'Claymation. Re-posed by hand twelve times a second.'],
    ['body.mangaracer', 'Manga Racer', 'rare', 'Manga. Ink, dots and a lot of speed lines.'],
    ['body.hotrod', 'Comic Hot Rod', 'rare', 'Vintage comic book. Four colors, nearly lined up.'],
    ['body.roadster', 'Marble Roadster', 'rare', 'Marble. Carved from one block, and handles like it.'],
    ['body.teapot', 'Clay Teapot', 'rare', 'Claymation. Short, stout, and street legal.'],
    ['body.ronin', 'Manga Ronin', 'rare', 'Manga. Wanders from screen to screen. Signals every turn.'],
    ['body.shark', 'Comic Shark', 'rare', 'Vintage comic book. Bites first, parks later.'],
    ['body.fountain', 'Marble Fountain', 'rare', 'Marble. Please stop throwing coins in it.'],
    ['body.chat', 'Chat Bubble', 'rare', 'Glossy 2000s. Shows the dots while you type.'],
    ['body.couch', 'Couch', 'rare', 'Soaks up every bump.'],
    ['body.banana', 'Banana', 'epic', 'No grip. Slow to start and slower to stop.'],
    ['body.claysnail', 'Clay Snail', 'epic', 'Claymation. Survives anything, including thumbs.'],
    ['body.caped', 'Caped Coupe', 'epic', 'Vintage comic book. By day, a sensible hatchback.'],
    ['body.bust', 'Marble Bust', 'epic', 'Marble. Its eyes follow you around the room.'],
    ['body.pod', 'Bubble Pod', 'epic', 'Glossy 2000s. The future, as promised in 2006.'],
    ['body.kaiju', 'Manga Kaiju', 'epic', 'Manga. That is clearly a frog in a suit.'],
    ['body.player', 'Media Player', 'epic', 'Glossy 2000s. Plays one song, extremely well.'],
    ['body.ufo', 'Flying Saucer', 'epic', 'Floats just above its own wheels.'],
    ['body.mecha', 'Manga Mecha', 'legendary', 'Manga. That is not even its final form.'],
    ['body.fishbowl', 'Fishbowl', 'legendary', 'Glossy 2000s. Seats one frog and three fish.'],
    ['body.dino', 'Clay Dino', 'legendary', 'Claymation. Extinct once already. Didn\'t mind.'],
    ['body.rocket', 'Atomic Rocket', 'legendary', 'Vintage comic book. Powered by science and exclamation marks!'],
    ['body.pegasus', 'Marble Pegasus', 'legendary', 'Marble. The sculptor swears it was facing the other way.'],
    ['body.dragon', 'Dragon', 'legendary', 'Wings, horns and a very small rider.'],

    ['wheels.stock', 'Regular Wheels', 'starter', 'Round, as wheels should be.'],
    ['wheels.donut', 'Donuts', 'common', 'Leave crumbs behind.'],
    ['wheels.ball', 'Beach Balls', 'common', 'Drop the car and it keeps bouncing.'],
    ['wheels.cookie', 'Cookies', 'common', 'Chocolate chip. Also leave crumbs.'],
    ['wheels.vinyl', 'Records', 'common', 'Play a little music as they turn.'],
    ['wheels.square', 'Square Wheels', 'uncommon', 'Gallop instead of roll.'],
    ['wheels.saw', 'Saw Blades', 'uncommon', 'Throw sparks at speed.'],
    ['wheels.gear', 'Gears', 'uncommon', 'Turn one click at a time.'],
    ['wheels.monster', 'Monster Tires', 'rare', 'Too big. Shrug off bumps.'],
    ['wheels.legs', 'Frog Legs', 'rare', 'Run instead of roll.'],
    ['wheels.hover', 'Hover Pads', 'epic', 'Float over everything.'],
    ['wheels.phoenix', 'Phoenix Wheels', 'legendary', 'Always on fire. Never burn out.'],
    ['wheels.planets', 'Tiny Planets', 'epic', 'Each one has its own ring.'],

    ['topper.cone', 'Traffic Cone', 'common', 'Nobody saw you take it.'],
    ['topper.duck', 'Rubber Duck', 'common', 'Hops when you honk.'],
    ['topper.plant', 'Potted Plant', 'common', 'Leans into the wind.'],
    ['topper.burger', 'Cheeseburger', 'common', 'Extra cheese.'],
    ['topper.eyes', 'Googly Eyes', 'uncommon', 'Watch your mouse.'],
    ['topper.luggage', 'Too Much Luggage', 'uncommon', 'Loses a suitcase on hard landings.'],
    ['topper.dish', 'Satellite Dish', 'uncommon', 'Still searching.'],
    ['topper.propeller', 'Propeller Cap', 'rare', 'Falls slowly.'],
    ['topper.campfire', 'Campfire', 'rare', 'Throws embers. Probably fine.'],
    ['topper.cloud', 'Rain Cloud', 'rare', 'Follows you around.'],
    ['topper.disco', 'Disco Ball', 'epic', 'Sparkles at speed.'],
    ['topper.kraken', 'Baby Kraken', 'legendary', 'Its mother is never far away.'],
    ['topper.crown', 'Crown', 'epic', 'Heavy, but worth it.'],
    ['topper.flag', 'Travel Pennant', 'souvenir', 'Brought home from a visit.'],
    ['topper.globe', 'Snow Globe', 'souvenir', 'Snows when shaken. Brought home from a visit.'],
    ['topper.kite', 'Kite', 'souvenir', 'Flies behind you. Brought home from a visit.'],

    ['exhaust.stock', 'Regular Exhaust', 'starter', 'Puffs politely.'],
    ['exhaust.bubbles', 'Bubble Pipe', 'common', 'Bubbles instead of smoke.'],
    ['exhaust.kettle', 'Tea Kettle', 'common', 'Always just boiled.'],
    ['exhaust.stack', 'Smokestack', 'uncommon', 'Chugs like a train.'],
    ['exhaust.toaster', 'Toaster', 'uncommon', 'Fires toast.'],
    ['exhaust.confetti', 'Confetti Cannon', 'rare', 'Pops when you hit top gear.'],
    ['exhaust.popcorn', 'Popcorn Machine', 'rare', 'Pops faster when you type faster.'],
    ['exhaust.rocket', 'Rocket', 'epic', 'Backfires and throws the car forward.'],
    ['exhaust.blackhole', 'Black Hole', 'legendary', 'Pulls everything in, politeness included.'],

    ['horn.beep', 'Regular Horn', 'starter', 'Beep beep.'],
    ['horn.quack', 'Quacker', 'common', 'Quack.'],
    ['horn.clown', 'Clown Horn', 'common', 'Honk honk.'],
    ['horn.cow', 'Cow', 'common', 'Moo.'],
    ['horn.bell', 'Bike Bell', 'common', 'Ring ring. On your left.'],
    ['horn.train', 'Train Horn', 'uncommon', 'Much bigger than the car.'],
    ['horn.robot', 'Robot', 'uncommon', 'Beep boop.'],
    ['horn.trombone', 'Sad Trombone', 'rare', 'For when you lose a race.'],
    ['horn.laser', 'Laser', 'rare', 'Pew.'],
    ['horn.whale', 'Whale Song', 'rare', 'Long, low and a bit sad.'],
    ['horn.giant', "Giant's Horn", 'legendary', 'Froglets follow it. Something bigger answers it.'],
    ['horn.choir', 'Heavenly Choir', 'epic', 'Every honk is a blessing.'],

    ['trail.none', 'No Trail', 'starter', 'Leave no trace.'],
    ['trail.feet', 'Frog Prints', 'common', 'Someone got out and pushed.'],
    ['trail.leaves', 'Leaves', 'common', 'It is always autumn back there.'],
    ['trail.stars', 'Stars', 'uncommon', 'Twinkle, then fade.'],
    ['trail.paint', 'Wet Paint', 'uncommon', 'Changes color as you go.'],
    ['trail.flames', 'Flames', 'rare', 'Hot tires.'],
    ['trail.rainbow', 'Rainbow', 'epic', 'All the colors, at speed.'],
    ['trail.lightning', 'Lightning', 'epic', 'Crackles when you floor it.'],
    ['trail.echo', 'Time Echo', 'legendary', 'Leaves copies of you in the past.'],
    ['trail.petals', 'Petals', 'souvenir', 'Brought home from a visit.'],
    ['trail.fireflies', 'Fireflies', 'souvenir', 'Followed you home from a visit.'],
  ];

  const ITEMS = {};
  for (const [id, name, rarity, note] of list) {
    ITEMS[id] = { id, slot: id.split('.')[0], name, rarity, note };
  }

  const STARTER = {
    body: 'body.hatch',
    wheels: 'wheels.stock',
    topper: null,
    exhaust: 'exhaust.stock',
    horn: 'horn.beep',
    trail: 'trail.none',
  };

  const COMBOS = [
    { id: 'brick', name: 'Flying Brick', parts: ['wheels.square', 'exhaust.rocket'], note: 'Backfires send the car airborne.' },
    { id: 'spa', name: 'Spa Day', parts: ['body.bathtub', 'exhaust.bubbles'], note: 'The whole tub froths over.' },
    { id: 'copter', name: 'Budget Helicopter', parts: ['topper.propeller', 'exhaust.rocket'], note: 'Backfires turn into short flights.' },
    { id: 'quack', name: 'Quack Pack', parts: ['topper.duck', 'horn.quack'], note: 'The duck answers back.' },
    { id: 'airport', name: 'Airport Run', parts: ['body.cart', 'topper.luggage'], note: 'Bags fly off on every bump.' },
    { id: 'party', name: 'Party Bus', parts: ['topper.disco', 'trail.rainbow'], note: 'Honking fires confetti.' },
    { id: 'space', name: 'Cardboard Space Program', parts: ['body.box', 'exhaust.rocket'], note: 'Leaves on a column of fire.' },
    { id: 'slip', name: 'Slip and Bounce', parts: ['body.banana', 'wheels.ball'], note: 'Never quite settles down.' },
    { id: 'cozy', name: 'Cozy Night In', parts: ['body.couch', 'topper.campfire'], note: 'The frog nods off by the fire.' },
    { id: 'movie', name: 'Movie Night', parts: ['body.couch', 'exhaust.popcorn'], note: 'Popcorn gets everywhere.' },
    { id: 'storm', name: 'Storm Chaser', parts: ['topper.cloud', 'trail.lightning'], note: 'The cloud starts throwing bolts.' },
    { id: 'stampede', name: 'Stampede', parts: ['wheels.legs', 'horn.cow'], note: 'Honking makes them bolt.' },
    { id: 'solar', name: 'Solar System', parts: ['body.ufo', 'wheels.planets'], note: 'Stars gather around you.' },
    { id: 'lawn', name: 'Lawn Service', parts: ['wheels.saw', 'trail.leaves'], note: 'Leaves fly in every direction.' },
  ];

  // Epics and legendaries get the big reveal and a signature move when you honk.
  const isBig = (id) => Object.hasOwn(ITEMS, id) && ['epic', 'legendary'].includes(ITEMS[id].rarity);

  // Legendary moves take over the whole screen, so the car stops for them.
  const isLegendary = (id) => Object.hasOwn(ITEMS, id) && ITEMS[id].rarity === 'legendary';

  // Anything can arrive from a friend's computer, so a look is rebuilt from known parts only.
  function cleanLook(look) {
    const out = { ...STARTER };
    for (const { id: slot } of SLOTS) {
      const item = look && Object.hasOwn(ITEMS, look[slot]) ? ITEMS[look[slot]] : null;
      if (item && item.slot === slot) out[slot] = item.id;
    }
    return out;
  }

  function combosFor(look) {
    const worn = new Set(Object.values(look));
    return COMBOS.filter((c) => c.parts.every((p) => worn.has(p))).map((c) => c.id);
  }

  function cleanName(name) {
    return String(name || '')
      .toUpperCase()
      .replace(/[^A-Z0-9 ]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 10);
  }

  function cleanCode(code) {
    return String(code || '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 6);
  }

  return { SLOTS, RARITY, ITEMS, STARTER, COMBOS, isBig, isLegendary, cleanLook, combosFor, cleanName, cleanCode };
});
