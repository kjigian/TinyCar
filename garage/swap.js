// Trading spares: they go in the top of an old machine, it jams, somebody kicks it, and a new part flies out.
// Then a card shows the part up close and on your car. A click skips the machine.
const Swap = ({ state, pieces, paint, pic, button, listOf, wear, backgrounds }) => {
  const $ = (id) => document.getElementById(id);
  const box = $('swap');
  const show = $('swapShow');
  const INK = '#24313a';
  const NAMES = { body: 'body', wheels: 'set of wheels', topper: 'topper', exhaust: 'exhaust', horn: 'horn', trail: 'trail' };
  const [MW, MH] = [84, 92]; // the machine, in blocks (see blockOf)
  const HOPPER = 16; // how far its top opening is down from the top of it
  const CELL = 30; // how far apart the pictures on the reel are
  // When things happen, in seconds.
  const DROPS = [0.4, 0.72, 1.04];
  const [SPIN, JAM, KICK, OUT, END] = [1.5, 2.65, 3.15, 3.4, 3.8];
  const LAST = 11; // the picture the reel stops on
  const LAG = 0.13; // three machines at once run a moment apart, so the kick goes down the line

  const APART = MW + 5;
  const blockOf = () => (window.innerHeight >= 760 && window.innerWidth > APART * 4 * won.length + 24 ? 4 : 3); // how many pixels wide one is

  // One for each trade: { got, given, reel, part, road, world, car }. The canvases and little worlds are kept for next time.
  const spots = [];
  let won = [];
  let t = 0; // since the start
  let own = 0; // the same, on the clock of the machine being drawn
  let speed = 1;
  let before = 0;
  let ticks = 0;
  let heard = new Set();
  let bits = [];
  let calm = false;

  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const part = (from, to) => clamp((own - from) / (to - from), 0, 1);
  const running = () => box.classList.contains('running');
  const picture = (id) => Object.assign(new Image(), { src: `../assets/pics/${id}.webp` });
  const over = () => END + LAG * (won.length - 1);
  const once = (name, at, sound) => {
    if (t < at || heard.has(name)) return;
    heard.add(name);
    garage.swapSound(sound);
  };

  // ---------- the machine ----------
  const bodywork = () => Sprites.tools.remember('swapmachine', () => {
    const c = Sprites.canvas(MW, MH);
    const px = Sprites.tools.painter(c);
    const frame = (x, y, w, h, fill) => {
      px(INK, x + 1, y, w - 2, h);
      px(INK, x, y + 1, w, h - 2);
      px(fill, x + 1, y + 1, w - 2, h - 2);
    };
    frame(8, 16, 68, 72, '#b8282b');
    px('#d5483f', 9, 17, 66, 2);
    px('#d5483f', 9, 17, 2, 68);
    px('#8f1d25', 73, 19, 2, 68);
    px('#8f1d25', 9, 84, 66, 3);
    for (const x of [13, 63]) { // feet
      px(INK, x, 88, 8, 4);
      px('#5a6988', x + 1, 88, 6, 3);
    }
    // Its name, on a cream board.
    frame(14, 19, 56, 11, '#f7e6b5');
    px('#dcc48a', 15, 28, 54, 1);
    const name = Sprites.text('SWAP SHOP', '#b8282b');
    c.getContext('2d').drawImage(name, 42 - Math.floor(name.width / 2), 22);
    // Where it shows what's coming.
    frame(13, 33, 58, 30, '#c0cbdc');
    px('#6d7f95', 14, 61, 56, 1);
    px(INK, 15, 35, 54, 26);
    // The chute.
    frame(27, 67, 30, 17, '#c0cbdc');
    px(INK, 29, 69, 26, 13);
    // It's been around: scratches, a dent, a sticker and some advice.
    for (const [x, y, w] of [[11, 40, 2], [10, 44, 2], [70, 76, 4], [68, 78, 3]]) px('#d9776c', x, y, w);
    px('#8f1d25', 60, 72, 6, 5);
    px('#d5483f', 61, 77, 5, 1);
    px('#f7e6b5', 11, 68, 14, 13); // KICK HERE
    px('#dcc48a', 11, 80, 14, 1);
    px('#e3e0d0', 15, 66, 5, 3);
    for (const [x, y, w] of [[13, 70, 3], [17, 70, 2], [20, 70, 3], [13, 73, 4], [18, 73, 4]]) px('#4a5560', x, y, w);
    px('#cc2d30', 13, 77, 8, 1);
    px('#cc2d30', 11, 76, 3, 1);
    px('#cc2d30', 11, 78, 3, 1);
    return c;
  });
  const boot = () => Sprites.tools.remember('swapboot', () => Sprites.rows(
    'kkkkkkkkkkkkkkk........',
    'bbbbbbbbbbbbbbkk.......',
    'BBBBBBBBBBBBBBkkkkk....',
    'BBBBBBBBBBBBBBknnnkk...',
    'BBBBBBBBBBBBBBknnnnkkkk',
    'kkkkkkkkkkkkkkknnnnnnnk',
    '..............knnnnnnnk',
    '..............kNNNNNNNk',
    '..............kkkkkkkkk',
  ));

  const reelAt = () => {
    if (own >= KICK) return LAST;
    if (own >= JAM) return LAST - 0.5 + Math.sin(own * 70) * 0.03;
    return (LAST - 0.5) * (1 - (1 - part(SPIN, JAM)) ** 2.3);
  };

  function drawMachine(g, u, W, H, n) {
    const { got, given, reel } = won[n];
    const middle = Math.round(W / 2 + (n - (won.length - 1) / 2) * APART);
    const land = part(0, 0.22);
    const thud = own > 0.22 && own < 0.4 ? Math.round(Math.sin(part(0.22, 0.4) * Math.PI) * 3) : 0;
    const spinning = own > SPIN && own < JAM;
    const stuck = own >= JAM && own < KICK;
    const jolt = own >= KICK ? Math.round(Math.cos((own - KICK) * 38) * 5 * Math.max(0, 1 - (own - KICK) / 0.3)) : 0;
    const shake = spinning ? Math.round(Math.sin(own * 55)) : stuck ? Math.round(Math.sin(own * 90) * 0.9) : 0;
    const hit = DROPS.some((d) => own > d && own < d + 0.09) ? 1 : 0;
    const left = middle - MW / 2 + jolt + shake;
    const floor = Math.round(H / 2 + MH / 2 + 14);
    const top = Math.round(floor - MH - (1 - land * land) * (floor + 4)) + thud + hit;
    const put = (color, x, y, w = 1, h = 1) => {
      g.fillStyle = color;
      g.fillRect((left + x) * u, (top + y) * u, w * u, h * u);
    };
    const at = (img, x, y, w, h, smooth = false) => {
      g.imageSmoothingEnabled = smooth;
      g.drawImage(img, x * u, y * u, w * u, h * u);
      g.imageSmoothingEnabled = false;
    };

    // A pool of light on the floor, and what stands in it.
    for (const [w, a] of [[120, 0.05], [104, 0.07], [90, 0.1]]) {
      g.fillStyle = `rgba(255, 226, 122, ${a})`;
      g.fillRect((middle - w / 2) * u, floor * u, w * u, 5 * u);
      g.fillRect((middle - w / 2 + 5) * u, (floor - 2) * u, (w - 10) * u, 9 * u);
    }

    // The hopper's back, the spares going in, then its front.
    put(INK, 18, 3, 48, 14);
    put('#3a4466', 19, 4, 46, 12);
    got.gave.forEach((id, i) => {
      const k = part(DROPS[i] - 0.34, DROPS[i]);
      if (k <= 0 || k >= 1) return;
      const size = 1.15 - 0.55 * k * k;
      const from = -30;
      const y = from + (top + HOPPER - 4 - from) * k * k;
      const img = given[i];
      g.save();
      g.beginPath();
      g.rect(0, 0, W * u, (top + 11) * u);
      g.clip();
      g.translate((middle + (i - 1) * 9 * (1 - k)) * u, y * u);
      g.rotate((i - 1 || 0.6) * 0.5 * (1 - k));
      g.imageSmoothingEnabled = true;
      if (img.complete && img.naturalWidth) g.drawImage(img, -26 * size * u, -13 * size * u, 52 * size * u, 26 * size * u);
      g.restore();
    });
    put(INK, 16, 6, 52, 1);
    for (let i = 0; i < 9; i++) {
      put(INK, 17 + i, 7 + i, 50 - 2 * i, 1);
      put(i < 2 ? '#c0cbdc' : '#8b9bb4', 18 + i, 7 + i, 48 - 2 * i, 1);
      put('#5a6988', 60 - i, 7 + i, 5, 1);
    }
    at(bodywork(), left, top, MW, MH);

    // One lamp for each spare. While it's thinking they chase each other, and when it's stuck they're all red.
    for (let i = 0; i < 3; i++) {
      const lit = own < SPIN ? own > DROPS[i] : spinning ? Math.floor(own * 9) % 3 === i : stuck ? Math.floor(own * 8) % 2 : true;
      const color = !lit ? '#6b3b26' : stuck ? '#ff6a4d' : own >= KICK ? '#8df0a8' : '#ffc83d';
      put(INK, 76, 36 + i * 8, 5, 6);
      put(color, 76, 37 + i * 8, 4, 4);
      if (lit) put('#fff8dc', 77, 38 + i * 8, 1, 1);
    }

    // The reel.
    g.save();
    g.beginPath();
    g.rect((left + 15) * u, (top + 35) * u, 54 * u, 26 * u);
    g.clip();
    const on = own >= DROPS[2];
    put(on ? '#fff3c9' : '#2b3947', 15, 35, 54, 26);
    if (on) {
      const pos = reelAt();
      for (let i = Math.floor(pos) - 1; i <= pos + 1; i++) {
        const img = reel[i];
        if (!img || !img.complete || !img.naturalWidth) continue;
        const y = 35 + (pos - i) * CELL;
        if (i === LAST) { // no peeking
          g.fillStyle = Items.RARITY[Items.ITEMS[got.item].rarity].color;
          g.fillRect((left + 15) * u, (top + y - 2) * u, 54 * u, CELL * u);
          const mark = Sprites.text('?', '#ffffff');
          at(mark, left + 42 - mark.width * 2, top + y + 3, mark.width * 4, mark.height * 4);
        } else at(img, left + 16, top + y, 52, 26, true);
        put('#dcc48a', 15, y - 3, 54, 1);
      }
      put('rgba(36, 49, 58, 0.35)', 15, 35, 54, 3);
      put('rgba(36, 49, 58, 0.35)', 15, 58, 54, 3);
    }
    g.restore();
    put('rgba(255, 255, 255, 0.35)', 18, 37, 7, 1);
    put('rgba(255, 255, 255, 0.35)', 18, 38, 3, 1);

    // The flap over the chute.
    const open = part(OUT - 0.12, OUT);
    const flap = Math.round(13 * (1 - open));
    put('#8b9bb4', 29, 69, 26, flap);
    if (flap > 3) {
      put('#c0cbdc', 29, 69, 26, 1);
      put('#5a6988', 38, 69 + flap - 3, 8, 1);
    }

    // The fix. Only the first machine gets one. The rest get the first machine.
    if (!n && own > KICK - 0.2 && own < KICK + 0.4) {
      const k = own < KICK ? part(KICK - 0.2, KICK) ** 2 : 1 - part(KICK + 0.08, KICK + 0.4);
      const img = boot();
      at(img, middle - MW / 2 + 8 - img.width - Math.round((1 - k) * (W / 2 - 30)), top + 70, img.width, img.height);
      if (own >= KICK && own < KICK + 0.12) for (const [dx, dy, w, h] of [[-3, -5, 1, 4], [-7, -3, 3, 1], [-6, 11, 3, 1], [-2, 11, 1, 4]]) put('#fff3c9', 8 + dx, 70 + dy, w, h);
    }
  }

  // And out it comes, up to its place on the card.
  function drawFlight(g, u, W, H, n) {
    const { got, part: canvas } = won[n];
    const [left, top] = [W / 2 + (n - (won.length - 1) / 2) * APART - MW / 2, Math.round(H / 2 + MH / 2 + 14) - MH];
    if (own >= OUT) {
      const k = part(OUT, END);
      const ease = 1 - (1 - k) ** 2;
      const spot = canvas.getBoundingClientRect();
      const k3 = window.innerWidth / W;
      const from = [left + 42, top + 75];
      const to = [(spot.left + spot.width / 2) / k3, (spot.top + spot.height / 2) / k3];
      const size = 0.45 + ease * (zoom() / blockOf() - 0.45);
      const x = from[0] + (to[0] - from[0]) * ease;
      const y = from[1] + (to[1] - from[1]) * ease - Math.sin(k * Math.PI) * 34;
      const art = Sprites.icon(got.item);
      g.save();
      g.translate(x * u, y * u);
      g.rotate((1 - ease) * -5);
      g.imageSmoothingEnabled = true;
      g.drawImage(art, -26 * size * u, -13 * size * u, 52 * size * u, 26 * size * u);
      g.restore();
      g.imageSmoothingEnabled = false;
    }
  }

  // ---------- the card ----------
  const zoom = () => (won.length > 1 ? 4 : 5); // the part up close: pixels for each of its own
  const el = (tag, className, ...kids) => {
    const node = Object.assign(document.createElement(tag), { className });
    node.append(...kids);
    return node;
  };
  function spot(i) {
    if (!spots[i]) {
      const [part, road] = [el('canvas', ''), el('canvas', '')];
      for (const c of [part, road]) c.setAttribute('aria-hidden', 'true');
      const world = new World(road);
      world.sets = false;
      spots[i] = { part, road, world, car: new Car(world) };
    }
    return spots[i];
  }
  const sizeOf = (c) => {
    const dpr = window.devicePixelRatio || 1;
    const [w, h] = [Math.round(c.clientWidth * dpr), Math.round(c.clientHeight * dpr)];
    if (c.width !== w || c.height !== h) Object.assign(c, { width: w, height: h });
    return dpr;
  };
  function drawPart({ got, part: c }) {
    const dpr = sizeOf(c);
    const g = c.getContext('2d');
    const { color } = Items.RARITY[Items.ITEMS[got.item].rarity];
    g.clearRect(0, 0, c.width, c.height);
    g.imageSmoothingEnabled = false;
    const rays = Sprites.rays(101, calm ? 0 : Math.floor(t * 10) % 8, color, '#fff3b8');
    const s = 3 * dpr;
    g.drawImage(rays, c.width / 2 - 50.5 * s, c.height / 2 - 50.5 * s, 101 * s, 101 * s);
    const art = Sprites.icon(got.item);
    const since = t - over();
    const pop = calm ? 1 : since < 0.3 ? 1 + Math.sin((since / 0.3) * Math.PI) * 0.16 : 1;
    const px = Math.round(zoom() * dpr) * pop;
    const y = calm ? 0 : Math.round(Math.sin(since * 2.6) * 2) * s;
    g.imageSmoothingEnabled = !!art.k || pop !== 1;
    g.drawImage(art, Math.round(c.width / 2 - 26 * px), Math.round(c.height / 2 - 13 * px + y), 52 * px, 26 * px);
  }
  function drawCar({ world, car }, dt) {
    car.v = 150;
    car.x = world.W / 2 - car.w / 2;
    world.step(dt);
    car.react(dt);
    for (const b of world.bits) b.x -= car.v * dt;
    for (const p of car.past) p.x -= car.v * dt;
    world.clear();
    const { g, dpr } = world;
    g.save();
    g.translate(0, -Math.round(9 * dpr));
    world.drawBits(false);
    car.draw();
    world.drawBits(true);
    g.restore();
  }

  const key = (text, click, main) => button(text, click, { className: main ? 'key main' : 'key' });
  const setOf = (item) => item.style && Items.STYLES.find((s) => s.id === item.style);
  const howFar = (style, got) => {
    const { have, total } = Items.setProgress(state().owned, style.id);
    return `${style.name} set: ${got.set ? 'finished!' : `${have.length} of ${total}`}`;
  };
  // What there is to say about one part, next to or under its pictures.
  function about({ got, part, road }) {
    const item = Items.ITEMS[got.item];
    const views = el('div', 'views', el('div', 'prize', part), el('div', 'road', road, el('b', '', 'On your car')));
    const box = el('div', 'won', views, el('h3', '', item.name, ' ', paint(el('em', 'tag', Items.RARITY[item.rarity].name), item.rarity)), el('p', '', item.note));
    const style = setOf(item);
    if (won.length > 1 && style) box.append(el('p', got.set ? 'set done' : 'set', howFar(style, got)));
    return box;
  }
  function fill() {
    const three = won.length > 1;
    const { extras, tradeCost, look } = state();
    const all = won.map(({ got }) => ({ got, item: Items.ITEMS[got.item] }));
    const [{ got, item }] = all;
    const fresh = all.filter((w) => w.got.isNew).length;
    $('swapCard').classList.toggle('three', three);
    $('swapWhat').textContent = three ? (fresh === all.length ? `You got ${all.length} new parts!` : fresh ? `${fresh} new, and ${all.length - fresh} for the pile` : `${all.length} more for the pile`)
      : got.isNew ? `You got a new ${NAMES[item.slot]}!` : `Another ${NAMES[item.slot]} for the pile`;
    const cards = won.map(about);
    $('swapPrizes').replaceChildren(...cards);
    $('swapGave').hidden = three; // nine names is a lot to read
    $('swapGave').textContent = `Traded in: ${listOf(got.gave.map((id) => Items.ITEMS[id].name))}`;

    const style = !three && setOf(item);
    $('swapSet').hidden = !style;
    if (style) {
      $('swapSet').classList.toggle('done', !!got.set);
      $('swapSetText').textContent = got.set ? `That finishes the ${style.name} set! Its backgrounds work with any car now.` : howFar(style, got);
      $('swapPieces').replaceChildren(...pieces(style.id).map((p) => (item.slot === 'body' && p.id.startsWith('body.') ? { id: got.item, got: true } : p)).map((p) => {
        const img = pic(p.id);
        img.loading = 'eager';
        return el('span', p.id === got.item ? 'now' : p.got ? '' : 'no', img);
      }));
    }

    const acts = [];
    if (three) {
      // Each has its own button, and you can put on more than one.
      const on = { ...look };
      const rows = cards.map((card) => card.appendChild(el('div', 'acts')));
      const redo = () => all.forEach((w, i) => {
        const worn = on[w.item.slot] === w.got.item;
        const wearIt = key(worn ? "It's on" : 'Put it on', () => {
          on[w.item.slot] = w.got.item;
          wear(w.got.item, true);
          redo();
          $('swapActs').lastChild.focus({ preventScroll: true });
        }, !worn);
        wearIt.disabled = worn;
        rows[i].replaceChildren(wearIt, ...(w.item.slot === 'horn' ? [key('Hear it', () => garage.hear(w.got.item))] : []));
      });
      redo();
    } else {
      if (look[item.slot] !== got.item) {
        acts.push(key('Put it on', () => {
          box.close();
          wear(got.item);
        }, true));
      }
      if (item.slot === 'horn') acts.push(key('Hear it', () => garage.hear(got.item)));
    }
    const finished = all.find((w) => w.got.set);
    if (finished) {
      acts.push(key('Pick a background', () => {
        box.close();
        backgrounds(finished.got.set);
      }));
    }
    if (extras >= tradeCost) acts.push(key(`Trade ${tradeCost} more`, () => garage.trade()));
    if (extras >= tradeCost * 3) acts.push(key(`Trade ${tradeCost * 3} for 3`, () => garage.trade(true)));
    acts.push(key('Done', () => box.close()));
    $('swapActs').replaceChildren(...acts);
    $('swapLeft').textContent = extras ? `${extras} ${extras === 1 ? 'spare' : 'spares'} left` : 'No spares left';
  }

  function reveal() {
    t = Math.max(t, over());
    box.classList.remove('running');
    garage.swapSound(won.some((w) => w.got.set) ? 'legendary' : 'prize');
    const now = won;
    won.filter((w) => Items.ITEMS[w.got.item].slot === 'horn').forEach((w, i) => {
      setTimeout(() => {
        if (!box.open || running() || won !== now) return;
        garage.hear(w.got.item);
        w.car.hop(160);
      }, 900 + i * 1800);
    });
    for (const { got, world, car } of won) {
      const item = Items.ITEMS[got.item];
      world.resize();
      car.setLook({ ...state().look, scene: null, [item.slot]: got.item });
      const { width, height } = car.body.front;
      const headroom = !car.look.topper ? 8 : item.slot === 'topper' ? 24 : 16;
      world.S = [4, 3].find((s) => (width + 12) * s < world.W && (height + headroom) * s < world.H) || 2;
    }
    if (!calm) {
      bits = won.flatMap(({ got, part }) => {
        const at = part.getBoundingClientRect();
        const colors = [Items.RARITY[Items.ITEMS[got.item].rarity].color, '#ffc83d', '#fff3c9', '#e8484f', '#4fc9a4'];
        return Array.from({ length: got.set ? 110 : won.length > 1 ? 34 : 60 }, (_, i) => {
          const a = Math.random() * Math.PI * 2;
          const v = 60 + Math.random() * 170;
          return { x: at.left + at.width / 2, y: at.top + at.height / 2, vx: Math.cos(a) * v * 2.2, vy: Math.sin(a) * v - 260, color: colors[i % colors.length], size: i % 3 ? 6 : 3, life: 1.4 + Math.random() * 0.8 };
        });
      });
    }
    const first = $('swapCard').querySelector('button:enabled');
    first.focus({ preventScroll: true });
  }

  // ---------- running it ----------
  let frame = 0;
  function step(now) {
    if (!box.open) return;
    frame = requestAnimationFrame(step);
    const dt = clamp((now - before) / 1000, 0, 0.05);
    before = now;
    tick(dt);
  }
  function tick(dt) {
    t += dt * (running() ? speed : 1);
    const dpr = sizeOf(show);
    const u = 3 * dpr;
    const g = show.getContext('2d');
    g.clearRect(0, 0, show.width, show.height);
    if (running()) {
      won.forEach((_, n) => {
        DROPS.forEach((d, i) => once(`in${n}${i}`, d + n * LAG, 'swapin'));
        once(`kick${n}`, KICK + n * LAG, 'swapkick');
      });
      own = t;
      const passed = t < JAM ? Math.floor(reelAt() + 0.5) : ticks;
      if (passed > ticks) garage.swapSound('swaptick');
      ticks = Math.max(ticks, passed);
      if (t >= over()) reveal();
      else {
        const m = blockOf() * dpr;
        // Back to front, and what flies out goes over all of them.
        for (const flying of [false, true]) {
          won.forEach((_, n) => {
            own = Math.max(0, t - n * LAG);
            if (flying) drawFlight(g, m, show.width / m, show.height / m, n);
            else drawMachine(g, m, show.width / m, show.height / m, n);
          });
        }
        return;
      }
    }
    for (const w of won) {
      drawPart(w);
      drawCar(w, Math.min(dt, 1 / 30));
    }
    bits = bits.filter((b) => (b.life -= dt) > 0);
    for (const b of bits) {
      b.vy += 620 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vx *= 1 - 1.4 * dt;
      g.fillStyle = b.color;
      g.fillRect(Math.round(b.x / 3) * u, Math.round(b.y / 3) * u, (b.size / 3) * u, u);
    }
  }

  function start(list) {
    const again = box.open;
    calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    [t, own, ticks, heard, bits, speed] = [0, 0, 0, new Set(), [], again ? 1.7 : 1];
    const pool = Object.values(Items.ITEMS).filter((i) => !Items.isBig(i.id) && !['starter', 'souvenir'].includes(i.rarity));
    won = list.map((got, i) => Object.assign(spot(i), {
      got,
      given: got.gave.map(picture),
      reel: Array.from({ length: LAST + 1 }, () => picture(pool[Math.floor(Math.random() * pool.length)].id)),
    }));
    box.classList.add('running');
    fill();
    if (!again) box.showModal();
    before = performance.now();
    if (calm) reveal();
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(step);
  }

  const skip = () => running() && t > 0.15 && reveal();
  box.addEventListener('click', skip);
  box.addEventListener('keydown', (e) => {
    if (running() && [' ', 'Enter'].includes(e.key) && !e.repeat) {
      e.preventDefault();
      skip();
    }
  });
  box.addEventListener('cancel', (e) => {
    if (!running()) return;
    e.preventDefault();
    skip();
  });
  box.addEventListener('close', () => {
    bits = [];
    for (const { world } of spots) world.bits = [];
  });
  return start;
};
