# Operations

## What runs where

| Thing | Where |
| --- | --- |
| Code | https://github.com/jaxfat/ascii-world (public) |
| Live game | https://ascii-world.kifer-ai.workers.dev/ |
| Hosting and relay | Cloudflare Worker `ascii-world`, with one Durable Object class, `World` |
| Deploys | Cloudflare Workers Builds, trigger "Deploy main" |
| The same game inside kifer.ai | Worker `kifer-ai`, private repository `jaxfat/kifer-ai`. It fetches the live game from `ascii-world` through a service binding named `GAME`, so a release here appears there too. If that fails it shows its own stored copy |
| The brain | the owner's computer, only while it is running |
| A private copy inside Claude | an artifact, updated by hand. It has no model link, because pages there cannot reach your computer |

The rest of kifer.ai has its own repository and deploys by itself. **A release here changes the game on both addresses.** The parts that kifer.ai relies on are in `src/21e-kifer.js`: keep the messages `arcade-pause` and `arcade-show`, the game key `asciiworld`, and `KIFER_CONFIG`.

## How a change goes live

1. A push to `main` that changes `index.html` or anything in `cloudflare/` starts a build.
2. In the `cloudflare` folder, Cloudflare runs `npx wrangler deploy`.
3. That runs `tools/predeploy.mjs`: all the tests, including a check that `index.html` matches `src/`. **If anything fails, the deploy stops and the old version stays up.**
4. The page and Worker are published. Expect one to three minutes.

A change only to `src/` does not deploy, because `index.html` has not been rebuilt. Build and commit both together.

To deploy by hand: `cd cloudflare`, then `npx wrangler deploy`.

## Undo a bad release

**Fastest:** Cloudflare dashboard, Workers & Pages, `ascii-world`, Deployments, choose the last good one, Rollback.
**Then fix the source,** or the next push brings the problem back: `git revert <commit>` and push.

Do not remove or rename the `World` class or its migration in `wrangler.jsonc`.

## Backups

- Every version is in git history. `v1.html` to `v8.html` are complete, playable copies. The tag `v7.0` marks the last release before Jacksonville, and `v8.0` the site as it was before the residents. `node tools/export-assets.mjs v8.html backup-v8` unpacks any of them into styles, code and character art.
- `brain/data/memory.json` is the only thing that exists in one place. Copy it if you would miss the residents' diaries.

## Secrets

| Name | Where | For |
| --- | --- | --- |
| `BRAIN_KEY` | Worker secret, and `brain/key.txt` on the owner's computer | letting the owner's brain connect. Not set means nobody can |

To change it: put a new secret, put the same value in `brain/key.txt`, restart the brain.

## Looking at problems

- Build failed: Cloudflare dashboard, `ascii-world`, Builds. The test that failed is named near the end of the log.
- Live errors: `npx wrangler tail` in the `cloudflare` folder.
- In the game: the browser's console. The Lab panel shows frames per second.
- Try the relay locally: `npx wrangler dev` in the `cloudflare` folder. For a key, put `BRAIN_KEY=...` in `cloudflare/.dev.vars`, which git ignores.
