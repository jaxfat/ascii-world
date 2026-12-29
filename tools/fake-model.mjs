// A pretend model server for testing without a model: answers like an OpenAI-style API.   node tools/fake-model.mjs [port]
import http from 'node:http';
import { fileURLToPath } from 'node:url';
export function fakeModel(port = 8099, opts = {}) {
  const seen = [];
  const s = http.createServer(async (q, r) => {
    const out = (c, o) => { r.writeHead(c, { 'content-type': 'application/json' }); r.end(JSON.stringify(o)); };
    if (q.url === '/v1/models') return out(200, { data: [{ id: 'nomic-embed-text' }, { id: 'pretend-model' }] });
    let b = ''; for await (const c of q) b += c; const d = JSON.parse(b); seen.push(d);
    if (opts.noSchema && d.response_format?.type === 'json_schema') return out(400, { error: 'unsupported response_format' });
    const sys = d.messages[0].content, last = d.messages.at(-1).content, npc = (sys.match(/"npc": "(\w+)" where/) || [])[1];
    const reply = sys.includes('unseen director')
      ? { acts: [{ do: 'say', npc: 'earl', text: 'Pretend model says the tide is in.' }, { do: 'headline', text: 'Pretend model takes over city' }, { do: 'explode', all: true }, { do: 'fireworks', count: 999 }], diary: [{ npc: 'earl', text: 'Earl had a good day.' }] }
      : { say: `You said: ${last.slice(0, 60)}`, acts: [{ do: 'gesture', npc, act: 'dance' }, { do: 'time', hour: 3 }, { do: 'rm', path: '/' }], note: 'you tried the pretend model' };
    out(200, { choices: [{ message: { content: '<think>{"not":"this"}</think>Sure!\n```json\n' + JSON.stringify(reply) + '\n```' } }] });
  });
  return new Promise(ok => s.listen(port, '127.0.0.1', () => ok({ close: () => s.close(), seen, port: s.address().port })));
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) { const p = +process.argv[2] || 11434; await fakeModel(p); console.log(`pretend model on http://127.0.0.1:${p}/v1`); }
