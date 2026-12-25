// The garage window: put parts on, trade and give away spares, start or join a convoy.
(() => {
  const $ = (id) => document.getElementById(id);
  const el = (tag, props = {}, ...kids) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...kids);
    return node;
  };

  let state = null;
  const season = Items.seasonOn(new Date());
  let picked = null;
  let builtFor = '';
  let emotesShown = -1;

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
  const SCENES = 'scene'; // the last tab: scenery, unlocked by finished sets
  const DRIVER = 'driver'; // who's at the wheel, free to pick
  const NONE = 'none'; // the background tile for no background
  const allScenes = Items.STYLES.flatMap((s) => s.bodies.map((b) => Items.ITEMS[`body.${b}`]));
  const tiles = {};
  const buttons = {};
  const tabs = {};
  const drivers = {};

  function wireTab(tab, id) {
    tab.addEventListener('click', () => {
      open = id;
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
    tabs[id] = tab;
    $('tabs').append(tab);
  }

  function buildWall() {
    for (const slot of Items.SLOTS) {
      const tab = el('button', {}, slot.name, el('small'));
      tab.setAttribute('role', 'tab');
      wireTab(tab, slot.id);
      for (const item of inSlot(slot.id)) {
        const b = el('button', { className: `part ${item.rarity}` }, el('span', { className: 'blank' }), el('b', { textContent: item.name }), el('em', { textContent: Items.RARITY[item.rarity].name }));
        paint(b, item.rarity);
        unpainted.push(item);
        wireTile(b, item.id);
        b.addEventListener('mouseenter', () => look(item.id));
        b.addEventListener('mouseleave', () => clearTimeout(looking));
        b.addEventListener('focus', () => look(item.id));
        buttons[item.id] = b;
      }
    }
    const seat = el('button', {}, 'Drivers', el('small'));
    seat.setAttribute('role', 'tab');
    wireTab(seat, DRIVER);
    for (const d of Items.DRIVERS) {
      const b = el('button', { className: 'part scene' }, copyOf(Drivers.icon(d.id)), el('b', { textContent: d.name }));
      wireTile(b, d.id);
      drivers[d.id] = b;
    }
    const tab = el('button', {}, 'Backgrounds', el('small'));
    tab.setAttribute('role', 'tab');
    wireTab(tab, SCENES);
    const none = el('button', { className: 'part scene' }, el('span', { className: 'blank' }), el('b', { textContent: 'No background' }));
    wireTile(none, NONE);
    tiles.none = none;
    for (const item of allScenes) {
      const b = el('button', { className: 'part scene' }, el('span', { className: 'blank' }), el('b', { textContent: item.name }));
      wireTile(b, item.id);
      tiles[item.id] = b;
    }
    showSlot();
  }

  // There are hundreds of pictures, so the garage opens first and they follow a few at a time, starting
  // with the tab you're looking at. Scenery waits until its tab is open.
  const unpainted = [];
  function paintTiles() {
    if (!state) return;
    if (unpainted.length && open !== SCENES && open !== DRIVER) {
      const until = performance.now() + 12;
      do {
        const here = unpainted.findIndex((i) => i.slot === open);
        const [item] = unpainted.splice(Math.max(0, here), 1);
        buttons[item.id].firstChild.replaceWith(copyOf(Sprites.icon(item.id)));
      } while (unpainted.length && performance.now() < until);
      return;
    }
    if (open !== SCENES) return;
    const next = allScenes.find((i) => !tiles[i.id].done && Items.canUseScene(state.owned, i.id));
    if (!next) return;
    const art = Styles.sceneIcon(next.id, { w: 52, h: 26 });
    if (!art) return;
    tiles[next.id].done = true;
    tiles[next.id].firstChild.replaceWith(copyOf(art));
  }

  // Resting the mouse on a new part takes its tag off. Crossing it on the way somewhere else doesn't.
  let looking = null;
  const kept = new Set(); // seen just now: these stay under "New parts", or the next tile would slide under the mouse
  function look(id) {
    clearTimeout(looking);
    if (!state || !state.fresh.includes(id)) return;
    looking = setTimeout(() => {
      kept.add(id);
      garage.seen(id);
    }, 150);
  }

  function showSlot() {
    kept.clear();
    if (open === DRIVER) {
      $('parts').replaceChildren(...Object.values(drivers));
      $('parts').scrollTop = 0;
      return;
    }
    if (open === SCENES) {
      const groups = Items.STYLES.map((s) => el('section', { className: 'group' }, el('h3', { id: `set-${s.id}` }), el('div', {}, ...s.bodies.map((b) => tiles[`body.${b}`]))));
      $('parts').replaceChildren(el('section', { className: 'group' }, el('div', {}, tiles.none)), ...groups);
      $('parts').scrollTop = 0;
      return;
    }
    listed = null;
    listParts();
    $('parts').scrollTop = 0;
  }

  // Which tiles are up depends on the filter and on what you own.
  let listed = null;
  function listParts() {
    if (!state) return;
    const show = $('show').value;
    const items = inSlot(open).filter((i) => show === 'all' || (show === 'have' ? has(i.id) : show === 'need' ? !has(i.id) : show === 'season' ? season && i.season === season.id : state.fresh.includes(i.id) || kept.has(i.id) || i.id === picked));
    const key = items.map((i) => i.id).join();
    if (key === listed) return;
    listed = key;
    $('parts').replaceChildren(...(items.length ? items.map((i) => buttons[i.id]) : [el('p', { className: 'empty', textContent: { have: 'Nothing found here yet. Keep driving.', need: 'You have every one of these.', new: 'Nothing new here since you last looked.', season: 'No holiday parts of this kind.' }[show] })]));
  }

  // One click picks a tile and tells you about it. A double-click puts it on, like the button at the bottom does.
  // So does pressing Enter a second time.
  function wireTile(b, id) {
    b.addEventListener('click', (e) => {
      if (e.detail === 0 && picked === id) putOn();
      else choose(id);
    });
    b.addEventListener('dblclick', () => {
      choose(id);
      putOn();
    });
  }
  function choose(id) {
    picked = id;
    if (state.fresh.includes(id)) {
      kept.add(id);
      garage.seen(id);
    }
    render();
  }

  const current = () => (open === SCENES ? state.look.scene || NONE : state.look[open]);
  const usable = (id) => (open === DRIVER || id === NONE ? true : open === SCENES ? Items.canUseScene(state.owned, id) : has(id));
  function putOn() {
    if (!picked || picked === current() || !usable(picked)) return;
    if (open === SCENES) return void garage.scene(picked === NONE ? null : picked);
    garage.equip(open, picked);
    if (open === 'horn') garage.honkTest();
    if (open !== DRIVER && Items.isBig(picked)) queued = picked; // try the move out in the bay
  }
  // The button for that, or a word that it's already on.
  function putOnButton() {
    const on = !picked || picked === current();
    if (on) return el('span', { className: 'worn', textContent: open === DRIVER ? 'Driving your car' : open === SCENES ? 'Up now' : 'On your car' });
    const text = open === DRIVER ? 'Let them drive' : open !== SCENES ? 'Put it on' : picked === NONE ? 'Take it down' : 'Put it up';
    const b = el('button', { textContent: text });
    b.addEventListener('click', putOn);
    return b;
  }
  // The buttons are only made again when they'd be different. Otherwise news from the car, which comes all the
  // time, could swap one out in the middle of a click.
  let actsFor = '';
  function sameActs(...what) {
    const key = JSON.stringify([open, picked, current(), ...what]);
    if (key === actsFor) return true;
    actsFor = key;
    $('itemActs').replaceChildren();
    return false;
  }

  function renderWall() {
    for (const [slot, tab] of Object.entries(tabs)) {
      if (slot === SCENES || slot === DRIVER) continue;
      const all = inSlot(slot).filter((i) => i.rarity !== 'starter');
      const fresh = all.some((i) => state.fresh.includes(i.id));
      tab.setAttribute('aria-selected', slot === open);
      tab.tabIndex = slot === open ? 0 : -1;
      tab.querySelector('small').replaceChildren(`${all.filter((i) => has(i.id)).length} of ${all.length}`, ...(fresh ? [' ', el('span', { className: 'new', textContent: 'New' })] : []));
    }
    const usable = allScenes.filter((i) => Items.canUseScene(state.owned, i.id));
    tabs[SCENES].setAttribute('aria-selected', open === SCENES);
    tabs[SCENES].tabIndex = open === SCENES ? 0 : -1;
    tabs[SCENES].querySelector('small').textContent = `${usable.length} of ${allScenes.length}`;
    tabs[DRIVER].setAttribute('aria-selected', open === DRIVER);
    tabs[DRIVER].tabIndex = open === DRIVER ? 0 : -1;
    tabs[DRIVER].querySelector('small').textContent = Items.DRIVERS.find((d) => d.id === state.look.driver).name;
    $('filter').hidden = open === SCENES || open === DRIVER;
    if (open === DRIVER) {
      for (const [id, b] of Object.entries(drivers)) {
        b.classList.toggle('on', state.look.driver === id);
        b.classList.toggle('picked', picked === id);
        b.setAttribute('aria-pressed', state.look.driver === id);
      }
      return;
    }
    if (open === SCENES) return renderScenes();
    listParts();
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

  const slotName = (id) => ({ body: 'a body', wheels: 'the wheels', topper: 'the topper', exhaust: 'the exhaust', horn: 'the horn', trail: 'the trail' }[id]);
  const listOf = (words) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`);
  const missing = (have) => listOf(Items.SLOTS.filter((s) => !have.includes(s.id)).map((s) => slotName(s.id)));

  function renderScenes() {
    for (const style of Items.STYLES) {
      const { have, total, done } = Items.setProgress(state.owned, style.id);
      $(`set-${style.id}`).replaceChildren(el('b', { textContent: style.name }), done ? ' Set complete' : ` ${have.length} of ${total} found. Still missing ${missing(have)}`);
      for (const b of style.bodies) {
        const id = `body.${b}`;
        const can = Items.canUseScene(state.owned, id);
        tiles[id].classList.toggle('missing', !can);
        tiles[id].classList.toggle('on', state.look.scene === id);
        tiles[id].classList.toggle('picked', picked === id);
        tiles[id].setAttribute('aria-pressed', state.look.scene === id);
      }
    }
    tiles.none.classList.toggle('on', !state.look.scene);
    tiles.none.classList.toggle('picked', picked === NONE);
    tiles.none.setAttribute('aria-pressed', !state.look.scene);
  }

  // What stands between you and a background.
  function renderSceneInfo() {
    const id = picked || current();
    if (!sameActs(usable(id)) && usable(id)) $('itemActs').append(putOnButton());
    if (id === NONE) {
      $('itemName').textContent = 'Backgrounds';
      $('itemNote').textContent = 'Finish an art style\'s set to put its scenery behind any car: one body of that style, plus its wheels, topper, exhaust, horn and trail.';
      return;
    }
    const item = Items.ITEMS[id];
    const style = Items.STYLES.find((s) => s.id === item.style);
    const { have, done } = Items.setProgress(state.owned, style.id);
    $('itemName').textContent = item.name;
    if (Items.canUseScene(state.owned, id)) $('itemNote').textContent = 'Works with every car.';
    else if (done) $('itemNote').textContent = `You've finished the ${style.name} set. Find the ${item.name} itself to unlock this one.`;
    else $('itemNote').textContent = `Finish the ${style.name} set to unlock this. Still missing ${missing(have)}.`;
  }

  function renderInfo() {
    const shown = picked || state.look[open];
    renderRecord(open === 'body' && shown);
    if (open === SCENES) return renderSceneInfo();
    if (open === DRIVER) {
      const who = Items.DRIVERS.find((d) => d.id === (picked || state.look.driver));
      $('itemName').textContent = who.name;
      $('itemNote').textContent = who.note;
      if (!sameActs()) $('itemActs').append(putOnButton(), 'They fit in every car.');
      return;
    }
    const item = Items.ITEMS[picked || state.look[open] || state.look.body];
    $('itemName').textContent = item.name;
    const tag = paint(el('em', { textContent: Items.RARITY[item.rarity].name }), item.rarity);
    $('itemNote').replaceChildren(tag, ` ${item.note}`);
    if (item.style) {
      const { have, total, done } = Items.setProgress(state.owned, item.style);
      $('itemNote').append(el('small', { textContent: `${Items.STYLES.find((s) => s.id === item.style).name} set: ${done ? 'complete' : `${have.length} of ${total}`}` }));
    }
    const itsSeason = item.season && Items.SEASONS.find((s) => s.id === item.season);
    if (itsSeason) $('itemNote').append(el('small', { textContent: `${itsSeason.name}: only drops ${itsSeason.when}` }));
    const acts = $('itemActs');
    if (sameActs(item.id, state.owned[item.id], state.convoy.people.map((p) => [p.id, p.name]), state.visible, state.pals.list.map((p) => [p.id, p.name]))) return;
    if (!has(item.id)) {
      acts.append(itsSeason && itsSeason !== season ? `Not found yet. It comes back on ${itsSeason.when.split(' to ')[0]}.` : item.rarity === 'souvenir' ? 'Not found yet. Visit a friend to get one.' : Items.isBig(item.id) ? 'Not found yet. It has its own move when you honk.' : 'Not found yet. Keep driving.');
      return;
    }
    if (picked || state.look[open]) acts.append(putOnButton());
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
      const away = state.visible ? state.pals.list.filter((p) => !state.convoy.people.some((c) => c.id === p.id)).slice(0, 6) : [];
      for (const p of away) {
        const give = el('button', { textContent: `Mail a spare to ${p.name}` });
        give.addEventListener('click', () => garage.sendMail(p.id, { kind: 'gift', item: item.id }));
        acts.append(give);
      }
      if (!state.convoy.people.length && !away.length) acts.append(`${spares(item.id)} spare to trade or give to a friend.`);
    }
  }

  // ---------- friends ----------
  const STATUS = {
    connecting: 'Connecting',
    offline: "Can't connect. Check your internet. Trying again soon.",
    full: 'That convoy is full. It holds 8 cars.',
  };

  let leaving = null; // the friend whose Remove was pressed once
  let writing = null; // the friend you're sending mail to
  let draft = ''; // what you've typed so far
  function renderPals() {
    const { pals, convoy } = state;
    $('visibleRow').hidden = !pals.list.length;
    $('visible').checked = state.visible;
    const key = JSON.stringify([state.mud, pals, convoy.people.map((p) => p.id), leaving, writing, state.visible, state.outbox]);
    if (key === palsShown) return;
    palsShown = key;
    const rows = [...pals.list].sort((a, b) => b.online - a.online || a.name.localeCompare(b.name)).map((p) => {
      const here = convoy.people.some((c) => c.id === p.id);
      const what = here ? 'Here with you' : !p.online ? 'Offline' : p.n > 1 ? `In a convoy of ${p.n}` : 'Out driving';
      const li = el('li', {}, el('span', {}, el('b', { textContent: p.name, className: p.online || here ? 'on' : '' }), what));
      if (p.online && !here) {
        const join = el('button', { textContent: p.n >= 8 ? 'Full' : 'Join', disabled: p.n >= 8 });
        join.setAttribute('aria-label', `Join ${p.name}`);
        join.addEventListener('click', () => {
          join.disabled = true;
          join.textContent = 'Joining';
          garage.joinPal(p.id);
        });
        li.append(join);
      }
      const mail = el('button', { textContent: 'Mail' });
      mail.setAttribute('aria-label', `Send ${p.name} mail`);
      mail.setAttribute('aria-expanded', writing === p.id);
      mail.addEventListener('click', () => {
        writing = writing === p.id ? null : p.id;
        draft = '';
        renderPals();
        const box = document.getElementById('note');
        if (box) box.focus();
      });
      li.append(mail);
      const drop = el('button', { className: 'remove', textContent: leaving === p.id ? 'Really remove' : 'Remove' });
      drop.setAttribute('aria-label', `${leaving === p.id ? 'Really remove' : 'Remove'} ${p.name}`);
      drop.addEventListener('click', () => {
        if (leaving === p.id) garage.removePal(p.id);
        leaving = leaving === p.id ? null : p.id;
        renderPals();
      });
      li.append(drop);
      if (writing === p.id) li.append(mailForm(p));
      return li;
    });
    if (!rows.length) rows.push(el('li', { className: 'hint', textContent: 'Drive in a convoy together once and press Add friend. After that you can join each other from here, with no code.' }));
    const typing = document.activeElement && document.activeElement.id === 'note';
    $('pals').replaceChildren(...rows);
    if (typing && $('note')) $('note').focus();
  }

  // A note, a prank, or a look at what's still waiting. Spare parts are sent from the part itself.
  const mailName = (m) => (m.kind === 'gift' ? Items.ITEMS[m.item].name : m.kind === 'note' ? `"${m.text}"` : { peel: 'Banana peel', pie: 'Pie', shrink: 'Shrink ray', mud: 'Mud bomb' }[m.prank]);
  function mailForm(p) {
    const box = el('div', { className: 'mail' });
    if (!state.visible) {
      box.append('Mail goes straight from your car to theirs. Turn on "Let friends see and join me" to send it.');
      return box;
    }
    const send = (mail) => garage.sendMail(p.id, mail);
    const note = el('input', { id: 'note', maxLength: 40, autocomplete: 'off', spellcheck: false, value: draft, placeholder: `A note for ${p.name}` });
    note.setAttribute('aria-label', `A note for ${p.name}`);
    const go = el('button', { textContent: 'Send', disabled: !draft.trim() });
    note.addEventListener('input', () => {
      draft = note.value;
      go.disabled = !draft.trim();
    });
    const form = el('form', { className: 'pair' }, note, go);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!draft.trim()) return;
      send({ kind: 'note', text: draft });
      draft = '';
      note.value = '';
      go.disabled = true;
    });
    const tricks = el('div', { className: 'tricks' }, 'Or a surprise:', ...['peel', 'pie', 'shrink', 'mud'].map((prank) => {
      const used = prank === 'mud' && !state.mud;
      const b = el('button', { textContent: used ? 'Mud bomb: tomorrow' : mailName({ prank }), disabled: used });
      b.addEventListener('click', () => send({ kind: 'prank', prank }));
      return b;
    }));
    box.append(form, tricks, el('p', { textContent: 'To send a part, pick one you have a spare of.' }));
    const waiting = state.outbox.filter((m) => m.to === p.id);
    if (waiting.length) {
      box.append(el('p', { textContent: `Waiting for ${p.name}:` }), el('ul', {}, ...waiting.map((m) => {
        const back = el('button', { className: 'remove', textContent: 'Take back' });
        back.setAttribute('aria-label', `Take back ${mailName(m)}`);
        back.addEventListener('click', () => garage.cancelMail(m.id));
        return el('li', {}, el('span', { textContent: mailName(m) }), back);
      })));
    }
    return box;
  }

  let palsShown = '';
  function renderFriends() {
    const { convoy, convoyCode, pals } = state;
    renderPals();
    $('solo').hidden = !!convoyCode;
    $('together').hidden = !convoyCode;
    // On your own, the friends you could join come first.
    const first = !convoyCode && pals.list.length > 0;
    if (first !== ($('palBox').nextElementSibling === $('solo'))) {
      if (first) $('solo').before($('palBox'));
      else $('together').after($('palBox'));
    }
    $('soloTitle').textContent = first ? 'Drive with someone new' : 'Drive with friends';
    if (document.activeElement !== $('name')) $('name').value = state.name;
    if (!convoyCode) return;
    const n = convoy.people.length;
    $('status').textContent = convoy.state === 'on' ? (n ? `${n + 1} cars on the road` : 'Waiting for friends') : STATUS[convoy.state] || 'Connecting';
    $('shownCode').textContent = convoyCode;
    const list = JSON.stringify([state.mud, convoy.state, convoy.people, pals.asked, pals.offers, pals.list.map((p) => p.id)]);
    if (list === builtFor) return;
    builtFor = list;
    $('friends').replaceChildren(
      ...convoy.people.map((p) => {
        const li = el('li', {}, el('b', { textContent: p.name }));
        if (p.visiting) li.append('Out visiting');
        else {
          for (const [act, label] of [['visit', 'Visit'], ['peel', 'Peel'], ['bump', p.robbed ? 'Get hat back' : 'Bump'], ['steal', 'Steal hat'], ['pie', 'Pie'], ['tow', 'Tow'], ['shrink', 'Shrink'], ['mud', 'Mud']]) {
            const used = act === 'mud' && !state.mud;
            const b = el('button', { textContent: used ? 'Mud: tomorrow' : label, disabled: used || (p.quiet && act !== 'visit') || (act === 'steal' && !p.hat) });
            b.addEventListener('click', () => garage.act(act, p.id));
            li.append(b);
          }
        }
        if (!pals.list.some((f) => f.id === p.id)) {
          const asked = pals.asked.includes(p.id);
          const add = el('button', { className: 'add', textContent: asked ? `Waiting for ${p.name}` : pals.offers.includes(p.id) ? 'Accept friend request' : 'Add friend', disabled: asked });
          add.addEventListener('click', () => garage.addPal(p.id));
          li.append(add);
        }
        if (p.quiet) li.append(el('div', { textContent: 'In quiet mode' }));
        return li;
      })
    );
    if (convoy.state === 'on' && !n) {
      $('friends').append(el('li', { textContent: 'Send them the code. They type it in their own garage.' }));
    }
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
    [[3, 7], [2, 8], [1, 9], [1, 9], [1, 9], [1, 9], [1, 9], [2, 8], [3, 7]].forEach(([l, r], y) => px(got ? color : '#5d5a6a', l, y + 1, r - l + 1));
    Sprites.tools.outlineAround(c);
    const g = c.getContext('2d');
    g.globalAlpha = got ? 1 : 0.35;
    g.drawImage(Sprites.rows(...art), 3, 3);
    c.title = `${b.name}: ${b.what}${got ? '' : ' (not yet)'}`;
    c.setAttribute('role', 'img');
    c.setAttribute('aria-label', c.title);
    return c;
  }
  function renderRecord(id) {
    const box = $('record');
    box.hidden = !id || !has(id);
    if (box.hidden) return;
    const car = History.of(state.cars, id);
    const got = History.earned(car);
    const some = (n, one, many) => (n ? [`${n.toLocaleString('en-US')} ${n === 1 ? one : many}`] : []);
    const line = [car.miles ? `${car.miles.toFixed(1)} miles` : 'No miles yet', ...some(car.wins, 'race won', 'races won'), ...(car.hop ? [`${car.hop} in Frog Hop`] : []), ...some(car.hats, 'hat stolen', 'hats stolen'), ...some(car.trips, 'road trip', 'road trips')].join(', ');
    const next = History.BADGES.filter((b) => !got.includes(b)).sort((a, b) => car[b.count] / b.goal - car[a.count] / a.goal)[0];
    box.replaceChildren(el('p', { textContent: `${line}.` }), el('div', { className: 'pins' }, ...History.BADGES.map((b) => pin(b, got.includes(b)))), el('p', { className: 'next', textContent: next ? `Next badge: ${next.name}. ${next.what}.` : 'It has every badge there is.' }));
  }
  function renderCars() {
    const list = Object.entries(state.cars).filter(([, c]) => c.miles >= 1).sort((a, b) => b[1].miles - a[1].miles).slice(0, 5);
    $('carBox').hidden = !list.length;
    $('cars').replaceChildren(...list.map(([id, c]) => {
      const n = History.earned(c).length;
      return el('li', {}, el('b', { textContent: Items.ITEMS[id].name }), el('span', { textContent: `${Math.floor(c.miles).toLocaleString('en-US')} miles${n ? `, ${n} ${n === 1 ? 'badge' : 'badges'}` : ''}` }));
    }));
  }

  // ---------- your friends' best scores next to yours ----------
  function renderScores() {
    const others = Object.values(state.scores);
    $('scoreBox').hidden = !others.length;
    const all = [{ name: 'You', you: true, hop: state.stats.hopBest, race: state.stats.raceBest }, ...others].sort((a, b) => b.hop - a.hop || (a.race || 1e9) - (b.race || 1e9));
    $('scoreRows').replaceChildren(...all.map((s) => el('tr', { className: s.you ? 'you' : '' }, el('td', { textContent: s.name }), el('td', { textContent: s.hop || '-' }), el('td', { textContent: s.race ? `${(s.race / 1000).toFixed(2)} s` : '-' }))));
  }

  // ---------- the group road trip ----------
  function renderTrip() {
    const { trip, tripsDone, playerId, convoy } = state;
    $('trip').hidden = !trip && !tripsDone.length && !convoy.people.length;
    const n = (x) => Math.floor(x).toLocaleString('en-US');
    if (!trip) {
      $('tripTitle').textContent = 'Road trip';
      $('tripText').textContent = convoy.people.length ? 'Planning the next one...' : 'The next one starts when you\'re in a convoy.';
      $('route').replaceChildren();
      $('crew').replaceChildren();
    } else {
      const over = Trips.done(trip);
      const legs = Trips.legs(trip);
      const next = Trips.next(trip);
      $('tripTitle').textContent = `Road trip to ${Trips.place(trip)}`;
      $('tripText').textContent = over ? `You made it. The next one starts when you're in a convoy.` : `${n(Trips.total(trip))} of ${n(Trips.length(trip))} miles. ${next.name} is ${next.miles.toFixed(1)} away.`;
      const share = Trips.total(trip) / Trips.length(trip);
      $('route').style.setProperty('--done', `${share * 100}%`);
      $('route').replaceChildren(...Array.from({ length: Trips.LEGS }, (_, i) => el('li', { className: legs > i ? 'been' : '', textContent: Trips.stop(trip, i + 1) })));
      const crew = Object.keys(trip.miles).sort((a, b) => trip.miles[b] - trip.miles[a]);
      $('crew').replaceChildren(...crew.map((id) => el('li', {}, el('b', { textContent: id === playerId ? 'You' : trip.names[id] }), `${trip.miles[id].toFixed(1)} miles`)));
    }
    $('tripsPast').textContent = `${tripsDone.length ? `Trips finished: ${tripsDone.length}. ` : ''}Everyone's miles count, even alone, and there's no deadline. When you arrive, everyone who drove at least a mile gets a rare or better.`;
  }

  // ---------- combos, crates, trading ----------
  function renderRest() {
    const all = Object.values(Items.ITEMS).filter((i) => i.rarity !== 'starter');
    $('foundTitle').textContent = `Parts found: ${all.filter((i) => has(i.id)).length} of ${all.length}`;
    if (season) {
      const its = all.filter((i) => i.season === season.id);
      $('season').hidden = false;
      $('season').replaceChildren(el('h2', { textContent: `${season.name}: ${its.filter((i) => has(i.id)).length} of ${its.length}` }), el('p', { className: 'small', textContent: `Drive every day until ${season.until} for a present. Crates have holiday parts too. What you find is yours to keep.` }));
      $('seasonOption').hidden = false;
      $('seasonOption').textContent = 'Holiday parts';
    }
    const chance = Items.odds();
    $('odds').replaceChildren(
      ...ORDER.filter((r) => r !== 'starter').map((r) => {
        const { name } = Items.RARITY[r];
        const these = all.filter((i) => i.rarity === r);
        return el('tr', {},
          el('td', {}, paint(el('span', { textContent: name }), r)),
          el('td', { textContent: chance[r] ? `${+chance[r].toFixed(1)}%` : 'Visits' }),
          el('td', { textContent: `${these.filter((i) => has(i.id)).length} of ${these.length}` }));
      })
    );
    const oneIn = (r) => `1 in ${Math.round(100 / chance[r])}`;
    $('luck').textContent = `That's an epic about ${oneIn('epic')} crates and a legendary about ${oneIn('legendary')}. After ${Items.LUCKY_AFTER} in a row without either, the next one is sure to have one. They only come from crates and prizes, not trades.`;
    const sets = Items.STYLES.map((s) => ({ ...s, ...Items.setProgress(state.owned, s.id) }));
    $('setTitle').textContent = `Sets finished: ${sets.filter((s) => s.done).length} of ${sets.length}`;
    $('sets').replaceChildren(
      ...sets.map((s) => {
        const pips = el('span', { className: 'pips' }, ...Items.SLOTS.map(({ id }) => el('i', { className: s.have.includes(id) ? 'got' : '' })));
        return el('li', { title: s.done ? 'Backgrounds unlocked' : `Still missing ${missing(s.have)}` }, el('b', { textContent: s.name }), pips);
      })
    );
    const { EMOTES, has: hasEmote } = EmoteList;
    const faces = Object.values(EMOTES);
    const mine = faces.filter((e) => hasEmote(state.emotes, e.id));
    $('emoteTitle').textContent = `Emotes found: ${mine.length} of ${faces.length}`;
    if (mine.length !== emotesShown) {
      emotesShown = mine.length;
      $('emoteWall').replaceChildren(...faces.map((e) => {
        const got = mine.includes(e);
        const b = el('button', { title: got ? e.name : `${Items.RARITY[e.rarity].name}, not found yet`, disabled: !got }, copyOf(Emotes.art(e.id, 0.25)));
        b.setAttribute('aria-label', got ? e.name : 'Not found yet');
        b.addEventListener('click', () => garage.emote(e.id));
        return b;
      }));
    }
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
      ? `Trade ${state.tradeCost} spares for a new part, up to rare (have ${state.extras})`
      : `Trade ${state.tradeCost} spares for a new part, up to rare`;
  }

  // ---------- outfits ----------
  let everyGoal = false;
  function renderGoals() {
    const all = Goals.GOALS.map((g) => ({ ...g, at: Goals.progress(state, g), done: !!state.goals[g.id] }));
    const done = all.filter((g) => g.done);
    // The ones closest to done, unless you ask for the lot.
    const list = everyGoal ? [...all.filter((g) => !g.done), ...done] : all.filter((g) => !g.done).sort((a, b) => b.at / b.goal - a.at / a.goal).slice(0, 4);
    $('goalTitle').textContent = `Achievements: ${done.length} of ${all.length}`;
    $('goals').replaceChildren(...list.map((g) => {
      const n = (x) => x.toLocaleString('en-US');
      const li = el('li', { className: g.done ? 'done' : '' }, el('b', {}, g.name, el('span', { textContent: g.done ? 'Done' : `${n(g.at)} of ${n(g.goal)}` })), el('div', { textContent: `${g.what}. ${g.done ? '' : g.prize === 'rare' ? 'Prize: a crate with a rare or better' : 'Prize: a crate'}` }));
      if (!g.done) li.append(el('progress', { max: g.goal, value: g.at }));
      return li;
    }));
    $('allGoals').textContent = everyGoal ? 'Show fewer' : 'Show all achievements';
    $('allGoals').setAttribute('aria-expanded', everyGoal);
  }

  let outfitsShown = '';
  // A little photo of the car in that outfit.
  function photo(look) {
    const model = new Car(world, look);
    const shot = model.picture();
    const k = 2;
    const c = Sprites.canvas(56 * k, 34 * k);
    const g = c.getContext('2d');
    // The picture has room around it for moves; only the car is wanted here.
    const { width: w, height: h } = shot;
    const seen = shot.getContext('2d').getImageData(0, 0, w, h).data;
    let [l, t, r, b] = [w, h, 0, 0];
    for (let i = 0; i < w * h; i++) {
      if (seen[i * 4 + 3] < 60) continue;
      [l, r] = [Math.min(l, i % w), Math.max(r, (i % w) + 1)];
      [t, b] = [Math.min(t, Math.floor(i / w)), Math.max(b, Math.floor(i / w) + 1)];
    }
    const fit = Math.min(c.width / (r - l), c.height / (b - t));
    g.imageSmoothingQuality = 'high';
    g.drawImage(shot, l, t, r - l, b - t, (c.width - (r - l) * fit) / 2, c.height - (b - t) * fit, (r - l) * fit, (b - t) * fit);
    c.className = 'smooth';
    return c;
  }
  function renderOutfits() {
    const now = JSON.stringify(Items.cleanLook(state.look));
    const key = JSON.stringify([state.outfits, now]);
    $('outfitTitle').textContent = state.outfits.length ? `Outfits: ${state.outfits.length} of ${state.maxOutfits}` : 'Outfits';
    if (key === outfitsShown) return;
    outfitsShown = key;
    $('outfits').replaceChildren(...state.outfits.map((o, i) => {
      const on = JSON.stringify(Items.cleanLook(o.look)) === now;
      const wear = el('button', { className: `wear${on ? ' on' : ''}`, title: on ? 'You have this on' : `Put on ${o.name}` }, photo(o.look), el('span', { textContent: o.name }));
      wear.setAttribute('aria-pressed', on);
      wear.addEventListener('click', () => garage.outfit('wear', i));
      const drop = el('button', { className: 'drop', textContent: 'Delete' });
      drop.setAttribute('aria-label', `Delete ${o.name}`);
      drop.addEventListener('click', () => garage.outfit('drop', i));
      return el('li', {}, wear, drop);
    }));
  }

  function render() {
    renderOutfits();
    renderGoals();
    renderWall();
    renderInfo();
    renderFriends();
    renderTrip();
    renderScores();
    renderCars();
    renderRest();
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
    if (queued && Items.worn(car.look).includes(queued)) {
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
    car.drawSet();
    world.drawBits(false);
    car.draw();
    world.drawBits(true);
    g.restore();
  }

  // ---------- wiring ----------
  let noticeTimer = null;
  const say = (text) => {
    $('notice').textContent = text;
    $('notice').classList.add('show');
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => $('notice').classList.remove('show'), 4500);
  };
  garage.onNotice(say);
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
  $('visible').addEventListener('change', () => garage.setVisible($('visible').checked));
  $('leave').addEventListener('click', () => garage.leave());
  $('gear').addEventListener('click', () => garage.settings());
  // The side panel shows one of these at a time.
  const SIDES = ['crowd', 'found', 'best'];
  function turnTo(side, focus = false) {
    for (const s of SIDES) {
      const on = s === side;
      $(s).hidden = !on;
      $(`side-${s}`).setAttribute('aria-selected', on);
      $(`side-${s}`).tabIndex = on ? 0 : -1;
      if (on && focus) $(`side-${s}`).focus();
    }
  }
  for (const s of SIDES) {
    $(`side-${s}`).addEventListener('click', () => turnTo(s));
    $(`side-${s}`).addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (step) turnTo(SIDES[(SIDES.indexOf(s) + step + SIDES.length) % SIDES.length], true);
    });
  }
  turnTo('crowd');
  $('copy').addEventListener('click', () => {
    garage.copyCode();
    $('copy').textContent = 'Copied';
    setTimeout(() => ($('copy').textContent = 'Copy'), 1500);
  });
  $('outfitForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('outfitName').value.trim();
    const replaces = state.outfits.some((o) => o.name.toLowerCase() === name.toLowerCase());
    if (state.outfits.length >= state.maxOutfits && !replaces) {
      say(`You can keep ${state.maxOutfits}. Delete one first, or use its name to replace it.`);
      return;
    }
    garage.outfit('save', name);
    $('outfitName').value = '';
  });
  $('allGoals').addEventListener('click', () => {
    everyGoal = !everyGoal;
    renderGoals();
  });
  $('surprise').addEventListener('click', () => garage.outfit('surprise'));
  $('trade').addEventListener('click', () => garage.trade());
  $('race').addEventListener('click', () => garage.act('race'));
  $('hop').addEventListener('click', () => garage.act('hop'));

  $('show').addEventListener('change', () => {
    showSlot();
    render();
  });
  window.addEventListener('resize', () => world.resize());
  world.resize();
  buildWall();
  setInterval(() => {
    if (document.hidden) return;
    animate();
    paintTiles();
  }, 1000 / 30);
  garage.ready();
})();
