// The only calls the garage window can make to the rest of the app.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('garage', {
  onState: (fn) => ipcRenderer.on('garage-state', (_e, s) => fn(s)),
  onNotice: (fn) => ipcRenderer.on('garage-notice', (_e, text) => fn(text)),
  ready: () => ipcRenderer.send('garage-ready'),
  equip: (slot, id) => ipcRenderer.send('equip', slot, id),
  outfit: (what, value) => ipcRenderer.send('outfit', what, value),
  seen: (ids) => ipcRenderer.send('seen', ids),
  shopName: (text) => ipcRenderer.send('shop-name', text),
  trade: (three) => ipcRenderer.send('trade', three),
  onTraded: (fn) => ipcRenderer.on('garage-traded', (_e, got) => fn(got)),
  swapSound: (name) => ipcRenderer.send('swap-sound', name),
  gift: (item, friendId) => ipcRenderer.send('gift', item, friendId),
  mailPart: (item, friendId) => ipcRenderer.send('mail-send', friendId, { kind: 'gift', item }),
  menu: () => ipcRenderer.send('open-menu', 'friends'),
  emote: (id) => ipcRenderer.send('emote', id),
  honk: () => ipcRenderer.send('act', 'honk'),
  hear: (horn) => ipcRenderer.send('hear', horn),
});
