// Takes Tiny Car off the computer, using the same uninstaller that Windows Settings runs.
// What gets removed besides the app itself is listed in build/installer.nsh.
const { app, dialog } = require('electron');
const { spawn } = require('child_process');
const os = require('os');
const path = require('path');
const fs = require('original-fs').promises; // Electron's own fs would look inside app.asar
const { existsSync } = require('original-fs');
const updates = require('./updates');

const home = () => path.dirname(process.execPath);
const uninstaller = () => path.join(home(), 'Uninstall Tiny Car.exe');

// Only a copy put there by the installer has one.
const available = () => app.isPackaged && process.platform === 'win32' && existsSync(uninstaller());

async function sizeOf(folder) {
  let entries;
  try {
    entries = await fs.readdir(folder, { withFileTypes: true });
  } catch {
    return 0;
  }
  const sizes = await Promise.all(entries.map(async (entry) => {
    const full = path.join(folder, entry.name);
    if (entry.isDirectory()) return sizeOf(full);
    return fs.stat(full).then((s) => s.size, () => 0);
  }));
  return sizes.reduce((sum, size) => sum + size, 0);
}

function failed() {
  dialog.showErrorBox("Couldn't start the uninstaller", 'You can still remove Tiny Car in Windows Settings, under Apps, Installed apps.');
}

function run({ keep }) {
  updates.stop(); // or an update waiting to install would do so on the way out
  // Started from another folder, because Windows won't delete the one a program is sitting in.
  const child = spawn(uninstaller(), keep ? ['/S'] : ['/S', '--delete-app-data'], { cwd: os.tmpdir(), detached: true, stdio: 'ignore' });
  child.on('error', failed);
  child.on('spawn', () => {
    child.unref();
    app.exit(0);
  });
}

let asking = false;
async function ask() {
  if (asking) return;
  asking = true;
  try {
    const sizes = await Promise.all([home(), updates.folder(), app.getPath('userData')].map(sizeOf));
    const mb = Math.round(sizes.reduce((sum, size) => sum + size, 0) / 1e6);
    const { response, checkboxChecked } = await dialog.showMessageBox({
      type: 'question',
      title: 'Uninstall Tiny Car',
      message: 'Uninstall Tiny Car?',
      detail: `This removes the app, its shortcuts and its update files, and frees about ${mb} MB.\n\nIf the Tiny-Car-Setup file is still in your Downloads folder, you can delete that too.`,
      checkboxLabel: 'Keep my parts and miles in case I come back',
      buttons: ['Uninstall', 'Cancel'],
      defaultId: 1,
      cancelId: 1,
      noLink: true,
    });
    if (response === 0) run({ keep: checkboxChecked });
  } finally {
    asking = false;
  }
}

module.exports = { available, ask, run };
