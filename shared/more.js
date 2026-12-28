// Names, rarities and notes for the big batches of everyday parts. One line each: id | name | note.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make();
  else root.MoreItems = make();
})(typeof self !== 'undefined' ? self : this, () => {
  const out = [];
  const add = (slot, rarity, lines, season) => lines.trim().split('\n').forEach((line) => {
    const [id, name, note] = line.trim().split(' | ');
    out.push([`${slot}.${id}`, name, rarity, note, season]);
  });

  add('body', 'common', `
    bubblecar | Bubble Car | Mostly bumper.
    delivery | Delivery Van | Arriving between now and Thursday.
    mail | Mail Truck | Some of it gets there.
    taco | Taco | Structurally unsound.
    sandwich | Sandwich | The driver is the filling.
    carrot | Carrot | Good for your headlights.
    lemon | Lemon | The dealer said it ran fine.
    strawberry | Strawberry | Seeds on the outside, frog on the top.
    avocado | Avocado | Ripe for about eleven minutes.
    eggplant | Eggplant | Smooth. A bit too smooth in corners.
    peapod | Pea Pod | Room for two quiet passengers.
    corn | Corn on the Cob | Loses a few kernels.
    potato | Potato | Lumpy ride.
    croissant | Croissant | Flakes at speed.
    pancakes | Pancake Stack | Comes with suspension.
    bucket | Bucket | Has a hole in it. Dear Liza.
    wheelbarrow | Wheelbarrow | Technically it already had a wheel.
    redwagon | Little Red Wagon | Bumpy, and worth it.
    toolbox | Toolbox | Everything but the size you need.
    suitcase | Suitcase | Packed in a hurry.
    book | Library Book | Eleven years overdue.
    pencil | Pencil | Leaves notes.
    crayon | Crayon | Colors outside the lane.
    rainboot | Rain Boot | The other one is around somewhere.
    bricks | Stack of Bricks | Built like one.
    pillow | Pillow | Lands softly. Molts.
    drawer | Dresser Drawer | Leaves a trail of socks.
    turtle | Turtle | Quick, for a turtle.
    hedgehog | Hedgehog | Please don't pat the hood.
    mouse | Mouse | The kind without buttons.
    dinghy | Rubber Dinghy | Bobs, even on land.
    canoe | Canoe | Paddle not optional.
    golfcart | Golf Cart | Always on the back nine.
    gokart | Go-Kart | Corners first, questions later.
    cowprint | Cow Print Hatchback | Gets milk.
  `);
  add('body', 'uncommon', `
    limo | Limousine | Turning circle: one county.
    forklift | Forklift | Certified since Tuesday.
    mixer | Cement Mixer | Never stops thinking it over.
    garbage | Garbage Truck | 6 a.m. somewhere.
    tacotruck | Taco Truck | Follows you home.
    camper | Camper Van | Home is where you stall.
    moonbuggy | Moon Buggy | Still thinks gravity is optional.
    bed | Bed | Five more miles.
    desk | Desk | Working from road.
    grill | Barbecue | Smells better than any car.
    washer | Washing Machine | Permanently on spin.
    toilet | Toilet | Don't ask. Just honk.
    guitar | Guitar | Plays one song well.
    drum | Drum | Every bump is a solo.
    chest | Treasure Chest | X marks the parking spot.
    slipper | Bunny Slipper | Hops in its sleep.
    croc | Crocodile | Smiling, probably.
    elephant | Elephant | Never forgets a shortcut.
    bigduck | Enormous Rubber Duck | The bath was too small.
    sushi | Salmon Sushi | Runs on soy.
    cupcake | Cupcake | Sprinkles everywhere.
    cone | Dropped Ice Cream | Five second rule.
    popcornbox | Popcorn Box | Pops when it gets warm.
    gift | Present | It's a car. Act surprised.
    typewriter | Typewriter | Types along with you.
    cassette | Cassette | Rewind by hand.
    boombox | Boombox | The neighbors know.
    gamepad | Game Controller | A is for jump.
  `);
  add('body', 'rare', `
    steamroller | Steamroller | Leaves the road better than it found it.
    blimp | Blimp | Refuses to leave the ground.
    castle | Castle | The drawbridge is mostly for show.
    windmill | Windmill | Grinds flour, and gears.
    aquarium | Aquarium | The fish think it's a movie.
    snowdome | Snow Dome | Every speed bump is a blizzard.
    carousel | Carousel | Still going round after you park.
    jukebox | Jukebox | One coin, forty miles.
    pinball | Pinball Table | Do not tilt.
    pirate | Pirate Ship | Fires a warning shot. Backward.
    island | Desert Island | Population: one frog.
    haunted | Haunted House | Nobody lives there. Several times over.
    sleigh | Sleigh | Two days early.
    gondola | Gondola | The frog sings. You can't stop it.
    monster | Fuzzy Monster | Came out from under the bed.
    toytank | Flower Tank | Fires bouquets.
    tram | City Tram | Mind the gap.
  `);
  add('wheels', 'common', `
    chrome | Chrome Rims | Wash weekly. Or don't.
    redrims | Red Rims | Scientifically quicker.
    goldrims | Gold Rims | Worth more than the car.
    lemon | Lemon Slices | Squeaky and sour.
    kiwi | Kiwi Slices | The fuzz is for traction.
    tomato | Tomato Slices | Technically fruit wheels.
    cucumber | Cucumber Slices | Very relaxing for the road.
    egg | Fried Eggs | Over easy. Over and over.
    waffle | Waffles | Excellent tread.
    bagel | Bagels | Everything on them, including gravel.
    log | Tree Rings | Count them to find the mileage.
    bottlecap | Bottle Caps | Twist off.
    cd | Compact Discs | Skip on bumps.
    baseball | Baseballs | Throws a curve.
    basketball | Basketballs | Double dribble.
    soccer | Soccer Balls | No hands.
    golf | Golf Balls | Fore! Four, in fact.
    bowling | Bowling Balls | Heading for a spare.
    eightball | Eight Balls | Signs point to yes.
    target | Targets | Please don't.
    daisy | Daisies | She loves me, she loves me not.
    checkers | Checkered Wheels | Already across the line.
    poker | Poker Chips | All in.
    plate | Good China | For guests only.
    onion | Onion Rings | Not crying. It's the wheels.
    smiley | Smileys | Happy to be here. Dizzy.
    ladybird | Ladybug Wheels | Four of them. Eight spots each.
    sushi | Maki Rolls | Best eaten the same day.
  `);
  add('wheels', 'uncommon', `
    compass | Compasses | North is wherever you were.
    roulette | Roulette Wheels | The house always parks.
    pumpkin | Jack-o'-Lanterns | Grin the whole way round.
    catface | Cat Wheels | Leave paw prints. Regret nothing.
    studded | Studded Tires | Throw sparks.
    bike | Bicycle Wheels | With the little reflector.
    cheese | Cheese Wheels | The original.
    radar | Radar Wheels | Nothing on them. Good.
    turtleshell | Turtle Shells | Nobody was using them.
    hypno | Hypno Wheels | You are getting mileage.
    moon | Moon Wheels | One small step per turn.
    helm | Ship's Wheels | Hard to starboard, all of them.
    reel | Film Reels | Unspool as they go.
    lilypad | Lily Pads | The driver's favorite.
    hedgehog | Curled Hedgehogs | They volunteered.
    pie | Cherry Pies | Cooling on the road.
    palette | Paint Palettes | Every trip is a painting.
    snailshell | Snail Shells | Faster than you'd think.
    fan | Fans | Keep the frog cool.
    lantern | Paper Lanterns | Light the way back.
  `);
  add('wheels', 'rare', `
    bubble | Bubble Wheels | Have not popped so far.
    portal | Portals | The road goes in one and out the other.
    magma | Magma Wheels | Keep moving.
    ice | Ice Wheels | Leave a frosted line.
    neon | Neon Wheels | Drawn with light.
    pinwheel | Pinwheels | Run on wind and optimism.
    kaleido | Kaleidoscopes | Never the same turn twice.
    goldfish | Goldfish Wheels | He forgets every lap.
    sun | Little Suns | It's always morning down there.
    tornado | Tornadoes | Four of them, mostly tame.
    glass | Stained Glass | Cast colors on the road.
    slime | Slime Wheels | Stick to it.
    saucer | Saucer Wheels | Lights in the sky, but lower.
    web | Spider Webs | Occupied.
  `);
  add('topper', 'common', `
    apple | Apple | Keeps the doctor in the slow lane.
    banana | Banana | The peel is someone else's problem.
    carrot | Carrot | Something to chase.
    cherry | Cherries | On top, as promised.
    strawberry | Strawberry | A little one.
    melonslice | Melon Slice | Summer, by the wedge.
    avocado | Avocado Half | Still not ripe.
    egg | Fried Egg | The hood was hot enough.
    toast | Buttered Toast | Always lands this way up.
    donut | Donut | Sprinkles included.
    cupcake | Little Cupcake | No candle. Your secret's safe.
    icecream | Ice Cream Cone | Two scoops, one roof.
    sushi | Sushi Roll | One piece. Don't share.
    fries | Fries | At least one is on the floor.
    soda | Soda | Sloshes.
    coffee | Coffee | Left on the roof again.
    teacup | Teacup | Spills a bit on the turns.
    books | Stack of Books | To be read.
    pencil | Pencil | Standing by.
    paperplane | Paper Plane | Glides on the way down.
    bucket | Bucket of Water | Somebody put it above the door.
    beanie | Beanie | Knitted by a grandmother.
    chef | Chef's Hat | Yes, chef.
    hardhat | Hard Hat | Safety first. Speed second.
    papercrown | Paper Crown | Came free with lunch.
    nightcap | Nightcap | Snores when you stop.
    tulip | Tulip | In a very small pot.
    sunflower | Sunflower | Facing the monitor.
    rock | Rock | It's a rock.
    nest | Bird's Nest | Somebody is about to hatch.
    sock | Lost Sock | Found it.
    tproll | Toilet Roll | Over, not under.
    boot | Old Boot | Caught it this morning.
    present | Tiny Present | Don't shake it.
    candle | Candle | Smells like vanilla and exhaust.
    beachball | Beach Ball | Any second now.
    tent | Tent | Sleeps one frog.
    checkered | Checkered Flag | You won. Congratulations.
  `);
  add('topper', 'uncommon', `
    wizard | Wizard Hat | Drops stars. Never explains.
    pirate | Pirate Hat | Arrr-guably roadworthy.
    viking | Viking Helmet | Not historically accurate.
    antlers | Antlers | Watch the garage door.
    bunny | Bunny Ears | One flops.
    unicorn | Unicorn Horn | Sheds a little magic.
    halo | Halo | Hovers. Slightly smug.
    cat | Sleeping Cat | Do not disturb.
    penguin | Penguin | Waddles in place.
    owl | Owl | Knows how late it is.
    fishbowl | Fishbowl | He likes the view.
    robot | Robot Head | Beeps at toasters.
    saucer | Tiny Saucer | They come in peace, and gently.
    lavalamp | Lava Lamp | Deeply calm.
    gnome | Garden Gnome | He was in a different garden yesterday.
    scarecrow | Scarecrow | Outstanding in his field.
    telescope | Telescope | Finds the odd star.
    gramophone | Gramophone | Scratchy, but jazzy.
    tower | Radio Tower | Coming in loud and clear.
    siren | Siren | Nobody knows what the emergency is.
    hourglass | Hourglass | Time to go.
    clock | Alarm Clock | Five more minutes.
    sandcastle | Sandcastle | High tide is not a worry up here.
    surfboard | Surfboard | Waiting for a wave.
    trophy | Trophy | For participation.
    crab | Crab | Prefers going sideways.
    snail | Snail | Enjoying the speed.
    vane | Weather Vane | Points wherever it likes.
  `);
  add('topper', 'rare', `
    windmill | Little Windmill | Spins with the speedometer.
    merrygo | Merry-Go-Round | Three horses, no brakes.
    launchpad | Launch Pad | We have liftoff. Every four seconds.
    dragonegg | Dragon Egg | It moved. It definitely moved.
    chest | Overfull Chest | Somebody keeps leaving the lid open.
    ghost | Friendly Ghost | Just wants a lift.
    bonsai | Cherry Bonsai | Always in bloom.
    crystal | Crystal Cluster | Hums in the key of E.
    well | Wishing Well | Refunds the odd coin.
    cauldron | Cauldron | Needs more newt.
    rod | Lightning Rod | Bold choice.
    bubbler | Bubble Machine | Has one setting.
    drone | Drone | Catches you when you fall.
    parrot | Parrot | Repeats everything. Mostly rude.
    castle | Tiny Castle | Pink. Non-negotiable.
    oracle | Crystal Ball | Sees a trip in your future.
    toytrain | Toy Railway | Next stop: the same stop.
    moon | Small Planet | Comes with its own moon.
  `);
  add('exhaust', 'common', `
    straw | Crazy Straw | Fizzes at the bend.
    pepper | Pepper Mill | The driver sneezes later.
    salt | Salt Shaker | Good on icy roads.
    hairdryer | Hair Dryer | Hot air, mostly.
    hose | Garden Hose | Someone is standing on it.
    tissues | Tissue Box | There's always one more.
    pillow | Torn Pillow | Feathers for miles.
    sandbucket | Sand Bucket | Half the beach came home.
    milk | Milk Carton | Don't cry.
    paint | Paint Tubes | Squeezed from the middle.
    sharpener | Pencil Sharpener | Makes its point.
    candle | Scented Candle | New Car.
    flour | Bag of Flour | It gets on everything.
    sodacan | Shaken Soda | Stand back.
    perfume | Perfume | Eau de Pond.
    coffee | Coffee Pot | Runs on it, like everyone.
    spray | Spray Can | Freshly tagged.
    balloons | Balloon Bunch | Keeps losing them.
  `);
  add('exhaust', 'uncommon', `
    letters | Mail Slot | Forwarding address unknown.
    shredder | Paper Shredder | Those were probably fine to lose.
    leafblower | Leaf Blower | At seven in the morning.
    beaker | Beaker | Do not drink the blue one. Or the green one.
    cauldron | Bubbling Cauldron | Purple means it's ready.
    bees | Bee Box | They come back. They always come back.
    money | Money Printer | Please don't spend it.
    shell | Seashell | You can hear the ocean falling out.
    lavalamp | Tipped Lava Lamp | Blobs, unhurried.
    bats | Bat Cave | Out for the evening.
    origami | Origami Cranes | A thousand, eventually.
    dice | Dice Cup | Snake eyes again.
    socks | Tumble Dryer | So that's where they go.
    marshmallow | Marshmallow Launcher | Some come pre-toasted.
    glitter | Glitter Jar | You will find it for years.
    steamwhistle | Steam Whistle | Toots on schedule.
  `);
  add('exhaust', 'rare', `
    aurora | Bottled Aurora | Open only at night. Or whenever.
    plasma | Plasma Coil | Hums when you look at it.
    dragonhead | Dragon Head | Burps fire.
    stormjar | Storm in a Jar | Punch no holes in the lid.
    pinata | Pinata | Hit a bump, get candy.
    geyser | Geyser | Every few seconds, like clockwork.
    ghosts | Haunted Lantern | They were getting cramped.
    disco | Disco Ball | Lights up the whole lane.
    meteors | Meteor Shower | Make several wishes.
    parachutes | Frog Drop | The cousins are arriving by air.
  `);
  add('horn', 'common', `
    pig | Pig | Oink, twice.
    goat | Goat | Sounds like the neighbor yelling.
    horse | Horse | Nobody told it about cars.
    mouse | Mouse | A very small complaint.
    bird | Songbird | Up since four.
    owl | Owl | Asks who. Never listens.
    bee | Bee | Somewhere near your ear.
    crow | Crow | Remembers your license plate.
    kazoo | Kazoo | A serious instrument.
    triangle | Triangle | Waited all concert for this.
    drum | Rimshot | Try the fish.
    clap | Applause | You earned it.
    pop | Pop | Just the one.
    sneeze | Sneeze | Bless you.
    burp | Burp | Excuse the frog.
    ding | Desk Bell | Service, please.
    coin | Cash Register | Ka-ching.
    squeak | Squeaky Bone | Every dog on the street looks up.
    hiccup | Hiccups | Have you tried holding your breath?
    foghorn | Foghorn | Land ho.
    marimba | Marimba | Somebody's phone, surely.
    snore | Snore | Asleep at the horn.
  `);
  add('horn', 'uncommon', `
    harmonica | Harmonica | Best played on a porch.
    accordion | Accordion | Clears a street politely.
    guitar | Electric Guitar | One chord. The good one.
    banjo | Banjo | Chased by it.
    flute | Flute | Small birds may follow.
    violin | Violin | From the scary part.
    musicbox | Music Box | Pretty in daylight.
    siren | Siren | Everyone pulls over. Even you.
    telegraph | Telegraph | Dit dit dit, dah dah dah.
    modem | Dial-Up | Connecting. Nobody pick up the phone.
    elephant | Elephant | Trunk call.
    monkey | Monkey | Has notes on your parking.
    lion | Lion | Mostly wants a nap.
    dolphin | Dolphin | So long, and thanks.
    alarm | Alarm Clock | It is always 6:30.
    slide | Slide Whistle | Up. And down again.
  `);
  add('horn', 'rare', `
    organ | Haunted Organ | Someone in a cape is playing it.
    gong | Gong | Dinner. Everywhere.
    theremin | Theremin | Played without touching it.
    bagpipes | Bagpipes | Heard from the next valley.
    wobble | Bass Drop | Loosens the bolts.
    yodel | Yodel | The hills are used to it.
    mariachi | Mariachi | Eight players, one trunk.
    spaceship | Warp Drive | Engage.
    spell | Magic Spell | Your car is now a car.
    beatbox | Beatbox | Boots and cats, all day.
  `);
  add('trail', 'common', `
    grass | Cut Grass | Somebody just mowed.
    pebbles | Pebbles | One is always in your shoe.
    mud | Mud | Took the scenic route.
    sand | Loose Sand | Straight from the beach.
    paws | Paw Prints | Something is following you.
    hooves | Hoofprints | Something bigger is following you.
    birdprints | Bird Tracks | Walked. On purpose.
    buttons | Spare Buttons | You never have the right one.
    beads | Beads | The string broke back there.
    popcorn | Popcorn | The movie was fine.
    dust | Dust | You're out of here.
    puddles | Puddles | It wasn't raining.
    bubbles | Bubbles | Bath night.
    seeds | Dandelion Seeds | Make a wish, times forty.
    ink | Ink Blots | What do you see in them?
    crayon | Pink Crayon | On the good furniture.
    tape | Hazard Tape | Caution: you.
    arrows | Arrows | This way. No, this way.
    question | Question Marks | Where are you going!?
  `);
  add('trail', 'uncommon', `
    mushrooms | Mushrooms | Pop up overnight, or right now.
    candy | Dropped Candy | Still in the wrapper. Still good.
    fish | Jumping Fish | There's no river here.
    planes | Paper Planes | From the back of the class.
    bats | Bats | Early risers, for bats.
    gems | Loose Gems | You can afford it.
    keys | Lost Keys | So that's where they were.
    stitches | Stitches | Mending the road behind you.
    cones | Traffic Cones | Your lane is closed.
    sparks | Sparks | Something is dragging.
    ladybugs | Ladybugs | Good luck, in bulk.
    dragonflies | Dragonflies | Escort service.
    letters | Love Notes | Do you like me? Check a box.
    sprouts | Sprouts | Give them a week.
    clouds | Little Clouds | Mostly sunny.
    lanterns | Sky Lanterns | One for every mile.
  `);
  add('trail', 'rare', `
    galaxy | Galaxy Dust | Small stars, still warm.
    ghosts | Ghost Parade | They have nowhere else to be.
    ants | Marching Ants | Hurrah, hurrah.
    sheep | Flock of Sheep | Count them. Stay awake.
    vines | Flowering Vines | The garden is catching up.
    toytrain | Toy Train | Four carriages, no tickets.
    aurora | Northern Lights | On the taskbar, of all places.
    lava | Lava Flow | The floor is it.
    keyboard | Piano Keys | Drive up a scale.
    waves | Surf | Always just behind you.
    cards | House of Cards | It was going so well.
  `);

  // ---------- the anime pack (renderer/more-anime.js) ----------
  add('body', 'common', `
    onigiri | Rice Ball | Wrapped, stuffed and road legal.
    bento | Boxed Lunch | Somebody got up early to make this.
    dango | Dango | Three on a stick. The middle one drives.
  `);
  add('body', 'uncommon', `
    ramenbowl | Bowl of Ramen | Slurp at red lights.
    kotatsu | Heated Table | Nobody has ever left one voluntarily.
    bullettrain | Bullet Train | Apologizes if it is six seconds late.
  `);
  add('body', 'rare', `
    pocketmech | Pocket Mech | Piloted by a teenager, or a frog.
    foxspirit | Fox Spirit | Five hundred years old. Still wants a snack.
  `);
  add('topper', 'common', `
    herohair | Main Character Hair | Sat by the window, back row.
    rivalhair | Rival Hair | Covers one eye. Says "hmph."
    pompadour | Delinquent Pompadour | Secretly feeds stray cats.
    princesscut | Princess Cut | Speaks very politely. Be careful.
    buns | Double Buns | Late again, with toast.
    headband | Training Headband | One more lap. Always one more lap.
    sweatdrop | Giant Sweat Drop | Well, this is awkward.
    angermark | Anger Mark | Throbs faster the faster you type.
    foxmask | Fox Mask | From the summer festival.
    catears | Cat Ears | One of them twitches.
  `);
  add('topper', 'uncommon', `
    onimask | Ogre Mask | Scares off bad luck and tailgaters.
    bigsword | Far Too Big Sword | Weighs more than the car.
    sidekick | Flying Sidekick | Explains the plot to newcomers.
  `);
  add('topper', 'rare', `
    cometwand | Comet Wand | Sparkles harder when you type.
    finalform | Final Form Hair | Tidy, until you floor it. This isn't even its last one.
  `);
  add('wheels', 'common', `
    throwingstar | Throwing Stars | Silent, apart from the car.
    fishcake | Fish Cakes | The pink swirl means it's working.
  `);
  add('wheels', 'uncommon', `
    daruma | Wishing Dolls | One eye now, one when you get there.
  `);
  add('wheels', 'rare', `
    summoning | Summoning Circles | Please keep all paws inside the ring.
  `);
  add('exhaust', 'uncommon', `
    smokebomb | Smoke Bomb | Vanishes. Is still right there.
  `);
  add('exhaust', 'rare', `
    bigblast | Big Blast | Charges up for a while first. Obviously.
    aura | Power Aura | The scenery has started to shake.
  `);
  add('trail', 'common', `
    rubble | Floating Rubble | Someone nearby is powering up.
  `);
  add('trail', 'uncommon', `
    talismans | Paper Charms | Keep spirits away. Mostly.
    spiritflames | Spirit Flames | They only want directions.
  `);
  add('trail', 'rare', `
    afterimage | Afterimages | You were never there to begin with.
  `);
  add('horn', 'common', `
    gasp | Dramatic Gasp | Zoom in. Zoom in again.
    twinkle | Sparkle | You can hear the glitter.
  `);
  add('horn', 'uncommon', `
    nani | Nani | What?! WHAT?!
    evillaugh | Evil Laugh | Goes on slightly too long.
  `);
  add('horn', 'rare', `
    attackname | Attack Name | You have to shout it or it doesn't work.
    transform | Transformation | The bad guys politely wait.
  `);

  // ---------- drift coupes (renderer/more-coupes.js) ----------
  add('body', 'uncommon', `
    passcoupe | Mountain Pass Coupe | Delivers something every night. Nobody asks what.
    nightslide | Midnight Slider | Mostly seen through the side window.
  `);
  add('body', 'rare', `
    harborking | Harbor King | Number 7. There is no number 6.
  `);

  // ---------- video games (renderer/more-games.js) ----------
  add('body', 'common', `
    gamecart | Game Cartridge | Did you try blowing on it?
    handheld | Pocket Console | Four batteries. Two hours. Worth it.
    floppy | Floppy Disk | Holds one and a half frogs.
    console | Living Room Console | Five more minutes, it said, five hours ago.
    pcmouse | Computer Mouse | Goes wherever you point it. Eventually.
  `);
  add('body', 'uncommon', `
    arcade | Arcade Cabinet | The high score is just the word BUTT.
    loading | Loading Screen | Tip: cars go faster when they are moving.
    gamerchair | Gaming Chair | Terrible posture, incredible speed.
    sixteen | Sixteen Color Car | Three of them are pink.
    starfighter | Pixel Starfighter | Last hope of a galaxy with one screen.
  `);
  add('wheels', 'common', `
    joystick | Joysticks | One of them drifts. You can guess which.
    dpad | D-Pads | Up, up, down, down, and so on.
    facebuttons | Face Buttons | Press any of them. They all jump.
    power | Power Buttons | Have you tried turning it off and on again?
    steering | Steering Wheels | Four steering wheels and nobody steering.
  `);
  add('wheels', 'uncommon', `
    pixelround | Pixel Circles | As round as eight bits will allow.
    knob | Volume Knobs | They all go to eleven.
    cooldown | Cooldown Timers | Ready again in a moment. And again.
    healthorb | Health Orbs | Half full. Your healer says half empty.
    minimap | Mini Maps | You are here. You are always here.
  `);
  add('topper', 'common', `
    quest | Quest Marker | I need ten frogs. Don't ask me why.
    healthbar | Health Bar | Try not to bump into anyone.
    lowbattery | Low Battery | It's been at one percent for a year.
    extralife | Extra Life | Save it. You will save it until the credits.
    playerone | Player One Arrow | For finding yourself in a crowd of one.
  `);
  add('topper', 'uncommon', `
    headset | Gaming Headset | Someone's microphone is picking up a fan.
    goggles | Virtual Reality Goggles | Believes it is a much larger car.
    fairy | Tutorial Fairy | Has one tip. Has already told you.
    pressstart | Press Start | It started an hour ago.
    combo | Combo Counter | Nobody knows what it's counting.
  `);
  add('exhaust', 'common', `
    dusty | Dusty Cartridge | Thirty years of carpet comes out.
    keyboard | Rage Quit Keyboard | The space bar went first.
    blaster | Pixel Blaster | Pew. That's the whole feature.
    chips | Bag of Chips | Everything you touch is orange now.
    powerstrip | Power Strip | Eleven things plugged into six holes.
  `);
  add('exhaust', 'uncommon', `
    tickets | Ticket Dispenser | Nine hundred more for the pencil eraser.
    bugs | Software Bugs | Known issue. Will not be fixed.
    digipet | Digital Pet | It's hungry. It was hungry a minute ago.
    eightbit | Eight-Bit Booster | Real fire has more colors than this.
    circuit | Circuit Board | Runs on smoke. Stops when the smoke gets out.
  `);
  add('horn', 'common', `
    mash | Button Mashing | It is a strategy.
    insertcoin | Insert Coin | Just one more.
    jump | Big Jump | Does not make you jump any higher.
    wrong | Wrong Answer | So sorry. Here's a toaster.
    gameover | Game Over | Continue? Nine. Eight. Seven.
  `);
  add('horn', 'uncommon', `
    countdown | Countdown | Somebody always leaves on two.
    bossmusic | Boss Music | Why did the room just get bigger?
    lowhealth | Low Health | Will not stop until you find a sandwich.
    achievement | Achievement | You honked! Two percent of drivers have this.
    lobby | Lobby Music | Waiting for one more player since 2009.
  `);
  add('trail', 'common', `
    dots | Snack Dots | For someone behind you with a big mouth.
    pixels | Stray Pixels | They fell off something. Hopefully not the car.
    pointers | Mouse Pointers | Click, click, click.
    prompts | Button Prompts | Press A to continue. Press A. Press A.
    checkpoints | Checkpoint Flags | You'll be back here in a minute.
  `);
  add('trail', 'uncommon', `
    damage | Damage Numbers | The road never stood a chance.
    xp | Experience Points | Driving in a straight line has taught you much.
    errors | Error Messages | Something happened. OK.
    healthpacks | Health Packs | Left right before the big scary door.
    snake | Long Snake | Gets longer every time you believe in it.
  `);

  // ---------- dungeons (renderer/more-dungeon.js) ----------
  add('body', 'common', `
    barrel | Ale Barrel | Every adventure starts next to one.
    minecart | Mine Cart | It only goes one way, and that way is down.
    boulder | Big Boulder | Somebody took the wrong statue.
    backpack | Adventurer's Backpack | Forty pounds of rope and one apple.
    scroll | Old Scroll | Nobody at the table can read it.
  `);
  add('body', 'uncommon', `
    goblincart | Goblin Cart | Built by goblins, for goblins, out of your cart.
    siegeram | Siege Ram | The door was unlocked, by the way.
    slimecube | Hungry Slime | The last driver is still in there somewhere.
    spider | Giant Spider | Yes, I'm sure. Roll for it.
    carpet | Magic Carpet | Flies very, very low.
  `);
  add('wheels', 'common', `
    shield | Wooden Shields | Good against arrows. Poor against splinters.
    millstone | Millstones | Grinds slowly, but it does grind.
    barrellid | Barrel Lids | The rest of the barrel is upset.
    waxseal | Wax Seals | Do not open until the next chapter.
    rope | Coiled Rope | Fifty feet of it. You will never need it.
  `);
  add('wheels', 'uncommon', `
    d20 | Twenty-Sided Dice | Every bump is a roll.
    skull | Skulls | They were like that when we got here.
    rune | Rune Stones | The big one means "this side up".
    geode | Geodes | Boring on the outside. Same as most people.
    vault | Vault Doors | Left, right, left. No, your other left.
  `);
  add('topper', 'common', `
    torch | Torch | Burns forever. Don't think about it.
    knighthelm | Knight's Helm | He can't see a thing in there.
    strayarrow | Stray Arrow | Used to be an adventurer's.
    bedroll | Bedroll | A long rest, then. Again.
    jester | Jester Hat | The king laughed once, in spring.
  `);
  add('topper', 'uncommon', `
    swordstone | Sword in the Stone | You're holding it wrong.
    goblin | Tiny Goblin | He's with you now. You did this.
    natural20 | Natural Twenty | You try to seduce the door. It works.
    gargoyle | Gargoyle | Definitely just a statue.
    spellbook | Open Spellbook | It turns its own pages when it's bored.
  `);
  add('exhaust', 'common', `
    healing | Healing Potion | Tastes like cherries and regret.
    bellows | Bellows | Huffs. Also puffs.
    quiver | Quiver | You did not count your arrows. You never do.
    drinkinghorn | Drinking Horn | Can't be put down until it's empty.
    drain | Dungeon Drain | Do not split the party. Do not touch the drain.
  `);
  add('exhaust', 'uncommon', `
    staff | Wizard Staff | He said he only had two spells left.
    rathole | Rat Hole | Your first quest. Everyone's first quest.
    urn | Cursed Urn | You opened it. Of course you opened it.
    forge | Blacksmith's Forge | Sells swords. Buys nothing you have.
    bottomless | Bottomless Bag | There's a ladder in here, and it isn't yours.
  `);
  add('horn', 'common', `
    diceroll | Dice Roll | One of them went under the couch.
    creak | Creaky Door | You wanted to go in quietly.
    swords | Sword Fight | Nobody is winning.
    bowshot | Bow and Arrow | Sounds like it hit something important.
    gulp | Potion Gulp | It was the wrong bottle.
  `);
  add('horn', 'uncommon', `
    angrygoblin | Angry Goblin | He wants to speak to whoever is in charge.
    hurdygurdy | Hurdy-Gurdy | The bard found a new instrument. Sorry.
    cheers | Cheers | To the ones who sat near the door.
    rattle | Rattling Bones | Walks like a xylophone.
    anvil | Anvil | He's been at that same horseshoe all day.
  `);
  add('trail', 'common', `
    route | Treasure Route | X marks the spot. There are several spots.
    cobbles | Cobblestones | The road builders are just behind you.
    pages | Torn Pages | The one that explains the ending is missing.
    dice | Rolling Dice | One, one, one, two.
    bones | Old Bones | Somebody else's shortcut.
  `);
  add('trail', 'uncommon', `
    torches | Torches | Lit just before anyone arrives, every time.
    hands | Grabbing Hands | They only want to say hello.
    spikes | Spike Trap | I did ask if you were checking for traps.
    party | Adventuring Party | They have been arguing about the door for an hour.
    babyslimes | Baby Slimes | They think you're their mother.
  `);

  // ---------- winter holidays (renderer/more-winter.js) ----------
  add('body', 'common', `
    firtree | Fir Tree | Needles in the carpet until June.
    snowplow | Snowplow | Clears a path, mostly onto other people.
    giftsack | Sack of Presents | Has a small hole in it.
  `, 'winter');
  add('body', 'uncommon', `
    gingerbread | Gingerbread House | Nibbled at the back.
  `, 'winter');
  add('body', 'rare', `
    reindeer | Reindeer | Practicing for the big night.
  `, 'winter');
  add('wheels', 'common', `
    baubles | Baubles | Off the tree and onto the road.
  `, 'winter');
  add('wheels', 'uncommon', `
    wreath | Wreaths | Four doors are missing theirs.
  `, 'winter');
  add('topper', 'common', `
    fluffyhat | Fluffy Red Hat | Everyone in the office has one.
    mistletoe | Mistletoe | Park carefully.
  `, 'winter');
  add('topper', 'uncommon', `
    treestar | Tree Star | Always slightly crooked.
  `, 'winter');
  add('topper', 'rare', `
    stringlights | String of Lights | One bulb is out. Nobody knows which.
  `, 'winter');
  add('exhaust', 'common', `
    fireplace | Fireplace | Someone may drop in.
  `, 'winter');
  add('exhaust', 'uncommon', `
    giftlauncher | Gift Launcher | Next-second delivery.
  `, 'winter');
  add('horn', 'common', `
    jingle | Jingle Bells | Shake twice.
  `, 'winter');
  add('horn', 'uncommon', `
    hoho | Ho Ho Ho | Louder than it is jolly.
  `, 'winter');
  add('horn', 'rare', `
    carol | Carolers | They will not leave until you clap.
  `, 'winter');
  add('trail', 'common', `
    candycanes | Candy Canes | Sticky by January.
    sleightracks | Sleigh Tracks | They stop suddenly, on a roof.
  `, 'winter');
  add('trail', 'uncommon', `
    parcels | Dropped Parcels | Fragile. Oh well.
  `, 'winter');
  add('trail', 'rare', `
    toysoldiers | Toy Soldiers | In step since 1903.
  `, 'winter');

  // ---------- the second wave of legendaries and epics: pictures and shows in renderer/big*.js ----------
  add('wheels', 'legendary', `
    jackpot | Jackpot Wheels | Every spin is a winner. Some more than others.
    iceage | Ice Age | The road froze to have a closer look.
  `);
  add('topper', 'legendary', `
    sun | Pocket Sun | Gets the day over with in about seven seconds.
    finale | Grand Finale | The part where everyone looks up.
  `);
  add('exhaust', 'legendary', `
    hyperdrive | Hyperdrive | Crosses the galaxy. Comes back to the same desktop.
    rift | Rift Engine | Runs on other dimensions. They would like some of it back.
  `);
  add('horn', 'legendary', `
    concert | World Tour | One frog, forty speakers.
    storm | Storm Caller | Honk responsibly.
  `);
  add('trail', 'legendary', `
    serpent | Sky Serpent | It isn't chasing you. It's just also going that way.
    seasons | Four Seasons | All the weather, wherever you've just been.
  `);
  add('wheels', 'epic', `
    ferris | Fairground Wheels | Please keep your flippers inside the ride.
    laser | Laser Rims | Not for cats.
    clockwork | Clockwork | Wound up by somebody very patient.
  `);
  add('topper', 'epic', `
    claw | The Claw | Nobody has ever won anything from it. Until now.
    twister | Pet Twister | House-trained, mostly.
    brain | Big Brain | Thinks about lunch at incredible speed.
  `);
  add('exhaust', 'epic', `
    afterburner | Afterburner | The bang arrives a little after you do.
    bubblegum | Bubblegum | Do not swallow the car.
    frogcannon | Frog Launcher | Every one of them volunteered.
    masterpiece | Masterpiece | Critics are calling it a car.
  `);
  add('horn', 'epic', `
    highnote | High Note | Bad news for anything made of glass.
    lighthouse | Harbor Light | Can be seen from eleven desktops away.
    howl | Moon Howl | The others always answer.
    gameshow | Game Show | You're our next contestant.
  `);
  add('trail', 'epic', `
    glitch | Glitch | Have you tried turning it off and on again?
    ribbons | Ribbon Dancer | Ten out of ten from every judge.
    coaster | Roller Coaster | You must be this tall. You are not this tall.
  `);

  return out;
});
