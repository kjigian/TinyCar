// The catalogue: every part, how rare it is, and which pairs do something special together.
// Loaded by the main process (require) and by both windows (script tag).
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./more'));
  else root.Items = make(root.MoreItems);
})(typeof self !== 'undefined' ? self : this, (more) => {
  const SLOTS = [
    { id: 'body', name: 'Bodies' },
    { id: 'wheels', name: 'Wheels' },
    { id: 'topper', name: 'Toppers' },
    { id: 'exhaust', name: 'Exhausts' },
    { id: 'horn', name: 'Horns' },
    { id: 'trail', name: 'Trails' },
  ];

  // This many crates in a row without an epic or better, and the next one has one.
  const LUCKY_AFTER = 60;
  // weight is the chance per crate, in percent, before the lucky crates. Zero means it never comes in one.
  const RARITY = {
    starter: { name: 'Starter', weight: 0, color: '#646a80' },
    common: { name: 'Common', weight: 55, color: '#3f6fd0' },
    uncommon: { name: 'Uncommon', weight: 30, color: '#1f7f4c' },
    rare: { name: 'Rare', weight: 12, color: '#b5600f' },
    epic: { name: 'Epic', weight: 2.5, color: '#9a2fb0' },
    legendary: { name: 'Legendary', weight: 0.5, color: '#ffd23f', darkText: true },
    souvenir: { name: 'Souvenir', weight: 0, color: '#c22f3d' },
  };

  // Parts with a season only turn up between these dates (month-day, both included), every year.
  const SEASONS = [
    { id: 'winter', name: 'Winter holidays', from: '12-01', to: '01-06', when: 'December 1 to January 6', until: 'January 6' },
  ];
  // The season on a given day, if there is one.
  function seasonOn(date) {
    const day = `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    return SEASONS.find(({ from, to }) => (from <= to ? day >= from && day <= to : day >= from || day <= to)) || null;
  }

  // Who drives. Everyone can pick any of them, any time.
  const DRIVERS = [
    ['frog', 'Frog', 'The original. Has never once used a turn signal.'],
    ['cat', 'Cat', 'Pushes things off the dashboard on purpose.'],
    ['dog', 'Dog', 'Head out the window at every opportunity.'],
    ['bunny', 'Bunny', 'Needs the sunroof open.'],
    ['bear', 'Bear', 'Parks from November to March.'],
    ['panda', 'Panda', 'Stops for snacks. Is always stopping for snacks.'],
    ['fox', 'Fox', 'Knows a shortcut. It is not a shortcut.'],
    ['duck', 'Duck', 'Quacks at other drivers. They understand.'],
    ['penguin', 'Penguin', 'Dressed for a much nicer car.'],
    ['pig', 'Pig', 'Drives like it is wallowing.'],
    ['koala', 'Koala', 'Awake for this part only.'],
    ['raccoon', 'Raccoon', 'This may not be his car.'],
    ['axolotl', 'Axolotl', 'Smiling. Has always been smiling.'],
  ].map(([id, name, note]) => ({ id, name, note }));
  const isDriver = (id) => DRIVERS.some((d) => d.id === id);

  // Art styles. One part for every slot makes a set: any body in the style, plus its own wheels,
  // topper, exhaust, horn and trail. A full set unlocks the scenery behind the bodies you own.
  const STYLES = [
    { id: 'clay', name: 'Claymation', bodies: ['claybuggy', 'claysnail', 'teapot', 'dino', 'pig', 'sub', 'octopus', 'train'] },
    { id: 'manga', name: 'Manga', bodies: ['mangaracer', 'mecha', 'ronin', 'kaiju', 'ramen', 'sparkle', 'ninja', 'oni'] },
    { id: 'comic', name: 'Comic Book', bodies: ['hotrod', 'caped', 'shark', 'rocket', 'noir', 'wagon', 'crypt', 'timemachine'] },
    { id: 'marble', name: 'Marble', bodies: ['roadster', 'bust', 'fountain', 'pegasus', 'column', 'swan', 'sphinx', 'orrery'] },
    { id: 'aero', name: 'Glossy 2000s', bodies: ['pod', 'fishbowl', 'chat', 'player', 'button', 'phone', 'butterfly', 'computer'] },
    { id: 'leaded', name: 'Stained Glass', bodies: ['rosewindow', 'peacock', 'cathedral', 'glasscarousel', 'lamp', 'glassturtle', 'sailboat', 'koi'] },
    { id: 'paper', name: 'Origami', bodies: ['papercrane', 'paperfox', 'paperdragon', 'popup', 'paperboat', 'paperplane', 'fortuneteller', 'paperfrog'] },
    { id: 'retro', name: 'Early 3D', bodies: ['polygon', 'manor', 'titan', 'glitch', 'blockykart', 'lowdolphin', 'lowtank', 'mimic'] },
    { id: 'felt', name: 'Felt and Yarn', bodies: ['mitten', 'pincushion', 'woolly', 'bumblebee', 'sockpuppet', 'patchbear', 'yarnball', 'quiltwhale'] },
    { id: 'toon', name: '1930s Cartoon', bodies: ['jalopy', 'gramophone', 'steamshovel', 'cuckooclock', 'bonerattler', 'papermoon', 'bigband', 'bigtop'] },
    { id: 'chalk', name: 'Chalkboard', bodies: ['doodle', 'fossil', 'cafemenu', 'gameplan', 'starchart', 'sciencefair', 'equation', 'sidewalk'] },
    { id: 'foil', name: 'Foil Balloons', bodies: ['letters', 'heartballoon', 'flamingo', 'unicorn', 'lobster', 'popbottle', 'paradefrog', 'slowleak'] },
    { id: 'print', name: 'Woodblock Print', bodies: ['rickshaw', 'teahouse', 'lanternboat', 'littlemountain', 'rollingwave', 'stormdrums', 'nightpass', 'catfish'] },
    { id: 'scribe', name: 'Medieval Manuscript', bodies: ['dropcap', 'haycart', 'oddlion', 'catapult', 'knotdragon', 'islandwhale', 'joustsnail', 'rabbitsiege'] },
    { id: 'sign', name: 'Neon Signs', bodies: ['opensign', 'arrowsign', 'boot', 'donutshop', 'bowling', 'diner', 'hopinn', 'bighat'] },
    { id: 'studs', name: 'Toy Bricks', bodies: ['firstbuild', 'digger', 'brickrocket', 'brickdino', 'brickpirate', 'brickracer', 'rescue', 'switcher'] },
    { id: 'ascii', name: 'Old Terminal', bodies: ['helloworld', 'folder', 'worm', 'invader', 'installer', 'fortune', 'frogexe', 'mainframe'] },
    { id: 'frozen', name: 'Ice Sculptures', bodies: ['icecubes', 'icelolly', 'icebear', 'bobsled', 'narwhal', 'iceskate', 'coldcase', 'mammoth'] },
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
    ['body.ladybug', 'Ladybug', 'common', 'Hops when it gets excited.'],
    ['body.pickup', 'Pickup Truck', 'common', 'Losing its hay, one straw at a time.'],
    ['body.bus', 'School Bus', 'common', 'Three passengers, one opinion.'],
    ['body.loaf', 'Loaf of Bread', 'common', 'Fresh. Leaves crumbs.'],
    ['body.melon', 'Watermelon', 'common', 'Half of one, anyway.'],
    ['body.log', 'Hollow Log', 'common', 'Rattles over everything.'],
    ['body.cheese', 'Wedge of Cheese', 'common', 'Aerodynamic, if you squint.'],
    ['body.patrol', 'Patrol Car', 'common', 'Lights on, nowhere to be.'],
    ['body.stripes', 'Race Day Hatchback', 'common', 'Stripes add five horsepower.'],
    ['body.rusty', 'Rusty Hatchback', 'common', 'That was probably not an important bolt.'],
    ['body.bathtub', 'Bathtub', 'uncommon', 'Sloshes water on every bump.'],
    ['body.cart', 'Shopping Cart', 'uncommon', 'Rattles more the faster it goes.'],
    ['body.van', 'Ice Cream Van', 'uncommon', 'Top-heavy. Sways at speed.'],
    ['body.sneaker', 'Sneaker', 'uncommon', "Skips along when it's in a hurry."],
    ['body.pig', 'Clay Pig', 'uncommon', 'Claymation. Has already found the mud.'],
    ['body.ramen', 'Manga Ramen Cart', 'uncommon', 'Manga. Open late. Slurping is encouraged.'],
    ['body.noir', 'Comic Gumshoe', 'uncommon', 'Vintage comic book. It was a dark and stormy desktop.'],
    ['body.column', 'Fallen Column', 'uncommon', 'Marble. Some assembly required.'],
    ['body.button', 'Gel Button', 'uncommon', 'Glossy 2000s. Go on, press it.'],
    ['body.blockykart', 'Blocky Kart', 'uncommon', 'Early 3D. Forty-one polygons and all of them are trying.'],
    ['body.paperboat', 'Paper Boat', 'uncommon', "Origami. Yesterday's news, still afloat."],
    ['body.mitten', 'Lost Mitten', 'uncommon', 'Felt. The other one is still looking.'],
    ['body.jalopy', 'Jolly Jalopy', 'uncommon', '1930s cartoon. Cannot stop bouncing. Has tried.'],
    ['body.doodle', "Kid's Drawing", 'uncommon', 'Chalk. Five wheels, because five is better.'],
    ['body.letters', 'Letter Balloons', 'uncommon', 'Foil. Spells it out for everyone.'],
    ['body.rickshaw', 'Rickshaw', 'uncommon', 'Woodblock. Pulls itself, politely.'],
    ['body.dropcap', 'Big Letter B', 'uncommon', 'Manuscript. One letter took four months.'],
    ['body.icecubes', 'Ice Cubes', 'uncommon', 'Ice. Served without the drink.'],
    ['body.helloworld', 'Hello World', 'uncommon', "Terminal. Everybody's first car."],
    ['body.firstbuild', 'First Build', 'uncommon', 'Bricks. Every piece in the box, in the order they came out.'],
    ['body.opensign', 'Open Sign', 'uncommon', 'Neon. It has been open since 1974.'],
    ['body.lamp', 'Parlor Lamp', 'uncommon', 'Stained glass. The bulb has a driving licence.'],
    ['body.ambulance', 'Ambulance', 'uncommon', 'In a hurry on your behalf.'],
    ['body.firetruck', 'Fire Truck', 'uncommon', 'The ladder is just for looking taller.'],
    ['body.hotdog', 'Hot Dog', 'uncommon', 'Mustard on the inside lane.'],
    ['body.tractor', 'Tractor', 'uncommon', 'Chugs. Always chugs.'],
    ['body.pumpkin', 'Pumpkin', 'uncommon', 'Lit from inside. Good after midnight.'],
    ['body.skateboard', 'Skateboard', 'uncommon', 'Pops an ollie when you type hard.'],
    ['body.cake', 'Birthday Cake', 'uncommon', 'Make a wish at the next red light.'],
    ['body.piano', 'Grand Piano', 'uncommon', 'Plays itself when it gets going.'],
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
    ['body.lowdolphin', 'Low-Poly Dolphin', 'rare', 'Early 3D. This is what the console was bought for.'],
    ['body.lowtank', 'Low-Poly Tank', 'rare', 'Early 3D. Handles like a tank. So did everything else.'],
    ['body.mimic', 'Mimic Chest', 'rare', 'Early 3D. Save before opening.'],
    ['body.paperplane', 'Paper Plane', 'rare', 'Origami. Somebody got an A+ and threw it.'],
    ['body.fortuneteller', 'Fortune Teller', 'rare', 'Origami. Pick a color. Pick a number. You will honk.'],
    ['body.paperfrog', 'Paper Frog', 'rare', 'Origami. A frog, driving a frog. Press here to jump.'],
    ['body.pincushion', 'Pincushion', 'rare', 'Felt. It has had worse days than this.'],
    ['body.woolly', 'Woolly Sheep', 'rare', 'Felt. Due for a haircut in spring.'],
    ['body.bumblebee', 'Crochet Bee', 'rare', 'Felt. Should not be able to drive. Drives anyway.'],
    ['body.gramophone', 'Windup Gramophone', 'rare', '1930s cartoon. Only knows the one song.'],
    ['body.steamshovel', 'Steam Shovel', 'rare', '1930s cartoon. All chin.'],
    ['body.cuckooclock', 'Cuckoo Clock', 'rare', '1930s cartoon. Late, but loudly.'],
    ['body.fossil', 'Fossil Diagram', 'rare', 'Chalk. This will be on the test.'],
    ['body.cafemenu', 'Cafe Menu', 'rare', 'Chalk. Soup of the day is coffee.'],
    ['body.gameplan', 'Game Plan', 'rare', 'Chalk. You go long. No, longer.'],
    ['body.heartballoon', 'Big Heart', 'rare', 'Foil. Left over from February.'],
    ['body.flamingo', 'Flamingo Float', 'rare', 'Foil. Stands on one wheel to rest.'],
    ['body.unicorn', 'Party Unicorn', 'rare', 'Foil. Invited to every birthday since 2016.'],
    ['body.teahouse', 'Tea House', 'rare', 'Woodblock. Shoes off at the lights.'],
    ['body.lanternboat', 'Lantern Boat', 'rare', 'Woodblock. Third river on the left.'],
    ['body.littlemountain', 'Little Mountain', 'rare', 'Woodblock. View number thirty-seven.'],
    ['body.haycart', 'Hay Cart', 'rare', 'Manuscript. Somebody is asleep in the back.'],
    ['body.oddlion', 'Lion, Allegedly', 'rare', 'Manuscript. The artist had one described to him.'],
    ['body.catapult', 'Cow Catapult', 'rare', 'Manuscript. The cow has done this before.'],
    ['body.bobsled', 'Bobsled', 'rare', 'Ice. Three passengers, all leaning the wrong way.'],
    ['body.icebear', 'Polar Bear', 'rare', 'Ice. Mostly polar.'],
    ['body.icelolly', 'Ice Lolly', 'rare', 'Ice. Somebody has already had a bite.'],
    ['body.invader', 'Pixel Invader', 'rare', 'Terminal. Left, left, left, down.'],
    ['body.worm', 'Harmless Worm', 'rare', 'Terminal. Do not open the attachment.'],
    ['body.folder', 'My Folder', 'rare', 'Terminal. New Folder (2) (final) (real one).'],
    ['body.brickdino', 'Blocky Dinosaur', 'rare', 'Bricks. The arms are the correct length. The arms are always the correct length.'],
    ['body.brickrocket', 'Rocket Delivery', 'rare', 'Bricks. Forty minutes to build, never to be flown.'],
    ['body.digger', 'Brick Digger', 'rare', 'Bricks. Moves nothing, very seriously.'],
    ['body.donutshop', 'Hot Donuts', 'rare', 'Neon. When the light is on, they mean it.'],
    ['body.boot', 'Cowboy Boot', 'rare', 'Neon. The other one is in Reno.'],
    ['body.arrowsign', 'This Way', 'rare', "Neon. To what, it won't say."],
    ['body.glassturtle', 'Glass Turtle', 'rare', 'Stained glass. Slow, steady, please do not drop.'],
    ['body.sailboat', 'Glass Sailboat', 'rare', 'Stained glass. Runs on sunsets.'],
    ['body.koi', 'Glass Koi', 'rare', 'Stained glass. Every scale was cut by hand. Ask it about it.'],
    ['body.longship', 'Longship', 'rare', 'Rocks on seas that are not there.'],
    ['body.igloo', 'Igloo', 'rare', 'Brings its own weather. Slippery.'],
    ['body.gumball', 'Gumball Machine', 'rare', 'Everything inside is loose, driver included.'],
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
    ['body.polygon', 'Polygon Racer', 'epic', 'Early 3D. Real-time shadows, the box said.'],
    ['body.manor', 'Haunted Manor', 'epic', 'Early 3D. The fog is there on purpose.'],
    ['body.papercrane', 'Paper Crane', 'epic', 'Origami. One down, nine hundred and ninety-nine to go.'],
    ['body.paperfox', 'Paper Fox', 'epic', 'Origami. Has nine tails and at least as many shapes.'],
    ['body.sockpuppet', 'Sock Puppet', 'epic', 'Felt. Has a lot to say for a sock.'],
    ['body.patchbear', 'Patchwork Bear', 'epic', 'Felt. Loved so much it is mostly repairs.'],
    ['body.bonerattler', 'Bone Rattler', 'epic', '1930s cartoon. No body to speak of.'],
    ['body.papermoon', 'Paper Moon', 'epic', '1930s cartoon. Hangs from two strings and a good attitude.'],
    ['body.starchart', 'Star Chart', 'epic', 'Chalk. A bear, if you squint and believe.'],
    ['body.sciencefair', 'Science Fair Volcano', 'epic', 'Chalk. Second place. There was a robot.'],
    ['body.lobster', 'Lobster', 'epic', 'Foil. Clawed its way in.'],
    ['body.popbottle', 'Fizzy Bottle', 'epic', 'Foil. Has been shaken. By you.'],
    ['body.rollingwave', 'Rolling Wave', 'epic', 'Woodblock. Never quite breaks.'],
    ['body.stormdrums', 'Storm Drums', 'epic', 'Woodblock. Weather, by appointment.'],
    ['body.knotdragon', "Scribe's Dragon", 'epic', 'Manuscript. Got its tail in a knot around chapter six.'],
    ['body.islandwhale', 'Suspicious Island', 'epic', 'Manuscript. Do not light a fire on it. They lit a fire on it.'],
    ['body.iceskate', 'Single Ice Skate', 'epic', 'Ice. Good at one of the figures.'],
    ['body.narwhal', 'Narwhal', 'epic', 'Ice. The pointy bit took all night.'],
    ['body.fortune', 'Wise Frog', 'epic', 'Terminal. Type a question. It will ignore it.'],
    ['body.installer', '99% Installed', 'epic', 'Terminal. Do not turn off your car.'],
    ['body.brickracer', 'Grand Prix Set', 'epic', 'Bricks. Stickers on straight, first try. Nobody saw.'],
    ['body.brickpirate', 'Pirate Set', 'epic', 'Bricks. The parrot was the first piece to go missing.'],
    ['body.diner', 'All Night Diner', 'epic', 'Neon. The coffee has been on longer than you have.'],
    ['body.bowling', 'Strike Lanes', 'epic', 'Neon. Nobody has ever left a spare.'],
    ['body.rosewindow', 'Rose Window', 'epic', 'Stained glass. Best parked facing the sun.'],
    ['body.peacock', 'Glass Peacock', 'epic', 'Stained glass. Knows exactly how it looks.'],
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
    ['body.titan', 'Polygon Titan', 'legendary', 'Early 3D. Took up half the disc.'],
    ['body.glitch', 'Glitched Car', 'legendary', 'Early 3D. Works fine if you blow on it.'],
    ['body.paperdragon', 'Paper Dragon', 'legendary', 'Origami. Breathes fire. Is paper. Has not thought this through.'],
    ['body.popup', 'Pop-Up Castle', 'legendary', 'Origami. Every page turn is a renovation.'],
    ['body.yarnball', 'Great Ball of Yarn', 'legendary', 'Felt. Every cat in town knows the license plate.'],
    ['body.quiltwhale', 'Quilt Whale', 'legendary', 'Felt. Four hundred squares of night sky, sewn into a whale.'],
    ['body.bigband', 'Big Band', 'legendary', '1930s cartoon. Eleven musicians, one parking space.'],
    ['body.bigtop', 'Big Top', 'legendary', '1930s cartoon. The show goes on, and on, and left at the lights.'],
    ['body.equation', 'The Equation', 'legendary', 'Chalk. Solves for X, where X is parking.'],
    ['body.sidewalk', 'Sidewalk Masterpiece', 'legendary', 'Chalk. Only works from right here. Do not step back.'],
    ['body.paradefrog', 'Parade Frog', 'legendary', 'Foil. Six handlers and one gust of wind.'],
    ['body.slowleak', 'Slow Leak', 'legendary', 'Foil. That hissing is probably fine.'],
    ['body.nightpass', 'Night Pass', 'legendary', 'Woodblock. Eleven colors, one very sideways car.'],
    ['body.catfish', 'Earthshaker', 'legendary', 'Woodblock. The catfish under everything.'],
    ['body.joustsnail', 'Jousting Snail', 'legendary', 'Manuscript. Undefeated. Also unhurried.'],
    ['body.rabbitsiege', 'Rabbit Uprising', 'legendary', 'Manuscript. They found out about the stew.'],
    ['body.mammoth', 'Do Not Thaw', 'legendary', 'Ice. It blinked. It definitely blinked.'],
    ['body.coldcase', 'Cold Case', 'legendary', 'Ice. He was in the block when we bought it.'],
    ['body.mainframe', 'The Mainframe', 'legendary', 'Terminal. Used to need its own building.'],
    ['body.frogexe', 'frog.exe', 'legendary', 'Terminal. Has stopped hopping. Would you like to send a report?'],
    ['body.switcher', 'Three in One', 'legendary', 'Bricks. Also a plane. Also a duck.'],
    ['body.rescue', 'Rescue Truck, 412 Pieces', 'legendary', "Bricks. There were three left over. That's normal."],
    ['body.bighat', 'Howdy', 'legendary', 'Neon. Eleven years of waving and one bad shoulder.'],
    ['body.hopinn', 'The Hop Inn', 'legendary', "Neon. One letter is out. It's always the same letter."],
    ['body.cathedral', 'Rolling Cathedral', 'legendary', 'Stained glass. Took two hundred years. Does zero to sixty in one hundred.'],
    ['body.glasscarousel', 'Glass Carousel', 'legendary', 'Stained glass. Five horsepower, exactly.'],
    ['body.dragon', 'Dragon', 'legendary', 'Wings, horns and a very small rider.'],

    ['wheels.stock', 'Regular Wheels', 'starter', 'Round, as wheels should be.'],
    ['wheels.donut', 'Donuts', 'common', 'Leave crumbs behind.'],
    ['wheels.ball', 'Beach Balls', 'common', 'Drop the car and it keeps bouncing.'],
    ['wheels.cookie', 'Cookies', 'common', 'Chocolate chip. Also leave crumbs.'],
    ['wheels.vinyl', 'Records', 'common', 'Play a little music as they turn.'],
    ['wheels.whitewall', 'Whitewalls', 'common', 'Sunday best.'],
    ['wheels.wood', 'Cart Wheels', 'common', 'Four spokes and a lot of history.'],
    ['wheels.button', 'Buttons', 'common', 'From a very large coat.'],
    ['wheels.coin', 'Gold Coins', 'common', 'Money does roll.'],
    ['wheels.orange', 'Orange Slices', 'common', 'Full of vitamin C.'],
    ['wheels.pizza', 'Pizzas', 'common', 'Extra pepperoni. Loses some.'],
    ['wheels.mint', 'Peppermints', 'common', 'Swirl nicely.'],
    ['wheels.tennis', 'Tennis Balls', 'common', 'Drop the car and see.'],
    ['wheels.square', 'Square Wheels', 'uncommon', 'Gallop instead of roll.'],
    ['wheels.saw', 'Saw Blades', 'uncommon', 'Throw sparks at speed.'],
    ['wheels.gear', 'Gears', 'uncommon', 'Turn one click at a time.'],
    ['wheels.yarn', 'Yarn Balls', 'uncommon', 'Leave a thread all the way home.'],
    ['wheels.clock', 'Clocks', 'uncommon', 'Make good time.'],
    ['wheels.sunflower', 'Sunflowers', 'uncommon', 'Turn, but not toward the sun.'],
    ['wheels.snowball', 'Snowballs', 'uncommon', 'Shedding a little.'],
    ['wheels.eyeball', 'Eyeballs', 'uncommon', 'Watching the road. All of it.'],
    ['wheels.monster', 'Monster Tires', 'rare', 'Too big. Shrug off bumps.'],
    ['wheels.legs', 'Frog Legs', 'rare', 'Run instead of roll.'],
    ['wheels.disco', 'Disco Wheels', 'rare', 'Every pothole is a dance floor.'],
    ['wheels.hamster', 'Hamster Wheels', 'rare', 'One hamsterpower each.'],
    ['wheels.hover', 'Hover Pads', 'epic', 'Float over everything.'],
    ['wheels.phoenix', 'Phoenix Wheels', 'legendary', 'Always on fire. Never burn out.'],
    ['wheels.clay', 'Clay Wheels', 'common', 'Rolled by hand. Not quite round.'],
    ['wheels.manga', 'Ink Wheels', 'common', 'Five spokes until it goes fast, then none.'],
    ['wheels.comic', 'Four-Color Wheels', 'common', 'The yellow is slightly to the left.'],
    ['wheels.marble', 'Marble Wheels', 'common', 'Heavy. Historically accurate.'],
    ['wheels.aero', 'Gel Wheels', 'common', 'You will want to press them.'],
    ['wheels.felt', 'Quilted Wheels', 'common', 'Softest ride in town.'],
    ['wheels.toon', 'Rubber Hose Wheels', 'common', 'Bend, but never flat.'],
    ['wheels.chalk', 'Compass Circles', 'common', 'Radius shown for full marks.'],
    ['wheels.foil', 'Star Discs', 'common', 'Two party balloons, a long way from the party.'],
    ['wheels.print', 'Ox-Cart Wheels', 'common', 'Carved, not turned.'],
    ['wheels.scribe', 'Gilded Wheels', 'common', 'Real gold. Do not tell the abbot.'],
    ['wheels.sign', 'Chasing Spokes', 'common', 'Three at a time. It only looks like turning.'],
    ['wheels.studs', 'Rubber Tyres', 'common', 'The good ones, from the big set.'],
    ['wheels.ascii', 'Loading Wheels', 'common', 'Still loading.'],
    ['wheels.frozen', 'Frozen Discs', 'common', 'Winter tyres, technically.'],
    ['wheels.retro', 'Eight-Sided Wheels', 'common', 'Round enough, from the couch.'],
    ['wheels.paper', 'Rosettes', 'common', 'First prize, twice.'],
    ['wheels.leaded', 'Rose Wheels', 'common', 'Somewhere, a chapel is missing two windows.'],
    ['wheels.planets', 'Tiny Planets', 'epic', 'Each one has its own ring.'],

    ['topper.cone', 'Traffic Cone', 'common', 'Nobody saw you take it.'],
    ['topper.duck', 'Rubber Duck', 'common', 'Hops when you honk.'],
    ['topper.plant', 'Potted Plant', 'common', 'Leans into the wind.'],
    ['topper.burger', 'Cheeseburger', 'common', 'Extra cheese.'],
    ['topper.party', 'Party Hat', 'common', "It's somebody's birthday."],
    ['topper.tophat', 'Top Hat', 'common', 'For formal parking.'],
    ['topper.cactus', 'Cactus', 'common', 'Free hugs.'],
    ['topper.mushroom', 'Mushroom', 'common', 'Grew overnight.'],
    ['topper.pineapple', 'Pineapple', 'common', 'Belongs on everything.'],
    ['topper.pizza', 'Pizza Slice', 'common', 'Point down, the wrong way.'],
    ['topper.bow', 'Big Bow', 'common', 'A gift, wrapped by someone in a rush.'],
    ['topper.birdhouse', 'Birdhouse', 'common', 'Someone is home.'],
    ['topper.cowboy', 'Cowboy Hat', 'common', 'Howdy.'],
    ['topper.balloon', 'Balloon', 'common', 'Softens the landing.'],
    ['topper.eyes', 'Googly Eyes', 'uncommon', 'Watch your mouse.'],
    ['topper.luggage', 'Too Much Luggage', 'uncommon', 'Loses a suitcase on hard landings.'],
    ['topper.dish', 'Satellite Dish', 'uncommon', 'Still searching.'],
    ['topper.bulb', 'Bright Idea', 'uncommon', 'Lights up when you type.'],
    ['topper.umbrella', 'Umbrella', 'uncommon', 'Drifts down gently.'],
    ['topper.snowman', 'Snowman', 'uncommon', 'Fine with the cold. Nervous about July.'],
    ['topper.tv', 'Old TV', 'uncommon', 'Nothing on.'],
    ['topper.windsock', 'Windsock', 'uncommon', 'Fills out as you speed up.'],
    ['topper.lights', 'Traffic Light', 'uncommon', 'Green means you are typing.'],
    ['topper.hive', 'Beehive', 'uncommon', 'They like you. Probably.'],
    ['topper.propeller', 'Propeller Cap', 'rare', 'Falls slowly.'],
    ['topper.campfire', 'Campfire', 'rare', 'Throws embers. Probably fine.'],
    ['topper.cloud', 'Rain Cloud', 'rare', 'Follows you around.'],
    ['topper.volcano', 'Pocket Volcano', 'rare', 'Erupts when you floor it.'],
    ['topper.lighthouse', 'Lighthouse', 'rare', 'Guides other cars home.'],
    ['topper.ferris', 'Ferris Wheel', 'rare', 'Must be this tall to ride.'],
    ['topper.disco', 'Disco Ball', 'epic', 'Sparkles at speed.'],
    ['topper.kraken', 'Baby Kraken', 'legendary', 'Its mother is never far away.'],
    ['topper.crown', 'Crown', 'epic', 'Heavy, but worth it.'],
    ['topper.clay', 'Clay Chick', 'uncommon', 'Hatched on a Tuesday, one frame at a time.'],
    ['topper.manga', 'Big Shock', 'uncommon', 'Permanently surprised.'],
    ['topper.comic', 'Thought Bubble', 'uncommon', "What's on the frog's mind. Mostly flies."],
    ['topper.marble', 'Eternal Flame', 'uncommon', 'Has never gone out. Has set off alarms.'],
    ['topper.aero', 'Loading Ring', 'uncommon', 'Nearly there.'],
    ['topper.felt', 'Unfinished Scarf', 'uncommon', 'Longer every winter.'],
    ['topper.toon', 'Waving Glove', 'uncommon', 'Friendly. Attached to nobody.'],
    ['topper.chalk', 'Tic-Tac-Toe', 'uncommon', 'It is always a tie.'],
    ['topper.foil', 'Balloon Bouquet', 'uncommon', 'Do not hold more than nine.'],
    ['topper.print', 'Paper Umbrella', 'uncommon', 'Oiled paper. Mostly dry underneath.'],
    ['topper.scribe', 'Rabbit Knight', 'uncommon', 'Small, armed and out of patience.'],
    ['topper.sign', 'Vacancy Sign', 'uncommon', 'Changes its mind every few seconds.'],
    ['topper.studs', 'Brick Flower', 'uncommon', 'Never needs watering. Never smells of anything.'],
    ['topper.ascii', 'Tiny Monitor', 'uncommon', 'Waiting for you to type something.'],
    ['topper.frozen', 'Buffet Swan', 'uncommon', 'Third wedding this week.'],
    ['topper.retro', 'Save Point', 'uncommon', 'Your progress feels safer already.'],
    ['topper.paper', 'Paper Pinwheel', 'uncommon', 'Spins faster than it needs to.'],
    ['topper.leaded', 'Suncatcher', 'uncommon', 'Has caught several so far.'],
    ['topper.flag', 'Travel Pennant', 'souvenir', 'Brought home from a visit.'],
    ['topper.globe', 'Snow Globe', 'souvenir', 'Snows when shaken. Brought home from a visit.'],
    ['topper.kite', 'Kite', 'souvenir', 'Flies behind you. Brought home from a visit.'],

    ['exhaust.stock', 'Regular Exhaust', 'starter', 'Puffs politely.'],
    ['exhaust.bubbles', 'Bubble Pipe', 'common', 'Bubbles instead of smoke.'],
    ['exhaust.kettle', 'Tea Kettle', 'common', 'Always just boiled.'],
    ['exhaust.hearts', 'Love Letters', 'common', 'Posted at speed.'],
    ['exhaust.snow', 'Snow Machine', 'common', 'Winter, on demand.'],
    ['exhaust.radio', 'Pocket Radio', 'common', 'Only gets one station.'],
    ['exhaust.chimney', 'Brick Chimney', 'common', 'Somebody is baking.'],
    ['exhaust.can', 'Watering Can', 'common', 'Good for the roadside.'],
    ['exhaust.stack', 'Smokestack', 'uncommon', 'Chugs like a train.'],
    ['exhaust.toaster', 'Toaster', 'uncommon', 'Fires toast.'],
    ['exhaust.sparkler', 'Sparkler', 'uncommon', 'Do not hold.'],
    ['exhaust.cannon', 'Little Cannon', 'uncommon', 'Recoils.'],
    ['exhaust.birdcage', 'Open Birdcage', 'uncommon', 'They were leaving anyway.'],
    ['exhaust.rings', 'Smoke Rings', 'uncommon', 'Practiced for years.'],
    ['exhaust.confetti', 'Confetti Cannon', 'rare', 'Pops when you hit top gear.'],
    ['exhaust.popcorn', 'Popcorn Machine', 'rare', 'Pops faster when you type faster.'],
    ['exhaust.fireworks', 'Fireworks', 'rare', 'Every night is the finale.'],
    ['exhaust.lamp', 'Magic Lamp', 'rare', 'All three wishes were for smoke.'],
    ['exhaust.rocket', 'Rocket', 'epic', 'Backfires and throws the car forward.'],
    ['exhaust.clay', 'Clay Smoke', 'common', 'Little lumps of smoke, put there one by one.'],
    ['exhaust.manga', 'Ink Puffs', 'common', 'Dashing away, in outline.'],
    ['exhaust.comic', 'Comic Clouds', 'common', 'Smoke with a proper outline.'],
    ['exhaust.marble', 'Marble Dust', 'common', 'From the sculptor, still working on it.'],
    ['exhaust.aero', 'Glass Bubbles', 'common', 'So clean you can see yourself.'],
    ['exhaust.felt', 'Loose Stuffing', 'common', 'That was holding something up.'],
    ['exhaust.toon', 'Coughing Smoke', 'common', 'Excuse it.'],
    ['exhaust.chalk', 'Eraser Dust', 'common', 'Clapped outside, like you were told.'],
    ['exhaust.foil', 'Runaway Balloons', 'common', 'Somebody is crying about each one.'],
    ['exhaust.print', 'Ink Clouds', 'common', 'Every cloud took a man a week.'],
    ['exhaust.scribe', 'Curly Bits', 'common', 'What they did when they ran out of words.'],
    ['exhaust.sign', 'Bent Tubing', 'common', 'Hums. Do not touch it.'],
    ['exhaust.studs', 'Spare Pieces', 'common', 'There are always some left over.'],
    ['exhaust.ascii', 'Garbage Characters', 'common', 'It worked on their computer.'],
    ['exhaust.frozen', 'Cold Breath', 'common', 'You can see it in here.'],
    ['exhaust.retro', 'Dithered Smoke', 'common', 'Half of it is missing. That is the effect.'],
    ['exhaust.paper', 'Paper Darts', 'common', 'Thrown by someone in the back row.'],
    ['exhaust.leaded', 'Colored Shards', 'common', 'Mind your feet.'],
    ['exhaust.blackhole', 'Black Hole', 'legendary', 'Pulls everything in, politeness included.'],

    ['horn.beep', 'Regular Horn', 'starter', 'Beep beep.'],
    ['horn.quack', 'Quacker', 'common', 'Quack.'],
    ['horn.clown', 'Clown Horn', 'common', 'Honk honk.'],
    ['horn.cow', 'Cow', 'common', 'Moo.'],
    ['horn.bell', 'Bike Bell', 'common', 'Ring ring. On your left.'],
    ['horn.cat', 'Cat', 'common', 'Meow.'],
    ['horn.dog', 'Dog', 'common', 'Woof woof.'],
    ['horn.sheep', 'Sheep', 'common', 'Baaaa.'],
    ['horn.doorbell', 'Doorbell', 'common', 'Ding dong. Nobody there.'],
    ['horn.phone', 'Old Phone', 'common', "It's for you."],
    ['horn.whistle', 'Whistle', 'common', 'Everybody out of the pond.'],
    ['horn.spring', 'Spring', 'common', 'Boing.'],
    ['horn.ribbit', 'Ribbit', 'common', 'The driver, unassisted.'],
    ['horn.train', 'Train Horn', 'uncommon', 'Much bigger than the car.'],
    ['horn.robot', 'Robot', 'uncommon', 'Beep boop.'],
    ['horn.cuckoo', 'Cuckoo Clock', 'uncommon', 'Always somewhere between two hours.'],
    ['horn.rooster', 'Rooster', 'uncommon', 'It is morning if it says so.'],
    ['horn.arcade', 'Level Up', 'uncommon', 'You have gained one honk.'],
    ['horn.trombone', 'Sad Trombone', 'rare', 'For when you lose a race.'],
    ['horn.laser', 'Laser', 'rare', 'Pew.'],
    ['horn.whale', 'Whale Song', 'rare', 'Long, low and a bit sad.'],
    ['horn.opera', 'Opera Frog', 'rare', 'Shatters windscreens. Bows.'],
    ['horn.giant', "Giant's Horn", 'legendary', 'Froglets follow it. Something bigger answers it.'],
    ['horn.clay', 'Squelch', 'common', 'The sound of a thumb going in.'],
    ['horn.manga', 'Taiko Drum', 'common', 'DON!'],
    ['horn.comic', 'Kapow', 'common', 'An onomatopoeia with a licence.'],
    ['horn.marble', 'Golden Lyre', 'common', 'Honks in the key of antiquity.'],
    ['horn.aero', 'Startup Chime', 'common', 'Everything is about to be fine.'],
    ['horn.felt', 'Big Zipper', 'common', 'Up, down, up again.'],
    ['horn.toon', 'Ah-Oo-Gah', 'common', 'The only horn there was.'],
    ['horn.chalk', 'Chalk Squeak', 'common', 'Everyone in the room felt that.'],
    ['horn.foil', 'Balloon Squeak', 'common', 'Rubbed on purpose.'],
    ['horn.print', 'Wooden Clappers', 'common', 'Tok. Tok. Tok-tok-tok-tok.'],
    ['horn.scribe', "Herald's Trumpet", 'common', 'Hear ye. Or do not, he is paid either way.'],
    ['horn.sign', 'Bad Transformer', 'common', 'Bzzt. Pop. Bzzzzzt.'],
    ['horn.studs', 'Stepped On It', 'common', 'Barefoot. In the dark.'],
    ['horn.ascii', 'Floppy Drive', 'common', 'Reading. Still reading.'],
    ['horn.frozen', 'Cracking Ice', 'common', 'Everybody stop walking.'],
    ['horn.retro', 'Menu Blip', 'common', 'Cancel. Confirm. Cancel. Confirm.'],
    ['horn.paper', 'Paper Popper', 'common', 'One sheet of newspaper. Unreasonably loud.'],
    ['horn.leaded', 'Bell Tower', 'common', 'It is always o\'clock.'],
    ['horn.choir', 'Heavenly Choir', 'epic', 'Every honk is a blessing.'],

    ['trail.none', 'No Trail', 'starter', 'Leave no trace.'],
    ['trail.feet', 'Frog Prints', 'common', 'Someone got out and pushed.'],
    ['trail.leaves', 'Leaves', 'common', 'It is always autumn back there.'],
    ['trail.hearts', 'Hearts', 'common', 'Fond of the road.'],
    ['trail.snow', 'Snowflakes', 'common', 'No two alike. We checked four.'],
    ['trail.skid', 'Skid Marks', 'common', 'Looks faster than it was.'],
    ['trail.confetti', 'Confetti', 'common', 'Someone else will sweep up.'],
    ['trail.crumbs', 'Breadcrumbs', 'common', 'So you can find your way back.'],
    ['trail.stars', 'Stars', 'uncommon', 'Twinkle, then fade.'],
    ['trail.paint', 'Wet Paint', 'uncommon', 'Changes color as you go.'],
    ['trail.coins', 'Loose Change', 'uncommon', 'There goes the parking money.'],
    ['trail.music', 'Melody', 'uncommon', 'Hums as it goes.'],
    ['trail.butterflies', 'Butterflies', 'uncommon', 'Curious about where you were.'],
    ['trail.flowers', 'Wildflowers', 'uncommon', 'Spring follows you.'],
    ['trail.flames', 'Flames', 'rare', 'Hot tires.'],
    ['trail.ducklings', 'Ducklings', 'rare', 'Four of them. They think you are their mother.'],
    ['trail.comet', 'Comet Tail', 'rare', 'Best seen after dark.'],
    ['trail.rainbow', 'Rainbow', 'epic', 'All the colors, at speed.'],
    ['trail.lightning', 'Lightning', 'epic', 'Crackles when you floor it.'],
    ['trail.echo', 'Time Echo', 'legendary', 'Leaves copies of you in the past.'],
    ['trail.clay', 'Clay Crumbs', 'uncommon', 'Bits keep falling off. There are more.'],
    ['trail.manga', 'Speed Lines', 'uncommon', 'Makes any speed look like a finale.'],
    ['trail.comic', 'Ben-Day Dots', 'uncommon', 'Leaves the printing behind.'],
    ['trail.marble', 'Gold Leaf', 'uncommon', 'Real gold. Almost.'],
    ['trail.aero', 'Fresh Grass', 'uncommon', 'Greener on this side.'],
    ['trail.felt', 'Unraveling', 'uncommon', 'Somebody is holding the other end.'],
    ['trail.toon', 'Dancing Daisies', 'uncommon', 'They only know the one step.'],
    ['trail.chalk', 'Hopscotch', 'uncommon', 'Skip the one with the pebble.'],
    ['trail.foil', 'Curling Ribbon', 'uncommon', 'Done with scissors, in one go.'],
    ['trail.print', 'Maple Leaves', 'uncommon', 'Always autumn back there.'],
    ['trail.scribe', 'Cat Prints', 'uncommon', 'Somebody let the cat into the library.'],
    ['trail.sign', 'Blinking Arrows', 'uncommon', 'He went that way.'],
    ['trail.studs', 'Loose Bricks', 'uncommon', 'Mind your feet.'],
    ['trail.ascii', 'Falling Code', 'uncommon', 'It looked cooler in the film.'],
    ['trail.frozen', 'Little Puddles', 'uncommon', 'That was a swan this morning.'],
    ['trail.retro', 'Loose Polygons', 'uncommon', 'They were holding something together.'],
    ['trail.paper', 'Lucky Stars', 'uncommon', 'Each one is folded with a wish inside. Mostly for snacks.'],
    ['trail.leaded', 'Colored Light', 'uncommon', 'The road looks better with you on it.'],
    ['trail.petals', 'Petals', 'souvenir', 'Brought home from a visit.'],
    ['trail.fireflies', 'Fireflies', 'souvenir', 'Followed you home from a visit.'],
    ...more, // the big batches, in more.js
  ];

  const ITEMS = {};
  for (const [id, name, rarity, note, season = null] of list) {
    ITEMS[id] = { id, slot: id.split('.')[0], name, rarity, note, style: styleOf(id), season };
  }

  const STARTER = {
    body: 'body.hatch',
    wheels: 'wheels.stock',
    topper: null,
    exhaust: 'exhaust.stock',
    horn: 'horn.beep',
    trail: 'trail.none',
    driver: 'frog', // not a part either: anyone can pick any of them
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
    { id: 'toast', name: 'Breakfast Rush', parts: ['body.loaf', 'exhaust.toaster'], note: 'The loaf starts toasting itself.' },
    { id: 'winter', name: 'Snow Day', parts: ['body.igloo', 'exhaust.snow'], note: 'A blizzard for one.' },
    { id: 'farm', name: 'Up With the Sun', parts: ['body.tractor', 'horn.rooster'], note: 'Hay goes everywhere.' },
    { id: 'recital', name: 'Opening Night', parts: ['body.piano', 'horn.opera'], note: 'The music gets out of hand.' },
    { id: 'sideways', name: 'Sideways Season', parts: ['body.nightslide', 'trail.skid'], note: 'Barely ever points forward.' },
    { id: 'sleighride', name: 'Sleigh Ride', parts: ['body.sleigh', 'horn.jingle'], note: 'Honk for takeoff. Briefly.' },
    { id: 'finale', name: 'Season Finale', parts: ['topper.finalform', 'exhaust.aura'], note: 'Twice the aura. Honk to use all of it.' },
    { id: 'festival', name: 'Summer Festival', parts: ['topper.foxmask', 'exhaust.fireworks'], note: 'Honk for the whole display.' },
    { id: 'ducks', name: 'Mother Found', parts: ['topper.duck', 'trail.ducklings'], note: 'Everyone answers at once.' },
    { id: 'lawn', name: 'Lawn Service', parts: ['wheels.saw', 'trail.leaves'], note: 'Leaves fly in every direction.' },
    { id: 'crit', name: 'Critical Hit', parts: ['topper.natural20', 'trail.damage'], note: 'Honking hurts. The numbers prove it.' },
    { id: 'jackpot', name: 'One More Game', parts: ['body.arcade', 'horn.insertcoin'], note: 'Honk and it pays out in tickets.' },
    { id: 'dusty', name: 'Blow On It', parts: ['body.gamecart', 'exhaust.dusty'], note: 'Three times the dust. That should fix it.' },
    { id: 'initiative', name: 'Roll for Initiative', parts: ['wheels.d20', 'trail.dice'], note: 'Honk to roll far too many dice.' },
    { id: 'medic', name: 'Team Medic', parts: ['topper.healthbar', 'trail.healthpacks'], note: 'Honk and everybody gets hearts.' },
    { id: 'boss', name: 'Boss Fight', parts: ['body.slimecube', 'horn.bossmusic'], note: 'It jumps when the music starts. Slime everywhere.' },
    { id: 'quest', name: 'Quest Accepted', parts: ['topper.quest', 'trail.route'], note: 'Honk to accept. The reward is stars.' },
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
    if (look && isDriver(look.driver)) out.driver = look.driver;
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

  // What the sign over the garage says. Only what the sign painter has letters for. Empty means nobody has changed it.
  const SIGN_LONGEST = 18;
  function cleanSign(text) {
    return String(text || '')
      .toUpperCase()
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[^A-Z0-9 '&!?.-]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, SIGN_LONGEST)
      .trim();
  }

  function cleanCode(code) {
    return String(code || '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 6);
  }

  // What really comes out of crates over time, in percent, with the lucky ones counted in.
  function odds() {
    const big = (RARITY.epic.weight + RARITY.legendary.weight) / 100;
    // The average number of crates from one epic or better to the next.
    const wait = (1 - (1 - big) ** (LUCKY_AFTER + 1)) / big;
    return Object.fromEntries(Object.entries(RARITY).map(([id, { weight }]) => {
      const isTop = id === 'epic' || id === 'legendary';
      return [id, isTop ? (weight / big) / wait : (weight / (1 - big)) * (1 - 1 / wait)];
    }));
  }

  return { LUCKY_AFTER, odds, SLOTS, DRIVERS, isDriver, SEASONS, seasonOn, RARITY, ITEMS, STARTER, COMBOS, STYLES, setProgress, canUseScene, worn, isBig, isLegendary, cleanLook, combosFor, cleanName, cleanSign, SIGN_LONGEST, cleanCode };
});
