// How every horn sounds. Each is built to match the thing it comes from; most animals are real (see recordings.js); the ones that come from a game, a robot or
// an early 3D menu are plain beeps on purpose. The number evens out how loud they are.
(() => {
  const horn = (id, loud, make, uses) => Sound.addHorn(`horn.${id}`, loud, make, uses);
  const { rnd, run, BELL, SMALLBELL, CHIME, WOOD, TINE, cymbal, kick, snare, clap, crowd, singers, power, boom, sparkle } = Band;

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
  horn('cat', 0.146, (s) => {
    s.clip(0, 'meow', { rate: rnd(0.96, 1.08) });
  }, 'meow');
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
  horn('ribbit', 0.174, (s) => {
    for (const at of [0, 0.55, 1.1]) s.clip(at, 'croak');
  }, 'croak');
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
  horn('elephant', 0.164, (s) => {
    s.clip(0, 'elephant');
    s.clip(0.8, 'elephant', { rate: 0.94 });
    s.room('open', 0.3);
  }, 'elephant');
  horn('monkey', 0.187, (s) => {
    const k = rnd(0.95, 1.06);
    run(3, (i) => s.throat(i * 0.21, 0.13, [[0, 330 * k], [0.5, 440 * k], [1, 350 * k]], { v: 'u', size: 1.2, breath: 0.12, attack: 0.02, vol: 0.32 }));
    run(4, (i) => {
      s.throat(0.68 + i * 0.17, 0.11, [[0, 620 * k], [0.4, (960 + i * 50) * k], [1, 700 * k]], { v: 'a', size: 1.3, grit: 0.4, breath: 0.12, attack: 0.01, sharp: 6, vol: 0.34 });
      s.air(0.68 + i * 0.17 + 0.11, 0.05, 1900, { q: 1, vol: 0.06 }); // a gulp of air between shouts
    });
  });
  horn('lion', 0.13, (s) => {
    s.clip(0, 'lion');
    s.room('open', 0.3);
  }, 'lion');
  horn('howl', 0.0923, (s) => {
    s.clip(0, 'wolf');
    s.room('open', 0.5);
  }, 'wolf');

  // ==================== people ====================
  horn('sneeze', 0.144, (s) => {
    s.clip(0, 'sneeze');
    s.room('room', 0.25);
  }, 'sneeze');
  horn('burp', 0.363, (s) => {
    s.clip(0, 'burp');
  }, 'burp');
  horn('hiccup', 0.224, (s) => {
    for (const at of [0, 0.7]) {
      s.throat(at, 0.11, [[0, 300], [0.7, 720], [1, 760]], { v: [[0, 'i'], [1, 'uh']], breath: 0.08, attack: 0.008, release: 0.006, vol: 0.4, size: 1.1 });
      s.thump(at + 0.105, 180, 90, 0.05, 0.16); // the throat snaps shut
    }
  });
  horn('snore', 0.267, (s) => {
    s.clip(0, 'snore');
  }, 'snore');
  horn('opera', 0.121, (s) => {
    s.clip(0, 'soprano');
  }, 'soprano');
  horn('highnote', 0.108, (s) => {
    s.clip(0, 'soprano', { rate: 1.2 });
    s.clip(2.75, 'shatter', { vol: 0.7 }); // there goes the window
  }, ['soprano', 'shatter']);
  horn('yodel', 0.19, (s) => {
    s.clip(0, 'yodel');
  }, 'yodel');
  horn('choir', 0.0985, (s) => {
    s.clip(0, 'angels');
    s.room('hall', 0.4);
  }, 'angels');
  horn('carol', 0.164, (s) => {
    s.clip(0, 'carolers');
  }, 'carolers');
  horn('hoho', 0.159, (s) => {
    s.clip(0, 'santa');
    s.room('room', 0.25);
  }, 'santa');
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
  horn('clap', 0.368, (s) => {
    s.clip(0, 'applause');
  }, 'applause');
  horn('beatbox', 0.197, (s) => {
    for (const at of [0, 0.62, 0.78, 1.24]) s.clip(at, 'mouthkick');
    for (const at of [0.155, 0.465, 0.93, 1.085]) s.clip(at, 'mouthhat', { vol: 0.6 });
    for (const at of [0.31, 0.93]) s.clip(at, 'mouthsnare', { vol: 0.9 });
    s.clip(1.4, 'mouthopen', { vol: 0.7 });
    s.room('room', 0.2);
  }, ['mouthkick', 'mouthhat', 'mouthsnare', 'mouthopen']);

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
  horn('felt', 0.572, (s) => { // a big metal zip, up and back down again
    for (const [at, len, a, b] of [[0, 0.36, 700, 3100], [0.46, 0.27, 2900, 800]]) {
      const n = Math.round(len * 115);
      run(n, (i) => s.air(at + (i / n) * len, 0.007, a * (b / a) ** (i / n) * rnd(0.94, 1.06), { q: 5, shape: 'ring', vol: 0.75 * (0.5 + 0.5 * Math.sin((i / n) * Math.PI)) }));
      s.air(at, len, [[0, a * 1.4], [1, b * 1.4]], { q: 1.4, shape: [[0.2, 1], [0.9, 0.8], [1, 0]], vol: 0.13 });
      s.ring(at + len, 2500, 0.05, [[1, 1, 0.07], [2.3, 0.5, 0.05]]); // the tab hits the end
    }
    s.room('room', 0.25);
  });
  horn('toon', 0.0487, (s) => { // ah, OO, gah: a motor against a tin plate, coming out of a brass bell
    const bell = s.box(['highpass', 420], ['peaking', 1150, 2.2, 13], ['peaking', 2500, 2.4, 11], ['drive', 5], ['highpass', 300], ['lowpass', 6200], ['gain', 0.45]);
    const say = [[0, 120], [0.07, 330], [0.22, 350], [0.28, 460], [0.34, 585], [0.66, 590], [0.74, 440], [0.86, 320], [1, 130]];
    const loud = [[0.05, 0.7], [0.22, 0.6], [0.32, 1], [0.66, 1], [0.76, 0.5], [0.88, 0.55], [1, 0]];
    s.tone(0, 1.08, say, { wave: 'sawtooth', jit: 16, trem: [say.map(([x, f]) => [x, f / 11]), 0.28], shape: loud, vol: 0.4, to: bell }); // eleven teeth, one of them short
    s.tone(0, 1.08, say.map(([x, f]) => [x, f * 2.01]), { wave: 'square', jit: 20, shape: loud, vol: 0.13, to: bell });
    s.air(0, 1.08, say.map(([x, f]) => [x, f * 7]), { q: 0.8, trem: [say.map(([x, f]) => [x, f / 5.5]), 0.8], shape: loud, vol: 0.14, to: bell });
    s.room('room', 0.2);
  });
  horn('chalk', 0.25, (s) => { // skips twice, then finds the note. Kept short, for everyone's sake
    const k = rnd(0.94, 1.06);
    for (const at of [0, 0.09]) { s.air(at, 0.05, 3000, { q: 1, shape: 'ring', vol: 0.5 }); s.thump(at, 420, 210, 0.04, 0.35); }
    s.air(0.17, 0.42, [[0, 2600], [1, 3900]], { q: 0.9, trem: [31, 0.6], shape: [[0.1, 1], [0.8, 0.7], [1, 0]], vol: 0.22 });
    for (const [by, vol] of [[1, 0.13], [1.52, 0.035], [2, 0.03]]) s.tone(0.22, 0.34, [[0, 1500 * k * by], [0.2, 1840 * k * by], [0.7, 2060 * k * by], [1, 1700 * k * by]], { vol, vib: [38, 45], trem: [31, 0.5], shape: [[0.12, 1], [0.75, 0.8], [1, 0]] });
    s.thump(0.6, 380, 180, 0.05, 0.4);
    s.room('room', 0.35);
  });
  horn('foil', 0.171, (s) => { // a thumb, dragged down it
    const k = rnd(0.94, 1.06);
    const skin = s.box(['highpass', 380], ['peaking', 1300, 2.5, 9], ['peaking', 3000, 3, 6], ['lowpass', 6500], ['gain', 0.6]);
    for (const [at, len, a, b, c] of [[0, 0.16, 640, 900, 700], [0.22, 0.42, 760, 1250, 560]]) {
      s.tone(at, len, [[0, a * k], [0.4, b * k], [0.75, b * k * 0.92], [1, c * k]], { wave: 'sawtooth', trem: [[[0, 46], [1, 88]], 0.85], jit: 30, shape: [[0.1, 1], [0.8, 0.8], [1, 0]], vol: 0.3, to: skin });
      s.tone(at, len, [[0, a * 0.5 * k], [0.4, b * 0.5 * k], [1, c * 0.5 * k]], { wave: 'square', trem: [[[0, 46], [1, 88]], 0.85], shape: [[0.1, 1], [0.8, 0.8], [1, 0]], vol: 0.12, to: skin });
    }
    run(14, (i) => s.air(0.02 + i * 0.045, 0.012, rnd(3500, 8500), { q: 1.5, shape: 'ring', vol: rnd(0.1, 0.35) })); // it crackles, being foil
    s.thump(0.7, 330, 170, 0.12, 0.5); s.ring(0.7, 240, 0.12, [[1, 1, 0.16], [2.1, 0.5, 0.1], [3.4, 0.25, 0.06]]);
    s.room('room', 0.2);
  });
  horn('print', 0.227, (s) => { // tok. tok. tok-tok-tok-tok, and the curtain goes up
    const k = rnd(0.97, 1.03);
    [0, 0.42, 0.72, 0.92, 1.05, 1.14, 1.21, 1.27].forEach((at, i) => {
      const loud = i < 2 ? 1 : 0.5 + i * 0.06;
      s.ring(at, 1180 * k * rnd(0.99, 1.01), 0.34 * loud, [[1, 1, 0.09], [2.42, 0.55, 0.045], [4.1, 0.25, 0.025]]);
      s.air(at, 0.008, 2600, { q: 0.9, shape: 'ring', vol: 0.7 * loud });
      s.thump(at, 620, 430, 0.03, 0.3 * loud);
    });
    s.room('hall', 0.4);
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

  // ==================== from the arcade ====================
  horn('mash', 0.459, (s) => { // two thumbs, no plan
    run(17, (i) => {
      const at = i * 0.066 + rnd(-0.012, 0.012);
      s.air(at, 0.016, rnd(2300, 3900), { q: 1.4, shape: 'ring', vol: rnd(0.2, 0.34) });
      s.thump(at, rnd(260, 360), 150, 0.035, 0.13);
      s.air(at + 0.032, 0.01, 4600, { q: 2, shape: 'ring', vol: 0.09 });
    });
    s.air(1.22, 0.03, 1900, { q: 1, shape: 'ring', vol: 0.5 });
    s.thump(1.22, 220, 90, 0.09, 0.4); // and one last one, hard
    s.room('room', 0.15);
  });
  horn('insertcoin', 0.224, (s) => {
    run(3, (i) => s.ring(i * 0.075, 3100 + i * 260, 0.05, [[1, 1, 0.12], [1.62, 0.7, 0.09], [2.4, 0.4, 0.05]])); // rattles down the chute
    s.air(0.27, 0.04, 900, { shape: 'ring', vol: 0.3 });
    s.thump(0.27, 170, 75, 0.12, 0.35);
    s.ring(0.29, 640, 0.05, [[1, 1, 0.2], [2.3, 0.5, 0.12]]);
    for (const [at, f] of [[0.44, 988], [0.53, 1319]]) {
      s.ring(at, f, 0.13, TINE);
      s.note(at, at > 0.5 ? 0.42 : 0.09, f, f, { vol: 0.02 });
    }
    s.room('room', 0.25);
  });
  horn('jump', 0.358, (s) => {
    s.note(0, 0.05, 300, 340, { vol: 0.03 });
    s.tone(0.02, 0.34, [[0, 260], [0.75, 980], [1, 1120]], { wave: 'triangle', shape: [[0.05, 1], [0.6, 0.7], [1, 0]], vol: 0.18 });
    s.note(0.02, 0.28, 262, 1050, { vol: 0.02 });
    s.air(0.02, 0.26, [[0, 700], [1, 3000]], { q: 1.4, vol: 0.05, release: 0.1 });
    s.thump(0.62, 190, 70, 0.1, 0.3); // and lands
    s.air(0.62, 0.05, 700, { shape: 'ring', vol: 0.14 });
  });
  horn('wrong', 0.153, (s) => {
    const to = s.box(['drive', 4], ['peaking', 700, 1.5, 8], ['lowpass', 2600], ['gain', 0.5]);
    for (const [at, len] of [[0, 0.17], [0.24, 0.62]]) {
      for (const f of [116, 123, 233]) s.tone(at, len, f, { wave: 'sawtooth', vol: 0.12, attack: 0.004, release: 0.02, to });
      s.tone(at, len, 58, { wave: 'square', vol: 0.06, release: 0.02, to });
    }
    s.room('room', 0.25);
  });
  horn('gameover', 0.607, (s) => {
    [[0, 392, 0.2], [0.24, 370, 0.2], [0.48, 349, 0.2], [0.72, 330, 0.95]].forEach(([at, f, len], i) => {
      s.note(at, len, f, i > 2 ? f * 0.94 : f, { vol: 0.03 });
      s.brass(at, len, i > 2 ? [[0, f], [0.4, f], [1, f * 0.86]] : f, { bright: 4, attack: 0.02, release: 0.08, vol: 0.11, vib: i > 2 ? [6, 55, 0.15] : undefined });
      s.tone(at, len, f / 4, { wave: 'triangle', vol: 0.12 });
    });
    s.thump(1.75, 110, 40, 0.4, 0.4);
    s.room('room', 0.3);
  });
  horn('countdown', 0.253, (s) => {
    run(3, (i) => {
      s.tone(i * 0.36, 0.13, 523, { wave: 'triangle', vol: 0.16, release: 0.05 });
      s.note(i * 0.36, 0.12, 523, 523, { vol: 0.018 });
      s.thump(i * 0.36, 150, 80, 0.07, 0.16);
    });
    for (const f of [1046.5, 1318.5, 1568]) s.tone(1.08, 0.6, f, { wave: 'triangle', shape: [[0.02, 1], [0.6, 0.7], [1, 0]], vol: 0.09 });
    s.note(1.08, 0.5, 1046, 1046, { vol: 0.02 });
    snare(s, 1.08, 0.18);
    cymbal(s, 1.08, 0.9, 0.05);
    s.room('hall', 0.15);
  });
  horn('bossmusic', 0.256, (s) => { // the door just locked behind you
    for (const [at, f, len] of [[0, 73.4, 0.24], [0.28, 73.4, 0.24], [0.56, 73.4, 0.24], [0.84, 87.3, 0.5], [1.4, 69.3, 1.1]]) {
      for (const by of [1, 2, 3]) s.brass(at, len, f * by, { bright: 6, attack: 0.02, release: 0.09, vol: 0.12 / by ** 0.5 });
      s.pluck(at, f, 0.5, { vol: 0.35, bright: 0.6 });
      kick(s, at, 0.4);
    }
    singers(s, 0.84, 0.5, [349, 440], { vol: 0.07, attack: 0.04 });
    singers(s, 1.4, 1.15, [277, 349, 415], { vol: 0.08, attack: 0.05 });
    s.ring(1.4, 98, 0.1, BELL);
    s.room('hall', 0.5);
  });
  horn('lowhealth', 0.373, (s) => {
    run(4, (i) => {
      const at = i * 0.42;
      s.tone(at, 0.09, 880, { wave: 'triangle', vol: 0.12, release: 0.02 });
      s.tone(at + 0.1, 0.09, 698, { wave: 'triangle', vol: 0.12, release: 0.02 });
      s.note(at, 0.09, 880, 880, { vol: 0.014 });
      s.note(at + 0.1, 0.09, 698, 698, { vol: 0.014 });
      s.thump(at, 78, 42, 0.15, 0.55); // and a heartbeat under it
      s.thump(at + 0.17, 68, 38, 0.15, 0.35);
    });
  });
  horn('achievement', 0.179, (s) => {
    s.air(0, 0.24, [[0, 500], [1, 4200]], { q: 1.2, shape: [[0.8, 1], [1, 0]], vol: 0.09 });
    s.thump(0.22, 140, 60, 0.2, 0.3);
    [523, 784, 1047, 1568].forEach((f, i) => s.ring(0.22 + i * 0.055, f, 0.12, CHIME));
    for (const f of [262, 392, 523, 659]) s.tone(0.24, 1.3, f, { shape: [[0.15, 1], [0.5, 0.6], [1, 0]], vol: 0.04 });
    sparkle(s, 0.5, 9, 0.05, 0.03, 3200);
    s.room('hall', 0.35);
  });
  horn('lobby', 0.276, (s) => { // you are number four in the queue
    const B = 0.17;
    [[0, 659], [1.5, 784], [3, 740], [4.5, 587], [6, 659], [7.5, 494], [9, 523], [10.5, 587], [12, 659]].forEach(([at, f]) => {
      s.ring(at * B, f, 0.16, WOOD);
      s.ring(at * B, f, 0.05, TINE);
    });
    for (const [at, f] of [[0, 131], [3, 196], [6, 147], [9, 98], [12, 131]]) s.pluck(at * B, f, 0.45, { vol: 0.3, bright: 0.2 });
    for (const [at, fs] of [[0, [330, 392, 494]], [4.5, [294, 349, 440]], [9, [294, 349, 494]], [12, [330, 392, 494]]]) for (const f of fs) s.tone(at * B, at === 12 ? 0.8 : 0.5, f, { wave: 'triangle', shape: [[0.05, 1], [1, 0]], trem: [5, 0.3], vol: 0.03 });
    run(13, (i) => s.air(i * B, 0.05, 7500, { type: 'highpass', shape: 'ring', vol: i % 2 ? 0.05 : 0.025 }));
    s.room('room', 0.3);
  });

  // ==================== from the dungeon ====================
  horn('diceroll', 0.386, (s) => {
    const knock = (at, vol) => {
      s.air(at, 0.018, rnd(1700, 3300), { q: 1.8, shape: 'ring', vol });
      s.ring(at, rnd(750, 1150), vol * 0.4, [[1, 1, 0.05], [2.6, 0.5, 0.03]]);
      s.thump(at, 210, 130, 0.045, vol * 0.5);
    };
    run(9, (i) => knock(i * 0.055 + rnd(0, 0.02), 0.16)); // shaken in a hand
    let at = 0.68;
    for (let i = 0; i < 9; i++) { // then let go
      knock(at, 0.5 * 0.86 ** i);
      at += 0.12 * 0.84 ** i + rnd(0, 0.03);
    }
    s.room('room', 0.3);
  });
  horn('creak', 0.0483, (s) => {
    s.clip(0, 'creak', { vol: 0.9, rate: rnd(0.9, 1) });
    // a dry hinge: it sticks and lets go, faster and faster
    let at = 0.1;
    for (let i = 0; i < 46; i++) {
      const x = i / 46;
      s.ring(at, 420 + 520 * Math.sin(x * 2.6) + rnd(-25, 25), 1.1 * rnd(0.6, 1), [[1, 1, 0.045], [2.1, 0.8, 0.035], [3.3, 0.7, 0.03], [5.2, 0.4, 0.02]]);
      at += 0.052 - 0.034 * Math.sin(x * 3) + rnd(0, 0.006);
    }
    s.clip(at + 0.1, 'door', { vol: 1.2, rate: rnd(0.78, 0.88) });
    s.room('hall', 0.25);
  }, ['creak', 'door']);
  horn('swords', 0.336, (s) => {
    s.clip(0, 'sword', { vol: 0.5, rate: rnd(1, 1.1) }); // out of the sheath first
    [[0.42, 1750], [0.66, 2150], [1, 1530]].forEach(([at, f], i) => {
      s.air(at, 0.02, 5200, { shape: 'ring', vol: 0.4 });
      s.thump(at, 320, 160, 0.05, 0.16);
      for (const by of [1, 1.17]) s.ring(at, f * by * rnd(0.98, 1.02), 0.07, [[1, 1, i > 1 ? 1 : 0.35], [1.71, 0.7, 0.5], [2.93, 0.6, 0.4], [4.4, 0.35, 0.2]]);
    });
    s.air(1, 0.3, [[0, 6500], [1, 3500]], { q: 3, shape: 'ring', vol: 0.12 });
    s.room('hall', 0.25);
  }, 'sword');
  horn('bowshot', 0.208, (s) => {
    let at = 0;
    for (let i = 0; i < 16; i++) { // drawn back
      s.ring(at, rnd(330, 420) + i * 14, 0.05, [[1, 1, 0.03], [2.3, 0.6, 0.02], [4.1, 0.4, 0.015]]);
      at += 0.036 - i * 0.0008;
    }
    s.pluck(0.58, 110, 0.16, { vol: 0.5, bright: 0.8 });
    s.air(0.58, 0.05, 1500, { shape: 'ring', vol: 0.5 });
    s.air(0.6, 0.26, [[0, 5200], [0.5, 2600], [1, 1500]], { q: 1.1, shape: [[0.35, 1], [1, 0.1]], vol: 0.6 });
    s.thump(0.87, 240, 80, 0.12, 0.8);
    s.air(0.87, 0.05, 1000, { shape: 'ring', vol: 0.7 });
    run(9, (i) => s.air(0.92 + i * 0.034, 0.03, 420, { q: 3, shape: 'ring', vol: 0.4 * 0.78 ** i })); // it's still wobbling
    s.room('room', 0.3);
  });
  horn('gulp', 0.298, (s) => {
    s.air(0, 0.03, 900, { q: 3, shape: 'ring', vol: 0.4 });
    s.tone(0, 0.09, [[0, 380], [1, 980]], { shape: 'ring', vol: 0.3 }); // the cork
    run(4, (i) => {
      const at = 0.28 + i * 0.23;
      s.tone(at, 0.13, [[0, 190 + i * 22], [0.45, 330 + i * 30], [1, 150 + i * 20]], { shape: [[0.2, 1], [1, 0]], vol: 0.36 });
      s.tone(at + 0.05, 0.07, [[0, 520 + i * 60], [1, 900 + i * 60]], { shape: 'ring', vol: 0.12 });
      s.air(at, 0.1, 480, { q: 3, shape: 'ring', vol: 0.18 });
    });
    s.throat(1.36, 0.5, [[0, 170], [0.2, 190], [1, 105]], { v: [[0, 'a'], [1, 'uh']], breath: 0.4, attack: 0.03, release: 0.2, vol: 0.24 }); // aah
    s.air(1.36, 0.5, 1500, { q: 0.6, shape: [[0.15, 1], [1, 0]], vol: 0.12 });
  });
  horn('angrygoblin', 0.271, (s) => {
    const G = { size: 1.35, grit: 0.75, tear: 62, breath: 0.05, sharp: 8, jit: 14, attack: 0.008, vol: 0.36 };
    s.throat(0, 0.34, [[0, 130], [0.35, 300], [1, 190]], { ...G, v: [[0, 'er'], [0.35, 'ae'], [1, 'a']], trem: [38, 0.6] });
    run(6, (i) => s.throat(0.42 + i * 0.105, 0.09, [[0, 300 + (i % 2) * 120], [0.5, 380 + (i % 2) * 90], [1, 250]], { ...G, grit: 0.35, v: [['m', 'i', 'a'], ['m', 'a', 'e'], ['u', 'i', 'i'], ['m', 'o', 'a'], ['e', 'ae', 'i'], ['u', 'a', 'uh']][i].map((v, k) => [k / 2, v]), release: 0.02 }));
    s.throat(1.1, 0.6, [[0, 210], [0.25, 470], [0.7, 390], [1, 150]], { ...G, v: [[0, 'uh'], [0.3, 'ae'], [1, 'a']], trem: [34, 0.7], vib: [9, 70] });
    s.room('room', 0.2);
  });
  horn('hurdygurdy', 0.332, (s) => {
    const to = s.box(['peaking', 850, 1.3, 7], ['peaking', 2400, 1.8, 6], ['lowpass', 4600], ['gain', 0.5]);
    for (const [f, vol] of [[98, 0.1], [147, 0.08], [196, 0.06]]) for (const off of [-6, 5]) s.tone(0, 2.1, f, { wave: 'sawtooth', vol, off, attack: 0.12, release: 0.2, trem: [5.7, 0.25], jit: 4, to }); // the crank, going round
    [[0.2, 392, 0.26], [0.48, 440, 0.12], [0.62, 494, 0.24], [0.88, 587, 0.24], [1.14, 523, 0.12], [1.28, 494, 0.12], [1.42, 440, 0.12], [1.56, 392, 0.5]].forEach(([at, f, len]) => {
      for (const off of [-5, 6]) s.tone(at, len, [[0, f * 0.985], [0.1, f], [1, f]], { wave: 'sawtooth', vol: 0.1, off, attack: 0.012, release: 0.03, vib: [6, 14], to });
      s.air(at, 0.03, 2300, { q: 2, shape: 'ring', vol: 0.08 });
    });
    run(8, (i) => s.air(0.2 + i * 0.22, 0.07, 1900, { q: 2, shape: 'ring', vol: 0.09 }));
    s.room('room', 0.35);
  });
  horn('cheers', 0.264, (s) => {
    for (const [at, f, vol] of [[0, 2100, 0.2], [0.012, 2540, 0.16], [0.2, 2320, 0.09]]) {
      s.air(at, 0.01, 6000, { shape: 'ring', vol: vol * 1.5 });
      s.ring(at, f, vol, [[1, 1, 0.4], [1.72, 0.6, 0.3], [2.65, 0.5, 0.25], [4.1, 0.3, 0.12]]);
    }
    s.thump(0, 260, 140, 0.07, 0.2); // full ones
    s.air(0.05, 0.14, 1700, { q: 0.8, shape: 'ring', vol: 0.12 });
    for (const [f, size, off] of [[128, 0.88, 0], [155, 0.96, 0.04], [172, 1, 0.07], [262, 1.16, 0.03]]) s.throat(0.36 + off, 0.62, [[0, f], [0.2, f * 1.45], [0.6, f * 1.3], [1, f * 0.9]], { v: [[0, 'e'], [0.3, 'ae'], [0.75, 'e'], [1, 'i']], size, grit: 0.12, breath: 0.08, jit: 9, sharp: 9, attack: 0.03, release: 0.14, vol: 0.16 }); // heyyy
    crowd(s, 0.75, 0.9, 0.02);
    s.room('room', 0.35);
  });
  horn('rattle', 0.284, (s) => { // every rib gets a turn
    const scale = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568];
    const bone = (at, f, vol) => {
      s.ring(at, f, vol, [[1, 1, 0.13], [2.9, 0.5, 0.05], [5.1, 0.3, 0.03]]);
      s.air(at, 0.012, 2600, { q: 1.5, shape: 'ring', vol: vol * 1.2 });
    };
    scale.forEach((f, i) => bone(i * 0.052, f, 0.2));
    [...scale].reverse().forEach((f, i) => bone(0.52 + i * 0.052, f * 0.94, 0.18));
    run(6, (i) => s.air(1.06 + i * 0.075, 0.018, i % 2 ? 2000 : 2700, { q: 2.5, shape: 'ring', vol: 0.34 })); // teeth
    s.room('hall', 0.25);
  });
  horn('anvil', 0.325, (s) => {
    [[0, 1], [0.42, 0.4], [0.56, 0.3], [0.86, 1]].forEach(([at, k]) => {
      s.air(at, 0.015, 5200, { shape: 'ring', vol: 0.4 * k });
      s.thump(at, 260, 120, 0.05, 0.25 * k);
      s.ring(at, 1240 * (k < 1 ? 1.02 : 1), 0.11 * k, [[1, 1, 1.1], [1.53, 0.5, 0.8], [2.71, 0.7, 0.7], [3.9, 0.4, 0.4], [5.6, 0.25, 0.2]]);
    });
    s.air(1.5, 0.7, [[0, 5200], [1, 2600]], { q: 0.6, shape: [[0.08, 1], [1, 0]], vol: 0.12 }); // into the bucket
    s.room('hall', 0.3);
  });

  // ==================== the newest five collections ====================
  horn('scribe', 0.405, (s) => { // straight, brass, and not quite warmed up
    for (const [at, len, f] of [[0, 0.16, 392], [0.2, 0.12, 392], [0.36, 0.3, 523], [0.72, 0.85, 587]]) {
      s.brass(at, len, [[0, f * 0.94], [0.15, f], [0.8, f], [1, f * (at > 0.6 ? 0.97 : 1)]], { bright: 8, attack: 0.025, release: 0.06, vol: 0.15, vib: at > 0.6 ? [6, 24, 0.3] : undefined });
      s.air(at, 0.05, 1600, { q: 1, shape: 'ring', vol: 0.12 });
    }
    s.throat(0.72, 0.1, [[0, 900], [1, 500]], { v: 'i', grit: 0.6, vol: 0.06 });
    s.room('hall', 0.5);
  });
  horn('sign', 0.368, (s) => {
    const to = s.box(['peaking', 900, 1, 6], ['lowpass', 3600], ['gain', 0.7]);
    for (const [at, len] of [[0, 0.22], [0.3, 0.1], [0.62, 0.75]]) for (const [f, v] of [[120, 0.16], [240, 0.1], [360, 0.07], [720, 0.03]]) s.tone(at, len, f, { wave: 'sawtooth', attack: 0.004, release: 0.012, jit: 8, vol: v, to });
    for (const at of [0, 0.3, 0.47, 0.62, 0.9, 1.1]) { s.air(at, 0.016, 5400, { q: 0.6, shape: 'ring', vol: 0.4 }); s.air(at + 0.04, 0.012, 6800, { shape: 'ring', vol: 0.24 }); }
    s.air(0.47, 0.03, 1700, { shape: 'ring', vol: 0.7 }); s.thump(0.47, 220, 80, 0.08, 0.4); // pop
    s.ring(1.38, 2300, 0.05, [[1, 1, 0.3], [2.7, 0.6, 0.16]]);
    s.room('room', 0.25);
  });
  horn('studs', 0.1, (s) => { // a step, a click, and everybody in the house is awake
    s.thump(0, 150, 85, 0.1, 0.4); s.air(0, 0.05, 500, { type: 'lowpass', shape: 'ring', vol: 0.3 });
    s.air(0.3, 0.014, 3800, { q: 1.4, shape: 'ring', vol: 0.8 }); s.ring(0.3, 1700, 0.2, [[1, 1, 0.05], [1.9, 0.7, 0.03]]);
    s.air(0.36, 0.14, [[0, 900], [1, 2600]], { q: 1, shape: [[0.8, 1], [1, 0]], vol: 0.16 }); // breath in
    s.throat(0.52, 0.72, [[0, 420], [0.18, 880], [0.6, 790], [1, 430]], { v: [[0, 'a'], [0.5, 'a'], [1, 'u']], size: 1.2, grit: 0.4, tear: 80, breath: 0.07, jit: 18, attack: 0.015, release: 0.12, vol: 0.4 });
    run(4, (i) => { s.thump(1.35 + i * 0.17, 170, 95, 0.07, 0.3); s.throat(1.36 + i * 0.17, 0.08, [[0, 520], [1, 400]], { v: 'o', size: 1.2, vol: 0.12 }); }); // hopping
    s.room('room', 0.3);
  });
  horn('ascii', 0.371, (s) => { // eh. eh. eh-eh-eh. chunk.
    const to = s.box(['peaking', 620, 2, 9], ['highpass', 130], ['lowpass', 3000], ['gain', 0.7]);
    s.tone(0, 1.7, 118, { wave: 'sawtooth', cut: 420, attack: 0.1, release: 0.1, vol: 0.05 });
    const step = (at, f, len = 0.045) => { s.tone(at, len, f, { wave: 'square', jit: 12, attack: 0.003, release: 0.008, vol: 0.14, to }); s.air(at, 0.012, 1300, { q: 1.6, shape: 'ring', vol: 0.26 }); };
    for (const [at, f] of [[0, 92], [0.24, 92], [0.48, 110], [0.58, 123], [0.68, 139], [0.78, 156], [0.95, 92], [1.07, 92], [1.19, 185]]) step(at, f, at === 1.19 ? 0.2 : 0.06);
    s.thump(1.6, 170, 80, 0.09, 0.5); s.air(1.6, 0.03, 1500, { shape: 'ring', vol: 0.6 }); s.ring(1.62, 880, 0.06, [[1, 1, 0.2], [2.4, 0.5, 0.1]]);
    s.room('room', 0.2);
  });
  horn('frozen', 0.162, (s) => { // it sings before it goes
    const ping = (at, hi, vol) => { s.tone(at, 0.5, [[0, hi], [0.1, hi * 0.35], [1, hi * 0.09]], { shape: 'ring', vol: vol * 0.5 }); s.air(at, 0.018, 4200, { q: 0.7, shape: 'ring', vol }); s.ring(at, hi * 0.6, vol * 0.12, [[1, 1, 0.5], [2.4, 0.6, 0.3], [4.1, 0.3, 0.15]]); };
    ping(0, 3600, 0.4); ping(0.42, 4400, 0.34); ping(0.6, 3000, 0.5);
    for (let i = 0; i < 16; i++) s.air(0.62 + i * rnd(0.02, 0.035), 0.007, rnd(2600, 7000), { q: 2, shape: 'ring', vol: rnd(0.08, 0.26) });
    s.tone(0.7, 0.75, [[0, 95], [0.6, 135], [1, 70]], { wave: 'sawtooth', cut: 520, jit: 40, shape: [[0.5, 1], [1, 0]], vol: 0.2 }); // the whole pond
    ping(1.4, 5200, 0.7); s.thump(1.4, 140, 48, 0.4, 0.5);
    s.room('hall', 0.55);
  });
})();
