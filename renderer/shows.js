// How the signature moves sound, timed to what they show. The early 3D cars and the Glitch trail keep their beeps,
// because that's what their world sounds like, with a few bigger noises on top.
// show(id, loudness, what to play, recordings it needs)
(() => {
  const show = (id, loud, make, ...uses) => Sound.addShow(id, loud, make, uses);
  const B = Band;
  const { rnd, run } = B;

  // ==================== the originals ====================
  show('body.banana', 0.416, (s) => {
    run(6, (i) => B.whoosh(s, i * 0.24, 0.26, 0.34 - Math.abs(i - 2.5) * 0.05, 500, 1900)); // round and round, away and back
    s.tone(0, 1.5, [[0, 420], [0.5, 900], [1, 420]], { vol: 0.07, vib: [8.3, 180], attack: 0.1, release: 0.2 });
    B.wood(s, 1.5, 330, 0.2, 0.25);
  });
  show('body.ufo', 0.241, (s) => {
    for (const [by, vol] of [[1, 0.09], [2, 0.03], [3, 0.012]]) s.tone(0, 3.8, [[0, 330 * by], [0.15, 560 * by], [0.5, 470 * by], [0.85, 600 * by], [1, 900 * by]], { vol, vib: [6.5, 110], attack: 0.2, release: 0.4 });
    B.beam(s, 0.5, 2.6, 0.1);
    s.clip(0.95, 'cow', { vol: 0.4, rate: 1.12 });
    s.clip(2.45, 'cow', { vol: 0.3, rate: 0.9 });
    s.room('hall', 0.35);
  }, 'cow');
  show('body.dragon', 0.122, (s) => {
    for (const at of [0, 0.4, 0.8, 1.2]) B.flap(s, at, 0.5);
    const to = s.box(['drive', 6], ['lowpass', 5000], ['gain', 0.5]);
    s.throat(1.1, 1.3, [[0, 105], [0.25, 170], [0.7, 140], [1, 48]], { v: [[0, 'u'], [0.25, 'a'], [0.7, 'o'], [1, 'u']], size: 0.72, grit: 0.7, tear: 29, breath: 0.2, sharp: 7, jit: 16, shape: [[0.15, 0.7], [0.3, 1], [0.7, 0.65], [1, 0]], vol: 0.9, to });
    B.fire(s, 2.1, 2.7, 0.55);
    B.jet(s, 2.1, 2.2, 0.16, { top: 1500 });
    B.fire(s, 4.6, 1.8, 0.16);
    for (const at of [4.8, 5.3, 5.8]) B.flap(s, at, 0.35);
    s.room('open', 0.25);
  });
  show('wheels.phoenix', 0.139, (s) => {
    B.fire(s, 0, 1.6, 0.3);
    B.rise(s, 0, 1.1, 0.15);
    const cry = (at, len, k, vol) => { // a bird the size of a house
      s.throat(at, len, [[0, 760 * k], [0.15, 1500 * k], [0.5, 1320 * k], [1, 620 * k]], { v: [[0, 'i'], [0.4, 'e'], [1, 'a']], size: 1.5, grit: 0.35, tear: 110, breath: 0.12, jit: 12, sharp: 5, vol });
      s.tone(at, len, [[0, 1520 * k], [0.15, 3000 * k], [0.5, 2640 * k], [1, 1240 * k]], { vol: vol * 0.1, vib: [21, 90] });
    };
    cry(1.1, 1.2, 1, 0.3);
    for (const at of [1.6, 2.1, 2.6, 3.1, 3.6]) B.flap(s, at, 0.3);
    cry(3.2, 0.8, 1.12, 0.24);
    s.tone(4, 1, [[0, 1900], [1, 260]], { vol: 0.06, attack: 0.05 });
    B.whoosh(s, 4.2, 0.9, 0.4, 300, 3200);
    B.boom(s, 5, 1.2, 0.5);
    B.fire(s, 5, 1.3, 0.35);
    s.room('open', 0.35);
  });
  show('topper.kraken', 0.158, (s) => {
    s.clip(0, 'wave', { vol: 0.8, rate: 0.9 });
    s.throat(0.3, 1.8, [[0, 48], [0.5, 92], [1, 60]], { v: [[0, 'u'], [0.6, 'o'], [1, 'u']], size: 0.55, grit: 0.4, breath: 0.05, attack: 0.3, release: 0.4, vol: 0.5 }); // mother
    [73.4, 77.8, 73.4, 77.8, 92.5, 87.3].forEach((f, i) => B.strings(s, 1.6 + i * 0.5, 0.42, [f, f * 2], 0.05, { attack: 0.03, release: 0.08, cut: 900 }));
    [2.1, 3.1, 4.1].forEach((at) => B.squelch(s, at, 0.35, 160, 520, 0.35));
    B.drops(s, 1.4, 3.6, 0.08);
    B.whoosh(s, 4.95, 0.9, 0.45, 300, 2600); // and away you go
    s.tone(5, 0.85, [[0, 320], [1, 1150]], { vol: 0.07, attack: 0.05 });
    s.clip(5.85, 'splash', { vol: 0.8 });
    s.clip(5.9, 'wave', { vol: 0.5, rate: 1.1 });
    s.room('hall', 0.3);
  }, 'wave', 'splash');
  show('horn.giant', 0.243, (s) => {
    for (const at of [1, 1.35, 1.7]) B.stomp(s, at, 0.55);
    s.tone(4.15, 0.28, [[0, 500], [1, 1500]], { vol: 0.12, attack: 0.02 });
    B.boing(s, 4.2, 210, 0.2, 0.5);
    s.throat(4.85, 1.15, [[0, 82], [0.25, 150], [0.7, 118], [1, 60]], { v: [[0, 'o'], [0.3, 'a'], [1, 'u']], size: 0.6, grit: 0.35, breath: 0.08, attack: 0.05, vol: 0.6 });
    for (const at of [6.2, 6.6]) B.stomp(s, at, 0.25);
    s.room('open', 0.3);
  });
  show('wheels.hover', 0.313, (s) => {
    s.tone(0, 1.6, [[0, 150], [0.5, 420], [1, 180]], { wave: 'sawtooth', cut: [[0, 400], [0.5, 2400], [1, 500]], q: 5, trem: [13, 0.4], attack: 0.1, release: 0.25, vol: 0.09 });
    s.tone(0, 1.6, [[0, 300], [0.5, 840], [1, 360]], { attack: 0.1, release: 0.25, vol: 0.06 });
    B.whoosh(s, 0.2, 1.1, 0.3, 300, 1900);
  });
  show('wheels.planets', 0.466, (s) => {
    B.pad(s, 0, 3.4, [98, 196, 294], 0.03);
    [392, 494, 587, 740, 880, 740, 587].forEach((f, i) => {
      B.glock(s, i * 0.3, f, 1, 0.08);
      B.chime(s, i * 0.3 + 0.12, f * 2, 1, 0.025);
    });
    s.room('hall', 0.8);
  });
  show('topper.disco', 0.458, (s) => {
    const beat = 0.27;
    const bass = [82, 82, 98, 110, 82, 82, 123, 110, 98, 82, 82, 98];
    run(12, (i) => {
      B.kick(s, i * beat, 0.4);
      if (i % 2) B.clap(s, i * beat, 0.16);
      s.air(i * beat + beat / 2, 0.07, 9000, { type: 'highpass', shape: 'ring', vol: 0.14 });
      for (const [d, by] of [[0, 1], [beat / 2, 2]]) s.tone(i * beat + d, beat * 0.4, bass[i] * by, { wave: 'sawtooth', cut: [[0, 1300], [1, 220]], q: 5, attack: 0.004, release: 0.03, vol: 0.14 });
    });
    [[0.27, 0.12], [0.67, 0.1], [1.08, 0.25], [1.75, 0.12], [2.16, 0.1], [2.56, 0.5]].forEach(([at, len], i) => B.strings(s, at, len, i % 3 ? [330, 392, 494] : [370, 440, 587], 0.022, { attack: 0.01, release: 0.05, cut: 4200 }));
    s.room('room', 0.3);
  });
  show('topper.crown', 0.174, (s) => {
    s.clip(0, 'trumpet', { vol: 0.7, rate: 1 });
    B.timpani(s, 0.05, 0.2);
    B.timpani(s, 2.3, 0.3, 98);
    B.crowd(s, 2.3, 0.9, 0.05);
    s.room('hall', 0.35);
  }, 'trumpet');
  show('exhaust.rocket', 0.186, (s) => {
    for (const at of [0, 0.12, 0.24]) B.tick(s, at, 0.2, 1500); // it catches on the third
    B.jet(s, 0.25, 1.9, 0.55, { path: [[0, 180], [0.3, 520], [1, 300]], pitch: [[0, 38], [0.4, 70], [1, 52]], shape: [[0.12, 1], [0.6, 0.55], [1, 0]] });
    s.air(1.95, 0.12, 900, { q: 0.6, shape: 'ring', vol: 0.35 }); // the parachute opens
    B.wind(s, 2.05, 1.6, 0.07);
    B.clunk(s, 3.8, 0.35);
    s.room('open', 0.3);
  });
  show('exhaust.blackhole', 0.171, (s) => {
    s.tone(0, 3.1, [[0, 260], [1, 26]], { vol: 0.2, attack: 0.3 });
    s.tone(0, 3.1, [[0, 390], [1, 38]], { wave: 'triangle', vol: 0.08, attack: 0.3, vib: [[[0, 3], [1, 16]], 90] });
    s.air(0.3, 2.9, [[0, 2600], [1, 120]], { q: 1.4, shape: [[0.5, 0.5], [0.96, 1], [1, 0]], vol: 0.3 }); // everything going in, in reverse
    B.boom(s, 3.42, 2.2, 0.8); // and then coming out
    s.air(3.42, 0.5, 3200, { q: 0.4, shape: 'ring', vol: 0.4 });
    [1047, 1319, 1568, 2093, 2637].forEach((f, i) => B.chime(s, 3.7 + i * 0.17, f, 1, 0.05));
    B.pad(s, 3.6, 2.6, [131, 196, 330, 494], 0.03);
    s.room('hall', 0.8);
  });
  show('horn.choir', 0.143, (s) => {
    B.singers(s, 0.1, 3.1, [131, 196, 262, 392, 523, 659, 784], { attack: 0.5, release: 0.9, v: [[0, 'o'], [0.3, 'a'], [1, 'a']], vol: 0.08 });
    run(9, (i) => B.harp(s, 0.2 + i * 0.06, 262 * 2 ** ([0, 4, 7, 12, 16, 19, 24, 28, 31][i] / 12), 1.6, 0.12));
    s.room('hall', 1);
  });
  show('trail.rainbow', 0.475, (s) => {
    run(12, (i) => B.harp(s, i * 0.08, 262 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 28][i] / 12), 1.5, 0.22));
    B.pad(s, 0.3, 2.5, [131, 262, 330, 392], 0.025);
    s.clip(2.2, 'coins', { vol: 0.35 }); // at the end of it, as promised
    B.sparkle(s, 2.2, 8, 0.05, 0.03);
    s.room('hall', 0.6);
  }, 'coins');
  show('trail.lightning', 0.353, (s) => {
    B.zap(s, 0.05, 0.3, 0.16);
    for (const [at, vol] of [[0.35, 1], [0.39, 0.7], [0.45, 0.9]]) s.air(at, 0.13, [[0, 5200], [1, 900]], { q: 0.4, shape: 'ring', vol: vol * 0.6 });
    s.clip(0.36, 'thunder', { vol: 0.8, rate: 1.1 });
    B.zap(s, 1, 0.5, 0.06); // still a bit crispy
    B.steam(s, 1.2, 0.7, 0.05);
  }, 'thunder');
  show('trail.echo', 0.259, (s) => {
    for (let i = 0; i < 18; i++) B.tick(s, 0.4 + i * 0.25, 0.2 + (i % 2) * 0.06, i % 2 ? 1500 : 2100);
    s.tone(0.4, 4.9, [[0, 330], [0.5, 220], [1, 110]], { wave: 'triangle', vol: 0.05, attack: 0.5, release: 0.6, trem: [4, 0.6] });
    run(6, (i) => { // each one swells up backwards
      const at = 0.8 + i * 0.65;
      s.air(at, 0.55, [[0, 300], [1, 2200 + i * 260]], { q: 1.6, shape: [[0.92, 1], [1, 0]], vol: 0.2 });
      s.tone(at, 0.55, 262 * 2 ** ([0, 3, 5, 7, 10, 12][i] / 12), { wave: 'triangle', shape: [[0.92, 1], [1, 0]], vol: 0.1 });
    });
    B.toll(s, 5.5, 523, 0.13);
    s.room('hall', 0.7);
  });

  // ==================== legendary parts ====================
  show('wheels.jackpot', 0.421, (s) => {
    B.clunk(s, 0, 0.35);
    s.air(0.02, 0.35, [[0, 2600], [1, 900]], { q: 2, trem: [38, 1, 'square'], shape: [[0.1, 1], [1, 0]], vol: 0.2 }); // the arm, on its ratchet
    for (let at = 0.6, i = 0; at < 3.35; at += at < 1.9 ? 0.055 : at < 2.6 ? 0.075 : 0.1, i++) B.tick(s, at, 0.13, i % 2 ? 1900 : 2500);
    for (const at of [1.9, 2.6, 3.3]) {
      B.clunk(s, at, 0.32);
      B.glock(s, at, at > 3 ? 1568 : 1047, 1, 0.09);
    }
    run(26, (i) => s.ring(3.5 + i * 0.05, i % 2 ? 1976 : 2349, 0.05, B.SMALLBELL)); // the bell on top goes off
    for (const at of [3.7, 4.2, 4.7, 5.2]) s.clip(at, 'coins', { vol: 0.45, rate: rnd(0.9, 1.25) });
    run(30, () => s.ring(rnd(3.8, 5.9), rnd(3600, 7600), rnd(0.01, 0.035), [[1, 1, 0.14], [1.6, 0.6, 0.09]]));
    B.tune(s, [[3.5, 523, 0.13], [3.65, 659, 0.13], [3.8, 784, 0.13], [3.95, 1047, 0.4], [4.4, 784, 0.13], [4.55, 1047, 0.9]], B.trumpet, 0.09);
    s.room('room', 0.35);
  }, 'coins');
  show('wheels.iceage', 0.124, (s) => {
    B.wind(s, 0, 6.6, 0.1);
    run(11, (i) => { // the road freezes, a crack at a time
      s.air(0.7 + i * 0.12, 0.04, 2600 + i * 260, { q: 0.8, shape: 'ring', vol: 0.3 });
      s.ring(0.7 + i * 0.12, 1700 + i * 210, 0.04, [[1, 1, 0.3], [2.7, 0.5, 0.15]]);
    });
    for (const at of [1.4, 1.9, 2.4, 2.9]) B.stomp(s, at, 0.3); // someone woolly
    const to = s.box(['peaking', 1200, 1, 9], ['drive', 4], ['lowpass', 4200], ['gain', 0.5]);
    for (const by of [1, 1.006, 0.5]) s.tone(2.4, 1, [[0, 210 * by], [0.2, 380 * by], [0.6, 420 * by], [1, 240 * by]], { wave: 'sawtooth', jit: 34, trem: [41, 0.35], shape: [[0.1, 0.9], [0.6, 1], [1, 0]], vol: 0.11, to });
    [784, 988, 1175, 1568, 1319, 1175].forEach((f, i) => B.glock(s, 2.7 + i * 0.28, f, 1, 0.045));
    s.clip(5.2, 'shatter', { vol: 0.8 });
    B.tinkle(s, 5.22, 26, 0.03, 0.05, 2400);
    s.room('hall', 0.5);
  }, 'shatter');
  show('topper.sun', 0.217, (s) => {
    s.clip(0.2, 'birds', { vol: 0.35, rate: 1 });
    B.pad(s, 0.1, 3, [131, 196, 330], 0.03);
    [262, 330, 392, 523, 659, 784].forEach((f, i) => B.harp(s, 0.3 + i * 0.16, f, 1.5, 0.25)); // up
    [659, 523, 440, 392, 330, 262].forEach((f, i) => B.harp(s, 1.6 + i * 0.2, f, 1.5, 0.2)); // and down the other side
    s.clip(3, 'crickets', { vol: 0.22, rate: 1 });
    run(12, (i) => B.chime(s, 3.3 + i * 0.13, [1319, 1568, 1976, 2349][i % 4], 1, 0.035));
    B.pad(s, 3, 2.8, [110, 165, 247], 0.022);
    [262, 392, 523, 659, 784, 1047].forEach((f, i) => B.harp(s, 5.8 + i * 0.12, f, 1.6, 0.24));
    B.pad(s, 5.7, 1.8, [131, 262, 330, 392], 0.03);
    s.room('hall', 0.6);
  }, 'birds', 'crickets');
  show('topper.finale', 0.19, (s) => {
    [0.4, 0.7, 1.1, 1.5, 1.7, 2.1, 2.4, 2.8, 3, 3.3, 3.6, 4].forEach((at, i) => {
      s.tone(at, 0.42, [[0, 620], [1, 1700]], { vol: 0.02, attack: 0.02, release: 0.1, vib: [27, 90] }); // the whistle on the way up
      s.air(at, 0.4, [[0, 900], [1, 2600]], { q: 2, shape: [[0.2, 1], [1, 0]], vol: 0.06 });
      const hit = at + 0.45;
      if (i % 2) s.clip(hit, 'firework', { vol: 0.4 - (i % 3) * 0.08, rate: rnd(0.85, 1.2) });
      else {
        B.boom(s, hit, 0.7, 0.32);
        run(9, () => s.air(hit + rnd(0.15, 0.7), 0.01, rnd(2500, 6000), { q: 1.8, shape: 'ring', vol: rnd(0.02, 0.07) }));
      }
    });
    B.timpani(s, 5.4, 0.3);
    s.clip(5.9, 'firework', { vol: 0.9, rate: 0.78 }); // the big one
    B.boom(s, 5.9, 1.8, 0.7);
    B.crowd(s, 6, 1.4, 0.08);
    for (const f of [262, 330, 392, 523]) s.brass(5.9, 1.3, f, { attack: 0.03, release: 0.5, vol: 0.06 });
    s.room('open', 0.45);
  }, 'firework');
  show('exhaust.hyperdrive', 0.291, (s) => {
    s.tone(0, 1.3, [[0, 55], [1, 420]], { wave: 'sawtooth', cut: [[0, 200], [1, 4500]], q: 4, vol: 0.12, attack: 0.2, trem: [[[0, 7], [1, 45]], 0.5] });
    B.rise(s, 0, 1.3, 0.22);
    B.boom(s, 1.3, 1.1, 0.6);
    s.tone(1.3, 0.6, [[0, 1500], [1, 110]], { wave: 'sawtooth', cut: 3000, shape: 'ring', vol: 0.14 });
    s.air(1.35, 3.3, [[0, 700], [0.5, 1100], [1, 600]], { q: 0.7, trem: [11, 0.3], shape: [[0.08, 1], [0.9, 0.9], [1, 0]], vol: 0.24 }); // the tunnel
    for (const f of [73, 110, 147]) s.tone(1.4, 3.2, f, { wave: 'sawtooth', cut: [[0, 300], [0.5, 900], [1, 300]], q: 2, trem: [9, 0.4], attack: 0.2, release: 0.3, off: rnd(-6, 6), vol: 0.06 });
    for (const at of [1.9, 2.8, 3.6]) B.whoosh(s, at, 0.6, 0.35, 260, 3000);
    s.tone(4.6, 0.6, [[0, 900], [1, 75]], { wave: 'sawtooth', cut: 2200, vol: 0.12, release: 0.15 });
    B.boom(s, 4.65, 0.8, 0.45);
    B.glock(s, 5.4, 784, 1, 0.1);
    B.glock(s, 5.56, 523, 1, 0.1);
    s.room('hall', 0.45);
  });
  const portal = (s, at, up, vol = 0.12) => {
    s.tone(at, 0.28, up ? [[0, 260], [1, 1400]] : [[0, 1400], [1, 240]], { wave: 'triangle', vol, vib: [31, 220], attack: 0.02 });
    s.air(at, 0.3, up ? [[0, 500], [1, 4200]] : [[0, 4200], [1, 500]], { q: 2.4, shape: [[0.5, 1], [1, 0]], vol: vol * 1.8 });
  };
  show('exhaust.rift', 0.308, (s) => {
    s.tone(0.2, 0.8, [[0, 110], [1, 720]], { vol: 0.12, vib: [17, 120], attack: 0.1 });
    s.tone(0.2, 5.8, 55, { wave: 'sawtooth', cut: 260, trem: [6, 0.6], attack: 0.4, release: 0.4, vol: 0.1 });
    run(5, (i) => {
      portal(s, 1.1 + i * 0.62, true);
      portal(s, 1.35 + i * 0.62, false, 0.09);
    });
    run(8, (i) => { // everybody at once
      portal(s, 4.1 + i * 0.17, i % 2 === 0, 0.07);
      s.reed(4.15 + i * 0.17, 0.09, 330 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12][i] / 12), { body: 1200, vol: 0.05 });
    });
    s.tone(5.9, 0.4, [[0, 900], [1, 140]], { vol: 0.14, vib: [23, 160] });
    s.air(5.9, 0.4, [[0, 3800], [1, 300]], { q: 1.5, shape: [[0.8, 1], [1, 0]], vol: 0.25 });
    B.clunk(s, 6.7, 0.35);
    s.room('hall', 0.5);
  });
  show('horn.concert', 0.149, (s) => {
    const beat = 0.4535;
    B.crowd(s, 0, 0.9, 0.06);
    const riff = [82.4, 82.4, 98, 82.4, 110, 98, 82.4, 73.4, 82.4, 82.4, 98, 82.4, 123.5, 110];
    run(14, (i) => {
      const at = 0.9 + i * beat;
      B.kick(s, at, 0.42);
      if (i % 2) B.snare(s, at, 0.26);
      for (const d of [0, 0.5]) s.air(at + d * beat, 0.05, 8000, { type: 'highpass', shape: 'ring', vol: 0.1 });
      B.power(s, at, beat * 0.9, riff[i], 0.1);
    });
    B.tune(s, [[2.7, 659, 0.42], [3.17, 784, 0.2], [3.4, 880, 0.65], [4.08, 784, 0.42], [4.54, 988, 1.1]], (st, at, f, len, vol) => B.power(st, at, len, f / 2, vol, { one: true, sing: true }), 0.05);
    B.cymbal(s, 0.9, 1.2, 0.1);
    B.cymbal(s, 6.8, 1.4, 0.14);
    B.power(s, 6.81, 0.8, 82.4, 0.12);
    B.crowd(s, 6.3, 1.3, 0.09);
    s.room('hall', 0.25);
  });
  show('horn.storm', 0.267, (s) => {
    B.rain(s, 0, 5.8, 0.1);
    B.wind(s, 0, 5.6, 0.1);
    run(9, (i) => { // each one closer
      const k = 0.25 + i * 0.09;
      s.air(1.3 + i * 0.32, 0.1, [[0, 1200 + i * 450], [1, 300]], { q: 0.5, shape: 'ring', vol: k * 0.5 });
      s.air(1.33 + i * 0.32, 0.8, [[0, 260 + i * 40], [1, 60]], { type: 'lowpass', shape: 'ring', vol: k * 0.7 });
    });
    for (const [at, vol] of [[4.32, 1], [4.36, 0.7], [4.43, 0.9]]) s.air(at, 0.13, [[0, 5200], [1, 900]], { q: 0.4, shape: 'ring', vol: vol * 0.6 });
    s.clip(4.33, 'thunder', { vol: 1, rate: 0.9 });
    s.thump(4.33, 85, 28, 1.8, 0.5);
    B.zap(s, 4.45, 1.2, 0.18);
    s.clip(5.9, 'birds', { vol: 0.25, rate: 1 }); // after the rain
    B.drops(s, 5.8, 1.3, 0.05);
    s.room('open', 0.3);
  }, 'thunder', 'birds');
  show('trail.serpent', 0.323, (s) => {
    s.thump(0, 95, 60, 2.2, 0.35);
    s.ring(0, 98, 0.12, [[1, 1, 3], [1.52, 0.6, 2.4], [2.31, 0.5, 1.8], [3.4, 0.3, 1.2]]); // a gong, somewhere in the clouds
    B.wind(s, 0.2, 6.2, 0.07);
    B.pad(s, 0.6, 6, [73.4, 110, 147], 0.035);
    [294, 330, 392, 440, 523, 440, 392, 523, 587, 659, 587, 523, 440, 392, 330, 392, 440, 294].forEach((f, i) => B.flute(s, 1 + i * 0.29, f * 2, i > 16 ? 0.7 : 0.27, 0.07));
    [294, 440, 587, 440, 392].forEach((f, i) => B.harp(s, 1 + i * 1.16, f / 2, 1.6, 0.25));
    for (const at of [2.2, 4.5]) B.whoosh(s, at, 1.1, 0.25, 260, 1500);
    B.glock(s, 6.8, 1175, 1, 0.09);
    B.glock(s, 6.86, 1760, 1, 0.06);
    s.room('hall', 0.7);
  });
  show('trail.seasons', 0.228, (s) => {
    s.clip(0.6, 'birds', { vol: 0.3, rate: 1.05 });
    [659, 784, 988, 784, 1047, 988].forEach((f, i) => B.flute(s, 0.8 + i * 0.22, f, 0.22, 0.08)); // spring
    s.clip(2.2, 'crickets', { vol: 0.2, rate: 1 });
    [784, 988, 1175, 1319, 1175, 988].forEach((f, i) => B.wood(s, 2.3 + i * 0.22, f, 0.3, 0.2)); // summer
    B.wind(s, 3.7, 1.6, 0.1);
    run(26, () => s.air(rnd(3.7, 5.1), rnd(0.01, 0.03), rnd(2200, 5200), { q: 1.4, shape: 'ring', vol: rnd(0.02, 0.09) })); // leaves
    [440, 523, 659, 523, 440, 392].forEach((f, i) => B.harp(s, 3.8 + i * 0.22, f, 1, 0.24));
    [1319, 1047, 1319, 1568, 1319, 1047].forEach((f, i) => B.chime(s, 5.2 + i * 0.22, f, 1, 0.075)); // winter
    [523, 659, 784, 1047].forEach((f, i) => B.harp(s, 6.7 + i * 0.12, f, 1.5, 0.24));
    B.pad(s, 0.6, 7.2, [131, 196], 0.02);
    s.room('hall', 0.5);
  }, 'birds', 'crickets');

  // ==================== epic parts ====================
  show('wheels.ferris', 0.45, (s) => {
    [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1047].forEach((f, i) => {
      B.fairground(s, i * 0.3, f, 0.27, 0.06);
      B.fairground(s, i * 0.3, i % 3 ? 392 : 196, i % 3 ? 0.12 : 0.24, 0.035);
      if (i % 3) B.tick(s, i * 0.3, 0.1, 3200);
      else B.kick(s, i * 0.3, 0.16);
    });
    B.crowd(s, 3.2, 0.9, 0.025);
    s.room('open', 0.25);
  });
  show('wheels.laser', 0.592, (s) => {
    run(9, (i) => {
      B.kick(s, i * 0.4, 0.4);
      s.air(i * 0.4 + 0.2, 0.05, 9000, { type: 'highpass', shape: 'ring', vol: 0.13 });
      s.tone(i * 0.4 + 0.2, 0.16, [55, 55, 65, 49][i % 4], { wave: 'sawtooth', cut: [[0, 1500], [1, 200]], q: 6, attack: 0.004, vol: 0.16 });
    });
    run(18, (i) => i % 3 !== 2 && B.pew(s, i * 0.2, 0.075, [1, 0.84, 0.67, 0.5][i % 4]));
    s.room('room', 0.35);
  });
  show('wheels.clockwork', 0.235, (s) => {
    run(15, (i) => B.tick(s, i * 0.25, 0.32, i % 2 ? 1700 : 2300));
    s.air(1.7, 0.25, 1400, { q: 2, trem: [44, 1, 'square'], shape: [[0.1, 1], [1, 0]], vol: 0.16 }); // it winds itself up
    for (const at of [2, 2.6, 3.2]) for (const [d, f, len] of [[0, 784, 0.17], [0.21, 622, 0.28]]) {
      s.tone(at + d, len, [[0, f * 0.96], [0.1, f], [1, f * 0.99]], { vol: 0.14, attack: 0.02, release: 0.06 });
      s.air(at + d, len, f * 1.5, { q: 3, vol: 0.05, attack: 0.01, release: 0.06 });
    }
    s.room('room', 0.35);
  });
  show('topper.claw', 0.354, (s) => {
    const machine = (at, len, from, to) => { // a tired little motor
      s.tone(at, len, [[0, from], [1, to]], { wave: 'sawtooth', cut: 1500, q: 2, trem: [27, 0.5], attack: 0.03, release: 0.05, vol: 0.07 });
      s.tone(at, len, [[0, from * 3], [1, to * 3]], { wave: 'triangle', trem: [27, 0.5], attack: 0.03, release: 0.05, vol: 0.02 });
    };
    machine(0, 1, 150, 165);
    B.clunk(s, 1.05, 0.35);
    machine(1.3, 1.1, 130, 230);
    run(10, (i) => B.tick(s, 1.35 + i * 0.1, 0.08, 1600));
    machine(2.5, 0.75, 170, 160);
    s.air(3.27, 0.05, 1900, { shape: 'ring', vol: 0.2 }); // oh no
    s.tone(3.3, 0.35, [[0, 1100], [1, 190]], { vol: 0.12, attack: 0.02 });
    B.clunk(s, 3.65, 0.45);
    B.tune(s, [[3.8, 392, 0.16], [3.98, 370, 0.16], [4.16, 330, 0.4]], (st, at, f, len, vol) => st.brass(at, len, [[0, f], [1, f * 0.94]], { bright: 6, attack: 0.02, vol }), 0.12);
    s.room('room', 0.2);
  });
  show('topper.twister', 0.426, (s) => {
    const spin = run(17, (i) => [i / 16, i % 2 ? 900 : 380]);
    s.air(0, 4.2, spin, { q: 2.6, shape: [[0.12, 1], [0.85, 1], [1, 0]], vol: 0.4 });
    s.air(0, 4.2, spin.map(([x, f]) => [x, f * 0.35]), { q: 1.2, shape: [[0.12, 1], [0.85, 1], [1, 0]], vol: 0.4 });
    s.tone(0.2, 3.7, run(13, (i) => [i / 12, i % 2 ? 720 : 430]), { vol: 0.05, attack: 0.3, release: 0.3, vib: [5, 50] });
    for (const at of [0.9, 1.6, 2.4, 3]) B.wood(s, at, rnd(250, 600), 0.2, 0.12); // whatever it picked up
    s.clip(1.9, 'cow', { vol: 0.16, rate: 1.25 });
    s.room('open', 0.25);
  }, 'cow');
  show('topper.brain', 0.298, (s) => {
    for (const [by, vol] of [[1, 0.1], [2, 0.03], [3, 0.01]]) s.tone(0, 4, [[0, 294 * by], [0.15, 587 * by], [0.4, 494 * by], [0.6, 698 * by], [0.85, 523 * by], [1, 262 * by]], { vol, vib: [6, 55], attack: 0.2, release: 0.4 });
    s.tone(0, 4, 82, { wave: 'sawtooth', cut: [[0, 200], [0.5, 700], [1, 200]], q: 4, trem: [5, 0.7], attack: 0.3, release: 0.5, vol: 0.12 });
    run(9, (i) => s.tone(0.5 + i * 0.36, 0.3, rnd(500, 1500), { shape: [[0.5, 1], [1, 0]], vol: 0.03, vib: [13, 80] })); // thinking
    for (const at of [3.75, 3.85, 3.98]) B.clunk(s, at, 0.2);
    s.room('hall', 0.6);
  });
  show('exhaust.afterburner', 0.157, (s) => {
    B.jet(s, 0, 1.4, 0.5, { path: [[0, 200], [0.5, 900], [1, 220]], pitch: [[0, 45], [0.5, 110], [1, 40]] });
    s.tone(0, 1.3, [[0, 700], [0.5, 2300], [1, 500]], { vol: 0.04, attack: 0.1, release: 0.3 }); // the turbine
    s.air(1.6, 0.55, [[0, 300], [1, 4200]], { q: 0.9, shape: [[0.9, 1], [1, 0]], vol: 0.35 });
    B.boom(s, 2.08, 1.1, 0.75); // straight through the sound barrier
    B.jet(s, 2.1, 1.5, 0.45, { path: [[0, 1100], [1, 130]], pitch: [[0, 120], [1, 36]], shape: [[0.03, 1], [1, 0]] });
    s.clip(3.45, 'skid', { vol: 0.25, rate: 1.1 });
    s.room('open', 0.35);
  }, 'skid');
  show('exhaust.bubblegum', 0.378, (s) => {
    run(10, (i) => { // chew, blow, chew, blow
      B.squelch(s, i * 0.26, 0.16, 200 + i * 18, 600 + i * 45, 0.22);
      s.tone(i * 0.26 + 0.1, 0.18, [[0, 150 + i * 30], [1, 190 + i * 34]], { vol: 0.1, jit: 30 });
    });
    s.air(1.4, 1.5, [[0, 500], [1, 1300]], { q: 4, trem: [19, 0.4], shape: [[0.9, 1], [1, 0]], vol: 0.09 }); // stretching
    s.tone(3, 0.06, [[0, 300], [1, 1000]], { shape: 'ring', vol: 0.6 });
    s.air(3, 0.05, 1300, { q: 0.5, shape: 'ring', vol: 1 });
    B.splat(s, 3.05, 0.5);
    B.squelch(s, 3.5, 0.35, 180, 420, 0.25);
    s.room('room', 0.25);
  });
  show('exhaust.frogcannon', 0.571, (s) => {
    run(9, (i) => {
      const at = 0.5 + i * 0.2;
      s.thump(at, 170, 48, 0.22, 0.4);
      s.air(at, 0.06, 900, { q: 0.6, shape: 'ring', vol: 0.35 });
      s.tone(at + 0.05, 0.45, [[0, 520 + i * 40], [1, 1300 + i * 40]], { vol: 0.03, attack: 0.05, release: 0.15 });
    });
    run(8, (i) => { // off home, one ribbit each
      const at = 3 + i * 0.22;
      const k = rnd(0.9, 1.15);
      s.throat(at, 0.06, [[0, 243 * k], [1, 80 * k]], { v: [[0, 'o'], [1, 'ae']], size: 1.84 * k, trem: [52, 1], grit: 0.4, breath: 0.2, attack: 0.008, release: 0.02, sharp: 13, vol: 0.3 });
      s.throat(at + 0.07, 0.11, [[0, 90 * k], [1, 115 * k]], { v: [[0, 'uh'], [1, 'ae']], size: 1.84 * k, trem: [30, 0.9], breath: 0.2, attack: 0.008, release: 0.02, sharp: 13, vol: 0.3 });
    });
    s.room('open', 0.2);
  });
  show('exhaust.masterpiece', 0.573, (s) => {
    run(17, (i) => (i % 3 ? s.air(0.15 + i * 0.075, 0.09, rnd(1800, 3600), { q: 0.8, shape: [[0.3, 1], [1, 0]], vol: 0.2 }) : B.splat(s, 0.15 + i * 0.075, 0.2))); // brush, brush, splat
    [523, 659, 784, 1047].forEach((f, i) => B.harp(s, 1.5 + i * 0.1, f, 1.5, 0.26));
    B.strings(s, 1.5, 1.2, [262, 330, 392], 0.02);
    s.air(2.6, 0.02, 2000, { q: 0.8, shape: 'ring', vol: 0.4 }); // sold
    s.thump(2.6, 340, 150, 0.12, 0.45);
    s.thump(2.76, 340, 150, 0.12, 0.35);
    B.crowd(s, 2.9, 1.6, 0.06);
    s.room('room', 0.45);
  });
  show('horn.highnote', 0.154, (s) => {
    s.throat(0, 1.2, [[0, 587], [0.2, 659], [0.6, 880], [1, 1175]], { v: [[0, 'o'], [1, 'a']], size: 1.2, breath: 0.012, vib: [5.6, 45], attack: 0.08, release: 0.03, vol: 0.2 });
    s.throat(1.18, 1.55, [[0, 1175], [0.08, 1568], [1, 1720]], { v: 'a', size: 1.35, breath: 0.01, vib: [6.4, 85], attack: 0.03, release: 0.03, sharp: 6, vol: 0.32 });
    for (const at of [1.85, 1.99, 2.13, 2.27]) s.ring(at, rnd(3200, 5200), 0.05, [[1, 1, 0.25], [2.1, 0.5, 0.12]]); // the glass starts to mind
    s.clip(2.72, 'shatter', { vol: 0.9 });
    s.clip(2.8, 'shatter', { vol: 0.5, rate: 1.4 });
    B.tinkle(s, 2.76, 30, 0.03, 0.06, 2600);
    s.room('hall', 0.6);
  }, 'shatter');
  show('horn.lighthouse', 0.296, (s) => {
    s.clip(0, 'wave', { vol: 0.35, rate: 1 });
    s.clip(2.6, 'wave', { vol: 0.35, rate: 0.95 });
    const blast = (at, len, f, vol) => {
      s.reed(at, len, [[0, f * 0.92], [0.06, f], [0.92, f], [1, f * 0.85]], { body: 330, honk: 9, bright: 1100, attack: 0.09, release: 0.16, vol });
      s.reed(at, len, f * 1.5, { body: 500, honk: 6, bright: 1200, attack: 0.1, release: 0.16, vol: vol * 0.5 });
      s.tone(at, len, f / 2, { vol: vol * 0.9, attack: 0.1, release: 0.15 });
    };
    blast(0.2, 1.4, 87, 0.16);
    blast(1.75, 0.85, 175, 0.07); // the ship answers
    blast(3, 1.4, 87, 0.16);
    s.clip(1.3, 'seagull', { vol: 0.22 });
    s.clip(4, 'seagull', { vol: 0.16 });
    s.ring(0.95, 880, 0.05, B.SMALLBELL); // a buoy
    s.ring(2.85, 880, 0.05, B.SMALLBELL);
    s.room('open', 0.6);
  }, 'wave', 'seagull');
  show('horn.howl', 0.0724, (s) => {
    s.clip(0, 'crickets', { vol: 0.16, rate: 1 });
    s.clip(0.8, 'wolf', { vol: 0.7, rate: 1 });
    s.clip(1.9, 'wolf', { vol: 0.28, rate: 1.16 }); // and one from over the hill
    s.room('open', 0.6);
  }, 'crickets', 'wolf');
  show('horn.gameshow', 0.264, (s) => {
    B.roll(s, 0, 0.72, 0.2);
    B.cymbal(s, 0.75, 0.9, 0.12);
    B.tune(s, [[0.9, 523, 0.11], [1.03, 523, 0.11], [1.16, 523, 0.11], [1.29, 659, 0.11], [1.42, 784, 0.11], [1.55, 659, 0.11], [1.68, 784, 0.11], [1.81, 1047, 0.9]], B.trumpet, 0.1);
    for (const f of [262, 330, 392]) s.brass(1.81, 0.95, f, { attack: 0.02, release: 0.3, vol: 0.06 });
    run(8, (i) => B.kick(s, 0.9 + i * 0.13, i % 2 ? 0.12 : 0.22));
    run(14, (i) => s.ring(1.9 + i * 0.07, i % 2 ? 2093 : 1568, 0.045, B.SMALLBELL));
    B.crowd(s, 1.9, 2.4, 0.09);
    s.room('hall', 0.25);
  });
  show('trail.glitch', 0.686, (s) => s.plain());
  show('trail.ribbons', 0.335, (s) => {
    [659, 784, 880, 1047, 880, 784, 988, 1175, 1319, 1175, 988, 1319].forEach((f, i) => {
      B.flute(s, i * 0.28, f, i > 10 ? 0.7 : 0.27, 0.08);
      if (i % 3) B.pizz(s, i * 0.28, i % 6 > 2 ? 494 : 392, 0.2, 0.18);
      else B.pizz(s, i * 0.28, [131, 165, 147, 196][i / 3], 0.3, 0.4);
    });
    for (const at of [0.3, 1.1, 1.9, 2.7]) B.whoosh(s, at, 0.6, 0.12, 900, 3800);
    B.strings(s, 0, 3.6, [262, 392], 0.012);
    s.room('hall', 0.45);
  });
  show('trail.coaster', 0.374, (s) => {
    run(9, (i) => { // the chain lift
      B.tick(s, i * 0.1, 0.4, 1500);
      s.ring(i * 0.1, 980, 0.05, [[1, 1, 0.16], [1.7, 0.7, 0.11], [2.9, 0.4, 0.07]]);
    });
    s.air(0.8, 2.6, [[0, 300], [0.35, 1500], [0.6, 900], [0.8, 1700], [1, 400]], { q: 0.8, shape: [[0.15, 1], [0.8, 0.9], [1, 0]], vol: 0.28 });
    run(12, (i) => [0, 0.05].forEach((d) => s.thump(0.85 + i * 0.21 + d, 150, 85, 0.06, 0.08))); // over the joints in the track
    for (const [k, d, vol] of [[1, 0, 0.2], [1.25, 0.05, 0.13], [0.8, 0.1, 0.12]]) s.throat(0.95 + d, 1.9, [[0, 420 * k], [0.15, 820 * k], [0.5, 760 * k], [0.7, 900 * k], [1, 460 * k]], { v: [[0, 'u'], [0.2, 'i'], [1, 'i']], size: 1.2 * k, vib: [7, 40], breath: 0.08, attack: 0.08, release: 0.3, vol }); // hands up
    B.steam(s, 3.45, 0.5, 0.25);
    B.clunk(s, 3.6, 0.35);
    s.room('open', 0.3);
  });

  // ==================== clay ====================
  show('body.claysnail', 0.508, (s) => {
    s.tone(0.35, 0.6, [[0, 620], [1, 170]], { vol: 0.09, attack: 0.05 }); // here comes the thumb
    s.thump(0.97, 120, 48, 0.3, 0.6);
    B.squelch(s, 0.98, 0.45, 180, 700, 0.55);
    B.squelch(s, 1.6, 0.35, 420, 160, 0.3);
    B.squelch(s, 2.3, 0.5, 220, 1300, 0.45); // and back into shape
    s.tone(2.78, 0.06, [[0, 380], [1, 1300]], { vol: 0.35, shape: 'ring' });
    B.boing(s, 2.85, 230, 0.12, 0.5);
    s.room('room', 0.2);
  });
  show('body.dino', 0.12, (s) => {
    run(5, (i) => B.squelch(s, 0.1 + i * 0.16, 0.13, 240 + i * 50, 700 + i * 110, 0.3)); // hills, one after another
    const to = s.box(['drive', 6], ['lowpass', 5200], ['gain', 0.5]);
    s.throat(1.1, 1.35, [[0, 95], [0.25, 180], [0.7, 145], [1, 46]], { v: [[0, 'u'], [0.25, 'a'], [0.7, 'o'], [1, 'u']], size: 0.8, grit: 0.67, tear: 29, breath: 0.1, sharp: 8, jit: 14, shape: [[0.12, 0.8], [0.3, 1], [0.7, 0.65], [1, 0]], vol: 0.9, to });
    B.boom(s, 2.4, 1.6, 0.4); // the volcano
    B.fire(s, 2.4, 2, 0.16);
    run(7, (i) => B.splat(s, 2.8 + i * 0.24, 0.16));
    s.tone(3.5, 1.1, [[0, 1700], [1, 210]], { vol: 0.09, attack: 0.1, release: 0.03 }); // the wire is not a mistake
    s.clip(4.6, 'boom', { vol: 0.8, rate: 0.8 });
    s.thump(4.6, 110, 34, 0.8, 0.6);
    B.squelch(s, 4.65, 0.4, 170, 620, 0.5);
    run(5, (i) => B.bubble(s, 5.2 + i * 0.35, 260 + i * 50, 0.22)); // one lump of dino, having a think
    B.squelch(s, 7, 0.45, 240, 1400, 0.4);
    s.tone(7.42, 0.06, [[0, 380], [1, 1300]], { vol: 0.3, shape: 'ring' });
    s.room('open', 0.15);
  }, 'boom');
  show('body.octopus', 0.795, (s) => {
    B.squelch(s, 0, 0.7, 120, 520, 0.4);
    s.tone(0, 0.8, [[0, 70], [1, 190]], { vol: 0.16, attack: 0.1 });
    run(5, (i) => {
      B.whoosh(s, 1 + i, 0.5, 0.16, 300, 1500);
      B.whoosh(s, 1.5 + i, 0.5, 0.16, 300, 1200);
      [392, 440, 523, 440].forEach((f, n) => B.fairground(s, 1 + i + n * 0.25, f, 0.2, 0.05)); // a carousel with suckers
      B.fairground(s, 1 + i, 131, 0.22, 0.05);
      B.squelch(s, 1.05 + i, 0.14, 260, 700, 0.2);
      B.squelch(s, 1.55 + i, 0.14, 240, 620, 0.16);
    });
    B.squelch(s, 5.95, 0.5, 600, 150, 0.4);
    s.room('room', 0.3);
  });
  show('body.train', 0.367, (s) => {
    const whistle = (at, len) => { // steam, not a horn: airy, and it wobbles
      for (const f of [523, 659, 784]) for (const by of [1, 1.005]) s.tone(at, len, [[0, f * by * 0.9], [0.12, f * by], [0.9, f * by], [1, f * by * 0.94]], { wave: 'triangle', vol: 0.04, attack: 0.04, release: 0.1, jit: 10 });
      s.air(at, len, 2300, { q: 0.9, shape: [[0.08, 1], [0.9, 0.9], [1, 0]], vol: 0.16 });
      s.air(at, len, 760, { q: 5, shape: [[0.08, 1], [0.9, 0.9], [1, 0]], vol: 0.12 });
    };
    for (const at of [0.2, 3]) {
      whistle(at, 0.28);
      whistle(at + 0.36, 0.75);
    }
    run(34, (i) => { // chuff, chuff, chuff, chuff
      const k = Math.min(1, 0.4 + i * 0.04, (34 - i) * 0.14) * (i % 4 ? 0.7 : 1);
      s.air(1 + i * 0.24, 0.15, [[0, 1700], [1, 600]], { q: 0.6, shape: [[0.1, 1], [1, 0]], vol: 0.3 * k });
      s.thump(1 + i * 0.24, 110, 60, 0.09, 0.22 * k);
      if (i % 4 === 2) for (const d of [0, 0.07]) s.ring(1 + i * 0.24 + d, 640, 0.03 * k, [[1, 1, 0.12], [2.3, 0.5, 0.06]]);
    });
    run(5, (i) => s.ring(7.6 + i * 0.24, 1175, 0.07, B.SMALLBELL));
    B.steam(s, 9, 0.6, 0.2);
    s.room('open', 0.25);
  });

  // ==================== comic book ====================
  const kapow = (s, at, vol = 0.6) => {
    s.air(at, 0.05, 2400, { q: 0.5, shape: 'ring', vol: vol * 1.2 });
    s.thump(at, 190, 46, 0.4, vol);
    s.air(at, 0.3, [[0, 1100], [1, 180]], { type: 'lowpass', shape: 'ring', vol: vol * 0.8 });
  };
  const stab = (s, at, len, freqs, vol = 0.07) => freqs.forEach((f) => s.brass(at, len, f, { attack: 0.012, bright: 9, release: Math.min(0.3, len * 0.5), vol }));
  show('body.caped', 0.271, (s) => {
    [165, 165, 165, 220].forEach((f, i) => stab(s, 0.2 + i * 0.16, i > 2 ? 0.6 : 0.12, [f, f * 1.5, f * 2], 0.08));
    for (const at of [0.2, 0.68]) B.timpani(s, at, 0.3);
    B.whoosh(s, 1.45, 0.95, 0.4, 260, 3600);
    B.rise(s, 1.5, 0.88, 0.14);
    kapow(s, 2.4, 0.7);
    B.cymbal(s, 2.4, 1, 0.1);
    stab(s, 2.42, 0.4, [196, 233, 294, 370], 0.06);
    stab(s, 3.5, 1.1, [131, 262, 330, 392, 523], 0.07); // justice is parked
    B.timpani(s, 3.5, 0.35, 65);
    B.cymbal(s, 3.5, 1.3, 0.08);
    s.room('hall', 0.35);
  });
  show('body.crypt', 0.127, (s) => {
    B.wind(s, 0, 3.6, 0.12);
    run(4, (i) => s.air(0.3 + i * 0.32, 0.22, 420, { q: 0.8, trem: [29, 0.9], shape: [[0.3, 1], [1, 0]], vol: 0.35 })); // graves come up
    for (const [at, rate] of [[0.88, 1.15], [2.48, 0.95], [3.38, 1.05]]) {
      s.air(at, 0.1, [[0, 5200], [1, 900]], { q: 0.4, shape: 'ring', vol: 0.4 });
      s.clip(at, 'thunder', { vol: 0.5, rate });
    }
    [220, 233, 220, 208, 196].forEach((f, i) => B.pipes(s, 1.2 + i * 0.45, f, 0.44, 0.05));
    s.throat(3.6, 1.3, [[0, 330], [0.25, 560], [1, 260]], { v: [[0, 'u'], [1, 'u']], size: 1.05, breath: 0.12, vib: [5.5, 60], attack: 0.04, release: 0.4, vol: 0.35 }); // boo
    s.clip(4.3, 'crow', { vol: 0.35, rate: 1.1 }); // everything with wings leaves
    s.clip(4.75, 'crow', { vol: 0.25, rate: 0.92 });
    run(16, (i) => s.air(4.3 + i * 0.08, 0.05, 900, { q: 0.7, shape: 'ring', vol: 0.12 }));
    s.clip(5.3, 'owl', { vol: 0.3, rate: 0.95 });
    s.room('hall', 0.4);
  }, 'thunder', 'crow', 'owl');
  show('body.rocket', 0.142, (s) => {
    B.whoosh(s, 0, 0.4, 0.2, 500, 3000); // the page falls in
    [1, 1.42, 1.84].forEach((at) => {
      s.tone(at, 0.15, 880, { wave: 'square', cut: 3000, vol: 0.05, release: 0.02 });
      B.tick(s, at, 0.25, 1500);
    });
    B.jet(s, 2.25, 1.6, 0.6, { path: [[0, 200], [0.4, 700], [1, 260]], pitch: [[0, 40], [0.5, 80], [1, 50]] });
    stab(s, 2.3, 0.7, [147, 220, 294], 0.05);
    for (const [by, vol] of [[1, 0.09], [2, 0.03]]) s.tone(3.5, 1.7, [[0, 880 * by], [0.3, 620 * by], [0.55, 990 * by], [0.8, 700 * by], [1, 560 * by]], { vol, vib: [6, 70], attack: 0.15, release: 0.3 }); // space
    s.tone(5.15, 0.8, [[0, 2000], [1, 190]], { vol: 0.12, attack: 0.03, release: 0.03 });
    s.throat(5.2, 0.7, [[0, 700], [0.3, 1050], [1, 800]], { v: 'i', size: 1.4, breath: 0.05, vib: [9, 40], vol: 0.16 });
    s.clip(5.95, 'boom', { vol: 0.9, rate: 0.85 });
    kapow(s, 5.95, 0.8);
    run(8, (i) => s.air(6.1 + i * 0.11, 0.03, rnd(700, 2600), { q: 1.6, shape: 'ring', vol: 0.14 })); // bits, landing
    B.whoosh(s, 7.4, 0.4, 0.2, 500, 3200);
    stab(s, 8.4, 0.12, [262, 330, 392], 0.08); // ta-da
    stab(s, 8.56, 0.42, [262, 392, 523, 659], 0.08);
    B.cymbal(s, 8.56, 0.6, 0.08);
    s.room('hall', 0.35);
  }, 'boom');
  show('body.timemachine', 0.177, (s) => {
    run(8, (i) => B.tick(s, 0.1 + i * 0.12, 0.3, i % 2 ? 1600 : 2300));
    [1.1, 2.5, 3.9, 5.3, 6.7, 8.1].forEach((at) => { // off to the next wrong year
      s.tone(at - 0.32, 0.34, [[0, 170], [1, 1800]], { wave: 'sawtooth', cut: [[0, 400], [1, 5000]], q: 3, vol: 0.07, attack: 0.05, release: 0.02 });
      s.air(at, 0.08, 3000, { q: 0.4, shape: 'ring', vol: 0.4 });
      B.zap(s, at - 0.1, 0.35, 0.1);
      s.tone(at + 0.1, 0.4, [[0, 1500], [1, 200]], { wave: 'triangle', vol: 0.06, vib: [27, 200] });
    });
    B.stomp(s, 1.7, 0.45); // something with teeth
    const to = s.box(['drive', 6], ['lowpass', 5000], ['gain', 0.4]);
    s.throat(1.62, 0.6, [[0, 130], [0.3, 185], [1, 60]], { v: [[0, 'u'], [0.3, 'a'], [1, 'o']], size: 0.85, grit: 0.67, tear: 29, sharp: 8, vol: 0.7, to });
    B.trumpet(s, 3.1, 392, 0.13, 0.13); // knights
    B.trumpet(s, 3.26, 392, 0.13, 0.13);
    B.trumpet(s, 3.42, 587, 0.34, 0.13);
    run(3, (i) => B.kick(s, 4.35 + i * 0.27, 0.34)); // the lights at the disco are, of course, on
    run(5, (i) => s.tone(4.35 + i * 0.135, 0.09, [82, 164, 98, 196, 110][i], { wave: 'sawtooth', cut: [[0, 1400], [1, 240]], q: 5, vol: 0.13 }));
    run(4, (i) => B.pew(s, 5.75 + i * 0.17, 0.07, i % 2 ? 0.8 : 1.1)); // the future
    [880, 1109, 1319, 1760].forEach((f, i) => B.glock(s, 7.2 + i * 0.12, f, 1, 0.07));
    B.clunk(s, 8.45, 0.35);
    B.glock(s, 9, 1047, 1, 0.08); // home, four seconds ago
    s.room('hall', 0.35);
  });

  // ==================== marble ====================
  show('body.bust', 0.311, (s) => {
    B.rubble(s, 0, 1.4, 0.35); // a temple comes up out of the road
    for (const at of [0.3, 0.7, 1.1]) s.thump(at, 130, 60, 0.3, 0.35);
    [196, 247, 294, 392, 494, 587].forEach((f, i) => B.harp(s, 0.4 + i * 0.22, f, 1.9, 0.28));
    B.singers(s, 1.5, 2.6, [196, 294, 392, 494, 587], { attack: 0.4, release: 0.9, vol: 0.075 });
    B.toll(s, 1.5, 196, 0.06);
    B.rubble(s, 4.05, 0.9, 0.22);
    s.room('hall', 0.9);
  });
  show('body.pegasus', 0.175, (s) => {
    for (const at of [0.3, 0.6, 0.85, 1.05, 1.2, 1.32]) B.chisel(s, at, 0.35); // cracks
    B.rubble(s, 1.35, 0.6, 0.35);
    s.clip(1.5, 'horse', { vol: 0.55, rate: 0.95 });
    for (let at = 1.9; at < 7.4; at += 0.52) B.flap(s, at, 0.2);
    [[1.5, 262], [2.1, 330], [2.7, 392], [3.3, 523], [4.1, 440], [4.7, 523], [5.3, 659], [6.1, 587], [6.7, 523], [7.3, 392], [7.9, 523]].forEach(([at, f]) => {
      B.strings(s, at, 0.95, [f, f / 2], 0.02, { attack: 0.12, release: 0.3 });
      B.harp(s, at, f, 1.6, 0.26);
      B.harp(s, at + 0.3, f * 1.5, 1.3, 0.13);
    });
    B.singers(s, 3.3, 3.4, [262, 392, 523], { attack: 0.8, release: 1.2, vol: 0.045 });
    for (const at of [8.1, 8.24, 8.4, 8.54]) s.thump(at, 260, 130, 0.09, 0.35); // four stone hooves
    B.rubble(s, 8.5, 0.45, 0.2);
    s.room('hall', 0.6);
  }, 'horse');
  show('body.sphinx', 0.412, (s) => {
    B.rubble(s, 0, 1.3, 0.4);
    B.wind(s, 0.4, 6, 0.06, [[0, 500], [0.4, 900], [1, 420]]);
    for (const f of [73.4, 110]) B.strings(s, 0.9, 5, [f], 0.03, { cut: 700 });
    [294, 311, 370, 392, 370, 311, 294].forEach((f, i) => { // a reed pipe, from a long way off
      s.reed(1.3 + i * 0.36, 0.38, [[0, f * 0.95], [0.2, f], [1, f]], { body: 1000, honk: 8, bright: 2600, attack: 0.04, vib: [5.5, 25, 0.12], vol: 0.09 });
      B.wood(s, 1.3 + i * 0.36, i % 2 ? 196 : 147, 0.2, 0.12);
    });
    s.clip(3.85, 'gasp', { vol: 0.25, rate: 1 }); // it blinked
    for (const f of [147, 294, 370, 440, 587]) B.pipes(s, 4.3, f, 1.5, 0.02);
    B.singers(s, 4.3, 1.8, [147, 220, 294], { attack: 0.2, release: 0.8, vol: 0.06 });
    B.toll(s, 4.3, 147, 0.09);
    B.rubble(s, 6.2, 1.1, 0.35);
    s.room('hall', 0.8);
  }, 'gasp');
  show('body.orrery', 0.289, (s) => {
    run(9, (i) => B.tick(s, 0.1 + i * 0.09, 0.12, 1900 + i * 60)); // wound up
    B.pad(s, 0.5, 9.4, [49, 98, 147], 0.035);
    [[0.8, 196], [1.8, 294], [2.8, 392], [3.8, 494], [4.8, 440], [5.8, 587], [6.8, 494], [7.8, 392], [8.8, 294]].forEach(([at, f]) => {
      B.glock(s, at, f * 2, 1, 0.1);
      B.harp(s, at, f, 1.9, 0.22);
      B.chime(s, at + 0.5, f * 3, 1, 0.03);
      B.chime(s, at + 0.75, f * 4, 1, 0.018);
    });
    B.strings(s, 3.8, 4.6, [196, 294, 392], 0.012, { attack: 1.2, release: 1.4 });
    for (const at of [4, 6.3, 7.4]) { // a comet
      s.tone(at, 0.8, [[0, 3000], [1, 900]], { vol: 0.03, attack: 0.03, release: 0.4 });
      B.sparkle(s, at, 7, 0.09, 0.02, 3000);
    }
    s.room('hall', 1);
  });

  // ==================== manga ====================
  const shing = (s, at, vol = 0.12) => {
    s.air(at, 0.12, [[0, 2600], [1, 7000]], { q: 1.2, shape: [[0.7, 1], [1, 0]], vol: vol * 1.6 });
    s.ring(at + 0.08, 3100, vol * 0.5, [[1, 1, 0.9], [1.34, 0.7, 0.7], [1.78, 0.5, 0.5], [2.4, 0.3, 0.3]]);
  };
  show('body.kaiju', 0.067, (s) => {
    B.rubble(s, 0.3, 1, 0.25); // a city grows out of the road
    s.tone(0.6, 0.6, [[0, 80], [1, 300]], { wave: 'sawtooth', cut: 900, vol: 0.1, attack: 0.1 });
    for (const at of [1.7, 2.3, 2.9]) {
      B.stomp(s, at, 0.6);
      B.taiko(s, at, 0.35);
    }
    const to = s.box(['drive', 8], ['lowpass', 5600], ['gain', 0.5]);
    s.throat(3.5, 1.6, [[0, 150], [0.2, 290], [0.6, 235], [1, 70]], { v: [[0, 'o'], [0.2, 'ae'], [0.7, 'a'], [1, 'u']], size: 0.8, grit: 0.7, tear: 33, breath: 0.2, sharp: 6, jit: 20, shape: [[0.08, 0.9], [0.3, 1], [0.7, 0.7], [1, 0]], vol: 1, to });
    s.tone(3.5, 1.5, [[0, 700], [0.2, 1250], [1, 330]], { wave: 'sawtooth', cut: 3600, jit: 40, trem: [39, 0.5], attack: 0.05, release: 0.4, vol: 0.05 });
    for (const at of [3.9, 4.2, 4.5]) B.rubble(s, at, 0.45, 0.25); // nearest first
    s.throat(5.6, 0.35, [[0, 420], [0.6, 700], [1, 760]], { v: [[0, 'uh'], [1, 'i']], size: 1.3, breath: 0.04, vol: 0.25 }); // a very small frog
    s.room('hall', 0.4);
  });
  show('body.ninja', 0.212, (s) => {
    B.wind(s, 0, 1.2, 0.06);
    shing(s, 0.33);
    s.thump(0.7, 180, 60, 0.15, 0.5); // smoke bomb
    B.steam(s, 0.7, 0.7, 0.25);
    run(6, (i) => { // seven ninjas
      s.air(1.4 + i * 0.4, 0.14, [[0, 1100], [0.5, 4200], [1, 1500]], { q: 1.4, shape: [[0.5, 1], [1, 0]], vol: 0.3 });
      B.wood(s, 1.4 + i * 0.4, [330, 392, 440, 392, 523, 440][i], 0.2, 0.16);
    });
    run(7, (i) => { // clash
      const at = 4 + i * 0.24;
      s.ring(at, rnd(2200, 3400), 0.07, [[1, 1, 0.35], [1.47, 0.7, 0.25], [2.31, 0.5, 0.15]]);
      s.air(at, 0.04, 3600, { q: 0.7, shape: 'ring', vol: 0.4 });
      if (i % 2 === 0) B.taiko(s, at, 0.25);
    });
    s.clip(5.75, 'sword', { vol: 0.5, rate: 0.9 }); // and it goes back in the sheath
    B.wood(s, 6, 880, 0.2, 0.3);
    for (const [at, vol] of [[6, 0.1], [6.25, 0.05]]) s.ring(at, 1180, vol, [[1, 1, 1.1], [2.7, 0.3, 0.4]]);
    s.room('hall', 0.4);
  }, 'sword');
  show('body.mecha', 0.181, (s) => {
    run(5, (i) => { // unfold, lock, unfold, lock
      s.tone(i * 0.2, 0.13, [[0, 160 + i * 50], [1, 260 + i * 60]], { wave: 'sawtooth', cut: 1800, q: 3, vol: 0.09 });
      B.clunk(s, 0.13 + i * 0.2, 0.42);
    });
    s.tone(1, 0.85, [[0, 70], [1, 300]], { wave: 'sawtooth', cut: [[0, 300], [1, 2400]], q: 3, vol: 0.12, attack: 0.1 });
    B.stomp(s, 1.9, 0.6);
    shing(s, 2.5, 0.08); // the pilot's eyes
    for (const [f, vol] of [[73, 0.07], [110, 0.06], [156, 0.05]]) B.strings(s, 2.4, 0.9, [f], vol * 0.6, { cut: 900 });
    s.tone(3.1, 0.82, [[0, 190], [1, 1700]], { vol: 0.12, attack: 0.1, release: 0.02, trem: [[[0, 12], [1, 50]], 0.5] }); // charging
    B.rise(s, 3.1, 0.82, 0.24);
    B.boom(s, 3.92, 1.8, 0.8);
    B.beam(s, 3.95, 1.5, 0.32);
    s.air(3.92, 1.5, [[0, 3600], [1, 900]], { q: 0.5, trem: [43, 0.4], shape: [[0.03, 1], [0.8, 0.8], [1, 0]], vol: 0.3 });
    s.clip(5.4, 'boom', { vol: 0.9, rate: 0.7 });
    B.taiko(s, 5.4, 0.6);
    B.rubble(s, 5.6, 1.1, 0.2);
    run(3, (i) => B.clunk(s, 6.9 + i * 0.17, 0.3)); // and folded away again
    B.steam(s, 7.3, 0.5, 0.18);
    s.room('hall', 0.4);
  }, 'boom');
  show('body.oni', 0.25, (s) => {
    B.wind(s, 0, 3, 0.08);
    run(12, (i) => B.taiko(s, 1 + i * 0.55, i % 4 ? 0.26 : 0.5));
    run(12, (i) => i % 2 && s.ring(1 + i * 0.55 + 0.27, 2600, 0.03, [[1, 1, 0.5], [1.5, 0.6, 0.35]])); // little hand bells
    [587, 554, 440, 392, 440, 554, 587, 440].forEach((f, i) => { // a bamboo flute
      s.tone(1.2 + i * 0.8, 0.78, [[0, f * 0.94], [0.12, f * 1.01], [0.8, f], [1, f * 0.955]], { vol: 0.13, attack: 0.05, release: 0.12, vib: [4.8, 34, 0.25] });
      s.air(1.2 + i * 0.8, 0.78, f * 1.5, { q: 2.5, shape: [[0.05, 1], [0.25, 0.4], [1, 0]], vol: 0.12 });
    });
    s.throat(4.2, 1.6, [[0, 82], [0.5, 98], [1, 78]], { v: [[0, 'u'], [0.5, 'o'], [1, 'u']], size: 0.75, vib: [5, 40], breath: 0.05, attack: 0.3, release: 0.5, vol: 0.3 });
    B.taiko(s, 7.7, 0.6);
    B.wood(s, 7.7, 660, 0.2, 0.3);
    for (const f of [196, 294, 392, 494, 587]) B.harp(s, 8 + rnd(0, 0.08), f, 1.9, 0.25); // sunrise
    B.pad(s, 7.9, 1.9, [98, 196, 294], 0.03);
    s.clip(8.3, 'birds', { vol: 0.2, rate: 1 });
    s.room('hall', 0.55);
  }, 'birds');

  // ==================== glossy 2000s ====================
  show('body.pod', 0.371, (s) => {
    s.air(0, 0.5, [[0, 500], [1, 1500]], { q: 2, vol: 0.12, attack: 0.1 });
    [659, 988, 784, 1175].forEach((f, i) => {
      B.glock(s, 0.3 + i * 0.28, f, 1, 0.08);
      B.bubble(s, 0.42 + i * 0.28, f * 0.6, 0.12);
    });
    B.pad(s, 0.4, 2.8, [165, 247, 330, 494], 0.028);
    s.tone(0.6, 2.4, [[0, 320], [0.5, 430], [1, 380]], { vol: 0.05, vib: [2.4, 120], attack: 0.4, release: 0.3 });
    s.tone(3.1, 0.06, [[0, 500], [1, 1600]], { shape: 'ring', vol: 0.5 });
    s.air(3.1, 0.03, 2600, { q: 0.6, shape: 'ring', vol: 0.5 });
    B.drops(s, 3.15, 0.9, 0.14);
    s.room('hall', 0.55);
  });
  show('body.fishbowl', 0.29, (s) => {
    s.clip(0, 'bubbles', { vol: 0.35, rate: 1 });
    B.pad(s, 0, 7.8, [98, 147, 196, 247, 392], 0.022);
    [[0, 392], [0.35, 587], [0.7, 784], [1.05, 988], [1.8, 880], [2.2, 784], [2.6, 1175], [3.4, 988], [4.2, 784], [5, 1175], [5.8, 1568]].forEach(([at, f]) => {
      s.ring(at, f, 0.08, [[1, 1, 2], [2, 0.35, 1.3], [3.01, 0.12, 0.8], [5.02, 0.06, 0.4]]);
      s.tone(at, 1.5, f / 2, { wave: 'triangle', shape: 'ring', vol: 0.05 });
    });
    for (const [at, k] of [[2.1, 1], [4.4, 1.12]]) { // two dolphins, one good leap each
      s.tone(at, 0.28, [[0, 4200 * k], [0.4, 7200 * k], [1, 5200 * k]], { vol: 0.03, vib: [19, 60] });
      run(8, (i) => s.air(at + 0.3 + i * 0.025, 0.01, 5200, { q: 2, shape: 'ring', vol: 0.08 }));
    }
    s.clip(3.1, 'splash', { vol: 0.3, rate: 1.1 });
    s.clip(5.4, 'splash', { vol: 0.3, rate: 1 });
    B.sparkle(s, 6.6, 12, 0.05, 0.03, 3000); // the glint
    s.room('hall', 0.8);
  }, 'bubbles', 'splash');
  show('body.player', 0.536, (s) => {
    const beat = 0.5;
    const roots = [98, 98, 110, 110, 87, 87, 98, 98, 98, 98, 131, 131];
    [392, 494, 587, 494, 440, 523, 659, 523, 349, 440, 523, 440].forEach((f, i) => {
      const at = 0.5 + i * beat;
      B.kick(s, at, 0.45);
      if (i % 2) B.clap(s, at, 0.14);
      s.air(at + beat / 2, 0.06, 9000, { type: 'highpass', shape: 'ring', vol: 0.14 });
      s.tone(at + beat / 2, 0.2, roots[i] / 2, { wave: 'sawtooth', cut: [[0, 900], [1, 160]], q: 4, vol: 0.2 });
      for (const off of [-8, 8]) { // glossy trance, turned right down
        s.tone(at, 0.24, f * 2, { wave: 'sawtooth', cut: [[0, 5200], [1, 900]], q: 2, shape: 'ring', off, vol: 0.05 });
        s.tone(at + beat / 2, 0.2, f * 3, { wave: 'sawtooth', cut: [[0, 4200], [1, 900]], q: 2, shape: 'ring', off, vol: 0.03 });
      }
    });
    for (const [at, notes] of [[0.5, [196, 247, 294]], [1.5, [220, 262, 330]], [2.5, [175, 220, 262]], [3.5, [196, 247, 294]], [4.5, [196, 247, 294]], [5.5, [262, 330, 392]]]) B.strings(s, at, 1, notes, 0.011, { attack: 0.05, release: 0.1, cut: 2600 });
    s.tone(6.5, 0.4, [[0, 900], [1, 120]], { vol: 0.08 });
    s.room('hall', 0.3);
  });
  show('body.butterfly', 0.316, (s) => {
    B.pad(s, 0.3, 6.2, [131, 196, 330, 494], 0.02);
    [523, 659, 784, 988, 1175, 988, 784, 1047, 1319, 1568, 1319, 1047].forEach((f, i) => {
      const at = 0.6 + i * 0.46;
      s.ring(at, f, 0.08, [[1, 1, 1.5], [2, 0.35, 1], [3.01, 0.12, 0.6]]);
      B.chime(s, at + 0.23, f * 1.5, 1, 0.03);
      B.bubble(s, at + 0.05, f * 0.4, 0.06); // a flower opens
      run(3, (n) => s.air(at + n * 0.14, 0.09, 1300, { q: 0.8, shape: [[0.4, 1], [1, 0]], vol: 0.035 }));
    });
    B.sparkle(s, 5.4, 14, 0.07, 0.025, 3000);
    s.room('hall', 0.8);
  });
  show('body.computer', 0.323, (s) => {
    B.clunk(s, 0.1, 0.3); // the big button
    const speaker = s.box(['highpass', 500], ['peaking', 1800, 1.5, 6], ['lowpass', 5200]);
    s.tone(0.5, 0.13, 900, { wave: 'square', vol: 0.05, release: 0.005, to: speaker });
    s.tone(0.2, 9, [[0, 90], [0.03, 150], [1, 150]], { wave: 'sawtooth', cut: 420, vol: 0.02, attack: 0.4, release: 0.2 }); // the fan
    s.air(0.2, 9, 900, { q: 0.4, vol: 0.025, attack: 0.5, release: 0.3 });
    run(18, (i) => B.tick(s, 0.75 + i * 0.055 + rnd(0, 0.03), rnd(0.05, 0.16), rnd(900, 1500))); // the disk, thinking
    [[2, 587], [2.14, 740], [2.28, 1109], [2.42, 988]].forEach(([at, f]) => s.ring(at, f, 0.1, [[1, 1, 1.8], [2, 0.35, 1.1], [3.01, 0.12, 0.6]]));
    B.pad(s, 2, 1.6, [147, 220, 294, 370], 0.03);
    run(16, (i) => { // windows, faster and faster
      const at = 2.9 + 2.8 * ((i + 1) / 16) ** 0.6;
      B.tick(s, at - 0.04, 0.2, 2600);
      s.tone(at, 0.09, i % 3 ? 740 : [[0, 523], [1, 415]], { wave: 'triangle', vol: 0.09, release: 0.03, to: speaker });
    });
    for (const f of [185, 233]) s.tone(5.9, 0.6, f, { wave: 'square', cut: 1400, vol: 0.05, release: 0.02, to: speaker }); // oh dear
    B.tick(s, 7.85, 0.3, 1500);
    s.tone(7.9, 0.5, [[0, 2600], [1, 50]], { vol: 0.1 }); // the picture falls in on itself
    B.zap(s, 7.9, 0.15, 0.12);
    [523, 784].forEach((f, i) => B.glock(s, 8.9 + i * 0.12, f, 1, 0.1));
    s.room('room', 0.3);
  });

  // ==================== stained glass ====================
  show('body.rosewindow', 0.358, (s) => {
    [523, 587, 659, 784, 880, 988, 1175, 1319].forEach((f, i) => {
      B.glock(s, 0.2 + i * 0.17, f, 1, 0.075);
      s.ring(0.2 + i * 0.17, f * 4.1, 0.015, [[1, 1, 0.3]]); // each pane, as the light finds it
    });
    for (const f of [131, 262, 392, 523, 659]) B.pipes(s, 1.8, f, 2.9, 0.018);
    B.singers(s, 1.9, 2.8, [262, 392, 523], { attack: 0.6, release: 1, vol: 0.05 });
    B.tinkle(s, 4.7, 9, 0.05, 0.05, 2000);
    s.room('hall', 1);
  });
  show('body.peacock', 0.19, (s) => {
    B.tinkle(s, 0.3, 24, 0.04, 0.045, 1700); // the whole tail, opening
    s.tone(0.3, 1, [[0, 220], [1, 880]], { wave: 'triangle', vol: 0.05, attack: 0.1, release: 0.2 });
    [660, 880, 1109, 1319].forEach((f, i) => B.glock(s, 1.3 + i * 0.12, f, 1, 0.1));
    B.pad(s, 1.3, 3.4, [110, 220, 330, 554], 0.028);
    run(20, (i) => s.ring(2.6 + i * 0.05, 2100 + (i % 3) * 500, 0.022, [[1, 1, 0.12]])); // the eyes blink, in a wave
    s.throat(3.7, 0.55, [[0, 520], [0.35, 980], [1, 700]], { v: [[0, 'i'], [0.5, 'ae'], [1, 'a']], size: 1.35, grit: 0.25, breath: 0.05, sharp: 5, vol: 0.2 });
    B.tinkle(s, 4.6, 16, 0.045, 0.04, 1900);
    s.room('hall', 0.6);
  });
  show('body.cathedral', 0.269, (s) => {
    B.rubble(s, 0.2, 1.4, 0.18);
    run(13, (i) => B.glock(s, 0.7 + i * 0.12, [784, 988, 1175, 1568][i % 4], 1, 0.035)); // pane by pane
    [[2.5, 196], [4, 165], [5.5, 131]].forEach(([at, f]) => B.toll(s, at, f, 0.16));
    B.toll(s, 7, 196, 0.12);
    for (const [at, notes, len] of [[2.5, [98, 196, 294, 392], 1.4], [4, [82, 165, 247, 330], 1.4], [5.5, [65, 131, 262, 330], 1.4], [7, [98, 196, 294, 392, 494], 1.9]]) notes.forEach((f) => B.pipes(s, at, f, len, 0.022));
    B.singers(s, 5.4, 3.5, [262, 330, 392, 523], { attack: 0.6, release: 1.2, vol: 0.055 });
    B.tinkle(s, 8, 10, 0.06, 0.025, 2200);
    s.room('hall', 1);
  });
  show('body.glasscarousel', 0.392, (s) => {
    const waltz = [523, 659, 784, 1047, 988, 880, 784, 659, 784, 880, 784, 698, 659, 587, 659, 698, 784, 880, 988, 1047, 1175, 1047];
    waltz.forEach((f, i) => {
      const at = 0.8 + i * 0.36;
      const low = i % 3 === 0;
      B.fairground(s, at, f, i === 21 ? 0.7 : 0.33, 0.055);
      B.glock(s, at, f * 2, 1, 0.02);
      for (const n of low ? [[131, 98, 175, 196][(i / 3) % 4]] : [330, 392]) B.fairground(s, at, n, low ? 0.3 : 0.14, low ? 0.045 : 0.02);
      if (low) B.kick(s, at, 0.14);
      else B.tick(s, at, 0.07, 3400);
    });
    s.clip(4.2, 'horse', { vol: 0.12, rate: 1.15 }); // the noise they really make
    s.tone(8.75, 0.9, [[0, 1047], [1, 330]], { wave: 'triangle', vol: 0.05, release: 0.3 }); // running down
    B.tinkle(s, 8.9, 10, 0.06, 0.035, 2000);
    s.room('hall', 0.4);
  }, 'horse');

  // ==================== origami ====================
  show('body.papercrane', 0.474, (s) => {
    B.rustle(s, 0.1, 0.6, 0.18);
    run(5, (i) => B.fold(s, 0.25 + i * 0.3, 0.32)); // fold, fold, fold
    [440, 523, 587, 784, 659, 587, 523, 587, 659, 880].forEach((f, i) => B.harp(s, 0.9 + i * 0.46, f, 1.6, 0.3));
    for (let at = 1.8; at < 5.4; at += 0.3) s.air(at, 0.1, 2300, { q: 0.7, shape: [[0.4, 1], [1, 0]], vol: 0.12 }); // a lot of paper wings
    B.pad(s, 1.5, 4.6, [147, 220, 330], 0.02);
    B.glock(s, 5.6, 1175, 1, 0.08); // the wish
    B.glock(s, 5.75, 1760, 1, 0.06);
    B.sparkle(s, 5.7, 10, 0.06, 0.025, 3000);
    s.room('hall', 0.6);
  });
  show('body.paperfox', 0.491, (s) => {
    run(7, (i) => { // a fold, then a hop
      const at = 0.1 + i * 0.86;
      B.rustle(s, at, 0.16, 0.2);
      B.fold(s, at + 0.1, 0.26);
      if (i) B.pizz(s, at + 0.34, [392, 440, 523, 587, 523, 659][i - 1], 0.3, 0.45);
      if (i) B.pizz(s, at + 0.46, [523, 587, 659, 784, 659, 880][i - 1], 0.3, 0.35);
    });
    for (const at of [1.6, 3.3, 5]) { // fox fire. Nobody has to believe in it
      s.air(at, 0.9, 700, { q: 1.4, trem: [12, 0.6], shape: [[0.3, 1], [1, 0]], vol: 0.12 });
      s.tone(at, 0.9, [[0, 880], [0.5, 1180], [1, 940]], { vol: 0.03, attack: 0.3, release: 0.4, vib: [6, 60] });
    }
    for (const [at, k] of [[6.55, 1], [6.8, 1.15]]) s.throat(at, 0.12, [[0, 620 * k], [0.4, 1100 * k], [1, 700 * k]], { v: [[0, 'i'], [1, 'a']], size: 1.45, grit: 0.25, breath: 0.08, attack: 0.008, sharp: 6, vol: 0.28 }); // yip
    s.room('hall', 0.3);
  });
  show('body.paperdragon', 0.117, (s) => {
    for (const at of [0.1, 0.45, 0.8, 1, 1.2, 1.4]) {
      B.taiko(s, at, 0.4);
      s.ring(at, 480, 0.03, [[1, 1, 0.5], [1.48, 0.7, 0.4], [2.2, 0.5, 0.3]]); // a small gong with it
    }
    B.rustle(s, 1.2, 1.2, 0.35); // all that paper, unrolling
    const to = s.box(['drive', 6], ['lowpass', 5200], ['gain', 0.5]);
    s.throat(1.75, 1.2, [[0, 110], [0.3, 205], [0.7, 165], [1, 62]], { v: [[0, 'u'], [0.25, 'a'], [0.7, 'o'], [1, 'u']], size: 0.85, grit: 0.67, tear: 31, breath: 0.12, sharp: 8, shape: [[0.12, 0.8], [0.3, 1], [0.7, 0.7], [1, 0]], vol: 0.8, to });
    [2.3, 3.9, 5.2, 6.6].forEach((at, i) => {
      s.air(at, 0.1, [[0, 5200], [1, 1200]], { q: 0.4, shape: 'ring', vol: 0.3 });
      s.clip(at + 0.02, 'thunder', { vol: 0.32, rate: [1.1, 0.95, 1.15, 0.9][i] });
    });
    [294, 349, 392, 440, 523, 440, 392, 349, 294, 262, 294, 349, 392, 440].forEach((f, i) => {
      B.harp(s, 2.6 + i * 0.36, f, 1.3, 0.28);
      if (i % 2 === 0) B.taiko(s, 2.6 + i * 0.36, 0.16);
      s.tone(2.6 + i * 0.36, 0.35, [[0, f * 1.95], [0.15, f * 2], [1, f * 2]], { vol: 0.05, attack: 0.04, vib: [5, 26, 0.1] });
    });
    B.fire(s, 4.4, 1, 0.16);
    B.rustle(s, 7.2, 1.2, 0.25);
    B.whoosh(s, 8.3, 0.9, 0.3, 300, 2800);
    B.taiko(s, 9.1, 0.4);
    s.room('hall', 0.4);
  }, 'thunder');
  show('body.popup', 0.4, (s) => {
    for (const at of [0.05, 3.05, 6.05]) { // a page turns
      s.clip(at, 'page', { vol: 0.7, rate: rnd(0.9, 1.05) });
      B.whoosh(s, at, 0.4, 0.12, 700, 2600);
    }
    [0.8, 3.8, 6.8].forEach((at, n) => run(4, (i) => { // and everything on it stands up
      B.fold(s, at + i * 0.09, 0.22);
      B.pizz(s, at + 0.05 + i * 0.09, [[392, 494, 587, 784], [440, 523, 659, 880], [523, 659, 784, 1047]][n][i], 0.3, 0.32);
    }));
    B.tune(s, [[1.4, 523], [1.65, 659], [1.9, 784], [2.15, 659], [2.4, 587], [2.65, 698], [4.4, 880], [4.65, 784], [4.9, 659], [5.15, 784], [5.4, 698], [5.65, 587], [7.4, 659], [7.65, 784], [7.9, 1047], [8.15, 988], [8.4, 1047]], B.chime, 0.1);
    [[1.4, 131], [2.4, 98], [4.4, 175], [5.4, 98], [7.4, 131], [8.4, 131]].forEach(([at, f]) => B.pizz(s, at, f, 0.3, 0.4));
    s.clip(4.1, 'sword', { vol: 0.14, rate: 1.1 }); // the knight means well
    B.trumpet(s, 8.65, 523, 0.13, 0.07);
    B.trumpet(s, 8.8, 784, 0.5, 0.07);
    s.clip(9.6, 'page', { vol: 0.8, rate: 0.85 });
    s.thump(10.25, 180, 75, 0.16, 0.45); // the end
    s.air(10.25, 0.05, 1100, { q: 0.6, shape: 'ring', vol: 0.3 });
    s.room('hall', 0.35);
  }, 'page', 'sword');

  // ==================== felt and yarn: small, soft and close by ====================
  const sock = (s, at, words, f, vol = 0.16) => run(words, (i) => { // talks with a hand in its mouth
    s.throat(at + i * 0.13, 0.11, [[0, f * rnd(0.9, 1.2)], [1, f * rnd(0.8, 1.15)]], { v: ['a', 'o', 'e', 'u'][Math.floor(rnd(0, 4))], size: 1.25, breath: 0.12, sharp: 5, vol });
    s.thump(at + i * 0.13, 190, 120, 0.03, vol * 0.5);
  });
  const stitch = (s, at, vol = 0.2) => { // through, and pulled tight
    s.thump(at, 330, 170, 0.04, vol);
    s.air(at + 0.05, 0.16, [[0, 1500], [1, 3300]], { q: 2, trem: [70, 0.6], shape: [[0.7, 1], [1, 0]], vol: vol * 0.7 });
  };
  show('body.sockpuppet', 0.475, (s) => {
    s.air(0.05, 0.5, [[0, 700], [1, 1900]], { q: 0.8, trem: [23, 0.4], shape: [[0.3, 1], [1, 0]], vol: 0.25 }); // curtain
    B.tune(s, B.every([392, 523, 494, 523, 659, 0, 587, 523, 440, 494, 523, 0, 392, 523, 587, 659, 523], 0.7, 0.27, 0.25), B.pizz, 0.2);
    for (const [at, n, f] of [[1.6, 3, 330], [2.3, 5, 230], [3.3, 2, 420], [3.7, 4, 330], [4.5, 5, 230]]) sock(s, at, n, f);
    B.glock(s, 5.3, 1047, 1, 0.08);
    s.clip(5.4, 'applause', { vol: 0.35, rate: 1.1 });
    s.air(7, 0.45, [[0, 1900], [1, 600]], { q: 0.8, trem: [23, 0.4], shape: [[0.3, 1], [1, 0]], vol: 0.25 });
    s.room('room', 0.35);
  }, 'applause');
  show('body.patchbear', 0.275, (s) => {
    s.air(0.2, 1.45, [[0, 300], [1, 1100]], { q: 3, trem: [[[0, 9], [1, 26]], 0.7], shape: [[0.95, 1], [1, 0]], vol: 0.3 }); // the seams, straining
    s.tone(0.2, 1.45, [[0, 130], [1, 420]], { wave: 'triangle', vib: [17, 60], shape: [[0.95, 1], [1, 0]], vol: 0.12 });
    s.thump(1.7, 260, 60, 0.3, 0.8); s.air(1.7, 0.3, 1200, { q: 0.4, shape: 'ring', vol: 0.8 });
    run(14, (i) => s.air(2 + i * 0.22, 0.09, rnd(700, 1500), { q: 1.5, shape: [[0.4, 1], [1, 0]], vol: 0.06 })); // stuffing, landing
    B.tune(s, B.every([523, 659, 784, 659, 698, 880, 784, 0, 659, 784, 1047, 988, 1047], 2.5, 0.25, 0.4), B.glock, 0.045);
    run(8, (i) => stitch(s, 2.75 + i * 0.29, 0.28));
    s.air(5, 0.5, [[0, 900], [1, 3600]], { q: 2.4, trem: [60, 0.6], shape: [[0.8, 1], [1, 0]], vol: 0.3 }); // and pull
    s.thump(5.9, 210, 90, 0.14, 0.6); for (const f of [523, 659, 1047]) B.glock(s, 5.95, f, 1, 0.06);
    s.throat(6.25, 0.55, [[0, 150], [0.4, 215], [1, 160]], { v: [[0, 'u'], [1, 'o']], size: 0.85, breath: 0.1, vol: 0.3 }); // much better
    s.room('room', 0.3);
  });
  show('body.yarnball', 0.141, (s) => {
    s.air(0, 0.6, 500, { type: 'lowpass', trem: [13, 0.6], shape: [[0.3, 1], [1, 0]], vol: 0.4 });
    run(40, (i) => { const at = 0.65 + i * 0.137; B.tick(s, at, i % 2 ? 0.16 : 0.24, i % 2 ? 1900 : 2500); }); // needles, going like mad
    B.tune(s, B.every([330, 392, 494, 440, 392, 494, 587, 523, 494, 587, 659, 587, 494, 440, 494, 523, 587, 659, 784, 740], 0.65, 0.274, 0.26), B.harp, 0.13);
    s.clip(6.15, 'meow', { vol: 0.55, rate: 1.05 });
    s.tone(6.7, 2.5, [[0, 880], [1, 180]], { wave: 'triangle', vib: [11, 70], shape: [[0.1, 1], [0.9, 0.7], [1, 0]], vol: 0.09 }); // all of it, back again
    s.air(6.7, 2.5, [[0, 3200], [1, 900]], { q: 1.6, trem: [44, 0.7], shape: [[0.1, 1], [0.9, 0.8], [1, 0]], vol: 0.24 });
    B.boing(s, 9.2, 240, 0.12, 0.5);
    s.room('room', 0.3);
  }, 'meow');
  const whale = (s, at, len, k, vol) => { // the slow ones, from a long way down
    const p = [[0, 150 * k], [0.25, 310 * k], [0.45, 265 * k], [0.7, 420 * k], [1, 190 * k]];
    for (const [by, v] of [[1, 1], [2, 0.35], [3, 0.12]]) s.tone(at, len, p.map(([x, f]) => [x, f * by]), { vib: [4.4, 40], shape: [[0.25, 1], [0.8, 0.8], [1, 0]], vol: vol * v });
  };
  show('body.quiltwhale', 0.273, (s) => {
    B.pad(s, 0.2, 10.4, [131, 196, 247, 330], 0.022);
    for (const at of [1.6, 1.95]) B.flap(s, at, 0.5); // the sky being shaken out
    B.whoosh(s, 1.7, 0.9, 0.3, 250, 1300);
    B.tune(s, B.every([659, 784, 988, 784, 880, 784, 659, 0, 587, 659, 784, 988, 880, 784, 740, 784, 0, 988, 1175, 988, 880, 784, 659], 2.4, 0.33, 0.6), B.glock, 0.045);
    whale(s, 3, 1.8, 1.25, 0.09);
    whale(s, 4.6, 2.9, 0.6, 0.17); // his mother
    s.clip(7.35, 'splash', { vol: 0.45, rate: 0.62 });
    s.clip(7.5, 'wave', { vol: 0.25, rate: 0.9 });
    whale(s, 8.6, 1.4, 1.4, 0.08);
    B.sparkle(s, 8.9, 10, 0.12, 0.02);
    s.room('hall', 0.7);
  }, 'splash', 'wave');

  // ==================== 1930s: one microphone, a long way from the drums ====================
  const reel = (s, len) => { // everything goes through this, with the needle down first
    const to = s.box(['highpass', 330], ['peaking', 1500, 0.8, 5], ['drive', 2.2], ['lowpass', 3700], ['gain', 0.8]);
    s.air(0, len, 2600, { q: 0.4, shape: [[0.03, 1], [0.95, 1], [1, 0]], vol: 0.012 });
    for (let t = 0; t < len; t += rnd(0.05, 0.3)) s.air(t, 0.003, rnd(1800, 5000), { q: 1, shape: 'ring', vol: rnd(0.02, 0.12) });
    return to;
  };
  const HALF = Math.PI / 6.4; // one step, for everyone in a cartoon
  const bar = (n) => n * HALF;
  const horn2 = (s, at, f, len, vol, to) => s.brass(at, len, f, { bright: 6, attack: 0.02, release: 0.05, vol, to });
  const tuba = (s, at, f, len, vol, to) => { s.brass(at, len, f, { bright: 3, attack: 0.02, release: 0.06, vol, to }); s.tone(at, len, f * 2, { wave: 'triangle', attack: 0.02, release: 0.06, vol: vol * 0.7, to }); };
  const swish = (s, at, vol, to) => s.air(at, 0.07, 6000, { type: 'highpass', shape: 'ring', vol, to });
  const piano = (s, at, f, vol, to) => { s.pluck(at, f, 0.35, { vol, bright: 0.7, to }); s.ring(at, f, vol * 0.35, [[1, 1, 0.3], [2, 0.5, 0.2], [3, 0.3, 0.12]], { to }); };
  const slide = (s, at, len, a, b, vol, to) => { s.tone(at, len, [[0, a], [1, b]], { vib: [7, 30], attack: 0.03, release: 0.05, vol, to }); s.air(at, len, [[0, a * 1.02], [1, b * 1.02]], { q: 6, vol: vol * 0.5, to }); };
  show('body.bonerattler', 0.0957, (s) => {
    const to = reel(s, 7.4);
    const xylo = (at, f, vol = 0.3) => { s.ring(at, f, vol, [[1, 1, 0.3], [3, 0.4, 0.1], [6, 0.15, 0.05]], { to }); s.air(at, 0.01, 2400, { shape: 'ring', vol: vol * 0.5, to }); };
    const TUNE = [440, 0, 523, 440, 659, 0, 622, 659, 523, 0, 440, 523, 494, 415, 330, 0, 440, 523, 659, 880, 831, 659, 494, 415, 440];
    TUNE.forEach((f, i) => { const at = bar(2) + i * HALF * 0.5 + (i % 2) * 0.05; if (f && at < 6.9) { xylo(at, f * 2, 0.26); xylo(at, f, 0.12); } });
    run(12, (i) => { const at = bar(2 + i); if (at > 7) return; tuba(s, at, [110, 82, 110, 82, 131, 98, 123, 82, 110, 82, 123, 110][i], 0.2, 0.12, to); run(3, (n) => s.ring(at + HALF * 0.5 + n * 0.03, rnd(1500, 2300), 0.07, [[1, 1, 0.05], [2.7, 0.5, 0.03]], { to })); }); // knees
    slide(s, 3.8, 0.7, 520, 1500, 0.09, to); slide(s, 4.5, 0.65, 1500, 520, 0.09, to); // there goes his head
    s.clip(6.4, 'laugh', { vol: 0.25, rate: 1.5, to });
    s.room('hall', 0.25);
  }, 'laugh');
  show('body.papermoon', 0.0625, (s) => {
    const to = reel(s, 7.8);
    slide(s, 0.6, 0.8, 330, 880, 0.05, to);
    const uke = (at, notes) => notes.forEach((f, i) => s.pluck(at + i * 0.018, f, 0.4, { vol: 0.2, bright: 0.55, to }));
    const CH = [[262, 330, 392, 523], [220, 330, 392, 523], [294, 349, 440, 523], [247, 349, 392, 587]];
    run(26, (i) => { const at = 1.2 + i * 0.245; if (at < 7.2) uke(at, i % 2 ? CH[Math.floor(i / 4) % 4].slice(1) : CH[Math.floor(i / 4) % 4]); });
    for (const [at, len, f, v] of [[1.7, 0.75, 392, 'u'], [2.5, 0.4, 440, 'o'], [2.95, 0.95, 523, 'u'], [4, 0.4, 494, 'a'], [4.45, 0.4, 440, 'o'], [4.9, 1.1, 392, 'u']]) s.throat(at, len, [[0, f * 0.94], [0.12, f], [1, f]], { v, size: 0.95, vib: [5.4, 38, 0.3], breath: 0.06, sharp: 7, attack: 0.07, release: 0.12, vol: 0.4, to }); // the moon, who takes it very seriously
    run(14, (i) => s.ring(5.6 + i * 0.055, 1047 * 2 ** ([0, 2, 4, 7, 9, 12, 14][i % 7] / 12), 0.06, B.TINE, { to }));
    uke(7.2, [262, 330, 392, 523, 659]);
    s.room('hall', 0.3);
  });
  show('body.bigband', 0.128, (s) => {
    const to = reel(s, 10.8);
    run(18, (i) => s.air(0.1 + i * 0.05, 0.07, 3200, { type: 'highpass', shape: 'ring', vol: 0.05 + i * 0.01, to })); // roll up
    s.air(0.9, 0.8, [[0, 600], [1, 1700]], { q: 0.8, shape: [[0.3, 1], [1, 0]], vol: 0.2, to });
    const from = bar(3);
    const swing = (n) => from + n * HALF + (n % 1 ? HALF * 0.16 : 0); // the second half of each step comes late
    const N = 13;
    const ROOT = [87, 110, 131, 147, 117, 147, 131, 131, 87, 110, 131, 147, 131];
    run(N, (i) => { tuba(s, swing(i), ROOT[i], 0.22, 0.1, to); s.thump(swing(i), 130, 60, 0.12, 0.35, { to }); swish(s, swing(i), 0.1, to); swish(s, swing(i + 0.5), 0.07, to); if (i % 2) { s.air(swing(i), 0.09, 2200, { shape: 'ring', vol: 0.25, to }); [349, 440, 523].forEach((f) => piano(s, swing(i), f, 0.07, to)); } });
    const RIFF = [[0, 523, 0.4], [0.5, 587, 0.2], [1, 698, 0.7], [2, 0], [2.5, 698, 0.2], [3, 784, 0.3], [3.5, 698, 0.2], [4, 587, 0.8], [5.5, 523, 0.2], [6, 587, 0.3], [6.5, 698, 0.2], [7, 880, 0.9], [8, 1047, 0.4], [8.5, 880, 0.2], [9, 784, 0.3], [9.5, 698, 0.2], [10, 784, 0.3], [10.5, 880, 0.2], [11, 1047, 0.4], [11.5, 1175, 0.2], [12, 1047, 0.4]];
    for (const [n, f, len] of RIFF) if (f) for (const by of [1, 0.794, 0.63]) horn2(s, swing(n), f * by, len * HALF * 1.3, by === 1 ? 0.075 : 0.035, to);
    run(4, (i) => piano(s, swing(5 + i * 0.25), [1397, 1175, 1047, 880][i], 0.09, to));
    for (const f of [175, 349, 440, 523, 698, 1047]) horn2(s, 8.12, f, 0.75, 0.055, to); // and
    s.air(8.12, 1.2, 5000, { type: 'highpass', shape: 'ring', vol: 0.2, to }); s.thump(8.12, 140, 45, 0.3, 0.7, { to });
    s.clip(8.3, 'applause', { vol: 0.5, to });
    for (const [at, f] of [[9.4, 698], [9.6, 880], [9.8, 1047]]) piano(s, at, f, 0.13, to);
    for (const f of [175, 349, 698]) piano(s, 10.05, f, 0.13, to);
    s.room('hall', 0.25);
  }, 'applause');
  show('body.bigtop', 0.0753, (s) => {
    const to = reel(s, 11.4);
    const organ = (at, f, len, vol) => { for (const [by, loud, off] of [[1, 1, -7], [1, 0.8, 8], [2, 0.5, 0], [4, 0.18, 4]]) s.tone(at, len, f * by, { wave: 'triangle', attack: 0.015, release: 0.03, off, vol: vol * loud, to }); };
    const MARCH = [784, 740, 784, 880, 784, 659, 523, 0, 587, 554, 587, 659, 587, 494, 392, 0, 784, 740, 784, 1047, 988, 880, 784, 698, 659, 784, 587, 698, 523, 659, 523];
    MARCH.forEach((f, i) => { const at = 0.5 + i * HALF * 0.33; if (f && at < 5.3) organ(at, f, 0.13, 0.05); });
    run(10, (i) => { const at = 0.5 + i * HALF; if (at > 5.2) return; s.thump(at, 105, 48, 0.2, 0.55, { to }); tuba(s, at, [131, 98][i % 2], 0.17, 0.09, to); organ(at + HALF * 0.5, 330, 0.09, 0.03); organ(at + HALF * 0.5, 392, 0.09, 0.03); s.air(at + HALF * 0.5, 0.18, 5200, { type: 'highpass', shape: 'ring', vol: 0.07, to }); });
    s.clip(2.1, 'elephant', { vol: 0.32, rate: 1.1, to });
    slide(s, 5.3, 0.75, 400, 1500, 0.09, to); s.thump(6.05, 230, 80, 0.15, 0.6, { to }); // in he goes
    s.air(6.1, 1, 4200, { q: 0.7, trem: [37, 0.7], shape: [[0.1, 0.5], [0.95, 1], [1, 0]], vol: 0.22, to });
    run(17, (i) => s.air(6.1 + i * 0.056, 0.06, 3000, { type: 'highpass', shape: 'ring', vol: 0.05 + i * 0.012, to }));
    s.clip(7.1, 'boom', { vol: 0.9, rate: 1.25, to });
    slide(s, 7.25, 0.65, 500, 1800, 0.08, to); slide(s, 7.9, 0.75, 1800, 300, 0.08, to);
    s.thump(8.7, 160, 50, 0.3, 0.8, { to }); s.air(8.7, 1, 4800, { type: 'highpass', shape: 'ring', vol: 0.25, to });
    for (const f of [262, 392, 523, 659, 784]) horn2(s, 8.75, f, 0.7, 0.05, to); // ta-da
    s.clip(8.8, 'applause', { vol: 0.45, to });
    for (const [at, f] of [[9.75, 523], [9.95, 494], [10.15, 466]]) horn2(s, at, f, 0.17, 0.07, to);
    s.ring(10.6, 1047, 0.13, [[1, 1, 0.3], [2.8, 0.4, 0.1]], { to }); s.tone(10.55, 0.07, [[0, 340], [1, 900]], { shape: 'ring', vol: 0.3, to }); // no, wait
    s.room('hall', 0.25);
  }, 'elephant', 'boom', 'applause');

  // ==================== chalkboard: taps, scrapes, and an empty classroom ====================
  const scrape = (s, at, len, vol = 0.2, f = 2900) => { // one line, starting with a tap
    s.thump(at, 480, 240, 0.03, vol * 0.8);
    s.air(at, 0.012, f * 1.1, { q: 1.5, shape: 'ring', vol: vol * 1.2 });
    s.air(at, len, [[0, f], [0.5, f * 1.25], [1, f * 0.9]], { q: 0.9, trem: [rnd(38, 55), 0.55], shape: [[0.15, 1], [0.8, 0.7], [1, 0]], vol: vol * 0.8 });
  };
  const scribble = (s, at, len, vol = 0.16, quick = 0.1) => { for (let t = 0; t < len; t += quick * rnd(0.8, 1.5)) scrape(s, at + t, quick * rnd(0.5, 0.95), vol * rnd(0.5, 1), rnd(2300, 3700)); };
  show('body.starchart', 0.221, (s) => {
    B.pad(s, 0.3, 7.2, [110, 220, 277, 330], 0.028);
    run(12, (i) => B.glock(s, 0.42 + i * 0.05, 1109 * 2 ** ([0, 2, 5, 7, 9, 12][i % 6] / 12), 1, 0.035));
    run(14, (i) => { scrape(s, 0.9 + i * 0.12, 0.1, 0.16); B.glock(s, 1.15 + i * 0.12, [554, 659, 740, 831, 988, 1109, 1319][i % 7], 1, 0.03); });
    s.clip(3.35, 'lion', { vol: 0.3, rate: 0.8 });
    for (const at of [3.9, 4.35, 4.8]) B.stomp(s, at, 0.22);
    s.tone(2.7, 2.4, [[0, 660], [0.4, 990], [0.7, 740], [1, 880]], { vib: [9, 50], shape: [[0.2, 1], [0.8, 0.8], [1, 0]], vol: 0.035 }); // swimming along, no idea
    s.thump(5.25, 210, 70, 0.14, 0.9); s.air(5.25, 0.06, 1500, { q: 0.7, shape: 'ring', vol: 0.8 });
    B.sparkle(s, 5.28, 18, 0.05, 0.035);
    for (const at of [5.6, 5.85, 6.1]) { s.thump(at, 170, 90, 0.07, 0.25); s.air(at, 0.05, 900, { q: 0.8, shape: 'ring', vol: 0.2 }); }
    s.room('hall', 0.6);
  }, 'lion');
  show('body.sciencefair', 0.192, (s) => {
    scribble(s, 0.3, 0.6, 0.15);
    s.air(0.9, 1.7, [[0, 90], [1, 260]], { type: 'lowpass', trem: [[[0, 7], [1, 24]], 0.5], shape: [[0.95, 1], [1, 0]], vol: 0.9 });
    s.tone(1.2, 1.4, [[0, 900], [1, 2500]], { shape: [[0.95, 1], [1, 0]], vib: [9, 30], vol: 0.035 }); // the gauge doesn't like it
    s.clip(2.6, 'boom', { vol: 0.75, rate: 1.1 });
    s.air(2.6, 3.9, [[0, 1100], [0.3, 1900], [1, 700]], { q: 0.4, trem: [5.3, 0.25], shape: [[0.03, 1], [0.7, 0.8], [1, 0]], vol: 0.28 });
    s.air(3, 4.4, 6800, { type: 'highpass', trem: [21, 0.3], shape: [[0.2, 1], [0.7, 0.8], [1, 0]], vol: 0.09 }); // fizz
    for (let t = 2.8; t < 7; t += rnd(0.04, 0.1)) B.bubble(s, t, rnd(350, 1300), 0.07);
    for (const [i, f] of [784, 784, 740].entries()) { s.thump(4.35 + i * 0.25, 300, 160, 0.05, 0.4); B.glock(s, 4.38 + i * 0.25, f, 1, 0.09); }
    for (const [at, f, len] of [[5.4, 523, 0.1], [5.53, 523, 0.1], [5.66, 523, 0.1], [5.8, 659, 0.55]]) for (const by of [1, 1.26, 1.5]) B.trumpet(s, at, f * by, len, 0.045);
    s.clip(5.9, 'applause', { vol: 0.25 });
    s.room('hall', 0.35);
  }, 'boom', 'applause');
  show('body.equation', 0.272, (s) => {
    for (const r of [0, 1, 2]) scribble(s, 0.5 + r * 0.45, 3.2, 0.13, 0.115 + r * 0.02); // three hands at once
    run(13, (i) => B.pizz(s, 0.6 + i * 0.27, [147, 165, 175, 196, 220, 233, 262, 277, 294, 330, 349, 370, 392][i], 0.2, 0.2)); // it's getting somewhere
    run(6, (i) => scrape(s, 4.3 + i * 0.1, 0.09, 0.28));
    scrape(s, 5, 0.65, 0.26, 2500); scrape(s, 5.5, 0.55, 0.26, 2800);
    s.thump(6.12, 190, 70, 0.16, 0.9); s.air(6.12, 0.05, 1300, { q: 0.6, shape: 'ring', vol: 0.6 });
    for (const f of [294, 370, 440, 587, 740]) { B.glock(s, 6.2, f * 2, 1, 0.04); B.trumpet(s, 6.2, f, 0.45, 0.03); } // proved
    run(10, (i) => s.air(6.9 + i * 0.143, 0.15, i % 2 ? [[0, 500], [0.5, 1300], [1, 600]] : [[0, 700], [0.5, 1700], [1, 500]], { q: 0.7, shape: [[0.4, 1], [1, 0]], vol: 0.55 })); // oh
    for (const at of [8.32, 8.4]) { s.thump(at, 260, 120, 0.06, 0.4); s.air(at, 0.1, 1100, { q: 0.5, shape: 'ring', vol: 0.25 }); }
    s.tone(7.55, 0.5, [[0, 392], [1, 185]], { wave: 'triangle', vib: [7, 40], release: 0.1, vol: 0.09 });
    run(9, (i) => scrape(s, 8.5 + i * 0.125, 0.12, 0.24, 2600 + i * 90));
    B.boing(s, 9.7, 260, 0.13, 0.45);
    for (const [i, f] of [587, 740, 880, 1175].entries()) B.glock(s, 9.75 + i * 0.07, f, 1, 0.09);
    s.room('room', 0.55);
  });
  show('body.sidewalk', 0.195, (s) => {
    s.clip(0.3, 'birds', { vol: 0.2 });
    run(6, (i) => { for (const n of [0, 1, 2, 3, 4]) scrape(s, 0.6 + i * 0.26 + n * 0.12, 0.11, 0.13, 1900 + i * 180); });
    B.rubble(s, 2.6, 1.3, 0.55);
    run(6, (i) => s.tone(2.9 + i * 0.13, 0.3, [[0, 700], [1, 200]], { shape: 'ring', vol: 0.05 }));
    B.pad(s, 3.2, 4.6, [196, 294, 370, 440, 587], 0.022); // it's very deep, for a drawing
    B.tune(s, B.every([587, 740, 880, 1175, 988, 880, 740, 587, 659, 740, 988, 880], 3.7, 0.29, 0.8), B.harp, 0.13);
    B.drops(s, 3.6, 3.6, 0.05);
    s.clip(4.45, 'splash', { vol: 0.55, rate: 0.95 });
    B.whoosh(s, 4.7, 1.5, 0.22, 300, 1500);
    s.clip(6.35, 'splash', { vol: 0.7, rate: 0.8 });
    s.clip(7.05, 'thunder', { vol: 0.5, rate: 1.1 });
    B.rain(s, 7.2, 3.7, 0.13); B.drops(s, 7.4, 3.2, 0.06);
    B.flap(s, 7.72, 0.5); // brolly
    B.tune(s, [[8.4, 440, 0.6], [8.75, 370, 0.6], [9.1, 330, 0.6], [9.5, 294, 1]], B.harp, 0.14);
    s.room('open', 0.35);
  }, 'birds', 'splash', 'thunder');

  // ==================== foil balloons: squeaks, crackles and a lot of helium ====================
  const crinkle = (s, at, len, vol = 0.12) => { for (let t = 0; t < len; t += rnd(0.012, 0.05)) s.air(at + t, rnd(0.004, 0.014), rnd(3200, 9000), { q: 1.6, shape: 'ring', vol: vol * rnd(0.2, 1) }); };
  const squeaky = (s, at, len, a, b, vol = 0.12) => s.tone(at, len, [[0, a], [0.5, b], [1, a * 0.9]], { wave: 'sawtooth', cut: 4200, trem: [rnd(50, 80), 0.8], jit: 25, shape: [[0.15, 1], [0.8, 0.8], [1, 0]], vol });
  const bonk = (s, at, f = 260, vol = 0.3) => { s.thump(at, f * 1.4, f * 0.7, 0.13, vol); s.ring(at, f, vol * 0.4, [[1, 1, 0.2], [2.1, 0.5, 0.12], [3.3, 0.25, 0.07]]); crinkle(s, at, 0.09, vol * 0.5); };
  show('body.lobster', 0.245, (s) => {
    s.clip(0.4, 'bubbles', { vol: 0.35 });
    s.air(0.3, 7, 420, { type: 'lowpass', trem: [0.7, 0.4], shape: [[0.1, 1], [0.9, 0.8], [1, 0]], vol: 0.16 });
    B.tune(s, B.every([392, 0, 494, 587, 0, 494, 523, 0, 392, 0, 494, 587, 659, 587, 494, 0, 440, 392], 1.2, 0.3, 0.28), B.wood, 0.1); // a little samba, down here
    for (let t = 1.2; t < 6.6; t += 0.3) { B.tick(s, t + 0.15, 0.09, 4200); }
    for (const at of [2.5, 3.1, 3.7]) { squeaky(s, at - 0.24, 0.2, 500, 900, 0.09); bonk(s, at, 420, 0.5); B.tick(s, at, 0.5, 1800); }
    squeaky(s, 4.5, 0.36, 420, 1000, 0.12); for (const d of [0, 0.03]) { bonk(s, 4.9 + d, 330, 0.65); B.tick(s, 4.9 + d, 0.6, 1500); }
    for (let t = 1; t < 7; t += rnd(0.12, 0.4)) B.bubble(s, t, rnd(300, 900), 0.06);
    s.room('hall', 0.3);
  }, 'bubbles');
  show('body.popbottle', 0.213, (s) => {
    for (const [i, f] of [523, 587, 659].entries()) { B.glock(s, 0.82 + i * 0.93, f, 1, 0.12); B.trumpet(s, 0.82 + i * 0.93, f, 0.28, 0.06); squeaky(s, 0.9 + i * 0.93, 0.2, 600, 900, 0.04); }
    s.air(0.7, 3, [[0, 900], [1, 3600]], { q: 0.8, trem: [[[0, 9], [1, 30]], 0.6], shape: [[0.97, 1], [1, 0]], vol: 0.2 }); // shaken
    s.tone(1.6, 2.1, [[0, 200], [1, 880]], { wave: 'triangle', vib: [13, 50], shape: [[0.97, 1], [1, 0]], vol: 0.07 });
    s.tone(3.7, 0.08, [[0, 300], [1, 1000]], { shape: 'ring', vol: 0.9 }); s.air(3.7, 0.05, 1200, { q: 0.6, shape: 'ring', vol: 1.2 }); s.thump(3.7, 170, 60, 0.2, 0.7);
    s.air(3.72, 2.8, [[0, 5200], [1, 2600]], { q: 0.4, trem: [17, 0.3], shape: [[0.04, 1], [0.6, 0.6], [1, 0]], vol: 0.24 });
    for (let t = 3.8; t < 6.6; t += rnd(0.03, 0.08)) B.bubble(s, t, rnd(700, 2200), 0.045);
    s.clip(4, 'firework', { vol: 0.35 }); s.clip(5.1, 'firework', { vol: 0.25, rate: 1.15 });
    for (const [at, notes, len] of [[4.2, [523, 659, 784], 0.18], [4.42, [523, 659, 784], 0.18], [4.64, [587, 740, 880], 0.18], [4.86, [659, 784, 1047], 0.9]]) for (const f of notes) B.trumpet(s, at, f, len, 0.045);
    s.clip(4.9, 'applause', { vol: 0.35 });
    s.room('hall', 0.35);
  }, 'firework', 'applause');
  show('body.paradefrog', 0.108, (s) => {
    const beat = Math.PI / 5; // everyone's in step with the car
    run(17, (i) => { const at = 0.63 + i * beat; if (at > 10.8) return; s.thump(at, 100, 44, 0.26, 0.65); s.air(at, 0.03, 500, { type: 'lowpass', shape: 'ring', vol: 0.3 }); for (const [d, v] of [[0.5, 1], [0.75, 0.6], [0.875, 0.7]]) B.snare(s, at + beat * d, 0.13 * v); if (i % 4 === 3) B.cymbal(s, at + beat * 0.5, 0.5, 0.07); });
    const TUNE = [[0, 392, 1], [1, 523, 1], [2, 523, 0.5], [2.5, 587, 0.5], [3, 659, 1], [4, 784, 1.5], [5.5, 659, 0.5], [6, 587, 1], [7, 523, 1], [8, 440, 1], [9, 587, 0.5], [9.5, 659, 0.5], [10, 698, 1], [11, 659, 0.5], [11.5, 587, 0.5], [12, 523, 1], [13, 494, 1], [14, 523, 2]];
    for (const [n, f, len] of TUNE) { const at = 0.63 + n * beat; B.trumpet(s, at, f, len * beat * 0.85, 0.075); B.trumpet(s, at, f * 0.75, len * beat * 0.85, 0.035); B.flute(s, at, f * 2, len * beat * 0.85, 0.02); }
    run(8, (i) => s.brass(0.63 + i * 2 * beat, beat * 0.7, [131, 131, 98, 131, 110, 87, 98, 131][i], { bright: 3, vol: 0.12 }));
    squeaky(s, 2.2, 0.3, 700, 1100, 0.05); squeaky(s, 5.2, 0.4, 260, 420, 0.07);
    s.clip(6.35, 'croak', { vol: 0.9, rate: 0.55 });
    s.clip(6.9, 'applause', { vol: 0.4 });
    s.room('open', 0.35);
  }, 'croak', 'applause');
  show('body.slowleak', 0.155, (s) => {
    squeaky(s, 0.2, 0.9, 380, 1500, 0.12); crinkle(s, 0.2, 1, 0.16);
    // Off it goes. Closer, further, and round again.
    const lips = s.box(['highpass', 160], ['peaking', 700, 1.2, 8], ['drive', 3], ['lowpass', 4200], ['gain', 0.5]);
    run(6, (i) => { const at = 1.2 + i * 0.62; const f = 230 * rnd(0.85, 1.2) * (1 - i * 0.06); s.tone(at, 0.6, [[0, f * 0.8], [0.25, f * 1.6], [0.6, f * 1.1], [1, f * 0.7]], { wave: 'sawtooth', trem: [[[0, 34], [0.5, 58], [1, 26]], 0.9, 'square'], jit: 60, shape: [[0.1, 1], [0.7, 0.75], [1, 0.3]], vol: 0.36 * (1 - i * 0.08), to: lips }); });
    s.air(1.2, 3.8, [[0, 4200], [0.3, 6000], [0.6, 3500], [1, 1800]], { q: 0.5, trem: [1.6, 0.6], shape: [[0.05, 1], [0.8, 0.6], [1, 0]], vol: 0.18 });
    for (const at of [1.9, 2.5, 3.2, 3.8, 4.3]) bonk(s, at, rnd(260, 420), 0.18); // the others, being bumped into
    s.tone(4.95, 0.4, [[0, 300], [1, 90]], { wave: 'sawtooth', trem: [22, 0.95, 'square'], shape: [[0.1, 1], [1, 0]], vol: 0.2, to: lips }); s.thump(5.35, 160, 70, 0.1, 0.35); crinkle(s, 5.3, 0.2, 0.2);
    run(6, (i) => { const at = 5.7 + i * 0.567; squeaky(s, at, 0.1, 900 + i * 60, 1300 + i * 80, 0.05); s.air(at + 0.05, 0.26, [[0, 500], [0.5, 1100 + i * 120], [1, 600]], { q: 0.9, shape: [[0.3, 1], [1, 0]], vol: 0.5 }); s.thump(at + 0.02, 150, 80, 0.07, 0.35); });
    s.tone(7.4, 1.7, [[0, 260], [1, 980]], { wave: 'sawtooth', cut: 2600, trem: [[[0, 16], [1, 60]], 0.7], shape: [[0.97, 1], [1, 0]], vol: 0.09 }); crinkle(s, 7.4, 1.6, 0.14); // that's plenty
    s.clip(9.1, 'boom', { vol: 0.55, rate: 1.6 }); s.air(9.1, 0.12, 1600, { q: 0.3, shape: 'ring', vol: 1.4 }); s.thump(9.1, 210, 50, 0.25, 1);
    for (const [i, f] of [523, 659, 784, 1047].entries()) B.glock(s, 9.5 + i * 0.09, f, 1, 0.08);
    B.boing(s, 10.3, 220, 0.12, 0.45); for (const f of [523, 659, 784]) { B.trumpet(s, 10.4, f, 0.12, 0.04); B.trumpet(s, 10.58, f, 0.5, 0.04); }
    s.room('room', 0.35);
  }, 'boom');

  // ==================== woodblock prints: drums, strings, bamboo and weather ====================
  const strum = (s, at, f, len = 0.6, vol = 0.3) => { s.pluck(at, f, len, { vol, bright: 0.9 }); s.pluck(at + 0.004, f * 2, len * 0.5, { vol: vol * 0.25, bright: 0.95 }); s.air(at, 0.012, 2200, { q: 1, shape: 'ring', vol: vol * 0.6 }); }; // three strings and a big plectrum
  const bamboo = (s, at, len, path, vol = 0.12) => { s.tone(at, len, path, { vol, attack: 0.09, release: 0.16, vib: [5, 45, 0.45] }); s.tone(at, len, path.map(([x, f]) => [x, f * 2]), { vol: vol * 0.16, attack: 0.1, release: 0.15 }); s.air(at, len, path.map(([x, f]) => [x, f * 1.5]), { q: 2.2, shape: [[0.06, 1], [0.2, 0.5], [0.85, 0.5], [1, 0]], vol: vol * 1.3 }); };
  const block_ = (s, at, vol = 0.4) => { s.ring(at, 1180, vol * 0.6, [[1, 1, 0.09], [2.42, 0.5, 0.045]]); s.air(at, 0.008, 2600, { q: 0.9, shape: 'ring', vol }); };
  show('body.rollingwave', 0.194, (s) => {
    for (const [at, v, r] of [[0.4, 0.5, 0.95], [2.2, 0.6, 0.85], [4.2, 0.6, 0.9], [6, 0.45, 1]]) s.clip(at, 'wave', { vol: v, rate: r });
    for (const at of [2.4, 4.4, 6.5]) s.clip(at, 'splash', { vol: 0.3, rate: 0.75 });
    bamboo(s, 0.7, 1.5, [[0, 440], [0.12, 587], [0.7, 587], [1, 523]], 0.12); bamboo(s, 2.4, 1.1, [[0, 784], [0.5, 880], [1, 698]], 0.11); bamboo(s, 3.7, 1.7, [[0, 587], [0.3, 440], [0.8, 440], [1, 392]], 0.12); bamboo(s, 5.6, 1.6, [[0, 523], [0.2, 587], [1, 587]], 0.1);
    for (const at of [1.4, 2.4, 2.65, 3.4, 4.4, 4.65, 4.9, 5.6, 6.5]) B.taiko(s, at, 0.42);
    s.room('hall', 0.5);
  }, 'wave', 'splash');
  show('body.stormdrums', 0.218, (s) => {
    B.rain(s, 0.3, 7.1, 0.07); B.wind(s, 0.2, 7, 0.09);
    const HITS = [1.5, 2, 2.5, 2.75, 3, 3.75, 4.25, 4.75, 5, 5.25];
    HITS.forEach((at, i) => { B.taiko(s, at, 0.62); if (i % 3 === 0) B.taiko(s, at + 0.01, 0.4); s.air(at, 0.3, [[0, 5200], [1, 700]], { q: 0.5, shape: 'ring', vol: 0.2 }); });
    for (const at of [1.75, 2.25, 3.25, 3.5, 4, 4.5, 5.5, 5.62, 5.75]) block_(s, at, 0.16);
    for (const d of [0, 0.02, 0.05]) B.taiko(s, 5.9 + d, 0.7);
    s.clip(2.05, 'thunder', { vol: 0.28, rate: 1.2 }); s.clip(5.88, 'thunder', { vol: 0.75, rate: 0.9 });
    s.room('hall', 0.55);
  }, 'thunder');
  show('body.nightpass', 0.147, (s) => {
    B.rustle(s, 0.1, 0.7, 0.35); // paper
    for (const [i, at] of [1.2, 2, 2.8, 3.6, 4.4].entries()) { s.air(at - 0.3, 0.3, [[0, 300], [1, 900]], { q: 0.8, shape: [[0.95, 1], [1, 0]], vol: 0.25 }); s.thump(at, 150, 52, 0.3, 0.85); s.air(at, 0.05, 900, { q: 0.6, shape: 'ring', vol: 0.7 }); block_(s, at, 0.25); s.air(at + 0.14, 0.34, [[0, 1500], [1, 4200]], { q: 1.2, trem: [40, 0.5], shape: [[0.3, 1], [1, 0]], vol: 0.18 }); strum(s, at, [147, 196, 220, 233, 294][i], 0.9, 0.26); }
    // And then it's a race.
    const RIFF = [294, 0, 294, 311, 392, 0, 440, 392, 466, 440, 392, 311, 294, 0, 220, 233, 294, 311, 392, 440, 466, 587, 440, 392, 466, 440, 392, 311, 294, 311, 294, 220];
    RIFF.forEach((f, i) => { const at = 5 + i * 0.145; if (f) strum(s, at, f, 0.32, 0.27); });
    run(16, (i) => { const at = 5 + i * 0.29; B.kick(s, at, 0.42); if (i % 2) B.taiko(s, at, 0.26); block_(s, at + 0.145, 0.12); });
    B.motor(s, 5, 4.8, [[0, 90], [0.14, 210], [0.16, 130], [0.36, 240], [0.4, 150], [0.62, 250], [0.66, 150], [0.9, 230], [1, 80]], 0.07);
    for (const [at, r, v] of [[5.5, 1, 0.3], [7.1, 0.92, 0.3], [8.7, 1.06, 0.26]]) s.clip(at, 'skid', { vol: v, rate: r });
    bamboo(s, 6.2, 1.2, [[0, 587], [0.4, 698], [1, 587]], 0.06); bamboo(s, 8.1, 1.3, [[0, 784], [0.4, 880], [1, 587]], 0.06);
    strum(s, 9.7, 294, 1.4, 0.3); strum(s, 9.72, 440, 1.4, 0.2);
    s.thump(10.28, 210, 80, 0.16, 0.9); s.air(10.28, 0.05, 1300, { q: 0.6, shape: 'ring', vol: 0.6 }); // signed
    block_(s, 10.7, 0.4); block_(s, 11, 0.3);
    s.room('hall', 0.35);
  }, 'skid');
  show('body.catfish', 0.235, (s) => {
    s.clip(0.3, 'birds', { vol: 0.22 });
    B.tune(s, [[0.5, 587, 0.6], [0.95, 440, 0.6], [1.4, 392, 0.8]], B.harp, 0.12);
    s.air(1.7, 6.6, [[0, 60], [0.2, 130], [0.8, 150], [1, 60]], { type: 'lowpass', trem: [6, 0.4], shape: [[0.2, 1], [0.85, 1], [1, 0]], vol: 1.3 });
    s.throat(2, 1.5, [[0, 48], [0.4, 74], [1, 52]], { v: [[0, 'u'], [0.5, 'o'], [1, 'u']], size: 0.55, grit: 0.4, tear: 20, breath: 0.1, vol: 0.6 }); // he's up
    B.rubble(s, 2.4, 5.6, 0.36);
    run(16, (i) => { const at = 2.6 + i * 0.33; B.taiko(s, at, i % 4 === 0 ? 0.5 : 0.28); });
    for (let t = 2.6; t < 7.9; t += rnd(0.05, 0.14)) B.wood(s, t, rnd(300, 760), 0.1, 0.06); // houses, clattering
    bamboo(s, 3.2, 1.2, [[0, 880], [0.3, 932], [1, 698]], 0.06); bamboo(s, 5.2, 1.3, [[0, 932], [0.3, 880], [1, 587]], 0.06);
    s.tone(7.55, 0.52, [[0, 1100], [1, 280]], { shape: [[0.9, 1], [1, 0]], vol: 0.07 });
    s.clip(8.1, 'boom', { vol: 0.6, rate: 0.9 }); s.thump(8.1, 120, 36, 0.6, 1); B.wood(s, 8.12, 180, 0.4, 0.4);
    s.clip(9, 'snore', { vol: 0.5, rate: 0.72 });
    B.tune(s, [[9.5, 392, 0.8], [10, 440, 0.8], [10.5, 587, 1.2]], B.harp, 0.12);
    s.room('open', 0.35);
  }, 'birds', 'boom', 'snore');

  // ==================== early 3D: the beeps stay, and the bigger noises come through a small speaker ====================
  const console_ = (s) => s.box(['highpass', 160], ['drive', 2], ['lowpass', 3000], ['gain', 0.6]);
  show('body.polygon', 0.119, (s) => {
    s.plain();
    const to = console_(s);
    for (const [by, vol] of [[1, 0.16], [0.5, 0.1]]) s.tone(1.94, 5, [[0, 70 * by], [0.12, 190 * by], [0.14, 110 * by], [0.32, 230 * by], [0.34, 140 * by], [0.6, 260 * by], [0.75, 180 * by], [1, 90 * by]], { wave: 'sawtooth', jit: 25, attack: 0.05, release: 0.4, vol, to });
    s.clip(3.5, 'skid', { vol: 0.35, rate: 1.05, to });
    s.clip(4.8, 'skid', { vol: 0.35, rate: 0.95, to });
  }, 'skid');
  show('body.manor', 0.102, (s) => {
    s.plain();
    const to = console_(s);
    s.clip(0.95, 'creak', { vol: 0.9, rate: 0.62, to });
    s.clip(1.75, 'creak', { vol: 0.7, rate: 0.5, to });
    s.clip(2.43, 'door', { vol: 1, rate: 0.8, to });
    s.clip(4.1, 'owl', { vol: 0.3, rate: 0.9, to });
    s.clip(6.1, 'laugh', { vol: 0.5, rate: 0.88, to });
    s.room('hall', 0.3);
  }, 'creak', 'door', 'owl', 'laugh');
  show('body.titan', 0.157, (s) => {
    s.plain();
    const to = console_(s);
    for (const at of [1.9, 2.25, 2.6]) s.thump(at, 110, 40, 0.35, 0.8, { to });
    for (const at of [4.35, 5.15]) s.air(at, 0.5, [[0, 500], [1, 2400]], { q: 1.2, shape: [[0.8, 1], [1, 0]], vol: 0.5, to }); // rocket fists
    for (const at of [4.9, 5.7]) s.clip(at, 'boom', { vol: 0.5, rate: 1.2, to });
    s.clip(7.4, 'boom', { vol: 0.9, rate: 0.75, to });
    s.clip(7.75, 'boom', { vol: 0.6, rate: 0.95, to });
  }, 'boom');
  show('body.glitch', 0.809, (s) => s.plain());
})();
