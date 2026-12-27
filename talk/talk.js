// The talk window. Click an emote or type a line; it shows up over your car, here and on friends' screens.
(() => {
  const $ = (id) => document.getElementById(id);
  const { EMOTES, has, cleanText } = EmoteList;
  let shown = [];
  let built = '';

  function pictures() {
    const time = performance.now() / 1000;
    for (const { id, canvas } of shown) {
      const g = canvas.getContext('2d');
      g.clearRect(0, 0, 15, 14);
      g.drawImage(Emotes.art(id, time), 0, 0);
    }
  }

  talk.onState(({ emotes, log, friends, pinned }) => {
    $('pin').setAttribute('aria-pressed', !!pinned);
    const mine = Object.keys(EMOTES).filter((id) => has(emotes, id));
    if (mine.join() !== built) {
      built = mine.join();
      shown = [];
      $('emotes').replaceChildren(...mine.map((id) => {
        const b = document.createElement('button');
        const canvas = Object.assign(document.createElement('canvas'), { width: 15, height: 14 });
        b.append(canvas);
        b.className = 'key';
        b.title = EMOTES[id].name;
        b.setAttribute('aria-label', EMOTES[id].name);
        b.addEventListener('click', () => talk.emote(id));
        shown.push({ id, canvas });
        return b;
      }));
      pictures();
    }
    const lines = log.map(({ name, text }) => {
      const li = document.createElement('li');
      const who = document.createElement('b');
      who.textContent = `${name}: `;
      li.append(who, text);
      return li;
    });
    if (!lines.length) {
      const li = document.createElement('li');
      li.className = 'quiet';
      li.textContent = friends ? 'Nobody has said anything yet.' : "You're on your own, so only you will see this. Start a convoy from the menu to talk to friends.";
      lines.push(li);
    }
    $('log').replaceChildren(...lines);
    $('log').scrollTop = $('log').scrollHeight;
  });

  $('text').addEventListener('input', () => ($('send').disabled = !cleanText($('text').value)));
  $('form').addEventListener('submit', (e) => {
    e.preventDefault();
    const text = cleanText($('text').value);
    if (!text) return;
    talk.say(text);
    $('text').value = '';
    $('send').disabled = true;
  });
  $('pin').addEventListener('click', () => talk.pin($('pin').getAttribute('aria-pressed') !== 'true'));
  $('close').addEventListener('click', () => talk.close());
  window.addEventListener('keydown', (e) => e.key === 'Escape' && talk.close());
  setInterval(() => !document.hidden && pictures(), 100);
  $('text').focus();
  talk.ready();
})();
