# Instructions for GitHub Copilot

Read `AGENTS.md` (rules and map) and `HANDOFF.md` (current state and next tasks) before changing anything.

- Never edit `index.html`, `cloudflare/public/index.html`, `docs/CODEMAP.md` or the facts block in `HANDOFF.md`. They are generated: edit `src/` and `shared/`, then run `node tools/build.mjs`.
- Run `node tools/test.mjs` before finishing. It needs Node 22 or newer and no packages. Never weaken a test to make it pass.
- Commit the rebuilt files together with the source.
- Add an entry to the Log in `HANDOFF.md` in every pull request, and move finished items out of "Next".
- Never push to `main`: it goes live to the public by itself.
- Plain JavaScript, no libraries. All files in `src/` share one scope, so top-level names must be unique.
- Models change the world only through `shared/actions.json`, checked by `shared/validate.mjs`. Never run or insert as HTML anything a model or player wrote.
- Never commit keys, `brain/key.txt` or `brain/config.local.json`.

When reviewing: check these rules first, then whether a player would notice the change and whether it still works on a phone.
