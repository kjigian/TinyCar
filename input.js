// Tells the car "someone is using the computer" without ever seeing which key was pressed.
//
// GetLastInputInfo returns one number: when the last input happened. There is no keyboard
// hook here, so there is nothing in this app that could record what you type.
const { powerMonitor } = require('electron');

let readLastInput = null;
let readUserState = null;

if (process.platform === 'win32') {
  try {
    const koffi = require('koffi');
    const user32 = koffi.load('user32.dll');
    const shell32 = koffi.load('shell32.dll');

    const LASTINPUTINFO = koffi.struct('LASTINPUTINFO', { cbSize: 'uint32', dwTime: 'uint32' });
    const GetLastInputInfo = user32.func(
      'int __stdcall GetLastInputInfo(_Inout_ LASTINPUTINFO *info)'
    );
    const cbSize = koffi.sizeof(LASTINPUTINFO);
    readLastInput = () => {
      const info = { cbSize, dwTime: 0 };
      return GetLastInputInfo(info) ? info.dwTime : null;
    };

    const SHQueryUserNotificationState = shell32.func(
      'int __stdcall SHQueryUserNotificationState(_Out_ int *state)'
    );
    readUserState = () => {
      const out = [0];
      return SHQueryUserNotificationState(out) === 0 ? out[0] : null;
    };
  } catch (err) {
    console.error('Windows input check unavailable, using the slower fallback:', err.message);
  }
}

let last = null;
let seen = 0;

// True when there has been any input since the previous call.
function poll() {
  if (!readLastInput) return powerMonitor.getSystemIdleTime() < 1;
  const now = readLastInput();
  if (now === null) return false;
  const changed = last !== null && now !== last;
  last = now;
  if (changed) seen += 1;
  return changed;
}

// 2 = a fullscreen app, 3 = a fullscreen game, 4 = presentation mode.
function fullscreenAppRunning() {
  if (!readUserState) return false;
  const state = readUserState();
  return state === 2 || state === 3 || state === 4;
}

module.exports = {
  poll,
  fullscreenAppRunning,
  status: () => (readLastInput ? 'native' : 'fallback'),
  seen: () => seen,
  raw: () => (readLastInput ? readLastInput() : null),
};
