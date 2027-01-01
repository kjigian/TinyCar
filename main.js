// Tiny Car - main process.
// Owns the see-through strip, the garage window, the tray menu and everything that gets saved.
const { app, BrowserWindow, Menu, Tray, clipboard, ipcMain, nativeImage, screen } = require('electron');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const smoke = require('./smoke'); // first: a self-check uses its own save folder
const input = require('./input');
const { Presses } = require('./presses');
const loot = require('./loot');
const panel = require('./panel');
const Trips = require('./shared/trips');
const Items = require('./shared/items');
const { has: hasEmote, cleanText } = require('./shared/emotes');
const savefile = require('./savefile');
const updates = require('./updates');
const uninstall = require('./uninstall');

const STRIP_HEIGHT = 300; // room above the car for hops, throws and the race panel
const SIZES = [1.5, 6]; // smallest and biggest
const TICK_MS = 33;

let win = null;
let sky = null; // as tall as the monitor, only shown while the car is held or falling
let garage = null;
let tray = null;
let hiddenByFullscreen = false;
let convoy = { state: 'off', code: null, people: [] };
let pals = { list: [], asked: [], offers: [] }; // friends, and who's online

// ---------- saving ----------
const DEFAULTS = {
  size: 3, // screen pixels per art pixel, anything within SIZES
  sizeSnapped: false, // sizes from before the slider have been moved to exactly what they looked like
  muted: false,
  volume: 1, // 0 to 1
  quiet: false,
  paused: false,
  hideInFullscreen: true,
  counter: false, // taps, shown over the car
  sets: true, // show scenery that has been put on
  displayId: null,
  hotkey: 'Control+Alt+C', // opens the menu from anywhere; null for none
  toldMenu: false, // whether the car has mentioned it
  talkAt: null, // where you last dragged the talk window
  talkPinned: false, // whether it stays open when you click elsewhere
  miles: 0,
  name: '',
  convoyCode: null,
  friends: [], // people you've added: { id, name, address, theirs, mine }
  visible: true, // friends see when you're online and can join you
  autoUpdate: true,
  lastVersion: null,
  resuming: false, // set while restarting for an update, so a hidden car stays hidden
  signalServer: null, // { host, port, path, secure } to use your own PeerJS server
};
let save = null;
const saveFile = () => path.join(app.getPath('userData'), 'settings.json');

let rescued = null; // the day of the copy we had to go back to, if the save was damaged
function load() {
  const { save: stored, from } = savefile.read(saveFile());
  if (from && from !== 'save') rescued = from;
  save = loot.repair({ ...DEFAULTS, ...stored });
  if (!/^[a-z0-9]{8,32}$/.test(save.playerId || '')) save.playerId = crypto.randomBytes(8).toString('hex');
  if (!goodSize(save.size)) save.size = DEFAULTS.size;
  if (!goodVolume(save.volume)) save.volume = DEFAULTS.volume;
  // Where friends find this copy. Only they ever get it.
  if (!isSecret(save.address)) save.address = crypto.randomBytes(12).toString('hex');
  save.friends = (Array.isArray(save.friends) ? save.friends : []).map(cleanFriend).filter(Boolean).slice(0, MAX_FRIENDS);
  save.name = Items.cleanName(save.name);
  if (!save.talkAt || ![save.talkAt.x, save.talkAt.y].every(Number.isInteger)) save.talkAt = null;
  save.convoyCode = Items.cleanCode(save.convoyCode) || null;
}

const goodVolume = (n) => Number.isFinite(n) && n >= 0 && n <= 1;
const goodSize = (n) => Number.isFinite(n) && n >= SIZES[0] && n <= SIZES[1];
// The three old sizes were rounded to whole screen pixels when drawn. This keeps your car the size it was.
function snapSize() {
  if (save.sizeSnapped) return;
  const { scaleFactor } = targetDisplay();
  save.size = Math.min(SIZES[1], Math.max(SIZES[0], Math.round(save.size * scaleFactor) / scaleFactor));
  save.sizeSnapped = true;
}

const MAX_FRIENDS = 40;
const isSecret = (s) => typeof s === 'string' && /^[a-z0-9]{16,40}$/.test(s);
function cleanFriend(f) {
  if (!f || !/^[a-z0-9]{8,32}$/.test(f.id || '') || ![f.address, f.theirs, f.mine].every(isSecret)) return null;
  return { id: f.id, name: Items.cleanName(f.name) || 'FROG', address: f.address, theirs: f.theirs, mine: f.mine };
}

function newCode() {
  const letters = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // nothing that looks like something else
  return Array.from({ length: 6 }, () => letters[crypto.randomInt(letters.length)]).join('');
}

const BACK_UP_EVERY = 10 * 60 * 1000;
let backedUp = 0;
function store() {
  try {
    const text = JSON.stringify(save, null, 2);
    savefile.write(saveFile(), text);
    if (Date.now() - backedUp > BACK_UP_EVERY) {
      savefile.backUp(saveFile(), text);
      backedUp = Date.now();
    }
  } catch (err) {
    console.error('Could not save:', err.message);
  }
}

// Call after any change: saves it and tells both windows and the menu.
function changed(patch = {}) {
  Object.assign(save, patch);
  store();
  if (win) win.webContents.send('settings', save);
  showGarageState();
  refreshMenu();
}

// ---------- talking ----------
// A small window over the car. It takes the keyboard while it's open, which the strip never does.
let talkWindow = null;
let chatLog = []; // the last few lines, gone when the app closes
function openTalk(x) {
  if (talkWindow) return talkWindow.focus();
  const strip = stripBounds();
  const [width, height] = [360, 440];
  const area = targetDisplay().workArea;
  // Where you left it, as long as that's still on a screen. Otherwise over the car.
  const left = save.talkAt;
  const fits = left && screen.getAllDisplays().some(({ workArea: a }) => left.x >= a.x - 8 && left.y >= a.y - 8 && left.x + width <= a.x + a.width + 8 && left.y + height <= a.y + a.height + 8);
  const spot = fits ? left : {
    x: Math.round(Math.min(Math.max(strip.x + (Number.isFinite(x) ? x : strip.width / 2) - width / 2, area.x + 8), area.x + area.width - width - 8)),
    y: Math.round(Math.max(area.y, strip.y + strip.height - aboveCar() - height)),
  };
  talkWindow = new BrowserWindow({
    width,
    height,
    ...spot,
    frame: false,
    resizable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    show: false,
    backgroundColor: '#2c6e6b',
    title: 'Tiny Car talk',
    webPreferences: { preload: path.join(__dirname, 'talk', 'preload.js'), spellcheck: false },
  });
  const w = talkWindow;
  w.setAlwaysOnTop(true, 'screen-saver');
  lockDown(w);
  w.loadFile(path.join(__dirname, 'talk', 'index.html'));
  w.once('ready-to-show', () => w.show());
  w.on('blur', () => !smoke.on && !save.talkPinned && !w.isDestroyed() && w.close());
  // Only the person moves it, so wherever it ends up is where they want it.
  let settled = null;
  w.on('move', () => {
    clearTimeout(settled);
    settled = setTimeout(() => {
      if (w.isDestroyed()) return;
      const [wx, wy] = w.getPosition();
      if (wx === spot.x && wy === spot.y) return;
      save.talkAt = { x: wx, y: wy };
      store();
    }, 250);
  });
  w.on('closed', () => {
    talkWindow = null;
  });
}
function showTalkState() {
  if (talkWindow) talkWindow.webContents.send('talk-state', { emotes: save.emotes, log: chatLog, friends: convoy.people.length, pinned: save.talkPinned });
}
function heardLine(name, text) {
  const line = { name: Items.cleanName(name) || 'YOU', text: cleanText(text) };
  if (!line.text) return;
  chatLog = [...chatLog, line].slice(-30);
  showTalkState();
}

const act = (what, id, item) => win && win.webContents.send('action', { act: what, id, item });

function deliver(drops) {
  const { done, drops: prizes } = loot.reward(save);
  const all = [...drops, ...prizes];
  if (all.length && win) win.webContents.send('drops', all);
  if (done.length) act('achieved', done);
  const badges = loot.newBadges(save);
  if (badges.length) act('badges', badges);
  changed();
}

// ---------- group road trips ----------
let tripTimer = null;
// Works out which trip you're on and tells the car what's new. Returns crates it earned.
function tripCheck(others, fresh) {
  loot.tripPick(save, others, fresh);
  const { stops, started, drops } = loot.tripNews(save);
  if (stops.length || started) act('trip', { stops, started });
  return drops;
}
function tripSettle(fresh = null) {
  const before = JSON.stringify([save.trips, save.trip]);
  const others = convoy.people.map((p) => p.id);
  const drops = tripCheck(others, fresh);
  if (drops.length) deliver(drops);
  else if (before !== JSON.stringify([save.trips, save.trip])) changed();
  // Nobody here is on one. After a moment to compare notes, one copy starts it; the rest wait in line in case it doesn't.
  const turn = [save.playerId, ...others].sort().indexOf(save.playerId);
  if (!others.length || save.trip || tripTimer) return;
  tripTimer = setTimeout(() => {
    tripTimer = null;
    if (convoy.people.length && !save.trip) tripSettle(crypto.randomBytes(8).toString('hex'));
  }, 6000 + turn * 9000);
}

// ---------- the strip ----------
function targetDisplay() {
  return screen.getAllDisplays().find((d) => d.id === save.displayId) || screen.getPrimaryDisplay();
}

// Both windows are a multiple of 4 tall, which is whole pixels at every scale Windows offers. Otherwise they could
// be rounded differently, and the car would shift by a pixel when it goes from one to the other.
const evenly = (n) => Math.floor(n / 4) * 4;
function stripBounds() {
  const { x, y, width, height } = targetDisplay().workArea; // excludes the taskbar
  // Taller for the bigger sizes, so tall hats still fit.
  const tall = Math.min(height, evenly(STRIP_HEIGHT * Math.max(1, save.size / 4)));
  return { x, y: y + height - tall, width, height: tall };
}

function placeWindow() {
  if (win) win.setBounds(stripBounds());
}

function lockDown(window) {
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (e) => e.preventDefault());
}

// Everything from the road to the top of the monitor. A pixel short, so Windows never takes it for a fullscreen app.
function skyBounds() {
  const { x, y, width, height } = targetDisplay().workArea;
  const tall = evenly(height - 1);
  return { x, y: y + height - tall, width, height: tall };
}

const OVERLAY = {
  transparent: true,
  frame: false,
  hasShadow: false,
  resizable: false,
  movable: false,
  minimizable: false,
  maximizable: false,
  fullscreenable: false,
  skipTaskbar: true,
  focusable: false, // never steals focus from what you're typing in
  alwaysOnTop: true,
  show: false,
};

function createStrip() {
  win = new BrowserWindow({
    ...OVERLAY,
    ...stripBounds(),
    title: 'Tiny Car',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), backgroundThrottling: false, spellcheck: false },
  });
  lockDown(win);
  // The one window the strip may open. It's empty, and the strip draws in it.
  win.webContents.setWindowOpenHandler(({ url, frameName }) => (url === 'about:blank' && frameName === 'sky' && !sky
    ? { action: 'allow', overrideBrowserWindowOptions: { ...OVERLAY, ...skyBounds(), title: 'Tiny Car sky', webPreferences: { backgroundThrottling: false, spellcheck: false } } }
    : { action: 'deny' }));
  win.webContents.on('did-create-window', (made) => {
    sky = made;
    lockDown(sky);
    sky.setAlwaysOnTop(true, 'screen-saver');
    sky.setIgnoreMouseEvents(true);
    sky.on('closed', () => (sky = null));
  });
  win.setAlwaysOnTop(true, 'screen-saver');
  win.setIgnoreMouseEvents(true);
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  win.webContents.on('did-finish-load', () => {
    win.webContents.send('settings', save);
    applyVisibility();
  });
  win.on('closed', () => {
    win = null;
    app.quit();
  });
}

function applyVisibility() {
  if (!win) return;
  const show = !save.paused && !hiddenByFullscreen;
  // Throttling is off while the car is out, but it has to be on while it's hidden. Otherwise the page never hears that
  // it was hidden, gets out of step with its window, and ignores the mouse from then on: after every fullscreen game,
  // the car couldn't be picked up.
  if (show && !win.isVisible()) {
    win.showInactive();
    win.webContents.setBackgroundThrottling(false);
  }
  if (!show && win.isVisible()) {
    win.webContents.setBackgroundThrottling(true);
    win.hide();
  }
  if (!show && sky) sky.hide();
  win.webContents.send('running', show);
}

// ---------- the garage ----------
function openGarage() {
  if (garage) {
    if (garage.isMinimized()) garage.restore();
    garage.focus();
    return;
  }
  const area = targetDisplay().workAreaSize;
  garage = new BrowserWindow({
    width: Math.min(1250, area.width - 40),
    height: Math.min(900, area.height - 40),
    minWidth: 960,
    minHeight: 660,
    title: 'Tiny Car garage',
    backgroundColor: '#2b8c86',
    icon: path.join(__dirname, 'assets', 'tray.png'),
    autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'garage', 'preload.js'), spellcheck: false },
  });
  garage.setMenu(null);
  lockDown(garage);
  garage.loadFile(path.join(__dirname, 'garage', 'index.html'));
  garage.on('closed', () => {
    garage = null;
  });
}

function showGarageState() {
  if (!garage) return;
  garage.webContents.send('garage-state', {
    look: save.look,
    emotes: save.emotes,
    stats: save.stats,
    goals: save.goals,
    outfits: save.outfits,
    maxOutfits: loot.MAX_OUTFITS,
    owned: save.owned,
    fresh: save.fresh,
    combos: save.combos,
    miles: save.miles,
    nextDrop: save.nextDrop,
    dropEvery: loot.DROP_EVERY,
    extras: loot.totalExtras(save),
    tradeCost: loot.TRADE_COST,
    convoy,
    pals,
    scores: save.scores,
    cars: save.cars,
    shopName: save.shopName,
    visible: save.visible,
  });
}

function notice(text) {
  if (garage) garage.webContents.send('garage-notice', text);
  panel.say(text);
}

// ---------- activity ----------
let lastCursor = { x: -1, y: -1 };
const presses = new Presses();

function tick() {
  if (!win || !win.isVisible()) return;
  const active = input.poll();
  const cursor = screen.getCursorScreenPoint();
  const moved = cursor.x !== lastCursor.x || cursor.y !== lastCursor.y;
  lastCursor = cursor;
  const { push, taps } = presses.look({ changed: active, moved, at: input.lastAt(), now: performance.now() });
  if (taps) loot.tally(save, 'taps', taps);
  if (!push && !moved && !taps) return; // nothing, or a key that has been held down for a while
  const b = win.getBounds();
  win.webContents.send('activity', {
    x: cursor.x - b.x,
    y: cursor.y - b.y,
    // Input happened but the mouse stayed still: a key press, click or scroll.
    tap: push,
    taps: save.stats.taps,
    moved,
  });
}

function checkFullscreen() {
  const hide = save.hideInFullscreen && input.fullscreenAppRunning(input.monitorOf(win));
  if (hide !== hiddenByFullscreen) {
    hiddenByFullscreen = hide;
    applyVisibility();
  }
}

// ---------- the menu ----------
function menuState() {
  const trip = loot.onTrip(save);
  const people = convoy.state === 'on' ? convoy.people : [];
  return {
    miles: save.miles,
    ...Object.fromEntries(SWITCHES.map((key) => [key, save[key]])),
    mud: loot.mudReady(save),
    volume: save.volume,
    size: save.size,
    sizes: SIZES,
    scale: targetDisplay().scaleFactor,
    displays: screen.getAllDisplays().map((d, i) => ({ id: d.id, name: `${d.label || `Screen ${i + 1}`} (${d.size.width} x ${d.size.height})` })),
    displayId: targetDisplay().id,
    openAtLogin: app.isPackaged ? app.getLoginItemSettings().openAtLogin : null,
    outfits: save.outfits.map((o) => o.name),
    trip: trip && {
      place: Trips.place(trip),
      over: Trips.done(trip),
      done: Trips.total(trip),
      miles: Trips.length(trip),
      next: Trips.next(trip),
      legs: Trips.legs(trip),
      stops: Array.from({ length: Trips.LEGS }, (_, i) => Trips.stop(trip, i + 1)),
      crew: Object.keys(trip.miles).sort((a, b) => trip.miles[b] - trip.miles[a]).map((id) => ({ name: id === save.playerId ? 'You' : trip.names[id], miles: trip.miles[id] })),
    },
    tripsDone: Object.keys(save.tripsDone).length,
    name: save.name,
    outbox: save.outbox.map((m) => ({ id: m.id, to: m.to, what: m.kind === 'gift' ? Items.ITEMS[m.item].name : m.kind === 'note' ? `"${m.text}"` : m.prank })),
    asked: pals.asked,
    offers: pals.offers,
    convoy: { state: convoy.state, people },
    code: save.convoyCode,
    pals: pals.list.map(({ id, name, online, n }) => ({ id, name, online: !!online, n: n || 1 })),
    version: app.getVersion(),
    update: updates.status(),
    canUpdate: updates.available(),
    canUninstall: uninstall.available(),
  };
}
const SWITCHES = ['muted', 'quiet', 'paused', 'hideInFullscreen', 'counter', 'sets', 'visible', 'autoUpdate'];

function fromTray() {
  const { x, y, width, height } = tray.getBounds();
  const { workArea } = screen.getDisplayNearestPoint({ x, y });
  const above = y > workArea.y + workArea.height / 2;
  return { x: x + width / 2, y: above ? y - 6 : y + height + workArea.height };
}
const aboveCar = () => Math.round(Math.max(120, 63 * save.size)); // clear of it and its label
function fromCar(x) {
  const strip = stripBounds();
  return { x: strip.x + (Number.isFinite(x) ? x : strip.width / 2), y: strip.y + strip.height - aboveCar() };
}

function setSetting(key, value) {
  if (SWITCHES.includes(key)) {
    changed({ [key]: !!value });
    if (key === 'paused') applyVisibility();
    if (key === 'hideInFullscreen') checkFullscreen();
    if (key === 'autoUpdate' && value) updates.check();
  } else if (key === 'size' && goodSize(value)) {
    changed({ size: value });
    placeWindow();
  } else if (key === 'volume' && goodVolume(value)) {
    changed({ volume: value });
  } else if (key === 'displayId' && screen.getAllDisplays().some((d) => d.id === value)) {
    changed({ displayId: value });
    placeWindow();
  } else if (key === 'openAtLogin' && app.isPackaged) {
    app.setLoginItemSettings({ openAtLogin: !!value });
    refreshMenu();
  } else if (key === 'hotkey') {
    // One that doesn't work is dropped, and the one you had comes back.
    if (value === null || (panel.allowed(value) && panel.listenFor(value))) changed({ hotkey: value });
    panel.listenFor(save.hotkey);
    refreshMenu();
  }
}

const GO = {
  close: () => panel.close(),
  garage: () => (panel.close(), openGarage()),
  talk: () => (panel.close(), act('talk')),
  glass: () => (panel.close(), act('glass')),
  update: updates.install,
  check: () => updates.check(true),
  'keys-on': panel.pause,
  'keys-off': () => (panel.listenFor(save.hotkey), panel.show()),
  uninstall: () => (panel.close(), uninstall.available() && uninstall.ask()),
  quit: () => app.quit(),
};

// The icon by the clock: a click opens the menu. A right-click has the few things you'd want if that ever failed.
function refreshMenu() {
  panel.show();
  if (!tray) return;
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Open the menu', click: () => panel.open(fromTray()) },
    { label: 'Garage', click: openGarage },
    { label: save.paused ? 'Show the car' : 'Hide the car', click: () => setSetting('paused', !save.paused) },
    { type: 'separator' },
    { label: 'Quit', click: () => app.quit() },
  ]));
}

// ---------- requests from the strip and the garage ----------
const isItem = (id) => typeof id === 'string' && Object.hasOwn(Items.ITEMS, id);

function listen() {
  // Only the strip ever takes the mouse. The tall window is for looking at: once it has been clicked, Windows
  // stops passing clicks to the strip, and the car can't be picked up again until a restart.
  ipcMain.on('interactive', (_e, yes) => win && win.setIgnoreMouseEvents(!yes));
  ipcMain.on('sky', (_e, open) => {
    if (!win || !sky) return;
    if (!open || !win.isVisible()) return sky.hide();
    const bounds = skyBounds();
    sky.setBounds(bounds);
    sky.showInactive();
    win.webContents.send('sky', bounds.height);
  });
  ipcMain.on('menu', (_e, friendId, x) => {
    const friend = convoy.people.find((p) => p.id === friendId);
    panel.open(fromCar(x), friend ? { tab: 'friends', friend: friend.id } : {});
  });
  ipcMain.on('panel-ready', () => panel.window() && panel.ready());
  ipcMain.on('panel-set', (_e, key, value) => setSetting(key, value));
  ipcMain.on('panel-go', (_e, what) => Object.hasOwn(GO, what) && GO[what]());
  ipcMain.on('open-menu', (_e, tab) => panel.open({ ...screen.getCursorScreenPoint(), middle: true }, { tab }));
  ipcMain.on('drove', (_e, miles) => {
    if (Number.isFinite(miles) && miles > 0 && miles < 1) {
      loot.newDay(save);
      loot.tripMiles(save, miles);
      deliver([...loot.present(save), ...loot.drive(save, miles), ...tripCheck(convoy.people.map((p) => p.id))]);
      if (!save.trip) tripSettle();
    }
  });
  ipcMain.on('convoy', (_e, status) => {
    if (!status.people.length) chatLog = [];
    const who = (c) => c.people.map((p) => p.id).join();
    const moved = who(convoy) !== who(status);
    convoy = status;
    showTalkState();
    showGarageState();
    refreshMenu();
    panel.showPhotos();
    if (moved) tripSettle();
  });
  ipcMain.on('trips', (_e, list) => {
    save.trips = Trips.merge(save.trips, Trips.clean(list));
    tripSettle();
    changed();
  });
  // ---------- the friends list ----------
  ipcMain.on('pals', (_e, report) => {
    if (JSON.stringify(report) === JSON.stringify(pals)) return;
    const shows = () => JSON.stringify([pals.list.map((p) => [p.id, p.online, p.name, p.n]), pals.asked, pals.offers]);
    const before = shows();
    pals = report;
    // Friends can change their names.
    let renamed = false;
    for (const f of save.friends) {
      const now = pals.list.find((p) => p.id === f.id);
      if (now && now.online && now.name && now.name !== f.name) {
        f.name = Items.cleanName(now.name) || f.name;
        renamed = true;
      }
    }
    if (renamed) store();
    showGarageState();
    if (before !== shows()) refreshMenu();
  });
  ipcMain.on('pal-host', () => !save.convoyCode && changed({ convoyCode: newCode() }));
  ipcMain.on('pal-go', (_e, code) => {
    if (Items.cleanCode(code).length === 6 && code !== save.convoyCode) changed({ convoyCode: Items.cleanCode(code) });
  });
  ipcMain.on('befriended', (_e, friend) => {
    const f = cleanFriend(friend);
    if (!f || f.id === save.playerId) return;
    const others = save.friends.filter((x) => x.id !== f.id);
    if (others.length >= MAX_FRIENDS) return;
    changed({ friends: [...others, f] });
  });
  ipcMain.on('pal-add', (_e, id) => act('befriend', id));
  ipcMain.on('pal-join', (_e, id) => act('pal-join', id));
  ipcMain.on('pal-remove', (_e, id) => {
    loot.mailBack(save, (m) => m.to === id);
    changed({ friends: save.friends.filter((f) => f.id !== id) });
  });
  // ---------- mail ----------
  ipcMain.on('mail-send', (_e, to, mail) => {
    const friend = save.friends.find((f) => f.id === to);
    if (!friend || !mail) return;
    const muddy = mail.prank === 'mud' && !loot.mudReady(save);
    const sent = loot.sendMail(save, to, { ...mail, id: crypto.randomBytes(8).toString('hex') });
    const online = pals.list.some((p) => p.id === to && p.online);
    notice(muddy ? 'You get one mud bomb a day. Try again tomorrow.' : !sent ? `${friend.name} has enough mail waiting. Try again once they've been on.` : online ? `Sent to ${friend.name}.` : `${friend.name} gets it the next time you're both on.`);
    if (sent) changed();
  });
  ipcMain.on('mail-cancel', (_e, id) => loot.mailBack(save, (m) => m.id === id) && changed());
  ipcMain.on('mail-got', (_e, from, id) => {
    const m = save.outbox.find((x) => x.id === id && x.to === from);
    if (!m) return;
    save.outbox = save.outbox.filter((x) => x !== m);
    act('mail-got', from);
    changed();
  });
  // Saved first, then acknowledged, so it can't get lost on the way in.
  ipcMain.on('mail-in', (_e, from, mail) => {
    const friend = save.friends.find((f) => f.id === from);
    if (!friend || !mail || !loot.mailIn(save, from, friend.name, mail)) return;
    changed();
    act('mail-ack', from, String(mail.id));
  });
  ipcMain.on('mail-open', (_e, id) => {
    const m = loot.openMail(save, id);
    if (!m) return;
    if (m.kind === 'note') heardLine(m.name, m.text);
    if (m.drop) deliver([m.drop]);
    else changed();
  });
  ipcMain.on('pal-visible', (_e, on) => changed({ visible: !!on }));

  ipcMain.on('souvenir', (_e, friendId) => {
    const drop = loot.souvenir(save, String(friendId), new Date().toDateString());
    loot.tally(save, 'visits');
    if (drop) deliver([drop]);
    else {
      act('nothing-new');
      deliver([]);
    }
  });
  ipcMain.on('receive', (_e, item, from) => {
    if (isItem(item)) deliver([{ ...loot.grant(save, item), from: Items.cleanName(from) }]);
  });
  ipcMain.on('gave', (_e, item, arrived) => {
    if (arrived) loot.giveAway(save, item);
    changed();
    notice(arrived ? `${Items.ITEMS[item].name} delivered.` : "The gift didn't arrive, so you still have it. Try again in a moment.");
  });

  // Thrown, or it never landed and you get it back.
  ipcMain.on('mud', (_e, thrown) => {
    if (thrown) loot.throwMud(save);
    else loot.mudBack(save);
    changed();
  });

  // Small things the car did that count toward an achievement.
  ipcMain.on('did', (_e, what) => {
    if (!['honks', 'wins', 'crates', 'hats', 'pranks'].includes(what)) return;
    loot.tally(save, what);
    if (what !== 'honks') deliver([]);
  });
  ipcMain.on('hopped', (_e, score, won) => {
    loot.hopped(save, score, !!won);
    deliver([]);
  });
  ipcMain.on('raced', (_e, ms) => {
    loot.raced(save, ms);
    changed();
  });
  ipcMain.on('best', (_e, id, said) => {
    if (!/^[a-z0-9]{8,32}$/.test(String(id)) || id === save.playerId) return;
    const before = JSON.stringify(save.scores[id]);
    const beaten = loot.friendScore(save, id, said);
    if (beaten.length) act('beaten', beaten[0]);
    if (JSON.stringify(save.scores[id]) !== before) changed();
  });
  ipcMain.on('talk', (_e, x) => openTalk(x));
  ipcMain.on('talk-ready', showTalkState);
  ipcMain.on('talk-pin', (_e, on) => {
    save.talkPinned = !!on;
    store();
    showTalkState();
  });
  ipcMain.on('talk-close', () => talkWindow && talkWindow.close());
  ipcMain.on('heard', (_e, name, text) => heardLine(name, text));
  ipcMain.on('emote', (_e, id) => hasEmote(save.emotes, id) && act('emote', id));
  ipcMain.on('say', (_e, typed) => {
    const text = cleanText(typed);
    if (!text) return;
    heardLine(save.name, text);
    act('say', text);
  });

  ipcMain.on('garage-ready', showGarageState);
  ipcMain.on('equip', (_e, slot, id) => {
    if ((['scene', 'driver'].includes(slot) || Items.SLOTS.some((s) => s.id === slot)) && loot.equip(save, slot, id)) deliver([]);
  });
  ipcMain.on('outfit', (_e, what, value) => {
    const done = { save: () => loot.saveOutfit(save, value), wear: () => loot.wearOutfit(save, value), drop: () => loot.dropOutfit(save, value), surprise: () => (loot.surprise(save), true) }[what];
    if (done && done()) changed();
  });
  ipcMain.on('seen', (_e, ids) => {
    const fresh = save.fresh.filter((x) => !ids.includes(x));
    if (fresh.length < save.fresh.length) changed({ fresh });
  });
  ipcMain.on('hear', (_e, id) => isItem(id) && Items.ITEMS[id].slot === 'horn' && act('hear', id));
  ipcMain.on('trade', (_e, three) => { // one trade, or three in one go
    const got = [];
    while (got.length < (three === true ? 3 : 1)) {
      const one = loot.trade(save);
      if (!one) break;
      loot.tally(save, 'trades');
      got.push(one);
    }
    if (!got.length) return;
    deliver([]);
    if (garage) garage.webContents.send('garage-traded', got);
  });
  // The garage makes no sound itself: the car does it, so there's one volume and one mute.
  ipcMain.on('swap-sound', (_e, name) => ['swapin', 'swaptick', 'swapkick', 'prize', 'legendary'].includes(name) && act('sfx', name));
  ipcMain.on('gift', (_e, item, friendId) => {
    if (isItem(item) && loot.extras(save, item) && convoy.people.some((p) => p.id === friendId)) act('gift', friendId, item);
  });
  ipcMain.on('rename', (_e, name) => changed({ name: Items.cleanName(name) }));
  ipcMain.on('shop-name', (_e, text) => changed({ shopName: Items.cleanSign(text) }));
  ipcMain.on('join', (_e, typed) => {
    const code = typed === null ? newCode() : Items.cleanCode(typed);
    if (code.length !== 6) return;
    if (typed === null) clipboard.writeText(code);
    changed({ convoyCode: code });
  });
  ipcMain.on('copy-code', () => save.convoyCode && clipboard.writeText(save.convoyCode));
  ipcMain.on('leave', () => changed({ convoyCode: null }));
  ipcMain.on('act', (_e, what, id) => {
    if (['race', 'hop', 'honk', 'show-off', 'visit', 'bump', 'peel', 'steal', 'pie', 'tow', 'shrink', 'mud'].includes(what)) act(what, id);
  });
}

// ---------- start ----------
app.setAppUserModelId('com.tinycar.app');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required'); // lets the horn sound
// Nothing should go online outside convoys and the friends list, so Chromium's own background downloads are off.
app.commandLine.appendSwitch('disable-component-update');
app.commandLine.appendSwitch('disable-background-networking');
// That includes the spell checker, which fetches a dictionary for every session it sees.
app.on('session-created', (s) => {
  s.setSpellCheckerEnabled(false);
  if (process.platform !== 'darwin') s.setSpellCheckerLanguages([]);
});
// Lets two computers on the same home network find each other directly.
// The second one stops Chromium from treating a covered window as hidden, for the same reason as in applyVisibility.
// The third keeps a hidden car's timers going once a second instead of once a minute, so friends don't lose it.
app.commandLine.appendSwitch('disable-features', 'WebRtcHideLocalIpsWithMdns,CalculateNativeWinOcclusion,IntensiveWakeUpThrottling');

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  // Opening the app again brings a hidden car back and opens the garage.
  app.on('second-instance', () => {
    if (save.paused) changed({ paused: false });
    applyVisibility();
    openGarage();
  });

  app.whenReady().then(() => {
    load();
    snapSize();
    const firstRun = !fs.existsSync(saveFile());
    if (!save.resuming) save.paused = false; // launching it means you want to see it
    save.resuming = false;
    const updated = save.lastVersion && save.lastVersion !== app.getVersion();
    save.lastVersion = app.getVersion();
    store();
    tray = new Tray(nativeImage.createFromPath(path.join(__dirname, 'assets', 'tray.png')));
    tray.setToolTip('Tiny Car');
    tray.on('click', () => panel.toggle(fromTray()));
    panel.start({
      state: menuState,
      lockDown,
      keepOpen: () => smoke.on,
      photos: () => win.webContents.executeJavaScript('tinyPhotos()'),
    });
    panel.listenFor(save.hotkey);
    refreshMenu();
    listen();
    createStrip();
    if (firstRun || smoke.on) openGarage();
    if (updated) win.webContents.once('did-finish-load', () => setTimeout(() => act('updated', app.getVersion()), 3000));
    if (rescued) win.webContents.once('did-finish-load', () => setTimeout(() => act('tip', `SAVE WAS DAMAGED. BACK TO ${rescued}`), 6000));
    if (!save.toldMenu && panel.keys().works && !smoke.on) {
      setTimeout(() => {
        act('tip', `PRESS ${save.hotkey ? save.hotkey.replace('Control', 'CTRL').replace(/\+/g, ' + ').toUpperCase() : ''} FOR THE MENU`);
        save.toldMenu = true;
        store();
      }, firstRun ? 25000 : 12000);
    }
    if (smoke.on) smoke.run({ strip: () => win, sky: () => sky, garage: () => garage, talk: () => talkWindow, menu: panel, input, taps: () => save.stats.taps });
    else if (updates.available()) {
      updates.start({
        onChange: refreshMenu,
        justUpdated: !!updated,
        enabled: () => save.autoUpdate,
        busy: () => !!garage || hiddenByFullscreen,
        beforeRestart: () => {
          save.resuming = true;
          store();
        },
      });
    }

    if (smoke.leaving) smoke.leave(uninstall);

    for (const event of ['display-added', 'display-removed', 'display-metrics-changed']) {
      screen.on(event, () => {
        placeWindow();
        refreshMenu();
      });
    }
    setInterval(tick, TICK_MS);
    setInterval(checkFullscreen, 1000);
  });

  app.on('window-all-closed', () => app.quit());
}
