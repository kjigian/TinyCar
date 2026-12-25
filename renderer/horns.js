// How every horn sounds. Each is built to match the thing it comes from; most animals are real (see recordings.js); the ones that come from a game, a robot or
// an early 3D menu are plain beeps on purpose. The number evens out how loud they are.
(() => {
  const horn = (id, loud, make, uses) => Sound.addHorn(`horn.${id}`, loud, make, uses);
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
    for (let t = 0; t < len; t += rnd(0.012, 0.03)) clap(s, at + t, vol * rnd(0.3, 1) * Math.min(1, 0.4 + t * 3, (len - t) * 2.5), rnd(0.75, 1.5));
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

  // ==================== horns, bells and gadgets ====================
  horn('beep', 0.265, (s) => {
    for (const [at, len] of [[0, 0.13], [0.2, 0.3]]) for (const f of [408, 512]) s.reed(at, len, [[0, f * 0.96], [0.12, f], [1, f]], { body: 1250, honk: 10, bright: 4200, attack: 0.008, release: 0.03 });
    s.room('room', 0.25);
  });
  horn('clown', 0.395, (s) => {
    for (const at of [0, 0.4]) {
      s.reed(at, 0.24, [[0, 250], [0.15, 330], [0.8, 324], [1, 250]], { body: 1300, honk: 12, bright: 4200, attack: 0.01, vib: [30, 20] });
      s.air(at, 0.24, 1500, { vol: 0.02 });
    }
    s.room('room', 0.2);
  });
  horn('train', 0.0663, (s) => {
    const to = s.box(['peaking', 1500, 1.2, 8], ['drive', 5], ['peaking', 2600, 1.5, 5], ['lowpass', 2600], ['gain', 0.5]);
    for (const [at, len] of [[0, 0.45], [0.6, 1.5]]) {
      for (const f of [311, 370, 415, 494, 622]) for (const o of [-7, 6]) s.tone(at, len, [[0, f * 0.93], [0.08, f], [0.9, f], [1, f * 0.95]], { wave: 'sawtooth', vol: 0.06, attack: 0.05, release: 0.14, off: o + rnd(-4, 4), jit: 5, to });
      s.air(at, len, 2600, { q: 0.4, vol: 0.05, attack: 0.05, release: 0.2 });
    }
    s.room('open', 0.5);
  });
  horn('foghorn', 0.351, (s) => {
    for (const f of [116, 174]) s.reed(0, 1.7, [[0, f * 0.9], [0.08, f], [0.92, f], [1, f * 0.8]], { body: 420, honk: 8, bright: 1500, attack: 0.09, release: 0.22 });
    s.tone(0, 1.7, 58, { vol: 0.12, attack: 0.1, release: 0.25 });
    s.room('open', 0.6);
  });
  horn('lighthouse', 0.369, (s) => {
    for (const [at, len, f] of [[0, 1.5, 87], [1.5, 0.5, 62]]) {
      s.reed(at, len, [[0, f * 0.92], [0.06, f], [1, f]], { body: 330, honk: 9, bright: 1100, attack: 0.08, release: 0.12, vol: 0.13 });
      s.reed(at, len, f * 1.5, { body: 500, honk: 6, bright: 1200, attack: 0.1, release: 0.12, vol: 0.07 });
      s.tone(at, len, f / 2, { vol: 0.12, attack: 0.1, release: 0.1 });
    }
    s.room('open', 0.8);
  });
  horn('giant', 0.396, (s) => {
    for (const f of [73, 98, 147, 196]) s.brass(0, 2, [[0, f * 0.9], [0.06, f], [0.85, f], [1, f * 0.88]], { bright: 11, attack: 0.14, release: 0.4, vol: 0.12, off: rnd(-5, 5) });
    s.thump(0, 70, 36, 0.9, 0.3);
    s.room('hall', 0.7);
  });
  horn('siren', 0.0705, (s) => {
    const p = [[0, 480], [0.18, 1150], [0.36, 620], [0.55, 1180], [0.75, 640], [1, 500]];
    const to = s.box(['peaking', 1300, 1.2, 10], ['drive', 3], ['lowpass', 3200]);
    for (const off of [-5, 6]) s.tone(0, 2, p, { wave: 'sawtooth', vol: 0.06, attack: 0.05, release: 0.2, off, to });
    s.room('open', 0.35);
  });
  horn('bell', 0.336, (s) => {
    for (const at of [0, 0.38]) run(6, (i) => s.ring(at + i * 0.042, 2350, 0.07 * (i % 2 ? 0.75 : 1), [[1, 1, 0.55], [1.52, 0.4, 0.4], [2.76, 0.5, 0.3], [4.3, 0.25, 0.15]]));
  });
  horn('ding', 0.291, (s) => {
    s.air(0, 0.012, 4000, { shape: 'ring', vol: 0.1 });
    s.ring(0, 2090, 0.14, [[1, 1, 1.6], [1.004, 0.6, 1.5], [2.71, 0.4, 0.7], [5.1, 0.2, 0.25]]);
    s.room('room', 0.2);
  });
  horn('doorbell', 0.28, (s) => {
    for (const [at, f] of [[0, 659.3], [0.55, 523.3]]) {
      s.thump(at, 220, 140, 0.06, 0.06);
      s.ring(at, f, 0.17, CHIME);
    }
    s.room('room', 0.5);
  });
  horn('phone', 0.47, (s) => {
    for (const at of [0, 0.75]) run(13, (i) => s.ring(at + i * 0.04, i % 2 ? 1480 : 1190, 0.06, [[1, 1, 0.5], [2.4, 0.6, 0.3], [4.1, 0.35, 0.18], [6.3, 0.15, 0.1]]));
    s.room('room', 0.35);
  });
  horn('alarm', 0.397, (s) => {
    const to = s.box(['highpass', 1200], ['peaking', 2800, 3, 9], ['lowpass', 6500]); // one tiny speaker
    for (const at of [0, 0.5, 1]) for (const q of [0, 0.09, 0.18, 0.27]) s.tone(at + q, 0.055, 2050, { wave: 'square', vol: 0.05, attack: 0.002, release: 0.006, to });
  });
  horn('triangle', 0.383, (s) => s.ring(0, 2093, 0.08, [[1, 1, 2.4], [2.42, 0.8, 2], [3.61, 0.6, 1.6], [4.13, 0.35, 1.1], [5.86, 0.3, 0.7]]));
  horn('coin', 0.294, (s) => {
    s.air(0, 0.03, 1800, { shape: 'ring', vol: 0.2 }); // the keys go down
    s.thump(0, 200, 90, 0.08, 0.15);
    s.air(0.08, 0.04, 900, { shape: 'ring', vol: 0.18 });
    s.ring(0.12, 1980, 0.12, SMALLBELL);
    s.air(0.16, 0.22, [[0, 500], [1, 900]], { vol: 0.05, attack: 0.02 }); // the drawer rolls out
    s.thump(0.38, 150, 70, 0.1, 0.18);
    run(7, (i) => s.ring(0.4 + i * rnd(0.035, 0.05), rnd(4200, 7200), 0.03, [[1, 1, 0.12], [1.6, 0.6, 0.08]]));
  });
  horn('cuckoo', 0.218, (s) => {
    s.air(0, 0.015, 2500, { shape: 'ring', vol: 0.12 });
    for (const at of [0.08, 0.85]) for (const [t, len, f] of [[0, 0.22, 784], [0.27, 0.36, 622]]) {
      s.tone(at + t, len, [[0, f * 0.96], [0.1, f], [1, f * 0.99]], { vol: 0.15, attack: 0.02, release: 0.07 });
      s.tone(at + t, len, f * 2, { vol: 0.02, attack: 0.02, release: 0.07 });
      s.air(at + t, len, f * 1.5, { q: 3, vol: 0.05, attack: 0.01, release: 0.07 });
    }
    s.room('room', 0.35);
  });
  horn('whistle', 0.498, (s) => {
    for (const [at, len] of [[0, 0.16], [0.24, 0.5]]) {
      for (const f of [2750, 2960]) s.tone(at, len, [[0, f * 0.9], [0.08, f], [1, f * 0.98]], { vol: 0.05, vib: [38, 65], trem: [38, 0.7], release: 0.03 });
      s.air(at, len, 3000, { q: 2, vol: 0.05, trem: [38, 0.6], release: 0.03 });
    }
    s.room('room', 0.25);
  });
  horn('spring', 0.767, (s) => {
    s.air(0, 0.02, 2200, { shape: 'ring', vol: 0.12 });
    for (const [f, vol] of [[165, 0.2], [330, 0.1], [545, 0.05]]) s.tone(0, 1.1, [[0, f * 1.4], [0.25, f], [1, f * 0.9]], { wave: 'triangle', shape: 'ring', vol, vib: [[[0, 15], [1, 24]], [[0, 420], [1, 30]]] });
    s.room('room', 0.2);
  });
  horn('squeak', 0.311, (s) => {
    for (const [at, len, p] of [[0, 0.16, [[0, 900], [0.4, 1750], [1, 1500]]], [0.2, 0.15, [[0, 1400], [1, 780]]], [0.46, 0.2, [[0, 950], [0.4, 1900], [1, 1650]]]]) {
      s.reed(at, len, p, { body: 1900, honk: 9, bright: 5200, attack: 0.012, release: 0.03, vol: 0.07, jit: 14 });
      s.air(at, len, 3500, { q: 1, vol: 0.05 });
    }
  });
  horn('telegraph', 0.579, (s) => {
    const click = (at, f, vol) => {
      s.air(at, 0.012, f, { q: 2, shape: 'ring', vol });
      s.ring(at, f * 0.8, vol * 0.25, [[1, 1, 0.05], [2.7, 0.6, 0.03]]);
    };
    const code = [[0, 0.06], [0.12, 0.06], [0.24, 0.06], [0.42, 0.17], [0.65, 0.17], [0.88, 0.17], [1.11, 0.06], [1.23, 0.06], [1.35, 0.06]];
    for (const [at, len] of code) { // the key clacks down and up, with the tone it sends
      click(at, 3100, 0.5);
      click(at + len, 2300, 0.3);
      s.tone(at, len, 720, { vol: 0.045, attack: 0.004, release: 0.01 });
    }
  });
  horn('modem', 0.167, (s) => {
    const line = s.box(['highpass', 350], ['lowpass', 3200], ['drive', 2], ['gain', 0.9]); // down a phone line
    [[697, 1209], [770, 1336], [852, 1477], [697, 1336]].forEach((two, i) => two.forEach((f) => s.tone(i * 0.09, 0.065, f, { vol: 0.05, to: line })));
    s.tone(0.42, 0.3, 2100, { vol: 0.07, to: line });
    run(9, (i) => s.tone(0.74 + i * 0.03, 0.03, i % 2 ? 1650 : 980, { vol: 0.07, attack: 0.002, release: 0.002, to: line }));
    s.air(1.02, 0.3, 1800, { q: 1.2, vol: 0.2, trem: [60, 0.6, 'square'], to: line });
    s.tone(1.02, 0.3, 1200, { vol: 0.04, vib: [90, 300], to: line });
    s.air(1.34, 0.5, 1700, { q: 0.5, vol: 0.26, release: 0.02, to: line });
  });
  horn('robot', 0.845, (s) => { // beeps on purpose, but from inside a tin body
    const tin = s.box(['peaking', 1100, 5, 12], ['peaking', 2700, 6, 10], ['highpass', 260], ['gain', 0.7]);
    [440, 880, 330, 660, 990].forEach((f, i) => s.tone(i * 0.1, 0.08, [[0, f], [1, f * (i % 2 ? 1.12 : 0.94)]], { wave: 'square', vol: 0.05, attack: 0.003, release: 0.01, trem: [70, 0.7], to: tin }));
  });
  horn('retro', 0.406, (s) => { // down, down, confirm
    for (const t of [0, 0.11]) s.note(t, 0.06, 660, 660, { vol: 0.04 });
    for (const [t, f] of [[0.24, 880], [0.3, 1175], [0.36, 1760]]) s.note(t, 0.14, f, f, { vol: 0.04 });
    s.note(0.36, 0.5, 1760, 1755, { type: 'triangle', vol: 0.03 });
  });
  horn('arcade', 1.18, (s) => [262, 330, 392, 523, 330, 392, 523, 659, 392, 523, 659, 784, 1047].forEach((f, i) => s.note(i * 0.05, 0.05, f, f, { vol: 0.035 })));
  horn('laser', 0.39, (s) => {
    for (const at of [0, 0.17]) {
      s.tone(at, 0.2, [[0, 3800], [0.3, 1100], [1, 160]], { wave: 'sawtooth', cut: [[0, 9000], [1, 900]], q: 5, shape: 'ring', vol: 0.16 });
      s.tone(at, 0.2, [[0, 1900], [0.3, 600], [1, 90]], { shape: 'ring', vol: 0.2 });
      s.air(at, 0.05, 6000, { type: 'highpass', shape: 'ring', vol: 0.12 });
    }
    s.room('hall', 0.3);
  });
  horn('spaceship', 0.35, (s) => {
    s.tone(0, 0.95, [[0, 50], [0.7, 260], [1, 900]], { wave: 'sawtooth', cut: [[0, 200], [1, 5000]], q: 4, vol: 0.1, attack: 0.2, trem: [[[0, 9], [1, 40]], 0.6] });
    s.air(0, 0.95, [[0, 300], [1, 6000]], { q: 1.5, vol: 0.14, shape: [[0, 0], [0.95, 1], [1, 0.2]] });
    boom(s, 0.95, 1.2, 0.4);
    s.tone(0.95, 0.9, [[0, 1800], [1, 90]], { vol: 0.08, shape: 'ring', wave: 'triangle' });
    s.room('hall', 0.6);
  });

  // ==================== animals ====================
  horn('quack', 0.327, (s) => {
    const rate = rnd(0.94, 1.08);
    s.clip(0, 'duck', { rate });
    s.clip(0.27, 'duck', { rate: rate * 0.93, vol: 0.45 });
  }, 'duck');
  horn('cow', 0.239, (s) => {
    s.clip(0, 'cow');
    s.room('open', 0.1);
  }, 'cow');
  horn('cat', 0.384, (s) => {
    const k = rnd(0.94, 1.08);
    s.throat(0, 0.95, [[0, 350 * k], [0.26, 500 * k], [0.6, 495 * k], [1, 470 * k]], { v: [[0, 'm'], [0.2, 'i'], [0.45, 'ae'], [0.75, 'a'], [1, 'u']], size: 1.8, shape: [[0.12, 0.45], [0.4, 1], [0.7, 0.8], [1, 0]], breath: 0.02, jit: 10, vol: 0.28, sharp: 13 });
  });
  horn('dog', 0.326, (s) => {
    const rate = rnd(0.9, 1.1);
    s.clip(0, 'dog', { rate });
    s.clip(0.36, 'dog', { rate: rate * 0.95 });
    s.room('open', 0.1);
  }, 'dog');
  horn('sheep', 0.149, (s) => {
    s.clip(0, 'sheep');
  }, 'sheep');
  horn('goat', 0.504, (s) => {
    s.clip(0, 'goat');
  }, 'goat');
  horn('pig', 0.494, (s) => {
    s.clip(0, 'pig');
  }, 'pig');
  horn('horse', 0.193, (s) => {
    s.clip(0, 'horse');
    s.room('open', 0.1);
  }, 'horse');
  horn('mouse', 0.543, (s) => {
    for (const [at, len, a, b] of [[0, 0.07, 3100, 4300], [0.11, 0.09, 3400, 4700], [0.27, 0.06, 3700, 4500]]) {
      s.tone(at, len, [[0, a], [0.5, b], [1, a * 1.05]], { vol: 0.09, jit: 20 });
      s.tone(at, len, [[0, a * 1.5], [0.5, b * 1.5], [1, a * 1.55]], { vol: 0.02 });
      s.air(at, len, b, { q: 5, vol: 0.05 });
    }
  });
  horn('bird', 0.301, (s) => {
    const k = rnd(0.93, 1.1);
    const sing = (at, len, p, o) => s.tone(at, len, p.map(([x, f]) => [x, f * k]), { vol: 0.09, attack: 0.008, release: 0.015, ...o });
    for (const at of [0, 0.14]) sing(at, 0.09, [[0, 5200], [0.4, 3600], [1, 4300]]);
    run(7, (i) => sing(0.32 + i * 0.045, 0.035, [[0, 3300 + i * 60], [0.5, 4700], [1, 3500]]));
    sing(0.72, 0.22, [[0, 4400], [0.3, 2900], [0.7, 3700], [1, 5400]], { vib: [44, 120] });
    s.room('open', 0.18);
  });
  horn('owl', 0.184, (s) => {
    s.clip(0, 'owl');
    s.room('open', 0.25);
  }, 'owl');
  horn('bee', 0.439, (s) => {
    s.clip(0, 'bee');
  }, 'bee');
  horn('crow', 0.115, (s) => {
    s.clip(0, 'crow', { rate: 1 });
    s.clip(0.62, 'crow', { rate: rnd(0.9, 0.97) });
    s.room('open', 0.2);
  }, 'crow');
  horn('rooster', 0.0478, (s) => {
    s.clip(0, 'rooster');
    s.room('open', 0.12);
  }, 'rooster');
  horn('ribbit', 0.401, (s) => {
    for (const at of [0, 0.62]) {
      s.throat(at, 0.09, [[0, 243], [1, 60]], { v: [[0, 'o'], [1, 'ae']], size: 1.84, trem: [52, 1], grit: 0.59, breath: 0.27, attack: 0.01, release: 0.02, sharp: 13, vol: 0.4 });
      s.throat(at + 0.11, 0.245, [[0, 60], [0.6, 80], [1, 80]], { v: [[0, 'uh'], [1, 'ae']], size: 1.84, trem: [23.5, 0.87], breath: 0.27, attack: 0.008, release: 0.03, sharp: 13, vol: 0.42 });
    }
  });
  horn('whale', 0.177, (s) => {
    for (const [at, len, p] of [[0, 1.3, [[0, 150], [0.4, 210], [1, 420]]], [1.2, 1.5, [[0, 520], [0.2, 610], [0.6, 300], [1, 120]]]]) {
      s.tone(at, len, p, { vol: 0.16, attack: 0.25, release: 0.4, vib: [4.5, 30, 0.2], jit: 6 });
      s.tone(at, len, p.map(([x, f]) => [x, f * 2.01]), { wave: 'triangle', vol: 0.05, attack: 0.3, release: 0.4, jit: 6 });
      s.throat(at, len, p, { v: [[0, 'u'], [1, 'o']], size: 0.7, breath: 0.01, attack: 0.3, release: 0.4, vol: 0.08 });
    }
    s.room('hall', 1.1);
  });
  horn('dolphin', 0.454, (s) => {
    run(16, (i) => s.air(i * (0.034 - i * 0.0011), 0.01, 5200, { q: 2, shape: 'ring', vol: 0.22 }));
    s.tone(0.42, 0.3, [[0, 4200], [0.4, 7800], [1, 5600]], { vol: 0.07, vib: [19, 60] });
    s.tone(0.8, 0.4, [[0, 5200], [0.3, 8600], [0.7, 6100], [1, 9200]], { vol: 0.07, vib: [23, 50] });
    s.throat(0.42, 0.24, [[0, 900], [1, 1500]], { v: 'i', size: 1.4, grit: 0.5, breath: 0.05, vol: 0.1 });
    s.room('hall', 0.25);
  });
  horn('elephant', 0.0576, (s) => {
    const p = [[0, 330], [0.14, 620], [0.45, 720], [0.8, 600], [1, 380]];
    const to = s.box(['peaking', 1500, 1, 10], ['drive', 5], ['peaking', 2900, 1.5, 7], ['lowpass', 5500], ['gain', 0.5]);
    for (const by of [1, 1.006, 0.5]) s.tone(0, 1.15, p.map(([x, f]) => [x, f * by]), { wave: 'sawtooth', jit: 34, trem: [47, 0.35], shape: [[0.1, 0.9], [0.5, 1], [0.8, 0.7], [1, 0]], vol: 0.13, to });
    s.air(0, 1.15, [[0, 900], [0.4, 2300], [1, 900]], { q: 1.4, shape: [[0.1, 0.9], [0.8, 0.7], [1, 0]], vol: 0.13 });
    s.room('open', 0.35);
  });
  horn('monkey', 0.187, (s) => {
    const k = rnd(0.95, 1.06);
    run(3, (i) => s.throat(i * 0.21, 0.13, [[0, 330 * k], [0.5, 440 * k], [1, 350 * k]], { v: 'u', size: 1.2, breath: 0.12, attack: 0.02, vol: 0.32 }));
    run(4, (i) => {
      s.throat(0.68 + i * 0.17, 0.11, [[0, 620 * k], [0.4, (960 + i * 50) * k], [1, 700 * k]], { v: 'a', size: 1.3, grit: 0.4, breath: 0.12, attack: 0.01, sharp: 6, vol: 0.34 });
      s.air(0.68 + i * 0.17 + 0.11, 0.05, 1900, { q: 1, vol: 0.06 }); // a gulp of air between shouts
    });
  });
  horn('lion', 0.132, (s) => {
    const k = rnd(0.95, 1.05);
    const to = s.box(['drive', 6], ['lowpass', 6000], ['gain', 0.5]);
    s.throat(0, 1.86, [[0, 134 * k], [0.25, 185 * k], [0.6, 168 * k], [1, 50 * k]], { v: [[0, 'u'], [0.25, 'o'], [0.7, 'o'], [1, 'u']], size: 1.1, grit: 0.67, tear: 29, breath: 0.05, sharp: 9, jit: 14, shape: [[0.15, 0.7], [0.3, 1], [0.7, 0.65], [1, 0]], vol: 0.7, to });
  });
  horn('howl', 0.0923, (s) => {
    s.clip(0, 'wolf');
    s.room('open', 0.5);
  }, 'wolf');

  // ==================== people ====================
  horn('sneeze', 0.153, (s) => {
    s.throat(0, 0.2, [[0, 210], [1, 300]], { v: 'a', breath: 0.3, buzz: 0.6, attack: 0.05, vol: 0.18 });
    s.throat(0.27, 0.16, [[0, 260], [1, 390]], { v: 'a', breath: 0.35, buzz: 0.6, attack: 0.04, vol: 0.2 });
    s.air(0.56, 0.09, 3300, { q: 0.9, shape: [[0.1, 1], [1, 0.6]], vol: 0.55 }); // "ch"
    s.throat(0.62, 0.32, [[0, 420], [0.2, 380], [1, 170]], { v: [[0, 'i'], [0.3, 'u'], [1, 'u']], breath: 0.6, grit: 0.4, attack: 0.008, shape: [[0.05, 1], [0.4, 0.6], [1, 0]], vol: 0.5 });
    s.air(0.6, 0.35, [[0, 3000], [1, 900]], { q: 0.6, shape: 'ring', vol: 0.4 });
    s.room('room', 0.35);
  });
  horn('burp', 0.363, (s) => {
    s.clip(0, 'burp');
  }, 'burp');
  horn('hiccup', 0.224, (s) => {
    for (const at of [0, 0.7]) {
      s.throat(at, 0.11, [[0, 300], [0.7, 720], [1, 760]], { v: [[0, 'i'], [1, 'uh']], breath: 0.08, attack: 0.008, release: 0.006, vol: 0.4, size: 1.1 });
      s.thump(at + 0.105, 180, 90, 0.05, 0.16); // the throat snaps shut
    }
  });
  horn('snore', 0.416, (s) => {
    s.throat(0, 1.04, [[0, 58], [1, 66]], { v: 'o', size: 1.2, grit: 0.8, tear: 68, breath: 0.05, jit: 26, sharp: 5.9, shape: [[0.3, 0.7], [0.85, 1], [1, 0]], vol: 0.35 });
    s.air(0, 1.04, 312, { q: 3.5, trem: [[[0, 26], [1, 21]], 1, 'square'], shape: [[0.2, 0.6], [0.8, 1], [1, 0]], vol: 0.04 });
    s.air(1.24, 0.75, [[0, 1500], [1, 800]], { q: 1, shape: [[0.1, 1], [1, 0]], vol: 0.08 });
    s.tone(1.3, 0.6, [[0, 1250], [0.4, 1420], [1, 820]], { vol: 0.012, attack: 0.1, release: 0.3, vib: [6, 30] });
  });
  horn('opera', 0.1, (s) => {
    s.throat(0, 0.4, [[0, 420], [0.3, 440], [1, 440]], { v: 'a', size: 1.18, breath: 0.015, vib: [5.8, 55], vol: 0.2, attack: 0.05 });
    s.throat(0.38, 1.7, [[0, 440], [0.07, 880], [1, 880]], { v: [[0, 'o'], [0.15, 'a'], [1, 'a']], size: 1.2, breath: 0.012, vib: [5.8, 85, 0.25], attack: 0.05, release: 0.25, vol: 0.26 });
    s.room('hall', 0.6);
  });
  horn('highnote', 0.135, (s) => {
    s.throat(0, 0.4, [[0, 700], [1, 880]], { v: 'o', size: 1.2, breath: 0.01, vol: 0.18, attack: 0.06 });
    s.throat(0.38, 1.5, [[0, 880], [0.08, 1568], [1, 1568]], { v: 'a', size: 1.35, breath: 0.01, vib: [6.2, 80, 0.15], attack: 0.05, release: 0.06, sharp: 6, vol: 0.3 });
    s.air(1.86, 0.06, 5000, { type: 'highpass', shape: 'ring', vol: 0.5 }); // there goes the window
    run(22, (i) => s.ring(1.86 + rnd(0, 0.05) + i * 0.022, rnd(2600, 8200), 0.05 * (1 - i / 30), [[1, 1, 0.35], [1.7, 0.6, 0.2], [2.9, 0.3, 0.1]]));
    s.room('hall', 0.6);
  });
  horn('yodel', 0.349, (s) => {
    const O = { size: 1.05, breath: 0.02, jit: 5, attack: 0.015, release: 0.03, vol: 0.28 };
    for (const [at, len, f, v] of [[0, 0.2, 294, 'o'], [0.21, 0.15, 494, 'uh'], [0.38, 0.2, 370, 'e'], [0.59, 0.15, 587, 'i'], [0.76, 0.17, 440, 'a'], [0.94, 0.85, 880, 'i']]) s.throat(at, len, [[0, f * 0.97], [0.1, f], [1, f]], { ...O, v, ...(len > 0.5 ? { vib: [5.5, 28, 0.3], release: 0.2 } : {}) });
    s.room('open', 0.75);
  });
  horn('choir', 0.166, (s) => {
    singers(s, 0, 2.2, [131, 196, 262, 330, 392, 523], { attack: 0.35, release: 0.7, v: [[0, 'o'], [0.3, 'a'], [1, 'a']] });
    s.room('hall', 0.9);
  });
  horn('carol', 0.227, (s) => {
    const G = { c: 523, d: 587, e: 659, g: 784 };
    [['e', 0, 1], ['e', 1, 1], ['e', 2, 2], ['e', 4, 1], ['e', 5, 1], ['e', 6, 2], ['e', 8, 1], ['g', 9, 1], ['c', 10, 1.5], ['d', 11.5, 0.5], ['e', 12, 3]].forEach(([n, at, len]) => {
      const low = { c: 392, d: 494, e: 523, g: 659 }[n];
      for (const [f, off] of [[G[n], -7], [G[n], 8], [low, 0], [G[n] / 2, 5]]) s.throat(at * 0.16, len * 0.155, f, { v: 'a', size: f > 450 ? 1.2 : 1, off, breath: 0.03, vib: [5.4, 18, 0.15], attack: 0.025, release: 0.05, vol: 0.13 });
    });
    s.room('hall', 0.45);
  });
  horn('hoho', 0.298, (s) => {
    [0, 0.34, 0.7].forEach((at, i) => {
      s.air(at, 0.09, 700, { q: 0.8, vol: 0.14 }); // the H
      s.throat(at + 0.05, i > 1 ? 0.42 : 0.22, [[0, 124 - i * 5], [0.2, 152 - i * 7], [1, 86 - i * 4]], { v: [[0, 'uh'], [0.3, 'o'], [1, 'o']], size: 0.92, breath: 0.08, grit: 0.06, jit: 12, sharp: 6, attack: 0.03, release: 0.09, vol: 0.4 });
    });
    s.room('room', 0.4);
  });
  horn('evillaugh', 0.342, (s) => {
    s.clip(0, 'laugh', { rate: rnd(0.9, 0.97) });
    s.room('hall', 0.35);
  }, 'laugh');
  horn('gasp', 0.336, (s) => {
    s.clip(0, 'gasp', { rate: rnd(1, 1.08) });
    for (const f of [311, 440, 622, 880]) s.tone(0.42, 0.9, f, { wave: 'sawtooth', cut: 2600, shape: 'ring', vol: 0.05, trem: [13, 0.5] }); // the strings gasp too
    s.room('hall', 0.35);
  }, 'gasp');
  horn('nani', 0.154, (s) => {
    const V = { size: 1, grit: 0.25, breath: 0.04, sharp: 8, vol: 0.4 };
    s.throat(0, 0.22, [[0, 175], [1, 190]], { ...V, v: [[0, 'm'], [0.25, 'm'], [0.4, 'a'], [1, 'a']] });
    s.throat(0.23, 0.36, [[0, 210], [0.4, 330], [1, 300]], { ...V, v: [[0, 'm'], [0.15, 'm'], [0.3, 'i'], [1, 'i']] });
    s.thump(0.72, 90, 38, 1.1, 0.4);
    for (const f of [73, 78, 110]) s.brass(0.72, 1.1, f, { attack: 0.02, bright: 14, release: 0.6, vol: 0.12 });
    s.room('hall', 0.55);
  });
  horn('clap', 1.29, (s) => {
    crowd(s, 0, 1.7, 0.13);
    s.room('room', 0.5);
  });
  horn('beatbox', 0.506, (s) => {
    const boots = (at) => {
      s.thump(at, 150, 52, 0.17, 0.42);
      s.air(at, 0.03, 700, { q: 1, shape: 'ring', vol: 0.3 });
    };
    const ts = (at, len, vol) => s.air(at, len, 7200, { q: 0.9, shape: 'ring', vol });
    const cat = (at) => {
      s.air(at, 0.12, 1900, { q: 0.9, shape: 'ring', vol: 0.5 });
      s.throat(at, 0.07, [[0, 260], [1, 150]], { v: 'a', breath: 0.5, attack: 0.004, vol: 0.18 });
    };
    for (const at of [0, 0.62, 0.78, 1.24]) boots(at);
    for (const at of [0.155, 0.465, 0.93, 1.08]) ts(at, 0.05, 0.3);
    for (const at of [0.31, 0.93]) cat(at);
    ts(1.4, 0.22, 0.32);
  });

  // ==================== instruments ====================
  horn('trombone', 0.417, (s) => {
    [[0, 0.3, 311, 300], [0.36, 0.3, 294, 283], [0.72, 0.3, 277, 266]].forEach(([at, len, a, b]) => s.brass(at, len, [[0, a * 0.97], [0.15, a], [1, b]], { bright: 6, vol: 0.2 }));
    s.brass(1.08, 1.1, [[0, 254], [0.1, 262], [0.6, 250], [1, 208]], { bright: 6, vol: 0.2, vib: [5.5, 60, 0.1], release: 0.2 });
    s.room('room', 0.5);
  });
  horn('mariachi', 0.265, (s) => {
    const beat = 0.13;
    [523, 523, 523, 659, 587, 523, 587, 659].forEach((f, i) => {
      const len = i === 7 ? 0.5 : beat * 0.85;
      for (const by of [1, [659, 659, 659, 784, 698, 659, 698, 784][i] / f]) s.brass(i * beat, len, f * by, { bright: 7, attack: 0.018, release: 0.04, vol: 0.12 });
    });
    [131, 0, 165, 0, 196, 0, 131].forEach((f, i) => f && s.pluck(i * beat, f, 0.4, { vol: 0.5, bright: 0.45 }));
    [2, 4, 6].forEach((i) => [330, 392, 523].forEach((f, n) => s.pluck((i - 1) * beat + n * 0.006, f, 0.25, { vol: 0.2, bright: 0.7 })));
    s.throat(1.1, 0.7, [[0, 420], [0.3, 760], [0.6, 640], [1, 420]], { v: [[0, 'a'], [0.4, 'i'], [1, 'a']], size: 1.05, vib: [9, 70], breath: 0.03, vol: 0.16 });
    s.room('room', 0.45);
  });
  horn('kazoo', 0.27, (s) => {
    [392, 392, 440, 392, 523, 494].forEach((f, i) => s.reed(i * 0.15, i > 4 ? 0.35 : 0.13, [[0, f * 0.95], [0.2, f], [1, f]], { body: 1000, honk: 13, bright: 5200, vol: 0.1, vib: [6, 25, 0.1], jit: 14, attack: 0.012, release: 0.02 }));
  });
  horn('harmonica', 0.275, (s) => {
    for (const [at, len] of [[0, 0.4], [0.46, 0.75]]) for (const f of [392, 494, 587]) {
      const to = s.box(['peaking', 1500, 1, 9], ['highpass', 280], ['lowpass', 5200]);
      for (const off of [-5, 5]) s.tone(at, len, [[0, f * 0.955], [0.25, f], [1, f * 0.985]], { wave: 'sawtooth', cut: [[0, 700], [0.35, 3600], [0.7, 1500], [1, 700]], q: 2, trem: [5.5, 0.4], attack: 0.05, release: 0.09, off, vol: 0.045, to });
    }
    s.air(0, 1.2, 2500, { q: 0.5, vol: 0.012 });
    s.room('room', 0.35);
  });
  const squeezebox = (s, at, len, f, vol) => { for (const off of [-13, 0, 13]) s.reed(at, len, f, { off, body: 1300, honk: 5, bright: 3600, attack: 0.02, release: 0.04, vol, jit: 1 }); };
  horn('accordion', 0.614, (s) => {
    for (const [at, low] of [[0, 131], [0.66, 98]]) {
      squeezebox(s, at, 0.2, low, 0.07);
      squeezebox(s, at, 0.2, low * 2, 0.04);
      for (const t of [0.22, 0.44]) for (const f of low > 100 ? [330, 392, 523] : [294, 392, 494]) squeezebox(s, at + t, 0.13, f, 0.03);
    }
    s.room('room', 0.35);
  });
  horn('guitar', 0.136, (s) => {
    power(s, 0, 0.16, 110, 0.12);
    power(s, 0.2, 0.16, 110, 0.12);
    power(s, 0.4, 1.4, 147, 0.13, { sing: true });
    s.room('room', 0.4);
  });
  horn('concert', 0.127, (s) => {
    run(3, (i) => {
      power(s, i * 0.2, 0.15, 82.4, 0.11);
      kick(s, i * 0.2, 0.35);
    });
    snare(s, 0.5, 0.25);
    power(s, 0.62, 1.8, 98, 0.12);
    power(s, 0.62, 1.8, 392, 0.05, { one: true, sing: true });
    kick(s, 0.62, 0.4);
    cymbal(s, 0.62, 1.6, 0.13);
    crowd(s, 0.9, 1.6, 0.05);
    s.room('hall', 0.35);
  });
  horn('banjo', 0.25, (s) => {
    [392, 494, 587, 784, 587, 494, 784, 392].forEach((f, i) => s.pluck(i * 0.095, f, i > 6 ? 0.7 : 0.35, { vol: 0.4, bright: 0.97, to: s.box(['peaking', 1100, 2, 8], ['highpass', 260]) }));
    s.room('room', 0.2);
  });
  horn('marble', 0.291, (s) => {
    [196, 294, 392, 494, 587, 784, 988].forEach((f, i) => s.pluck(i * 0.075, f, 1.9 - i * 0.12, { vol: 0.3, bright: 0.5 }));
    s.room('hall', 0.6);
  });
  horn('flute', 0.241, (s) => {
    [1047, 1175, 1319, 1568, 1319, 1175, 1319].forEach((f, i) => {
      const at = i * 0.12;
      const len = i > 5 ? 0.6 : 0.115;
      s.tone(at, len, f, { vol: 0.12, attack: 0.03, release: 0.03, vib: [5.2, 20, 0.15], trem: [5.2, 0.2] });
      s.tone(at, len, f * 2, { vol: 0.03, attack: 0.03, release: 0.03 });
      s.tone(at, len, f * 3, { vol: 0.01, attack: 0.03, release: 0.03 });
      s.air(at, len, f * 1.02, { q: 5, vol: 0.09, attack: 0.008, release: 0.04 });
    });
    s.room('hall', 0.3);
  });
  horn('violin', 0.24, (s) => {
    const body = () => s.box(['peaking', 480, 2, 5], ['peaking', 1200, 2, 5], ['peaking', 3100, 1.4, 9], ['lowpass', 7500]);
    run(4, (i) => {
      for (const f of [1397, 1480, 1568]) s.tone(i * 0.27, 0.2, [[0, f * 0.985], [0.2, f], [1, f]], { wave: 'sawtooth', vol: 0.05, attack: 0.015, release: 0.03, jit: 12, to: body() });
      s.air(i * 0.27, 0.2, 4200, { q: 1, vol: 0.05, shape: [[0.05, 1], [1, 0.2]] }); // the bow digs in
    });
    s.room('hall', 0.35);
  });
  horn('musicbox', 0.335, (s) => {
    [1319, 1047, 1175, 784, 0, 784, 1175, 1319, 1047].forEach((f, i) => {
      if (!f) return;
      s.ring(i * 0.18 + rnd(0, 0.012), f, 0.1, TINE);
      s.air(i * 0.18, 0.008, 5200, { shape: 'ring', vol: 0.05 });
    });
    s.room('room', 0.45);
  });
  horn('marimba', 0.196, (s) => {
    [523, 659, 784, 1047, 784].forEach((f, i) => {
      s.ring(i * 0.14, f, 0.26, WOOD);
      s.air(i * 0.14, 0.015, 1400, { shape: 'ring', vol: 0.1 });
    });
    s.room('room', 0.4);
  });
  horn('drum', 0.519, (s) => {
    s.thump(0, 210, 105, 0.24, 0.36);
    s.air(0, 0.03, 1800, { shape: 'ring', vol: 0.14 });
    s.thump(0.17, 150, 75, 0.32, 0.42);
    s.air(0.17, 0.03, 1500, { shape: 'ring', vol: 0.14 });
    cymbal(s, 0.46, 1.1, 0.2);
    s.air(0.46, 0.015, 7000, { shape: 'ring', vol: 0.2 });
    s.room('room', 0.35);
  });
  horn('organ', 0.233, (s) => {
    const pipes = (at, len, notes) => notes.forEach((f) => {
      for (const [by, vol] of [[0.5, 0.5], [1, 1], [2, 0.7], [3, 0.35], [4, 0.45], [6, 0.18], [8, 0.2]]) s.tone(at, len, f * by, { vol: 0.045 * vol, attack: 0.02, release: 0.05, off: rnd(-3, 3) });
      s.air(at, 0.06, f * 4, { q: 3, shape: 'ring', vol: 0.03 });
    });
    pipes(0, 0.2, [220, 262, 330]);
    pipes(0.28, 0.17, [208, 247, 330]);
    pipes(0.52, 1.6, [110, 220, 262, 330, 440]);
    s.room('hall', 0.9);
  });
  horn('gong', 0.358, (s) => {
    s.thump(0, 95, 62, 1.8, 0.24);
    run(16, (i) => {
      const f = 92 * (1 + i * 0.83 + rnd(-0.12, 0.12)); // the shimmer swells a moment after the hit
      s.tone(0, 3.4 - i * 0.13, f, { vol: 0.055 / (1 + i * 0.09), off: rnd(-8, 8), shape: [[0, i < 3 ? 1 : 0.25], [0.02 + i * 0.012, 1], [0.35, 0.4], [1, 0]], trem: [rnd(1.5, 5), 0.35] });
    });
    s.air(0, 2.4, [[0, 900], [0.15, 3200], [1, 700]], { q: 0.7, shape: [[0, 0.3], [0.1, 1], [0.4, 0.3], [1, 0]], vol: 0.05 });
    s.room('hall', 0.5);
  });
  horn('theremin', 0.152, (s) => {
    const p = [[0, 330], [0.22, 880], [0.6, 860], [0.75, 990], [1, 392]];
    for (const [by, vol] of [[1, 0.16], [2, 0.045], [3, 0.018]]) s.tone(0, 2.1, p.map(([x, f]) => [x, f * by]), { vol, vib: [6.3, 48], attack: 0.12, release: 0.3 });
    s.room('hall', 0.55);
  });
  horn('bagpipes', 0.293, (s) => {
    for (const [f, vol] of [[117, 0.06], [116.6, 0.05], [233, 0.05]]) s.reed(0, 2, [[0, f * 0.86], [0.08, f], [1, f]], { body: 900, honk: 6, bright: 3000, attack: 0.12, release: 0.15, vol });
    [466, 523, 587, 466, 698, 587, 523, 466].forEach((f, i) => {
      s.reed(0.28 + i * 0.2, i > 6 ? 0.32 : 0.195, [[0, f * (i % 2 ? 1.18 : 0.9)], [0.12, f], [1, f]], { body: 1500, honk: 12, bright: 5200, attack: 0.006, release: 0.006, vol: 0.085 });
    });
    s.room('open', 0.25);
  });
  horn('wobble', 0.251, (s) => {
    s.tone(0, 0.35, [[0, 300], [1, 1400]], { wave: 'sawtooth', vol: 0.03, cut: 3000 });
    kick(s, 0.36, 0.5);
    const to = s.box(['drive', 5], ['gain', 0.35]);
    [[0.36, 0.34, 4], [0.7, 0.34, 6], [1.04, 0.34, 3], [1.38, 0.5, 8]].forEach(([at, len, n]) => {
      const cut = run(n * 2 + 1, (i) => [i / (n * 2), i % 2 ? 2600 : 130]);
      for (const off of [-12, 0, 11]) s.tone(at, len, 55, { wave: 'sawtooth', cut, q: 7, off, attack: 0.004, release: 0.02, vol: 0.2, to });
      s.tone(at, len, 41, { vol: 0.2, attack: 0.004, release: 0.02 });
    });
    snare(s, 1.04, 0.35);
  });
  horn('slide', 0.189, (s) => {
    for (const [at, len, p] of [[0, 0.55, [[0, 520], [1, 2050]]], [0.62, 0.7, [[0, 2050], [0.3, 1700], [1, 380]]]]) {
      s.tone(at, len, p, { vol: 0.14, vib: [7, 28], attack: 0.03 });
      s.tone(at, len, p.map(([x, f]) => [x, f * 3]), { vol: 0.012, attack: 0.03 });
      s.air(at, len, p.map(([x, f]) => [x, f * 1.05]), { q: 6, vol: 0.1, attack: 0.02 });
    }
    s.room('room', 0.25);
  });
  horn('jingle', 1.06, (s) => run(9, (i) => {
    const hard = i % 2 ? 0.55 : 1;
    run(6, () => s.ring(i * 0.15 + rnd(0, 0.03), rnd(4300, 7800), 0.035 * hard, [[1, 1, 0.16], [1.37, 0.7, 0.12], [1.83, 0.5, 0.08]]));
    s.air(i * 0.15, 0.06, 8500, { type: 'highpass', shape: 'ring', vol: 0.07 * hard });
  }));

  // ==================== art styles ====================
  horn('clay', 0.514, (s) => { // two hands in wet clay
    for (const [at, len, p, vol] of [[0, 0.2, [[0, 260], [0.5, 900], [1, 420]], 0.5], [0.24, 0.16, [[0, 700], [1, 230]], 0.45], [0.43, 0.24, [[0, 220], [0.8, 1300], [1, 1700]], 0.5]]) {
      s.air(at, len, p, { q: 5, trem: [34, 0.75], shape: [[0.2, 1], [0.8, 0.8], [1, 0]], vol });
      s.tone(at, len, p.map(([x, f]) => [x, f * 0.42]), { vol: 0.12, jit: 60 });
    }
    s.thump(0.02, 130, 60, 0.12, 0.25);
    s.tone(0.66, 0.05, [[0, 380], [1, 1300]], { vol: 0.25, shape: 'ring' }); // and it lets go
  });
  horn('manga', 0.34, (s) => { // taiko
    const don = (at, vol) => {
      s.thump(at, 128, 66, 0.75, vol);
      s.thump(at, 215, 118, 0.3, vol * 0.4);
      s.air(at, 0.05, [[0, 1500], [1, 300]], { type: 'lowpass', shape: 'ring', vol: vol * 0.7 });
    };
    don(0, 0.5);
    don(0.4, 0.38);
    don(0.58, 0.55);
    s.room('hall', 0.4);
  });
  horn('comic', 0.193, (s) => { // a swing, then the punch
    s.air(0, 0.17, [[0, 500], [0.8, 2600], [1, 1800]], { q: 1.6, shape: [[0.8, 1], [1, 0]], vol: 0.3 });
    s.air(0.17, 0.05, 2400, { q: 0.5, shape: 'ring', vol: 0.9 });
    s.thump(0.17, 190, 46, 0.4, 0.7);
    s.air(0.17, 0.3, [[0, 1100], [1, 180]], { type: 'lowpass', shape: 'ring', vol: 0.6 });
    for (const f of [233, 294, 349, 466]) s.brass(0.19, 0.5, [[0, f], [1, f * 0.94]], { attack: 0.01, bright: 10, release: 0.3, vol: 0.07 });
    s.room('room', 0.5);
  });
  horn('aero', 0.216, (s) => { // glassy, wide and pleased with itself
    [[0, 587], [0.17, 740], [0.34, 1109], [0.55, 988]].forEach(([at, f]) => {
      s.ring(at, f, 0.12, [[1, 1, 2.2], [2, 0.35, 1.4], [3.01, 0.12, 0.8], [5.02, 0.06, 0.4]], { attack: 0.004 });
    });
    for (const f of [147, 220, 294, 370, 554]) for (const off of [-6, 7]) s.tone(0.1, 2, f, { wave: 'triangle', cut: [[0, 500], [0.4, 2600], [1, 600]], attack: 0.5, release: 1, off, vol: 0.022 });
    s.room('hall', 0.9);
  });
  horn('leaded', 0.459, (s) => { // a tower bell
    for (const [at, f] of [[0, 262], [0.75, 220], [1.5, 175]]) {
      s.ring(at, f, 0.13, BELL);
      s.air(at, 0.03, 1900, { shape: 'ring', vol: 0.12 });
    }
    s.room('hall', 0.6);
  });
  horn('paper', 0.221, (s) => {
    run(16, (i) => s.air(i * 0.016 + rnd(0, 0.012), rnd(0.006, 0.02), rnd(2500, 7500), { q: 1.4, shape: 'ring', vol: rnd(0.1, 0.4) })); // crumple
    s.air(0.33, 0.05, 1500, { q: 0.4, shape: 'ring', vol: 1.2 });
    s.thump(0.33, 320, 90, 0.09, 0.6);
    run(26, (i) => s.air(0.4 + i * 0.024 + rnd(0, 0.02), 0.012, rnd(4000, 9000), { q: 2, shape: 'ring', vol: 0.12 * (1 - i / 30) })); // confetti comes down
    s.room('room', 0.35);
  });
  horn('pop', 0.969, (s) => { // a cork, and what it was keeping in
    s.tone(0, 0.07, [[0, 340], [1, 900]], { shape: 'ring', vol: 0.6 });
    s.air(0, 0.025, 1300, { q: 0.7, shape: 'ring', vol: 0.9 });
    s.air(0.04, 0.5, 6500, { type: 'highpass', shape: 'ring', vol: 0.07 });
    s.room('room', 0.4);
  });

  // ==================== big moments ====================
  horn('twinkle', 0.329, (s) => {
    [2093, 2637, 3136, 4186, 3136, 4186].forEach((f, i) => s.ring(i * 0.075, f, 0.07, TINE));
    sparkle(s, 0.3, 14, 0.05, 0.03, 3200);
    s.room('hall', 0.6);
  });
  horn('spell', 0.274, (s) => {
    s.air(0, 0.7, [[0, 400], [1, 5200]], { q: 2.5, shape: [[0.9, 1], [1, 0]], vol: 0.16 });
    [1047, 1175, 1319, 1480, 1661, 1865, 2093, 2349].forEach((f, i) => s.ring(i * 0.075, f, 0.07, TINE));
    for (const f of [659, 988, 1319, 1976]) s.tone(0.62, 1.5, f, { shape: 'ring', vol: 0.05, vib: [5, 14] });
    s.thump(0.62, 110, 50, 0.5, 0.2);
    sparkle(s, 0.65, 26, 0.045, 0.045);
    s.room('hall', 0.8);
  });
  horn('transform', 0.265, (s) => {
    [523, 659, 784, 1047, 880, 1047, 1175, 1319].forEach((f, i) => {
      const at = [0, 0.1, 0.2, 0.3, 0.46, 0.56, 0.66, 0.8][i];
      s.brass(at, i > 6 ? 1 : 0.13, f / 2, { bright: 8, attack: 0.015, release: i > 6 ? 0.5 : 0.04, vol: 0.09 });
      s.ring(at, f * 2, 0.04, TINE);
    });
    for (const f of [262, 330, 392]) s.brass(0.8, 1.1, f, { attack: 0.03, release: 0.5, vol: 0.07 });
    singers(s, 0.8, 1.2, [659, 784], { vol: 0.05 });
    cymbal(s, 0.8, 1.3, 0.09);
    sparkle(s, 0.85, 22, 0.04, 0.03, 3000);
    s.room('hall', 0.5);
  });
  horn('attackname', 0.161, (s) => {
    s.throat(0, 0.8, [[0, 170], [0.5, 260], [1, 390]], { v: [[0, 'uh'], [0.5, 'a'], [1, 'a']], grit: 0.6, breath: 0.08, size: 0.95, shape: [[0.1, 0.6], [0.95, 1], [1, 0]], vol: 0.36 });
    s.air(0, 0.8, [[0, 200], [1, 3800]], { q: 1.8, shape: [[0.95, 1], [1, 0]], vol: 0.22 });
    s.tone(0, 0.8, [[0, 90], [1, 420]], { wave: 'sawtooth', cut: [[0, 300], [1, 3500]], q: 3, shape: [[0.95, 1], [1, 0]], vol: 0.06, trem: [22, 0.6] });
    boom(s, 0.84, 1.5, 0.7);
    s.air(0.84, 0.2, 2200, { q: 0.5, shape: 'ring', vol: 0.6 });
    s.room('hall', 0.5);
  });
  horn('storm', 0.236, (s) => {
    for (const [at, vol] of [[0, 1], [0.05, 0.6], [0.11, 0.9], [0.19, 0.4]]) s.air(at, 0.13, [[0, 5200], [1, 900]], { q: 0.4, shape: 'ring', vol: vol * 0.5 }); // right overhead
    s.clip(0.05, 'thunder', { vol: 0.9, rate: rnd(0.85, 1) });
    s.thump(0.02, 80, 28, 1.8, 0.4);
    s.room('open', 0.3);
  }, 'thunder');
  horn('gameshow', 0.47, (s) => {
    run(12, (i) => s.ring(i * 0.05, 1976, 0.06, SMALLBELL));
    for (const f of [262, 330, 392, 523, 784]) s.brass(0.66, 1.1, f, { attack: 0.02, release: 0.35, bright: 7, vol: 0.065 });
    cymbal(s, 0.66, 1.2, 0.08);
    crowd(s, 0.75, 1.7, 0.09);
    s.room('hall', 0.25);
  });
})();
