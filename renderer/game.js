// The desktop strip: your car, your friends' cars, crates, visits, peels and races.
(() => {
  const FPS = 30;
  const CRUISE = 45; // px per second when nobody is typing
  const BOOST = 340; // extra speed at full gas
  const NAP_AFTER = 180; // seconds without input before the car parks and dozes
  const PX_PER_MILE = 10000;
  const VISIT_SECONDS = 180;
  const CONE_SECONDS = 600;
  const POKE_GAP = 1.5; // seconds between bumps or peels, sent or received

  const cv = document.getElementById('road');
  const world = new World(cv);
  const sky = new Sky(world, desk);
  window.addEventListener('resize', () => {
    sky.close();
    world.resize();
  });
  world.anySize = true;
  world.resize();

  const mine = new Car(world);
  const friends = new Map(); // id -> Car, with .target from their latest update
  let prefs = { muted: false, quiet: false, miles: 0 };
  let convoy = null;
  let chosen = null; // the look picked in the garage
  let unsaved = 0;
  let sinceInput = 0;
  let running = true;
  let interactive = false;
  let held = null;
  let peels = [];
  let visit = null; // { id, name, phase: 'leaving' | 'there', left }
  let race = null;
  let invite = null; // { race, name, until, host, who }
  let coneLeft = 0;
  let sendIn = 0;
  let lastPoke = -99;
  const lastPrank = {}; // kind -> when you last did it
  let glassUntil = 0; // clock time; until then everything is faint and clicks go straight through
  let moveTurn = -1;
  let taps = 0;
  let tapBump = 0; // the counter hops with every tap
  let signs = []; // by the road for a while: { text, x, until }
  let bestSent = ''; // your best scores, as last told to this convoy
  let dare = null; // a friend just beat one of your scores: { game, name, theirs, yours, until }
  const tripSent = new Map(); // id -> what we last told this convoy about that trip
  let tripAt = 0;
  let tripTalk = 0; // until when the car's busy saying where you've got to
  const gifts = new Map(); // gift id -> item, until the friend confirms

  const rand = (n) => Math.floor(Math.random() * n);
  const newId = () => Array.from({ length: 12 }, () => rand(16).toString(16)).join('');
  const sound = (make) => !prefs.muted && make();
  let trying = 0;
  function setVolume(to) {
    if (!Number.isFinite(to) || to === prefs.volume) return;
    Sound.setVolume(to);
    if (prefs.volume === undefined) return; // just starting up
    // Your horn, once the slider rests, so you can hear what you picked.
    clearTimeout(trying);
    trying = setTimeout(() => sound(() => Sound.horn(mine.look.horn)), 250);
  }
  const home = () => !visit || visit.phase === 'leaving';
  const crates = new Crates(world, mine, {
    ready: () => !visit && !race,
    sound,
    onOpen: () => !mine.airborne && home() && mine.hop(200),
    onFound: (item) => send({ t: 'fx', kind: 'found', item }),
    onCount: () => desk.did('crates'),
    // An emote in the crate introduces itself over the car.
    onEmote: (id) => {
      mine.say('NEW EMOTE! RIGHT-CLICK TO USE IT', 8, '#8df0a8');
      mine.emote(id, 4);
    },
    // The reward for a finished set goes up right away, unless there's already a background.
    onSet: ({ id }) => {
      if (mine.look.scene) return;
      const own = Items.ITEMS[mine.look.body].style === id ? mine.look.body : Object.keys(prefs.owned || {}).find((b) => Items.canUseScene(prefs.owned, b) && Items.ITEMS[b].style === id);
      if (own) desk.scene(own);
    },
  });
  // ---------- hat thief ----------
  const thief = new Thief({
    world, mine, friends, sound,
    send: (msg) => send(msg),
    poke: (kind, id) => poke(kind, id),
    busy: () => !!race || !home(),
    quiet: () => prefs.quiet,
    onSteal: () => desk.did('hats'),
    changed: () => {
      dress();
      convoyChanged();
    },
  });
  const mud = new Mud({
    world,
    open: () => {
      sky.prepare();
      sky.open();
    },
  });
  const pranks = new Pranks({ world, mine, friends, sound, mud, tell: (kind) => send({ t: 'fx', kind }), busy: () => !!race || !home(), quiet: () => prefs.quiet });
  // ---------- mail ----------
  const post = new Post({
    world, mine, sound,
    ready: () => home() && !race && !invite && !prefs.quiet && !mine.napping && !mine.lifted && !crates.current && !crates.show,
    onOpen: (mail) => {
      const { id, kind, name, text, prank } = mail;
      if (kind === 'note') mine.say(`${name}: ${text}`, readingTime(text) + 4, '#ffffff');
      else if (kind === 'gift') mine.say(`${name} SENT YOU A PRESENT!`, 4, '#8df0a8');
      else if (prank === 'peel') dropPeel(name);
      else pranks.hit(prank, { id: mail.from, name }, true);
      desk.mailOpen(id);
    },
  });
  // Puts on what you picked, minus a stolen hat, and tells friends if that changed anything.
  function dress() {
    const look = thief.dressed(chosen);
    if (JSON.stringify(look) !== JSON.stringify(mine.look)) mine.setLook(look);
    const me = { ...convoy.me, look: mine.look };
    if (JSON.stringify(convoy.me) !== JSON.stringify(me)) convoy.update(me);
  }
  const glass = () => performance.now() < glassUntil;
  const person = (id) => convoy && convoy.people.get(id);

  // ---------- your car ----------
  function honk(car, own, loud = own ? 1 : 0.5) {
    const horn = car.look.horn;
    const [bg, fg] = own ? ['#ffffff', Sprites.INK] : ['#ffd23f', Sprites.INK];
    car.say(car.tiny ? 'MEEP!' : Sound.word(horn), 0.9, bg, fg);
    if (own || !prefs.quiet) sound(() => (car.tiny ? Sound.fx('squeak', loud) : Sound.horn(horn, loud)));
    if (car.look.topper === 'topper.duck') car.duckUntil = world.time + 0.25;
    if (car.combos.has('quack')) {
      sound(() => {
        setTimeout(() => Sound.fx('quack'), 300);
        setTimeout(() => Sound.fx('quack'), 500);
      });
    }
    if (car.combos.has('party')) world.confetti(car.cx, car.y + car.h, 30);
    if (car.combos.has('sleighride')) {
      car.hop(620);
      world.burst(car.cx, car.y + 6, 30, () => ({ vx: (Math.random() - 0.5) * 340, vy: 40 + Math.random() * 160, fall: 110, life: 1.7, art: Math.random() < 0.3 ? Parts.ART.bigflake : Parts.ART.flake, front: true }));
    }
    if (car.combos.has('finale')) {
      world.burst(car.cx, car.y + car.h * 0.5, 44, (i) => ({ vx: Math.cos(i / 7) * (160 + i * 5), vy: Math.abs(Math.sin(i / 7)) * (160 + i * 5), size: 4, grow: -3, life: 0.9, color: any(['#59e3ff', '#f48fb8', '#ffffff', '#8a63d2']), front: true }));
    }
    if (car.combos.has('festival')) for (let i = 0; i < 5; i++) Parts.exhaust['exhaust.fireworks'].emit(car, car.x + car.w * (i / 2.5), car.y + 20);
    if (car.combos.has('ducks')) sound(() => [250, 400, 550, 700].forEach((at) => setTimeout(() => Sound.fx('quack'), at)));
    if (car.combos.has('farm')) world.burst(car.cx, car.y + 8, 22, () => ({ vx: (Math.random() - 0.5) * 380, vy: 120 + Math.random() * 190, fall: 420, life: 1.2, size: 2, color: any(['#ffd23f', '#d1921a', '#ffffff']), front: true }));
    if (car.combos.has('recital')) world.burst(car.cx, car.y + car.h * 0.6, 18, () => ({ vx: (Math.random() - 0.5) * 300, vy: 70 + Math.random() * 120, life: 1.6, art: any(Parts.ART.notes), front: true }));
    const toss = (many, art, more) => world.burst(car.cx, car.y + car.h * 0.7, many, () => ({ vx: (Math.random() - 0.5) * 420, vy: 140 + Math.random() * 230, fall: 430, life: 1.7, art: any(art), front: true, ...more }));
    if (car.combos.has('crit')) toss(7, Parts.ART.crits);
    if (car.combos.has('jackpot')) toss(20, Parts.ART.tickets, { fall: 260, life: 2.2 });
    if (car.combos.has('initiative')) toss(12, Parts.ART.dice);
    if (car.combos.has('medic')) toss(14, [Parts.ART.heart], { fall: 30 });
    if (car.combos.has('quest')) toss(16, [Sprites.star], { fall: 200 });
    if (car.combos.has('boss')) {
      car.hop(460);
      world.burst(car.cx, car.y + 10, 26, () => ({ vx: (Math.random() - 0.5) * 460, vy: 60 + Math.random() * 220, fall: 520, life: 1.3, size: 3, color: any(['#6cbf4b', '#a6e07a', '#3f8a3a']), front: true }));
    }
    if (own) {
      send({ t: 'fx', kind: 'honk' });
      desk.did('honks');
    }
    if (own && car.combos.has('stampede')) car.v += 320;
  }

  // Epics and legendaries each have a move. Wearing several plays them one after another.
  function showOff() {
    const parts = mine.bigParts;
    if (!parts.length || mine.move) return false;
    const id = parts[(moveTurn += 1) % parts.length];
    mine.startMove(id);
    mine.hush = sound(() => Sound.move(id));
    send({ t: 'fx', kind: 'move', item: id });
    return true;
  }

  // ---------- talking ----------
  const readingTime = (text) => 3.5 + text.length * 0.08;
  let lastEmote = -99;
  function emote(id) {
    if (world.time - lastEmote < 0.7) return;
    lastEmote = world.time;
    mine.emote(id);
    sound(() => Sound.fx('pop'));
    send({ t: 'fx', kind: 'emote', item: id });
  }
  function speak(text) {
    mine.feeling = null;
    mine.say(text, readingTime(text));
    send({ t: 'say', text });
  }

  function bonk() {
    mine.v += 240;
    if (!mine.airborne) mine.hop(260);
    mine.say('BONK!', 1, '#ffb3a8');
    send({ t: 'fx', kind: 'bonk' });
  }

  function send(msg) {
    return convoy ? convoy.send(msg) : false;
  }

  // ---------- the friends list ----------
  const pals = new Pals({
    onChange: () => palsChanged(),
    onArrive: (f) => !prefs.quiet && !(convoy && convoy.people.has(f.id)) && mine.say(`${f.name} IS ONLINE`, 4, '#8df0a8'),
    onHost: () => desk.palHost(),
    onGo: (code) => desk.palGo(code),
    onBest: (id, best) => desk.best(id, best),
    onMail: (id, mail) => desk.mailIn(id, mail),
    onGot: (id, mail) => desk.mailGot(id, mail),
  });
  let account = null; // the parts of the save it goes by
  function palsUpdate() {
    if (!account || !convoy) return;
    const { playerId: id, name, address, convoyCode: code, visible, signalServer: server } = account;
    pals.update({ id, name: name || 'FROG', address, code: code || null, n: convoy.people.size + 1, visible, server, hop: prefs.hopBest, race: prefs.raceBest }, account.friends);
    palsChanged();
  }
  const palsChanged = () => desk.pals(pals.report());
  function befriend(id) {
    const who = convoy && convoy.people.get(id);
    if (!who) return;
    send(pals.offer(id, pals.offers.has(id)));
    const friend = pals.settle(id, who.name);
    if (friend) madeFriends(friend);
    palsChanged();
  }
  function madeFriends(friend) {
    desk.befriend(friend);
    mine.say(`YOU AND ${friend.name} ARE FRIENDS`, 5, '#8df0a8');
    sound(() => Sound.fx('prize'));
  }

  // ---------- convoy ----------
  function convoyChanged() {
    for (const [id, who] of convoy.people) {
      const car = friends.get(id);
      if (!car) {
        const fresh = new Car(world, who.look);
        fresh.x = -world.margin;
        fresh.id = id;
        friends.set(id, fresh);
        bestSent = '';
        tripSent.clear(); // someone new, who needs to hear about all of them
        fresh.say(`${who.name} JOINED`, 3);
      } else if (JSON.stringify(car.look) !== JSON.stringify(who.look)) {
        car.setLook(who.look);
      }
    }
    for (const id of friends.keys()) {
      if (convoy.people.has(id)) continue;
      friends.delete(id);
      if (visit && visit.id === id) comeHome(false);
      if (race && race.left) race.left(id);
      else if (race && race.phase !== 'done') race.players = race.players.filter((p) => p.id !== id || p.ms);
    }
    for (const m of [pals.asked, pals.offers]) for (const id of m.keys()) if (!convoy.people.has(id)) m.delete(id);
    palsUpdate();
    desk.convoy({
      state: convoy.state,
      code: convoy.code,
      people: [...convoy.people.values()].map(({ id, name }) => {
        const t = friends.get(id) && friends.get(id).target;
        const hat = friends.get(id) && friends.get(id).look.topper;
        return {
          id, name, visiting: !!(t && t.visit), quiet: !!(t && t.quiet),
          hat: Thief.canTake(hat) ? Items.ITEMS[hat].name : null, // there to be stolen
          robbed: !!thief.robbed && thief.robbed.by === id, // they've got yours
        };
      }),
    });
  }

  function heard(msg, who) {
    const car = friends.get(who.id);
    if (!car) return;
    switch (msg.t) {
      case 's': {
        const before = car.target;
        if (!before || before.away) car.x = msg.u * world.ring - world.margin;
        car.target = msg;
        car.lifted = msg.held;
        car.napping = msg.nap;
        car.cone = msg.cone;
        car.hats = msg.hats;
        [car.goo, car.tiny, car.tow] = [msg.goo, msg.tiny, msg.tow];
        if (!before || before.quiet !== msg.quiet || before.visit !== msg.visit) {
          if (msg.visit === convoy.me.id && before && !before.visit) car.say(`${who.name} CAME TO VISIT`, 4, '#8df0a8');
          convoyChanged();
        }
        break;
      }
      case 'fx':
        if (msg.kind === 'honk') honk(car, false);
        else if (msg.kind === 'emote') {
          if (!prefs.quiet && !(car.feeling && world.time - car.feeling.from < 0.6)) {
            car.emote(msg.item);
            sound(() => Sound.fx('pop', 0.5));
          }
        }
        else if (msg.kind === 'backfire') car.backfire(false);
        else if (msg.kind === 'move') {
          if (!prefs.quiet && Items.worn(car.look).includes(msg.item) && car.startMove(msg.item)) car.hush = sound(() => Sound.move(msg.item, 0.5));
        } else if (msg.kind === 'found') {
          const { name, rarity } = Items.ITEMS[msg.item];
          const { color, darkText } = Items.RARITY[rarity];
          car.say(`${who.name} FOUND ${rarity === 'epic' ? 'AN EPIC' : 'A LEGENDARY'}: ${name}`.toUpperCase(), 6, color, darkText ? Sprites.INK : '#ffffff');
          world.confetti(car.cx, car.y + car.h, 40);
        }
        else if (msg.kind === 'bonk') car.say('BONK!', 1, '#ffb3a8');
        else if (msg.kind === 'slip') car.say('WHOA!', 1.2, '#ffd23f');
        else if (msg.kind === 'muddy') {
          car.say('MY SCREEN!', 3, '#ffb3a8');
          if (mudAway && mudAway.id === who.id) mudAway = null;
        }
        else if (msg.kind === 'wiped') car.say('ALL CLEAN!', 2, '#8df0a8');
        else car.say('MISSED!', 1.2, '#8df0a8');
        break;
      case 'say':
        // Quiet mode means quiet. A flood of lines gets thinned out.
        if (prefs.quiet || world.time - (car.spokeAt || -99) < 0.6) break;
        car.spokeAt = world.time;
        car.feeling = null;
        car.say(msg.text, readingTime(msg.text));
        sound(() => Sound.fx('say'));
        desk.heard(who.name, msg.text);
        break;
      case 'poke':
        if (prefs.quiet || !home() || world.time - (car.pokedAt || -99) < POKE_GAP * 0.7) break;
        car.pokedAt = world.time;
        if (Pranks.KINDS.includes(msg.kind)) pranks.hit(msg.kind, who);
        else if (msg.kind === 'steal') thief.grabbed(who);
        else if (msg.kind === 'peel') dropPeel(who.name);
        else {
          bonk();
          thief.bumped(who.id);
        }
        break;
      case 'best':
        car.record = { miles: msg.miles, badges: msg.badges };
        if (msg.hop || msg.race) desk.best(who.id, { name: who.name, look: who.look, hop: msg.hop, race: msg.race });
        break;
      case 'trips':
        if (msg.list.length) desk.trips(msg.list);
        break;
      case 'hat':
        thief.heard(msg, who);
        break;
      case 'gift':
        desk.receive(msg.item, who.name);
        send({ t: 'thanks', gift: msg.gift, to: who.id });
        break;
      case 'thanks':
        if (gifts.has(msg.gift)) {
          desk.gave(gifts.get(msg.gift), true);
          gifts.delete(msg.gift);
          mine.say(`${who.name} GOT IT`, 2.5, '#8df0a8');
        }
        break;
      case 'race-ask':
        if (prefs.quiet || race || invite || !home()) break;
        invite = { race: msg.race, name: who.name, until: world.time + 11 };
        break;
      case 'race-in':
        if (invite && invite.host && invite.race === msg.race && !invite.who.includes(who.id)) {
          invite.who.push(who.id);
          if (invite.who.length > convoy.people.size) startRace();
        }
        break;
      case 'race-go':
        if (invite && invite.race === msg.race && invite.accepted && msg.who.includes(convoy.me.id)) {
          beginRace(msg.race, msg.who);
        } else if (invite && invite.race === msg.race) {
          invite = null; // started without us
        }
        break;
      case 'hop-ask':
        if (prefs.quiet || race || invite || !home()) break;
        invite = { game: 'hop', race: msg.race, name: who.name, until: world.time + 11 };
        break;
      case 'hop-in':
        if (invite && invite.host && invite.race === msg.race && !invite.who.includes(who.id)) {
          invite.who.push(who.id);
          if (invite.who.length > [...friends.values()].filter((c) => c.target && !c.target.away && !c.target.quiet).length) startGame();
        }
        break;
      case 'hop-go':
        if (race && race.id === msg.race && race.heard) race.heard(who.id, msg);
        else if (invite && invite.race === msg.race && invite.accepted && msg.who.includes(convoy.me.id)) beginHop(msg.race, msg.who, msg.seed);
        else if (invite && invite.race === msg.race) invite = null;
        break;
      case 'hop-at':
      case 'hop-car':
      case 'hop-again':
        if (race && race.id === msg.race) race.heard(who.id, msg);
        break;
      case 'friend': {
        const answer = pals.offered(who.id, msg);
        if (answer) send(answer);
        const friend = pals.settle(who.id, who.name);
        if (!friend) car.say(`${who.name} WANTS TO BE FRIENDS`, 6, '#8df0a8');
        else if (answer) desk.befriend(friend);
        else madeFriends(friend);
        palsChanged();
        break;
      }
      case 'race-at':
        if (race && race.id === msg.race) race.heard(who.id, msg.p, msg.ms);
        break;
      default:
    }
  }

  function broadcast(dt) {
    sendIn -= dt;
    if (sendIn > 0 || !convoy || convoy.state !== 'on') return;
    sendIn = !running ? 2 : mine.lifted || mine.y > 60 ? 0.05 : 0.12;
    send({
      t: 's',
      u: clamp((mine.x + world.margin) / world.ring, 0, 1),
      y: mine.y,
      top: tall(),
      v: mine.v / world.ring,
      tilt: mine.tilt,
      held: mine.lifted,
      nap: mine.napping,
      cone: mine.cone,
      quiet: prefs.quiet,
      away: !running,
      visit: visit && visit.phase === 'there' ? visit.id : null,
      hats: mine.hats,
      goo: mine.goo,
      tiny: mine.tiny,
      tow: mine.tow,
    });
  }

  const tall = () => world.sky || window.screen.availHeight; // from the road to the top of the monitor

  // How high a friend's car belongs here. Up high it's a share of their monitor, so the top of theirs is the
  // top of yours. In quiet mode it stays inside the strip, and the tall window never opens for them.
  function heightOf(car, t) {
    const strip = world.H - car.h;
    const y = t.y > 200 && t.top > 300 ? 200 + ((t.y - 200) / (t.top - 200)) * (tall() - 200) : t.y;
    return clamp(y, 0, prefs.quiet ? strip : tall() - car.h);
  }

  // Friends' cars glide between updates instead of jumping.
  function followFriend(car, dt) {
    const t = car.target;
    if (!t || t.away) return;
    car.tilt += (t.tilt - car.tilt) * Math.min(1, dt * 14);
    if (t.visit) {
      const hostCar = t.visit === convoy.me.id ? mine : friends.get(t.visit);
      car.hidden = !hostCar || hostCar.hidden || (hostCar === mine && !home());
      if (car.hidden) return;
      const queue = [...friends.values()].filter((c) => c.target && c.target.visit === t.visit).sort((a, b) => (a.id < b.id ? -1 : 1));
      const goal = hostCar.x - (queue.indexOf(car) + 1) * (car.w + 10 * world.S);
      const was = car.x;
      if (Math.abs(goal - car.x) > world.W * 0.6) car.x = goal;
      car.x += (goal - car.x) * Math.min(1, dt * 3);
      car.v = clamp((car.x - was) / dt, -500, 500);
      car.y += (0 - car.y) * Math.min(1, dt * 12);
      car.goal = 0;
      car.airborne = false;
      return;
    }
    car.hidden = false;
    const { ring, margin } = world;
    car.v = t.v * ring;
    car.x += car.v * dt;
    t.u += t.v * dt;
    let gap = (t.u % 1) * ring - margin - car.x;
    if (gap > ring / 2) gap -= ring;
    if (gap < -ring / 2) gap += ring;
    car.x += gap * Math.min(1, dt * (car.lifted ? 16 : 7));
    if (car.x > world.W + 30) car.x -= ring;
    if (car.x < -margin) car.x += ring;
    const wasUp = car.y;
    const y = heightOf(car, t);
    car.goal = prefs.quiet ? 0 : y; // what the tall window goes by
    if (car.goal > world.H - car.h) {
      sky.prepare();
      sky.open();
    }
    car.y += (Math.min(y, (world.sky || world.H) - car.h) - car.y) * Math.min(1, dt * 16);
    car.airborne = car.y > 3;
    car.from = Math.max(car.from || 0, car.y);
    if (wasUp > 3 && car.y <= 3) {
      car.squash(300);
      if (car.from > 450) car.thud();
    }
    if (!car.airborne) car.from = 0;
  }

  // Cruising cars drift toward the friend ahead, so convoys bunch up on their own.
  function convoyPull() {
    let best = Infinity;
    for (const car of friends.values()) {
      if (!car.target || car.target.away || car.hidden || car.target.visit) continue;
      const ahead = (car.x - mine.x + world.ring) % world.ring;
      if (ahead < world.ring / 2) best = Math.min(best, ahead - mine.w);
    }
    if (best === Infinity) return 0;
    const want = 10 * world.S;
    return clamp((best - want) * 0.25, -25, 30);
  }

  // ---------- visits ----------
  function goVisit(id) {
    const who = person(id);
    const car = friends.get(id);
    if (!who || visit || race) return;
    if (!car || !car.target || car.target.visit || car.target.away) {
      mine.say(`${who.name} IS OUT`, 2, '#ffb3a8');
      return;
    }
    visit = { id, name: who.name, phase: 'leaving', left: VISIT_SECONDS };
    mine.say(`OFF TO ${who.name}`, 3, '#8df0a8');
  }

  function comeHome(finished) {
    if (!visit) return;
    const { id, phase } = visit;
    visit = null;
    if (phase === 'leaving') return;
    mine.x = -world.margin + 10;
    mine.y = 0;
    mine.v = 260;
    mine.airborne = false;
    mine.say('HOME AGAIN', 3);
    if (finished) desk.souvenir(id);
  }

  // ---------- group road trips ----------
  // The counts live with everything else that's saved. This only passes them along.
  setInterval(() => {
    if (!convoy || convoy.state !== 'on' || !convoy.people.size || !prefs.trips) return;
    const now = performance.now();
    // Your best scores, and what this car has been through.
    const own = History.of(prefs.cars, chosen.body);
    const about = { hop: prefs.hopBest, race: prefs.raceBest, miles: Math.floor(own.miles), badges: History.earned(own).length };
    const best = JSON.stringify([about.hop, about.race, about.badges, Math.floor(about.miles / 5), chosen.body]);
    if (best !== bestSent && send({ t: 'best', ...about })) bestSent = best;
    const list = prefs.trips.filter((t) => tripSent.get(t.id) !== JSON.stringify(t));
    // Miles can wait a few seconds. A trip nobody here has heard of, or one that's over, can't.
    if (!list.length || (now - tripAt < 10000 && !list.some((t) => !tripSent.has(t.id) || Trips.done(t)))) return;
    if (!send({ t: 'trips', list })) return;
    for (const t of list) tripSent.set(t.id, JSON.stringify(t));
    tripAt = now;
  }, 1000);
  function tripNews({ stops, started }) {
    const end = stops.find((s) => s.there);
    const last = stops[stops.length - 1];
    if (started) mine.say(started.begun ? `BACK ON THE ROAD TO ${started.name}`.toUpperCase() : `ROAD TRIP TO ${started.name}! ${started.miles} MILES`.toUpperCase(), 7, '#8df0a8');
    if (last) {
      const { name, left } = end || last;
      mine.say((end ? `YOU ALL MADE IT TO ${name}!` : `NOW AT ${name}! ${left > 1 ? `${left} LEGS TO GO` : 'ALMOST THERE'}`).toUpperCase(), 8, '#ffd23f');
      tripTalk = performance.now() + 5000;
      signs = [{ text: name, x: world.W * (0.3 + Math.random() * 0.4), until: world.time + 45 }];
      world.confetti(mine.cx, mine.y + mine.h, end ? 90 : 40);
      sound(() => Sound.fx(end ? 'legendary' : 'prize'));
    }
  }
  function drawSigns() {
    const { unit, S } = world;
    signs = signs.filter((s) => s.until > world.time);
    for (const { text, x } of signs) {
      for (let i = 1; i <= 4; i++) world.stamp(Sprites.post, world.snap(x) - unit, world.cv.height - i * 8 * unit);
      world.tag(text.toUpperCase(), x, 30 * S, '#2f8f5b', '#ffffff');
    }
  }

  // ---------- banana peels ----------
  function dropPeel(name) {
    let x = mine.x + mine.w + 150 + mine.v * 0.5;
    if (x > world.W - 20) x = world.W * 0.25;
    peels.push({ x, y: world.H * 0.7, vy: 0, age: 0 });
    mine.say(`${name} THREW A PEEL`, 1.6, '#ffd23f');
  }

  function stepPeels(dt) {
    for (const p of peels) {
      p.age += dt;
      p.vy -= 1300 * dt;
      p.y = Math.max(0, p.y + p.vy * dt);
      if (p.y > 0 || mine.y > 12 || !home() || mine.lifted) continue;
      if (mine.x + mine.w > p.x && mine.x < p.x + 9 * world.S) {
        p.age = 99;
        if (mine.look.wheels === 'wheels.hover') {
          mine.say('MISSED!', 1.2, '#8df0a8');
          send({ t: 'fx', kind: 'dodge' });
        } else {
          mine.slip = 1.4;
          mine.say('WHOA!', 1.2, '#ffd23f');
          thief.slipped();
          world.emit({ x: p.x, y: 4, vx: -120, vy: 260, fall: 700, life: 1.4, art: Sprites.peel, front: true });
          send({ t: 'fx', kind: 'slip' });
        }
      }
    }
    peels = peels.filter((p) => p.age < 30);
  }

  // There's one mud bomb a day, so it only counts once their car has said it hit.
  let mudAway = null;
  function checkMud() {
    if (!mudAway || world.time - mudAway.at < 8) return;
    mudAway = null;
    desk.mud(false);
    mine.say("IT DIDN'T LAND, SO YOU STILL HAVE YOUR MUD BOMB", 4, '#8df0a8');
  }

  function poke(kind, id) {
    const car = friends.get(id);
    if (!car || !car.target || world.time - lastPoke < POKE_GAP) return false;
    if (car.target.quiet) {
      car.say('QUIET MODE', 1.2);
      return false;
    }
    if (kind === 'mud' && prefs.mudDay === new Date().toDateString()) {
      mine.say('NO MUD LEFT UNTIL TOMORROW', 2, '#ffb3a8');
      return false;
    }
    if (Pranks.KINDS.includes(kind)) {
      const wait = Math.ceil(Pranks.GAP - (world.time - (lastPrank[kind] || -99)));
      if (wait > 0) {
        mine.say(`READY AGAIN IN ${wait}`, 1.2, '#ffb3a8');
        return false;
      }
      lastPrank[kind] = world.time;
      pranks.launch(kind, mine, car);
    }
    if (kind !== 'bump') desk.did('pranks');
    lastPoke = world.time;
    const sent = send({ t: 'poke', kind, to: id });
    if (kind === 'mud' && sent) {
      mudAway = { id, at: world.time };
      desk.mud(true);
    }
    return sent;
  }

  // ---------- races ----------
  function askRace() {
    if (race || invite || !home()) return;
    if (convoy && convoy.state === 'on' && convoy.people.size) {
      invite = { race: newId(), host: true, who: [convoy.me.id], until: world.time + 11 };
      send({ t: 'race-ask', race: invite.race });
    } else {
      beginRace(newId(), []);
    }
  }

  // ---------- frog hop ----------
  function askHop() {
    if (race || invite || !home()) return;
    if (convoy && convoy.state === 'on' && convoy.people.size) {
      invite = { game: 'hop', race: newId(), host: true, who: [convoy.me.id], until: world.time + 11 };
      send({ t: 'hop-ask', race: invite.race });
    } else beginHop(newId(), [], Hop.seed());
  }
  function beginHop(id, who, seed) {
    invite = null;
    const me = { id: convoy ? convoy.me.id : 'me', name: prefs.name || 'YOU', look: mine.look };
    const players = [me];
    for (const other of who) {
      const p = other !== me.id && convoy.people.get(other);
      if (p) players.push({ id: p.id, name: p.name, look: p.look });
    }
    mine.cutMove();
    race = new Hop(world, id, players, me.id, {
      seed, sound, best: prefs.hopBest,
      rivals: Object.entries(prefs.scores || {}).filter(([, s]) => s.hop).map(([, s]) => ({ name: s.name, score: s.hop })),
      tell: (msg) => send({ ...msg, race: id }),
      onRound: ({ score, won, first }) => {
        desk.hopped(score, won);
        prefs.hopBest = Math.max(prefs.hopBest || 0, score);
        if (first) coneLeft = 90;
        else if (won) coneLeft = 0;
      },
      onEnd: () => (race = null),
    });
  }
  // Time's up for joining, or everyone's in.
  function startGame() {
    if (invite.game !== 'hop') return startRace();
    const { race: id, who } = invite;
    const seed = Hop.seed();
    if (who.length > 1) send({ t: 'hop-go', race: id, who, seed, round: 1 });
    return beginHop(id, who, seed);
  }

  function startRace() {
    const { race: id, who } = invite;
    if (who.length > 1) send({ t: 'race-go', race: id, who });
    beginRace(id, who);
  }

  function beginRace(id, who) {
    invite = null;
    const me = { id: 'me', name: prefs.name || 'YOU', look: mine.look };
    const players = [me];
    for (const other of who) {
      const p = person(other);
      if (p) players.push({ ...p });
    }
    // Nobody to race? Toad always turns up.
    if (players.length === 1) {
      players.push({
        id: 'toad', name: 'TOAD', bot: 13.4 + Math.random() * 3,
        look: { ...Items.STARTER, body: 'body.midnight', wheels: 'wheels.monster' },
      });
      // And the best run of a friend: the next one ahead of you, or whoever is closest behind.
      const times = Object.values(prefs.scores || {}).filter((s) => s.race).sort((a, b) => a.race - b.race);
      const rival = times.filter((s) => !prefs.raceBest || s.race < prefs.raceBest).pop() || times[0];
      if (rival) players.push({ id: 'ghost', name: rival.name, ghost: true, bot: rival.race / 1000, look: rival.look || Items.STARTER });
    }
    race = new Race(world, id, players, 'me', {
      sound,
      onProgress: (p, ms) => send({ t: 'race-at', race: id, p, ms }),
      onEnd: () => {
        if (race.me && race.me.ms) desk.raced(race.me.ms);
        if (race.lost) coneLeft = CONE_SECONDS;
        else if (race.won) {
          desk.did('wins');
          coneLeft = 0;
          world.confetti(mine.cx, mine.y + mine.h, 40);
        }
        race = null;
      },
    });
  }

  // ---------- pointer ----------
  function friendAt(x, y) {
    for (const car of [...friends.values()].reverse()) {
      if (car.target && !car.target.away && !car.hidden && car.hit(x, y, 3)) return car;
    }
    return null;
  }

  const signBox = () => ({ x: world.W - 150 * (world.S / 3) - 20, w: 150 * (world.S / 3), h: 46 * world.S });

  // What the mouse is over, if anything of ours. Everything else belongs to the window behind.
  function under(x, y) {
    if (glass()) return null;
    if (race && race.hit(x, y)) return { kind: 'race' };
    if (race) return null;
    if (home() && mine.hit(x, y)) return { kind: 'mine' };
    if (!race && crates.hit(x, y)) return { kind: 'prize' };
    const crate = crates.current;
    if (crate && x > crate.x - 6 && x < crate.x + 16 * world.S + 6 && Math.abs(world.H - y - crate.y - 7 * world.S) < 11 * world.S) {
      return { kind: 'crate' };
    }
    if (home() && post.hit(x, y)) return { kind: 'post' };
    const car = friendAt(x, y);
    if (car) return { kind: 'friend', car };
    if (!home()) {
      const s = signBox();
      if (x > s.x && x < s.x + s.w && y > world.H - s.h) return { kind: 'sign' };
    }
    return null;
  }

  // A friend beat one of your scores. Clicking the car plays that game right away, against their score.
  function takeDare() {
    const { game } = dare;
    dare = null;
    if (race || !home()) return;
    if (game === 'hop') beginHop(newId(), [], Hop.seed());
    else beginRace(newId(), []);
  }

  function letGo() {
    if (race && race.release) race.release();
    if (!held) return;
    const { trail } = held;
    held = null;
    if (!mine.lifted) {
      if (invite && !invite.host && !invite.accepted) {
        invite.accepted = true;
        invite.until = world.time + 14;
        send({ t: invite.game === 'hop' ? 'hop-in' : 'race-in', race: invite.race });
        return;
      }
      if (dare && dare.until) return takeDare();
      honk(mine, true, mine.bigParts.length && !mine.move ? 0.45 : 1); // quieter when there's a show to hear
      if (!showOff() && !mine.airborne && !mine.move && !mine.combos.has('sleighride') && !mine.combos.has('boss')) mine.hop(280);
      return;
    }
    mine.lifted = false;
    const a = trail[0];
    const b = trail[trail.length - 1];
    const dt = a && b ? (b.t - a.t) / 1000 : 0;
    const flung = dt > 0 && performance.now() - b.t < 80; // a pause before letting go is just a drop
    mine.v = flung ? clamp((b.x - a.x) / dt, -1400, 1400) : 0;
    mine.vy = flung ? clamp((b.y - a.y) / dt, -1200, 1500) : 0;
    mine.airborne = true;
  }
  // The mouse is at x, y with the button down on the car.
  function drag(x, y) {
    world.pointer.x = x;
    world.pointer.y = y;
    if (!held) return;
    if (!mine.lifted && Math.hypot(x - held.startX, y - held.startY) > 6 && !(visit && visit.phase === 'leaving')) {
      mine.lifted = true;
      mine.cutMove(); // picking the car up ends its move
    }
    if (!mine.lifted) return;
    sky.open();
    mine.x = clamp(x - held.dx, -mine.w / 2, world.W - mine.w / 2);
    mine.y = clamp(world.H - y - held.dy, 0, (world.sky || world.H) - mine.h);
    const now = performance.now();
    held.trail.push({ t: now, x: mine.x, y: mine.y });
    while (held.trail.length > 2 && now - held.trail[0].t > 100) held.trail.shift();
  }

  // While the car is held, the mouse belongs to the strip wherever it goes.
  function listen() {
    const at = (e) => [e.clientX, e.clientY];
    // Another program can take the mouse away in the middle of a drag, and then the canvas never hears the button
    // come up. So the whole page listens, and a mouse moving with no button down means it was let go.
    let loose = 0;
    cv.addEventListener('pointerdown', (e) => {
      const [x, y] = at(e);
      if (e.button === 1) {
        const over = under(x, y);
        if (over && over.kind === 'mine') desk.talk(mine.cx);
        return;
      }
      if (e.button !== 0) return;
      const over = under(x, y);
      if (!over) return;
      if (over.kind === 'race') return race.click(x, y);
      if (over.kind === 'crate') return crates.open();
      if (over.kind === 'post') return post.open();
      if (over.kind === 'prize') {
        crates.show.worn = true;
        crates.show.isNew = false;
        crates.show.t = Math.max(crates.show.t, crates.show.length - 1.6);
        return desk.equip(crates.show.item);
      }
      if (over.kind === 'sign') return comeHome(false);
      if (over.kind === 'friend') return poke('bump', over.car.id);
      cv.setPointerCapture(e.pointerId);
      sky.prepare();
      sky.open(); // so it's ready by the time the car leaves the road
      held = { dx: x - mine.x, dy: world.H - y - mine.y, startX: x, startY: y, trail: [] };
    });

    window.addEventListener('pointermove', (e) => {
      loose = held && !(e.buttons & 1) ? loose + 1 : 0;
      if (loose > 2) letGo();
      drag(...at(e));
    });
    window.addEventListener('pointerup', (e) => e.button === 0 && letGo());
    window.addEventListener('pointercancel', letGo);
    cv.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      const over = under(...at(e));
      if (!over) return;
      if (over.kind === 'friend') desk.openMenu(over.car.id, over.car.cx);
      else desk.openMenu(null, at(e)[0]);
    });
  }
  listen();

  // ---------- simulation ----------
  function step(dt) {
    world.step(dt);
    sinceInput += dt;
    tapBump = Math.max(0, tapBump - dt * 9);
    mine.gas *= Math.exp(-dt / 1.4);
    mine.napping = sinceInput > NAP_AFTER && !race;
    coneLeft = Math.max(0, coneLeft - dt);
    mine.cone = coneLeft > 0;

    if (visit && visit.phase === 'there') {
      visit.left -= dt;
      if (visit.left <= 0) comeHome(true);
    } else {
      const leaving = visit && visit.phase === 'leaving';
      const still = mine.napping || (held && !mine.lifted) || crates.opening || mine.onStage;
      let target = still ? 0 : CRUISE + BOOST * mine.gas;
      if (leaving) target = 520;
      else if (!still && mine.gas < 0.25) target += convoyPull();
      const pull = leaving ? null : pranks.pull();
      if (pull !== null && !mine.airborne) mine.v = target = pull;
      const from = mine.x;
      if (mine.drive(dt, target) === 'backfire') {
        mine.backfire(true);
        send({ t: 'fx', kind: 'backfire' });
      }
      if (!mine.lifted && !mine.airborne) {
        const travelled = Math.abs(mine.x - from) / PX_PER_MILE;
        unsaved += travelled;
      }
      const popping = mine.look.exhaust === 'exhaust.confetti' && mine.speed > 0.55;
      if (popping && !mine.popped) world.confetti(mine.x, mine.y + 20, 22);
      mine.popped = mine.speed > (mine.popped ? 0.3 : 0.55);
      if (!mine.lifted) {
        if (mine.x > world.W + 30) {
          if (leaving) visit.phase = 'there';
          else mine.x -= world.ring;
        }
        if (mine.x < -world.margin) mine.x += world.ring;
      }
      if (!race) mine.react(dt);
    }

    for (const car of friends.values()) {
      if (!car.target || car.target.away) continue;
      followFriend(car, dt);
      if (!car.hidden) car.react(dt);
    }
    if (!race) crates.step(dt);
    post.step(dt, prefs.inbox || []);
    stepPeels(dt);
    thief.step(dt);
    pranks.step(dt);
    checkMud();
    if (race) race.step(dt);
    // It waits until there's nothing else going on, then stays up for a bit.
    if (dare && !race && !invite && home() && !mine.napping) {
      if (!dare.until) dare.until = world.time + 25;
      else if (world.time > dare.until) dare = null;
    }
    if (invite && world.time > invite.until) {
      if (invite.host) startGame();
      else invite = null;
    }
    broadcast(dt);
  }

  // ---------- drawing ----------
  function draw() {
    world.clear();
    mud.draw();
    const { g, unit, S } = world;
    const ground = world.cv.height;
    const racing = (id) => race && race.players.some((p) => p.id === id); // they're in the race panel
    const onRoad = (car) => car.target && !car.target.away && !car.hidden && !racing(car.id);
    for (const car of friends.values()) if (onRoad(car)) car.drawSet();
    if (home() && !race) mine.drawSet();
    if (!race) drawSigns();
    world.drawBits(false);
    for (const p of peels) world.stamp(Sprites.peel, world.snap(p.x), ground - world.snap(p.y) - 6 * unit);
    if (!race && convoy) pranks.drawRopes(convoy.me.id);
    for (const car of friends.values()) if (onRoad(car)) car.draw();
    if (!race) crates.draw();
    if (!race && home()) post.draw();
    if (home() && !race) mine.draw();
    thief.draw();
    if (!race) pranks.drawShots();
    world.drawBits(true);

    // Labels last, on top of every car.
    const { x: mx, y: my } = world.pointer;
    for (const car of friends.values()) {
      if (!onRoad(car)) continue;
      const who = person(car.id);
      if (!car.drawNote() && who && car.hit(mx, my, 3)) {
        const { miles, badges } = car.record || {};
        world.tag(`${who.name}${miles ? `   ${miles} MI` : ''}${badges ? `   ${badges} ${badges === 1 ? 'BADGE' : 'BADGES'}` : ''}`, car.cx, car.y + (car.roof || car.h) + 3 * S);
      }
      if (car.napping) car.drawSnore();
    }
    if (race) {
      // The panel says everything during a race.
    } else if (home()) {
      if (invite) {
        const left = Math.ceil(invite.until - world.time);
        const hop = invite.game === 'hop';
        const text = invite.host ? `${hop ? 'FROG HOP' : 'RACE'} STARTS IN ${Math.max(1, left)}` : invite.accepted ? "YOU'RE IN" : hop ? `FROG HOP WITH ${invite.name}? CLICK ME` : `RACE ${invite.name}? CLICK ME`;
        world.tag(text, mine.cx, mine.y + (mine.roof || mine.h) + 3 * S, '#ffd23f');
      } else if (dare && dare.until) {
        const n = (x) => (dare.game === 'hop' ? x : (x / 1000).toFixed(2));
        world.tag(`${dare.name} BEAT YOUR ${dare.game === 'hop' ? 'FROG HOP' : 'RACE'} BEST, ${n(dare.theirs)} TO ${n(dare.yours)}! CLICK ME TO PLAY`, mine.cx, mine.y + (mine.roof || mine.h) + 3 * S, '#ffd23f');
      } else if (!mine.drawNote()) {
        if (!held && !mine.move && mine.hit(mx, my)) {
          const mph = Math.round((Math.abs(mine.v) * 3600) / PX_PER_MILE);
          world.tag(`${mph} MPH   ${(prefs.miles + unsaved).toFixed(1)} MI`, mine.cx, mine.y + (mine.roof || mine.h) + 3 * S);
        } else if (mine.napping && mine.v === 0) mine.drawSnore();
        else if (prefs.counter && !mine.move) world.tag(taps.toLocaleString('en-US'), mine.cx, mine.y + (mine.roof || mine.h) + (2 + Math.round(tapBump * 2)) * S);
      }
    } else {
      const s = signBox();
      const left = Math.max(0, Math.ceil(visit.left));
      const clock = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
      const cx = s.x + s.w / 2;
      // Tall enough for friends to drive underneath.
      for (let i = 1; i <= 4; i++) world.stamp(Sprites.post, world.snap(cx) - unit, ground - i * 8 * unit);
      world.tag(`AT ${visit.name}'S ${clock}`, cx, 30 * S, '#2f8f5b', '#ffffff');
      const inside = mx > s.x && mx < s.x + s.w && my > world.H - s.h;
      if (inside) world.tag('CLICK TO COME BACK EARLY', cx, 43 * S);
    }
    if (!race) crates.drawShow();
    g.globalAlpha = 1;
    if (race) race.draw();
  }

  // ---------- loop ----------
  let prev = performance.now();
  let timer = null;

  function frame() {
    clearTimeout(timer);
    // The race and Frog Hop panels have their own sizes, which are always whole ones.
    if (world.anySize !== !race) {
      world.anySize = !race;
      sky.close();
      world.resize();
    }
    const now = performance.now();
    const dt = clamp((now - prev) / 1000, 0.001, 0.1); // never zero: driving divides by it
    prev = now;
    step(dt);
    sky.paint(draw, mine.lifted || mud.on, [mine, ...[...friends.values()].filter((c) => c.target && !c.target.away && !(prefs.quiet && c.y <= world.H - c.h + 1))]);

    const faint = glass();
    if (faint !== cv.classList.contains('glass')) cv.classList.toggle('glass', faint);
    const over = held ? { kind: 'mine' } : under(world.pointer.x, world.pointer.y);
    if (!!over !== interactive) {
      interactive = !!over;
      desk.setInteractive(interactive);
      if (interactive && over.kind === 'mine') sky.prepare();
    }
    const cursor = !over ? 'default' : over.kind === 'mine' ? (mine.lifted ? 'grabbing' : 'grab') : 'pointer';
    cv.style.cursor = cursor;
    if (unsaved > 0.05) {
      desk.drove(unsaved);
      prefs.miles += unsaved;
      unsaved = 0;
    }
    const resting = mine.napping && mine.v === 0 && !mine.airborne && !world.bits.length && !friends.size && !crates.queue.length && !crates.show && !mine.move;
    timer = setTimeout(frame, 1000 / (sky.busy || (race && race.release) ? 60 : resting ? 6 : FPS)); // Frog Hop needs quick hands
  }

  setInterval(() => prefs.outbox && prefs.outbox.length && pals.deliver(prefs.outbox), 1500);

  // While hidden behind a fullscreen app, friends just see this car as away.
  setInterval(() => !running && broadcast(1), 1000);

  function setRunning(on) {
    running = on;
    sendIn = 0;
    clearTimeout(timer);
    if (!running) mud.stop();
    if (!running) sky.close();
    if (!running && race && race.quit) race.quit();
    if (running) {
      prev = performance.now();
      frame();
    }
  }

  // ---------- messages from the main process ----------
  desk.onSettings((s) => {
    if (world.S !== s.size) {
      world.S = s.size;
      mud.stop(); // its splats were made for the old size
      sky.close();
      world.resize();
    }
    world.sets = s.sets !== false;
    taps = Math.max(taps, (s.stats && s.stats.taps) || 0);
    setVolume(s.volume);
    prefs = { volume: s.volume, counter: s.counter, muted: s.muted, quiet: s.quiet, miles: s.miles, name: s.name, trips: s.trips, trip: s.trip, scores: s.scores, cars: s.cars, inbox: s.inbox, outbox: s.outbox, mudDay: s.mudDay, raceBest: (s.stats && s.stats.raceBest) || 0, hopBest: (s.stats && s.stats.hopBest) || 0, owned: s.owned };
    chosen = Items.cleanLook(s.look);
    const look = thief.dressed(chosen);
    if (JSON.stringify(look) !== JSON.stringify(mine.look)) mine.setLook(look);
    thief.id = s.playerId;
    const me = { id: s.playerId, name: s.name || 'FROG', look: mine.look };
    if (!convoy) {
      convoy = new Convoy({ me, server: s.signalServer, onChange: () => convoyChanged(), onMessage: heard });
    } else if (JSON.stringify(convoy.me) !== JSON.stringify(me)) {
      convoy.update(me);
    }
    if ((s.convoyCode || null) !== convoy.code) {
      if (s.convoyCode) convoy.join(s.convoyCode);
      else convoy.leave();
    }
    account = { playerId: s.playerId, name: s.name, address: s.address, convoyCode: s.convoyCode, visible: s.visible !== false, friends: s.friends, signalServer: s.signalServer };
    palsUpdate();
  });
  function achieved(id) {
    const names = id.map((g) => Goals.GOALS.find((x) => x.id === g).name.toUpperCase());
    mine.say(names.length > 1 ? `${names.length} ACHIEVEMENTS! PRIZES ARE COMING` : `ACHIEVEMENT: ${names[0]}`, 7, '#ffd23f');
    world.confetti(mine.cx, mine.y + mine.h, 50);
    sound(() => Sound.fx('epic'));
  }
  desk.onDrops((drops) => crates.add(drops));
  desk.onRunning(setRunning);
  desk.onSky((height) => sky.opened(height));
  // For the self-check: where the car is, and whether the tall window is up.
  // Small pictures of everyone's cars for the menu, cut to what's drawn.
  window.tinyPhotos = () => Object.fromEntries([['me', mine], ...friends].filter(([, car]) => car === mine || car.target).map(([id, car]) => {
    const c = car.picture();
    const { data } = c.getContext('2d').getImageData(0, 0, c.width, c.height);
    let [l, t, r, b] = [c.width, c.height, 0, 0];
    for (let i = 3; i < data.length; i += 4) {
      if (!data[i]) continue;
      const n = (i - 3) / 4;
      const x = n % c.width;
      const y = Math.floor(n / c.width);
      [l, t, r, b] = [Math.min(l, x), Math.min(t, y), Math.max(r, x), Math.max(b, y)];
    }
    if (r <= l || b <= t) return [id, ''];
    const cut = Sprites.canvas(r - l + 1, b - t + 1);
    cut.getContext('2d').drawImage(c, -l, -t);
    return [id, cut.toDataURL()];
  }));
  window.tinyMud = () => pranks.hit('mud', { id: '', name: 'TEST' }, true);
  window.tinyCar = () => ({ x: mine.cx, y: world.H - mine.y - mine.h / 2, up: mine.y, gas: mine.gas, sky: sky.height, mud: mud.phase, friends: [...friends.values()].map((c) => c.y) });
  desk.onAction(({ act, id, item }) => {
    if (act === 'race') askRace();
    else if (act === 'hop') askHop();
    else if (act === 'honk') honk(mine, true);
    else if (act === 'hear') sound(() => Sound.horn(id, 1)); // trying one out in the garage
    else if (act === 'sfx') sound(() => Sound.fx(id));
    else if (act === 'show-off') showOff();
    else if (act === 'achieved') {
      if (performance.now() < tripTalk) return void setTimeout(() => achieved(id), tripTalk - performance.now());
      achieved(id);
    } else if (act === 'talk') desk.talk(mine.cx);
    else if (act === 'emote') emote(id);
    else if (act === 'say') speak(id);
    else if (act === 'befriend') befriend(id);
    else if (act === 'pal-join') pals.join(id);
    else if (act === 'visit') goVisit(id);
    else if (act === 'home') comeHome(false);
    else if (act === 'glass') glassUntil = performance.now() + 10000;
    else if (act === 'steal') person(id) && thief.steal(id, person(id).name);
    else if (['bump', 'peel', ...Pranks.KINDS].includes(act)) poke(act, id);
    else if (act === 'trip') tripNews(id);
    else if (act === 'badges') {
      const b = History.BADGES.find((x) => x.id === id[id.length - 1]);
      const show = () => {
        mine.say(`NEW BADGE FOR THIS CAR: ${b.name.toUpperCase()}`, 6, '#ffd23f');
        world.confetti(mine.cx, mine.y + mine.h, 24);
      };
      if (performance.now() < tripTalk) setTimeout(show, tripTalk - performance.now());
      else show();
    } else if (act === 'mail-ack') pals.tell(id, { t: 'got', id: item });
    else if (act === 'mail-got') pals.list.some((f) => f.id === id) && mine.say(`${pals.list.find((f) => f.id === id).name} GOT YOUR MAIL`, 3, '#8df0a8');
    else if (act === 'beaten') dare = prefs.quiet ? null : { ...id, until: 0 };
    else if (act === 'tip') mine.say(id, 9, '#ffd23f');
    else if (act === 'updated') mine.say(`UPDATED TO ${id}`, 6, '#8df0a8');
    else if (act === 'nothing-new') mine.say('ONE SOUVENIR A DAY', 3);
    else if (act === 'gift') {
      const gift = newId();
      gifts.set(gift, item);
      if (!send({ t: 'gift', item, gift, to: id })) {
        gifts.delete(gift);
        desk.gave(item, false);
        return;
      }
      setTimeout(() => {
        if (gifts.delete(gift)) desk.gave(item, false);
      }, 8000);
    }
  });
  desk.onActivity((a) => {
    const wasNapping = mine.napping;
    sinceInput = 0;
    // Also while dragging, in case the mouse gets away from the window that was clicked.
    if (!held) [world.pointer.x, world.pointer.y] = [a.x, a.y];
    if (!held && a.moved && mud.on) mud.wipe(a.x, a.y); // every report, so a slow computer doesn't skip any
    else if (a.moved && a.y < 0) drag(a.x, a.y);
    if (a.taps > taps) tapBump = 1;
    if (Number.isInteger(a.taps)) taps = a.taps; // goes down by one or two when presses turn out to be a held key
    if (a.tap) mine.gas += (1 - mine.gas) * 0.16;
    else if (mine.gas < 0.3) mine.gas += (0.3 - mine.gas) * 0.04;
    if (wasNapping && running) {
      if (!mine.airborne && home()) mine.hop(220);
      frame();
    }
  });
})();
