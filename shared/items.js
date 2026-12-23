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

  // Art styles. One part for every slot makes a set: any body in the style, plus its own wheels,
  // topper, exhaust, horn and trail. A full set unlocks the scenery behind the bodies you own.
  const STYLES = [
    { id: 'clay', name: 'Claymation', bodies: ['claybuggy', 'claysnail', 'teapot', 'dino', 'pig', 'sub', 'octopus', 'train'] },
    { id: 'manga', name: 'Manga', bodies: ['mangaracer', 'mecha', 'ronin', 'kaiju', 'ramen', 'sparkle', 'ninja', 'oni'] },
    { id: 'comic', name: 'Comic Book', bodies: ['hotrod', 'caped', 'shark', 'rocket', 'noir', 'wagon', 'crypt', 'timemachine'] },
    { id: 'marble', name: 'Marble', bodies: ['roadster', 'bust', 'fountain', 'pegasus', 'column', 'swan', 'sphinx', 'orrery'] },
    { id: 'aero', name: 'Glossy 2000s', bodies: ['pod', 'fishbowl', 'chat', 'player', 'button', 'phone', 'butterfly', 'computer'] },
  ];
  const styleOf = (id) => {
    const [slot, name] = id.split('.');
    const style = STYLES.find((s) => (slot === 'body' ? s.bodies.includes(name) : s.id === name));
    return style ? style.id : null;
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
    ['body.pig', 'Clay Pig', 'uncommon', 'Claymation. Has already found the mud.'],
    ['body.ramen', 'Manga Ramen Cart', 'uncommon', 'Manga. Open late. Slurping is encouraged.'],
    ['body.noir', 'Comic Gumshoe', 'uncommon', 'Vintage comic book. It was a dark and stormy desktop.'],
    ['body.column', 'Fallen Column', 'uncommon', 'Marble. Some assembly required.'],
    ['body.button', 'Gel Button', 'uncommon', 'Glossy 2000s. Go on, press it.'],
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
    ['body.sub', 'Clay Submarine', 'rare', 'Claymation. Every fish is on its own wire.'],
    ['body.sparkle', 'Manga Sparkle', 'rare', 'Manga. A romance, mostly with itself.'],
    ['body.wagon', 'Comic Stagecoach', 'rare', 'Vintage comic book. Rides at high noon and most other times.'],
    ['body.swan', 'Marble Swan', 'rare', 'Marble. Graceful on top, wheels underneath.'],
    ['body.phone', 'Flip Phone', 'rare', 'Glossy 2000s. Closing it on someone never felt so good.'],
    ['body.couch', 'Couch', 'rare', 'Soaks up every bump.'],
    ['body.banana', 'Banana', 'epic', 'No grip. Slow to start and slower to stop.'],
    ['body.claysnail', 'Clay Snail', 'epic', 'Claymation. Survives anything, including thumbs.'],
    ['body.caped', 'Caped Coupe', 'epic', 'Vintage comic book. By day, a sensible hatchback.'],
    ['body.bust', 'Marble Bust', 'epic', 'Marble. Its eyes follow you around the room.'],
    ['body.pod', 'Bubble Pod', 'epic', 'Glossy 2000s. The future, as promised in 2006.'],
    ['body.kaiju', 'Manga Kaiju', 'epic', 'Manga. That is clearly a frog in a suit.'],
    ['body.player', 'Media Player', 'epic', 'Glossy 2000s. Plays one song, extremely well.'],
    ['body.octopus', 'Clay Octopus', 'epic', 'Claymation. Eight arms and it still only drives.'],
    ['body.ninja', 'Manga Ninja', 'epic', "Manga. You haven't seen it. It's behind you."],
    ['body.crypt', 'Comic Hearse', 'epic', 'Vintage comic book. The passenger is a light sleeper.'],
    ['body.sphinx', 'Marble Sphinx', 'epic', 'Marble. Has one riddle and tells it constantly.'],
    ['body.butterfly', 'Glass Butterfly', 'epic', "Glossy 2000s. Straight out of somebody's wallpaper."],
    ['body.ufo', 'Flying Saucer', 'epic', 'Floats just above its own wheels.'],
    ['body.mecha', 'Manga Mecha', 'legendary', 'Manga. That is not even its final form.'],
    ['body.fishbowl', 'Fishbowl', 'legendary', 'Glossy 2000s. Seats one frog and three fish.'],
    ['body.dino', 'Clay Dino', 'legendary', 'Claymation. Extinct once already. Didn\'t mind.'],
    ['body.rocket', 'Atomic Rocket', 'legendary', 'Vintage comic book. Powered by science and exclamation marks!'],
    ['body.pegasus', 'Marble Pegasus', 'legendary', 'Marble. The sculptor swears it was facing the other way.'],
    ['body.train', 'Clay Express', 'legendary', 'Claymation. Lays its own track. Badly.'],
    ['body.oni', 'Manga Oni', 'legendary', 'Manga. Leads the ghost parade. Uses its turn signal.'],
    ['body.timemachine', 'Time Machine', 'legendary', 'Vintage comic book. Arrived yesterday.'],
    ['body.orrery', 'Marble Planetarium', 'legendary', 'Marble. The universe, with one frog at the top.'],
    ['body.computer', 'Home Computer', 'legendary', 'Glossy 2000s. You are the 1,000,000th visitor!'],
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
    ['wheels.clay', 'Clay Wheels', 'common', 'Rolled by hand. Not quite round.'],
    ['wheels.manga', 'Ink Wheels', 'common', 'Five spokes until it goes fast, then none.'],
    ['wheels.comic', 'Four-Color Wheels', 'common', 'The yellow is slightly to the left.'],
    ['wheels.marble', 'Marble Wheels', 'common', 'Heavy. Historically accurate.'],
    ['wheels.aero', 'Gel Wheels', 'common', 'You will want to press them.'],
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
    ['topper.clay', 'Clay Chick', 'uncommon', 'Hatched on a Tuesday, one frame at a time.'],
    ['topper.manga', 'Big Shock', 'uncommon', 'Permanently surprised.'],
    ['topper.comic', 'Thought Bubble', 'uncommon', "What's on the frog's mind. Mostly flies."],
    ['topper.marble', 'Eternal Flame', 'uncommon', 'Has never gone out. Has set off alarms.'],
    ['topper.aero', 'Loading Ring', 'uncommon', 'Nearly there.'],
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
    ['exhaust.clay', 'Clay Smoke', 'common', 'Little lumps of smoke, put there one by one.'],
    ['exhaust.manga', 'Ink Puffs', 'common', 'Dashing away, in outline.'],
    ['exhaust.comic', 'Comic Clouds', 'common', 'Smoke with a proper outline.'],
    ['exhaust.marble', 'Marble Dust', 'common', 'From the sculptor, still working on it.'],
    ['exhaust.aero', 'Glass Bubbles', 'common', 'So clean you can see yourself.'],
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
    ['horn.clay', 'Squelch', 'common', 'The sound of a thumb going in.'],
    ['horn.manga', 'Taiko Drum', 'common', 'DON!'],
    ['horn.comic', 'Kapow', 'common', 'An onomatopoeia with a licence.'],
    ['horn.marble', 'Golden Lyre', 'common', 'Honks in the key of antiquity.'],
    ['horn.aero', 'Startup Chime', 'common', 'Everything is about to be fine.'],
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
    ['trail.clay', 'Clay Crumbs', 'uncommon', 'Bits keep falling off. There are more.'],
    ['trail.manga', 'Speed Lines', 'uncommon', 'Makes any speed look like a finale.'],
    ['trail.comic', 'Ben-Day Dots', 'uncommon', 'Leaves the printing behind.'],
    ['trail.marble', 'Gold Leaf', 'uncommon', 'Real gold. Almost.'],
    ['trail.aero', 'Fresh Grass', 'uncommon', 'Greener on this side.'],
    ['trail.petals', 'Petals', 'souvenir', 'Brought home from a visit.'],
    ['trail.fireflies', 'Fireflies', 'souvenir', 'Followed you home from a visit.'],
  ];

  const ITEMS = {};
  for (const [id, name, rarity, note] of list) {
    ITEMS[id] = { id, slot: id.split('.')[0], name, rarity, note, style: styleOf(id) };
  }

  const STARTER = {
    body: 'body.hatch',
    wheels: 'wheels.stock',
    topper: null,
    exhaust: 'exhaust.stock',
    horn: 'horn.beep',
    trail: 'trail.none',
    scene: null, // not a part: the body whose scenery is behind the car
  };

  // How far along a set is. `owned` maps part ids to how many you have.
  function setProgress(owned, styleId) {
    const parts = Object.values(ITEMS).filter((i) => i.style === styleId);
    const have = SLOTS.filter(({ id }) => parts.some((i) => i.slot === id && owned[i.id] > 0)).map((s) => s.id);
    return { have, total: SLOTS.length, done: have.length === SLOTS.length };
  }
  const hasScene = (id) => typeof id === 'string' && Object.hasOwn(ITEMS, id) && ITEMS[id].slot === 'body' && !!ITEMS[id].style;
  const canUseScene = (owned, id) => hasScene(id) && owned[id] > 0 && setProgress(owned, ITEMS[id].style).done;

  // The parts being worn, without the scenery.
  const worn = (look) => SLOTS.map((s) => look[s.id]).filter(Boolean);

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
    if (look && hasScene(look.scene)) out.scene = look.scene;
    return out;
  }

  function combosFor(look) {
    const on = new Set(worn(look));
    return COMBOS.filter((c) => c.parts.every((p) => on.has(p))).map((c) => c.id);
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

  return { SLOTS, RARITY, ITEMS, STARTER, COMBOS, STYLES, setProgress, canUseScene, worn, isBig, isLegendary, cleanLook, combosFor, cleanName, cleanCode };
});
