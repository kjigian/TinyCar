// The menu: a small window with games, friends and settings, and the shortcut that opens it from anywhere.
const { BrowserWindow, globalShortcut, screen } = require('electron');
const path = require('path');

const [WIDTH, HEIGHT] = [388, 600];
// One key with Ctrl or Alt held, so it can't be something you'd type by accident.
const KEYS = /^(?=.*(Control|Alt)\+)(Control\+)?(Alt\+)?(Shift\+)?([A-Z0-9]|F([1-9]|1[0-2])|Space)$/;

let hooks = null; // { state, icon, lockDown, keepOpen, photos }
let win = null;
let page = null; // what to show first: { tab, friend }
let closedAt = 0;
let keys = { wanted: null, works: false };

function show() {
  if (!win) return;
  win.webContents.send('panel-state', { ...hooks.state(), hotkey: keys.wanted, hotkeyWorks: keys.works });
}

async function showPhotos() {
  if (!win) return;
  const photos = await hooks.photos().catch(() => null);
  if (win && photos) win.webContents.send('panel-photos', photos);
}

// `near` is where it opens: { x, y } with x its middle and y its bottom edge, or its middle too with `middle`.
function open(near, { tab = null, friend = null } = {}) {
  page = { tab, friend };
  if (win) {
    win.webContents.send('panel-page', page);
    win.focus();
    return;
  }
  const area = screen.getDisplayNearestPoint({ x: Math.round(near.x), y: Math.round(near.y) }).workArea;
  const height = Math.min(HEIGHT, area.height - 16);
  const within = (n, lo, hi) => Math.round(Math.max(lo, Math.min(n, hi)));
  win = new BrowserWindow({
    width: WIDTH,
    height,
    x: within(near.x - WIDTH / 2, area.x + 8, area.x + area.width - WIDTH - 8),
    y: within(near.y - (near.middle ? height / 2 : height), area.y + 8, area.y + area.height - height - 8),
    frame: false,
    resizable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    show: false,
    backgroundColor: '#2b8c86',
    title: 'Tiny Car menu',
    webPreferences: { preload: path.join(__dirname, 'panel', 'preload.js'), spellcheck: false },
  });
  const w = win;
  w.setAlwaysOnTop(true, 'screen-saver');
  hooks.lockDown(w);
  w.loadFile(path.join(__dirname, 'panel', 'index.html'));
  w.once('ready-to-show', () => w.show());
  w.on('blur', () => !hooks.keepOpen() && !w.isDestroyed() && w.close());
  w.on('closed', () => {
    win = null;
    closedAt = Date.now();
    listenFor(keys.wanted); // in case it was closed in the middle of picking a new one
  });
}

// A line at the bottom for a few seconds: mail sent, a gift delivered.
function say(text) {
  if (win) win.webContents.send('panel-notice', text);
}

function close() {
  if (win) win.close();
}

// Clicking the tray icon takes the focus away first, which closes the menu. That click shouldn't open it again.
function toggle(near) {
  if (win) close();
  else if (Date.now() - closedAt > 300) open(near);
}

function ready() {
  show();
  win.webContents.send('panel-page', page);
  showPhotos();
}

// ---------- the shortcut ----------
// Windows tells the app when these exact keys go down together. It never sees any others.
function listenFor(wanted) {
  globalShortcut.unregisterAll();
  const clean = KEYS.test(wanted || '') ? wanted : null;
  let works = false;
  try {
    works = !!clean && globalShortcut.register(clean, () => toggle({ ...screen.getCursorScreenPoint(), middle: true }));
  } catch {
    // Not a combination Windows allows.
  }
  keys = { wanted: clean, works };
  return works;
}

module.exports = {
  start: (h) => (hooks = h),
  open, close, toggle, ready, show, say, showPhotos, listenFor,
  pause: () => globalShortcut.unregisterAll(), // while you're pressing a new one
  allowed: (wanted) => KEYS.test(wanted || ''),
  window: () => win,
  keys: () => keys,
};
