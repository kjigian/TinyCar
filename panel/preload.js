// The only calls the menu can make to the rest of the app.
const { contextBridge, ipcRenderer } = require('electron');

const on = (channel) => (fn) => ipcRenderer.on(channel, (_e, data) => fn(data));

contextBridge.exposeInMainWorld('panel', {
  onState: on('panel-state'),
  onPage: on('panel-page'),
  onPhotos: on('panel-photos'),
  onNotice: on('panel-notice'),
  ready: () => ipcRenderer.send('panel-ready'),
  set: (key, value) => ipcRenderer.send('panel-set', key, value),
  go: (what) => ipcRenderer.send('panel-go', what),
  act: (what, id) => ipcRenderer.send('act', what, id),
  wear: (index) => ipcRenderer.send('outfit', 'wear', index),
  join: (code) => ipcRenderer.send('join', code),
  joinPal: (id) => ipcRenderer.send('pal-join', id),
  addPal: (id) => ipcRenderer.send('pal-add', id),
  removePal: (id) => ipcRenderer.send('pal-remove', id),
  mail: (to, mail) => ipcRenderer.send('mail-send', to, mail),
  takeBack: (id) => ipcRenderer.send('mail-cancel', id),
  rename: (name) => ipcRenderer.send('rename', name),
  copyCode: () => ipcRenderer.send('copy-code'),
  leave: () => ipcRenderer.send('leave'),
});
