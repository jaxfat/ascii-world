# Handoff

Where the project stands and what comes next. GitHub Copilot, a local model or a person can pick it up from here. **Whoever changes the project updates this file in the same change**; the checks fail if they don't.

Rules are in [AGENTS.md](AGENTS.md). This file is the state of play.

<!-- facts:start (written by tools/build.mjs, do not edit) -->
| Fact | Now |
| --- | --- |
| Version | 9.2.0 |
| Residents, places, model actions | 16, 16, 34 |
| Source files in `src/` | 28 |
| Built page | 271 KB |
<!-- facts:end -->

## Right now

- Live site: https://ascii-world.kifer-ai.workers.dev/, updated by itself from `main`
- Also on https://kifer.ai/#arcade/ascii-world, which fetches the live game, so both change together. There the residents think with the site's agent, KIFER (Gemma on the Beelink)
- The last site before 9.0 is kept as the tag and release `v8.0`; the one before that as the tag `v7.0`
- The game's own address uses the built-in personalities. No model is connected to its relay: `BRAIN_KEY` is not set
- `main` is protected: changes arrive by pull request, and the check called `test` must pass. This holds for the owner too
- The owner's PC has a copy in `AI-Workspace\ascii-world`
- Nothing is half finished

## Next

Pick from the top. Move a finished item to the log. Add what you find.

1. **Try a real model** (owner): sign in on kifer.ai's AGENT page, then talk to a resident; or start the brain on the PC. Everything so far was tested with a pretend one. Note the model's name, how fast it answers and how often it gives no usable answer
2. Two new night lines for Gus in `shared/cast.json`. A good first task for a new helper
3. The unnamed crowd (`PEDS` in `src/06-traffic.js`) still walks through residents and each other. `stepAside` in `src/21b-residents.js` could serve them too
4. Let other players see a resident's speech bubble when you talk to them. Needs a new relay message, and thought about what visitors' words may reach others

Known limits that are accepted for now are at the end of `docs/MAINTENANCE.md`.

## Log

Newest first. One entry per change: what, why, how it was checked, and anything left open.

### 9.2.0, 2026-12-29
- KIFER on kifer.ai speaks for residents and grants wishes. kifer.ai had its own 7.0 copy with that second part, which is why releases never showed there
- `player` actions in `shared/actions.json`: only a player's own wishes may use them
- Checked: all tests, with a new section for kifer.ai; a copy of the arcade frame in a real browser with a pretend agent, desktop and phone
- Left: a real conversation through KIFER needs the owner's sign-in

### 9.1.0, 2026-12-29
- Residents step around each other, the player, trees and lamps. Found on the way: a first version left Juno stuck at the bridge steps, so anyone boxed in for two seconds now squeezes through
- One time of day for everyone while others are online. The relay's welcome message gained its clock
- `brain/words.mjs` drops model replies with rude words, links or phone numbers
- Checked: all tests, with new ones for each; two simulated days (longest stall 2 seconds, nobody in the river); two real browsers on a local relay ended on the same hour
- Left: no test with a real model yet

### 9.0.1, 2026-12-29
- Two new rainy-day lines for Earl. `main` protected on GitHub. Project cloned to the owner's PC
- Checked: all tests, here and on the owner's PC
- Left: starting the brain on that PC with a real model

### 9.0.0, 2026-12-29
- Sixteen residents, a checked action list for models, the `brain/` server, source split into `src/`, tests, documents
- Checked: all tests; a pretend model on one computer and through a local copy of the relay with two players; rides and race to the end; desktop and phone screens
- Not checked: a real model; the relay with a model on the public site; real phones

## Pick it up: GitHub Copilot

Nothing to install in the repository. Copilot reads `.github/copilot-instructions.md` and `AGENTS.md` by itself.

- **On GitHub:** open an issue with one task from the list above and assign it to Copilot. It works on a branch and opens a pull request. The "Checks" workflow runs the tests. Look at the game before you merge: merging can make it live
- **In VS Code:** open the folder, use agent mode, and start with the prompt below

## Pick it up: local setup

```
git clone https://github.com/jaxfat/ascii-world.git
cd ascii-world
node tools/test.mjs         # needs Node 22 or newer, nothing else
node brain/server.mjs       # the game at http://localhost:8787, with your model if one is running
```

On Windows, `start-brain.cmd` does the last step. Choosing a model is in `docs/BRAIN.md`.

There are two separate jobs a local model can have:

| Job | How |
| --- | --- |
| Being the residents and the city | Works now: run the brain with a model server on the same computer |
| Maintaining the code | Point any coding agent that can use your model at this folder. It needs to read and write files and run `node` and `git` |

## Prompt to start with

```
Read AGENTS.md, then HANDOFF.md. Do only item N under "Next" in HANDOFF.md.
Use docs/CODEMAP.md to find the code and open only the files you need.
Work on a new branch. Run node tools/build.mjs and node tools/test.mjs until everything passes.
Update HANDOFF.md: move the item to the Log with what you did, how you checked it and what is left.
Do not push to main. Finish by telling me what to look at in the browser.
```

## Before a tool gets write access

- [x] `main` is protected on GitHub: pull request required, and the "Checks" workflow must pass
- [ ] A local agent has its own access token, for this repository only, that can push branches and open pull requests and nothing more
- [ ] It works in its own folder, without your other files, browser sessions or keys
- [ ] It has no Cloudflare access. It does not need any

## How much to trust it with

| Level | Work | Move on when |
| --- | --- | --- |
| 1 | Words and data in `shared/` | Five changes in a row needed no fixing |
| 2 | A new activity or action | It works to the end, and the documents were updated unasked |
| 3 | A bug, from a description | It found the cause, not just a place to hide it |
| 4 | Drawing and movement: `src/06`, `14`, `15`, `16` | A person compared before and after pictures |

Keep a person approving merges at every level. The tests cannot judge whether something looks right, reads well or is kind.

## Handing over for good

| What | Who holds it now | To pass on |
| --- | --- | --- |
| GitHub `jaxfat/ascii-world` | the owner | Add a collaborator, or transfer it. After a transfer, reconnect it under Builds in Cloudflare |
| Cloudflare Worker `ascii-world` | the owner | Invite a member limited to Workers |
| `BRAIN_KEY` | not set | Never pass one on. Make a new one, see `docs/OPERATIONS.md` |

It is done when the newcomer has put a small visible change live and rolled it back, using only these documents.
