// The only calls the little talk window can make to the rest of the app.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('talk', {
  onState: (fn) => ipcRenderer.on('talk-state', (_e, s) => fn(s)),
  ready: () => ipcRenderer.send('talk-ready'),
  emote: (id) => ipcRenderer.send('emote', id),
  say: (text) => ipcRenderer.send('say', text),
  pin: (on) => ipcRenderer.send('talk-pin', on),
  close: () => ipcRenderer.send('talk-close'),
});
