// The garage window: put parts on, trade and give away spares, start or join a convoy.
(() => {
  const $ = (id) => document.getElementById(id);
  const el = (tag, props = {}, ...kids) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...kids);
    return node;
  };

  let state = null;
  let picked = null;
  let builtFor = '';

  // ---------- the wall ----------
  const has = (id) => Items.ITEMS[id].rarity === 'starter' || state.owned[id] > 0;
  const spares = (id) => Math.max(0, (state.owned[id] || 0) - 1);
  const ORDER = Object.keys(Items.RARITY);
  const inSlot = (slot) =>
    Object.values(Items.ITEMS).filter((i) => i.slot === slot).sort((a, b) => ORDER.indexOf(a.rarity) - ORDER.indexOf(b.rarity));
  const paint = (node, rarity) => {
    const { color, darkText } = Items.RARITY[rarity];
    node.style.setProperty('--rarity', color);
    node.style.setProperty('--rarity-text', darkText ? '#1e1a2b' : '#ffffff');
    return node;
  };
  const copyOf = (art) => {
    const c = Sprites.canvas(art.width, art.height);
    c.getContext('2d').drawImage(art, 0, 0);
    if (art.k) c.className = 'smooth';
    return c;
  };
  let open = 'body';
  const buttons = {};
  const tabs = {};

  function buildWall() {
    for (const slot of Items.SLOTS) {
      const tab = el('button', {}, slot.name, el('small'));
      tab.setAttribute('role', 'tab');
      tab.addEventListener('click', () => {
        open = slot.id;
        picked = null;
        showSlot();
        render();
      });
      tab.addEventListener('keydown', (e) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!step) return;
        const all = Object.values(tabs);
        const next = all[(all.indexOf(tab) + step + all.length) % all.length];
        next.focus();
        next.click();
      });
      tabs[slot.id] = tab;
      $('tabs').append(tab);
      for (const item of inSlot(slot.id)) {
        const b = el('button', { className: `part ${item.rarity}` }, copyOf(Sprites.icon(item.id)), el('b', { textContent: item.name }), el('em', { textContent: Items.RARITY[item.rarity].name }));
        paint(b, item.rarity);
        b.addEventListener('click', () => choose(item));
        buttons[item.id] = b;
      }
    }
    showSlot();
  }

  function showSlot() {
    $('parts').replaceChildren(...inSlot(open).map((i) => buttons[i.id]));
    $('parts').scrollTop = 0;
  }

  function choose(item) {
    const again = picked === item.id;
    picked = item.id;
    if (has(item.id)) {
      const on = state.look[item.slot] === item.id;
      if (!on) garage.equip(item.slot, item.id);
      else if (again && item.slot === 'topper') garage.equip('topper', null);
      if (item.slot === 'horn') garage.honkTest();
      if (Items.isBig(item.id)) queued = item.id; // try the move out in the bay
      garage.seen(item.id);
    }
    render();
  }

  function renderWall() {
    for (const [slot, tab] of Object.entries(tabs)) {
      const all = inSlot(slot).filter((i) => i.rarity !== 'starter');
      const fresh = all.some((i) => state.fresh.includes(i.id));
      tab.setAttribute('aria-selected', slot === open);
      tab.tabIndex = slot === open ? 0 : -1;
      tab.querySelector('small').replaceChildren(`${all.filter((i) => has(i.id)).length} of ${all.length}`, ...(fresh ? [' ', el('span', { className: 'new', textContent: 'New' })] : []));
    }
    for (const item of inSlot(open)) {
      const { id } = item;
      const b = buttons[id];
      const on = state.look[item.slot] === id;
      b.classList.toggle('on', on);
      b.classList.toggle('missing', !has(id));
      b.classList.toggle('picked', picked === id);
      b.setAttribute('aria-pressed', on);
      b.querySelectorAll('i').forEach((i) => i.remove());
      if (state.owned[id] > 1) b.append(el('i', { textContent: `x${state.owned[id]}` }));
      if (state.fresh.includes(id)) b.append(el('i', { className: 'new', textContent: 'New' }));
    }
  }

  function renderInfo() {
    const item = Items.ITEMS[picked || state.look[open] || state.look.body];
    $('itemName').textContent = item.name;
    const tag = paint(el('em', { textContent: Items.RARITY[item.rarity].name }), item.rarity);
    $('itemNote').replaceChildren(tag, ` ${item.note}`);
    const acts = $('itemActs');
    acts.replaceChildren();
    if (!has(item.id)) {
      acts.append(item.rarity === 'souvenir' ? 'Not found yet. Visit a friend to get one.' : Items.isBig(item.id) ? 'Not found yet. It has its own move when you honk.' : 'Not found yet. Keep driving.');
      return;
    }
    if (Items.isBig(item.id) && state.look[item.slot] === item.id) {
      const go = el('button', { textContent: 'Play its move' });
      go.addEventListener('click', () => (queued = item.id));
      acts.append(go);
    }
    if (item.slot === 'topper' && state.look.topper === item.id) {
      const off = el('button', { textContent: 'Take off' });
      off.addEventListener('click', () => garage.equip('topper', null));
      acts.append(off);
    }
    if (spares(item.id)) {
      for (const p of state.convoy.people) {
        const give = el('button', { textContent: `Give a spare to ${p.name}` });
        give.addEventListener('click', () => {
          give.disabled = true;
          garage.gift(item.id, p.id);
        });
        acts.append(give);
      }
      if (!state.convoy.people.length) acts.append(`${spares(item.id)} spare to trade or give to a friend.`);
    }
  }

  // ---------- friends ----------
  const STATUS = {
    connecting: 'Connecting',
    offline: "Can't connect. Check your internet. Trying again soon.",
    full: 'That convoy is full. It holds 8 cars.',
  };

  function renderFriends() {
    const { convoy, convoyCode } = state;
    $('solo').hidden = !!convoyCode;
    $('together').hidden = !convoyCode;
    if (document.activeElement !== $('name')) $('name').value = state.name;
    if (!convoyCode) return;
    const n = convoy.people.length;
    $('status').textContent = convoy.state === 'on' ? (n ? `${n + 1} cars on the road` : 'Waiting for friends') : STATUS[convoy.state] || 'Connecting';
    $('shownCode').textContent = convoyCode;
    const list = JSON.stringify([convoy.state, convoy.people]);
    if (list === builtFor) return;
    builtFor = list;
    $('friends').replaceChildren(
      ...convoy.people.map((p) => {
        const li = el('li', {}, el('b', { textContent: p.name }));
        if (p.visiting) li.append('Out visiting');
        else {
          for (const [act, label] of [['visit', 'Visit'], ['peel', 'Peel'], ['bump', 'Bump']]) {
            const b = el('button', { textContent: label, disabled: p.quiet && act !== 'visit' });
            b.addEventListener('click', () => garage.act(act, p.id));
            li.append(b);
          }
        }
        if (p.quiet) li.append(el('div', { textContent: 'In quiet mode' }));
        return li;
      })
    );
    if (convoy.state === 'on' && !n) {
      $('friends').append(el('li', { textContent: 'Send them the code. They type it in their own garage.' }));
    }
  }

  // ---------- combos, crates, trading ----------
  function renderRest() {
    const all = Object.values(Items.ITEMS).filter((i) => i.rarity !== 'starter');
    $('foundTitle').textContent = `Parts found: ${all.filter((i) => has(i.id)).length} of ${all.length}`;
    $('odds').replaceChildren(
      ...ORDER.filter((r) => r !== 'starter').map((r) => {
        const { name, weight } = Items.RARITY[r];
        const these = all.filter((i) => i.rarity === r);
        return el('tr', {},
          el('td', {}, paint(el('span', { textContent: name }), r)),
          el('td', { textContent: weight ? `${weight}%` : 'Visits' }),
          el('td', { textContent: `${these.filter((i) => has(i.id)).length} of ${these.length}` }));
      })
    );
    const worn = new Set(Items.combosFor(state.look));
    $('comboTitle').textContent = `Combos found: ${state.combos.length} of ${Items.COMBOS.length}`;
    $('combos').replaceChildren(
      ...Items.COMBOS.map((c) => {
        const found = state.combos.includes(c.id);
        if (found) return el('li', { className: worn.has(c.id) ? 'on' : '' }, el('b', { textContent: c.name }), el('div', { textContent: c.note }));
        // Owning one of the parts earns half a hint.
        const known = c.parts.find(has);
        return el('li', { textContent: known ? `${Items.ITEMS[known].name} + ?` : '? + ?' });
      })
    );
    const left = Math.max(0, state.nextDrop - state.miles);
    $('nextText').textContent = `Next crate in ${left.toFixed(1)} miles`;
    $('next').value = 1 - Math.min(1, left / state.dropEvery);
    $('trade').disabled = state.extras < state.tradeCost;
    $('trade').textContent = state.extras < state.tradeCost
      ? `Trade ${state.tradeCost} spares for a new part (have ${state.extras})`
      : `Trade ${state.tradeCost} spares for a new part`;
  }

  function render() {
    renderWall();
    renderInfo();
    renderFriends();
    renderRest();
    $('uninstall').hidden = !state.canUninstall;
    if (JSON.stringify(Items.cleanLook(state.look)) !== JSON.stringify(car.look)) car.setLook(state.look);
  }

  // ---------- the car in the bay ----------
  const world = new World($('stage'));
  const car = new Car(world);
  world.S = 3;
  let queued = null;
  let stripes = 0;
  function animate() {
    const dt = 1 / 30;
    // Speeds up and eases off, so parts that react to speed get a turn.
    if (queued && Object.values(car.look).includes(queued)) {
      car.move = car.pose = null;
      car.startMove(queued);
      queued = null;
    }
    const pace = 95 + 95 * Math.sin(world.time * 0.7);
    car.v = 45 + pace;
    car.x = world.W * 0.5 - car.w * 0.5;
    world.step(dt);
    car.react(dt);
    for (const b of world.bits) b.x -= car.v * dt;
    for (const p of car.past) p.x -= car.v * dt;
    if (car.look.exhaust === 'exhaust.rocket' && pace > 150 && Math.random() < dt / 2) {
      car.backfire(false);
      car.note = null;
    }
    stripes = (stripes + car.v * dt) % 120;
    world.clear();
    const { g, dpr } = world;
    g.fillStyle = '#ffd23f';
    for (let x = -stripes; x < world.W; x += 120) g.fillRect(Math.round(x * dpr), world.cv.height - 9 * dpr, 60 * dpr, 4 * dpr);
    g.save();
    g.translate(0, -16 * dpr);
    world.drawBits(false);
    car.draw();
    world.drawBits(true);
    g.restore();
  }

  // ---------- wiring ----------
  let noticeTimer = null;
  garage.onNotice((text) => {
    $('notice').textContent = text;
    $('notice').classList.add('show');
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => $('notice').classList.remove('show'), 4500);
  });
  garage.onState((s) => {
    state = s;
    render();
  });
  $('name').addEventListener('change', (e) => garage.rename(e.target.value));
  $('name').addEventListener('keydown', (e) => e.key === 'Enter' && e.target.blur());
  $('start').addEventListener('click', () => garage.join(null));
  $('code').addEventListener('input', (e) => ($('join').disabled = Items.cleanCode(e.target.value).length !== 6));
  $('joinForm').addEventListener('submit', (e) => {
    e.preventDefault();
    garage.join($('code').value);
    $('code').value = '';
    $('join').disabled = true;
  });
  $('leave').addEventListener('click', () => garage.leave());
  $('uninstall').addEventListener('click', () => garage.uninstall());
  $('copy').addEventListener('click', () => {
    garage.copyCode();
    $('copy').textContent = 'Copied';
    setTimeout(() => ($('copy').textContent = 'Copy'), 1500);
  });
  $('trade').addEventListener('click', () => garage.trade());
  $('race').addEventListener('click', () => garage.act('race'));

  window.addEventListener('resize', () => world.resize());
  world.resize();
  buildWall();
  setInterval(() => !document.hidden && animate(), 1000 / 30);
  garage.ready();
})();
