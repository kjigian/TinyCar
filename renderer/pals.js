// The friends list. Two people add each other once, while they share a convoy, and swap a private address and
// a password for each other. From then on each app waits at its own address and knocks on the others', so
// friends can see who's around and drive over without typing a code.
class Pals {
  constructor({ onChange, onArrive, onHost, onGo, onBest, onMail, onGot }) {
    Object.assign(this, { onChange, onArrive, onHost, onGo, onBest, onMail, onGot });
    this.posted = new Map(); // mail id -> when we last tried to hand it over
    this.list = []; // { id, name, address, theirs, mine }: `theirs` is the password I show them, `mine` the one they show me
    this.me = null; // { id, name, address, code, n, visible, server }
    this.peer = null;
    this.links = new Map(); // id -> the open connections to that friend
    this.seen = new Map(); // id -> what they last said about themselves
    this.asked = new Map(); // in this convoy: id -> the password I offered them
    this.offers = new Map(); // and what they offered me
    this.knocked = new Map(); // id -> when we last tried them
    this.wanting = null;
    this.retryAt = 0;
    this.timer = setInterval(() => this.tick(), 5000);
  }

  // Everything it needs to know, whenever any of it changes.
  update(me, list) {
    const moved = !this.me || ['address', 'visible'].some((k) => this.me[k] !== me[k]);
    const said = this.me && ['name', 'code', 'n', 'hop', 'race'].some((k) => this.me[k] !== me[k]);
    this.me = me;
    const gone = this.list.filter((f) => !list.some((x) => x.id === f.id));
    const added = list.filter((f) => !this.list.some((x) => x.id === f.id));
    this.list = list;
    for (const f of gone) this.hangUp(f.id);
    if (moved || !this.wanted) this.stop();
    if (this.wanted && !this.peer) this.start();
    else for (const f of added) this.knock(f);
    if (said) this.tellAll();
  }

  get wanted() {
    return !!(this.me && this.me.visible && this.list.length);
  }

  // ---------- being reachable ----------
  start() {
    if (Date.now() < this.retryAt) return;
    this.retryAt = Date.now() + 25000; // if this doesn't work out
    const peer = new Peer(`tinycar-f1-${this.me.address}`, this.me.server ? { ...this.me.server, debug: 0 } : { debug: 0 });
    this.peer = peer;
    peer.on('open', () => peer === this.peer && this.list.forEach((f) => this.knock(f)));
    peer.on('connection', (conn) => peer === this.peer && this.greet(conn, null));
    peer.on('error', () => {}); // a friend who's away, or no internet; tick() sorts it out
  }

  stop() {
    for (const id of [...this.links.keys()]) this.hangUp(id);
    if (this.peer) this.peer.destroy();
    this.peer = null;
    this.retryAt = 0;
  }

  tick() {
    if (!this.wanted) return;
    if (!this.peer || this.peer.destroyed) return this.start();
    const now = Date.now();
    if (this.peer.disconnected && now > this.retryAt) {
      this.retryAt = now + 15000;
      this.peer.reconnect();
    }
    for (const [id, conns] of this.links) {
      for (const conn of conns) {
        if (now - conn.lastHeard > 40000) conn.close();
        else if (now - (conn.lastPing || 0) > 12000) {
          conn.lastPing = now;
          conn.send({ t: 'ping' });
        }
        if (!conn.open) this.lost(id, conn);
      }
    }
    // Whoever turns up later knocks on us, so this is only for when that went wrong.
    for (const f of this.list) if (!this.links.has(f.id) && now - (this.knocked.get(f.id) || 0) > 180000) this.knock(f);
    return undefined;
  }

  knock(friend) {
    if (!this.peer || !this.peer.open || this.links.has(friend.id)) return;
    this.knocked.set(friend.id, Date.now());
    const conn = this.peer.connect(`tinycar-f1-${friend.address}`, { reliable: true, serialization: 'json' });
    if (conn) this.greet(conn, friend);
  }

  // Both ends say who they are and show the password the other one gave them. Anyone else gets hung up on.
  greet(conn, friend) {
    let known = null;
    let budget = 20;
    const refill = setInterval(() => (budget = 20), 1000);
    const late = setTimeout(() => !known && conn.close(), 20000);
    const hello = (f) => conn.send({ t: 'hello', id: this.me.id, key: f.theirs });
    conn.lastHeard = Date.now();
    conn.on('open', () => friend && hello(friend));
    conn.on('close', () => {
      clearInterval(refill);
      clearTimeout(late);
      if (known) this.lost(known, conn);
    });
    conn.on('error', () => conn.close());
    conn.on('data', (raw) => {
      if (budget-- <= 0 || !raw || typeof raw !== 'object') return undefined;
      conn.lastHeard = Date.now();
      if (!known) {
        const f = raw.t === 'hello' && this.list.find((x) => x.id === raw.id && x.mine === raw.key);
        if (!f || (friend && f.id !== friend.id)) return conn.close();
        known = f.id;
        if (!friend) hello(f);
        const fresh = !this.links.has(known);
        if (fresh) this.links.set(known, new Set());
        this.links.get(known).add(conn);
        conn.send(this.status());
        if (fresh && !friend) this.onArrive(f);
        return this.onChange();
      }
      return this.heard(known, raw);
    });
  }

  lost(id, conn) {
    const conns = this.links.get(id);
    if (!conns || !conns.delete(conn) || conns.size) return;
    this.links.delete(id);
    this.seen.delete(id);
    this.onChange();
  }

  hangUp(id) {
    const conns = this.links.get(id);
    this.links.delete(id);
    this.seen.delete(id);
    if (conns) for (const conn of conns) conn.close();
  }

  // Hands over anything waiting for a friend who's here. It's theirs once they say so.
  deliver(outbox) {
    const now = Date.now();
    for (const { to, ...mail } of outbox) {
      if (now - (this.posted.get(mail.id) || 0) < 15000) continue;
      if (this.tell(to, { t: 'mail', mail })) this.posted.set(mail.id, now);
    }
  }

  // ---------- what friends tell each other ----------
  status() {
    return { t: 'status', name: this.me.name, code: this.me.code, n: this.me.n, hop: this.me.hop, race: this.me.race };
  }

  tell(id, msg) {
    const conn = [...(this.links.get(id) || [])].filter((c) => c.open).pop();
    if (conn) conn.send(msg);
    return !!conn;
  }

  tellAll() {
    for (const id of this.links.keys()) this.tell(id, this.status());
  }

  heard(id, raw) {
    if (raw.t === 'status') {
      const code = Items.cleanCode(raw.code);
      this.seen.set(id, { name: Items.cleanName(raw.name) || 'FROG', code: code.length === 6 ? code : null, n: Number.isInteger(raw.n) ? clamp(raw.n, 1, Convoy.MAX) : 1 });
      if (this.wanting && this.wanting.id === id && code.length === 6) this.go(code);
      const n = (x) => (Number.isInteger(x) && x > 0 ? x : 0);
      if (n(raw.hop) || n(raw.race)) this.onBest(id, { name: raw.name, hop: n(raw.hop), race: n(raw.race) });
      this.onChange();
    } else if (raw.t === 'mail') {
      if (raw.mail && typeof raw.mail === 'object') this.onMail(id, raw.mail);
    } else if (raw.t === 'got') {
      if (typeof raw.id === 'string') this.onGot(id, raw.id);
    } else if (raw.t === 'host') {
      // They want to join, and there's nothing here to join yet. If we both asked at once, one of us starts it.
      const both = this.wanting && this.wanting.id === id && Date.now() < this.wanting.until;
      if (this.me.code) this.tell(id, this.status());
      else if (!both || this.me.id < id) {
        this.wanting = null;
        this.onHost();
      }
    }
  }

  go(code) {
    const { until } = this.wanting || { until: Infinity };
    this.wanting = null;
    if (Date.now() < until) this.onGo(code);
  }

  join(id) {
    const now = this.seen.get(id);
    if (!now) return;
    this.wanting = { id, until: Date.now() + 15000 };
    if (now.code) this.go(now.code);
    else this.tell(id, { t: 'host' });
  }

  // ---------- adding each other, over the convoy ----------
  static secret() {
    return Array.from(crypto.getRandomValues(new Uint8Array(24)), (n) => 'abcdefghijklmnopqrstuvwxyz234567'[n % 32]).join('');
  }

  static isSecret(s) {
    return typeof s === 'string' && /^[a-z0-9]{16,40}$/.test(s);
  }

  // Each returns the message to send. When both sides have offered, `made` is called with the new friend.
  offer(id, back = false) {
    const old = this.list.find((f) => f.id === id);
    if (!this.asked.has(id)) this.asked.set(id, old ? old.mine : Pals.secret());
    return { t: 'friend', to: id, address: this.me.address, key: this.asked.get(id), back };
  }

  offered(id, msg) {
    this.offers.set(id, msg);
    // Someone already on the list who had to add us again: just answer.
    const answer = !msg.back && !this.asked.has(id) && this.list.some((f) => f.id === id);
    return answer ? this.offer(id, true) : null;
  }

  settle(id, name) {
    const theirs = this.offers.get(id);
    if (!theirs || !this.asked.has(id)) return null;
    this.offers.delete(id);
    const friend = { id, name, address: theirs.address, theirs: theirs.key, mine: this.asked.get(id) };
    this.asked.delete(id);
    return friend;
  }

  // For the garage and the menu.
  report() {
    return {
      list: this.list.map(({ id, name }) => ({ id, name, online: this.links.has(id), ...this.seen.get(id) })),
      asked: [...this.asked.keys()],
      offers: [...this.offers.keys()],
    };
  }
}
