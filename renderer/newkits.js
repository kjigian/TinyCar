// The matching parts for the newest five collections. Same rules as kits.js.
(() => {
  const { STYLES, baked, lay } = Styles;
  const { P, oval, ink, inside, hash, TAU, at } = Styles.tools;
  const pace = Sprites.pace;

  STYLES.scribe.kit = {
    tall: 16, icon: [5, 1.5],
    topper(g, s, k) {
      // He has a sword. It is a carrot.
      const { rabbit, cut, ill, line } = Styles.scribe;
      const w = Math.floor(pace(s, 6, 12)); const up = Math.abs(Math.sin(w * 0.9)) * (0.3 + s.speed * 2);
      at(g, -9, -18 - up, () => lay(g, cut('kitrabbit', 20, 20, k, (c) => rabbit(c, 9, 16, { flip: -1, arm: (q) => { ill(q, 'M-3.4 -4.4L-0.6 -4.4V-1C-0.6 0.4 -2 1 -2 1C-2 1 -3.4 0.4 -3.4 -1Z', '#2447a0', 0.3); line(q, 'M-2 -4V0.6M-3.2 -2.4H-0.8', 0.3, '#ffe98a'); } }), 0.45)));
      at(g, 2.4, -5 - up, () => { g.rotate(-0.5 + Math.sin(w * 1.1) * 0.5 - s.speed * 0.3); g.translate(-3, -3); lay(g, cut('kitcarrot', 14, 6, k, (c) => { ill(c, 'M4 1.4C3 3 3 4 4 4.8L13 3Z', '#e07a2a', 0.35); line(c, 'M6 2.2L6.4 3.4M8.4 2.6L8.8 3.6', 0.24); line(c, 'M4 2.4L0.4 1M4 3.4L0.6 4.4M4 3L0 3', 0.55, '#4f8a3c'); }, 0.4)); });
    },
    trail: { gap: 11, life: 2.6, drop: (k, n) => baked(`kit.paw.${n % 4}`, 9, 5, k, (c) => { const y = n % 2 ? 1 : 3; const a = 0.55 + hash(n % 4, 3) * 0.35; const pad = (color, more) => { c.fillStyle = color; for (const [x, dy, r, r2] of [[3.6, 0, 1.35, 1], [5.5, -1, 0.5, 0.62], [5.9, -0.1, 0.5, 0.62], [5.4, 0.9, 0.5, 0.62], [4.4, -1.5, 0.5, 0.55]]) c.fill(oval(x, y + dy, r + more, r2 + more)); }; pad('#efdfb6', 0.5); c.globalAlpha = a; pad('#2c1a12', 0); }) },
    horn(c) {
      const { leaf, ill, line, gold } = Styles.scribe;
      leaf(c, (g) => { gold(g, 'M1 6.6H17C20 6.4 22 4.4 24.4 2V15C22 12.8 20 10.4 17 10.2H1Z', 0.45, [0, 0, 20]); for (const x of [5, 10, 15]) line(g, `M${x} 6.8V10`, 0.4); const d = 'M4 10H15V17L12.4 15.4L9.6 17.6L6.8 15.4L4 17Z'; ill(g, d, '#c8341f', 0.45); ill(g, 'M7.4 14.6C7 11.4 12 11.4 11.6 14.6L10.6 13.8L9.5 15L8.4 13.8Z', '#f7edd2', 0.25); }, 0.5);
    },
  };

  STYLES.sign.kit = {
    tall: 14, icon: [4, 1.7],
    topper(g, s, k) {
      const { cut, board, tube, words, dying, RED, PINK, MINT, BLUE } = Styles.sign;
      at(g, -13, -14, () => lay(g, cut('kitvacancy', 26, 14, k, (c) => { board(c, 'M9 11V14M17 11V14', 0.5); board(c, 'M2 1.6H24V11H2Z', 1); tube(c, 'M2 1.6H24V11H2Z', BLUE, 1, 0.6); words(c, 'VACANCY', 13, 8.4, 3.3, PINK, { w: 0.5, squash: 0.8 }); words(c, 'NO', 13, 4, 2.6, RED, { w: 0.45, on: () => 0 }); })));
      const no = Math.sin(s.time * 0.9) > 0.1; if (no && !dying(s.time, 4)) words(g, 'NO', 0, -10, 2.6, RED, { w: 0.45 }); void MINT;
    },
    trail: { gap: 10, life: 1.7, drop: (k, n) => baked(`kit.signarrow.${n % 4}`, 8, 6, k, (c) => { const { board, tube, PINK, BLUE, YELLOW, MINT } = Styles.sign; const d = 'M1 3H6.4M4.4 1.2L6.6 3L4.4 4.8'; board(c, d, 0.8); tube(c, d, [PINK, BLUE, YELLOW, MINT][n % 4], 1, 0.62); }) },
    horn(c) { const { board, tube, YELLOW, RED, BLUE } = Styles.sign; board(c, 'M2 3H24V15H2Z', 1.2); tube(c, 'M2 3H24V15H2Z', BLUE, 1, 0.6); tube(c, 'M13.6 4.6L9.6 9.6H13L11.4 13.4L16.4 8H13Z', YELLOW, 1, 0.8); tube(c, 'M5 6.4V11.6M21 6.4V11.6', RED, 1, 0.7); },
  };

  STYLES.studs.kit = {
    tall: 15, icon: [6, 1.6],
    topper(g, s, k) {
      const { cut, piece } = Styles.studs;
      const w = Math.sin(pace(s, 3, 9)) * (0.07 + s.speed * 0.12);
      at(g, -2.4, -2, () => piece(g, 3, '#7a5230', { u: 1.6, h: 2 }));
      g.rotate(w);
      at(g, 0, 0, () => { for (let i = 0; i < 4; i++) at(g, -0.8, -3.6 - i * 1.6, () => piece(g, 1, i % 2 ? '#43a53b' : '#1f7a34', { u: 1.6, studs: false })); at(g, 0.8, -5.2, () => piece(g, 2, '#43a53b', { u: 1.5, h: 1, kind: 'slope' })); });
      at(g, 0, -11, () => { g.rotate(w * 1.4 + Math.floor(s.time * 1.5) * 0.0); g.translate(-5, -5); lay(g, cut('kitflower', 10, 10, k, (c) => { c.translate(5, 5); for (let i = 0; i < 5; i++) { c.save(); c.rotate((i / 5) * TAU); c.translate(-1.6, -4.7); piece(c, 1, i % 2 ? '#ff6a9a' : '#f29ac0', { u: 3.2, h: 3.2, kind: 'round', studs: false }); c.restore(); } c.fillStyle = '#c79a10'; c.fill(oval(0, 0.1, 1.9)); c.fillStyle = '#f5c518'; c.fill(oval(0, 0, 1.6)); ink(c, oval(0, 0, 1.7), 0.24, '#7a5a08'); c.fillStyle = '#ffe58a'; c.fill(oval(-0.3, -0.4, 0.7)); })); });
    },
    trail: { gap: 9, life: 2.6, drop: (k, n) => baked(`kit.loose.${n % 7}`, 8, 4, k, (c) => { const { piece } = Styles.studs; at(c, 0.6, 1.4, () => { c.rotate([0, 0.12, -0.08, 0, 0.3, 0, -0.2][n % 7]); piece(c, [2, 1, 3, 2, 1, 2, 1][n % 7], ['#d42a22', '#f5c518', '#1f6fd0', '#43a53b', '#f58220', '#f2f2ee', '#7a4ab8'][n % 7], { u: 2 }); }); }) },
    horn(c) {
      // The scene of the crime.
      const { piece } = Styles.studs;
      const foot = P('M11 1.4C15 -0.4 19 1.6 19 5C19 9 16.4 10.6 12 11C7 11.6 3 11 2.4 8.4C2 6 6 4 11 1.4Z'); ink(c, foot, 0.8, '#8a4a34'); c.fillStyle = '#f0b890'; c.fill(foot); for (const [x, y, r] of [[4, 5.6, 1.5], [6.4, 4, 1.1], [8.4, 2.6, 1], [10.2, 1.4, 0.9]]) { ink(c, oval(x, y, r), 0.6, '#8a4a34'); c.fillStyle = '#f0b890'; c.fill(oval(x, y, r)); }
      at(c, 8.6, 12.6, () => piece(c, 2, '#d42a22', { u: 4 })); for (const d of ['M20 11L23 9.4M20.6 13.4L24.4 13.4M5.6 12.6L2.6 13.6M6.4 15L3.8 17']) { ink(c, P(d), 1.5, '#5a3a08'); ink(c, P(d), 0.85, '#ffd23f'); }
    },
  };

  STYLES.ascii.kit = {
    tall: 13, icon: [7, 1.5],
    topper(g, s, k) {
      const { cut, glass, say, put, INKS, GLASS } = Styles.ascii;
      at(g, -9, -13, () => lay(g, cut('kitscreen', 18, 13, k, (c) => { const b = P('M1.6 0H16.4Q18 0 18 1.6V9.4Q18 11 16.4 11H1.6Q0 11 0 9.4V1.6Q0 0 1.6 0Z'); ink(c, P('M5 13H13M9 11V13'), 2.2, '#4a4434'); ink(c, P('M5 12.6H13M9 11V12.6'), 1.3, '#cfc4a0'); ink(c, b, 0.8, '#4a4434'); c.fillStyle = '#d8ccA8'.toLowerCase(); c.fill(b); glass(c, P('M2.4 1.6H15.6V8.8H2.4Z'), GLASS, '#2a4a38'); c.fillStyle = '#ff5a4a'; c.fill(oval(15.4, 9.9, 0.42)); say(c, 'C:\\>', 3, 2.1, INKS.g, 0.8); })));
      const n = Math.floor(s.time * 1.6) % 8; const text = 'HOP?'.slice(0, Math.max(0, n - 2)); say(g, text, -6, -7.8, INKS.y, 0.8); if (Math.floor(s.time * 3.2) % 2) { g.fillStyle = INKS.g; g.fillRect(-5.8 + text.length * 1.5, -7.6, 1.2, 2); } void put;
    },
    trail: { gap: 6.4, life: 1.8, high: 9, vy: -7, drop: (k, n) => baked(`kit.code.${n % 12}`, 4, 5, k, (c) => { const { put, GLASS, INKS, FONT } = Styles.ascii; const ch = '01{};=<>#&*?'[n % 12]; c.font = `700 4px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 1.5; c.strokeStyle = GLASS; c.strokeText(ch, 2, 2.5); put(c, ch, 2, 2.5, n % 4 ? INKS.g : INKS.w, 1.2); }) },
    horn(c) { const { INKS } = Styles.ascii; const b = P('M1 3H25V15H1Z'); ink(c, b, 0.8, '#4a4434'); c.fillStyle = '#d8cca8'; c.fill(b); c.fillStyle = '#1a1c1a'; c.fillRect(3, 7, 20, 2.6); c.fillRect(9, 5.6, 8, 5.4); c.fillStyle = '#2f55c0'; c.fillRect(5, 7.4, 16, 1.4); c.fillStyle = INKS.g; c.fill(oval(5, 12.4, 0.9)); c.fillStyle = 'rgba(77, 255, 136, 0.35)'; c.fill(oval(5, 12.4, 1.9)); ink(c, P('M17 12.4H22'), 1, '#8a8068'); for (const d of ['M26.6 6l1.6 -1', 'M27 9H29', 'M26.6 12l1.6 1']) ink(c, P(d), 0.8, '#ffc23a'); },
  };

  STYLES.frozen.kit = {
    tall: 14, icon: [5, 1.5],
    topper(g, s, k) {
      const { cut, ice, etch, drips, glints } = Styles.frozen;
      g.rotate(Math.sin(pace(s, 3, 9)) * (0.02 + s.speed * 0.05));
      at(g, -9, -14.4, () => { lay(g, cut('kitswan', 18, 15, k, (c) => { ice(c, 'M3 13H15L16 15H2Z', { chisel: 0.2, rim: 0.3 }); ice(c, 'M1 9C2 6.6 5 5.4 8 6.4C10 7 11.4 6 11.6 4C11.8 0.4 16 -0.4 17 2.2L18.6 3.6L16 4C14.4 3 13.8 4.4 14 6.4C15 10 12 13.4 8 13.4C4 13.4 1.6 12 1 9Z', { cell: 3, chisel: 0.7, rim: 0.32, clear: 0.95 }); etch(c, 'M3 9.6Q6 7.4 9 9T12 9.4', 0.3); c.fillStyle = '#16405e'; c.fill(oval(15.4, 2.2, 0.4)); })); drips(g, s, [[4, 10, 13.4], [11, 11, 13.4]], 14.8, 1); glints(g, s, [[13, 1], [4, 6.6]]); });
    },
    trail: { gap: 12, life: 2.8, drop: (k, n) => baked(`kit.puddle.${n % 4}`, 11, 4, k, (c) => { const w = 2.8 + (n % 4) * 0.6; c.fillStyle = 'rgba(38, 104, 156, 0.8)'; c.fill(oval(5.5, 3, w + 0.35, 1.15)); c.fillStyle = '#a8dcf4'; c.fill(oval(5.5, 2.9, w, 0.85)); c.fillStyle = 'rgba(255, 255, 255, 0.9)'; c.fill(oval(4.4, 2.6, w * 0.4, 0.24)); if (n % 2) Styles.frozen.ice(c, `M${6 + (n % 3)} 0.8L${8.4 + (n % 3)} 1L${8 + (n % 3)} 3L${5.8 + (n % 3)} 2.9Z`, { chisel: 0.3, rim: 0.22 }); }) },
    horn(c) { const { ice, etch } = Styles.frozen; ice(c, 'M1 4L12 1L25 3L24 14L14 17L2 14.6Z', { cell: 6, chisel: 0.5 }); const d = 'M13 1L11.4 5L14.4 8L10.6 11.4L13 17M11.4 5L6 6.4L3 5M14.4 8L20 7L24 9M10.6 11.4L6 13.6'; ink(c, P(d), 1.1, '#1e5482'); ink(c, P(d), 0.45, '#ffffff'); void etch; },
  };
  void inside;
})();
