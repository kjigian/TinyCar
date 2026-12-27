// The menu: three tabs filled in from what the app says, and nothing remembered here.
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
  const key = (text, click, props = {}) => button(text, click, { ...props, className: `key ${props.className || ''}` });
  const TABS = ['play', 'friends', 'settings'];

  const many = (n) => Math.floor(n).toLocaleString('en-US');

  let state = null;
  let photos = {};
  let tab = null;
  let openFriend; // whose pranks are showing. Undefined until someone has been picked, null for nobody
  let recording = false; // waiting for a new shortcut
  let badKeys = null; // the last one that didn't work

  const say = (keys) => keys.replace('Control', 'Ctrl').split('+').join(' + ');
  const shown = {}; // what each part was last drawn from, so typing and focus survive an update
  function draw(name, from, fn) {
    const now = JSON.stringify(from);
    if (shown[name] === now) return;
    shown[name] = now;
    // Keeps the keyboard where it was, even though the buttons are new.
    const spot = document.activeElement && document.activeElement.dataset.spot;
    fn();
    const again = spot && document.querySelector(`[data-spot="${CSS.escape(spot)}"]`);
    if (!again || document.activeElement === again) return;
    again.focus({ preventScroll: true });
    if (again.type === 'text') again.setSelectionRange(again.value.length, again.value.length);
  }
  const spot = (node, name) => {
    node.dataset.spot = name;
    return node;
  };

  function pick(name, focus = false) {
    tab = name;
    for (const t of TABS) {
      const on = t === tab;
      $(t).hidden = !on;
      $(`tab-${t}`).setAttribute('aria-selected', on);
      $(`tab-${t}`).tabIndex = on ? 0 : -1;
      if (on && focus) $(`tab-${t}`).focus();
    }
    document.querySelector('main').scrollTop = 0;
  }

  // ---------- play ----------
  function renderPlay() {
    const { miles, paused, muted, quiet, outfits, trip, update } = state;
    draw('odometer', Math.floor(miles * 10), () => {
      const digits = String(Math.floor(miles * 10)).padStart(6, '0');
      $('odometer').replaceChildren(...[...digits].map((d) => el('i', { textContent: d })));
      $('odometer').setAttribute('aria-label', `${miles.toFixed(1)} miles driven`);
    });
    $('hiddenBanner').hidden = !paused;
    $('updateBanner').hidden = update.state !== 'ready';
    $('updateText').textContent = `Version ${update.version} is ready.`;
    for (const b of document.querySelectorAll('#play [data-act], #talk')) b.disabled = paused;
    draw('quick', [muted, quiet, paused], () => {
      const flip = (text, name, on, props) => {
        const b = spot(key(text, () => panel.set(name, !on), props), name);
        b.setAttribute('aria-pressed', on);
        return b;
      };
      $('quick').replaceChildren(
        flip('Mute', 'muted', muted),
        flip('Quiet mode', 'quiet', quiet, { title: 'No pranks, invites, chat or friends\' moves' }),
        flip('Hide the car', 'paused', paused),
        key('See through for 10 s', () => panel.go('glass'), { className: 'once', disabled: paused, title: 'Clicks go through the car too' })
      );
    });
    draw('outfits', [outfits, paused], () => {
      $('outfitBox').hidden = !outfits.length;
      $('outfits').replaceChildren(...outfits.map((name, i) => spot(key(name, () => panel.wear(i)), `outfit${i}`)));
    });
    $('trip').hidden = !trip || trip.over;
    if (trip) {
      $('tripText').textContent = `Road trip to ${trip.place}: ${many(trip.done)} of ${many(trip.miles)} miles`;
      $('tripBar').value = trip.done / trip.miles;
    }
    $('hotkeyHint').textContent = state.hotkeyWorks ? `Press ${say(state.hotkey)} to open this from anywhere.` : 'Click the car icon by the clock to open this without chasing the car.';
  }

  // ---------- friends ----------
  const PRANKS = [['peel', 'Banana peel'], ['pie', 'Pie'], ['tow', 'Tow'], ['shrink', 'Shrink'], ['mud', 'Mud bomb']];
  const MAIL_PRANKS = ['peel', 'pie', 'shrink', 'mud'];
  const nameOf = (prank) => PRANKS.find(([id]) => id === prank)[1];
  // One friend: a button with their name that opens what you can do with them.
  function row({ id, name, doing, open, toggle, beside, off }, ...inside) {
    const top = spot(button('', toggle), `row${id}`);
    top.setAttribute('aria-expanded', open);
    if (photos[id]) top.append(el('img', { src: photos[id], alt: '' }));
    top.append(el('span', {}, el('b', { textContent: name }), ...(doing ? [el('small', { textContent: doing })] : [])));
    return el('li', { className: `friend box${open ? ' open' : ''}${off ? ' off' : ''}` }, el('div', { className: 'line' }, top, ...(beside ? [beside] : [])), ...(open ? inside : []));
  }

  // Someone in your convoy.
  function person(p, only) {
    const open = openFriend === undefined ? only : openFriend === p.id;
    const off = state.paused || p.visiting;
    const act = (what, text, disabled) => spot(key(text, () => panel.act(what, p.id), { disabled }), `${what}${p.id}`);
    const asked = state.asked.includes(p.id);
    const known = state.pals.some((f) => f.id === p.id);
    const add = !known && spot(key(asked ? 'Asked' : state.offers.includes(p.id) ? 'Accept' : 'Add friend', () => panel.addPal(p.id), { className: 'main', disabled: asked, title: asked ? `Waiting for ${p.name}` : 'Friends can join each other with no code' }), `add${p.id}`);
    return row({
      id: p.id,
      name: p.name,
      doing: p.visiting ? 'Visiting someone' : p.quiet ? 'In quiet mode, no pranks' : p.robbed ? 'Has your hat' : '',
      open,
      toggle: () => {
        openFriend = open ? null : p.id;
        renderFriends();
      },
      beside: add,
    }, el('div', { className: 'chips' },
      act('visit', 'Visit', off),
      act('bump', p.robbed ? 'Bump to get your hat back' : 'Bump', off || (p.quiet && !p.robbed)),
      ...PRANKS.map(([what, text]) => (what === 'mud' && !state.mud ? act(what, 'Mud bomb: tomorrow', true) : act(what, text, off || p.quiet))),
      act('steal', p.hat ? `Steal the ${p.hat}` : 'No hat to steal', off || p.quiet || !p.hat)));
  }

  // Someone on your friends list who isn't here now.
  let writing = null; // whose mail is open
  let leaving = null; // the friend whose Remove was pressed once
  let draft = ''; // what you've typed so far
  function pal(p) {
    const open = writing === p.id;
    const join = p.online && spot(key(p.n >= 8 ? 'Full' : 'Join', () => panel.joinPal(p.id), { className: 'main', disabled: p.n >= 8 }), `join${p.id}`);
    if (join) join.setAttribute('aria-label', `Join ${p.name}`);
    return row({
      id: p.id,
      name: p.name,
      off: !p.online,
      doing: !p.online ? 'Offline' : p.n > 1 ? `Driving with ${p.n - 1} more` : 'Out driving',
      open,
      toggle: () => {
        writing = open ? null : p.id;
        [draft, leaving] = ['', null];
        renderFriends();
      },
      beside: join,
    }, ...(open ? mailbox(p) : []));
  }
  function mailbox(p) {
    const drop = spot(button(leaving === p.id ? `Really remove ${p.name}?` : 'Remove friend', () => {
      if (leaving === p.id) panel.removePal(p.id);
      leaving = leaving === p.id ? null : p.id;
      renderFriends();
    }, { className: 'link' }), `drop${p.id}`);
    if (!state.visible) {
      return [el('div', { className: 'mail' }, el('p', { textContent: 'Mail goes straight from your car to theirs, so they have to be able to see you.' }), spot(key('Let friends see and join me', () => panel.set('visible', true), { className: 'main' }), 'visible'), drop)];
    }
    const note = spot(el('input', { className: 'field', maxLength: 40, autocomplete: 'off', spellcheck: false, value: draft, placeholder: `A note for ${p.name}` }), 'note');
    note.setAttribute('aria-label', note.placeholder);
    const go = el('button', { className: 'key main', textContent: 'Send', disabled: !draft.trim() });
    note.addEventListener('input', () => {
      draft = note.value;
      go.disabled = !draft.trim();
    });
    const form = el('form', {}, note, go);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!draft.trim()) return;
      panel.mail(p.id, { kind: 'note', text: draft });
      draft = note.value = '';
      go.disabled = true;
    });
    const tricks = MAIL_PRANKS.map((prank) => {
      const used = prank === 'mud' && !state.mud;
      return spot(key(used ? 'Mud bomb: tomorrow' : nameOf(prank), () => panel.mail(p.id, { kind: 'prank', prank }), { disabled: used }), `mail${prank}`);
    });
    const waiting = state.outbox.filter((m) => m.to === p.id);
    return [el('div', { className: 'mail' }, form,
      el('p', { textContent: 'Or mail a surprise:' }), el('div', { className: 'chips' }, ...tricks),
      ...(waiting.length ? [el('p', { textContent: `Waiting for ${p.name}:` }), el('ul', {}, ...waiting.map((m) => {
        const what = MAIL_PRANKS.includes(m.what) ? nameOf(m.what) : m.what;
        const back = spot(button('Take back', () => panel.takeBack(m.id), { className: 'link' }), `back${m.id}`);
        back.setAttribute('aria-label', `Take back ${what}`);
        return el('li', {}, el('span', { textContent: what }), back);
      }))] : []),
      el('p', { textContent: 'You can mail spare parts from the garage.' }), drop)];
  }

  function renderFriends() {
    const { convoy, code, pals, paused, trip, tripsDone } = state;
    const { people } = convoy;
    draw('convoy', [code, convoy.state, people.length], () => {
      if (!code) {
        const typed = spot(el('input', { className: 'field', maxLength: 6, autocomplete: 'off', spellcheck: false, placeholder: "Or a friend's code" }), 'code');
        typed.setAttribute('aria-label', "A friend's code");
        const go = el('button', { className: 'key main', textContent: 'Join', disabled: true });
        typed.addEventListener('input', () => (go.disabled = typed.value.trim().length !== 6));
        const form = el('form', {}, typed, go);
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          if (!go.disabled) panel.join(typed.value);
        });
        $('convoy').replaceChildren(el('p', { textContent: 'Drive with friends' }), el('div', { className: 'row' }, key('Start a convoy', () => panel.join(null), { className: 'main' })), form);
        return;
      }
      const status = people.length ? `${people.length + 1} cars in your convoy` : { on: 'Send your friends this code', failed: 'No connection. Still trying', offline: "Can't connect. Trying again soon", full: 'That convoy is full. It holds 8 cars' }[convoy.state] || 'Connecting';
      const copy = key('Copy', () => {
        panel.copyCode();
        copy.textContent = 'Copied';
      }, { className: 'main' });
      $('convoy').replaceChildren(el('p', { textContent: status }), el('div', { className: 'row' }, el('output', { textContent: code }), copy, button('Leave', () => panel.leave(), { className: 'link' })));
    });
    draw('people', [people, photos, openFriend, paused, state.mud, state.asked, state.offers, pals.map((p) => p.id)], () => $('people').replaceChildren(...people.map((p) => person(p, people.length === 1))));
    const others = pals.filter((p) => !people.some((x) => x.id === p.id)).sort((a, b) => b.online - a.online || a.name.localeCompare(b.name));
    draw('pals', [others, writing, leaving, state.visible, state.mud, state.outbox], () => {
      $('pals').replaceChildren(...others.map(pal));
      if (!others.length) $('pals').append(el('li', { className: 'hint', textContent: pals.length ? 'Everyone is here with you.' : 'Drive in a convoy together once and press Add friend. After that you can join each other from here, with no code.' }));
    });
    if (document.activeElement !== $('name')) $('name').value = state.name;

    // The road trip everyone shares: a line with a stop for each leg, filled in as the miles add up.
    draw('map', [trip && [trip.place, trip.over, Math.floor(trip.done * 10), trip.crew.map((c) => [c.name, Math.floor(c.miles * 10)])], tripsDone, !!people.length], () => {
      $('map').hidden = !trip && !tripsDone && !people.length;
      const past = tripsDone ? ` Trips finished: ${tripsDone}.` : '';
      const rules = el('p', { className: 'hint', textContent: `Everyone's miles count, even alone, and there's no deadline. When you arrive, everyone who drove at least a mile gets a rare or better.${past}` });
      if (!trip) return $('map').replaceChildren(el('h2', { textContent: 'Road trip' }), el('p', { textContent: people.length ? 'Planning the next one...' : "The next one starts when you're in a convoy." }), rules);
      const stops = el('ol', {}, ...trip.stops.map((name, i) => el('li', { className: i < trip.legs ? 'been' : '', textContent: name })));
      stops.style.setProperty('--done', `${(trip.done / trip.miles) * 100}%`);
      return $('map').replaceChildren(
        el('h2', { textContent: `Road trip to ${trip.place}` }),
        el('div', { className: 'box' },
          el('p', { textContent: trip.over ? "You made it. The next one starts when you're in a convoy." : `${many(trip.done)} of ${many(trip.miles)} miles. ${trip.next.name} is ${trip.next.miles.toFixed(1)} away.` }),
          stops,
          el('ul', {}, ...trip.crew.map((c) => el('li', {}, el('span', { textContent: c.name }), `${c.miles.toFixed(1)} miles`)))),
        rules);
    });
  }

  // ---------- settings ----------
  function renderSettings() {
    const s = state;
    const updateNow = { checking: 'Checking for updates', downloading: `Downloading ${s.update.version}`, ready: `Version ${s.update.version} is ready`, failed: "Couldn't check for updates" }[s.update.state];
    const from = [s.scale, s.displays, s.displayId, s.counter, s.sets, s.muted, s.quiet, s.visible, s.hideInFullscreen, s.openAtLogin, s.autoUpdate, s.version, s.update, s.canUninstall, s.hotkey, s.hotkeyWorks, recording, badKeys];
    draw('settings', from, () => {
      const row = (title, note, control, bad) => el('div', { className: 'setting' }, el('span', {}, title, ...(note ? [el('small', { textContent: note, className: bad ? 'bad' : '' })] : [])), control);
      const flip = (title, name, note = '') => {
        const box = spot(el('input', { type: 'checkbox', checked: s[name] }), name);
        box.addEventListener('change', () => panel.set(name, box.checked));
        const r = row(title, note, box);
        const label = el('label', { className: 'setting' }, ...r.childNodes);
        return label;
      };
      const group = (title, ...rows) => [el('h2', { textContent: title }), el('div', { className: 'group box' }, ...rows.filter(Boolean))];

      const screens = spot(el('select', { className: 'field' }, ...s.displays.map((d) => el('option', { value: d.id, textContent: d.name, selected: d.id === s.displayId }))), 'screen');
      screens.setAttribute('aria-label', 'Screen');
      screens.addEventListener('change', () => panel.set('displayId', Number(screens.value)));

      const record = spot(key(recording ? 'Press the keys' : s.hotkey ? say(s.hotkey) : 'Set one', () => listen(!recording), { className: recording ? 'main' : '' }), 'hotkey');
      const keys = el('div', { className: 'keys' }, record, ...(recording ? [button('Cancel', () => listen(false), { className: 'link' })] : s.hotkey ? [button('Turn off', () => panel.set('hotkey', null), { className: 'link' })] : []));
      const keyNote = recording ? 'Hold Ctrl or Alt and press a letter or number.'
        : badKeys ? `${say(badKeys)} won't work. Another app may be using it.`
        : s.hotkey && !s.hotkeyWorks ? 'Another app is using this one. Pick a different one.'
        : 'Works from any app, even while the car is hidden.';

      const check = s.canUpdate && (s.update.state === 'ready'
        ? key('Restart', () => panel.go('update'), { className: 'main' })
        : key('Check now', () => panel.go('check'), { disabled: !['idle', 'failed'].includes(s.update.state) }));

      $('settings').replaceChildren(
        ...group('Your car',
          sizeRow(),
          s.displays.length > 1 && row('Screen', '', screens),
          flip('Backgrounds', 'sets', 'Scenery that drives along behind cars'),
          flip('Tap counter', 'counter', 'Shows your key presses and clicks over the car')),
        ...group('Sound and friends',
          volumeRow(),
          flip('Mute', 'muted'),
          flip('Quiet mode', 'quiet', "No pranks, invites, chat or friends' moves"),
          flip('Let friends see and join me', 'visible', 'Mail needs this too')),
        ...group('This app',
          row('Menu shortcut', keyNote, keys, !recording && (badKeys || (s.hotkey && !s.hotkeyWorks))),
          flip('Hide during fullscreen apps', 'hideInFullscreen', "Only on the car's own screen"),
          s.openAtLogin !== null && flip('Start with Windows', 'openAtLogin'),
          s.canUpdate && flip('Update automatically', 'autoUpdate'),
          row(`Version ${s.version}`, updateNow || '', check || '')),
        el('div', { className: 'ends' }, s.canUninstall ? button('Uninstall Tiny Car', () => panel.go('uninstall'), { className: 'link' }) : '', button('Quit Tiny Car', () => panel.go('quit'), { className: 'link' }))
      );
    });
  }

  // The sliders. Each sends what you picked a few times a second while you drag, so the car follows.
  const dials = {}; // by name, while they're on the page
  function dial(name, { label, note, min, max, step, marks = [], read, write, words, done }) {
    const slider = spot(el('input', { type: 'range', min, max, step }), name);
    slider.setAttribute('aria-label', label);
    const number = el('output');
    const d = { slider, waiting: null, busy: false };
    const show = () => {
      number.textContent = words(Number(slider.value), d.busy);
      slider.setAttribute('aria-valuetext', number.textContent);
    };
    const send = () => {
      clearTimeout(d.waiting);
      d.waiting = null;
      panel.set(name, write(Number(slider.value)));
    };
    slider.addEventListener('input', () => {
      d.busy = true;
      show();
      if (!d.waiting) d.waiting = setTimeout(send, 70);
    });
    slider.addEventListener('change', () => {
      if (d.waiting) send();
      d.busy = false;
      if (done) done(Number(slider.value));
    });
    d.place = () => {
      // Not while it's being dragged, or it would jump back to where it was a moment ago.
      if (!d.waiting && !slider.matches(':active')) slider.value = read();
      show();
    };
    dials[name] = d;
    const ticks = el('div', { className: 'marks' }, ...marks.map((n) => {
      const mark = el('i');
      mark.style.left = `${((n - min) / (max - min)) * 100}%`;
      return mark;
    }));
    return el('div', { className: 'setting dial' }, el('span', {}, label, number), el('div', { className: 'track' }, ticks, slider), ...(note ? [el('small', { textContent: note })] : []));
  }
  // Counted in screen pixels per art pixel, because whole numbers of those are the sharpest. They get a mark.
  function sizeRow() {
    const { scale, sizes } = state;
    const [min, max] = [Math.ceil(sizes[0] * scale * 4) / 4, Math.floor(sizes[1] * scale * 4) / 4];
    const marks = [];
    for (let n = Math.ceil(min); n <= max; n++) marks.push(n);
    return dial('size', { label: 'Size', note: 'Sharpest on the marks', min, max, step: 0.25, marks, read: () => state.size * state.scale, write: (n) => n / scale, words: (n) => `${Math.round((n / state.scale / 3) * 100)}%` });
  }
  function volumeRow() {
    return dial('volume', {
      label: 'Volume', min: 0, max: 100, step: 5,
      read: () => Math.round(state.volume * 100),
      write: (n) => n / 100,
      words: (n, busy) => (state.muted && !busy ? 'Muted' : n ? `${n}%` : 'Off'),
      done: (n) => state.muted && n && panel.set('muted', false), // moving it means you want to hear something
    });
  }

  // While it's listening, the app lets go of the current shortcut so it can be pressed here.
  function listen(on) {
    recording = on;
    badKeys = null;
    panel.go(on ? 'keys-on' : 'keys-off');
    renderSettings();
  }
  function heard(e) {
    e.preventDefault();
    e.stopPropagation();
    if (e.key === 'Escape') return listen(false);
    const pressed = /^Key[A-Z]$/.test(e.code) ? e.code.slice(3) : /^Digit\d$/.test(e.code) ? e.code.slice(5) : /^(F([1-9]|1[0-2])|Space)$/.test(e.code) ? e.code : null;
    if (!pressed || !(e.ctrlKey || e.altKey)) return;
    const keys = [e.ctrlKey && 'Control', e.altKey && 'Alt', e.shiftKey && 'Shift', pressed].filter(Boolean).join('+');
    recording = false;
    asked = keys;
    panel.set('hotkey', keys);
  }
  let asked = null; // a shortcut we're waiting to hear back about

  function render() {
    renderPlay();
    renderFriends();
    renderSettings();
    for (const d of Object.values(dials)) d.place();
  }

  // ---------- wiring ----------
  for (const t of TABS) $(`tab-${t}`).addEventListener('click', () => pick(t));
  document.querySelector('nav').addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (step) pick(TABS[(TABS.indexOf(tab) + step + TABS.length) % TABS.length], true);
  });
  for (const b of document.querySelectorAll('[data-go]')) b.addEventListener('click', () => panel.go(b.dataset.go));
  for (const b of document.querySelectorAll('[data-act]')) {
    b.addEventListener('click', () => {
      panel.act(b.dataset.act);
      panel.go('close');
    });
  }
  $('trip').addEventListener('click', () => {
    pick('friends');
    $('map').scrollIntoView();
  });
  $('name').addEventListener('change', () => panel.rename($('name').value));
  $('name').addEventListener('keydown', (e) => e.key === 'Enter' && $('name').blur());
  $('showCar').addEventListener('click', () => panel.set('paused', false));
  $('close').addEventListener('click', () => panel.go('close'));
  window.addEventListener('keydown', (e) => {
    if (recording) heard(e);
    else if (e.key === 'Escape') panel.go('close');
  }, true);

  panel.onState((s) => {
    state = s;
    if (asked) {
      if (s.hotkey !== asked) badKeys = asked;
      asked = null;
    }
    render();
  });
  panel.onPhotos((p) => {
    photos = p;
    $('me').src = p.me || '';
    $('me').hidden = !p.me;
    if (state) renderFriends();
  });
  let fading = null;
  panel.onNotice((text) => {
    $('notice').textContent = text;
    $('notice').classList.add('show');
    clearTimeout(fading);
    fading = setTimeout(() => $('notice').classList.remove('show'), 4500);
  });
  panel.onPage(({ tab: want, friend }) => {
    if (friend) openFriend = friend;
    pick(want || tab || 'play');
    if (state) renderFriends();
    const open = document.querySelector('.friend.open');
    if (friend && open) open.scrollIntoView({ block: 'nearest' });
  });
  pick('play');
  panel.ready();
})();
