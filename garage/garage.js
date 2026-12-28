// The garage window: dress up the car, see what you've collected, and look back at what you've done.
// Friends, games and settings are in the menu (panel/).
(() => {
  const $ = (id) => document.getElementById(id);
  const el = (tag, props = {}, ...kids) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...kids);
    return node;
  };
  const button = (text, click, props = {}) => {
    const b = el('button', { textContent: text, ...props });
    b.addEventListener('click', click);
    return b;
  };
  const attrs = (node, list) => {
    for (const [name, value] of Object.entries(list)) node.setAttribute(name, value);
    return node;
  };
  // News from the car comes in all the time. Each piece of the page is only made again when what it shows has changed.
  const shown = {};
  function draw(name, from, fn) {
    const key = JSON.stringify(from);
    if (shown[name] === key) return;
    shown[name] = key;
    fn();
  }
  // Drawn ahead of time by build/pictures.js, and only fetched once they're about to be seen.
  const pic = (name) => el('img', { src: `../assets/pics/${name}.webp`, alt: '', loading: 'lazy', decoding: 'async', draggable: false });
  const icon = (name) => Object.assign(pic(`ui.${name}`), { className: 'icon' });
  const scenePic = (id) => pic(id.replace('body.', 'scene.'));
  const many = (n) => Math.floor(n).toLocaleString('en-US');
  const listOf = (words) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`);

  let state = null;
  const season = Items.seasonOn(new Date());
  const ALL = Object.values(Items.ITEMS);
  const REAL = ALL.filter((i) => i.rarity !== 'starter');
  const scenes = Items.STYLES.flatMap((s) => s.bodies.map((b) => `body.${b}`));
  const has = (id) => Items.ITEMS[id].rarity === 'starter' || state.owned[id] > 0;
  const spares = (id) => Math.max(0, (state.owned[id] || 0) - 1);
  const paint = (node, rarity) => {
    const { color, darkText } = Items.RARITY[rarity];
    node.style.setProperty('--rarity', color);
    node.style.setProperty('--rarity-text', darkText ? '#1e1a2b' : '#ffffff');
    return node;
  };

  // ---------- the three pages ----------
  const PAGES = ['car', 'collection', 'records'];
  let page = 'car';
  function turnTo(name, focus = false) {
    page = name;
    for (const p of PAGES) {
      const on = p === page;
      $(p).hidden = !on;
      attrs($(`tab-${p}`), { 'aria-selected': on }).tabIndex = on ? 0 : -1;
      if (on && focus) $(`tab-${p}`).focus();
    }
    if (state) render();
  }

  // ---------- what's being looked at ----------
  const SCENE = 'scene'; // scenery, unlocked by finished sets
  const DRIVER = 'driver'; // who's at the wheel, free to pick
  const LOOKS = 'looks'; // saved outfits
  const NONE = 'none'; // the background tile for no background
  const TABS = [
    ...Items.SLOTS.map(({ id, name }) => ({ id, many: name, one: { body: 'Body', wheels: 'Wheels', topper: 'Topper', exhaust: 'Exhaust', horn: 'Horn', trail: 'Trail' }[id] })),
    { id: DRIVER, one: 'Driver', many: 'Drivers' },
    { id: SCENE, one: 'Background', many: 'Backgrounds' },
    { id: LOOKS, one: 'Outfits', many: 'Outfits' },
  ];
  const isParts = (tab) => Items.SLOTS.some((s) => s.id === tab);
  let open = 'body';
  let picked = null; // the tile you clicked: a part, a driver, a background or the number of an outfit
  let show = 'all';
  let search = '';
  let giving = false; // choosing who gets a spare

  const current = () => (open === SCENE ? state.look.scene || NONE : open === LOOKS ? wearing() : state.look[open]);
  const sameLook = (a, b) => JSON.stringify(Items.cleanLook(a)) === JSON.stringify(Items.cleanLook(b));
  const wearing = () => {
    const i = state.outfits.findIndex((o) => sameLook(o.look, state.look));
    return i < 0 ? null : String(i);
  };
  const usable = (id) => (open === DRIVER || open === LOOKS || id === NONE ? true : open === SCENE ? Items.canUseScene(state.owned, id) : has(id));
  // The look on the big car: what you're wearing, with whatever you've clicked tried on over it.
  function trying() {
    if (picked === null || !usable(picked)) return state.look;
    if (open === LOOKS) return state.outfits[picked].look;
    return { ...state.look, [open]: picked === NONE ? null : picked };
  }

  function openTab(tab, { pick = null, clean = true } = {}) {
    open = tab;
    picked = pick;
    giving = false;
    kept.clear();
    if (clean) search = $('search').value = '';
    if (pick !== null || (show === 'new' && !isParts(tab)) || (show === 'season' && !isParts(tab))) show = 'all';
    turnTo('car');
    $('parts').scrollTop = 0;
    if (pick === null) return;
    const tile = tileOf(pick);
    if (tile) tile.scrollIntoView({ block: 'center' });
  }

  // ---------- the slots under the car ----------
  const slots = {};
  function buildSlots() {
    for (const { id, one } of TABS) {
      const b = button('', () => openTab(id), { className: id === LOOKS ? 'wide' : 'slot' });
      attrs(b, { role: 'tab', 'aria-controls': 'parts' });
      slots[id] = b;
      b.dataset.name = one;
    }
    $('slots').append(...Object.values(slots));
    wireArrows($('slots'), () => Object.values(slots));
  }
  // Left and right move along a row of tabs, like tabs anywhere else.
  function wireArrows(row, tabs) {
    row.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      const all = tabs();
      const next = all[(all.indexOf(document.activeElement) + step + all.length) % all.length];
      next.focus();
      next.click();
    });
  }
  function renderSlots() {
    const { look, fresh, outfits } = state;
    for (const [id, b] of Object.entries(slots)) {
      const news = fresh.filter((x) => Items.ITEMS[x] && Items.ITEMS[x].slot === id).length;
      draw(`slot-${id}`, [look[id], news, id === LOOKS && outfits.length], () => {
        const on = look[id];
        const art = [id === LOOKS ? icon('shirt') : !on ? el('span', { className: 'none', textContent: 'None' }) : id === SCENE ? scenePic(on) : pic(id === DRIVER ? `driver.${on}` : on)];
        b.replaceChildren(...art, el('b', { textContent: id === LOOKS && outfits.length ? `${b.dataset.name} (${outfits.length})` : b.dataset.name }));
        if (news) b.append(attrs(el('span', { className: 'count', textContent: news }), { 'aria-label': `${news} new` }));
      });
      attrs(b, { 'aria-selected': id === open }).tabIndex = id === open ? 0 : -1;
    }
  }

  // ---------- the parts ----------
  const RANKS = ['legendary', 'epic', 'rare', 'uncommon', 'common', 'souvenir', 'starter'];
  const FILTERS = [['all', 'All'], ['have', 'Mine'], ['need', 'Missing'], ['new', 'New'], ...(season ? [['season', 'Holiday']] : [])];
  const kept = new Set(); // seen just now: these stay under "New", or the next tile would slide under the mouse
  const matches = (name, words) => words.every((w) => name.toLowerCase().includes(w));
  const wanted = (id, name, have, words) => matches(name, words)
    && (show === 'all' || (show === 'have' ? have : show === 'need' ? !have : show === 'season' ? Items.ITEMS[id].season === season.id : state.fresh.includes(id) || kept.has(id) || id === picked));
  const typed = () => search.toLowerCase().split(/\s+/).filter(Boolean);
  const inSlot = (slot, words = typed()) => ALL.filter((i) => i.slot === slot && wanted(i.id, i.name, has(i.id), words));
  const missing = (have) => {
    const names = { body: 'a body', wheels: 'the wheels', topper: 'the topper', exhaust: 'the exhaust', horn: 'the horn', trail: 'the trail' };
    return listOf(Items.SLOTS.filter((s) => !have.includes(s.id)).map((s) => names[s.id]));
  };

  // What's on the right, as groups of { title, note, rarity, tiles: [{ id, name, have, rarity }] }.
  function groups() {
    if (open === DRIVER) return [{ tiles: Items.DRIVERS.map((d) => ({ id: d.id, name: d.name, have: true })) }];
    if (open === LOOKS) return [{ tiles: state.outfits.map((o, i) => ({ id: String(i), name: o.name, have: true, look: o.look })) }];
    if (open === SCENE) {
      const words = typed();
      const sets = Items.STYLES.map((s) => {
        const { have, total, done } = Items.setProgress(state.owned, s.id);
        const all = s.bodies.map((b) => Items.ITEMS[`body.${b}`]).map(({ id, name }) => ({ id, name, have: Items.canUseScene(state.owned, id) }));
        return { title: s.name, note: done ? 'Set finished' : `${have.length} of ${total} found. Still missing ${missing(have)}`, done, tiles: all.filter((t) => wanted(t.id, matches(s.name, words) ? search : t.name, t.have, words)) };
      });
      return [...(words.length || show === 'need' ? [] : [{ tiles: [{ id: NONE, name: 'No background', have: true }] }]), ...sets.sort((a, b) => b.done - a.done)].filter((g) => g.tiles.length);
    }
    const all = inSlot(open);
    return RANKS.map((rarity) => {
      const tiles = all.filter((i) => i.rarity === rarity).map(({ id, name }) => ({ id, name, rarity, have: has(id) })).sort((a, b) => b.have - a.have);
      const whole = ALL.filter((i) => i.slot === open && i.rarity === rarity);
      return { title: Items.RARITY[rarity].name, note: rarity === 'starter' ? '' : `${whole.filter((i) => has(i.id)).length} of ${whole.length}`, rarity, tiles };
    }).filter((g) => g.tiles.length);
  }

  const tileOf = (id) => $('parts').querySelector(`[data-id="${CSS.escape(id)}"]`);
  function makeTile(t) {
    const art = t.id === NONE ? el('span', { className: 'none' }) : open === SCENE ? scenePic(t.id) : open === DRIVER ? pic(`driver.${t.id}`) : open === LOOKS ? photo(t.look) : pic(t.id);
    const b = el('button', { className: `part ${t.rarity && t.have ? t.rarity : ''}`, title: t.name }, art, el('span', { textContent: t.name }));
    if (t.rarity) paint(b, t.rarity);
    b.classList.toggle('missing', !t.have);
    b.dataset.id = t.id;
    return b;
  }

  function renderParts() {
    const list = groups();
    const tab = TABS.find((t) => t.id === open);
    draw('parts', [open, show, list.length ? '' : search, list], () => {
      const focused = document.activeElement && document.activeElement.dataset.id;
      const kids = list.map((g) => el('section', { className: 'group' },
        ...(g.title ? [el('h3', {}, g.rarity ? paint(el('b', { textContent: g.title }), g.rarity) : el('b', { textContent: g.title }), ...(g.note ? [el('small', { textContent: g.note })] : []))] : []),
        el('div', { className: 'tiles' }, ...g.tiles.map(makeTile))));
      if (open === LOOKS) kids.unshift(outfitForm());
      if (!list.length) kids.push(nothing());
      if (show === 'new' && isParts(open) && list.length) kids.push(button('Mark these as seen', () => garage.seen(inSlot(open).map((i) => i.id)), { className: 'key' }));
      $('parts').className = `parts ${open === SCENE ? 'scenes' : open}`;
      $('parts').replaceChildren(...kids);
      const again = focused && tileOf(focused);
      if (again) again.focus({ preventScroll: true });
    });
    const on = current();
    const reach = picked !== null ? picked : on; // the one tile Tab stops at
    const tiles = [...$('parts').querySelectorAll('.part')];
    const stop = tiles.find((b) => b.dataset.id === reach) || tiles[0];
    for (const b of tiles) {
      const { id } = b.dataset;
      const extra = isParts(open) ? state.owned[id] || 0 : 0;
      const isNew = isParts(open) && state.fresh.includes(id);
      b.tabIndex = b === stop ? 0 : -1;
      const now = `${id === on}${id === picked}${extra}${isNew}`;
      if (b.dataset.now === now) continue;
      b.dataset.now = now;
      b.classList.toggle('on', id === on);
      b.classList.toggle('picked', id === picked);
      attrs(b, { 'aria-pressed': id === on });
      b.querySelectorAll('i').forEach((i) => i.remove());
      if (extra > 1) b.append(el('i', { textContent: `x${extra}` }));
      if (isNew) b.append(el('i', { className: 'new', textContent: 'New' }));
      else if (id === on) b.append(el('i', { className: 'worn', textContent: 'On' }));
    }

    if ($('sign').alt !== tab.many) Object.assign($('sign'), { src: `../assets/pics/sign.${open}.webp`, alt: tab.many });
    const all = ALL.filter((i) => i.slot === open && i.rarity !== 'starter');
    $('slotCount').textContent = open === DRIVER ? 'All free to pick'
      : open === LOOKS ? `${state.outfits.length} of ${state.maxOutfits} saved`
      : open === SCENE ? `${scenes.filter((id) => Items.canUseScene(state.owned, id)).length} of ${scenes.length}`
      : `${all.filter((i) => has(i.id)).length} of ${all.length}`;
    const plain = open === DRIVER || open === LOOKS;
    $('search').hidden = $('show').hidden = plain;
    $('search').placeholder = open === SCENE ? 'Search' : `Search ${tab.many.toLowerCase()}`;
    $('search').setAttribute('aria-label', `Search ${tab.many.toLowerCase()}`);
    draw('filters', [show, isParts(open)], () => {
      $('show').replaceChildren(...FILTERS.filter(([id]) => isParts(open) || !['new', 'season'].includes(id)).map(([id, text]) => attrs(button(text, () => {
        show = id;
        kept.clear();
        $('parts').scrollTop = 0;
        render();
        $('show').querySelector('[aria-pressed="true"]').focus();
      }), { 'aria-pressed': id === show })));
    });
  }

  // Nothing to list. If it's somewhere else, say where.
  function nothing() {
    if (open === LOOKS) return el('p', { className: 'empty small', textContent: 'Save what you have on now and it goes here. Then you can change back in one go, from here or from the menu.' });
    const box = el('div', { className: 'empty' }, el('p', { textContent: search ? `Nothing called "${search.trim()}" here.` : { have: 'Nothing found here yet. Keep driving.', need: 'You have every one of these.', new: 'Nothing new here since you last looked.', season: 'No holiday parts of this kind.' }[show] || 'Nothing here.' }));
    if (!search && !['new', 'season'].includes(show)) return box;
    for (const { id, many: name } of TABS.filter((t) => isParts(t.id) && t.id !== open)) {
      const n = inSlot(id).length;
      if (n) box.append(button(`${name}: ${n}`, () => openTab(id, { clean: false }), { className: 'key' }));
    }
    return box;
  }

  // Resting the mouse on a new part takes its tag off. Crossing it on the way somewhere else doesn't.
  let looking = null;
  function look(id) {
    clearTimeout(looking);
    if (!state || !isParts(open) || !state.fresh.includes(id)) return;
    looking = setTimeout(() => seen(id), 150);
  }
  function seen(id) {
    kept.add(id);
    garage.seen([id]);
  }

  // One click tries a tile on the big car and tells you about it. A double-click puts it on, like the button does.
  // So does pressing Enter a second time.
  function choose(id) {
    if (id !== picked && open === 'horn' && has(id)) hear(id);
    picked = id;
    if (!usable(id)) keeper.no = performance.now() + 700; // shakes their head
    giving = false;
    if (isParts(open) && state.fresh.includes(id)) seen(id);
    render();
  }
  let heardAt = 0;
  function hear(id) {
    heardAt = Date.now();
    garage.hear(id);
  }
  function putOn() {
    if (picked === null || picked === current() || !usable(picked)) return;
    keeper.glad = performance.now() + 800;
    if (open === LOOKS) garage.outfit('wear', Number(picked));
    else garage.equip(open, picked === NONE ? null : picked);
    if (open === 'horn' && Date.now() - heardAt > 1200) garage.honk();
    if (isParts(open) && Items.isBig(picked)) queued = picked; // show its move off on the big car
  }

  // ---------- the bar at the bottom ----------
  // Its buttons are only made again when they'd be different. Otherwise news from the car could swap one out in the
  // middle of a click.
  function renderInfo() {
    const id = picked !== null ? picked : current();
    const item = isParts(open) && id ? Items.ITEMS[id] : null;
    $('itemRarity').hidden = !item;
    if (item) {
      paint($('itemRarity'), item.rarity).textContent = Items.RARITY[item.rarity].name;
    }
    const about = item ? aboutPart(item) : open === DRIVER ? aboutDriver(id) : open === SCENE ? aboutScene(id) : open === LOOKS ? aboutLook(id) : { name: 'No topper', note: 'The roof is bare. Pick something to put on it.' };
    $('itemName').textContent = about.name;
    $('itemNote').replaceChildren(about.note, ...(about.more || []).map((text) => el('small', { textContent: text })));
    const { convoy, pals, visible } = state;
    draw('acts', [open, id, picked, current(), id !== null && usable(id), giving, item && state.owned[id], convoy.people.map((p) => [p.id, p.name]), pals.list.map((p) => [p.id, p.name]), visible], () => {
      $('itemActs').replaceChildren(...acts(id, item));
    });
  }

  function aboutPart(item) {
    const more = [];
    if (item.style) {
      const { have, total, done } = Items.setProgress(state.owned, item.style);
      more.push(`${Items.STYLES.find((s) => s.id === item.style).name} set: ${done ? 'finished' : `${have.length} of ${total}`}`);
    }
    const its = item.season && Items.SEASONS.find((s) => s.id === item.season);
    if (its) more.push(`${its.name}: only drops ${its.when}`);
    if (!has(item.id)) {
      more.push(its && its !== season ? `Not found yet. It comes back on ${its.when.split(' to ')[0]}.` : item.rarity === 'souvenir' ? 'Not found yet. Visit a friend to get one.' : Items.isBig(item.id) ? 'Not found yet. It has its own move when you honk.' : 'Not found yet. Keep driving.');
    }
    return { name: item.name, note: item.note, more: more.length > 1 ? [more.join('. ').replace('..', '.')] : more };
  }
  const aboutDriver = (id) => Items.DRIVERS.find((d) => d.id === id);
  function aboutScene(id) {
    if (id === NONE) return { name: 'No background', note: "Just the car. Finish an art style's set to put its scenery behind any car." };
    const { name, style } = Items.ITEMS[id];
    const set = Items.STYLES.find((s) => s.id === style);
    const { have, done } = Items.setProgress(state.owned, style);
    return { name, note: Items.canUseScene(state.owned, id) ? 'Works with every car.' : done ? `You've finished the ${set.name} set. Find the ${name} itself to unlock this one.` : `Finish the ${set.name} set to unlock this. Still missing ${missing(have)}.` };
  }
  function aboutLook(id) {
    if (id === null) return { name: 'What you have on', note: 'Not saved yet.' };
    const o = state.outfits[id];
    return { name: o.name, note: listOf(Items.SLOTS.filter((s) => s.id !== 'horn').map((s) => o.look[s.id]).filter((x) => x && Items.ITEMS[x].rarity !== 'starter').map((x) => Items.ITEMS[x].name)) || 'All the parts you started with.' };
  }

  function acts(id, item) {
    if (item && !has(id)) return [];
    const list = [];
    const key = (text, click) => button(text, click, { className: 'key' });
    if (item && spares(id)) {
      const give = key('Give a spare', () => {
        giving = !giving;
        render();
        const first = document.querySelector('.giving button');
        if (giving && first) first.focus();
      });
      attrs(give, { 'aria-expanded': giving });
      list.push(give);
      if (giving) list.push(givers(id));
    }
    if (open === 'horn') list.push(key('Hear it', () => hear(id)));
    if (item && Items.isBig(id)) list.push(key('Play its move', () => (queued = id)));
    if (open === LOOKS && id !== null) {
      list.push(key('Delete', () => {
        picked = null;
        garage.outfit('drop', Number(id));
      }));
    }
    const on = id === current();
    if (on && open === 'topper' && id) list.push(key('Take off', () => garage.equip('topper', null)));
    if (on) {
      if (id !== null) list.push(el('span', { className: 'worn' }, icon('check'), open === DRIVER ? 'Driving your car' : open === SCENE ? 'Up now' : open === LOOKS ? 'You have this on' : 'On your car'));
    } else list.push(button(open === DRIVER ? 'Let them drive' : open !== SCENE ? 'Put it on' : id === NONE ? 'Take it down' : 'Put it up', putOn, { className: 'key main' }));
    return list;
  }
  // Friends driving with you get it now; the others get it in the mail.
  function givers(id) {
    const here = state.convoy.people;
    const away = state.visible ? state.pals.list.filter((p) => !here.some((c) => c.id === p.id)) : [];
    const give = (text, send) => button(text, () => {
      giving = false;
      send();
      render();
    }, { className: 'key' });
    const box = el('div', { className: 'giving box' }, ...here.map((p) => give(`Give one to ${p.name}`, () => garage.gift(id, p.id))), ...away.map((p) => give(`Mail one to ${p.name}`, () => garage.mailPart(id, p.id))));
    if (!here.length && !away.length) box.append(el('p', { textContent: state.pals.list.length && !state.visible ? 'Mail is off. Turn on "Let friends see and join me" in the settings.' : 'Drive with a friend first. Then you can give them spares any time.' }), button('Open friends', () => garage.menu(), { className: 'key' }));
    return box;
  }

  // ---------- outfits ----------
  function outfitForm() {
    const name = el('input', { className: 'field', maxLength: 20, autocomplete: 'off', spellcheck: false, placeholder: 'Name this outfit' });
    name.setAttribute('aria-label', 'Name for this outfit');
    const form = el('form', { id: 'outfitForm' }, name, el('button', { className: 'key main', textContent: 'Save what I have on' }));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const called = name.value.trim();
      if (state.outfits.length >= state.maxOutfits && !state.outfits.some((o) => o.name.toLowerCase() === called.toLowerCase())) {
        return say(`You can keep ${state.maxOutfits}. Delete one first, or use its name to replace it.`);
      }
      picked = null;
      name.value = '';
      return garage.outfit('save', called);
    });
    return form;
  }
  // A little photo of the car in that outfit. Each takes a moment, so they're taken one at a time.
  const photos = new Map();
  const toTake = [];
  function photo(lookOf) {
    const key = JSON.stringify(Items.cleanLook(lookOf));
    if (!photos.has(key)) {
      const c = Object.assign(document.createElement('canvas'), { width: 224, height: 136 });
      photos.set(key, c);
      toTake.push([c, lookOf]);
    }
    const c = photos.get(key);
    if (!c.isConnected) return c;
    const copy = Object.assign(document.createElement('canvas'), { width: c.width, height: c.height }); // two outfits that are the same
    copy.getContext('2d').drawImage(c, 0, 0);
    return copy;
  }
  function takePhoto(c, lookOf) {
    const shot = new Car(world, lookOf).picture();
    // The picture has room around it for moves; only the car is wanted here.
    const { width: w, height: h } = shot;
    const data = shot.getContext('2d').getImageData(0, 0, w, h).data;
    let [l, t, r, b] = [w, h, 0, 0];
    for (let i = 0; i < w * h; i++) {
      if (data[i * 4 + 3] < 60) continue;
      [l, r] = [Math.min(l, i % w), Math.max(r, (i % w) + 1)];
      [t, b] = [Math.min(t, Math.floor(i / w)), Math.max(b, Math.floor(i / w) + 1)];
    }
    const g = c.getContext('2d');
    const fit = Math.min(c.width / (r - l), c.height / (b - t));
    g.imageSmoothingEnabled = !!shot.k && shot.k > 1;
    g.imageSmoothingQuality = 'high';
    g.drawImage(shot, l, t, r - l, b - t, (c.width - (r - l) * fit) / 2, c.height - (b - t) * fit, (r - l) * fit, (b - t) * fit);
  }

  // ---------- what a car has been through ----------
  const PINS = {
    miles1: ['#c9834a', '..k..', '.kkk.', 'kkkkk', '.kkk.', '..k..'],
    miles2: ['#c3c9d8', '..k..', '.kkk.', 'kkkkk', '.kkk.', '..k..'],
    miles3: ['#ffd23f', '..k..', '.kkk.', 'kkkkk', '.kkk.', '..k..'],
    miles4: ['#59e3ff', 'k.k.k', 'kkkkk', 'kkkkk', '.kkk.', '..k..'],
    wins: ['#ffffff', 'k.k.k', '.k.k.', 'k.k.k', '.k.k.', 'k.k.k'],
    hop: ['#8df0a8', '..k..', '.kkk.', 'k.k.k', '..k..', '..k..'],
    hats: ['#ffb3a8', '.kkk.', '.kkk.', '.kkk.', 'kkkkk', '.....'],
    trips: ['#8fd0ec', '.kkk.', 'kk.kk', '.kkk.', '..k..', '..k..'],
  };
  function pin(b, got) {
    const [color, ...art] = PINS[b.id];
    const c = Sprites.canvas(11, 11);
    const px = Sprites.tools.painter(c);
    [[3, 7], [2, 8], [1, 9], [1, 9], [1, 9], [1, 9], [1, 9], [2, 8], [3, 7]].forEach(([l, r], y) => px(got ? color : '#8a869b', l, y + 1, r - l + 1));
    Sprites.tools.outlineAround(c);
    const g = c.getContext('2d');
    g.globalAlpha = got ? 1 : 0.35;
    g.drawImage(Sprites.rows(...art), 3, 3);
    c.title = `${b.name}: ${b.what}${got ? '' : ' (not yet)'}`;
    return attrs(c, { role: 'img', 'aria-label': c.title });
  }
  const pinsOf = (car) => History.BADGES.map((b) => pin(b, History.earned(car).includes(b)));
  function lineOf(car) {
    const some = (n, one, more) => (n ? [`${n.toLocaleString('en-US')} ${n === 1 ? one : more}`] : []);
    return [car.miles ? `${car.miles < 100 ? car.miles.toFixed(1) : many(car.miles)} miles` : 'No miles yet', ...some(car.wins, 'race won', 'races won'), ...(car.hop ? [`${car.hop} in Frog Hop`] : []), ...some(car.hats, 'hat stolen', 'hats stolen'), ...some(car.trips, 'road trip', 'road trips')].join(', ');
  }
  function nextBadge(car) {
    const got = History.earned(car);
    return History.BADGES.filter((b) => !got.includes(b)).sort((a, b) => car[b.count] / b.goal - car[a.count] / a.goal)[0];
  }

  // The name over the big car.
  function renderPlate() {
    const on = trying();
    const { body } = on;
    const testing = !sameLook(on, state.look);
    const record = History.of(state.cars, body);
    const line = testing ? `Trying on ${open === SCENE ? (picked === NONE ? 'no background' : `the ${Items.ITEMS[picked].name} background`) : open === DRIVER ? `the ${aboutDriver(picked).name.toLowerCase()}` : open === LOOKS ? state.outfits[picked].name : Items.ITEMS[picked].name}` : lineOf(record);
    $('carName').textContent = Items.ITEMS[body].name;
    $('carLine').textContent = line;
    $('carLine').classList.toggle('trying', testing);
    $('pins').hidden = testing;
    draw('pins', [body, History.earned(record).map((b) => b.id)], () => $('pins').replaceChildren(...pinsOf(record)));
  }

  // ---------- collection ----------
  function renderCollection() {
    const { owned } = state;
    const mine = REAL.filter((i) => has(i.id));
    draw('odds', [mine.length], () => {
      $('foundTitle').textContent = `Parts found: ${mine.length} of ${REAL.length}`;
      const chance = Items.odds();
      $('odds').replaceChildren(...Object.keys(Items.RARITY).filter((r) => r !== 'starter').map((r) => {
        const [all, got] = [REAL, mine].map((list) => list.filter((i) => i.rarity === r).length);
        return paint(el('li', { className: 'box' }, el('div', {}, el('span', { className: 'tag', textContent: Items.RARITY[r].name }), `${got} of ${all}`), el('progress', { max: all, value: got }), el('small', { textContent: chance[r] ? `${+chance[r].toFixed(1)}% of crates` : 'From visiting friends' })), r);
      }));
      const oneIn = (r) => `1 in ${Math.round(100 / chance[r])}`;
      $('luck').textContent = `That's an epic about ${oneIn('epic')} crates and a legendary about ${oneIn('legendary')}. After ${Items.LUCKY_AFTER} in a row without either, the next one is sure to have one. They only come from crates and prizes, not trades.`;
      $('season').hidden = !season;
      if (season) {
        const its = REAL.filter((i) => i.season === season.id);
        $('season').replaceChildren(el('b', { textContent: `${season.name}: ${its.filter((i) => has(i.id)).length} of ${its.length} found` }), el('p', { textContent: `Drive every day until ${season.until} for a present. Crates have holiday parts too. What you find is yours to keep.` }));
      }
    });
    draw('sets', REAL.filter((i) => i.style && has(i.id)).map((i) => i.id), () => {
      const sets = Items.STYLES.map((s) => ({ ...s, ...Items.setProgress(owned, s.id) }));
      $('setTitle').textContent = `Art style sets: ${sets.filter((s) => s.done).length} of ${sets.length} finished`;
      $('sets').replaceChildren(...sets.sort((a, b) => b.have.length - a.have.length).map((s) => {
        const bodies = s.bodies.map((b) => `body.${b}`);
        const best = bodies.find(has) || bodies[0];
        const view = attrs(el('button', { className: 'pic', title: `${s.name} backgrounds` }, scenePic(best)), { 'aria-label': `${s.name} backgrounds` });
        view.addEventListener('click', () => openTab(SCENE, { pick: best }));
        const pieces = Items.SLOTS.map(({ id: slot }) => {
          const its = slot === 'body' ? best : ALL.find((i) => i.style === s.id && i.slot === slot).id;
          const got = has(its);
          const b = el('button', { className: got ? '' : 'no', title: slot === 'body' && !got ? 'Any of its 8 bodies, not found yet' : `${Items.ITEMS[its].name}${got ? '' : ', not found yet'}` }, pic(its));
          b.setAttribute('aria-label', b.title);
          b.addEventListener('click', () => openTab(slot, { pick: its }));
          return b;
        });
        return el('li', { className: `box ${s.done ? 'done' : ''}` }, view, el('h3', {}, s.name, el('small', { textContent: s.done ? 'Finished' : `${s.have.length} of ${s.total}` })), el('div', {}, ...pieces));
      }));
    });
    const worn = Items.combosFor(state.look);
    draw('combos', [state.combos, worn, Items.COMBOS.map((c) => c.parts.map(has))], () => {
      $('comboTitle').textContent = `Combos: ${state.combos.length} of ${Items.COMBOS.length} found`;
      const rank = (c) => (state.combos.includes(c.id) ? 0 : c.parts.some(has) ? 1 : 2);
      $('combos').replaceChildren(...[...Items.COMBOS].sort((a, b) => rank(a) - rank(b)).map((c) => {
        const found = !rank(c);
        // Owning one of the parts earns half a hint.
        const known = found ? c.parts : [c.parts.find(has)];
        const two = el('span', { className: 'two' }, ...[0, 1].map((i) => (known[i] ? pic(known[i]) : el('i', { textContent: '?' }))));
        const text = found ? el('div', {}, el('b', { textContent: c.name }), el('div', { textContent: c.note })) : el('div', { textContent: known[0] ? `${Items.ITEMS[known[0]].name} and what?` : 'Not found yet' });
        return el('li', { className: `box ${worn.includes(c.id) ? 'on' : found ? '' : 'unknown'}` }, two, text);
      }));
    });
    draw('emotes', state.emotes, () => {
      const faces = Object.values(EmoteList.EMOTES);
      const got = faces.filter((e) => EmoteList.has(state.emotes, e.id));
      $('emoteTitle').textContent = `Emotes: ${got.length} of ${faces.length} found`;
      $('emoteWall').replaceChildren(...faces.map((e) => {
        const mineToo = got.includes(e);
        const b = el('button', { className: 'key', title: mineToo ? e.name : `${Items.RARITY[e.rarity].name}, not found yet`, disabled: !mineToo }, pic(`emote.${e.id}`));
        b.addEventListener('click', () => garage.emote(e.id));
        return attrs(b, { 'aria-label': b.title });
      }));
    });
  }

  // ---------- records ----------
  function renderRecords() {
    const goals = Goals.GOALS.map((g) => ({ ...g, at: Goals.progress(state, g), done: !!state.goals[g.id] }));
    draw('goals', goals.map((g) => [g.at, g.done]), () => {
      const done = goals.filter((g) => g.done);
      $('goalTitle').textContent = `Achievements: ${done.length} of ${goals.length}`;
      // The ones closest to done come first.
      const next = goals.filter((g) => !g.done).sort((a, b) => b.at / b.goal - a.at / a.goal);
      $('goals').replaceChildren(...[...next, ...done].map((g) => {
        const li = el('li', { className: `box ${g.done ? 'done' : ''}` }, el('b', {}, g.name, el('span', { textContent: g.done ? 'Done' : `${many(g.at)} of ${many(g.goal)}` })), el('div', { textContent: `${g.what}.${g.done ? '' : g.prize === 'rare' ? ' Prize: a crate with a rare or better' : ' Prize: a crate'}` }));
        if (!g.done) li.append(el('progress', { max: g.goal, value: g.at }));
        return li;
      }));
    });
    const others = Object.values(state.scores);
    const { hopBest, raceBest } = state.stats;
    draw('scores', [others, hopBest, raceBest], () => {
      const all = [{ name: 'You', you: true, hop: hopBest, race: raceBest }, ...others].sort((a, b) => b.hop - a.hop || (a.race || 1e9) - (b.race || 1e9));
      $('scoreRows').replaceChildren(...all.map((s) => el('tr', { className: s.you ? 'you' : '' }, el('td', { textContent: s.name }), el('td', { textContent: s.hop || '-' }), el('td', { textContent: s.race ? `${(s.race / 1000).toFixed(2)} s` : '-' }))));
      $('scoreNote').textContent = others.length ? "Play a game alone and your friends' bests are there to beat." : 'Friends you drive with show up here too.';
    });
    const now = state.look.body;
    const list = Object.entries(state.cars).filter(([id, c]) => Items.ITEMS[id] && c.miles >= 1).sort((a, b) => b[1].miles - a[1].miles).slice(0, 8);
    draw('cars', [now, nextBadge(History.of(state.cars, now)), list.map(([id, c]) => [id, lineOf({ ...c, miles: Math.floor(c.miles) }), History.earned(c).length])], () => {
      const next = nextBadge(History.of(state.cars, now));
      $('nextBadge').textContent = `${Items.ITEMS[now].name}: ${next ? `next badge is ${next.name}. ${next.what}.` : 'it has every badge there is.'}`;
      $('cars').replaceChildren(...list.map(([id, c]) => el('li', { className: 'box' }, pic(id), el('div', {}, el('b', { textContent: Items.ITEMS[id].name }), el('small', { textContent: lineOf({ ...c, miles: Math.floor(c.miles) }) }), el('div', { className: 'pins' }, ...pinsOf(c))))));
    });
  }

  // ---------- everything ----------
  function renderTop() {
    const left = Math.max(0, state.nextDrop - state.miles);
    $('nextText').textContent = `Next crate in ${left.toFixed(1)} miles`;
    $('next').value = 1 - Math.min(1, left / state.dropEvery);
    const enough = state.extras >= state.tradeCost;
    $('trade').disabled = !enough;
    $('tradeText').textContent = enough ? `Trade ${state.tradeCost} spares` : `${state.extras} of ${state.tradeCost} spares to trade`;
    $('trade').title = `${state.tradeCost} spares get you a new part, up to rare. You have ${state.extras}.`;
    $('trade3').hidden = state.extras < state.tradeCost * 3;
    $('trade3').textContent = `Trade ${state.tradeCost * 3} for 3`;
    $('trade3').title = `Three trades at once: ${state.tradeCost * 3} spares for 3 new parts.`;
  }
  function render() {
    if (open === LOOKS && picked !== null && !state.outfits[picked]) picked = null;
    renderTop();
    if (page === 'collection') return renderCollection();
    if (page === 'records') return renderRecords();
    renderSlots();
    renderParts();
    renderInfo();
    renderPlate();
    renderSign();
    const on = trying();
    if (!sameLook(on, car.look)) {
      car.setLook(on);
      awake = 60;
    }
    return undefined;
  }

  // ---------- the room ----------
  // One block here is three pixels on screen. Only drawn again when the window changes size.
  const picture = (name) => Object.assign(new Image(), { src: `../assets/pics/${name}.webp` });
  const bricks = picture('shop.wall');
  // What hangs flat on the side walls: how far down it starts and ends, and how far along the wall, from the corner to you.
  const HUNG = [
    { art: picture('sign.tires'), from: 0.06, to: 0.34, near: [0.12, 0.88], board: true },
    { art: picture('shop.hose'), from: 0.43, to: 0.55, near: [0.2, 0.86] },
    { art: picture('sign.open'), from: 0.07, to: 0.34, near: [0.12, 0.88], right: true, neon: true, board: true },
    { art: picture('sign.oil'), from: 0.41, to: 0.5, near: [0.14, 0.86], right: true },
    { art: picture('shop.extinguisher'), from: 0.58, to: 0.68, near: [0.34, 0.74], right: true },
  ];
  function drawRoom() {
    const { clientWidth, clientHeight } = $('car');
    if (!clientWidth || !bricks.complete || HUNG.some((h) => !h.art.complete)) return;
    const style = getComputedStyle($('car'));
    const [D, C, F] = ['--side', '--ceiling', '--floor'].map((name) => Math.round(parseFloat(style.getPropertyValue(name)) / 3));
    const [W, H] = [Math.ceil(clientWidth / 3), Math.ceil(clientHeight / 3)];
    const c = $('room');
    if (c.width === W && c.height === H && c.dataset.side === String(D)) return;
    Object.assign(c, { width: W, height: H }).dataset.side = D;
    Object.assign(c.style, { width: `${W * 3}px`, height: `${H * 3}px` });
    const g = c.getContext('2d');
    const box = (color, x, y, w, h) => {
      g.fillStyle = color;
      g.fillRect(x, y, w, h);
    };
    const [mid, floor] = [W / 2, H - F];
    // How far something on the back wall has moved out by the time it reaches you: 0 at the back, 1 at the front.
    const out = (x, t) => mid + (x - mid) * (1 + (t * D) / (mid - D));

    // The back wall, darker toward its corners.
    g.save();
    g.beginPath();
    g.rect(D, C, W - 2 * D, floor - C);
    g.clip();
    for (let y = C; y < floor; y += bricks.height) for (let x = D; x < W - D; x += bricks.width) g.drawImage(bricks, x, y);
    g.restore();
    const tall = floor - C;
    box('#b8282b', D, C + Math.round(tall * 0.012), W - 2 * D, Math.round(tall * 0.012));
    box('#f7e6b5', D, C + Math.round(tall * 0.024), W - 2 * D, Math.round(tall * 0.008));
    const [y1, y2, y3] = [0.9, 0.922, 0.944].map((k) => C + Math.round(tall * k));
    for (let x = D, n = 0; x < W - D; x += 6, n += 1) {
      const w = Math.min(6, W - D - x);
      box(n % 2 ? '#24313a' : '#f7e6b5', x, y1, w, y2 - y1);
      box(n % 2 ? '#f7e6b5' : '#24313a', x, y2, w, y3 - y2);
    }
    for (const [n, dark] of [[2, 0.22], [5, 0.12], [9, 0.08]]) {
      const shade = `rgba(12, 40, 48, ${dark})`;
      box(shade, D, C, n, floor - C);
      box(shade, W - D - n, C, n, floor - C);
      box(shade, D, C, W - 2 * D, n);
      box(shade, D, floor - n, W - 2 * D, n);
    }

    // The ceiling: boards running away from you, and beams across them.
    for (let y = 0; y < C; y++) {
      const t = 1 - y / C;
      const edge = Math.round(D * (1 - t));
      box('#1b4c50', edge, y, W - 2 * edge, 1);
      for (let x = D; x <= W - D; x += 13) box('#143c40', Math.round(out(x, t)), y, 1, 1);
    }
    for (const [y, h] of [[0, 3], [Math.round(C * 0.52), 2], [Math.round(C * 0.85), 1]]) {
      const edge = Math.round((D * y) / C);
      box('#143c40', edge, y, W - 2 * edge, h);
      box('#0f2f34', edge, y + h, W - 2 * edge, 1);
    }
    // Two strip lights.
    for (const at of clientWidth > 1080 ? [0.46] : [0.5, 0.76]) {
      const x = D + (W - 2 * D) * at;
      for (let y = 5; y < C - 3; y++) {
        const t = 1 - y / C;
        const [l, r] = [out(x, t), out(x + 24, t)].map(Math.round);
        box('#24313a', l - 1, y, r - l + 2, 1);
        box(y === 5 || y === C - 4 ? '#c0cbdc' : '#fff8dc', l, y, r - l, 1);
      }
    }

    // The floor: slabs, more of them the further back you look.
    for (let y = floor; y < H; y++) {
      const t = (y - floor) / F;
      const edge = Math.round(D * (1 - t));
      box(t < 0.12 ? '#5d6670' : t < 0.4 ? '#6d7781' : '#78828c', edge, y, W - 2 * edge, 1);
      for (let x = D + 20; x < W - D; x += 44) box('#59626c', Math.round(out(x, t)), y, 1, 1);
    }
    for (const t of [0.28, 0.66]) box('#59626c', Math.round(D * (1 - t)), floor + Math.round(F * t), W - 2 * Math.round(D * (1 - t)), 1);
    box('#1a5d5a', D, floor - 2, W - 2 * D, 2); // a skirting of darker tile
    box('#24313a', D, floor, W - 2 * D, 1);

    // The side walls. The same tiles, squeezed, and the left one gets less light.
    const joints = [0.18, 0.4, 0.68, 1].map((k) => Math.round(D * k));
    for (const right of [false, true]) {
      const [tile, hi, grout] = right ? ['#1f6f6b', '#2c857f', '#134a48'] : ['#1a5c5a', '#237370', '#103f3f'];
      for (let i = 0; i < D; i++) { // i counts from the corner toward you
        const x = right ? W - D + i : D - 1 - i;
        const t = (i + 1) / D;
        const [top, bottom] = [C * (1 - t), floor + F * t];
        box(tile, x, Math.round(top), 1, Math.round(bottom - top));
        const size = ((bottom - top) / (floor - C)) * 16;
        for (let y = top; y < bottom; y += size) {
          box(grout, x, Math.round(y), 1, 1);
          box(hi, x, Math.round(y) + 1, 1, 1);
        }
        // The painted stripe and the checkers go all the way round, which is what makes the walls lean.
        const tall = bottom - top;
        const band = (color, from, to) => box(color, x, Math.round(top + tall * from), 1, Math.round(tall * (to - from)));
        band(right ? '#a92429' : '#8f1d25', 0.012, 0.024);
        band(right ? '#e0cf9c' : '#c4b484', 0.024, 0.032);
        const dark = joints.filter((j) => j <= i).length % 2;
        band(dark ? '#24313a' : right ? '#e0cf9c' : '#c4b484', 0.9, 0.922);
        band(dark ? (right ? '#e0cf9c' : '#c4b484') : '#24313a', 0.922, 0.944);
        if (joints.includes(i + 1)) box(grout, x, Math.round(top), 1, Math.round(bottom - top));
        box('#24313a', x, Math.round(top), 1, 1);
        box('#24313a', x, Math.round(bottom) - 1, 1, 1);
      }
      box('#17524f', right ? W - D : D - 1, C, 1, floor - C);
    }

    // Everything on them leans the way the tiles do: squeezed from the side, and taller the closer it gets.
    const lit = $('neon');
    Object.assign(lit, { width: W, height: H });
    Object.assign(lit.style, { width: c.style.width, height: c.style.height });
    for (const { art, from, to, near, right, neon, board } of D < 14 ? [] : HUNG) {
      const on = neon ? lit.getContext('2d') : g;
      on.imageSmoothingEnabled = false;
      const [first, last] = near.map((k) => Math.round(k * D));
      const along = (i) => (i / D) ** 0.8; // the far end looks more squeezed than the near one
      for (let i = first; i <= last; i++) {
        const x = right ? W - D + i : D - 1 - i;
        const t = (i + 1) / D;
        const [top, bottom] = [C * (1 - t), floor + F * t];
        const [y, end] = [from, to].map((v) => Math.round(top + (bottom - top) * v));
        const k = (along(i + 0.5) - along(first)) / (along(last + 1) - along(first));
        const sx = Math.min(art.width - 1, Math.floor((right ? k : 1 - k) * art.width));
        g.fillStyle = 'rgba(8, 24, 30, 0.45)'; // its shadow, just below it
        if (board) g.fillRect(x, y + 2, 1, end - y);
        on.drawImage(art, sx, 0, 1, art.height, x, y, 1, end - y);
      }
      if (!neon) continue;
      // The wall around it is pink.
      on.globalCompositeOperation = 'destination-over';
      for (let i = 0; i < D; i++) {
        const t = (i + 1) / D;
        const [top, bottom] = [C * (1 - t), floor + F * t];
        for (const [more, alpha] of [[0.012, 0.16], [0.03, 0.12], [0.055, 0.08]]) {
          on.fillStyle = `rgba(255, 90, 140, ${alpha})`;
          const y = Math.round(top + (bottom - top) * (from - more));
          on.fillRect(W - D + i, y, 1, Math.round(top + (bottom - top) * (to + more)) - y);
        }
      }
    }
  }
  for (const art of [bricks, ...HUNG.map((h) => h.art)]) art.addEventListener('load', drawRoom);
  new ResizeObserver(drawRoom).observe($('car'));

  // ---------- the sign over the door ----------
  // Painted here, because it says whatever you want it to. The letters get smaller until they fit.
  const lettering = document.fonts.load("19px 'Shop Sign'", 'GARAGE');
  function paintSign(text, flash = -1) {
    const room = Math.floor(($('stageBox').clientWidth - 6) / 2) - 18;
    const rough = document.createElement('canvas');
    const t = rough.getContext('2d', { willReadFrequently: true });
    let size = 19;
    const font = () => (t.font = `${size}px 'Shop Sign'`);
    for (font(); size > 9 && t.measureText(text).width > room; font()) size -= 1;
    Object.assign(rough, { width: Math.ceil(t.measureText(text).width) + 8, height: 30 });
    font();
    t.fillText(text, 4, 24);
    const { data, width } = t.getImageData(0, 0, rough.width, 30);
    const on = (x, y) => data[(y * width + x) * 4 + 3] > 120;
    let [l, r] = [width, 0];
    for (let y = 0; y < 30; y++) for (let x = 0; x < width; x++) if (on(x, y)) [l, r] = [Math.min(l, x), Math.max(r, x + 1)];
    if (r <= l) return;
    const c = $('shopSign');
    const [w, h] = [r - l + 18, 25]; // always the same height, so the letters sit in the middle of it
    Object.assign(c, { width: w, height: h });
    const g = c.getContext('2d');
    const box = (color, x, y, bw = 1, bh = 1) => {
      g.fillStyle = color;
      g.fillRect(x, y, bw, bh);
    };
    for (const [color, i] of [['#24313a', 0], ['#b8282b', 1]]) {
      box(color, i + 2, i, w - 2 * i - 4, h - 2 * i);
      box(color, i + 1, i + 1, w - 2 * i - 2, h - 2 * i - 2);
      box(color, i, i + 2, w - 2 * i, h - 2 * i - 4);
    }
    // Bulbs all the way round. Two are out, unless it's showing off.
    const bulbs = [];
    for (let x = 4; x < w - 4; x += 5) bulbs.push([x, 2], [x, h - 4]);
    for (let y = 7; y < h - 6; y += 5) bulbs.push([2, y], [w - 4, y]);
    bulbs.forEach(([x, y], i) => {
      const lit = flash < 0 ? i !== 6 && i !== 17 : ((x + y) / 5 + flash) % 2 < 1;
      box(lit ? '#ffc83d' : '#6b3b26', x, y, 2, 2);
      if (lit) box('#fff8dc', x, y);
    });
    const tall = Math.round(size * 0.72);
    const down = Math.round((h - tall) / 2) + tall - 24;
    for (const [color, off] of [['#6d1420', 1], ['#fff3c9', 0]]) {
      for (let y = 0; y < 30; y++) for (let x = l; x < r; x++) if (on(x, y)) box(color, x - l + 9 + off, y + down + off);
    }
  }
  let signSays = '';
  function renderSign() {
    const typing = !$('shopForm').hidden;
    const text = (typing ? Items.cleanSign($('shopName').value) : state.shopName) || 'GARAGE';
    const key = `${text}${$('stageBox').clientWidth}`;
    if (key === signSays) return;
    signSays = key;
    $('shop').setAttribute('aria-label', `The sign says ${text}. Change it`);
    lettering.then(() => key === signSays && paintSign(text));
  }
  let flashing = null;
  function showOffSign() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let n = 0;
    clearInterval(flashing);
    flashing = setInterval(() => {
      n += 1;
      if (n > 14) clearInterval(flashing);
      paintSign(state.shopName || 'GARAGE', n > 14 ? -1 : n);
    }, 110);
  }
  function askSign(open) {
    if ($('shopForm').hidden === !open) return;
    $('shopForm').hidden = !open;
    $('shop').setAttribute('aria-expanded', open);
    if (open) {
      $('shopName').value = state.shopName;
      $('shopBack').hidden = !state.shopName;
      $('shopName').focus();
      $('shopName').select();
    }
    renderSign();
  }
  function nameShop(text) {
    state.shopName = Items.cleanSign(text); // so it doesn't flicker back while the app hears about it
    garage.shopName(text);
    keeper.glad = performance.now() + 1500;
    askSign(false);
    showOffSign();
    $('shop').focus({ preventScroll: true });
  }
  $('shopName').maxLength = Items.SIGN_LONGEST;
  $('shop').addEventListener('click', () => askSign($('shopForm').hidden));
  $('shopName').addEventListener('input', renderSign);
  $('shopBack').addEventListener('click', () => nameShop(''));
  $('shopForm').addEventListener('submit', (e) => {
    e.preventDefault();
    nameShop($('shopName').value);
  });

  // ---------- the big car ----------
  const world = new World($('stage'));
  const car = new Car(world);
  let queued = null; // a signature move to play next
  let awake = 60; // frames still to draw while the window isn't being used
  let dashes = 0;
  const BELT = 27; // how high the treadmill is
  function fit() {
    const { clientWidth: w, clientHeight: h } = $('stageBox');
    if (!w || !h) return;
    world.S = h > 440 && w > 390 ? 5 : h > 230 && w > 350 ? 4 : 3;
    world.resize();
    awake = Math.max(awake, 2);
    if (state) renderSign();
  }
  // It has to go somewhere, and the garage doesn't.
  function treadmill(g, dpr) {
    const b = Math.round(3 * dpr); // one block
    const ground = world.cv.height - Math.round(6 * dpr);
    const half = Math.min(world.W / 2 - 24, car.w / 2 + 24);
    const [l, r] = [world.W / 2 - half, world.W / 2 + half].map((x) => Math.round((x * dpr) / b) * b);
    const top = world.cv.height - Math.round(BELT * dpr);
    const box = (color, x, y, w, h) => {
      g.fillStyle = color;
      g.fillRect(x, y, w, h);
    };
    box('rgba(20, 22, 34, 0.35)', l - b, ground - b, r - l + 2 * b, 2 * b);
    for (const x of [l + 3 * b, r - 6 * b]) box('#24313a', x, top + 3 * b, 3 * b, ground - top - 3 * b);
    box('#24313a', l, top - b, r - l, 6 * b);
    box('#24313a', l - b, top, r - l + 2 * b, 4 * b);
    box('#5a6988', l, top, r - l, b);
    box('#3a4466', l, top + b, r - l, 2 * b);
    // The treads go by on top and come back underneath.
    const step = Math.round((dashes * dpr) / b) * b;
    for (let x = l + 8 * b - step; x < r; x += 8 * b) if (x >= l) box('#8b9bb4', x, top, 2 * b, b);
    box('#ffc83d', l + 2 * b, top + 2 * b, r - l - 4 * b, b);
    for (const x of [l, r - 3 * b]) {
      box('#8b9bb4', x, top + b, 3 * b, 2 * b);
      box('#24313a', x + (Math.floor(dashes / 6) % 2 ? 0 : 2) * b, top + b, b, b);
    }
  }

  // ---------- the one behind the counter ----------
  // It's whoever drives your car. They watch the mouse, like it when you put something on, and nod off without company.
  const keeper = { look: 0, moved: 0, glad: 0, no: 0, drawn: '' };
  const furs = {};
  function furOf(who) { // the color there's most of
    const { img } = Drivers.pixel(who, 0, 'ok');
    const { data } = img.getContext('2d').getImageData(0, 0, img.width, img.height);
    const seen = {};
    for (let i = 0; i < data.length; i += 4) {
      const c = `rgb(${data[i]}, ${data[i + 1]}, ${data[i + 2]})`;
      if (data[i + 3] > 200) seen[c] = (seen[c] || 0) + 1;
    }
    return Object.keys(seen).sort((x, y) => seen[y] - seen[x])[0];
  }
  function drawKeeper(now) {
    const who = state.look.driver;
    const idle = now - keeper.moved > 45000;
    const glad = now < keeper.glad;
    const no = now < keeper.no;
    const mood = idle || now % 4300 < 140 ? 'blink' : 'ok';
    const eyes = no ? (Math.floor(now / 170) % 2 ? 1 : -1) : keeper.look;
    const up = glad ? (Math.floor(now / 130) % 2 ? 2 : 0) : idle ? -1 : Math.floor(now / 1300) % 2;
    const z = idle ? Math.floor(now / 700) % 4 : -1;
    const key = [who, mood, eyes, up, z].join();
    if (key === keeper.drawn) return;
    keeper.drawn = key;
    const g = $('keeper').getContext('2d');
    const box = (color, x, y, w, h) => {
      g.fillStyle = color;
      g.fillRect(x, y, w, h);
    };
    g.clearRect(0, 0, 24, 24);
    const { img } = Drivers.edged(who, eyes, mood);
    const fur = (furs[who] = furs[who] || furOf(who));
    const chest = 15 - up;
    box('#24313a', 5, chest, 14, 10);
    box('#24313a', 4, chest + 1, 16, 9);
    box('#fff3c9', 5, chest + 1, 14, 8); // shirt
    box('#2f5fa0', 7, chest + 1, 2, 3); // overalls
    box('#2f5fa0', 15, chest + 1, 2, 3);
    box('#2f5fa0', 7, chest + 4, 10, 5);
    box('#ffc83d', 7, chest + 3, 1, 1);
    box('#ffc83d', 16, chest + 3, 1, 1);
    box('#cc2d30', 10, chest + 5, 4, 2); // name patch
    g.drawImage(img, 12 - Math.floor(img.width / 2), chest + 2 - img.height);
    for (const x of [2, 17]) { // hands on the counter, or in the air
      const y = glad ? chest - 1 : 19;
      box('#24313a', x, y, 5, 4);
      box(fur, x + 1, y + 1, 3, 2);
    }
    for (let i = 0; i < z; i++) {
      const [x, y] = [18 + i * 2, 7 - i * 3];
      box('#fff3c9', x, y, 3, 1);
      box('#fff3c9', x + 1, y + 1, 1, 1);
      box('#fff3c9', x, y + 2, 3, 1);
    }
  }

  function animate() {
    const dt = 1 / 30;
    if (queued && Items.worn(car.look).includes(queued)) {
      car.move = car.pose = null;
      car.startMove(queued);
      queued = null;
    }
    // Speeds up and eases off, so parts that react to speed get a turn.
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
    dashes = (dashes + car.v * dt) % 24;
    world.clear();
    const { g, dpr } = world;
    treadmill(g, dpr);
    g.save();
    g.translate(0, -Math.round(BELT * dpr));
    car.drawSet();
    world.drawBits(false);
    car.draw();
    world.drawBits(true);
    g.restore();
  }

  // ---------- wiring ----------
  let noticeTimer = null;
  function say(text) {
    $('notice').textContent = text;
    $('notice').classList.add('show');
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => $('notice').classList.remove('show'), 4500);
  }
  garage.onNotice(say);
  const swap = Swap({
    state: () => state,
    pieces: (style) => Items.SLOTS.map(({ id: slot }) => {
      const its = slot === 'body' ? Items.STYLES.find((s) => s.id === style).bodies.map((b) => `body.${b}`) : [ALL.find((i) => i.style === style && i.slot === slot).id];
      const id = its.find(has);
      return { id: id || its[0], got: !!id };
    }),
    paint, pic, button, listOf,
    wear(id, stay) {
      const { slot } = Items.ITEMS[id];
      keeper.glad = performance.now() + 800;
      garage.equip(slot, id);
      if (!stay) openTab(slot, { pick: id });
    },
    backgrounds: (style) => openTab(SCENE, { pick: Items.STYLES.find((s) => s.id === style).bodies.map((b) => `body.${b}`).find(has) }),
  });
  garage.onTraded(swap);
  garage.onState((s) => {
    state = s;
    render();
  });

  for (const p of PAGES) $(`tab-${p}`).addEventListener('click', () => turnTo(p));
  wireArrows($('pages'), () => PAGES.map((p) => $(`tab-${p}`)));
  $('trade').addEventListener('click', () => garage.trade());
  $('trade3').addEventListener('click', () => garage.trade(true));
  $('menu').addEventListener('click', () => garage.menu());
  $('surprise').addEventListener('click', () => {
    picked = null;
    garage.outfit('surprise');
  });
  $('search').addEventListener('input', () => {
    search = $('search').value;
    $('parts').scrollTop = 0;
    render();
  });

  // One set of listeners for however many tiles there are.
  const under = (e) => e.target.closest('.part');
  $('parts').addEventListener('click', (e) => {
    const b = under(e);
    if (!b) return;
    if (e.detail === 0 && picked === b.dataset.id) putOn();
    else choose(b.dataset.id);
  });
  $('parts').addEventListener('dblclick', (e) => under(e) && putOn());
  $('parts').addEventListener('mouseover', (e) => {
    const b = under(e);
    if (b && !b.contains(e.relatedTarget)) look(b.dataset.id);
  });
  $('parts').addEventListener('mouseout', (e) => under(e) && !under(e).contains(e.relatedTarget) && clearTimeout(looking));
  $('parts').addEventListener('focusin', (e) => under(e) && look(under(e).dataset.id));
  $('parts').addEventListener('keydown', (e) => {
    const b = under(e);
    if (!b || !/^Arrow/.test(e.key)) return;
    e.preventDefault();
    const all = [...$('parts').querySelectorAll('.part')];
    const at = all.indexOf(b);
    const here = b.getBoundingClientRect();
    const middle = here.left + here.width / 2;
    // Up and down go to the closest tile in the next row, which can be in another group.
    function row(step) {
      let best = null;
      for (let i = at + step; all[i]; i += step) {
        const box = all[i].getBoundingClientRect();
        if (Math.abs(box.top - here.top) < 4) continue;
        if (best && Math.abs(box.top - best.top) > 4) break;
        const off = Math.abs(box.left + box.width / 2 - middle);
        if (!best || off < best.off) best = { tile: all[i], top: box.top, off };
      }
      return best && best.tile;
    }
    const next = { ArrowRight: () => all[at + 1], ArrowLeft: () => all[at - 1], ArrowDown: () => row(1), ArrowUp: () => row(-1) }[e.key]();
    if (!next) return;
    b.tabIndex = -1;
    next.tabIndex = 0;
    next.focus();
  });
  window.addEventListener('keydown', (e) => {
    if ($('swap').open || e.key !== 'Escape' || page !== 'car' || !state) return;
    if (!$('shopForm').hidden) {
      askSign(false);
      return void $('shop').focus();
    }
    if (giving) giving = false;
    else if (search) search = $('search').value = '';
    else picked = null;
    render();
  });
  window.addEventListener('mousemove', (e) => {
    keeper.moved = performance.now();
    const box = $('keeper').getBoundingClientRect();
    const off = e.clientX - (box.left + box.width / 2);
    keeper.look = Math.abs(off) < 60 ? 0 : Math.sign(off);
  });
  window.addEventListener('mousedown', (e) => {
    if (!$('shopForm').hidden && !$('shopForm').contains(e.target) && !$('shop').contains(e.target)) askSign(false);
    if (!giving || $('itemActs').contains(e.target)) return;
    giving = false;
    render();
  });

  buildSlots();
  turnTo('car');
  new ResizeObserver(fit).observe($('stageBox'));
  setInterval(() => {
    if (!state || document.hidden || page !== 'car') return;
    if (toTake.length) takePhoto(...toTake.shift());
    // The car stops when you're doing something else.
    if (!document.hasFocus() && awake <= 0) return;
    drawKeeper(performance.now());
    awake -= 1;
    animate();
  }, 1000 / 30);
  garage.ready();
})();
