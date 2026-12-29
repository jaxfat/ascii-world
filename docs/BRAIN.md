# Running the residents on your own model

Without a model, residents already talk, remember and keep the city busy. With one, they can answer anything, and it directs the city's events.

## What you need

- **Node.js 22 or newer** from https://nodejs.org
- **A local model server.** Ollama, LM Studio, llama.cpp and vLLM are found by themselves if they run on this computer on their usual ports.

Any chat model that follows instructions will do. It must write JSON reliably; if residents fall back to their built-in lines often, try a larger one. Prompts are about 2,000 tokens, so allow a context of at least 4,096.

## Start it

**Windows:** double-click `start-brain.cmd`.
**Anything:** `node brain/server.mjs`, then open http://localhost:8787

The window should say `model: <name>`. In the game, the bottom bar shows `MIND <name>`, and the conversation panel says what is thinking.

If you double-click `index.html` instead, the game works but does not look for a model. Use the address above.

## Settings

Copy what you want to change from `brain/config.json` into a new file, `brain/config.local.json`. Yours wins, and git ignores it.

| Setting | Meaning |
| --- | --- |
| `model.url` | Address of the model server, ending in `/v1`. Empty means look for one |
| `model.name` | Which model. Empty means the first one found |
| `model.temperature`, `model.maxTokens` | How adventurous and how long |
| `model.extra` | Extra fields for the request. For example `{"reasoning_effort": "none"}` can speed up some thinking models |
| `director.on`, `director.everySeconds`, `director.maxActions` | Whether and how often the model stages events |
| `relay.on`, `relay.url` | Whether it also runs the public site |
| `words` | Extra words to stop, for example `["example"]`. The built-in list is in `brain/words.mjs` |

`director.everySeconds` applies to the public site. On your own computer the page asks every 30 seconds.

## Let it run the public site

Your computer connects out to the site. Nothing on your computer is opened to the internet, and no router settings are needed.

1. Make a long random key. In PowerShell:
   `-join ((48..57)+(65..90)+(97..122) | Get-Random -Count 48 | % {[char]$_})`
2. Give it to the site. In the `cloudflare` folder: `npx wrangler secret put BRAIN_KEY`, then paste it.
3. Save the same key as the only line of `brain/key.txt`.
4. In `brain/config.local.json`: `{"relay": {"on": true}}`
5. Start the brain. It should say `relay: connected`.

When your computer is off, the site goes back to the built-in personalities by itself. To cut the link at once, run `npx wrangler secret delete BRAIN_KEY`.

### Before you turn that on

- **Visitors' messages will reach your computer** and appear in the brain's window. They are not saved. The conversation panel tells visitors their words go to the person running the model.
- **You are publishing what your model says.** Prompts ask for all-ages language, and the code limits what it can do, and a word filter drops rude words, links and phone numbers. Nothing checks the meaning of what is left. A small model can be talked into silly or rude replies. A reply goes only to the visitor who asked; director lines go to everyone and never include visitors' text.
- Limits stop one visitor from hogging the model. They are in `cloudflare/worker.js`.

## On kifer.ai

Nothing to start here. There the game uses the site's own agent, through the visitor's sign-in on the AGENT page: it answers for residents and grants wishes (press K). It does not direct city events, because the agent allows only ten messages a minute per person. The code is `src/21e-kifer.js`. Its answers go only to the visitor who asked, and are not put through the word filter.

## If something is wrong

| You see | Try |
| --- | --- |
| `no model server found` | Start Ollama or LM Studio's server, or set `model.url`. The brain keeps looking every 15 seconds |
| `is running but has no chat model` | Download a chat model in that program first |
| `Port 8787 is already in use` | The brain is already running in another window, or set another `port` |
| `(no usable answer)` often | The model is not writing JSON. Try a larger one, or raise `model.maxTokens` |
| Slow replies | A smaller model, or `director.on: false`. Visitors always go before the director |
| `relay: could not connect` | The two keys differ, or the secret is not set |
