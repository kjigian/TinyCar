// Keeps the app up to date from its GitHub releases.
// New versions download in the background, then install when nobody is using the computer
// (or when you quit, or when you pick "Restart to update" in the menu).
const { app, powerMonitor } = require('electron');
const { autoUpdater } = require('electron-updater');

const FIRST_CHECK = 15 * 1000;
const CHECK_EVERY = 3 * 60 * 60 * 1000;
const QUIET_SECONDS = 180; // the same wait as the car's nap

let status = { state: 'idle', version: null }; // idle, checking, downloading, ready or failed
let hooks = null;

function set(state, version = status.version) {
  status = { state, version };
  hooks.onChange();
}

// asked: someone clicked "Check for updates", which works even with automatic updates off.
function check(asked) {
  if (!hooks || (asked !== true && !hooks.enabled()) || ['checking', 'downloading', 'ready'].includes(status.state)) return;
  // Failures (no internet, GitHub down) also arrive as an 'error' event, handled below.
  autoUpdater.checkForUpdates().catch(() => {});
}

function install() {
  if (status.state !== 'ready') return;
  hooks.beforeRestart();
  autoUpdater.quitAndInstall(true, true); // no installer window, and start again afterwards
}

// enabled(): are automatic updates on? busy(): is now a bad time to restart?
function start(options) {
  hooks = options;
  autoUpdater.logger = null;
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('checking-for-update', () => set('checking'));
  autoUpdater.on('update-not-available', () => set('idle', null));
  autoUpdater.on('update-available', (info) => set('downloading', info.version));
  autoUpdater.on('update-downloaded', (info) => set('ready', info.version));
  autoUpdater.on('error', (err) => {
    console.error('Update check failed:', err.message);
    if (status.state !== 'ready') set('failed', null);
  });
  setTimeout(check, FIRST_CHECK);
  setInterval(check, CHECK_EVERY);
  setInterval(() => {
    if (status.state === 'ready' && hooks.enabled() && !hooks.busy() && powerMonitor.getSystemIdleTime() >= QUIET_SECONDS) install();
  }, 20 * 1000);
}

// Only a copy put there by the installer can replace itself.
const available = () => app.isPackaged && process.platform === 'win32';

module.exports = { start, check, install, available, status: () => status };
