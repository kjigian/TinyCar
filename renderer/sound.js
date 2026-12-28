// Every sound is made on the spot, so there are no audio files. note() is the plain retro beep; studio.js has the
// real instruments.
const Sound = (() => {
  let ctx = null;
  let desk = null; // what everything is played through, so that a pile of horns can't get painfully loud
  let busyUntil = 0;
  let resting = 0;
  let volume = 1;

  // One note: start and length in seconds, frequency gliding from f0 to f1.
  function note(at, len, f0, f1, { type = 'square', vol = 0.035, out }) {
    const t = ctx.currentTime + 0.01 + at;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, t);
    osc.frequency.exponentialRampToValueAtTime(f1, t + len);
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(vol, t + 0.01);
    amp.gain.setValueAtTime(vol, t + Math.max(0.02, len - 0.03));
    amp.gain.linearRampToValueAtTime(0, t + len);
    osc.connect(amp).connect(out);
    osc.start(t);
    osc.stop(t + len + 0.02);
  }

  const HORNS = {}; // see horns.js

  const SHOWS = {}; // signature moves: see shows.js
  const BEEPS = {}; // the moves that are still beeps
  const FX = {}; // everything small: see fx.js

  const WORDS = {
    'horn.beep': 'BEEP!', 'horn.quack': 'QUACK!', 'horn.clown': 'HONK!', 'horn.train': 'CHOO!',
    'horn.trombone': 'WOMP WOMP', 'horn.laser': 'PEW!',
    'horn.cow': 'MOO', 'horn.bell': 'RING RING!', 'horn.robot': 'BEEP BOOP', 'horn.whale': 'WOOOOO', 'horn.choir': 'AAAAH', 'horn.giant': 'BWAAAAMP',
    'horn.cat': 'MEOW', 'horn.dog': 'WOOF WOOF', 'horn.sheep': 'BAAAA', 'horn.doorbell': 'DING DONG', 'horn.phone': 'RING RING', 'horn.whistle': 'TWEEET!', 'horn.spring': 'BOING!',
    'horn.ribbit': 'RIBBIT', 'horn.cuckoo': 'CUCKOO', 'horn.rooster': 'COCK A DOODLE DOO', 'horn.arcade': 'LEVEL UP!', 'horn.opera': 'LAAAAAA',
    'horn.clay': 'SPLOP!', 'horn.manga': 'DON DON!', 'horn.comic': 'KAPOW!', 'horn.marble': 'PLING', 'horn.aero': 'TA DAAA', 'horn.leaded': 'BONG BONG', 'horn.paper': 'POP!', 'horn.retro': 'BIP BIP BWEE!',
    'horn.felt': 'ZIIIIP!', 'horn.toon': 'AH OO GAH!', 'horn.chalk': 'SKREEEEE', 'horn.foil': 'SQUEEEAK', 'horn.print': 'TOK TOK TOK',
    'horn.scribe': 'TOOT TOOT TOO!', 'horn.sign': 'BZZT POP BZZZT', 'horn.studs': 'CLICK AAARGH!', 'horn.ascii': 'EH EH EH EH CHUNK', 'horn.frozen': 'CRRRK PEW CRACK',
  };

  // Nothing runs while it is quiet: the sound card is let go a few seconds after the last sound.
  function rest() {
    clearTimeout(resting);
    resting = setTimeout(() => (ctx.currentTime < busyUntil + 3 ? rest() : ctx.suspend()), 4000);
  }

  const gain = () => volume ** 2; // ears hear this as even steps
  function open() {
    ctx = ctx || new AudioContext();
    ctx.resume();
    if (!desk || desk.to !== ctx.destination) {
      const limit = ctx.createDynamicsCompressor();
      Object.entries({ threshold: -10, knee: 6, ratio: 12, attack: 0.002, release: 0.12 }).forEach(([k, v]) => (limit[k].value = v));
      const master = ctx.createGain(); // your volume, last of all
      master.gain.value = gain();
      limit.connect(master).connect(ctx.destination);
      desk = { to: ctx.destination, in: limit, master, rooms: {} };
    }
    rest();
  }
  // Recordings are unpacked when first heard, and only the last few are kept.
  const clips = new Map();
  async function unpack(name) {
    const had = clips.get(name);
    clips.delete(name);
    clips.set(name, had || (await ctx.decodeAudioData(Uint8Array.from(atob(Recordings[name]), (c) => c.charCodeAt(0)).buffer)));
    if (clips.size > 10) clips.delete(clips.keys().next().value);
  }
  const until = (t) => (busyUntil = Math.max(busyUntil, t));

  // Plays one of the lists below: make(studio, more).
  async function perform({ loud, make, uses = [] }, volume = 1, more) {
    open();
    if (uses.length) {
      until(ctx.currentTime + 1);
      await Promise.all(uses.map(unpack));
    }
    const out = ctx.createGain();
    out.gain.value = loud * volume;
    out.connect(desk.in);
    const s = Studio(ctx, out, (name, echo) => {
      if (!desk.rooms[name]) {
        desk.rooms[name] = ctx.createConvolver();
        desk.rooms[name].normalize = false;
        desk.rooms[name].buffer = echo();
        desk.rooms[name].connect(desk.in);
      }
      return desk.rooms[name];
    }, until, clips);
    s.note = (at, len, f0, f1, o) => note(at, len, f0, f1, { out, ...o });
    make(s, more);
    return out;
  }

  return {
    // What a horn says. How it sounds is in horns.js.
    say: (id, word) => (WORDS[id] = word),
    // loud evens them out. uses: recordings it needs.
    addHorn: (id, loud, make, uses) => (HORNS[id] = { loud, make, uses: uses && [uses].flat() }),
    addFx: (name, loud, make, uses) => (FX[name] = { loud, make, uses }),
    addShow(id, loud, make, uses) {
      SHOWS[id] = { loud, uses, make: (s) => make({ ...s, plain: () => BEEPS[id].forEach(([at, len, f0, f1, type, vol]) => s.note(at, len, f0, f1, { type, vol })) }) };
    },
    addBeeps: (id, notes) => (BEEPS[id] = notes),
    // 0 to 1. Sounds that are already playing follow it.
    setVolume(to) {
      volume = to;
      if (desk) desk.master.gain.setTargetAtTime(gain(), ctx.currentTime, 0.02);
    },
    word: (id) => WORDS[id] || 'BEEP!',
    horn: (id, volume) => perform(HORNS[id] || HORNS['horn.beep'], volume),
    // Gives back a way to fade it out, for when the show is cut short.
    move(id, volume) {
      const playing = perform(SHOWS[id], volume);
      return () => playing.then((out) => out.gain.setTargetAtTime(0, ctx.currentTime, 0.12));
    },
    fx: (name, volume, more) => perform(FX[name], volume, more),
  };
})();
