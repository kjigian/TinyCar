// Hat thief. Steal what's on a friend's roof and wear it on top of your own. They get it back by bumping you,
// when you slip on a peel, or after ten minutes. Nothing changes hands for real: the hat stays in its owner's garage.
//
// The owner's app decides whether a theft works, so two thieves can't both have the same hat.
class Thief {
  constructor({ world, mine, friends, send, poke, busy, quiet, sound, changed, onSteal }) {
    Object.assign(this, { world, mine, friends, send, poke, busy, quiet, sound, changed, onSteal });
    this.robbed = null; // your hat, while someone has it: { by, name, item, until }
    this.loot = []; // hats you've got: { item, from, name, until }
    this.asked = new Map(); // id -> until when an answer still counts
    this.safeUntil = -1; // after getting it back you hold on tight for a bit
    this.flights = []; // hats on their way from one car to another
  }

  static canTake(item) {
    return !!item && !Thief.STUCK.has(item);
  }

  // The same for something off the network, which could be anything.
  static canTakeId(id) {
    return typeof id === 'string' && Object.hasOwn(Items.ITEMS, id) && Items.ITEMS[id].slot === 'topper' && Thief.canTake(id);
  }

  // What you're wearing now, given what you picked in the garage. Putting another hat on is fine.
  dressed(look) {
    return this.robbed && this.robbed.item === look.topper ? { ...look, topper: Items.STARTER.topper } : look;
  }

  // ---------- stealing ----------
  steal(id, name) {
    const car = this.friends.get(id);
    if (!car || this.busy()) return;
    const { topper } = car.look;
    if (this.loot.length >= Thief.MOST) this.mine.say('YOUR HEAD IS FULL', 2, '#ffb3a8');
    else if (!topper) this.mine.say(`${name} HAS NO HAT ON`, 2, '#ffb3a8');
    else if (!Thief.canTake(topper)) this.mine.say("THAT ONE WON'T COME OFF", 2, '#ffb3a8');
    else if (this.poke('steal', id)) this.asked.set(id, this.world.time + 6);
  }

  // Someone's after your hat.
  grabbed(who) {
    const { world, mine } = this;
    const item = mine.look.topper;
    if (this.robbed || this.busy() || mine.cone || !Thief.canTake(item) || world.time < this.safeUntil) {
      this.send({ t: 'hat', what: 'no', to: who.id });
      return;
    }
    this.robbed = { by: who.id, name: who.name, item, until: world.time + Thief.KEEP + 20 };
    this.send({ t: 'hat', what: 'gone', item, who: who.id });
    this.fly(item, mine, this.friends.get(who.id));
    mine.say(`${who.name} TOOK YOUR HAT! BUMP THEM!`, 5, '#ffb3a8');
    this.sound(() => Sound.fx('snatch'));
    this.changed();
  }

  // ---------- what the others say ----------
  heard(msg, who) {
    const { mine, friends, world } = this;
    const car = friends.get(who.id);
    if (msg.what === 'no') {
      if (this.asked.delete(who.id)) car.say('HELD ON TIGHT!', 1.6, '#8df0a8');
    } else if (msg.what === 'gone') {
      const toMe = msg.who === this.id && (this.asked.get(who.id) || -1) > world.time;
      this.asked.delete(who.id);
      if (toMe && this.loot.length < Thief.MOST && !this.loot.some((l) => l.from === who.id)) {
        this.loot.push({ item: msg.item, from: who.id, name: who.name, until: world.time + Thief.KEEP });
        this.show();
        this.fly(msg.item, car, mine);
        mine.say(`GOT ${who.name}'S HAT!`, 3, '#8df0a8');
        this.sound(() => Sound.fx('gotcha'));
        this.onSteal();
        this.changed();
      } else if (msg.who === this.id) this.send({ t: 'hat', what: 'back', item: msg.item, who: who.id }); // too late to matter
      else this.fly(msg.item, car, friends.get(msg.who));
    } else if (msg.what === 'back') {
      if (msg.who !== this.id) this.fly(msg.item, car, friends.get(msg.who));
      else if (this.robbed && this.robbed.by === who.id) this.fly(this.robbed.item, car, mine, () => this.recovered('GOT IT BACK!'));
    }
  }

  // Your hat's home. For friends it shows up again because your look changes back.
  recovered(text) {
    if (!this.robbed) return;
    this.robbed = null;
    this.safeUntil = this.world.time + Thief.SAFE;
    if (text) this.mine.say(text, 2.5, '#8df0a8');
    this.changed();
  }

  // ---------- giving them back ----------
  giveBack(which, text) {
    const back = this.loot.filter(which);
    if (!back.length) return false;
    this.loot = this.loot.filter((l) => !back.includes(l));
    for (const l of back) {
      this.send({ t: 'hat', what: 'back', item: l.item, who: l.from });
      this.fly(l.item, this.mine, this.friends.get(l.from));
    }
    this.show();
    if (text) this.mine.say(typeof text === 'function' ? text(back[0]) : text, 2.5, '#ffb3a8');
    this.changed();
    return true;
  }

  bumped(id) {
    return this.giveBack((l) => l.from === id, (l) => `${l.name} GOT IT BACK`);
  }

  slipped() {
    return this.giveBack(() => true, 'DROPPED THE LOOT!');
  }

  show() {
    this.mine.hats = this.loot.map((l) => l.item);
  }

  // ---------- every frame ----------
  step(dt) {
    const { world, friends, loot, robbed } = this;
    const around = (id) => friends.has(id) && !(friends.get(id).target && friends.get(id).target.away);
    if (loot.length) {
      if (this.quiet()) this.giveBack(() => true); // they couldn't bump you
      else if (loot.some((l) => world.time > l.until)) this.giveBack((l) => world.time > l.until, (l) => `${l.name}'S HAT WENT HOME`);
      if (this.loot.some((l) => !friends.has(l.from))) {
        this.loot = this.loot.filter((l) => friends.has(l.from));
        this.show();
        this.changed();
      }
    }
    if (robbed && (world.time > robbed.until || !around(robbed.by))) this.recovered('YOUR HAT CAME HOME');
    for (const f of this.flights) {
      f.t += dt / 0.75;
      if (f.t < 1) continue;
      f.to.incoming = Math.max(0, f.to.incoming - 1);
      f.to.hat.plop = 0.13;
      if (f.landed) f.landed();
    }
    this.flights = this.flights.filter((f) => f.t < 1);
  }

  fly(item, from, to, landed) {
    const seen = (car) => car && !car.hidden && (car === this.mine || (car.target && !car.target.away));
    if (!seen(from) || !seen(to)) {
      if (landed) landed();
      return;
    }
    to.incoming += 1;
    this.flights.push({ item, from, to, landed, t: 0 });
  }

  draw() {
    const { world } = this;
    const spot = (car) => [car.cx, car.y + (car.roof || car.h) - 4 * world.S];
    for (const { item, from, to, t } of this.flights) {
      const [ax, ay] = spot(from);
      const [bx, by] = spot(to);
      const x = ax + (bx - ax) * t;
      const y = ay + (by - ay) * t + Math.sin(t * Math.PI) * 26 * world.S;
      const drawn = Car.item(world, item, world.unit);
      if (drawn) drawn.draw(world.snap(x), world.cv.height - world.snap(Math.min(y, world.H - 20 * world.S)), Math.sin(t * 16) * 0.35);
    }
  }
}
Thief.MOST = 3; // hats on one car, on top of its own
Thief.KEEP = 600; // seconds
Thief.SAFE = 60;
Thief.STUCK = new Set(['topper.eyes', 'topper.stringlights']); // headlights and poles
