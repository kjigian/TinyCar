// Crates: how they arrive, how they open, and the show when something good is inside.
// Rarer crates look different on the way down and take longer to burst.
class Crates {
  constructor(world, car, { ready, sound, onOpen, onFound, onSet, onEmote, onCount }) {
    Object.assign(this, { world, car, ready, sound, onOpen, onFound, onSet, onEmote, onCount });
    this.queue = [];
    this.show = null; // the part being shown off
  }

  add(drops) {
    for (const drop of drops) this.queue.push({ ...drop, rarity: Items.ITEMS[drop.item].rarity, state: 'waiting', t: 0, age: 0 });
  }

  get current() {
    const crate = this.queue[0];
    return crate && crate.state !== 'waiting' ? crate : null;
  }
  // The car stops to watch a big one open.
  get opening() {
    return !!this.current && this.current.state === 'opening';
  }

  step(dt) {
    const { world, car } = this;
    if (this.show) this.stepShow(dt);
    const crate = this.queue[0];
    if (!crate) return;
    const { S } = world;
    crate.t += dt;
    if (crate.state === 'waiting') {
      if (!this.ready() || this.show) return;
      let x = car.x + car.w + 160;
      if (x > world.W - 16 * S - 60) x = world.W * 0.3;
      Object.assign(crate, { state: 'falling', x, y: world.H - 20 * S, t: 0 });
    }
    if (crate.state === 'falling') {
      crate.y -= (crate.rarity === 'legendary' ? 62 : 95) * dt;
      if (crate.y <= 0) {
        crate.y = 0;
        crate.state = 'down';
      }
    } else if (crate.state === 'down' && !car.napping) crate.age += dt;

    if (Crates.TRAIL[crate.rarity] && Math.random() < dt * 14) {
      world.emit({ x: crate.x + Math.random() * 16 * S, y: crate.y + Math.random() * 15 * S, vy: 30, life: 0.6, color: any(Crates.TRAIL[crate.rarity]), front: true });
    }

    if (crate.state === 'opening') {
      const wait = Crates.SUSPENSE[crate.rarity];
      const k = crate.t / wait;
      crate.y = 34 * S * Math.min(1, k * 1.8);
      if (Math.random() < k * 0.9) {
        const a = Math.random() * Math.PI * 2;
        world.emit({ x: crate.x + 8 * S, y: crate.y + 7 * S, vx: Math.cos(a) * 190, vy: Math.sin(a) * 190, life: 0.35, color: any(Crates.TRAIL[crate.rarity] || ['#ffffff']) });
      }
      if (crate.t >= wait) this.burst();
      return;
    }
    const touching = this.ready() && car.x + car.w > crate.x && car.x < crate.x + 16 * S && car.y < crate.y + 15 * S && crate.y < car.y + car.h;
    if (touching || crate.age > 45) this.open();
  }

  open() {
    const crate = this.current;
    if (!crate || crate.state === 'opening') return;
    const wait = Crates.SUSPENSE[crate.rarity];
    if (!wait) return this.burst();
    crate.state = 'opening';
    crate.t = 0;
    this.sound(() => Sound.fx('rumble', 1, wait));
  }

  burst() {
    const crate = this.queue.shift();
    const { world } = this;
    const { S } = world;
    const set = crate.set && Items.STYLES.find((s) => s.id === crate.set);
    const big = Items.isBig(crate.item);
    const legendary = crate.rarity === 'legendary';
    const cx = crate.x + 8 * S;
    world.confetti(cx, crate.y + 8 * S, legendary || set ? 90 : big ? 60 : crate.isNew ? 40 : 14);
    this.sound(() => Sound.fx(legendary || set ? 'legendary' : big ? 'epic' : 'prize'));
    this.show = {
      ...crate, set, big, legendary, cx, t: 0, length: legendary || set ? 9 : big ? 7 : 5, nextFirework: 0.2,
      name: `${crate.isNew ? '' : 'SPARE '}${Items.ITEMS[crate.item].name}`.toUpperCase(),
    };
    this.onOpen();
    if (!crate.present && !crate.goal && !crate.from) this.onCount();
    if (big) this.onFound(crate.item);
    if (set) this.onSet(set);
  }

  stepShow(dt) {
    const { world, show } = this;
    show.t += dt;
    if (show.t > show.length) {
      this.show = null;
      if (show.emote) this.onEmote(show.emote); // had to wait for the part to have its moment
      return;
    }
    if (show.legendary || show.set) {
      if (Math.random() < dt * 40) {
        world.emit({ x: Math.random() * world.W, y: world.H, vx: 0, vy: -90, fall: 60, life: 2.4, size: 1 + Math.random(), color: any(['#ffd23f', '#fff3b8', '#ffb347']) });
      }
      show.nextFirework -= dt;
      if (show.nextFirework < 0 && show.t < show.length - 2) {
        show.nextFirework = 0.32;
        const x = world.W * (0.08 + Math.random() * 0.84);
        const y = 120 + Math.random() * (world.H - 150);
        const color = any(CONFETTI);
        world.burst(x, y, 18, (i) => ({
          vx: Math.cos((i / 18) * Math.PI * 2) * 130, vy: Math.sin((i / 18) * Math.PI * 2) * 130, fall: 90, life: 0.8, color: i % 3 ? color : '#ffffff',
        }));
      }
    }
  }

  // ---------- drawing ----------
  draw() {
    const { world } = this;
    const crate = this.current;
    if (!crate) return;
    const { g, unit, S } = world;
    const ground = world.cv.height;
    const roof = ground - Math.round(world.H * world.dpr); // the top of the strip, also while the tall window is open
    const opening = crate.state === 'opening';
    const k = opening ? crate.t / Crates.SUSPENSE[crate.rarity] : 0;
    const shake = opening ? Math.round(Math.sin(crate.t * 60) * (1 + k * 2)) : 0;
    const x = world.snap(crate.x) + shake * unit;
    const y = ground - world.snap(crate.y) - 15 * unit;
    const mid = x + 8 * unit;

    if (crate.rarity === 'legendary' && !opening) {
      // Comes down in a shaft of light instead of on a parachute.
      for (let i = 0; i < 3; i++) {
        g.globalAlpha = 0.16 + 0.04 * Math.sin(world.time * 5);
        g.fillStyle = '#ffd23f';
        g.fillRect(mid - (15 - i * 4) * unit, roof, (30 - i * 8) * unit, ground - roof);
      }
      g.globalAlpha = 1;
    }
    const [a, b] = Crates.RAYS[crate.rarity] || [];
    if (a && (opening || crate.rarity !== 'rare')) {
      const size = (opening ? 41 + Math.round(k * 6) * 6 : 41) | 1;
      this.rays(size, a, b, mid, y + 7 * unit, unit, opening ? 0.9 : 0.5);
    }
    if (crate.state === 'falling' && crate.rarity !== 'legendary') world.stamp(Sprites.chute, x - 3 * unit, y - 15 * unit);
    world.stamp(crate.present ? More.present() : Sprites.crate(crate.rarity, world.time), x, y);
    if (crate.present && !opening) world.tag("TODAY'S PRESENT", crate.x + 8 * S, crate.y + (crate.state === 'falling' ? 33 : 19) * S, '#c22f3d', '#ffffff');
    if (opening && k > 0.35) {
      // Light getting out through the cracks.
      g.fillStyle = '#ffffff';
      g.fillRect(x + 3 * unit, y + 4 * unit, Math.round(10 * k) * unit, unit);
      if (k > 0.6) g.fillRect(x + 5 * unit, y + 2 * unit, unit, Math.round(11 * k) * unit);
      if (k > 0.8) g.fillRect(x + 11 * unit, y + 3 * unit, unit, Math.round(10 * k) * unit);
    }
    if (crate.goal && !opening) world.tag('PRIZE', crate.x + 8 * S, crate.y + (crate.state === 'falling' && crate.rarity !== 'legendary' ? 33 : 19) * S, '#ffd23f');
    if (crate.state === 'down' && !crate.present && !crate.goal && Items.isBig(crate.item)) {
      world.tag('?', crate.x + 8 * S, crate.y + (18 + Math.round(Math.abs(Math.sin(world.time * 4)) * 3)) * S, a, Sprites.INK);
    }
  }

  rays(size, a, b, cx, cy, unit, alpha) {
    const { g, time } = this.world;
    const img = Sprites.rays(size, Math.floor(time * 10) % 8, a, b);
    g.globalAlpha = alpha;
    g.drawImage(img, Math.round(cx - (img.width / 2) * unit), Math.round(cy - (img.height / 2) * unit), img.width * unit, img.height * unit);
    g.globalAlpha = 1;
  }

  // Where the picture and its captions go, in CSS pixels.
  get box() {
    const { world, show } = this;
    const px = world.S === 3 ? 5 : 4; // CSS pixels per art pixel in the picture
    const w = Sprites.ICON.w * px;
    const h = Sprites.ICON.h * px;
    const cx = clamp(show.cx, w / 2 + 40, world.W - w / 2 - 40);
    return { cx, w, h, top: 6, bottom: 6 + h, px };
  }

  hit(x, y) {
    if (!this.show || !this.show.isNew || this.show.t < 0.4) return false;
    const { cx, w, bottom } = this.box;
    return Math.abs(x - cx) < w / 2 && y > 0 && y < bottom + (this.show.big ? 24 : 12) * this.world.S;
  }

  drawShow() {
    const { world, show } = this;
    if (!show) return;
    const { g, dpr, unit, S, H } = world;
    const { cx, h, top, bottom, px } = this.box;
    const { color, darkText, name } = Items.RARITY[show.rarity];
    const pop = Math.min(1, show.t / 0.25);
    const fade = clamp((show.length - show.t) * 2, 0, 1);
    const bounce = show.t < 0.45 ? 1 + Math.sin((show.t / 0.45) * Math.PI) * 0.25 : 1;
    // Down from the top of the strip. The tall window's picture starts at the top of the monitor.
    const midY = world.cv.height - Math.round((H - top - h / 2) * dpr);

    g.globalAlpha = fade;
    if (show.big) {
      const [a, b] = Crates.RAYS[show.rarity];
      this.rays(show.legendary ? 121 : 91, a, b, cx * dpr, midY, unit, fade * 0.95);
      g.globalAlpha = fade;
    }
    const art = Sprites.icon(show.item);
    const scale = Math.max(1, Math.round(px * dpr * pop * bounce)) / (art.k || 1);
    g.imageSmoothingEnabled = !!art.k;
    const float = show.big ? Math.round(Math.sin(show.t * 3) * 2) * unit : 0;
    g.drawImage(art, Math.round(cx * dpr - (art.width * scale) / 2), Math.round(midY - (art.height * scale) / 2) + float, art.width * scale, art.height * scale);
    g.imageSmoothingEnabled = false;

    let y = H - bottom;
    if (show.big) {
      // The rarity, dropped in one letter at a time.
      const word = `${name}!`.toUpperCase();
      const s = unit * 2;
      const whole = Sprites.text(word);
      let x = Math.round(cx * dpr - (whole.width * s) / 2);
      y -= 11 * S;
      const base = world.cv.height - Math.round(y * dpr);
      [...word].forEach((ch, i) => {
        const age = show.t - 0.15 - i * 0.07;
        const glyph = Sprites.text(ch);
        if (age > 0) {
          const drop = Math.round(Math.max(0, 1 - age / 0.16) * 12) * unit;
          const hop = Math.round(Math.max(0, Math.sin(show.t * 5 - i * 0.5)) * 1.4) * unit;
          const shade = show.legendary ? '#b5600f' : '#472a7d';
          const face = show.legendary ? ((Math.floor(show.t * 12) - i) % 9 === 0 ? '#ffffff' : '#ffd23f') : '#f7a8ff';
          for (const [dx, dy, c] of [[-1, 0, Sprites.INK], [1, 0, Sprites.INK], [0, -1, Sprites.INK], [0, 2, Sprites.INK], [-1, 1, Sprites.INK], [1, 1, Sprites.INK], [0, 1, shade], [0, 0, face]]) {
            g.drawImage(Sprites.text(ch, c), x + dx * unit, base - 10 * unit - drop - hop + dy * unit, glyph.width * s, 5 * s);
          }
        }
        x += (glyph.width + 1) * s;
      });
      y -= S;
    }
    const from = show.from ? `${show.from} SENT: ` : '';
    const invite = show.isNew && show.t > 2 && Math.floor(show.t / 1.4) % 2 === 1;
    const text = show.worn ? 'ON IT GOES' : invite ? 'CLICK TO PUT IT ON' : from + (show.big || !show.isNew ? show.name : `NEW! ${show.name}`);
    world.tag(text, cx, y - 12 * S, color, darkText ? Sprites.INK : '#ffffff');
    if (!show.big) world.tag(name.toUpperCase(), cx, y - 23 * S);
    if (show.set && show.t > 0.8) {
      const line = Math.floor(show.t / 2.2) % 2 ? 'NEW BACKGROUNDS IN THE GARAGE' : `${show.set.name.toUpperCase()} SET COMPLETE!`;
      world.tag(line, cx, y - (show.big ? 24 : 35) * S, '#1e1a2b', '#ffd23f');
    }
    g.globalAlpha = 1;
  }
}
Crates.SUSPENSE = { common: 0, uncommon: 0, souvenir: 0, rare: 0.6, epic: 1.6, legendary: 2.6 };
Crates.RAYS = { rare: ['#ffb347', '#fff3b8'], epic: ['#c77dff', '#f7a8ff'], legendary: ['#ffd23f', '#fff3b8'] };
Crates.TRAIL = { epic: ['#f7a8ff', '#c77dff', '#ffffff'], legendary: ['#ffd23f', '#fff3b8', '#ffffff'], rare: ['#ffb347', '#ffffff'] };
