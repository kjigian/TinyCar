// Things that several sounds are made of: drums, bells, a few instruments, and noises like fire, wind and rubble.
// They all play on a studio (see studio.js): name(s, when, ...).
const Band = (() => {
  const rnd = (a, b) => a + Math.random() * (b - a);
  const run = (n, make) => Array.from({ length: n }, (_, i) => make(i));

  // ---------- things that several horns are made of ----------
  // [times the pitch, loudness, seconds]
  const BELL = [[0.5, 0.5, 3.4], [1, 1, 2.6], [1.19, 0.55, 1.9], [1.5, 0.3, 1.5], [2, 0.6, 1.4], [2.51, 0.25, 0.8], [2.66, 0.2, 0.7], [3.01, 0.25, 0.6], [4.1, 0.15, 0.4], [5.4, 0.1, 0.25]];
  const SMALLBELL = [[1, 1, 1.1], [1.003, 0.5, 1], [2.76, 0.6, 0.6], [5.4, 0.35, 0.3], [8.9, 0.15, 0.15]];
  const CHIME = [[1, 1, 2], [2.0, 0.25, 1.1], [2.76, 0.35, 0.9], [5.4, 0.18, 0.4], [8.9, 0.08, 0.15]];
  const WOOD = [[1, 1, 0.5], [3.98, 0.35, 0.16], [9.9, 0.12, 0.06]];
  const TINE = [[1, 1, 1.3], [3, 0.12, 0.4], [6.27, 0.3, 0.3], [9.1, 0.06, 0.1]];
  const cymbal = (s, at, len, vol) => {
    s.air(at, len, 9000, { type: 'highpass', shape: 'ring', vol });
    s.air(at, len * 0.6, 5200, { q: 1.5, shape: 'ring', vol: vol * 0.8 });
  };
  const kick = (s, at, vol) => {
    s.thump(at, 170, 48, 0.28, vol);
    s.air(at, 0.02, 3000, { shape: 'ring', vol: vol * 0.3 });
  };
  const snare = (s, at, vol) => {
    s.thump(at, 260, 170, 0.12, vol * 0.6);
    s.air(at, 0.16, 3600, { type: 'highpass', shape: 'ring', vol: vol * 0.7 });
  };
  const clap = (s, at, vol, tone = 1) => {
    for (const d of [0, 0.009, 0.019]) s.air(at + d, d ? 0.09 : 0.02, 1250 * tone, { q: 1.6, shape: 'ring', vol });
  };
  const crowd = (s, at, len, vol) => {
    for (let t = 0; t < len; t += rnd(0.012, 0.03)) s.air(at + t, 0.08, 1250 * rnd(0.75, 1.5), { q: 1.6, shape: 'ring', vol: 1.7 * vol * rnd(0.3, 1) * Math.min(1, 0.4 + t * 3, (len - t) * 2.5) });
    s.air(at, len, 1500, { q: 0.4, vol: vol * 0.25, attack: 0.2, release: 0.5 });
  };
  const singers = (s, at, len, notes, o = {}) => notes.forEach((f) => {
    for (const off of [-9, 8]) s.throat(at + rnd(0, 0.03), len, f, { v: 'a', attack: 0.12, release: 0.25, breath: 0.03, vib: [rnd(4.8, 5.8), 22, 0.2], off, jit: 9, size: f > 350 ? 1.15 : 1, vol: 0.1, sharp: 8, ...o });
  });
  const power = (s, at, len, f, vol, o = {}) => { // an electric guitar through a loud amp
    const amp = s.box(['highpass', 90], ['drive', 14], ['peaking', 900, 0.8, 5], ['peaking', 2300, 1.2, 5], ['lowpass', 4200, 0.8], ['gain', vol]);
    for (const by of o.one ? [1] : [1, 1.5, 2]) s.pluck(at, f * by, len, { vol: 0.5, bright: 0.85, to: amp });
    if (o.sing) s.tone(at + 0.1, len - 0.1, f * 2, { wave: 'sawtooth', vol: 0.12, vib: [5.5, 35, 0.2], release: 0.3, to: amp });
  };
  const boom = (s, at, len, vol) => {
    s.thump(at, 120, 32, len, vol);
    s.air(at, len, [[0, 1400], [0.2, 320], [1, 70]], { type: 'lowpass', shape: 'ring', vol: vol * 1.2 });
  };
  const sparkle = (s, at, n, step, vol, lo = 2400) => run(n, (i) => s.ring(at + i * step + rnd(0, step * 0.5), lo * 2 ** rnd(0, 1.4), vol * rnd(0.4, 1), TINE));

  // ---------- music ----------
  // notes: [when, pitch, seconds]. play: one of the instruments below.
  const tune = (s, notes, play, vol) => notes.forEach(([at, f, len = 0.4]) => play(s, at, f, len, vol));
  const every = (freqs, from, step, len) => freqs.map((f, i) => f && [from + i * step, f, len]).filter(Boolean);
  const chime = (s, at, f, len, vol = 0.08) => s.ring(at, f, vol, TINE);
  const glock = (s, at, f, len, vol = 0.08) => s.ring(at, f, vol, [[1, 1, 1.4], [2.76, 0.4, 0.5], [5.4, 0.2, 0.2]]);
  const wood = (s, at, f, len, vol = 0.2) => {
    s.ring(at, f, vol, WOOD);
    s.air(at, 0.012, 1500, { shape: 'ring', vol: vol * 0.4 });
  };
  const harp = (s, at, f, len, vol = 0.25) => s.pluck(at, f, Math.max(len, 0.8), { vol, bright: 0.5 });
  const pizz = (s, at, f, len, vol = 0.35) => s.pluck(at, f, 0.28, { vol, bright: 0.35 });
  const trumpet = (s, at, f, len, vol = 0.1) => s.brass(at, len, f, { bright: 7, attack: 0.02, release: 0.05, vol });
  const flute = (s, at, f, len, vol = 0.1) => {
    s.tone(at, len, f, { vol, attack: 0.04, release: 0.06, vib: [5.2, 18, 0.15] });
    s.tone(at, len, f * 2, { vol: vol * 0.2, attack: 0.04, release: 0.06 });
    s.air(at, len, f * 1.02, { q: 5, vol: vol * 0.6, attack: 0.015, release: 0.05 });
  };
  const pipes = (s, at, f, len, vol = 0.045) => { // one key of an organ
    for (const [by, loud] of [[0.5, 0.5], [1, 1], [2, 0.7], [3, 0.35], [4, 0.45], [6, 0.18]]) s.tone(at, len, f * by, { vol: vol * loud, attack: 0.02, release: 0.06, off: rnd(-3, 3) });
  };
  const fairground = (s, at, f, len, vol = 0.05) => { // a little steam organ, a bit out of tune
    for (const [by, loud, off] of [[1, 1, -6], [1, 0.8, 8], [2, 0.5, 0], [4, 0.15, 4]]) s.tone(at, len, f * by, { wave: 'triangle', vol: vol * loud, attack: 0.02, release: 0.04, off, vib: [6, 12] });
    s.air(at, 0.03, f * 3, { q: 3, shape: 'ring', vol: vol * 0.8 });
  };
  const strings = (s, at, len, freqs, vol = 0.03, o = {}) => freqs.forEach((f) => {
    for (const off of [-9, 8]) s.tone(at, len, f, { wave: 'sawtooth', cut: o.cut || 1900, attack: 0.25, release: 0.4, jit: 5, vib: [5.2, 12, 0.3], ...o, off, vol });
  });
  const pad = (s, at, len, freqs, vol = 0.025) => freqs.forEach((f) => {
    for (const off of [-6, 7]) s.tone(at, len, f, { wave: 'triangle', cut: [[0, 600], [0.4, 2600], [1, 700]], attack: Math.min(0.6, len * 0.3), release: Math.min(1, len * 0.4), off, vol });
  });
  const toll = (s, at, f, vol = 0.13) => {
    s.ring(at, f, vol, BELL);
    s.air(at, 0.03, 1900, { shape: 'ring', vol: vol * 0.9 });
  };
  const timpani = (s, at, vol = 0.4, f = 82) => {
    s.thump(at, f * 1.25, f, 0.9, vol);
    s.air(at, 0.05, 500, { type: 'lowpass', shape: 'ring', vol: vol * 0.7 });
  };
  const taiko = (s, at, vol = 0.5) => {
    s.thump(at, 128, 66, 0.75, vol);
    s.thump(at, 215, 118, 0.3, vol * 0.4);
    s.air(at, 0.05, [[0, 1500], [1, 300]], { type: 'lowpass', shape: 'ring', vol: vol * 0.7 });
  };
  const roll = (s, at, len, vol) => { // a drum roll, getting louder
    for (let t = 0; t < len; t += 0.052) snare(s, at + t, vol * (0.3 + 0.7 * (t / len)));
  };

  // ---------- noises ----------
  const whoosh = (s, at, len, vol = 0.3, lo = 350, hi = 2600) => s.air(at, len, [[0, lo], [0.55, hi], [1, lo * 1.4]], { q: 1.3, shape: [[0.15, 0.25], [0.55, 1], [1, 0]], vol });
  const rise = (s, at, len, vol = 0.2, hi = 5200) => s.air(at, len, [[0, 250], [1, hi]], { q: 1.6, shape: [[0.6, 0.4], [0.97, 1], [1, 0]], vol });
  const wind = (s, at, len, vol = 0.2, p = [[0, 380], [0.3, 760], [0.6, 430], [0.8, 820], [1, 360]]) => {
    s.air(at, len, p, { q: 3.2, shape: [[0.2, 1], [0.8, 0.9], [1, 0]], vol });
    s.air(at, len, p.map(([x, f]) => [x, f * 0.5]), { q: 1, shape: [[0.2, 1], [0.8, 0.9], [1, 0]], vol: vol * 0.7 });
  };
  const fire = (s, at, len, vol = 0.3) => { // the roar, and then the crackle on top
    s.air(at, len, 420, { type: 'lowpass', q: 0.8, trem: [2.7, 0.35], shape: [[0.12, 1], [0.8, 0.8], [1, 0]], vol });
    s.air(at, len, 1500, { q: 0.6, trem: [3.9, 0.5], shape: [[0.12, 1], [0.8, 0.7], [1, 0]], vol: vol * 0.5 });
    for (let t = rnd(0, 0.1); t < len; t += rnd(0.03, 0.14)) s.air(at + t, rnd(0.003, 0.009), rnd(3200, 8000), { q: 2, shape: 'ring', vol: vol * rnd(0.1, 0.5) });
  };
  const jet = (s, at, len, vol = 0.4, o = {}) => { // rockets, burners and thrusters
    const shape = o.shape || [[0.15, 1], [0.8, 0.9], [1, 0]];
    const path = typeof o.path === 'object' ? o.path : [[0, o.path || 320], [1, o.path || 320]];
    const top = (o.top || 2600) / 2600;
    s.air(at, len, path.map(([x, f]) => [x, f * 1.6]), { type: 'lowpass', q: 0.3, shape, vol: vol * 0.75 });
    s.air(at, len, path.map(([x, f]) => [x, f * 4 * top]), { q: 0.35, shape, vol: vol * 0.8 });
    s.air(at, len, path.map(([x, f]) => [x, f * 9 * top]), { q: 0.5, shape, vol: vol * 0.3 });
    s.tone(at, len, o.pitch || 47, { wave: 'sawtooth', cut: 200, jit: 25, shape, vol: vol * 0.3 });
  };
  const motor = (s, at, len, path, vol = 0.12, o = {}) => { // an engine; the path is how fast it fires
    const to = s.box(['peaking', 260, 1.2, 8], ['drive', 5], ['lowpass', o.top || 2400], ['gain', 0.5]);
    s.tone(at, len, path, { wave: 'sawtooth', jit: 22, attack: 0.04, release: 0.12, ...o, vol, to });
    s.tone(at, len, path.map(([x, f]) => [x, f * 0.5]), { wave: 'square', jit: 22, attack: 0.04, release: 0.12, ...o, vol: vol * 0.7, to });
  };
  const stomp = (s, at, vol = 0.5) => { // something very big puts a foot down
    s.thump(at, 88, 30, 0.7, vol);
    s.air(at, 0.35, [[0, 700], [1, 90]], { type: 'lowpass', shape: 'ring', vol: vol * 0.9 });
    for (let i = 0; i < 5; i++) s.air(at + 0.05 + i * rnd(0.02, 0.05), 0.02, rnd(900, 3000), { q: 2, shape: 'ring', vol: vol * 0.16 });
  };
  const pebble = (s, at, vol) => { // one small stone, landing
    s.thump(at, rnd(500, 1100), rnd(250, 500), 0.035, vol);
    s.air(at, 0.02, rnd(1600, 3600), { q: 2, shape: 'ring', vol: vol * 0.6 });
  };
  const rubble = (s, at, len, vol = 0.3) => { // stone grinding on stone, and bits coming off
    s.air(at, len, 260, { type: 'lowpass', trem: [4.3, 0.4], shape: [[0.15, 1], [0.85, 0.8], [1, 0]], vol });
    s.air(at, len, 900, { q: 0.8, trem: [6.1, 0.5], shape: [[0.15, 1], [0.85, 0.8], [1, 0]], vol: vol * 0.45 });
    for (let t = 0; t < len; t += rnd(0.06, 0.22)) pebble(s, at + t, vol * rnd(0.05, 0.22));
  };
  const chisel = (s, at, vol = 0.25) => {
    s.ring(at, rnd(2500, 3300), vol * 0.5, [[1, 1, 0.12], [2.3, 0.6, 0.07]]);
    s.air(at, 0.03, 2600, { q: 0.8, shape: 'ring', vol });
    s.thump(at, 420, 210, 0.05, vol * 0.7);
  };
  const tick = (s, at, vol = 0.3, f = 2400) => {
    s.air(at, 0.012, f, { q: 3, shape: 'ring', vol });
    s.ring(at, f * 0.7, vol * 0.2, [[1, 1, 0.04], [2.6, 0.5, 0.025]]);
  };
  const clunk = (s, at, vol = 0.3) => {
    s.thump(at, 190, 85, 0.1, vol);
    s.air(at, 0.025, 1500, { q: 0.8, shape: 'ring', vol: vol * 0.8 });
    s.ring(at, 720, vol * 0.18, [[1, 1, 0.14], [1.7, 0.7, 0.1], [2.9, 0.4, 0.06]]);
  };
  const zap = (s, at, len, vol = 0.25) => { // loose electricity
    s.tone(at, len, 100, { wave: 'sawtooth', cut: 5200, jit: 90, trem: [57, 1, 'square'], shape: [[0.05, 1], [0.8, 0.8], [1, 0]], vol: vol * 0.5 });
    s.air(at, len, 4200, { q: 0.7, trem: [43, 1, 'square'], shape: [[0.05, 1], [0.8, 0.8], [1, 0]], vol });
  };
  const beam = (s, at, len, vol = 0.12) => { // a light that hums
    for (const f of [110, 165, 220, 331]) s.tone(at, len, f, { wave: 'sawtooth', cut: [[0, 300], [0.3, 1600], [1, 500]], q: 3, trem: [7, 0.5], attack: 0.2, release: 0.3, off: rnd(-8, 8), vol: vol * 0.4 });
    s.tone(at, len, [[0, 700], [0.5, 1000], [1, 700]], { vol: vol * 0.35, vib: [7, 60], attack: 0.2, release: 0.3 });
  };
  const pew = (s, at, vol = 0.14, k = 1) => {
    s.tone(at, 0.2, [[0, 3600 * k], [0.3, 1100 * k], [1, 170 * k]], { wave: 'sawtooth', cut: [[0, 9000], [1, 900]], q: 5, shape: 'ring', vol });
    s.tone(at, 0.2, [[0, 1800 * k], [0.3, 600 * k], [1, 90 * k]], { shape: 'ring', vol: vol * 1.2 });
  };
  const bubble = (s, at, f = 500, vol = 0.2) => s.tone(at, 0.09, [[0, f], [1, f * 2.1]], { shape: [[0.1, 1], [0.6, 0.6], [1, 0]], vol });
  const squelch = (s, at, len, lo = 260, hi = 950, vol = 0.4) => {
    s.air(at, len, [[0, lo], [0.6, hi], [1, lo * 1.6]], { q: 5, trem: [34, 0.75], shape: [[0.2, 1], [0.8, 0.8], [1, 0]], vol });
    s.tone(at, len, [[0, lo * 0.42], [0.6, hi * 0.42], [1, lo * 0.65]], { vol: vol * 0.24, jit: 60 });
  };
  const splat = (s, at, vol = 0.5) => {
    s.thump(at, 170, 60, 0.12, vol * 0.7);
    s.air(at, 0.07, 900, { q: 0.6, shape: 'ring', vol });
    squelch(s, at + 0.03, 0.2, 300, 1100, vol * 0.7);
    for (let i = 0; i < 6; i++) bubble(s, at + 0.12 + i * rnd(0.03, 0.07), rnd(350, 900), vol * 0.16);
  };
  const boing = (s, at, f = 170, vol = 0.25, len = 0.7) => {
    for (const [by, loud] of [[1, 1], [2, 0.5], [3.3, 0.25]]) s.tone(at, len, [[0, f * by * 1.5], [0.25, f * by], [1, f * by * 0.9]], { wave: 'triangle', shape: 'ring', vol: vol * loud, vib: [[[0, 15], [1, 24]], [[0, 420], [1, 30]]] });
  };
  const rustle = (s, at, len, vol = 0.25) => { // paper being handled
    s.air(at, len, 3800, { q: 0.6, trem: [27, 0.8], shape: [[0.2, 1], [1, 0]], vol: vol * 0.35 });
    for (let t = 0; t < len; t += rnd(0.008, 0.03)) s.air(at + t, rnd(0.005, 0.018), rnd(2400, 7500), { q: 1.4, shape: 'ring', vol: vol * rnd(0.2, 1) });
  };
  const fold = (s, at, vol = 0.3) => { // one sharp crease
    s.air(at, 0.09, [[0, 2200], [1, 5200]], { q: 1.1, shape: [[0.8, 1], [1, 0]], vol: vol * 0.6 });
    s.air(at + 0.09, 0.015, 3400, { q: 0.8, shape: 'ring', vol });
  };
  const tinkle = (s, at, n, step, vol = 0.05, lo = 2200) => run(n, (i) => s.ring(at + i * step + rnd(0, step), rnd(lo, lo * 3), vol * rnd(0.4, 1), [[1, 1, 0.4], [1.7, 0.6, 0.22], [2.9, 0.3, 0.1]]));
  const drops = (s, at, len, vol = 0.12) => { for (let t = 0; t < len; t += rnd(0.04, 0.16)) bubble(s, at + t, rnd(500, 1500), vol * rnd(0.3, 1)); };
  const rain = (s, at, len, vol = 0.12) => s.air(at, len, 5200, { q: 0.35, shape: [[0.2, 1], [0.8, 1], [1, 0]], vol });
  const flap = (s, at, vol = 0.4) => { // one beat of a big wing
    s.air(at, 0.26, [[0, 260], [0.4, 620], [1, 200]], { type: 'lowpass', shape: [[0.35, 1], [1, 0]], vol });
    s.air(at, 0.2, 1500, { q: 0.6, shape: [[0.4, 1], [1, 0]], vol: vol * 0.25 });
  };
  const steam = (s, at, len, vol = 0.2) => s.air(at, len, [[0, 3200], [1, 2100]], { q: 0.5, shape: [[0.1, 1], [1, 0]], vol });

  return {
    rnd, run, BELL, SMALLBELL, CHIME, WOOD, TINE, cymbal, kick, snare, clap, crowd, singers, power, boom, sparkle,
    tune, every, chime, glock, wood, harp, pizz, trumpet, flute, pipes, fairground, strings, pad, toll, timpani, taiko, roll,
    whoosh, rise, wind, fire, jet, motor, stomp, rubble, chisel, tick, clunk, zap, beam, pew, bubble, squelch, splat, boing, rustle, fold, tinkle, drops, rain, flap, steam,
  };
})();
