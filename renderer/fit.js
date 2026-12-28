// How things sit on a car. Every roof item has to work on every car, so nothing is placed by hand here:
// it looks at the car's own outline and works out where the item goes.
//   worn   on the driver's head if it's out in the open, otherwise on the roof
//   hovers in the air over that same spot, with nothing under it
//   the rest stand on the car. If there isn't enough roof under them, they get a roof rack. On a car without a roof
//          they stand behind the driver, or in front, and only if neither has room on a canopy over the driver
const Fit = (() => {
  const { INK, canvas } = Sprites;
  const { painter, remember } = Sprites.tools;
  const list = (names) => new Set(names.split(' ').map((n) => `topper.${n}`));
  const WORN = list('knighthelm jester headset goggles party tophat bow cowboy propeller crown beanie chef hardhat papercrown nightcap wizard pirate viking antlers bunny unicorn herohair rivalhair pompadour princesscut buns headband foxmask catears onimask finalform fluffyhat halo sweatdrop angermark brain mistletoe');
  const HOVERS = list('quest healthbar lowbattery extralife playerone fairy combo halo sweatdrop angermark brain cloud saucer ghost drone oracle sidekick sun twister claw disco moon paperplane eyes manga comic aero');
  const HEAD = 8; // how wide a driver's head is

  // For each column of a car: how far down its top edge is. 99 where there's no car.
  const edges = new Map();
  function edge(world, id) {
    if (!edges.has(id)) {
      const car = new Car(world, { body: id });
      const { body } = car;
      const w = body.front.width;
      const h = body.front.height;
      let c = body.front;
      let k = 1;
      let up = 0; // rows above the car's own top line that belong to it too: some roofs go up there
      if (body.over && !body.hd) { // lights, ladders and the like count as part of the car
        c = canvas(w, h);
        const g = c.getContext('2d');
        g.drawImage(body.front, 0, 0);
        body.over(0, false).forEach((o) => g.drawImage(o.img, o.x, o.y));
      }
      if (body.hd) {
        k = 2;
        up = 12;
        c = canvas(w * k, (h + up) * k);
        const g = c.getContext('2d');
        g.scale(k, k);
        g.translate(0, up);
        Styles.paint(g, body, { time: 0.4, speed: 0, look: 1, mood: 'ok' }, k);
      }
      const { data } = c.getContext('2d').getImageData(0, 0, w * k, (h + up) * k);
      const solid = (x, y) => data[(Math.floor((y + up) * k) * w * k + Math.floor((x + 0.5) * k)) * 4 + 3] > 110;
      const tops = Array.from({ length: w }, (_, x) => {
        for (let y = 0; y < h; y += 1 / k) {
          if (!solid(x, y)) continue;
          if (!y) while (y > -up && solid(x, y - 1 / k)) y -= 1 / k; // only what's joined on, not smoke or notes going past
          return Math.floor(y);
        }
        return 99;
      });
      const there = tops.map((y, x) => (y < h - 3 ? x : -1)).filter((x) => x >= 0);
      edges.set(id, { tops, first: there[0] || 0, last: there[there.length - 1] || w - 1, solid });
    }
    return edges.get(id);
  }

  // The driver's head, if there's only sky above it. x is its left side, y its top.
  function headOf(body, { solid }) {
    if (body.hd) {
      const seat = body.head || (body.open && body.seat); // head: for bodies that draw the driver themselves
      return seat ? { x: Math.round(seat[0] - HEAD / 2), y: Math.floor(seat[1] - 3) } : null;
    }
    const [x, y] = body.frog;
    let covered = 0;
    for (let i = 2; i < 6; i++) for (let j = 0; j < Math.min(y + 2, body.front.height); j++) if (x + i >= 0 && x + i < body.front.width && solid(x + i, j)) covered += 1;
    return covered ? null : { x, y };
  }

  // The left and right ends of an item, and of the part of it that touches down, counted from its middle.
  const shapes = new Map();
  function shapeOf(id, art) {
    if (!shapes.has(id)) {
      const { width: w, height: h } = art;
      const { data } = art.getContext('2d').getImageData(0, 0, w, h);
      const at = (x, y) => data[(y * w + x) * 4 + 3] > 90;
      let base = h - 1;
      while (base > 0 && !Array.from({ length: w }, (_, x) => at(x, base)).some(Boolean)) base -= 1;
      const ends = (rows) => {
        const xs = Array.from({ length: w }, (_, x) => x).filter((x) => rows.some((y) => y >= 0 && at(x, y)));
        return [xs[0] - Math.floor(w / 2), xs[xs.length - 1] - Math.floor(w / 2)];
      };
      const dots = [];
      for (let y = 0; y <= base; y++) for (let x = 0; x < w; x++) if (at(x, y)) dots.push([x - Math.floor(w / 2), y - base]);
      shapes.set(id, { all: ends(Array.from({ length: h }, (_, y) => y)), feet: ends([base, base - 1]), sunk: h - 1 - base, dots });
    }
    return shapes.get(id);
  }

  // The smooth roof items, drawn small, so they're measured like the rest.
  const outlineOf = (kit) => remember(`outline${Object.values(Styles.KITS).indexOf(kit)}`, () => {
    const c = canvas(41, Math.ceil(kit.tall) + 1);
    const g = c.getContext('2d');
    g.translate(20.5, c.height);
    kit.topper(g, { time: 0.4, speed: 0, look: 1, mood: 'ok' }, 1);
    return c;
  });

  // Where this item goes on this car: the column its middle is on and the row it stands on.
  function place(world, body, bodyId, id, art) {
    const line = edge(world, bodyId);
    const { tops, first, last } = line;
    const head = headOf(body, line);
    let [x, y] = body.top;
    const onHead = head && Math.abs(x - head.x - HEAD / 2) <= 3;
    const skull = (col) => (onHead && col >= head.x && col < head.x + HEAD ? head.y : 99); // it's in the way too
    const down = (col) => Math.min(skull(col), col >= first && col <= last ? tops[col] : 99);
    if (WORN.has(id) || (HOVERS.has(id) && onHead)) {
      if (head) return { x: head.x + HEAD / 2, y: head.y, rack: null };
      // Hats are hollow, so on something pointy they come down over the point.
      const at = settle(x, y, [-3, 3]);
      at.y = Math.max(at.y, Math.min(at.y + 6, ...[-2, 2].map((i) => down(x + i))));
      return at;
    }
    if (!art) return { x, y, rack: null };
    if (id === 'topper.stringlights') return { x, y, rack: null, strung: strung(body, line, head) };

    const { all, feet, sunk, dots } = shapeOf(id, art);
    const wide = feet[1] - feet[0] + 1;
    let over = false; // up on a rack above the driver
    if (onHead) {
      const spot = !HOVERS.has(id) && beside();
      if (spot) return spot;
      over = true;
    } else if (head) {
      // Beside the driver, not across its face.
      const [l, r] = [head.x - 1, head.x + HEAD];
      if (x + all[1] > l && x + all[0] < r) {
        const left = x < head.x + HEAD / 2;
        const room = left ? l - first : last - r;
        if (all[1] - all[0] + 1 <= room + 3) x = left ? l - 1 - all[1] : r + 1 - all[0];
        else {
          const spot = !HOVERS.has(id) && beside();
          if (spot) return spot;
          over = true;
        }
      }
    }
    if (HOVERS.has(id)) return over ? { x: head.x + HEAD / 2, y: Math.min(y, head.y - 2), rack: null } : { x, y, rack: null };
    if (over) return racked(overhead(), head.y - 1, true);
    if (head && !onHead) { // the car's usual spot, unless it's a mast or a point
      const under = Array.from({ length: wide }, (_, i) => down(x + feet[0] + i));
      const spot = Math.max(...under) - Math.min(...under) > 1 && beside();
      if (spot) return spot;
    }
    const flat = settle(x, y, feet);
    x = flat.x;
    y = flat.y + sunk;
    const hangs = (col) => down(col) - flat.y > 3;
    if (head && (hangs(x + feet[0]) || hangs(x + feet[1]))) return racked(overhead(), head.y - 1, true);
    if (wide >= 9 && (hangs(x + feet[0]) || hangs(x + feet[1]))) return racked(x, flat.y, false);
    return { x, y, rack: null };

    // The best place to stand near the driver without hiding them: solid car all the way under it, not a tail or a feeler,
    // and level enough. It goes as low as the lowest bit of car under it, so no corner is left in the air.
    function beside() {
      let best = null;
      for (let sx = first - feet[0] + 1; sx <= last - feet[1] - 1; sx++) {
        if (sx + feet[1] >= head.x - 1 && sx + feet[0] <= head.x + HEAD) continue; // that's the driver
        const under = tops.slice(sx + feet[0], sx + feet[1] + 1);
        const low = Math.max(...under);
        const uneven = low - Math.min(...under);
        if (low > 90 || uneven > 3 || low < head.y + 3) continue; // nor up on the car's own head
        if (under.some((t, i) => [2, 4, 6].some((d) => !line.solid(sx + feet[0] + i, t + d)))) continue;
        let hidden = 0;
        for (const [dx, dy] of dots) {
          const [cx, cy] = [sx + dx, low + dy];
          if (cx >= head.x && cx < head.x + HEAD && cy >= head.y && cy < head.y + 9) hidden += 9; // the driver's face
          else if (cx >= 0 && cx < tops.length && cy < tops[cx] + 1 && cy >= -10 && line.solid(cx, cy)) hidden += 1;
          else if (cx >= first && cx <= last && cy > tops[cx] + 1 && dy < -3) hidden += 0.5; // the car's own face, neck or sail
        }
        if (hidden > 14) continue;
        const middle = sx + (feet[0] + feet[1]) / 2;
        const away = Math.abs(middle - head.x - HEAD / 2);
        if (away > 26) continue;
        const cost = away * 0.5 + uneven * 2 + hidden * 1.5 + (middle > head.x ? 6 : 0) + Math.max(0, low - head.y - 9) * 0.5;
        if (!best || cost < best.cost) best = { cost, x: sx, y: low + 1 + sunk, rack: null };
      }
      return best && { x: best.x, y: best.y, rack: null };
    }

    // The middle of its feet over the driver, unless that puts it past the end of the car.
    function overhead() {
      return Math.round(clamp(head.x + HEAD / 2 - (wide < 9 ? (feet[0] + feet[1]) / 2 : 0), first - feet[0] - 2, Math.max(first - feet[0] - 2, last - feet[1] + 2)));
    }

    // Down until something under it touches the car.
    function settle(sx, sy, [a, b]) {
      const under = Math.min(...Array.from({ length: b - a + 1 }, (_, i) => down(sx + a + i)));
      return { x: sx, y: under > sy && under < sy + 9 ? under : sy, rack: null };
    }

    function canopy(sx, top, legs) {
      const l = Math.min(sx + feet[0], legs[0] - 2, head.x - 2);
      const r = Math.max(sx + feet[1], legs[1] + 2, head.x + HEAD + 1);
      return { x: sx, y: top + sunk, rack: { img: awning(r - l + 1, legs.map((c) => c - l), legs.map((c) => (tops[c] < 90 && tops[c] > head.y ? tops[c] : head.y + 7) - top + 2)), x: l, y: top } };
    }

    // A bar for it to stand on, with a leg at each end that reaches the car.
    function racked(sx, roof, above) {
      const top = roof - 3;
      const free = (col) => col > first && col < last && down(col) < 99 && !(head && col >= head.x - 2 && col <= head.x + HEAD + 1);
      const leg = (from, step, stop) => {
        for (let col = from; step > 0 ? col <= stop : col >= stop; col += step) if (free(col) && down(col) - roof < 16) return col;
        return null;
      };
      let a = leg(Math.max(first + 1, sx + feet[0] + 1), 1, sx);
      let b = leg(Math.min(last - 1, sx + feet[1] - 1), -1, sx);
      if (above) {
        a = a === null || a > head.x ? leg(head.x - 3, -1, first + 1) : a;
        b = b === null || b < head.x + HEAD ? leg(head.x + HEAD + 2, 1, last - 1) : b;
      }
      if (above) return canopy(sx, top, [a === null ? Math.max(first, head.x - 2) : a, b === null ? Math.min(last, head.x + HEAD + 1) : b]);
      const legs = [a, b].filter((col, i, both) => col !== null && both.indexOf(col) === i);
      const l = Math.min(sx - 3, Math.max(sx + feet[0], first - 1), ...legs.map((c) => c - 2));
      const r = Math.max(sx + 3, Math.min(sx + feet[1], last + 1), ...legs.map((c) => c + 2));
      const deep = Math.max(3, ...legs.map((c) => down(c) - top + 1));
      const c = canvas(r - l + 1, deep);
      const px = painter(c);
      for (const col of legs) {
        px(INK, col - l - 1, 0, 3, down(col) - top + 1);
        px('#8b91a6', col - l, 1, 1, down(col) - top);
      }
      px(INK, 0, 0, r - l + 1, 3);
      px('#c3c9d8', 1, 1, r - l - 1, 1);
      return { x: sx, y: top + sunk, rack: { img: c, x: l, y: top } };
    }
  }

  // A striped awning over the driver, on two thin poles.
  function awning(wide, poles, deep) {
    return remember(`awning${wide},${poles.join()},${deep.join()}`, () => {
      const c = canvas(wide, Math.max(6, ...deep));
      const px = painter(c);
      poles.forEach((x, i) => {
        px(INK, x - 1, 3, 3, deep[i] - 3);
        px('#fff0d0', x, 3, 1, deep[i] - 3);
      });
      px(INK, 0, 0, wide, 4);
      for (let x = 1; x < wide - 1; x++) {
        const red = ((x - 1) >> 1) % 2 === 0;
        px(red ? '#e8484f' : '#ffffff', x, 1, 1, 2);
        if (red) {
          px(INK, x, 4);
          px('#b32c42', x, 3);
        }
      }
      return c;
    });
  }

  // Lights on two poles that stand on the car, wherever that is, and clear everything in between.
  function strung(body, { tops, first, last }, head) {
    const pole = (from, step) => {
      let best = from;
      for (let i = 0; i < 6; i++) if (tops[from + i * step] < tops[best] - 1) best = from + i * step;
      return best;
    };
    let [a, b] = [pole(first + 1, 1), pole(last - 1, -1)];
    const extra = Math.max(0, b - a - 47);
    a += Math.floor(extra / 2);
    b -= Math.ceil(extra / 2);
    const middle = Math.min(...tops.slice(a + 3, b - 2), head ? head.y - 2 : 99);
    const top = Math.min(tops[a] - 12, tops[b] - 12, middle - 13);
    return { a, b, top, feet: [tops[a], tops[b]] };
  }
  function lights({ a, b, top, feet }, frame) {
    return remember(`strung${a},${b},${top},${feet},${frame}`, () => {
      const w = b - a + 3;
      const c = canvas(w, Math.max(...feet) - top + 1);
      const px = painter(c);
      [0, w - 3].forEach((x, i) => {
        px(INK, x, 0, 3, feet[i] - top + 1);
        px('#9a6238', x + 1, 1, 1, feet[i] - top);
        px('#ffd23f', x + 1, 0, 1);
      });
      const mid = (w - 1) / 2;
      const sag = (x) => 2 + Math.round(5 * (1 - ((x - mid) / (mid - 2)) ** 2));
      for (let x = 3; x < w - 3; x++) px(INK, x, sag(x));
      const n = Math.max(3, Math.round((w - 6) / 7));
      const colors = ['#e8484f', '#ffd23f', '#4fc9a4', '#59e3ff', '#f48fb8', '#ff8c2e'];
      for (let i = 0; i < n; i++) {
        const x = Math.round(3 + ((i + 0.5) * (w - 7)) / n);
        const y = sag(x) + 1;
        const on = (i + frame) % 4 !== 0;
        px(INK, x - 1, y, 4, 5);
        px(on ? colors[i % 6] : '#4a4660', x, y + 1, 2, 3);
        px(on ? '#ffffff' : '#77748a', x, y + 1);
      }
      return c;
    });
  }

  return { place, outlineOf, lights, edge, headOf, WORN, HOVERS };
})();
