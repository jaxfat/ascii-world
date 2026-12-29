# Read this first

You are maintaining **ASCII world**: a 3D Jacksonville, Florida drawn entirely in text characters, with sixteen residents who can be driven by a local language model. This file is for whoever works on the code, person or model.

## The six rules

1. **Never edit `index.html`.** It is built. Edit `src/` and `shared/`, then run `node tools/build.mjs`.
2. **`node tools/test.mjs` must pass before you commit.** It takes about half a minute and needs only Node 22 or newer.
3. **A push to `main` that touches `index.html` or `cloudflare/` goes live to the public by itself.** Work on a branch. Merge when the tests pass and a person has looked at it in a browser.
4. **A model may only change the world through `shared/actions.json`, checked by `shared/validate.mjs`.** Never run, evaluate or insert as HTML anything a model or a player wrote.
5. **Never commit a key.** `brain/key.txt` and `brain/config.local.json` are ignored by git. Keep it that way.
6. **Update `HANDOFF.md` in the same change.** Add a log entry: what, why, how you checked it, what is left. Read it before you start, too.

## Where things are

| You want to change | Look in |
| --- | --- |
| Who a resident is, what they say, their daily routine | `shared/cast.json` |
| Places residents go | `shared/places.json` |
| What a model is allowed to do | `shared/actions.json`, then `doAct` in `src/21a-powers.js` |
| How residents walk and react | `src/21b-residents.js` |
| Conversation panel, memory, the sixteen activities | `src/21c-talk.js` |
| How the page finds and talks to a model | `src/21d-brains.js` |
| What happens on kifer.ai, and its prompts | `src/21e-kifer.js` |
| Prompts and checking of a model's answers | `brain/mind.mjs` |
| Which words a model may not say | `brain/words.mjs` |
| Which model server is used | `brain/model.mjs`, settings in `brain/config.json` |
| Buildings, streets, bridges | `src/02-city.js` |
| Anything else | `docs/CODEMAP.md` lists every function with its file and line |

## The usual loop

```
git switch -c my-change
# edit files in src/ or shared/
node tools/build.mjs
node tools/test.mjs
node brain/server.mjs      # then look at http://localhost:8787
git commit -am "Say what changed and why"
```

No model running? `node tools/fake-model.mjs` pretends to be Ollama on its usual port, so the brain has something to talk to.

## Working with a small context window

Read this file, then `docs/CODEMAP.md`, then only the one or two source files the change needs. Every file in `src/` is a few hundred lines at most. `docs/ARCHITECTURE.md` explains how a frame is made. Do not load `index.html` or the old `v1.html` to `v8.html`: they are large and nothing depends on them.

## House style

- Plain JavaScript, no libraries, no build tools beyond `tools/build.mjs`.
- All `src/` files share one scope. A new top-level name must be unique; the build fails if it is not.
- Comments say why, not what.
- Words on screen are plain ASCII, short and friendly to all ages.
- Real places are fine. Residents are invented; never add a real person.
- Update the documents in the same change. The tests check that every action is described in `docs/PROTOCOL.md`.

## When to stop and ask a person

Spending money, changing who can reach the site, secrets, deleting history, anything that sends visitors' words somewhere new, and any test you would have to weaken to make pass.
