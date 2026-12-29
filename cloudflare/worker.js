// ASCII world on Cloudflare. The game page is a static asset (public/index.html). This Worker handles two sockets:
//   /ws     players. The relay passes each player's presence (position, colour, vehicle, last shot) to the others.
//   /brain  the owner's brain (brain/server.mjs), which connects OUT to here with the BRAIN_KEY secret, so nothing on the
//           owner's computer is ever exposed. Players' questions go to it; its answers and city events come back.
// With no BRAIN_KEY secret set, /brain is closed. Message formats: docs/PROTOCOL.md
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === '/ws' || u.pathname === '/brain') {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('Expected a WebSocket', { status: 426 });
      if (u.pathname === '/brain' && !(await keyOk(req, env))) return new Response('Forbidden', { status: 403 });
      return env.WORLD.get(env.WORLD.idFromName('main')).fetch(req);
    }
    return new Response('Not found', { status: 404 });
  },
};
async function keyOk(req, env) {
  if (!env.BRAIN_KEY || env.BRAIN_KEY.length < 24) return false;
  const got = (req.headers.get('Authorization') || '').replace(/^Bearer /, ''), enc = new TextEncoder();
  const [a, b] = await Promise.all([got, env.BRAIN_KEY].map(s => crypto.subtle.digest('SHA-256', enc.encode(s))));
  const x = new Uint8Array(a), y = new Uint8Array(b); let d = 0; for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i];
  return d === 0;
}

const MAX_PLAYERS = 100, MAX_MSG = 1800, MAX_RATE = 30;   // messages per second, per player
const MAX_BRAIN_MSG = 8000, SAY_GAP = 2000, SAY_WINDOW = 300000, SAY_MAX = 25, OBS_GAP = 20000;   // questions per player per 5 minutes
const send = (ws, o) => { try { ws.send(typeof o === 'string' ? o : JSON.stringify(o)); } catch (e) {} };
const obj = v => !!v && typeof v === 'object' && !Array.isArray(v);

export class World {
  constructor(ctx) { this.ctx = ctx; }
  players() { return this.ctx.getWebSockets('player'); }
  brain() { return this.ctx.getWebSockets('brain').find(w => w.readyState === 1) || null; }
  async fetch(req) {
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('Expected a WebSocket', { status: 426 });
    const isBrain = new URL(req.url).pathname === '/brain', socks = this.players();
    if (!isBrain && socks.length >= MAX_PLAYERS) return new Response('The world is full', { status: 503 });
    const [client, server] = Object.values(new WebSocketPair());
    if (isBrain) {   // one brain at a time: a new one takes over
      for (const w of this.ctx.getWebSockets('brain')) { w.serializeAttachment({ brain: true, old: true }); try { w.close(1000, 'replaced'); } catch (e) {} }
      this.ctx.acceptWebSocket(server, ['brain']);
      server.serializeAttachment({ brain: true, model: '' });
      send(server, { t: 'hi', players: socks.length });
      return new Response(null, { status: 101, webSocket: client });
    }
    const id = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
    this.ctx.acceptWebSocket(server, ['player']);
    server.serializeAttachment({ id, p: null, n: 0, w: Date.now(), st: 0, sw: 0, sn: 0, ot: 0 });
    const peers = [];
    for (const w of socks) { const a = w.deserializeAttachment(); if (a && a.p) peers.push({ id: a.id, p: a.p }); }
    send(server, { t: 'hi', me: id, peers, now: Date.now() });   // the time, so every player's day runs together
    const b = this.brain(); if (b) { const a = b.deserializeAttachment(); if (a && a.ready) { send(server, { t: 'brain', on: true, model: a.model }); send(b, { t: 'join', id }); } }
    return new Response(null, { status: 101, webSocket: client });
  }
  webSocketMessage(ws, msg) {
    if (typeof msg !== 'string') return;
    const a = ws.deserializeAttachment(); if (!a) return;
    if (msg.length > (a.brain ? MAX_BRAIN_MSG : MAX_MSG)) return;
    let d;
    if (a.brain) { if (a.old) return; try { d = JSON.parse(msg); } catch (e) { return; } if (obj(d)) this.fromBrain(ws, a, d); return; }
    const now = Date.now(); if (now - a.w > 1000) { a.w = now; a.n = 0; }
    if (++a.n > MAX_RATE) { ws.serializeAttachment(a); return; }
    try { d = JSON.parse(msg); } catch (e) { return; }
    if (!obj(d)) return;
    if (d.t === 'p' && obj(d.p)) {
      a.p = d.p; ws.serializeAttachment(a);
      const out = JSON.stringify({ t: 'p', id: a.id, p: d.p });
      for (const w of this.players()) if (w !== ws) send(w, out);
    } else if (d.t === 'say' && obj(d.c) && Number.isInteger(d.q)) {
      const b = this.brain(), no = () => send(ws, { t: 'rep', q: d.q, text: '' });   // an empty reply makes the game use its built-in personality
      if (now - a.sw > SAY_WINDOW) { a.sw = now; a.sn = 0; }
      if (!b || now - a.st < SAY_GAP || a.sn >= SAY_MAX) { ws.serializeAttachment(a); return no(); }
      a.st = now; a.sn++; ws.serializeAttachment(a);
      send(b, { t: 'say', id: a.id, q: d.q, c: d.c });
    } else if (d.t === 'obs' && obj(d.o)) {
      const b = this.brain(); if (!b || now - a.ot < OBS_GAP) return;
      a.ot = now; ws.serializeAttachment(a); send(b, { t: 'obs', id: a.id, o: d.o });
    }
  }
  fromBrain(ws, a, d) {
    if (d.t === 'ready') { a.ready = true; a.model = String(d.model || '').slice(0, 40); ws.serializeAttachment(a); const out = JSON.stringify({ t: 'brain', on: true, model: a.model }); for (const w of this.players()) send(w, out); }
    else if (d.t === 'act' && Array.isArray(d.acts)) { const out = JSON.stringify({ t: 'act', acts: d.acts }); for (const w of this.players()) if (!d.to || w.deserializeAttachment()?.id === d.to) send(w, out); }
    else if (d.t === 'rep') { for (const w of this.players()) if (w.deserializeAttachment()?.id === d.id) { send(w, { t: 'rep', q: d.q, text: String(d.text || '').slice(0, 600), acts: Array.isArray(d.acts) ? d.acts : [], note: String(d.note || '').slice(0, 90) }); break; } }
  }
  webSocketClose(ws) { this.bye(ws); }
  webSocketError(ws) { this.bye(ws); }
  bye(ws) {
    const a = ws.deserializeAttachment(); if (!a) return;
    try { ws.close(1000, 'bye'); } catch (e) {}
    if (a.brain) { if (!a.old) for (const w of this.players()) send(w, { t: 'brain', on: false }); return; }
    const out = JSON.stringify({ t: 'bye', id: a.id });
    for (const w of this.players()) if (w !== ws) send(w, out);
  }
}
