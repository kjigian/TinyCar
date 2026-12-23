// Every sound is made on the spot with oscillators, so there are no audio files.
const Sound = (() => {
  let ctx = null;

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

  const HORNS = {
    'horn.beep': (o) => {
      for (const [at, len] of [[0, 0.1], [0.14, 0.2]]) for (const f of [415, 523]) note(at, len, f, f, o);
    },
    'horn.quack': (o) => note(0, 0.16, 620, 300, { ...o, type: 'sawtooth' }),
    'horn.clown': (o) => {
      for (const at of [0, 0.22]) {
        note(at, 0.09, 300, 420, { ...o, type: 'sawtooth' });
        note(at + 0.09, 0.08, 260, 190, { ...o, type: 'sawtooth' });
      }
    },
    'horn.train': (o) => {
      for (const f of [277, 330, 415, 494]) note(0, 0.9, f, f * 0.985, { ...o, type: 'sawtooth', vol: 0.022 });
    },
    'horn.trombone': (o) => {
      [311, 294, 277].forEach((f, i) => note(i * 0.28, 0.25, f, f * 0.97, { ...o, type: 'sawtooth' }));
      note(0.84, 0.8, 262, 220, { ...o, type: 'sawtooth' });
    },
    'horn.laser': (o) => {
      for (const at of [0, 0.12]) note(at, 0.11, 1700, 180, o);
    },
  };

  Object.assign(HORNS, {
    'horn.cow': (o) => {
      note(0, 0.18, 150, 185, { ...o, type: 'sawtooth', vol: 0.045 });
      note(0.17, 0.5, 185, 120, { ...o, type: 'sawtooth', vol: 0.045 });
    },
    'horn.bell': (o) => {
      for (const at of [0, 0.09, 0.28, 0.37]) note(at, 0.12, 2100, 2080, { ...o, type: 'triangle', vol: 0.05 });
    },
    'horn.robot': (o) => [440, 880, 330, 660, 990].forEach((f, i) => note(i * 0.08, 0.07, f, f, o)),
    'horn.whale': (o) => {
      note(0, 0.9, 180, 420, { ...o, type: 'sine', vol: 0.09 });
      note(0.85, 1.1, 420, 130, { ...o, type: 'sine', vol: 0.09 });
    },
    'horn.giant': (o) => {
      for (const f of [98, 147, 196]) note(0, 1.3, f, f * 0.94, { ...o, type: 'sawtooth', vol: 0.05 });
    },
    'horn.choir': (o) => {
      for (const f of [262, 330, 392, 523, 659]) note(0, 1.8, f, f * 1.003, { ...o, type: 'triangle', vol: 0.03 });
    },
  });

  // One sound per signature move.
  const MOVES = {
    'body.banana': (o) => [0, 0.25, 0.5, 0.75].forEach((t) => note(t, 0.2, 300, 700, { ...o, type: 'sine', vol: 0.06 })),
    'body.ufo': (o) => [0, 0.4, 0.8, 1.2, 1.6].forEach((t) => note(t, 0.38, 500, t % 0.8 ? 760 : 340, { ...o, type: 'sine', vol: 0.05 })),
    'body.dragon': (o) => {
      note(0, 0.5, 90, 190, { ...o, type: 'sawtooth', vol: 0.06 });
      note(0.45, 0.9, 190, 60, { ...o, type: 'sawtooth', vol: 0.06 });
      for (let i = 0; i < 9; i++) note(2.2 + i * 0.22, 0.26, 70 + (i % 3) * 25, 45, { ...o, type: 'sawtooth', vol: 0.06 });
      note(4.8, 1.2, 130, 60, { ...o, type: 'sawtooth', vol: 0.04 });
    },
    'wheels.phoenix': (o) => {
      note(0, 1, 80, 300, { ...o, type: 'sawtooth', vol: 0.04 });
      note(1.1, 0.5, 900, 1700, { ...o, type: 'triangle', vol: 0.05 });
      note(1.6, 0.8, 1700, 700, { ...o, type: 'triangle', vol: 0.05 });
      note(3.3, 0.4, 900, 1800, { ...o, type: 'triangle', vol: 0.05 });
      note(4, 1, 1800, 200, { ...o, type: 'triangle', vol: 0.05 });
      note(5, 0.9, 160, 35, { ...o, type: 'sawtooth', vol: 0.08 });
    },
    'topper.kraken': (o) => {
      note(0, 1.6, 60, 160, { ...o, type: 'sine', vol: 0.1 });
      [147, 156, 147, 156, 185, 175].forEach((f, i) => note(1.6 + i * 0.5, 0.45, f, f, { ...o, type: 'sawtooth', vol: 0.04 }));
      note(5, 0.8, 300, 1100, { ...o, type: 'triangle', vol: 0.05 });
      note(5.9, 0.7, 500, 60, { ...o, type: 'sawtooth', vol: 0.05 });
    },
    'horn.giant': (o) => {
      [1, 1.35, 1.7].forEach((t) => note(t, 0.25, 55, 40, { ...o, type: 'sawtooth', vol: 0.09 }));
      note(4.2, 0.25, 500, 1500, { ...o, type: 'sine', vol: 0.07 });
      note(4.85, 0.25, 110, 240, { ...o, type: 'sawtooth', vol: 0.09 });
      note(5.15, 0.6, 240, 90, { ...o, type: 'sawtooth', vol: 0.09 });
    },
    'wheels.hover': (o) => note(0, 1.3, 200, 900, { ...o, type: 'triangle', vol: 0.05 }),
    'wheels.planets': (o) => [392, 494, 587, 740, 880, 740, 587].forEach((f, i) => note(i * 0.3, 0.5, f, f, { ...o, type: 'sine', vol: 0.045 })),
    'topper.disco': (o) => {
      for (let i = 0; i < 10; i++) {
        note(i * 0.27, 0.1, 130, 50, { ...o, type: 'sine', vol: 0.12 });
        note(i * 0.27 + 0.135, 0.1, [330, 392, 440, 392][i % 4], [330, 392, 440, 392][i % 4], o);
      }
    },
    'topper.crown': (o) => [[0, 392], [0.15, 392], [0.3, 392], [0.45, 523], [0.8, 392], [1, 523]].forEach(([t, f]) => note(t, 0.2, f, f, { ...o, type: 'sawtooth' })),
    'exhaust.rocket': (o) => {
      note(0, 0.6, 60, 90, { ...o, type: 'sawtooth', vol: 0.05 });
      note(0.6, 1, 90, 700, { ...o, type: 'sawtooth', vol: 0.05 });
    },
    'exhaust.blackhole': (o) => {
      note(0, 2.8, 420, 30, { ...o, type: 'sine', vol: 0.1 });
      note(0, 2.8, 424, 32, { ...o, type: 'triangle', vol: 0.05 });
      note(3.4, 1.4, 200, 30, { ...o, type: 'sawtooth', vol: 0.09 });
      [1047, 1319, 1568, 2093].forEach((f, i) => note(3.6 + i * 0.16, 0.7, f, f, { ...o, type: 'sine', vol: 0.035 }));
    },
    'horn.choir': (o) => {
      for (const f of [523, 659, 784]) note(0.3, 2.4, f, f * 1.004, { ...o, type: 'triangle', vol: 0.025 });
    },
    'body.claysnail': (o) => {
      note(0.4, 0.55, 700, 180, { ...o, type: 'sine', vol: 0.05 });
      note(0.98, 0.25, 160, 50, { ...o, type: 'triangle', vol: 0.12 });
      note(2.34, 0.5, 200, 900, { ...o, type: 'sine', vol: 0.08 });
    },
    'body.caped': (o) => {
      [330, 330, 330, 440].forEach((f, i) => note(0.2 + i * 0.16, i === 3 ? 0.5 : 0.12, f, f, { ...o, type: 'sawtooth' }));
      note(1.5, 0.85, 250, 900, { ...o, type: 'triangle', vol: 0.05 });
      note(2.4, 0.4, 180, 45, { ...o, type: 'sawtooth', vol: 0.09 });
      [523, 659, 784].forEach((f) => note(3.5, 0.8, f, f, { ...o, type: 'sawtooth', vol: 0.025 }));
    },
    'body.bust': (o) => [[0, 196], [0.5, 247], [1, 294], [1.5, 392], [1.5, 494], [1.5, 587]].forEach(([t, f]) => note(t, t < 1.5 ? 0.6 : 2, f, f, { ...o, type: 'triangle', vol: 0.045 })),
    'body.pod': (o) => {
      [659, 988, 784, 1175].forEach((f, i) => note(0.3 + i * 0.28, 0.7, f, f, { ...o, type: 'sine', vol: 0.05 }));
      note(3.1, 0.1, 1400, 300, { ...o, type: 'sine', vol: 0.1 });
    },
    'body.mecha': (o) => {
      [0, 0.2, 0.4, 0.6, 0.8].forEach((t, i) => note(t, 0.14, 120 + i * 40, 90 + i * 40, o));
      note(1, 0.7, 90, 260, { ...o, type: 'sawtooth', vol: 0.06 });
      note(3.2, 0.7, 200, 1500, { ...o, type: 'sawtooth', vol: 0.045 });
      note(3.92, 1.5, 1100, 70, { ...o, type: 'sawtooth', vol: 0.08 });
      note(5.4, 1.2, 90, 30, { ...o, type: 'sawtooth', vol: 0.1 });
    },
    'body.fishbowl': (o) => {
      [[0, 392], [0.35, 587], [0.7, 784], [1.05, 988], [1.8, 880], [2.2, 784], [2.6, 1175], [3.4, 988], [4.2, 784], [5, 1175], [5.8, 1568]].forEach(([t, f]) => {
        note(t, 1.4, f, f * 1.002, { ...o, type: 'sine', vol: 0.045 });
        note(t, 1.4, f / 2, f / 2, { ...o, type: 'triangle', vol: 0.02 });
      });
    },
    'body.dino': (o) => {
      [0.1, 0.25, 0.4, 0.55, 0.7].forEach((t, i) => note(t, 0.14, 200 + i * 60, 300 + i * 80, { ...o, type: 'triangle', vol: 0.05 }));
      note(1.1, 0.9, 130, 60, { ...o, type: 'sawtooth', vol: 0.09 });
      note(1.12, 0.8, 190, 80, { ...o, type: 'square', vol: 0.03 });
      note(2.5, 2, 45, 70, { ...o, type: 'sawtooth', vol: 0.06 });
      note(3.5, 1.1, 1500, 160, { ...o, type: 'sine', vol: 0.05 });
      note(4.6, 0.35, 140, 38, { ...o, type: 'triangle', vol: 0.14 });
      [5.2, 5.55, 5.9, 6.25, 6.6].forEach((t, i) => note(t, 0.16, 260 + i * 50, 520 + i * 80, { ...o, type: 'sine', vol: 0.07 }));
      note(7, 0.5, 240, 900, { ...o, type: 'sine', vol: 0.08 });
    },
    'body.kaiju': (o) => {
      note(0.6, 0.6, 80, 300, { ...o, type: 'sawtooth', vol: 0.05 });
      [1.7, 2.3, 2.9].forEach((t) => note(t, 0.35, 95, 32, { ...o, type: 'triangle', vol: 0.15 }));
      note(3.5, 1.4, 340, 70, { ...o, type: 'sawtooth', vol: 0.08 });
      note(3.52, 1.3, 255, 60, { ...o, type: 'square', vol: 0.035 });
      note(5.6, 0.4, 500, 1000, { ...o, type: 'sine', vol: 0.06 });
    },
    'body.rocket': (o) => {
      [1, 1.42, 1.84].forEach((t) => note(t, 0.14, 660, 660, { ...o, type: 'square', vol: 0.04 }));
      note(2.25, 1.1, 70, 520, { ...o, type: 'sawtooth', vol: 0.07 });
      for (let i = 0; i < 9; i++) note(3.1 + i * 0.2, 0.2, i % 2 ? 620 : 880, i % 2 ? 880 : 620, { ...o, type: 'sine', vol: 0.04 }); // theremin, on a budget
      note(5.2, 0.75, 1700, 200, { ...o, type: 'sine', vol: 0.06 });
      note(5.95, 1.1, 110, 28, { ...o, type: 'sawtooth', vol: 0.12 });
      [523, 659, 784, 1047].forEach((f, i) => note(8.4 + i * 0.07, 0.4, f, f, { ...o, type: 'sawtooth', vol: 0.03 }));
    },
    'body.pegasus': (o) => {
      [0.3, 0.6, 0.85, 1.05, 1.2, 1.32].forEach((t, i) => note(t, 0.05, 1900 - i * 90, 400, { ...o, type: 'square', vol: 0.03 }));
      [[1.5, 262], [2.1, 330], [2.7, 392], [3.3, 523], [4.1, 440], [4.7, 523], [5.3, 659], [6.1, 587], [6.7, 523], [7.3, 392], [7.9, 523]].forEach(([t, f]) => {
        note(t, 1.1, f, f * 1.002, { ...o, type: 'triangle', vol: 0.05 });
        note(t, 1.1, f * 1.5, f * 1.5, { ...o, type: 'sine', vol: 0.022 });
      });
    },
    'body.player': (o) => {
      const tune = [392, 494, 587, 494, 440, 523, 659, 523, 349, 440, 523, 440, 392];
      for (let i = 0; i < 12; i++) {
        note(0.5 + i * 0.5, 0.12, 130, 45, { ...o, type: 'sine', vol: 0.13 });
        note(0.75 + i * 0.5, 0.04, 5200, 4000, { ...o, type: 'square', vol: 0.012 });
        note(0.5 + i * 0.5, 0.28, tune[i], tune[i], { ...o, type: 'square', vol: 0.025 });
        note(0.75 + i * 0.5, 0.2, tune[i] * 1.5, tune[i] * 1.5, { ...o, type: 'triangle', vol: 0.03 });
      }
    },
    'trail.rainbow': (o) => [523, 587, 659, 784, 880, 1047].forEach((f, i) => note(i * 0.13, 0.22, f, f, { ...o, type: 'triangle', vol: 0.05 })),
    'trail.lightning': (o) => {
      note(0.35, 0.08, 2400, 100, { ...o, type: 'sawtooth', vol: 0.06 });
      note(0.45, 0.8, 90, 40, { ...o, type: 'sawtooth', vol: 0.07 });
    },
    'trail.echo': (o) => {
      for (let i = 0; i < 18; i++) note(0.4 + i * 0.25, 0.06, i % 2 ? 1300 : 1700, i % 2 ? 1300 : 1700, { ...o, type: 'square', vol: 0.02 });
      for (let i = 0; i < 6; i++) note(0.8 + i * 0.65, 0.5, 200 + i * 60, 700 + i * 90, { ...o, type: 'sine', vol: 0.05 });
      note(5.5, 0.8, 1047, 1050, { ...o, type: 'triangle', vol: 0.07 });
    },
  };

  const WORDS = {
    'horn.beep': 'BEEP!', 'horn.quack': 'QUACK!', 'horn.clown': 'HONK!', 'horn.train': 'CHOO!',
    'horn.trombone': 'WOMP WOMP', 'horn.laser': 'PEW!',
    'horn.cow': 'MOO', 'horn.bell': 'RING RING!', 'horn.robot': 'BEEP BOOP', 'horn.whale': 'WOOOOO', 'horn.choir': 'AAAAH', 'horn.giant': 'BWAAAAMP',
  };

  function play(make, volume = 1) {
    ctx = ctx || new AudioContext();
    ctx.resume();
    const out = ctx.createGain();
    out.gain.value = volume;
    out.connect(ctx.destination);
    make({ out });
  }

  return {
    word: (id) => WORDS[id] || 'BEEP!',
    horn: (id, volume) => play(HORNS[id] || HORNS['horn.beep'], volume),
    quack: (at = 0) => play((o) => note(at, 0.13, 760, 420, { ...o, type: 'sawtooth' })),
    move: (id, volume) => MOVES[id] && play(MOVES[id], volume),
    rumble: (seconds) => play((o) => note(0, seconds, 70, 240, { ...o, type: 'sawtooth', vol: 0.03 })),
    fanfare: (legendary) => play((o) => {
      const tune = legendary ? [523, 659, 784, 1047, 784, 1047, 1319, 1568] : [523, 659, 784, 1047];
      tune.forEach((f, i) => {
        const long = i === tune.length - 1;
        note(i * 0.12, long ? 0.9 : 0.13, f, f, o);
        note(i * 0.12, long ? 0.9 : 0.13, f / 2, f / 2, { ...o, type: 'triangle', vol: 0.05 });
      });
    }),
    prize: () => play((o) => [523, 659, 784, 1047].forEach((f, i) => note(i * 0.08, 0.12, f, f, o))),
    tick: (high) => play((o) => note(0, high ? 0.35 : 0.1, high ? 880 : 440, high ? 880 : 440, o)),
    shift: (good) => play((o) => note(0, 0.12, good ? 500 : 180, good ? 1000 : 120, o)),
  };
})();
