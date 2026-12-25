// Every horn in the game needs a sound of its own, and every recording a horn asks for has to be there.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

test('every horn has a sound', () => {
  const horns = {};
  const page = vm.createContext({ Sound: { addHorn: (id, loud, make, uses) => (horns[id] = { loud, make, uses }) } });
  vm.runInContext(['shared/more.js', 'shared/items.js', 'renderer/recordings.js', 'renderer/horns.js'].map(read).join('\n;') + '\n;globalThis.kept = { Items, Recordings };', page);
  const { Items, Recordings } = page.kept;
  for (const item of Object.values(Items.ITEMS).filter((i) => i.slot === 'horn')) {
    const horn = horns[item.id];
    assert.ok(horn, `${item.id} is silent`);
    assert.ok(horn.loud > 0 && horn.loud < 20, `${item.id} has an odd loudness`);
    const asks = [...String(horn.make).matchAll(/s\.clip\([^,]+, '(\w+)'/g)].map((m) => m[1]);
    assert.ok(asks.every((name) => name === horn.uses && Recordings[name]), `${item.id} asks for a recording that isn't loaded`);
  }
});
