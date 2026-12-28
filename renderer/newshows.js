// How the signature moves of the newest five collections sound. Same rules as shows.js.
(() => {
  const show = (id, loud, make, ...uses) => Sound.addShow(id, loud, make, uses);
  const B = Band;
  const { rnd, run } = B;
  const cheer = (s, at, len, vol) => { B.crowd(s, at, len, vol); for (const f of [196, 247, 294]) s.throat(at + rnd(0, 0.06), len * 0.8, [[0, f], [0.2, f * 1.3], [1, f * 0.95]], { v: 'a', breath: 0.2, jit: 20, attack: 0.08, release: 0.3, vol: vol * 0.6 }); };

  // ==================== manuscript: lutes, drums, parchment and poor behaviour ====================
  const lute = (s, at, f, len = 0.5, vol = 0.25) => { s.pluck(at, f, len, { vol, bright: 0.6 }); s.pluck(at + 0.006, f * 2, len * 0.7, { vol: vol * 0.3, bright: 0.75 }); };
  const shawm = (s, at, f, len, vol = 0.08) => s.reed(at, len, [[0, f * 0.97], [0.1, f], [1, f]], { body: 1500, honk: 7, bright: 4200, attack: 0.02, release: 0.04, vib: [5.5, 18, 0.12], vol });
  const drum = (s, at, vol = 0.35) => { s.thump(at, 150, 82, 0.16, vol); s.air(at, 0.04, 900, { shape: 'ring', vol: vol * 0.4 }); };
  show('body.knotdragon', 0.38, (s) => {
    s.clip(0.35, 'page', { vol: 0.7 });
    B.tune(s, B.every([294, 0, 440, 392, 349, 392, 440, 0, 294, 349, 392, 440, 523, 440, 392, 349, 330, 294, 330, 349, 294], 0.9, 0.245, 0.4), lute, 0.24);
    for (let i = 0; i < 11; i++) { drum(s, 0.9 + i * 0.49, i % 2 ? 0.2 : 0.34); B.flap(s, 1.1 + i * 0.46, 0.22); }
    for (const at of [1.6, 2.9, 4.2, 5.4]) { B.fire(s, at, 0.75, 0.42); B.jet(s, at, 0.5, 0.12, { top: 1600 }); }
    for (let i = 0; i < 6; i++) s.tone(5.9 + i * 0.05, 0.09, [[0, 300 + i * 90], [1, 420 + i * 110]], { wave: 'triangle', jit: 60, shape: 'ring', vol: 0.12 }); // pulled tight
    s.thump(6.15, 210, 90, 0.12, 0.4); for (const f of [294, 440, 587]) lute(s, 6.3, f, 1.1, 0.24); s.ring(6.3, 1174, 0.06, B.CHIME);
    s.room('hall', 0.3);
  }, 'page');
  show('body.islandwhale', 0.0866, (s) => {
    s.clip(0.3, 'wave', { vol: 0.35 });
    B.tune(s, [[1, 392, 0.3], [1.3, 494, 0.3], [1.6, 587, 0.5], [2.2, 494, 0.25], [2.5, 392, 0.5]], shawm, 0.07); cheer(s, 1.8, 0.7, 0.025);
    B.fire(s, 2.4, 1.9, 0.3);
    s.throat(3.4, 1.1, [[0, 62], [0.4, 88], [1, 52]], { v: [[0, 'm'], [0.4, 'u'], [1, 'm']], size: 0.55, breath: 0.1, attack: 0.15, release: 0.2, vol: 0.5 }); // hm?
    s.clip(4.65, 'splash', { vol: 0.9, rate: 0.75 }); s.air(4.5, 0.4, 2500, { q: 0.4, shape: 'ring', vol: 0.4 }); B.drops(s, 4.9, 1.3, 0.1);
    for (const [i, f] of [330, 311, 294, 277].entries()) shawm(s, 5 + i * 0.22, f, i > 2 ? 0.5 : 0.18, 0.06);
    B.rise(s, 5.7, 0.75, 0.2, 2400);
    s.clip(6.4, 'splash', { vol: 1, rate: 0.65 }); s.throat(6.5, 1.5, [[0, 90], [0.3, 210], [0.7, 150], [1, 70]], { v: [[0, 'u'], [0.4, 'o'], [1, 'u']], size: 0.6, breath: 0.05, vib: [3, 60], attack: 0.1, release: 0.4, vol: 0.32 });
    for (const f of [330, 415]) s.throat(6.7, 1, [[0, f], [0.2, f * 1.5], [1, f * 0.8]], { v: 'a', breath: 0.1, jit: 15, vol: 0.09 }); // the monks
    s.clip(8.05, 'splash', { vol: 0.9, rate: 0.8 }); B.drops(s, 8.2, 0.9, 0.08); s.room('open', 0.25);
  }, 'wave', 'splash');
  show('body.joustsnail', 0.204, (s) => {
    for (const [at, f, len] of [[0.7, 392, 0.14], [0.86, 392, 0.14], [1.02, 392, 0.14], [1.18, 523, 0.5], [1.7, 392, 0.16], [1.88, 523, 0.7]]) for (const by of [1, 1.26, 1.5]) B.trumpet(s, at, f * by, len, 0.05);
    B.crowd(s, 1.2, 1.8, 0.02); B.roll(s, 2.6, 2.4, 0.06);
    for (let t = 2.9; t < 4.7; t += 0.62) { B.squelch(s, t, 0.34, 170, 480, 0.2); } // charging
    for (let t = 2.9, gap = 0.24; t < 5.1; t += gap, gap = Math.max(0.1, gap * 0.94)) drum(s, t, 0.12 + (t - 2.9) * 0.06); // the hound
    s.clip(3.8, 'dog', { vol: 0.25, rate: 1.1 });
    s.air(5.13, 0.06, 2400, { q: 0.4, shape: 'ring', vol: 0.9 }); s.thump(5.13, 240, 70, 0.2, 0.7); B.clunk(s, 5.13, 0.5); s.ring(5.14, 900, 0.12, [[1, 1, 0.6], [1.6, 0.6, 0.4], [2.7, 0.4, 0.3]]);
    s.tone(5.2, 1.3, [[0, 500], [0.45, 1500], [1, 300]], { wave: 'triangle', vib: [9, 90], shape: [[0.1, 0.7], [0.8, 1], [1, 0]], vol: 0.09 }); B.clunk(s, 6.7, 0.45); B.tinkle(s, 6.75, 6, 0.05, 0.05);
    s.clip(5.6, 'applause', { vol: 0.5 }); cheer(s, 5.5, 1.4, 0.06); cheer(s, 7.5, 1.2, 0.05);
    B.tune(s, B.every([523, 587, 659, 523, 659, 784, 784, 0, 698, 659, 587, 659, 523, 0, 392, 523], 6.4, 0.2, 0.18), B.trumpet, 0.06); B.tune(s, B.every([262, 0, 330, 0, 262, 0, 392, 0, 349, 0, 294, 0, 262, 0, 196, 262], 6.4, 0.2, 0.3), lute, 0.2); run(8, (i) => drum(s, 6.4 + i * 0.4, 0.34));
    s.room('open', 0.3);
  }, 'dog', 'applause');
  show('body.rabbitsiege', 0.329, (s) => {
    for (const [at, len] of [[0.5, 0.5], [1.15, 1.1]]) for (const f of [98, 147, 196]) s.brass(at, len, [[0, f * 0.92], [0.12, f], [1, f]], { bright: 5, attack: 0.05, release: 0.12, vol: 0.12 });
    run(20, (i) => { const at = 1.2 + i * 0.42; B.taiko(s, at, i % 4 === 0 ? 0.42 : 0.2); drum(s, at + 0.21, 0.16); });
    for (let t = 1.4; t < 9.6; t += rnd(0.05, 0.1)) s.thump(t, rnd(200, 320), 120, 0.03, rnd(0.03, 0.1)); // a great many small feet
    B.tune(s, B.every([294, 294, 349, 294, 440, 0, 392, 349, 294, 294, 349, 392, 440, 0, 523, 440], 2.04, 0.42, 0.38), shawm, 0.06);
    run(9, (i) => { const at = 3.2 + i * 0.42; B.boing(s, at, 130, 0.12, 0.3); B.whoosh(s, at + 0.03, 0.4, 0.2, 500, 1800); B.clunk(s, at + 0.7, 0.2); });
    run(12, (i) => s.throat(4 + i * 0.27, 0.14, [[0, rnd(700, 900)], [1, rnd(900, 1300)]], { v: 'i', size: 1.6, breath: 0.1, vol: 0.05 }));
    B.rubble(s, 7, 0.7, 0.3); s.clip(7.3, 'applause', { vol: 0.35, rate: 1.4 }); run(9, (i) => s.throat(7.5 + (i % 3) * 0.7 + rnd(0, 0.1), 0.45, [[0, 520], [0.3, rnd(800, 1000)], [1, 620]], { v: 'e', size: 1.6, breath: 0.08, vol: 0.05 }));
    B.tune(s, B.every([440, 523, 587, 0, 587, 523, 587, 698], 7.5, 0.21, 0.2), B.trumpet, 0.06); for (const f of [294, 440, 587]) B.trumpet(s, 9.2, f, 1, 0.05); s.room('hall', 0.3);
  }, 'applause');

  // ==================== neon: transformers, relays and bad jazz ====================
  const hum = (s, at, len, vol = 0.05) => { for (const [f, v] of [[120, 1], [240, 0.6], [360, 0.4], [600, 0.16]]) s.tone(at, len, f, { wave: 'sawtooth', cut: 1400, attack: 0.02, release: 0.05, vol: vol * v }); };
  const spark = (s, at, vol = 0.2) => { s.air(at, 0.02, 5200, { q: 0.6, shape: 'ring', vol }); s.air(at + rnd(0.03, 0.06), 0.014, 6500, { q: 0.8, shape: 'ring', vol: vol * 0.7 }); s.tone(at, 0.06, 120, { wave: 'square', cut: 3600, shape: 'ring', vol: vol * 0.4 }); };
  const flick = (s, at, vol = 0.14) => { spark(s, at, vol); s.ring(at + 0.05, rnd(1800, 2600), vol * 0.22, [[1, 1, 0.16], [2.7, 0.5, 0.08]]); hum(s, at + 0.03, 0.18, vol * 0.3); };
  const bass = (s, at, f, len = 0.24, vol = 0.32) => s.pluck(at, f, len, { vol, bright: 0.25 });
  show('body.bowling', 0.254, (s) => {
    hum(s, 0.3, 6.8, 0.03); run(8, (i) => flick(s, 0.4 + i * 0.07, 0.08)); s.air(1, 0.6, 400, { type: 'lowpass', shape: [[0.5, 1], [1, 0]], vol: 0.16 });
    s.air(2.05, 1.55, [[0, 200], [1, 620]], { type: 'lowpass', q: 1, trem: [[[0, 6], [1, 19]], 0.5], shape: [[0.2, 0.4], [0.95, 1], [1, 0]], vol: 0.6 }); s.thump(2.05, 130, 60, 0.2, 0.4);
    for (const [d, v] of [[0, 1], [0.03, 0.8], [0.07, 0.7], [0.12, 0.6], [0.19, 0.5], [0.28, 0.4], [0.4, 0.3], [0.55, 0.22]]) { s.ring(3.6 + d, rnd(620, 980), 0.24 * v, [[1, 1, 0.16], [2.3, 0.7, 0.09], [3.9, 0.4, 0.05]]); s.air(3.6 + d, 0.03, rnd(1200, 2600), { q: 1, shape: 'ring', vol: 0.5 * v }); s.thump(3.6 + d, 330, 150, 0.06, 0.4 * v); }
    run(6, (i) => { flick(s, 3.75 + i * 0.09, 0.14); s.ring(3.75 + i * 0.09, [523, 587, 659, 784, 880, 1047][i], 0.09, B.TINE); }); run(3, (i) => { s.note(4.5 + i * 0.25, 0.1, 880, 880, { vol: 0.02 }); flick(s, 4.5 + i * 0.25, 0.16); });
    for (const [at, fs] of [[5.2, [523, 659, 784]], [5.45, [523, 659, 784]], [5.6, [587, 740, 880]], [5.85, [659, 784, 1047]]]) for (const f of fs) B.trumpet(s, at, f, at > 5.8 ? 0.7 : 0.12, 0.045);
    s.clip(4, 'applause', { vol: 0.3 }); s.room('hall', 0.3);
  }, 'applause');
  show('body.diner', 0.276, (s) => {
    hum(s, 0.3, 7.9, 0.02);
    // Walking bass, brushes, and a piano that only knows four chords.
    const WALK = [98, 123, 147, 165, 175, 165, 147, 123, 131, 165, 196, 220, 147, 185, 220, 185]; run(32, (i) => { const at = 0.8 + i * 0.2; bass(s, at, WALK[i % 16]); s.air(at, 0.07, 6500, { type: 'highpass', shape: 'ring', vol: i % 2 ? 0.07 : 0.03 }); if (i % 2) s.air(at + 0.12, 0.04, 7500, { type: 'highpass', shape: 'ring', vol: 0.035 }); });
    for (const [n, fs] of [[0, [294, 349, 440]], [3, [294, 349, 440]], [8, [330, 392, 494]], [11, [330, 392, 494]], [16, [294, 349, 440]], [19, [262, 330, 392]], [24, [262, 311, 392]], [27, [294, 370, 440]]]) for (const f of fs) s.ring(0.8 + n * 0.2 + 0.07, f, 0.05, B.TINE);
    s.air(1.95, 3, [[0, 900], [0.6, 1500], [1, 2300]], { q: 1.6, trem: [13, 0.4], shape: [[0.03, 1], [0.95, 0.9], [1, 0]], vol: 0.12 }); B.drops(s, 2, 2.9, 0.07); for (let t = 1; t < 7; t += Math.max(0.05, 0.3 - t * 0.04)) B.tick(s, t, 0.05, 3200);
    s.clip(6.7, 'birds', { vol: 0.3 }); s.ring(7.05, 1568, 0.1, B.CHIME); run(10, (i) => flick(s, 7 + i * 0.05, 0.08)); for (const f of [196, 247, 294, 370]) s.ring(7.25, f, 0.07, B.TINE); s.room('room', 0.35);
  }, 'birds');
  show('body.hopinn', 0.219, (s) => {
    B.clunk(s, 0.95, 0.5); hum(s, 1, 8.5, 0.045); run(10, (i) => { B.clunk(s, 1.4 + i * 0.32, 0.22); flick(s, 1.42 + i * 0.32, 0.17); s.ring(1.5 + i * 0.32, [262, 330, 392, 494, 587, 659, 784, 880, 988, 1175][i], 0.06, B.CHIME); });
    // Surf guitar, from the next town over.
    const twang = (at, f, len = 0.3) => { s.pluck(at, f, len, { vol: 0.24, bright: 0.85 }); s.tone(at, len, f, { wave: 'triangle', trem: [8, 0.7], shape: 'ring', vol: 0.05 }); };
    B.every([165, 0, 196, 220, 0, 247, 220, 196, 165, 0, 196, 220, 294, 247, 220, 196, 165, 0, 247, 294, 330, 0], 4.7, 0.2, 0.34).forEach(([at, f, len]) => twang(at, f, len)); run(12, (i) => { B.kick(s, 4.7 + i * 0.4, 0.28); B.snare(s, 4.9 + i * 0.4, 0.12); });
    run(24, (i) => B.tick(s, 4.7 + i * 0.143, 0.04, 2600)); // one frog lights, one goes out
    run(9, (i) => spark(s, 7.6 + i * 0.09 + rnd(0, 0.03), 0.16)); s.tone(8, 1.5, [[0, 120], [0.6, 180], [1, 420]], { wave: 'sawtooth', cut: [[0, 600], [1, 5200]], trem: [50, 0.4], shape: [[0.5, 0.5], [0.99, 1], [1, 0]], vol: 0.16 }); for (const f of [523, 659, 784]) s.tone(8.4, 1.1, f, { wave: 'triangle', attack: 0.3, release: 0.02, vib: [6, 20], vol: 0.045 }); // it's beautiful
    s.clip(9.5, 'shatter', { vol: 0.6 }); B.zap(s, 9.5, 0.4, 0.5); s.thump(9.5, 190, 50, 0.3, 0.7); B.tinkle(s, 9.6, 12, 0.06, 0.05); s.tone(9.55, 0.8, [[0, 160], [1, 30]], { wave: 'sawtooth', cut: 900, vol: 0.12 });
    B.clunk(s, 10.35, 0.4); hum(s, 10.4, 1.4, 0.04); run(6, (i) => flick(s, 10.45 + i * 0.05, 0.12)); for (const [i, f] of [196, 185, 175, 165].entries()) twang(10.7 + i * 0.16, f, i > 2 ? 0.8 : 0.2); s.room('hall', 0.3);
  }, 'shatter');
  show('body.bighat', 0.265, (s) => {
    hum(s, 0.4, 10.6, 0.03); run(12, (i) => flick(s, 0.5 + i * 0.09, 0.12)); flick(s, 1.25, 0.3);
    B.tune(s, B.every([392, 0, 494, 587, 0, 659, 587, 494, 392, 0, 494, 587, 784, 0, 659, 587, 523, 0, 659, 784, 0, 880, 784, 659, 587, 740, 880, 740, 784, 0, 0, 0], 1.6, 0.155, 0.15), B.trumpet, 0.05); run(32, (i) => { bass(s, 1.6 + i * 0.31, [98, 147, 98, 147, 131, 196, 147, 220][i % 8], 0.2, 0.26); s.air(1.755 + i * 0.31, 0.04, 6200, { type: 'highpass', shape: 'ring', vol: 0.06 }); });
    run(9, (i) => B.whoosh(s, 2.4 + i * 0.35, 0.3, 0.16, 400, 1500)); B.whoosh(s, 3.3, 0.4, 0.4, 500, 3200); s.throat(3.5, 0.5, [[0, 300], [0.5, 620], [1, 420]], { v: [[0, 'i'], [0.5, 'a'], [1, 'u']], size: 1.2, breath: 0.05, vol: 0.12 }); s.thump(7, 170, 70, 0.15, 0.4);
    for (let t = 5.7; t < 8.2; t += 0.075) B.tick(s, t, 0.09, 1500 + ((t * 40) % 5) * 160); for (const [i, at] of [6.8, 7.5, 8.2].entries()) { B.clunk(s, at, 0.5); s.ring(at, [784, 988, 1319][i], 0.14, B.SMALLBELL); }
    run(26, (i) => s.ring(8.5 + i * 0.07, i % 2 ? 1568 : 1319, 0.08, B.SMALLBELL)); for (const at of [8.7, 9.1, 9.5, 9.9]) s.clip(at, 'coins', { vol: 0.45, rate: rnd(0.9, 1.2) }); s.throat(8.55, 0.9, [[0, 330], [0.25, 700], [0.5, 560], [1, 260]], { v: [[0, 'i'], [0.35, 'i'], [0.5, 'a'], [1, 'o']], size: 1.05, grit: 0.15, breath: 0.06, vol: 0.2 }); s.room('hall', 0.25);
  }, 'coins');

  // ==================== bricks: clicks, clatter and bare feet ====================
  const snap = (s, at, vol = 0.3, f = 1) => { s.air(at, 0.012, 3600 * f, { q: 1.6, shape: 'ring', vol }); s.ring(at, 1500 * f, vol * 0.28, [[1, 1, 0.045], [1.9, 0.7, 0.03], [3.1, 0.4, 0.02]]); s.thump(at, 330 * f, 200, 0.03, vol * 0.5); };
  const spillOut = (s, at, len, vol = 0.24, n = 44) => run(n, () => { const t = at + Math.random() ** 1.7 * len; snap(s, t, vol * rnd(0.3, 1) * (1 - ((t - at) / len) * 0.6), rnd(0.7, 1.5)); });
  const rebuild = (s, at, len, n = 34, vol = 0.24) => run(n, (i) => snap(s, at + (i / n) * len, vol * (0.7 + (i % 3) * 0.15), 0.8 + (i / n) * 0.8));
  show('body.brickpirate', 0.289, (s) => {
    for (let t = 0.8; t < 8; t += 0.13) snap(s, t + rnd(0, 0.06), 0.05, rnd(0.6, 1)); s.clip(0.6, 'seagull', { vol: 0.3 });
    B.tune(s, B.every([294, 349, 440, 440, 0, 440, 523, 587, 587, 0, 587, 659, 523, 523, 0, 392], 0.9, 0.15, 0.2), (q, at, f, len, vol) => q.reed(at, len, f, { body: 1100, honk: 5, bright: 3200, attack: 0.02, release: 0.03, vol }), 0.07);
    B.rise(s, 1.5, 1.1, 0.2, 900); s.throat(2.3, 1, [[0, 60], [0.4, 95], [1, 50]], { v: [[0, 'u'], [0.4, 'a'], [1, 'u']], size: 0.55, grit: 0.6, breath: 0.2, vol: 0.4 }); spillOut(s, 1.6, 0.9, 0.14, 24);
    for (const [i, at] of [3.3, 3.9, 4.5, 5.1].entries()) { s.thump(at, 150, 42, 0.4, 0.7); s.air(at, 0.2, [[0, 1800], [1, 200]], { type: 'lowpass', shape: 'ring', vol: 0.8 }); spillOut(s, at + 0.16, i === 3 ? 2 : 0.5, i === 3 ? 0.4 : 0.24, i === 3 ? 70 : 14); if (i < 3) s.throat(at + 0.2, 0.24, [[0, 200], [1, 120]], { v: 'o', size: 0.7, vol: 0.18 }); }
    s.throat(5.7, 0.8, [[0, 130], [0.3, 190], [1, 120]], { v: [[0, 'a'], [0.4, 'a'], [1, 'er']], grit: 0.4, size: 0.85, breath: 0.08, vol: 0.32 }); for (const [at, f] of [[5.8, 587], [5.95, 587], [6.1, 659], [6.3, 784]]) for (const by of [1, 0.75]) B.trumpet(s, at, f * by, at > 6.2 ? 0.8 : 0.12, 0.05); s.room('open', 0.3);
  }, 'seagull');
  show('body.brickracer', 0.117, (s) => {
    B.motor(s, 0.5, 2.5, [[0, 45], [0.3, 60], [0.5, 50], [0.8, 95], [0.9, 60], [1, 110]], 0.12); rebuild(s, 1, 1.75, 40, 0.24); for (const at of [1.85, 2.2, 2.55]) s.tone(at, 0.12, 523, { wave: 'triangle', vol: 0.12 }); s.tone(3, 0.4, 1047, { wave: 'triangle', vol: 0.12 });
    B.motor(s, 3, 3.6, [[0, 90], [0.12, 210], [0.14, 130], [0.26, 260], [0.4, 190], [0.52, 280], [0.66, 190], [0.8, 300], [1, 150]], 0.2, { top: 3400 }); for (const at of [3.9, 4.9]) { B.whoosh(s, at, 0.9, 0.35, 400, 2800); for (let t = 0; t < 0.95; t += 0.045) snap(s, at + t, 0.06, 0.7); }
    s.clip(6, 'skid', { vol: 0.4 }); s.clip(4.2, 'applause', { vol: 0.4 }); cheer(s, 4, 1, 0.04); cheer(s, 6.4, 1.3, 0.06); for (const [at, f] of [[6.5, 523], [6.65, 523], [6.8, 659], [7, 784], [7.2, 1047]]) for (const by of [1, 0.75, 0.5]) B.trumpet(s, at, f * by, at > 7.1 ? 0.8 : 0.14, 0.045); spillOut(s, 7.3, 1.2, 0.26, 40); s.room('open', 0.25);
  }, 'skid', 'applause');
  show('body.rescue', 0.177, (s) => {
    s.tone(0.6, 3.6, [[0, 520], [0.08, 900], [0.16, 560], [0.24, 920], [0.32, 560], [0.42, 940], [0.52, 560], [0.64, 900], [0.8, 520], [1, 300]], { wave: 'sawtooth', cut: 2200, shape: [[0.05, 1], [0.7, 0.8], [1, 0]], vol: 0.06 }); B.motor(s, 0.8, 1.3, [[0, 50], [0.7, 110], [1, 60]], 0.13); B.fire(s, 1.2, 3, 0.25);
    s.air(2.65, 1.75, 2600, { q: 0.5, trem: [21, 0.3], shape: [[0.05, 1], [0.9, 0.9], [1, 0]], vol: 0.24 }); spillOut(s, 3, 1.6, 0.1, 30); B.steam(s, 3.8, 0.9, 0.2); s.clip(1.9, 'meow', { vol: 0.35, rate: 1.15 }); s.clip(4.45, 'meow', { vol: 0.35, rate: 1.4 }); for (const [i, f] of [523, 659, 784].entries()) B.trumpet(s, 4.65 + i * 0.1, f, i > 1 ? 0.4 : 0.09, 0.06);
    s.tone(5, 1.05, [[0, 900], [1, 1500]], { trem: [14, 1, 'square'], shape: [[0.98, 1], [1, 0]], vol: 0.05 }); // oh no
    snap(s, 6.08, 0.9, 1.4); s.thump(6.1, 160, 45, 0.4, 0.8); s.air(6.1, 0.12, 2200, { q: 0.4, shape: 'ring', vol: 1 }); run(3, (i) => s.throat(6.15 + i * 0.3, 0.24, [[0, 520 - i * 30], [0.3, 760 - i * 40], [1, 380]], { v: [[0, 'a'], [1, 'u']], size: 1.35, grit: 0.25, breath: 0.08, vol: 0.24 })); spillOut(s, 6.2, 1.5, 0.5, 90); s.thump(7.05, 220, 110, 0.08, 0.3);
    s.tone(7.5, 0.5, [[0, 300], [1, 240]], { wave: 'triangle', vol: 0.05 }); rebuild(s, 8.3, 1.65, 46, 0.32); B.tune(s, B.every([392, 440, 494, 523, 587, 659, 740, 784], 8.3, 0.2, 0.14), B.wood, 0.14); for (const f of [392, 494, 587, 784]) B.trumpet(s, 10.15, f, 0.7, 0.045); run(3, (i) => snap(s, 10.6 + i * 0.22, 0.3, 1.2)); s.room('room', 0.25);
  }, 'meow');
  show('body.switcher', 0.173, (s) => {
    for (let t = 0.5; t < 1.3; t += 0.05) snap(s, t, 0.1, rnd(0.7, 1.2)); for (const [at, last] of [[1.35, 3], [5.9, 7.6], [10.6, 12.1]]) { spillOut(s, at, 0.7, 0.4, 40); rebuild(s, at + 0.55, last - at - 0.6, 34, 0.26); for (const [i, f] of [523, 659, 784].entries()) s.ring(last - 0.2 + i * 0.07, f, 0.08, B.WOOD); }
    B.motor(s, 2.9, 3, [[0, 60], [0.2, 120], [0.5, 155], [0.75, 135], [1, 70]], 0.17, { top: 1800 }); B.whoosh(s, 3.2, 1.2, 0.3, 400, 1500); B.whoosh(s, 4.4, 1.3, 0.3, 400, 1600); for (const [i, f] of [392, 523, 659, 784].entries()) B.trumpet(s, 3.1 + i * 0.1, f, i > 2 ? 0.6 : 0.09, 0.05);
    for (const at of [8.1, 8.7, 9.3]) s.clip(at, 'duck', { vol: 0.75, rate: rnd(0.95, 1.1) }); for (let i = 0; i < 7; i++) { snap(s, 7.7 + i * 0.39, 0.16, 0.6); s.thump(7.7 + i * 0.39, 190, 120, 0.06, 0.2); } B.tune(s, B.every([392, 0, 330, 0, 392, 0, 330, 262], 7.7, 0.33, 0.24), B.pizz, 0.3); for (const f of [262, 330, 392, 523]) s.ring(12.2, f, 0.09, B.WOOD); s.room('room', 0.25);
  }, 'duck');

  // ==================== terminal: this one is allowed to beep ====================
  const key = (s, at, vol = 0.12) => { s.air(at, 0.012, rnd(2200, 3800), { q: 1.5, shape: 'ring', vol }); s.thump(at, 270, 150, 0.03, vol * 0.5); };
  const typing = (s, at, n, step = 0.055, vol = 0.12) => run(n, (i) => key(s, at + i * step + rnd(0, step * 0.4), vol));
  const beep = (s, at, f, len = 0.08, vol = 0.03) => s.note(at, len, f, f, { vol });
  const drive = (s, at, len, vol = 0.12) => { for (let t = 0; t < len; t += rnd(0.05, 0.13)) { s.reed(at + t, 0.05, rnd(70, 130), { body: 500, honk: 5, bright: 1700, vol: vol * 0.7 }); s.air(at + t, 0.02, 1100, { q: 2, shape: 'ring', vol }); } s.tone(at, len, 62, { wave: 'sawtooth', cut: 500, vol: vol * 0.3 }); };
  show('body.installer', 0.222, (s) => {
    drive(s, 0.4, 6, 0.1); run(26, (i) => beep(s, 0.8 + (i / 26) ** 0.7 * 2, 330 + i * 26, 0.05, 0.018)); for (let t = 3; t < 6.4; t += 0.8) beep(s, t, 1190, 0.06, 0.014); run(8, (i) => { const at = 3.2 + i * 0.34; beep(s, at, 784, 0.07); beep(s, at + 0.08, 523, 0.1); B.clunk(s, at, 0.12); }); s.tone(6.1, 0.5, [[0, 90], [1, 200]], { wave: 'square', cut: 1500, trem: [30, 0.8], vol: 0.08 });
    for (const [i, f] of [523, 659, 784, 1047, 1319].entries()) { beep(s, 6.62 + i * 0.08, f, i > 3 ? 0.5 : 0.08, 0.035); s.ring(6.62 + i * 0.08, f, 0.09, B.CHIME); } B.sparkle(s, 6.8, 26, 0.05, 0.04); s.clip(6.7, 'applause', { vol: 0.25 }); beep(s, 7.55, 523, 0.1); beep(s, 7.7, 392, 0.24); s.room('room', 0.2);
  }, 'applause');
  show('body.fortune', 0.0926, (s) => {
    typing(s, 1, 26, 0.062, 0.16); B.pad(s, 0.5, 7.6, [110, 165, 220], 0.03); for (const [i, f] of [220, 262, 330, 392, 330, 262, 294, 349, 440, 523, 440, 349].entries()) s.ring(1.8 + i * 0.28, f * 2, 0.045, B.TINE); s.tone(1.8, 3.5, [[0, 220], [1, 880]], { trem: [[[0, 3], [1, 16]], 0.6], shape: [[0.97, 1], [1, 0]], vol: 0.05 }); run(5, (i) => beep(s, 3.7 + i * 0.3, 300 + (i % 2) * 90, 0.05, 0.02)); B.rise(s, 4.4, 0.92, 0.2, 5200);
    s.clip(5.35, 'croak', { vol: 1, rate: 0.7 }); s.ring(5.35, 98, 0.18, B.BELL); B.cymbal(s, 5.35, 1.4, 0.08); B.singers(s, 5.4, 1.9, [330, 415, 494], { vol: 0.07 }); s.room('hall', 0.5);
  }, 'croak');
  show('body.frogexe', 0.196, (s) => {
    B.tune(s, B.every([262, 330, 392, 523, 392, 330, 294, 349, 440, 587, 440, 349, 330, 392], 0.8, 0.16, 0.12), (q, at, f, len) => q.note(at, len, f, f, { vol: 0.028 }), 1); for (let t = 1.4; t < 3.1; t += 0.07) B.tick(s, t, 0.07, 1400); // dragging itself
    s.tone(3.1, 0.55, 185, { wave: 'square', trem: [23, 1, 'square'], cut: 3000, vol: 0.13 }); s.air(3.1, 0.55, 4200, { q: 0.4, trem: [31, 1, 'square'], vol: 0.2 }); B.zap(s, 3.12, 0.5, 0.4); s.thump(3.65, 120, 45, 0.3, 0.5); beep(s, 3.68, 392, 0.7, 0.05); hum(s, 3.6, 3.8, 0.025); for (const [at, n] of [[4.05, 20], [4.65, 16], [5.3, 22], [5.9, 14]]) run(n, (i) => s.air(at + i * 0.034, 0.008, 3000, { q: 2, shape: 'ring', vol: 0.09 })); for (let t = 5.5; t < 7.2; t += 0.16) beep(s, t, 620, 0.03, 0.012);
    B.clunk(s, 7.38, 0.7); s.tone(7.4, 0.5, [[0, 900], [1, 60]], { shape: 'ring', vol: 0.08 }); beep(s, 7.75, 1000, 0.18, 0.05); drive(s, 7.9, 2.4, 0.1); run(4, (i) => beep(s, 7.82 + i * 0.42, 660, 0.05, 0.02)); typing(s, 9.1, 13, 0.07, 0.2); key(s, 10.3, 0.4);
    for (const [i, f] of [392, 523, 659, 784].entries()) { beep(s, 10.4 + i * 0.09, f, i > 2 ? 0.5 : 0.09, 0.035); s.ring(10.4 + i * 0.09, f, 0.09, B.CHIME); } s.clip(11, 'croak', { vol: 0.5, rate: 1.1 }); s.room('room', 0.25);
  }, 'croak');
  show('body.mainframe', 0.303, (s) => {
    B.clunk(s, 0.4, 0.5); s.tone(0.4, 12, [[0, 40], [0.06, 110], [0.55, 110], [0.62, 190], [0.8, 190], [0.86, 110], [1, 50]], { wave: 'sawtooth', cut: 480, vol: 0.07 }); s.air(0.6, 11.6, 900, { q: 0.4, shape: [[0.1, 1], [0.9, 1], [1, 0]], vol: 0.045 }); for (let t = 1; t < 12.4; t += rnd(0.2, 0.6)) { s.tone(t, 0.14, [[0, 240], [0.5, 420], [1, 200]], { wave: 'triangle', cut: 1400, vol: 0.05 }); }
    for (const [at, n] of [[1.4, 29], [3.7, 26], [5.9, 24]]) run(n, (i) => s.air(at + i * 0.03, 0.009, 2600, { q: 2, shape: 'ring', vol: 0.12 })); for (const [at, n] of [[2.9, 7], [5.1, 9], [7, 10]]) typing(s, at, n, 0.075, 0.24); s.clip(4.2, 'croak', { vol: 0.3, rate: 1.2 }); beep(s, 6.7, 260, 0.25, 0.04);
    for (let t = 7.7; t < 10.5; t += 0.05) beep(s, t, 300 + Math.floor(rnd(0, 9)) * 110, 0.035, 0.013); run(8, (i) => { const at = 7.7 + ((i + 1) / 8.5) * 2.7; s.ring(at, 523 * 2 ** (i / 8), 0.12, B.CHIME); B.clunk(s, at, 0.24); }); B.roll(s, 9.6, 0.95, 0.07);
    for (const f of [262, 392, 523, 659, 784]) { s.brass(10.6, 1.2, f, { bright: 6, attack: 0.02, release: 0.4, vol: 0.07 }); beep(s, 10.6, f * 2, 0.2, 0.015); } B.cymbal(s, 10.6, 1.4, 0.08); run(26, (i) => s.air(11.2 + i * 0.026, 0.009, 2600, { q: 2, shape: 'ring', vol: 0.1 })); s.clip(12.1, 'burp', { vol: 0.35, rate: 1.3 }); s.room('hall', 0.25);
  }, 'croak', 'burp');

  // ==================== ice: cracks, bells and one large animal ====================
  const crack = (s, at, vol = 0.4) => { s.air(at, 0.02, 3800, { q: 0.7, shape: 'ring', vol }); s.tone(at, 0.22, [[0, 3400], [0.15, 900], [1, 180]], { shape: 'ring', vol: vol * 0.35 }); s.ring(at, rnd(1700, 2700), vol * 0.2, [[1, 1, 0.3], [2.4, 0.6, 0.18], [4.3, 0.3, 0.1]]); for (let i = 0; i < 4; i++) s.air(at + rnd(0.02, 0.2), 0.008, rnd(3000, 7000), { q: 2, shape: 'ring', vol: vol * 0.4 }); };
  const bells = (s, list, at, step, vol = 0.07) => list.forEach((f, i) => f && s.ring(at + i * step, f, vol, B.CHIME));
  show('body.narwhal', 0.138, (s) => {
    B.wind(s, 0.3, 8, 0.12); s.clip(0.85, 'splash', { vol: 0.6, rate: 0.85 }); B.drops(s, 1.1, 0.8, 0.08); for (const at of [1.5, 1.65, 1.85]) crack(s, at, 0.4);
    for (const [a, b] of [[2.15, 3.9], [4.55, 6.5]]) { crack(s, a, 0.8); s.clip(a, 'splash', { vol: 0.9, rate: 0.9 }); s.tone(a + 0.15, 1.5, [[0, 420], [0.35, 1250], [0.6, 900], [1, 380]], { vib: [5.5, 60], attack: 0.1, release: 0.3, vol: 0.1 }); s.tone(a + 0.3, 1.3, [[0, 640], [0.4, 1880], [1, 560]], { vib: [5.5, 60], attack: 0.1, release: 0.3, vol: 0.035 }); bells(s, [523, 659, 784, 1047, 784, 1319], a + 0.25, 0.17, 0.05); crack(s, b - 0.2, 0.35); s.clip(b, 'splash', { vol: 0.8, rate: 0.75 }); B.drops(s, b + 0.1, 0.6, 0.08); }
    crack(s, 7.05, 0.6); s.clip(7.05, 'splash', { vol: 0.5 }); run(3, (i) => s.ring(7.15 + i * 0.12, [784, 988, 1319][i], 0.12, B.SMALLBELL)); s.clip(7.3, 'applause', { vol: 0.25, rate: 0.8 }); s.room('hall', 0.45);
  }, 'splash', 'applause');
  show('body.iceskate', 0.198, (s) => {
    // Three in a bar, and a lot of scraping.
    const B3 = 0.62; [[196, [494, 587]], [220, [523, 659]], [147, [440, 523]], [196, [494, 587]], [165, [494, 659]], [220, [523, 659]], [147, [523, 740]], [196, [494, 784]]].forEach(([low, up], i) => { const at = 0.9 + i * B3; bass(s, at, low / 2, 0.4, 0.26); for (const q of [1, 2]) for (const f of up) B.pizz(s, at + (q * B3) / 3, f / 2, 0.2, 0.12); });
    B.tune(s, B.every([587, 0, 494, 587, 659, 587, 523, 0, 440, 494, 0, 0, 659, 0, 587, 523, 494, 440, 523, 494, 440, 392, 0, 0], 0.9, B3 / 3, 0.24), B.glock, 0.075); for (let i = 0; i < 9; i++) s.air(1 + i * 0.56, 0.5, [[0, 2600], [0.5, 5200], [1, 3000]], { q: 0.9, shape: [[0.4, 1], [1, 0]], vol: 0.13 });
    B.whoosh(s, 3.2, 0.7, 0.3, 500, 3000); crack(s, 3.9, 0.5); cheer(s, 3.95, 0.8, 0.04); s.tone(6.1, 1.9, [[0, 300], [0.8, 1500], [1, 900]], { trem: [[[0, 5], [0.8, 24], [1, 12]], 0.8], shape: [[0.7, 1], [1, 0]], vol: 0.08 }); s.air(6.1, 1.9, [[0, 1800], [0.8, 5600], [1, 2600]], { q: 0.8, trem: [[[0, 5], [0.8, 24], [1, 12]], 0.7], shape: [[0.7, 1], [1, 0]], vol: 0.26 }); B.roll(s, 6.9, 1.05, 0.07); crack(s, 8, 0.6); B.cymbal(s, 8, 1.2, 0.09); s.clip(8, 'applause', { vol: 0.5 }); for (const f of [392, 494, 587, 784]) B.glock(s, 8.02, f, 1, 0.09);
    run(2, (i) => s.ring(8.15 + i * 0.16, 1047, 0.14, B.SMALLBELL)); s.tone(8.5, 0.42, [[0, 160], [1, 110]], { wave: 'sawtooth', cut: 1200, vol: 0.13 }); s.room('hall', 0.4);
  }, 'applause');
  show('body.coldcase', 0.148, (s) => {
    s.clip(0.4, 'birds', { vol: 0.3 }); for (const [i, f] of [262, 330, 392, 523, 659].entries()) B.trumpet(s, 0.9 + i * 0.12, f, i > 3 ? 0.7 : 0.1, 0.05); B.tune(s, B.every([392, 440, 392, 330, 0, 392, 440, 392, 330, 0], 2.2, 0.26, 0.24), B.flute, 0.07);
    for (let t = 2.4; t < 6.2; t += rnd(0.05, Math.max(0.07, 0.34 - (t - 2.4) * 0.09))) B.bubble(s, t, rnd(600, 1700), 0.13); s.air(2.4, 4, 1300, { q: 1, trem: [9, 0.5], shape: [[0.6, 1], [0.9, 0.8], [1, 0]], vol: 0.07 }); s.tone(4.4, 1.2, [[0, 520], [1, 180]], { wave: 'triangle', vib: [5, 40], vol: 0.08 }); for (const at of [4.6, 5.3]) s.ring(at, 620, 0.12, [[1, 1, 0.3], [2.6, 0.5, 0.16]]); s.clip(6, 'splash', { vol: 0.45, rate: 1.25 });
    // Holiday music, as remembered by a frog.
    run(9, (i) => { bass(s, 6.4 + i * 0.32, [131, 196][i % 2], 0.22, 0.24); if (i % 2) for (const f of [330, 392, 494]) s.pluck(6.4 + i * 0.32, f, 0.22, { vol: 0.13, bright: 0.7 }); }); B.tune(s, B.every([659, 0, 784, 659, 0, 523, 587, 659, 0, 523, 0, 440, 523], 6.4, 0.21, 0.2), B.wood, 0.17); s.clip(7.2, 'croak', { vol: 0.35, rate: 1.15 });
    B.wind(s, 8.9, 3.6, 0.42); s.tone(9, 0.8, [[0, 500], [1, 1900]], { trem: [16, 0.7], shape: [[0.96, 1], [1, 0]], vol: 0.07 }); crack(s, 9.82, 1); crack(s, 9.9, 0.7); s.ring(9.85, 1319, 0.12, B.CHIME); s.ring(9.85, 1976, 0.08, B.CHIME); B.tinkle(s, 9.9, 16, 0.05, 0.06, 3000); bells(s, [784, 740, 698, 659], 10.4, 0.2, 0.07); s.room('hall', 0.35);
  }, 'birds', 'splash', 'croak');
  show('body.mammoth', 0.087, (s) => {
    B.wind(s, 0.3, 12.4, 0.2); s.air(1.2, 2.4, 150, { type: 'lowpass', trem: [13, 0.6], shape: [[0.98, 1], [1, 0]], vol: 0.5 }); for (const at of [1.6, 2.3, 2.9]) { crack(s, at, 0.7); B.rubble(s, at, 0.5, 0.18); } s.throat(1.9, 1.4, [[0, 48], [0.5, 70], [1, 90]], { v: 'm', size: 0.5, grit: 0.4, breath: 0.2, vol: 0.4 });
    s.clip(3.6, 'shatter', { vol: 0.8, rate: 0.7 }); s.clip(3.6, 'boom', { vol: 0.7 }); crack(s, 3.6, 1); B.tinkle(s, 3.7, 20, 0.05, 0.06); run(4, (i) => s.throat(3.95 + i * 0.13, 0.12, [[0, 700], [1, 900]], { v: 'a', size: 1.3, breath: 0.1, vol: 0.09 })); // the scientists
    s.clip(4.55, 'elephant', { vol: 1, rate: 0.72 }); s.clip(4.58, 'elephant', { vol: 0.5, rate: 0.54 });
    run(9, (i) => { const at = 6.2 + i * 0.42; B.stomp(s, at, 0.62); B.tinkle(s, at + 0.05, 4, 0.05, 0.03); }); B.tune(s, B.every([110, 0, 131, 110, 0, 98, 110, 0], 6.2, 0.42, 0.38), (q, at, f, len) => q.brass(at, len, f, { bright: 4, attack: 0.04, vol: 0.12 }), 1);
    s.throat(9.9, 1, [[0, 120], [0.4, 160], [1, 60]], { v: [[0, 'a'], [1, 'u']], size: 0.6, breath: 0.5, vol: 0.22 }); s.tone(10.1, 0.75, [[0, 400], [1, 1500]], { trem: [15, 0.7], shape: [[0.96, 1], [1, 0]], vol: 0.07 }); crack(s, 10.9, 0.9); bells(s, [659, 622, 587, 554], 11.3, 0.19, 0.07); s.room('hall', 0.4);
  }, 'shatter', 'boom', 'elephant');
})();
