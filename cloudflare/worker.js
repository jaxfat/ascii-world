// ASCII world on Cloudflare. The game page is a static asset (public/index.html); this Worker
// handles only /ws, the online relay. One Durable Object ("the world") holds every player's
// WebSocket and passes each player's presence (position, colour, vehicle, last shot) to the others.
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === '/ws') {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('Expected a WebSocket', { status: 426 });
      return env.WORLD.get(env.WORLD.idFromName('main')).fetch(req);
    }
    return new Response('Not found', { status: 404 });
  },
};

const MAX_PLAYERS = 100, MAX_MSG = 1800, MAX_RATE = 30;   // messages per second, per player

export class World {
  constructor(ctx) { this.ctx = ctx; }
  async fetch(req) {
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('Expected a WebSocket', { status: 426 });
    const socks = this.ctx.getWebSockets();
    if (socks.length >= MAX_PLAYERS) return new Response('The world is full', { status: 503 });
    const [client, server] = Object.values(new WebSocketPair());
    const id = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ id, p: null, n: 0, w: Date.now() });
    const peers = [];
    for (const w of socks) { const a = w.deserializeAttachment(); if (a && a.p) peers.push({ id: a.id, p: a.p }); }
    server.send(JSON.stringify({ t: 'hi', me: id, peers }));
    return new Response(null, { status: 101, webSocket: client });
  }
  webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > MAX_MSG) return;
    const a = ws.deserializeAttachment(); if (!a) return;
    const now = Date.now(); if (now - a.w > 1000) { a.w = now; a.n = 0; }
    if (++a.n > MAX_RATE) { ws.serializeAttachment(a); return; }
    let d; try { d = JSON.parse(msg); } catch (e) { return; }
    if (!d || d.t !== 'p' || !d.p || typeof d.p !== 'object' || Array.isArray(d.p)) return;
    a.p = d.p; ws.serializeAttachment(a);
    const out = JSON.stringify({ t: 'p', id: a.id, p: d.p });
    for (const w of this.ctx.getWebSockets()) if (w !== ws) { try { w.send(out); } catch (e) {} }
  }
  webSocketClose(ws) { this.bye(ws); }
  webSocketError(ws) { this.bye(ws); }
  bye(ws) {
    const a = ws.deserializeAttachment(); if (!a) return;
    const out = JSON.stringify({ t: 'bye', id: a.id });
    for (const w of this.ctx.getWebSockets()) if (w !== ws) { try { w.send(out); } catch (e) {} }
    try { ws.close(1000, 'bye'); } catch (e) {}
  }
}
