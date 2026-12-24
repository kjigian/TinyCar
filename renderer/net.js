// Convoys. Whoever arrives first with a code hosts it; everyone else connects to them, and the
// host passes messages along. If the host leaves, the others race to become the new host.
//
// PeerJS's free public server only introduces the computers to each other. After that the
// messages go directly between friends (or through a relay when a network blocks that).
class Convoy {
  constructor({ me, server, onChange, onMessage }) {
    this.me = me; // { id, name, look }
    this.server = server || null;
    this.onChange = onChange;
    this.onMessage = onMessage;
    this.code = null;
    this.state = 'off'; // off, connecting, on, offline, full
    this.hosting = false;
    this.people = new Map(); // id -> { id, name, look }
    this.links = new Map(); // host only: id -> connection
    this.run = 0; // bumped on every (re)connect so stale callbacks are ignored
    this.beat = setInterval(() => this.heartbeat(), 3000);
  }

  // ---------- joining ----------
  join(code) {
    this.leave();
    this.code = code;
    this.connect();
  }

  leave() {
    this.code = null;
    this.reset('off');
  }

  reset(state) {
    this.run += 1;
    clearTimeout(this.retryTimer);
    clearTimeout(this.openTimer);
    if (this.peer) this.peer.destroy();
    this.peer = null;
    this.host = null;
    this.hosting = false;
    this.links.clear();
    this.people.clear();
    this.setState(state);
  }

  setState(state) {
    this.state = state;
    this.onChange();
  }

  retry(seconds, state = 'connecting') {
    if (!this.code) return;
    this.reset(state);
    this.retryTimer = setTimeout(() => this.connect(), seconds * 1000);
  }

  options() {
    return this.server ? { ...this.server, debug: 0 } : { debug: 0 };
  }

  connect() {
    this.reset('connecting');
    const run = this.run;
    const live = () => run === this.run;
    const hostId = `tinycar-v1-${this.code}`;
    const peer = new Peer(hostId, this.options());
    this.peer = peer;
    peer.on('open', () => {
      if (!live()) return;
      this.hosting = true;
      this.setState('on');
    });
    peer.on('connection', (conn) => live() && this.welcome(conn, live));
    peer.on('disconnected', () => {
      // The introduction server dropped us; friends already here stay connected.
      if (live() && this.hosting) setTimeout(() => live() && !peer.destroyed && peer.disconnected && peer.reconnect(), 3000);
    });
    peer.on('error', (err) => {
      if (!live()) return;
      if (err.type === 'unavailable-id' && !this.hosting) this.connectAsGuest(hostId);
      else if (!this.hosting) this.retry(15, 'offline');
    });
  }

  connectAsGuest(hostId) {
    this.reset('connecting');
    const run = this.run;
    const live = () => run === this.run;
    const peer = new Peer(this.options());
    this.peer = peer;
    this.openTimer = setTimeout(() => live() && this.retry(1 + Math.random() * 3), 15000);
    peer.on('error', (err) => {
      if (!live() || this.state === 'on') return;
      // The host has just gone: try to take over.
      const gone = err.type === 'peer-unavailable';
      this.retry(gone ? 0.5 + Math.random() * 2 : 15, gone ? 'connecting' : 'offline');
    });
    peer.on('open', () => {
      if (!live()) return;
      const conn = peer.connect(hostId, { reliable: true, serialization: 'json' });
      this.host = conn;
      conn.on('open', () => {
        if (!live()) return;
        conn.lastHeard = Date.now();
        conn.send({ t: 'hi', ...this.me });
      });
      conn.on('data', (raw) => live() && this.fromHost(raw, conn));
      conn.on('close', () => live() && this.state !== 'full' && this.retry(0.5 + Math.random() * 2));
    });
  }

  // ---------- host side ----------
  welcome(conn, live) {
    conn.lastHeard = Date.now();
    let id = null;
    let budget = 60; // messages per second, so one broken client can't flood everyone
    const refill = setInterval(() => (budget = 60), 1000);
    conn.on('close', () => {
      clearInterval(refill);
      if (live() && id && this.links.get(id) === conn) this.drop(id);
    });
    conn.on('data', (raw) => {
      if (!live() || budget-- <= 0) return;
      conn.lastHeard = Date.now();
      if (!id) {
        const who = raw && raw.t === 'hi' && Convoy.cleanPerson(raw);
        if (!who || who.id === this.me.id) return conn.close();
        if (this.links.size >= Convoy.MAX - 1 && !this.links.has(who.id)) {
          conn.send({ t: 'full' });
          return setTimeout(() => conn.close(), 500);
        }
        id = who.id;
        const old = this.links.get(id);
        this.links.set(id, conn);
        if (old) old.close();
        conn.send({ t: 'welcome', people: [this.me, ...this.people.values()].filter((p) => p.id !== id) });
        this.people.set(id, who);
        this.relay({ t: 'join', ...who }, id);
        return this.onChange();
      }
      const msg = Convoy.clean(raw);
      if (!msg) return;
      msg.from = id;
      if (msg.to && msg.to !== this.me.id) {
        const target = this.links.get(msg.to);
        if (target) Convoy.push(target, msg);
        return;
      }
      if (!msg.to) this.relay(msg, id);
      this.receive(msg);
    });
  }

  drop(id) {
    const conn = this.links.get(id);
    this.links.delete(id);
    this.people.delete(id);
    if (conn) conn.close();
    this.relay({ t: 'left', id });
    this.onChange();
  }

  relay(msg, except) {
    for (const [id, conn] of this.links) if (id !== except) Convoy.push(conn, msg);
  }

  // ---------- guest side ----------
  fromHost(raw, conn) {
    conn.lastHeard = Date.now();
    if (!raw || typeof raw !== 'object') return;
    if (raw.t === 'welcome' && Array.isArray(raw.people)) {
      clearTimeout(this.openTimer);
      this.people.clear();
      for (const p of raw.people.slice(0, Convoy.MAX)) {
        const who = Convoy.cleanPerson(p);
        if (who) this.people.set(who.id, who);
      }
      this.setState('on');
    } else if (raw.t === 'join') {
      const who = Convoy.cleanPerson(raw);
      if (who && this.people.size < Convoy.MAX) this.people.set(who.id, who);
      this.onChange();
    } else if (raw.t === 'left') {
      this.people.delete(raw.id);
      this.onChange();
    } else if (raw.t === 'full') {
      this.reset('full');
    } else {
      const msg = Convoy.clean(raw);
      if (!msg) return;
      // The host stamps `from` on everything it passes along, so guests can't pose as each other.
      msg.from = typeof raw.from === 'string' ? raw.from : null;
      this.receive(msg);
    }
  }

  // ---------- both ----------
  receive(msg) {
    const who = this.people.get(msg.from);
    if (!who) return;
    if (msg.t === 'look') {
      who.name = msg.name;
      who.look = msg.look;
      return this.onChange();
    }
    if (msg.t !== 'ping') this.onMessage(msg, who);
  }

  send(msg) {
    if (this.state !== 'on') return false;
    const full = { ...msg, from: this.me.id };
    if (!this.hosting) return Convoy.push(this.host, full);
    if (msg.to) return this.links.has(msg.to) && Convoy.push(this.links.get(msg.to), full);
    this.relay(full);
    return true;
  }

  update(me) {
    this.me = me;
    this.send({ t: 'look', name: me.name, look: me.look });
  }

  heartbeat() {
    if (this.state !== 'on') return;
    this.send({ t: 'ping' });
    const stale = (conn) => Date.now() - conn.lastHeard > 14000;
    if (this.hosting) {
      for (const [id, conn] of this.links) if (stale(conn)) this.drop(id);
    } else if (this.host && stale(this.host)) {
      this.retry(0.5 + Math.random() * 2);
    }
  }

  static push(conn, msg) {
    if (!conn || !conn.open) return false;
    // Skip position updates when a connection is backed up; the next one replaces them.
    if (msg.t === 's' && conn.dataChannel && conn.dataChannel.bufferedAmount > 60000) return false;
    conn.send(msg);
    return true;
  }

  // ---------- nothing from the network is used unchecked ----------
  static cleanPerson(p) {
    if (!p || typeof p !== 'object' || !Convoy.isId(p.id)) return null;
    return { id: p.id, name: Items.cleanName(p.name) || 'FROG', look: Items.cleanLook(p.look) };
  }

  static isId(id) {
    return typeof id === 'string' && /^[a-z0-9]{8,32}$/.test(id);
  }

  static clean(m) {
    if (!m || typeof m !== 'object') return null;
    const num = (n, lo, hi) => (Number.isFinite(n) ? clamp(n, lo, hi) : 0);
    const to = Convoy.isId(m.to) ? { to: m.to } : {};
    switch (m.t) {
      case 'ping':
        return { t: 'ping' };
      case 'look':
        return { t: 'look', name: Items.cleanName(m.name) || 'FROG', look: Items.cleanLook(m.look) };
      case 's':
        return {
          t: 's', u: num(m.u, 0, 1), y: num(m.y, 0, 5000), top: num(m.top, 0, 5000), v: num(m.v, -3, 3), tilt: num(m.tilt, -6, 6),
          held: !!m.held, nap: !!m.nap, cone: !!m.cone, quiet: !!m.quiet, away: !!m.away,
          visit: Convoy.isId(m.visit) ? m.visit : null,
          goo: !!m.goo, tiny: !!m.tiny, tow: Convoy.isId(m.tow) ? m.tow : null,
          hats: Array.isArray(m.hats) ? m.hats.filter(Thief.canTakeId).slice(0, Thief.MOST) : [],
        };
      case 'fx':
        if (m.kind === 'emote') return Object.hasOwn(EmoteList.EMOTES, m.item) ? { t: 'fx', kind: 'emote', item: m.item } : null;
        if (m.kind === 'move' || m.kind === 'found') return Items.isBig(m.item) ? { t: 'fx', kind: m.kind, item: m.item } : null;
        return ['honk', 'backfire', 'slip', 'dodge', 'bonk', 'muddy', 'wiped'].includes(m.kind) ? { t: 'fx', kind: m.kind } : null;
      case 'say': {
        const text = EmoteList.cleanText(m.text);
        return text ? { t: 'say', text } : null;
      }
      case 'poke':
        return to.to && ['bump', 'peel', 'steal', ...Pranks.KINDS].includes(m.kind) ? { t: 'poke', kind: m.kind, ...to } : null;
      case 'best':
        return { t: 'best', hop: Math.floor(num(m.hop, 0, 9999)), race: Math.floor(num(m.race, 0, 60000)), miles: Math.floor(num(m.miles, 0, 1e6)), badges: Math.floor(num(m.badges, 0, History.BADGES.length)) };
      case 'trips':
        return { t: 'trips', list: Trips.clean(m.list) };
      case 'hat':
        if (m.what === 'no') return to.to ? { t: 'hat', what: 'no', ...to } : null;
        return ['gone', 'back'].includes(m.what) && Convoy.isId(m.who) && Thief.canTakeId(m.item) ? { t: 'hat', what: m.what, item: m.item, who: m.who } : null;
      case 'gift':
        return to.to && Object.hasOwn(Items.ITEMS, m.item) && Items.ITEMS[m.item].rarity !== 'starter' && Convoy.isId(m.gift)
          ? { t: 'gift', item: m.item, gift: m.gift, ...to } : null;
      case 'thanks':
        return to.to && Convoy.isId(m.gift) ? { t: 'thanks', gift: m.gift, ...to } : null;
      case 'friend':
        return to.to && Pals.isSecret(m.address) && Pals.isSecret(m.key) ? { t: 'friend', address: m.address, key: m.key, back: !!m.back, ...to } : null;
      case 'race-ask':
      case 'race-in':
        return Convoy.isId(m.race) ? { t: m.t, race: m.race } : null;
      case 'hop-ask':
      case 'hop-in':
      case 'hop-again':
        return Convoy.isId(m.race) ? { t: m.t, race: m.race } : null;
      case 'hop-go':
        return Convoy.isId(m.race) && Array.isArray(m.who)
          ? { t: 'hop-go', race: m.race, who: m.who.filter(Convoy.isId).slice(0, Convoy.MAX), seed: Math.floor(num(m.seed, 0, 2 ** 31)), round: Math.floor(num(m.round, 1, 99999)) } : null;
      case 'hop-at':
        return Convoy.isId(m.race) ? { t: 'hop-at', race: m.race, y: num(m.y, 0, 90), vy: num(m.vy, -900, 400), hold: !!m.hold, score: Math.floor(num(m.score, 0, 9999)), out: !!m.out } : null;
      case 'hop-car':
        return Convoy.isId(m.race) ? { t: 'hop-car', race: m.race, k: Math.floor(num(m.k, 0, 9999)), kind: m.kind === 'fly' ? 'fly' : 'car' } : null;
      case 'race-go':
        return Convoy.isId(m.race) && Array.isArray(m.who)
          ? { t: 'race-go', race: m.race, who: m.who.filter(Convoy.isId).slice(0, Convoy.MAX) } : null;
      case 'race-at':
        return Convoy.isId(m.race) ? { t: 'race-at', race: m.race, p: num(m.p, 0, 1), ms: m.ms ? num(m.ms, 1000, 60000) : 0 } : null;
      default:
        return null;
    }
  }
}
Convoy.MAX = 8;
