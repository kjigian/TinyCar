// Mail. What a friend sent waits in the save until there's nothing else going on, then an envelope floats
// down ahead of the car. You find out what's in it by driving into it or clicking it.
class Post {
  constructor({ world, mine, ready, sound, onOpen }) {
    Object.assign(this, { world, mine, ready, sound, onOpen });
    this.letter = null; // { mail, x, y, age }
    this.opened = new Set(); // until the save catches up
    this.rest = 2; // seconds until the next one
  }

  step(dt, inbox) {
    const { world, mine } = this;
    const { S } = world;
    this.rest = Math.max(0, this.rest - dt);
    if (!this.letter) {
      const next = inbox.find((m) => !this.opened.has(m.id));
      if (!next || this.rest || !this.ready()) return;
      let x = mine.x + mine.w + 130 + mine.v * 1.2;
      if (x > world.W - 60) x = world.W * 0.3;
      this.letter = { mail: next, x, y: world.H - 40 * S * 0.5, age: 0 };
      this.sound(() => Sound.fx('letter'));
    }
    const { letter } = this;
    letter.age += dt;
    letter.y = Math.max(0, letter.y - 70 * dt);
    if (letter.y > 0) letter.x += Math.sin(letter.age * 3) * 24 * dt;
    const touching = this.ready() && mine.x + mine.w > letter.x && mine.x < letter.x + 15 * S && mine.y < letter.y + 11 * S && letter.y < mine.y + mine.h;
    if (touching || letter.age > 60) this.open();
  }

  open() {
    const { letter, world } = this;
    if (!letter || !this.ready()) return;
    this.letter = null;
    this.rest = 7;
    this.opened.add(letter.mail.id);
    world.burst(letter.x + 7 * world.S, letter.y + 14, 16, () => ({ vx: (Math.random() - 0.5) * 260, vy: 90 + Math.random() * 150, fall: 420, life: 1, size: 2, color: any(['#ffffff', '#e8484f', '#fff6e6', '#c3c9d8']), front: true }));
    this.sound(() => Sound.fx('unfold'));
    this.onOpen(letter.mail);
  }

  hit(px, py) {
    const { letter, world } = this;
    if (!letter) return false;
    const { S } = world;
    return px > letter.x - 8 && px < letter.x + 15 * S + 8 && py > world.H - letter.y - 11 * S - 8 && py < world.H - letter.y + 8;
  }

  draw() {
    const { letter, world } = this;
    if (!letter) return;
    const { unit, S } = world;
    const x = world.snap(letter.x);
    const y = world.cv.height - world.snap(letter.y) - Post.ART.height * unit;
    if (letter.y > 0) world.stamp(Sprites.chute, x + Math.round((Post.ART.width - Sprites.chute.width) / 2) * unit, y - (Sprites.chute.height - 1) * unit);
    world.tipped(Post.ART, x, y, unit, letter.y > 0 ? Math.sin(letter.age * 3) * 0.2 : 0);
    world.tag(`MAIL FROM ${letter.mail.name}`, letter.x + 7 * S, letter.y + (letter.y > 0 ? 12 + Sprites.chute.height : 14) * S, '#ffffff');
  }
}
Post.ART = Sprites.tools.edged(Sprites.rows('wwwwwwwwwwwww', 'wswwwwwwwwwsw', 'wwswwwwwwwsww', 'wwwswwwwwswww', 'wwwwswrwswwww', 'wwwswrrrwswww', 'wwswwwrwwwsww', 'wswwwwwwwwwsw', 'wwwwwwwwwwwww'));
