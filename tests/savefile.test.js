const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const savefile = require('../savefile');

const place = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'tiny-car-save-')), 'settings.json');
const blank = (file) => fs.writeFileSync(file, Buffer.alloc(fs.statSync(file).size)); // what a power cut leaves: the right size, all zeros

test('a first run starts empty, and a good save comes straight back', () => {
  const file = place();
  assert.deepEqual(savefile.read(file), { save: {}, from: null });
  savefile.write(file, '{"miles":12}');
  assert.deepEqual(savefile.read(file), { save: { miles: 12 }, from: 'save' });
  assert.deepEqual(fs.readdirSync(path.dirname(file)), ['settings.json'], 'nothing left lying around');
});

test('a save blanked by a power cut comes back from the newest whole copy', () => {
  const file = place();
  savefile.backUp(file, '{"miles":100}', new Date(2026, 11, 30));
  savefile.backUp(file, '{"miles":200}', new Date(2026, 11, 31));
  savefile.write(file, '{"miles":210}');
  blank(file);
  assert.deepEqual(savefile.read(file), { save: { miles: 200 }, from: '2026-12-31' });
  blank(path.join(path.dirname(file), 'backups', '2026-12-31.json'));
  assert.deepEqual(savefile.read(file), { save: { miles: 100 }, from: '2026-12-30' });
  fs.rmSync(file);
  assert.equal(savefile.read(file).save.miles, 100, 'and when the save is gone altogether');
  for (const bad of ['', 'null', '[]', '7', '{"miles":']) {
    fs.writeFileSync(file, bad);
    assert.equal(savefile.read(file).save.miles, 100, JSON.stringify(bad));
  }
});

test('only the last week of copies is kept', () => {
  const file = place();
  for (let d = 1; d <= 12; d++) savefile.backUp(file, `{"miles":${d}}`, new Date(2027, 0, d));
  const kept = fs.readdirSync(path.join(path.dirname(file), 'backups')).sort();
  assert.equal(kept.length, savefile.DAYS);
  assert.equal(kept.at(-1), '2027-01-12.json');
});
