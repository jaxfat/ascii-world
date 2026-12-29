// Talks to any local model server with an OpenAI-style API: Ollama, LM Studio, llama.cpp, vLLM and others.
const KNOWN = ['http://127.0.0.1:11434/v1', 'http://127.0.0.1:1234/v1', 'http://127.0.0.1:8080/v1', 'http://127.0.0.1:8000/v1'];   // Ollama, LM Studio, llama.cpp, vLLM

export class Model {
  constructor(cfg) { this.cfg = cfg; this.url = ''; this.name = ''; this.formats = ['json_schema', 'json_object', '']; this.queue = Promise.resolve(); this.waiting = 0; }
  get ready() { return !!this.name; }
  headers() { return { 'content-type': 'application/json', ...(this.cfg.key ? { authorization: 'Bearer ' + this.cfg.key } : {}) }; }
  // find a server and a model; safe to call again at any time
  async find() {
    for (const url of this.cfg.url ? [this.cfg.url.replace(/\/$/, '')] : KNOWN) {
      try {
        const r = await fetch(url + '/models', { headers: this.headers(), signal: AbortSignal.timeout(2500) }); if (!r.ok) continue;
        const ids = ((await r.json()).data || []).map(m => String(m.id)).filter(id => !/embed|rerank|whisper/i.test(id));
        const name = this.cfg.name ? ids.find(i => i === this.cfg.name) || ids.find(i => i.startsWith(this.cfg.name)) : ids[0];
        if (!name) { this.problem = this.cfg.name ? `${url} has no model called ${this.cfg.name}. It has: ${ids.join(', ') || 'none'}` : `${url} is running but has no chat model`; continue; }
        this.url = url; this.name = name; this.problem = ''; return true;
      } catch (e) {}
    }
    this.name = ''; this.problem ||= 'no model server found (looked for Ollama, LM Studio, llama.cpp and vLLM on this computer)'; return false;
  }
  // one request at a time: a local model answers faster alone. Returns the parsed JSON object, or null
  ask(messages, schema) {
    this.waiting++;
    const run = this.queue.then(() => this.#ask(messages, schema)).finally(() => { this.waiting--; });
    this.queue = run.catch(() => null); return run;
  }
  async #ask(messages, schema) {
    while (true) {
      const f = this.formats[0];
      const body = { model: this.name, messages, temperature: this.cfg.temperature, max_tokens: this.cfg.maxTokens, stream: false, ...this.cfg.extra };
      if (f) body.response_format = f === 'json_schema' ? { type: f, json_schema: { name: 'reply', strict: false, schema } } : { type: f };
      const r = await fetch(this.url + '/chat/completions', { method: 'POST', headers: this.headers(), body: JSON.stringify(body), signal: AbortSignal.timeout(this.cfg.timeoutSeconds * 1000) });
      if (r.status >= 400 && r.status < 500 && f) { this.formats.shift(); continue; }   // this server does not know that format: use the next from now on
      if (!r.ok) throw new Error('model server answered ' + r.status);
      return firstJson((await r.json()).choices?.[0]?.message?.content || '');
    }
  }
}
// models wrap JSON in thoughts, fences and chatter: find the first complete object
export function firstJson(text) {
  const s = String(text).replace(/<think>[\s\S]*?<\/think>/gi, '');
  for (let i = s.indexOf('{'); i >= 0; i = s.indexOf('{', i + 1)) {
    let d = 0, q = false, e = false;
    for (let j = i; j < s.length; j++) {
      const c = s[j];
      if (q) { if (e) e = false; else if (c === '\\') e = true; else if (c === '"') q = false; continue; }
      if (c === '"') q = true; else if (c === '{') d++; else if (c === '}' && --d === 0) { try { const o = JSON.parse(s.slice(i, j + 1)); if (o && typeof o === 'object') return o; } catch (x) {} break; }
    }
  }
  return null;
}
