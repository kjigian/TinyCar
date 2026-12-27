// Draws the garage's pictures and saves them in assets/pics: npm run pictures
// Drawing hundreds of them each time the garage opened took seconds and a lot of memory. Run this after changing how
// any part, background, driver or emote looks. The tests notice if it was forgotten.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { ICONS, VIEWS } = require('./icons');
const { SHOP, SIGNS } = require('./shop');

const ROOT = path.join(__dirname, '..');
const DIR = path.join(ROOT, 'assets', 'pics');
const STAMP = path.join(DIR, 'made-from.txt');

// Everything the garage loads before its own code. The files up to world.js do the drawing.
const scripts = () => [...fs.readFileSync(path.join(ROOT, 'garage', 'index.html'), 'utf8').matchAll(/<script src="\.\.\/([^"]+)"/g)].map((m) => m[1]);
function stamp() {
  const all = scripts();
  const drawing = all.slice(0, all.indexOf('renderer/world.js')).filter((f) => f.startsWith('renderer/'));
  const sum = crypto.createHash('sha256');
  for (const f of drawing) sum.update(fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n'));
  for (const f of ['icons.js', 'shop.js', 'pictures.html']) sum.update(fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\r\n/g, '\n'));
  return sum.digest('hex').slice(0, 20);
}

function painted(paint) {
  const art = [];
  paint((...rect) => art.push(rect));
  return art;
}

async function make() {
  const { app, BrowserWindow } = require('electron');
  const Items = require('../shared/items');
  const { EMOTES } = require('../shared/emotes');
  await app.whenReady();
  const win = new BrowserWindow({ show: false, webPreferences: { backgroundThrottling: false } });
  const js = (code) => win.webContents.executeJavaScript(code);
  await win.loadFile(path.join(__dirname, 'pictures.html'));
  for (const f of scripts()) {
    await js(`new Promise((done, bad) => document.head.append(Object.assign(document.createElement('script'), { src: ${JSON.stringify(`../${f}`)}, onload: () => done(), onerror: () => bad(new Error(${JSON.stringify(f)})) })))`);
  }
  const jobs = [
    ...Object.keys(Items.ITEMS).map((id) => [id, `part(${JSON.stringify(id)})`]),
    ...Items.DRIVERS.map((d) => [`driver.${d.id}`, `portrait(${JSON.stringify(d.id)})`]),
    ...Object.keys(EMOTES).map((id) => [`emote.${id}`, `save(Emotes.art(${JSON.stringify(id)}, 0.25), 4)`]),
    ...Items.STYLES.flatMap((s) => s.bodies).map((b) => [`scene.${b}`, `scene(${JSON.stringify(`body.${b}`)})`]),
    ...Object.entries(ICONS).map(([name, art]) => [`ui.${name}`, `save(Sprites.rows(...${JSON.stringify(art)}), 1)`]),
    ...Object.entries(VIEWS).map(([name, v]) => [`ui.${name}`, `view(${JSON.stringify(v.size)}, ${JSON.stringify(v.art || painted(v.paint))})`]),
    ...Object.entries(SHOP).map(([name, v]) => [`shop.${name}`, `view(${JSON.stringify(v.size)}, ${JSON.stringify(painted(v.paint))})`]),
    ...Object.entries(SIGNS).map(([name, s]) => [`sign.${name}`, `sign(${JSON.stringify(s)})`]),
  ];
  fs.mkdirSync(DIR, { recursive: true });
  const kept = new Set([path.basename(STAMP)]);
  let bytes = 0;
  for (const [name, code] of jobs) {
    const data = Buffer.from((await js(code)).split(',')[1], 'base64');
    fs.writeFileSync(path.join(DIR, `${name}.webp`), data);
    kept.add(`${name}.webp`);
    bytes += data.length;
  }
  for (const f of fs.readdirSync(DIR)) if (!kept.has(f)) fs.rmSync(path.join(DIR, f));
  fs.writeFileSync(STAMP, `${stamp()}\n`);
  console.log(`${jobs.length} pictures, ${Math.round(bytes / 1024)} KB`);
  app.quit();
}

module.exports = { DIR, STAMP, stamp };
if (process.versions.electron) {
  make().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
