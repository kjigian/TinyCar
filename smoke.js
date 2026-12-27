// A self-check the release robot runs on a real Windows machine before anything is published:
//   "Tiny Car.exe" --smoke-test=C:\path\report.json
// It runs the normal app with a throwaway save for a few seconds, then writes down what it found.
const { app, screen } = require('electron');
const fs = require('fs');
const os = require('os');
const path = require('path');

const flag = process.argv.find((a) => a.startsWith('--smoke-test='));
const report = flag && flag.slice('--smoke-test='.length);

// Must run before anything reads the save folder.
if (report) app.setPath('userData', fs.mkdtempSync(path.join(os.tmpdir(), 'tiny-car-smoke-')));

async function run({ strip, sky, garage, talk, menu, input, taps }) {
  const problems = [];
  const facts = { version: app.getVersion(), platform: `${process.platform} ${os.release()}` };
  const expect = (ok, what) => ok || problems.push(what);
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  try {
    for (const w of [strip(), garage()]) {
      w.webContents.on('console-message', (e) => e.level === 'error' && problems.push(`page error: ${e.message}`));
    }
    // tests/windows.ps1 presses keys and looks for the window meanwhile, then says when it has seen enough.
    const looked = () => fs.existsSync(`${report}.looked`);
    if (process.argv.includes('--smoke-hold')) {
      // Meanwhile it holds a key down for a while, and covers the screen with another app's window.
      const told = (name) => fs.existsSync(`${report}.${name}`);
      const held = { most: 0 };
      const full = { seen: false, hid: false };
      for (let i = 0; i < 720 && !looked(); i++) {
        await wait(125);
        if (told('holding') && !told('released')) {
          if (held.before === undefined) held.before = taps();
          held.most = Math.max(held.most, taps() - held.before);
          held.gas = Math.max(held.gas || 0, (await strip().webContents.executeJavaScript('tinyCar()')).gas);
          held.later = (await strip().webContents.executeJavaScript('tinyCar()')).gas;
          held.counted = taps() - held.before;
        }
        full.told = [...new Set([...(full.told || []), JSON.stringify(input.told())])];
        if (input.fullscreenAppRunning()) {
          const ours = input.monitorOf(strip());
          Object.assign(full, { seen: true, monitor: ours !== 0, ours: input.fullscreenAppRunning(ours), elsewhere: input.fullscreenAppRunning(ours + 2) });
          if (!strip().isVisible()) full.hid = true;
        }
      }
      expect(looked(), 'the Windows check never finished looking');
      Object.assign(facts, { held, full });
      expect(held.counted >= 1 && held.counted <= 3, `a held key counted as ${held.counted} presses`);
      expect(held.gas > 0.5, 'a held key gave no gas');
      expect(held.later < 0.35, 'the car never eased off while a key was held');
      expect(full.seen && full.monitor && full.ours && full.hid, 'the car did not hide for a full-screen app on its monitor');
      expect(!full.elsewhere, 'the car would hide for a full-screen app on another monitor');
      await wait(1500);
    } else await wait(12000);
    const win = strip();
    win.webContents.send('action', { act: 'talk' });
    await wait(2500);
    const { workArea } = screen.getPrimaryDisplay();
    const b = win.getBounds();
    Object.assign(facts, { bounds: b, workArea, input: input.status(), activitySeen: input.seen() });
    expect(win.isVisible(), 'the strip is not showing');
    expect(win.isAlwaysOnTop(), 'the strip is not on top');
    expect(Math.abs(b.y + b.height - (workArea.y + workArea.height)) <= 1, 'the strip is not resting on the taskbar');
    expect(Math.abs(b.width - workArea.width) <= 1, 'the strip is not the full width');
    expect(process.platform !== 'win32' || input.status() === 'native', 'the Windows input check did not load');
    const page = await win.webContents.executeJavaScript(
      '({ parts: Object.keys(Items.ITEMS).length, moves: Object.keys(Items.ITEMS).filter((i) => Items.isBig(i) && !Moves[i]).length, online: typeof Peer })'
    );
    facts.parts = page.parts;
    expect(page.parts > 60, 'the parts did not load');
    expect(page.moves === 0, 'an epic or legendary is missing its move');
    expect(page.online === 'function', 'the convoy library did not load');
    const shown = await garage().webContents.executeJavaScript('document.querySelectorAll(".part").length');
    expect(shown > 0, 'the garage is empty');
    facts.garage = await garage().webContents.executeJavaScript(`({
      pictures: [...document.querySelectorAll('.part img')].filter((i) => i.naturalWidth > 20).length,
      lettering: document.fonts.check("18px 'Tiny Pixel'") && [...document.fonts].some((f) => f.status === 'loaded'),
    })`);
    expect(facts.garage.pictures > 5, 'the garage pictures did not load');
    expect(facts.garage.lettering, 'the lettering did not load');
    fs.writeFileSync(report.replace(/\.json$/, '-garage.png'), (await garage().webContents.capturePage()).toPNG());
    const faces = await talk().webContents.executeJavaScript('document.querySelectorAll("#emotes canvas").length');
    expect(faces >= 6, 'the talk window is empty');
    // The menu, one tab at a time.
    menu.open({ x: b.x + b.width / 2, y: b.y + 100 });
    await wait(2500);
    const page2 = menu.window().webContents;
    facts.menu = await page2.executeJavaScript(`({
      tabs: [...document.querySelectorAll('[role=tab]')].map((t) => {
        t.click();
        const shown = document.querySelector('main > section:not([hidden])');
        return [t.textContent, shown.querySelectorAll('button, input').length];
      }),
      wide: document.documentElement.scrollWidth <= innerWidth,
      photo: document.getElementById('me').naturalWidth,
    })`);
    fs.writeFileSync(report.replace(/\.json$/, '-menu.png'), (await page2.capturePage()).toPNG());
    expect(facts.menu.tabs.every(([, n]) => n >= 3) && facts.menu.wide && facts.menu.photo > 10, 'the menu is not right');
    menu.close();
    expect(process.platform !== 'win32' || menu.keys().works, 'the menu shortcut could not be set up');
    // Pick the car up, take it near the top of the monitor, let go, and see that it lands. On a real machine
    // tests/windows.ps1 does it with the real mouse; otherwise the page gets made-up mouse events.
    const where = () => win.webContents.executeJavaScript('tinyCar()');
    const real = process.argv.includes('--smoke-hold');
    const there = (name) => fs.existsSync(`${report}.${name}`);
    const mouse = (w, type, x, y) => w && w.webContents.sendInputEvent({ type, x: Math.round(x), y: Math.round(y), button: 'left', clickCount: 1, ...(type === 'mouseMove' && held ? { modifiers: ['leftButtonDown'] } : {}) });
    let held = false;
    let car = await where();
    let last = null;
    if (real) {
      for (let i = 0; i < 400 && !there('held'); i++) {
        car = await where();
        fs.writeFileSync(`${report}.car`, `${Math.round(b.x + car.x)} ${Math.round(b.y + car.y)} ${workArea.y}`);
        await wait(60);
      }
      expect(there('held'), 'the Windows check never picked the car up');
    } else {
      for (let i = 0; i < 60 && (car.x < 60 || car.x > b.width - 160); i++) {
        await wait(500);
        car = await where();
      }
      win.webContents.send('activity', { x: car.x, y: car.y, moved: true });
      await wait(500);
      car = await where();
      mouse(win, 'mouseMove', car.x, car.y);
      mouse(win, 'mouseDown', car.x, car.y);
      held = true;
      mouse(win, 'mouseMove', car.x, car.y - 40);
      await wait(400);
      for (let i = 1; i <= 20; i++) {
        last = [car.x, car.y - 40 - (i / 20) * (workArea.height - 240)];
        mouse(win, 'mouseMove', ...last);
        await wait(40);
      }
      await wait(400);
    }
    const top = await where();
    const tall = sky();
    facts.fullscreen = input.fullscreenAppRunning();
    expect(!facts.fullscreen, 'Windows takes the tall window for a fullscreen app');
    facts.lift = { up: Math.round(top.up), of: workArea.height, sky: tall ? tall.getBounds() : null };
    expect(tall && tall.isVisible(), 'the tall window did not open');
    expect(top.up > workArea.height * 0.6, 'the car could not be lifted up the screen');
    if (tall) {
      const high = await tall.webContents.capturePage();
      fs.writeFileSync(report.replace(/\.json$/, '-lift.png'), high.toPNG());
      expect(high.toBitmap().some((byte) => byte !== 0), 'the tall window drew nothing');
    }
    if (real) {
      fs.writeFileSync(`${report}.seen`, 'yes');
      for (let i = 0; i < 100 && !there('dropped'); i++) await wait(100);
    } else mouse(win, 'mouseUp', ...last);
    await wait(5000);
    facts.landed = await where();
    expect(facts.landed.up < 5 && !facts.landed.sky, 'the car did not come back down');
    expect(!tall || !tall.isVisible(), 'the tall window stayed open');
    // The mud bomb: covers the monitor, isn't taken for a fullscreen app, and goes away again.
    await win.webContents.executeJavaScript('tinyMud()');
    for (let i = 0; i < 80 && (await where()).mud !== 'wipe'; i++) await wait(100);
    const muddy = sky();
    expect((await where()).mud === 'wipe' && muddy && muddy.isVisible(), 'the mud did not cover the screen');
    expect(!input.fullscreenAppRunning(), 'Windows takes the muddy window for a fullscreen app');
    if (muddy) {
      const picture = await muddy.webContents.capturePage();
      fs.writeFileSync(report.replace(/\.json$/, '-mud.png'), picture.toPNG());
      const bytes = picture.toBitmap();
      let solid = 0;
      for (let i = 3; i < bytes.length; i += 4) if (bytes[i] > 200) solid += 1;
      facts.mud = Math.round((solid / (bytes.length / 4)) * 100);
      expect(facts.mud > 20 && facts.mud < 75, `mud covers ${facts.mud}% of the screen`);
    }
    // Wiped in rows, the way the mouse would.
    for (let y = b.height - 20, x = 0; y > b.height - workArea.height; y -= 80, x = b.width - x) {
      win.webContents.send('activity', { x, y, moved: true });
      await wait(70);
      win.webContents.send('activity', { x: b.width - x, y, moved: true });
      await wait(70);
    }
    for (let i = 0; i < 60 && (await where()).sky; i++) await wait(100);
    facts.wiped = await where();
    expect(!facts.wiped.mud && !facts.wiped.sky, 'the mud could not be wiped off');
    expect(!muddy || !muddy.isVisible(), 'the muddy window stayed open');
    const shot = await win.webContents.capturePage();
    fs.writeFileSync(report.replace(/\.json$/, '.png'), shot.toPNG());
    expect(shot.toBitmap().some((byte) => byte !== 0), 'the strip drew nothing');
  } catch (err) {
    problems.push(`crashed: ${err.message}`);
  }
  fs.writeFileSync(report, JSON.stringify({ ok: problems.length === 0, problems, ...facts }, null, 2));
  app.exit(problems.length ? 1 : 0);
}

// With --smoke-drag it only reports how high the car gets while tests/windows.ps1 moves the real mouse, which it does
// with Windows set to a bigger scale, like most laptops.
async function drags({ strip, sky, menu }) {
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const { workArea, scaleFactor } = screen.getPrimaryDisplay();
  const facts = { scaleFactor, lifts: [], menu: false, landed: null };
  const said = (name) => fs.existsSync(`${report}.${name}`);
  let top = 0;
  for (let i = 0; i < 1500 && !said('finished'); i++) {
    const b = strip().getBounds();
    const car = await strip().webContents.executeJavaScript('tinyCar()');
    const at = screen.dipToScreenPoint ? screen.dipToScreenPoint({ x: Math.round(b.x + car.x), y: Math.round(b.y + car.y) }) : { x: b.x + car.x, y: b.y + car.y };
    fs.writeFileSync(`${report}.car`, `${Math.round(at.x)} ${Math.round(at.y)} ${workArea.y}`);
    if (menu.window()) facts.menu = true;
    top = Math.max(top, car.up / workArea.height);
    if (car.up < 1 && !car.sky && top > 0) {
      facts.lifts.push(Math.round(top * 100));
      top = 0;
    }
    facts.landed = { up: Math.round(car.up), sky: car.sky, visible: !!sky() && sky().isVisible() };
    await wait(50);
  }
  const high = facts.lifts.filter((n) => n > 50).length;
  const ok = high === 3 && facts.menu && facts.landed.up < 5 && !facts.landed.sky && !facts.landed.visible;
  fs.writeFileSync(report, JSON.stringify({ ok, ...facts }, null, 2));
  app.exit(ok ? 0 : 1);
}

// The other half: --smoke-uninstall=keep or =all goes through with an uninstall, without the question.
const leaving = process.argv.find((a) => a.startsWith('--smoke-uninstall='));
function leave(uninstall) {
  app.setLoginItemSettings({ openAtLogin: true }); // so the check can see it being undone
  setTimeout(() => uninstall.run({ keep: leaving.endsWith('=keep') }), 12000);
}

module.exports = { on: !!report, run: process.argv.includes('--smoke-drag') ? drags : run, leaving: !!leaving, leave };
