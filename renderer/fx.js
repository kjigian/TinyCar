// The small sounds: crates, prizes, pranks, races, Frog Hop, chat.
// fx(name, loudness, what to play, recordings it needs)
(() => {
  const fx = (name, loud, make, ...uses) => Sound.addFx(name, loud, make, uses);
  const B = Band;
  const { rnd, run } = B;

  // ---------- crates and prizes ----------
  fx('rumble', 0.193, (s, seconds) => { // something wants out
    for (let at = 0; at < seconds; at += rnd(0.07, 0.13) * (1.3 - (at / seconds) * 0.6)) {
      const k = 0.3 + 0.7 * (at / seconds);
      B.wood(s, at, rnd(150, 290), 0.1, 0.22 * k);
      s.thump(at, 170, 80, 0.07, 0.2 * k);
    }
    s.tone(0, seconds, [[0, 82], [1, 247]], { wave: 'sawtooth', cut: [[0, 200], [1, 1800]], q: 3, shape: [[0.95, 1], [1, 0]], vol: 0.07 });
    B.rise(s, 0, seconds, 0.12);
  });
  const lid = (s) => {
    s.thump(0, 230, 95, 0.12, 0.3);
    B.wood(s, 0, 210, 0.1, 0.25);
  };
  fx('prize', 0.258, (s) => {
    lid(s);
    [523, 659, 784, 1047].forEach((f, i) => {
      B.glock(s, 0.04 + i * 0.075, f, 1, 0.08);
      B.pizz(s, 0.04 + i * 0.075, f / 2, 0.2, 0.2);
    });
    s.room('room', 0.35);
  });
  fx('epic', 0.429, (s) => {
    lid(s);
    B.tune(s, [[0.02, 523, 0.12], [0.14, 659, 0.12], [0.26, 784, 0.12], [0.38, 1047, 0.95]], B.trumpet, 0.1);
    for (const f of [262, 330, 392]) s.brass(0.38, 1, f, { attack: 0.02, release: 0.4, vol: 0.06 });
    B.timpani(s, 0.38, 0.3);
    B.sparkle(s, 0.4, 14, 0.05, 0.035, 2600);
    s.room('hall', 0.4);
  });
  fx('legendary', 0.277, (s) => {
    lid(s);
    B.tune(s, [[0.02, 523, 0.11], [0.14, 659, 0.11], [0.26, 784, 0.11], [0.38, 1047, 0.2], [0.6, 784, 0.11], [0.72, 1047, 0.11], [0.84, 1319, 0.2], [1.08, 1568, 1.5]], B.trumpet, 0.1);
    for (const [at, len, notes] of [[0.38, 0.6, [262, 330, 392]], [1.08, 1.6, [196, 262, 392, 523, 659]]]) for (const f of notes) s.brass(at, len, f, { attack: 0.02, release: 0.4, vol: 0.055 });
    B.roll(s, 0.4, 0.66, 0.12);
    for (const at of [0.02, 0.38, 1.08]) B.timpani(s, at, 0.32, at ? 98 : 82);
    B.cymbal(s, 1.08, 1.8, 0.14);
    B.singers(s, 1.05, 2.1, [262, 392, 523, 659, 784], { attack: 0.2, release: 1, vol: 0.05 });
    B.sparkle(s, 1.1, 30, 0.05, 0.035, 2600);
    s.room('hall', 0.55);
  });

  // ---------- pranks ----------
  // The swap machine in the garage.
  fx('swapin', 0.25, (s) => { // a spare goes down the hopper
    B.clunk(s, 0, 0.5);
    B.tinkle(s, 0.06, 4, 0.05, 0.05);
    B.clunk(s, 0.13, 0.25);
  });
  fx('swaptick', 0.7, (s) => B.tick(s, 0, 0.4, 1700));
  fx('swapkick', 0.34, (s) => { // that did it
    s.thump(0, 190, 60, 0.18, 0.8);
    s.air(0, 0.05, 1500, { q: 0.5, shape: 'ring', vol: 0.8 });
    B.clunk(s, 0.01, 0.6);
    s.ring(0.2, 1568, 0.24, B.SMALLBELL);
    s.room('room', 0.25);
  });
  fx('pie', 0.252, (s) => {
    B.splat(s, 0, 0.7);
    s.air(0, 0.14, 1500, { q: 0.5, shape: 'ring', vol: 0.3 });
    s.ring(0.38, 1150, 0.06, [[1, 1, 0.4], [1.5, 0.6, 0.3], [2.4, 0.3, 0.2]]); // the tin comes off
    s.ring(0.5, 1150, 0.035, [[1, 1, 0.3], [1.5, 0.6, 0.2]]);
  });
  fx('mud', 0.172, (s) => {
    B.splat(s, 0, 0.9);
    s.thump(0.02, 110, 40, 0.25, 0.6);
    B.splat(s, 0.11, 0.5);
    B.splat(s, 0.19, 0.35);
    B.squelch(s, 0.35, 0.8, 420, 130, 0.25); // and down it slides
  });
  fx('hook', 0.365, (s) => {
    run(9, (i) => s.ring(i * 0.035, rnd(1900, 3600), 0.035, [[1, 1, 0.09], [1.6, 0.6, 0.06]])); // chain
    B.clunk(s, 0.34, 0.5);
    s.ring(0.34, 900, 0.07, [[1, 1, 0.35], [2.4, 0.5, 0.2]]);
    s.tone(0.42, 0.25, [[0, 120], [1, 190]], { wave: 'sawtooth', cut: 700, vol: 0.09 }); // it takes the strain
  });
  fx('shrink', 0.175, (s) => {
    s.tone(0, 0.7, [[0, 1250], [1, 230]], { vol: 0.13, attack: 0.02, vib: [15, 70] });
    s.tone(0, 0.7, [[0, 2500], [1, 460]], { wave: 'triangle', vol: 0.03, attack: 0.02, vib: [15, 70] });
    B.bubble(s, 0.72, 900, 0.2);
  });
  fx('grow', 0.203, (s) => {
    s.tone(0, 0.55, [[0, 230], [1, 1100]], { vol: 0.12, attack: 0.02, vib: [15, 70] });
    B.boing(s, 0.5, 200, 0.16, 0.5);
  });
  fx('sling', 0.172, (s) => {
    s.tone(0, 0.16, [[0, 130], [1, 260]], { wave: 'sawtooth', cut: 900, vol: 0.09 });
    s.pluck(0.16, 98, 0.5, { vol: 0.7, bright: 0.6 });
    B.whoosh(s, 0.17, 0.55, 0.45, 400, 3600);
  });
  fx('clean', 0.312, (s) => { // squeaky clean
    for (const [at, a, b] of [[0, 950, 1700], [0.14, 1100, 2100]]) s.reed(at, 0.11, [[0, a], [1, b]], { body: 1900, honk: 9, bright: 5200, attack: 0.012, release: 0.02, vol: 0.05, jit: 14 });
    B.glock(s, 0.3, 2093, 1, 0.07);
  });
  fx('snatch', 0.23, (s) => { // hey!
    B.whoosh(s, 0, 0.24, 0.45, 600, 3800);
    s.air(0.12, 0.05, 1600, { q: 0.7, shape: 'ring', vol: 0.3 });
    run(4, (i) => s.throat(0.34 + i * 0.105, 0.075, [[0, 520 - i * 26], [1, 400 - i * 26]], { v: 'i', size: 1.4, breath: 0.12, attack: 0.008, release: 0.03, vol: 0.2 })); // hee hee hee hee
  });
  fx('gotcha', 0.342, (s) => {
    B.whoosh(s, 0, 0.22, 0.35, 500, 3000);
    [659, 880, 1109].forEach((f, i) => B.pizz(s, 0.18 + i * 0.08, f, 0.2, 0.35));
    B.glock(s, 0.42, 1319, 1, 0.08);
  });

  // ---------- mail and chat ----------
  fx('letter', 0.267, (s) => {
    B.rustle(s, 0, 0.35, 0.3);
    B.glock(s, 0.3, 1568, 1, 0.05);
  });
  fx('unfold', 0.25, (s) => {
    s.clip(0, 'page', { vol: 0.8 });
    [523, 659, 784, 1047].forEach((f, i) => B.glock(s, 0.24 + i * 0.075, f, 1, 0.07));
    s.room('room', 0.3);
  }, 'page');
  fx('pop', 0.625, (s) => { // an emote
    s.tone(0, 0.06, [[0, 380], [1, 980]], { shape: 'ring', vol: 0.45 });
    s.air(0, 0.012, 1500, { q: 0.7, shape: 'ring', vol: 0.25 });
  });
  fx('say', 0.0885, (s) => { // a friend says something
    B.bubble(s, 0, 420, 0.22);
    B.bubble(s, 0.07, 560, 0.2);
  });

  // ---------- races ----------
  fx('tick', 0.157, (s) => { // 3, 2, 1
    B.wood(s, 0, 523, 0.2, 0.3);
    s.tone(0, 0.12, 523, { vol: 0.07, release: 0.05 });
  });
  fx('go', 0.212, (s) => {
    B.glock(s, 0, 1047, 1, 0.12);
    s.reed(0, 0.4, 523, { body: 1200, bright: 4200, attack: 0.008, release: 0.12, vol: 0.09 });
    s.reed(0, 0.4, 784, { body: 1200, bright: 4200, attack: 0.008, release: 0.12, vol: 0.07 });
    s.room('room', 0.3);
  });
  fx('shift', 0.0985, (s) => { // a clean change
    B.clunk(s, 0, 0.4);
    B.motor(s, 0.05, 0.42, [[0, 95], [0.7, 190], [1, 175]], 0.22);
  });
  fx('grind', 0.109, (s) => { // not a clean change
    s.air(0, 0.3, 1700, { q: 1.6, trem: [47, 1, 'square'], shape: [[0.1, 1], [1, 0]], vol: 0.4 });
    s.tone(0, 0.3, 330, { wave: 'sawtooth', trem: [47, 1, 'square'], jit: 60, cut: 2600, vol: 0.09 });
    B.motor(s, 0.22, 0.35, [[0, 105], [1, 62]], 0.18);
  });

  // ---------- Frog Hop ----------
  fx('hop', 0.219, (s) => {
    s.tone(0, 0.15, [[0, 260], [0.6, 540], [1, 600]], { wave: 'triangle', shape: [[0.08, 1], [1, 0]], vol: 0.24 });
    s.air(0, 0.07, [[0, 600], [1, 1500]], { q: 1, shape: [[0.3, 1], [1, 0]], vol: 0.12 });
  });
  fx('drop', 0.395, (s) => {
    s.air(0, 0.1, [[0, 2200], [1, 500]], { q: 1.2, shape: [[0.7, 1], [1, 0]], vol: 0.25 });
    s.thump(0.07, 210, 75, 0.14, 0.4);
  });
  fx('boing', 0.434, (s) => B.boing(s, 0, 190, 0.28, 0.55));
  fx('splat', 0.173, (s) => {
    B.splat(s, 0, 0.8);
    s.throat(0.02, 0.18, [[0, 330], [0.3, 420], [1, 190]], { v: [[0, 'ae'], [1, 'uh']], size: 1.5, grit: 0.4, breath: 0.1, attack: 0.008, vol: 0.2 }); // oof
  });
  fx('ten', 0.146, (s) => [784, 1047].forEach((f, i) => B.glock(s, i * 0.08, f, 1, 0.1)));
  fx('sent', 0.171, (s) => { // a car, on its way to somebody
    B.whoosh(s, 0, 0.4, 0.35, 300, 2400);
    for (const f of [408, 512]) s.reed(0.1, 0.13, f, { body: 1250, honk: 10, bright: 4200, attack: 0.008, release: 0.03, vol: 0.05 });
  });
  fx('squeak', 0.344, (s) => { // a very small car's horn
    for (const at of [0, 0.15]) s.reed(at, 0.1, [[0, 1500], [0.5, 2350], [1, 2100]], { body: 2300, honk: 9, bright: 6500, attack: 0.01, release: 0.02, vol: 0.05, jit: 10 });
  });
  fx('quack', 0.252, (s) => s.clip(0, 'duck', { rate: rnd(1.05, 1.25) }), 'duck');
})();
