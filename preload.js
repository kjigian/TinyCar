// The only calls the desktop strip can make to the rest of the app.
const { contextBridge, ipcRenderer } = require('electron');

const on = (channel) => (fn) => ipcRenderer.on(channel, (_e, data) => fn(data));

contextBridge.exposeInMainWorld('desk', {
  onSettings: on('settings'),
  onActivity: on('activity'),
  onRunning: on('running'),
  onDrops: on('drops'),
  onAction: on('action'),
  onSky: on('sky'),
  sky: (open) => ipcRenderer.send('sky', !!open),
  setInteractive: (yes) => ipcRenderer.send('interactive', yes),
  openMenu: (friendId, x) => ipcRenderer.send('menu', friendId, x),
  hopped: (score, won) => ipcRenderer.send('hopped', score, won),
  mailIn: (from, mail) => ipcRenderer.send('mail-in', from, mail),
  mailGot: (from, id) => ipcRenderer.send('mail-got', from, id),
  mailOpen: (id) => ipcRenderer.send('mail-open', id),
  raced: (ms) => ipcRenderer.send('raced', ms),
  best: (id, said) => ipcRenderer.send('best', id, said),
  mud: (thrown) => ipcRenderer.send('mud', !!thrown),
  did: (what) => ipcRenderer.send('did', what),
  talk: (x) => ipcRenderer.send('talk', x),
  heard: (name, text) => ipcRenderer.send('heard', name, text),
  trips: (list) => ipcRenderer.send('trips', list),
  drove: (miles) => ipcRenderer.send('drove', miles),
  convoy: (status) => ipcRenderer.send('convoy', status),
  equip: (item) => ipcRenderer.send('equip', item.split('.')[0], item),
  scene: (body) => ipcRenderer.send('equip', 'scene', body),
  souvenir: (friendId) => ipcRenderer.send('souvenir', friendId),
  receive: (item, from) => ipcRenderer.send('receive', item, from),
  pals: (report) => ipcRenderer.send('pals', report),
  palHost: () => ipcRenderer.send('pal-host'),
  palGo: (code) => ipcRenderer.send('pal-go', code),
  befriend: (friend) => ipcRenderer.send('befriended', friend),
  gave: (item, arrived) => ipcRenderer.send('gave', item, arrived),
});
