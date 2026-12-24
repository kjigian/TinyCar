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

async function run({ strip, garage, talk, input }) {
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
      for (let i = 0; i < 180 && !looked(); i++) await wait(500);
      expect(looked(), 'the Windows check never finished looking');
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
    const faces = await talk().webContents.executeJavaScript('document.querySelectorAll("#emotes canvas").length');
    expect(faces >= 6, 'the talk window is empty');
    const shot = await win.webContents.capturePage();
    fs.writeFileSync(report.replace(/\.json$/, '.png'), shot.toPNG());
    expect(shot.toBitmap().some((byte) => byte !== 0), 'the strip drew nothing');
  } catch (err) {
    problems.push(`crashed: ${err.message}`);
  }
  fs.writeFileSync(report, JSON.stringify({ ok: problems.length === 0, problems, ...facts }, null, 2));
  app.exit(problems.length ? 1 : 0);
}

// The other half: --smoke-uninstall=keep or =all goes through with an uninstall, without the question.
const leaving = process.argv.find((a) => a.startsWith('--smoke-uninstall='));
function leave(uninstall) {
  app.setLoginItemSettings({ openAtLogin: true }); // so the check can see it being undone
  setTimeout(() => uninstall.run({ keep: leaving.endsWith('=keep') }), 12000);
}

module.exports = { on: !!report, run, leaving: !!leaving, leave };
