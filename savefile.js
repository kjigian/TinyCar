// Reads and writes the save so that a power cut can't take it.
//
// Renaming a finished file over the old one isn't enough by itself: Windows can remember the rename and still not have
// written what's inside, and after a crash the save is the right size and completely blank. So every write is pushed
// to the disk before the rename, and there are older copies to fall back on.
const fs = require('fs');
const path = require('path');

const DAYS = 7; // one copy for each of the last days you played
const folder = (file) => path.join(path.dirname(file), 'backups');
const days = (file) => {
  try {
    return fs.readdirSync(folder(file)).filter((f) => /^\d{4}-\d\d-\d\d\.json$/.test(f)).sort().reverse();
  } catch {
    return [];
  }
};

function write(file, text) {
  const tmp = `${file}.tmp`;
  const fd = fs.openSync(tmp, 'w');
  try {
    fs.writeFileSync(fd, text);
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
  fs.renameSync(tmp, file);
}

// The save inside a file, or null if there isn't a whole one.
function parse(file) {
  try {
    const found = JSON.parse(fs.readFileSync(file, 'utf8'));
    return found && typeof found === 'object' && !Array.isArray(found) ? found : null;
  } catch {
    return null;
  }
}

// { save, from }: from is null for a first run, 'save' normally, or the day of the copy that had to be used.
function read(file) {
  const save = parse(file);
  if (save) return { save, from: 'save' };
  if (fs.existsSync(file)) {
    try {
      fs.copyFileSync(file, `${file}.damaged`);
    } catch {
      // Nothing more to do.
    }
  }
  for (const day of days(file)) {
    const copy = parse(path.join(folder(file), day));
    if (copy) return { save: copy, from: day.slice(0, 10) };
  }
  return { save: {}, from: null };
}

// Puts today's copy aside, and lets go of the oldest.
function backUp(file, text, now = new Date()) {
  const two = (n) => String(n).padStart(2, '0');
  const today = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}.json`;
  fs.mkdirSync(folder(file), { recursive: true });
  write(path.join(folder(file), today), text);
  for (const old of days(file).slice(DAYS)) fs.rmSync(path.join(folder(file), old), { force: true });
}

module.exports = { read, write, backUp, DAYS };
