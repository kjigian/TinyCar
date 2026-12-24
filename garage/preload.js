// The only calls the garage window can make to the rest of the app.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('garage', {
  onState: (fn) => ipcRenderer.on('garage-state', (_e, s) => fn(s)),
  onNotice: (fn) => ipcRenderer.on('garage-notice', (_e, text) => fn(text)),
  ready: () => ipcRenderer.send('garage-ready'),
  equip: (slot, id) => ipcRenderer.send('equip', slot, id),
  scene: (body) => ipcRenderer.send('equip', 'scene', body),
  outfit: (what, value) => ipcRenderer.send('outfit', what, value),
  seen: (id) => ipcRenderer.send('seen', id),
  trade: () => ipcRenderer.send('trade'),
  gift: (item, friendId) => ipcRenderer.send('gift', item, friendId),
  rename: (name) => ipcRenderer.send('rename', name),
  join: (code) => ipcRenderer.send('join', code),
  copyCode: () => ipcRenderer.send('copy-code'),
  addPal: (id) => ipcRenderer.send('pal-add', id),
  joinPal: (id) => ipcRenderer.send('pal-join', id),
  removePal: (id) => ipcRenderer.send('pal-remove', id),
  sendMail: (to, mail) => ipcRenderer.send('mail-send', to, mail),
  cancelMail: (id) => ipcRenderer.send('mail-cancel', id),
  setVisible: (on) => ipcRenderer.send('pal-visible', on),
  leave: () => ipcRenderer.send('leave'),
  uninstall: () => ipcRenderer.send('uninstall'),
  act: (act, id) => ipcRenderer.send('act', act, id),
  emote: (id) => ipcRenderer.send('emote', id),
  honkTest: () => ipcRenderer.send('act', 'honk'),
});
