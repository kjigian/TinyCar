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
  const TABS = ['play', 'friends', 'settings'];

  let state = null;
  let photos = {};
  let tab = null;
  let openFriend; // whose pranks are showing. Undefined until someone has been picked, null for nobody
  let recording = false; // waiting for a new shortcut
  let badKeys = null; // the last one that didn't work

  const say = (keys) => keys.replace('Control', 'Ctrl').split('+').join(' + ');
  const shown = {}; // what each part was last drawn from, so typing and focus survive an update
  function draw(name, from, fn) {
    const key = JSON.stringify(from);
    if (shown[name] === key) return;
    shown[name] = key;
    // Keeps the keyboard where it was, even though the buttons are new.
    const spot = document.activeElement && document.activeElement.dataset.spot;
    fn();
    const again = spot && document.querySelector(`[data-spot="${CSS.escape(spot)}"]`);
    if (again && document.activeElement !== again) again.focus({ preventScroll: true });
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
      const flip = (text, key, on, props) => {
        const b = spot(button(text, () => panel.set(key, !on), props), key);
        b.setAttribute('aria-pressed', on);
        return b;
      };
      $('quick').replaceChildren(
        flip('Mute', 'muted', muted),
        flip('Quiet mode', 'quiet', quiet, { title: 'No pranks, invites, chat or friends\' moves' }),
        flip('Hide the car', 'paused', paused),
        button('See through for 10 s', () => panel.go('glass'), { className: 'once', disabled: paused, title: 'Clicks go through the car too' })
      );
    });
    draw('outfits', [outfits, paused], () => {
      $('outfitBox').hidden = !outfits.length;
      $('outfits').replaceChildren(...outfits.map((name, i) => spot(button(name, () => panel.wear(i)), `outfit${i}`)));
    });
    $('trip').hidden = !trip;
    if (trip) {
      $('tripText').textContent = `Road trip to ${trip.place}: ${Math.floor(trip.done).toLocaleString('en-US')} of ${trip.miles.toLocaleString('en-US')} miles`;
      $('tripBar').value = trip.done / trip.miles;
    }
    $('hotkeyHint').textContent = state.hotkeyWorks ? `Press ${say(state.hotkey)} to open this from anywhere.` : 'Click the car icon by the clock to open this without chasing the car.';
  }

  // ---------- friends ----------
  const PRANKS = [['peel', 'Banana peel'], ['pie', 'Pie'], ['tow', 'Tow'], ['shrink', 'Shrink'], ['mud', 'Mud bomb']];
  function person(p, only) {
    const open = openFriend === undefined ? only : openFriend === p.id;
    const doing = p.visiting ? 'Visiting someone' : p.quiet ? 'In quiet mode, so no pranks' : p.robbed ? 'Has your hat' : '';
    const top = spot(button('', () => {
      openFriend = open ? null : p.id;
      renderFriends();
    }), `friend${p.id}`);
    top.setAttribute('aria-expanded', open);
    if (photos[p.id]) top.append(el('img', { src: photos[p.id], alt: '' }));
    top.append(el('span', {}, el('b', { textContent: p.name }), ...(doing ? [el('small', { textContent: doing })] : [])));
    const li = el('li', { className: `friend${open ? ' open' : ''}` }, top);
    if (!open) return li;
    const off = state.paused || p.visiting;
    const act = (what, text, disabled) => spot(button(text, () => panel.act(what, p.id), { disabled }), `${what}${p.id}`);
    li.append(el('div', { className: 'chips' },
      act('visit', 'Visit', off),
      act('bump', p.robbed ? 'Bump to get your hat back' : 'Bump', off || (p.quiet && !p.robbed)),
      ...PRANKS.map(([what, text]) => (what === 'mud' && !state.mud ? act(what, 'Mud bomb: tomorrow', true) : act(what, text, off || p.quiet))),
      act('steal', p.hat ? `Steal the ${p.hat}` : 'No hat to steal', off || p.quiet || !p.hat)));
    return li;
  }
  function renderFriends() {
    const { convoy, code, pals, paused } = state;
    const { people } = convoy;
    draw('convoy', [code, convoy.state, people.length], () => {
      if (!code) {
        const typed = spot(el('input', { maxLength: 6, autocomplete: 'off', spellcheck: false, placeholder: "Or a friend's code" }), 'code');
        typed.setAttribute('aria-label', "A friend's code");
        const go = el('button', { className: 'main', textContent: 'Join', disabled: true });
        typed.addEventListener('input', () => (go.disabled = typed.value.trim().length !== 6));
        const form = el('form', {}, typed, go);
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          if (!go.disabled) panel.join(typed.value);
        });
        $('convoy').replaceChildren(el('p', { textContent: 'Drive with friends' }), el('div', { className: 'row' }, button('Start a convoy', () => panel.join(null), { className: 'main' })), form);
        return;
      }
      const status = people.length ? `${people.length + 1} cars in your convoy` : { on: 'Waiting for friends', failed: 'No connection. Still trying' }[convoy.state] || 'Connecting';
      const copy = button('Copy', () => {
        panel.copyCode();
        copy.textContent = 'Copied';
      }, { className: 'main' });
      $('convoy').replaceChildren(el('p', { textContent: status }), el('div', { className: 'row' }, el('output', { textContent: code }), copy, button('Leave', () => panel.leave(), { className: 'leave' })));
    });
    draw('people', [people, photos, openFriend, paused, state.mud], () => $('people').replaceChildren(...people.map((p) => person(p, people.length === 1))));
    const others = pals.filter((p) => !people.some((x) => x.id === p.id)).sort((a, b) => b.online - a.online);
    draw('pals', others, () => {
      $('palBox').hidden = !others.length;
      $('pals').replaceChildren(...others.map((p) => el('li', { className: p.online ? '' : 'off' },
        el('span', {}, el('b', { textContent: p.name }), p.online ? (p.n > 1 ? `, with ${p.n - 1} more` : ', driving') : ', offline'),
        ...(p.online ? [spot(button(p.n >= 8 ? 'Full' : 'Join', () => panel.joinPal(p.id), { className: 'main', disabled: p.n >= 8 }), `join${p.id}`)] : []))));
    });
  }

  // ---------- settings ----------
  function renderSettings() {
    const s = state;
    const updateNow = { checking: 'Checking for updates', downloading: `Downloading ${s.update.version}`, ready: `Version ${s.update.version} is ready`, failed: "Couldn't check for updates" }[s.update.state];
    const from = [s.scale, s.displays, s.displayId, s.counter, s.sets, s.muted, s.quiet, s.visible, s.hideInFullscreen, s.openAtLogin, s.autoUpdate, s.version, s.update, s.canUninstall, s.hotkey, s.hotkeyWorks, recording, badKeys];
    draw('settings', from, () => {
      const row = (title, note, control, bad) => el('div', { className: 'setting' }, el('span', {}, title, ...(note ? [el('small', { textContent: note, className: bad ? 'bad' : '' })] : [])), control);
      const flip = (title, key, note = '') => {
        const box = spot(el('input', { type: 'checkbox', checked: s[key] }), key);
        box.addEventListener('change', () => panel.set(key, box.checked));
        const r = row(title, note, box);
        const label = el('label', { className: 'setting' }, ...r.childNodes);
        return label;
      };
      const group = (title, ...rows) => [el('h2', { textContent: title }), el('div', { className: 'group' }, ...rows.filter(Boolean))];

      const screens = spot(el('select', {}, ...s.displays.map((d) => el('option', { value: d.id, textContent: d.name, selected: d.id === s.displayId }))), 'screen');
      screens.setAttribute('aria-label', 'Screen');
      screens.addEventListener('change', () => panel.set('displayId', Number(screens.value)));

      const record = spot(button(recording ? 'Press the keys' : s.hotkey ? say(s.hotkey) : 'Set one', () => listen(!recording), { className: `plain${recording ? ' listening' : ''}` }), 'hotkey');
      const keys = el('div', { className: 'keys' }, record, ...(recording ? [button('Cancel', () => listen(false), { className: 'link' })] : s.hotkey ? [button('Turn off', () => panel.set('hotkey', null), { className: 'link' })] : []));
      const keyNote = recording ? 'Hold Ctrl or Alt and press a letter or number.'
        : badKeys ? `${say(badKeys)} won't work. Another app may be using it.`
        : s.hotkey && !s.hotkeyWorks ? 'Another app is using this one. Pick a different one.'
        : 'Works from any app, even while the car is hidden.';

      const check = s.canUpdate && (s.update.state === 'ready'
        ? button('Restart', () => panel.go('update'), { className: 'main' })
        : button('Check now', () => panel.go('check'), { className: 'plain', disabled: !['idle', 'failed'].includes(s.update.state) }));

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
    const key = /^Key[A-Z]$/.test(e.code) ? e.code.slice(3) : /^Digit\d$/.test(e.code) ? e.code.slice(5) : /^(F([1-9]|1[0-2])|Space)$/.test(e.code) ? e.code : null;
    if (!key || !(e.ctrlKey || e.altKey)) return;
    const keys = [e.ctrlKey && 'Control', e.altKey && 'Alt', e.shiftKey && 'Shift', key].filter(Boolean).join('+');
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
