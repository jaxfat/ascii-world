// The brain: serves the game on this computer, lets a local model speak and act for the city, and, if you choose,
// connects out to the public site's relay so the same model drives it for everyone.   node brain/server.mjs
// Setup and settings: docs/BRAIN.md
import http from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Model } from './model.mjs';
import { Memory } from './memory.mjs';
import * as mind from './mind.mjs';
import { addWords } from './words.mjs';

const here = f => fileURLToPath(new URL(f, import.meta.url));
const json = f => existsSync(here(f)) ? JSON.parse(readFileSync(here(f), 'utf8')) : {};
const merge = (a, b) => { const o = { ...a }; for (const k in b) o[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) ? merge(a[k] || {}, b[k]) : b[k]; return o; };
export const cfg = merge(json('config.json'), json('config.local.json'));
if (process.env.BRAIN_PORT) cfg.port = +process.env.BRAIN_PORT;
if (process.env.MODEL_URL) cfg.model.url = process.env.MODEL_URL;
if (process.env.RELAY_URL) cfg.relay = { on: true, url: process.env.RELAY_URL };
addWords(cfg.words);
const KEY = process.env.BRAIN_KEY || (existsSync(here('key.txt')) ? readFileSync(here('key.txt'), 'utf8').trim() : '');
const log = (...a) => console.log(new Date().toLocaleTimeString(), ...a);
const model = new Model(cfg.model), memory = new Memory(process.env.BRAIN_MEMORY || here('data/memory.json'));

async function talk(c) {
  const p = mind.talkPrompt(c && typeof c === 'object' ? c : {}, memory); if (!p || !model.ready) return null;
  const r = mind.talkResult(await model.ask(p, mind.TALK_SCHEMA), c.npc); log(`${c.npc}:`, r ? r.text : '(no usable answer)'); return r;
}
async function direct(obs) {
  if (!cfg.director.on || !model.ready || model.waiting) return [];   // people first: the director waits its turn
  const acts = mind.directResult(await model.ask(mind.directPrompt(obs, memory, cfg.director.maxActions), mind.DIRECT_SCHEMA), obs, memory, cfg.director.maxActions);
  if (acts.length) log('director:', acts.map(a => a.do + (a.npc ? ' ' + a.npc : '')).join(', ')); return acts;
}

// ---- this computer: the page and its requests. Only this computer can connect, and only the page itself may ask ----
const hosts = () => [`127.0.0.1:${cfg.port}`, `localhost:${cfg.port}`];
const server = http.createServer(async (req, res) => {
  const out = (code, body, type = 'application/json') => { res.writeHead(code, { 'content-type': type, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }); res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body)); };
  try {
    if (!hosts().includes(req.headers.host) || (req.headers.origin && !hosts().map(h => 'http://' + h).includes(req.headers.origin))) return out(403, { error: 'forbidden' });
    const path = req.url.split('?')[0];
    if (req.method === 'GET' && (path === '/' || path === '/index.html')) return out(200, readFileSync(here('../index.html')), 'text/html; charset=utf-8');
    if (req.method === 'GET' && path === '/brain/health') return out(200, { ok: model.ready, model: model.name, problem: model.problem || '', relay: relay.state });
    if (req.method === 'POST' && (path === '/brain/talk' || path === '/brain/director')) {
      if (!/^application\/json/.test(req.headers['content-type'] || '')) return out(415, { error: 'json only' });
      let b = ''; for await (const c of req) { b += c; if (b.length > 20000) return out(413, { error: 'too long' }); }
      if (!model.ready) return out(503, { error: model.problem });
      const d = JSON.parse(b);
      return path === '/brain/talk' ? out(200, (await talk(d)) || { text: '' }) : out(200, { acts: await direct(d) });
    }
    out(404, { error: 'not found' });
  } catch (e) { log('problem:', e.message); if (!res.headersSent) out(500, { error: 'failed' }); }
});

// ---- the public site: an outgoing connection to the relay. Nothing on this computer is opened to the internet ----
const relay = {
  ws: null, state: 'off', retry: 2000, obs: null, seen: 0, pending: 0,
  send(o) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(o)); },
  ready() { if (model.ready) this.send({ t: 'ready', model: model.name }); },
  start() {
    if (!cfg.relay.on) return;
    if (KEY.length < 24) { this.state = 'no key'; return log('relay: no BRAIN_KEY (at least 24 characters). See docs/BRAIN.md'); }
    const ws = this.ws = new WebSocket(cfg.relay.url, { headers: { Authorization: 'Bearer ' + KEY } }); this.state = 'connecting';
    ws.onopen = () => { this.state = 'connected'; this.retry = 2000; log('relay: connected'); this.ready(); };
    ws.onmessage = e => this.on(e.data).catch(x => log('problem:', x.message));
    ws.onclose = () => { this.state = 'retrying'; setTimeout(() => this.start(), this.retry); this.retry = Math.min(60000, this.retry * 2); };
    ws.onerror = () => { if (this.state === 'connecting') log('relay: could not connect (is BRAIN_KEY the same on both sides?)'); };
  },
  async on(data) {
    let d; try { d = JSON.parse(data); } catch (e) { return; }
    if (d.t === 'say') { if (this.pending >= 6) return this.send({ t: 'rep', id: d.id, q: d.q, text: '' });   // too many waiting: the built-in personality answers
      this.pending++; let r = null; try { r = await talk(d.c); } catch (e) { log('problem:', e.message); } finally { this.pending--; } this.send({ t: 'rep', id: d.id, q: d.q, ...(r || { text: '' }) }); }
    else if (d.t === 'obs') { this.obs = d.o; this.seen = Date.now(); }
  },
  async tick() { if (this.state !== 'connected' || Date.now() - this.seen > 70000) return; try { const acts = await direct(this.obs); if (acts.length) this.send({ t: 'act', acts }); } catch (e) { log('director problem:', e.message); } },
};

server.listen(cfg.port, '127.0.0.1', async () => {
  log(`game: http://localhost:${cfg.port}`);
  await model.find(); log(model.ready ? `model: ${model.name} at ${model.url}` : `model: ${model.problem}. Still looking.`);
  relay.start(); setInterval(() => relay.tick(), cfg.director.everySeconds * 1000);
  setInterval(async () => { const was = model.ready; await model.find(); if (!was && model.ready) { log(`model: ${model.name}`); relay.ready(); } }, 15000);
});
server.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Port ${cfg.port} is already in use. Is the brain already running?` : e.message); process.exit(1); });
