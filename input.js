// Tells the car "someone is using the computer" without ever seeing which key was pressed.
//
// GetLastInputInfo returns one number: when the last input happened. There is no keyboard
// hook here, so there is nothing in this app that could record what you type.
let readLastInput = null;
let readUserState = null;
let screenOf = null; // a number for the monitor a window is on
let frontWindow = null;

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

    const MonitorFromWindow = user32.func('intptr_t __stdcall MonitorFromWindow(intptr_t window, uint32 flags)');
    const GetForegroundWindow = user32.func('intptr_t __stdcall GetForegroundWindow()');
    screenOf = (window) => (window ? Number(MonitorFromWindow(window, 2)) : 0); // 2: the nearest, if it's between two
    frontWindow = () => Number(GetForegroundWindow());
  } catch (err) {
    console.error('Windows input check unavailable, using the slower fallback:', err.message);
  }
}

let last = null;
let seen = 0;
let lately = 0;

// True when there has been any input since the previous call.
function poll() {
  if (!readLastInput) { // whole seconds only, so at most one a second
    if (require('electron').powerMonitor.getSystemIdleTime() >= 1 || Date.now() - lately < 950) return false;
    lately = Date.now();
    return true;
  }
  const now = readLastInput();
  if (now === null) return false;
  const changed = last !== null && now !== last;
  last = now;
  if (changed) seen += 1;
  return changed;
}

// state is what Windows says is going on: 2 = a fullscreen app, 3 = a fullscreen game, 4 = presentation mode.
// It doesn't say on which monitor, but the app in question is always the one in front.
function hidesCar(state, itsScreen, ourScreen) {
  if (state === 4) return true;
  if (state !== 2 && state !== 3) return false;
  return !itsScreen || !ourScreen || itsScreen === ourScreen;
}

// ours: the monitor the car is on, from monitorOf. Without it, any monitor counts.
function fullscreenAppRunning(ours = 0) {
  if (!readUserState) return false;
  return hidesCar(readUserState(), screenOf(frontWindow()), ours);
}

// The monitor one of our windows is on.
function monitorOf(window) {
  if (!screenOf || !window || window.isDestroyed()) return 0;
  const handle = window.getNativeWindowHandle();
  return screenOf(handle.length >= 8 ? Number(handle.readBigInt64LE()) : handle.readInt32LE());
}

module.exports = {
  poll,
  lastAt: () => (readLastInput ? last : Date.now()),
  fullscreenAppRunning,
  hidesCar,
  monitorOf,
  front: () => { const koffi = require('koffi'); const u = koffi.load('user32.dll'); const f = (module.exports.f = module.exports.f || { w: u.func('intptr_t __stdcall GetForegroundWindow()'), c: u.func('int __stdcall GetClassNameA(intptr_t w, _Out_ uint8_t *b, int n)') }); const b = Buffer.alloc(100); const n = f.c(f.w(), b, 100); return b.toString('latin1', 0, n); },
  told: () => (readUserState ? [readUserState(), screenOf(frontWindow())] : null), // for the self-check's report
  status: () => (readLastInput ? 'native' : 'fallback'),
  seen: () => seen,
};
