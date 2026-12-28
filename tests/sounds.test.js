// Every horn, signature move and small sound needs to exist, and so does every recording they ask for.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

const lists = { horns: {}, shows: {}, fx: {} };
const add = (list) => (id, loud, make, uses) => (list[id] = { loud, make, uses: [uses || []].flat() });
const page = vm.createContext({ Sound: { addHorn: add(lists.horns), addShow: add(lists.shows), addFx: add(lists.fx) } });
const files = ['shared/more.js', 'shared/items.js', 'renderer/recordings.js', 'renderer/band.js', 'renderer/horns.js', 'renderer/shows.js', 'renderer/newshows.js', 'renderer/fx.js'];
vm.runInContext(files.map(read).join('\n;') + '\n;globalThis.kept = { Items, Recordings };', page);
const { Items, Recordings } = page.kept;
const items = Object.values(Items.ITEMS);

test('every horn has a sound', () => {
  for (const { id } of items.filter((i) => i.slot === 'horn')) assert.ok(lists.horns[id], `${id} is silent`);
});

test('every set horn says something of its own', () => {
  for (const { id } of Items.STYLES) assert.ok(read('renderer/sound.js').includes(`'horn.${id}': `), `horn.${id} would just say BEEP`);
});

test('every signature move has a sound', () => {
  for (const { id } of items.filter((i) => Items.isBig(i.id))) assert.ok(lists.shows[id], `${id} is silent`);
});

test('every small sound the game plays exists', () => {
  const played = fs.readdirSync(path.join(__dirname, '../renderer')).filter((f) => f.endsWith('.js')).flatMap((f) => [...read(`renderer/${f}`).matchAll(/Sound\.fx\(([^)]*)\)/g)].flatMap((m) => [...m[1].matchAll(/'(\w+)'/g)].map((n) => n[1]).filter((n) => !['tow'].includes(n))));
  assert.ok(played.length > 25);
  for (const name of [...played, 'pie', 'mud', 'shrink']) assert.ok(lists.fx[name], `there is no sound called ${name}`);
});

test('sounds have the recordings they ask for', () => {
  for (const list of Object.values(lists)) for (const [id, { loud, make, uses }] of Object.entries(list)) {
    assert.ok(loud > 0 && loud < 20, `${id} has an odd loudness`);
    const asks = [...String(make).matchAll(/s\.clip\([^\n]*?, '(\w+)'/g)].map((m) => m[1]);
    for (const name of new Set([...asks, ...uses])) assert.ok(Recordings[name] && uses.includes(name) && asks.includes(name), `${id}: ${name} is missing or not needed`);
  }
});
