# Architecture

## The pieces

```
shared/*.json, validate.mjs ----+------------------------------+
                                |                              |
src/*.js + page.html --build--> index.html (the whole game)    |
                                |            |                 |
              served by --------+            | WebSocket /ws   |
     brain/server.mjs                 cloudflare/worker.js     |
     (this computer)                  (public site and relay)  |
            |   \_____ outgoing WebSocket /brain ____/         |
            |                                                  |
     local model server <--- brain/mind.mjs, model.mjs --------+
```

- **The game** runs entirely in the browser. The world is generated from formulas, the same on every screen, so nothing about it is stored or sent.
- **The relay** passes players' positions between browsers. It holds no history.
- **The brain** is optional. Without it, residents use the built-in personality and the built-in director.

## How the files join

`tools/build.mjs` joins `src/NN-name.js` in name order inside one block, after the shared data, and puts the result in `src/page.html`. There are no imports inside the game: every file sees every top-level name. The numbers matter only where a top-level line runs at load time and needs something defined earlier.

`shared/cast.json` becomes the constant `CAST`, and so on. `shared/validate.mjs` is used as a normal module by the brain and is inlined into the game, so both sides check actions with the same code.

## Coordinates and units

- The world is `N` by `N` cells and wraps round. `wd(d)` turns a difference into the shortest signed distance.
- City code uses local coordinates: x east and y south of the centre `CX, CY`. `shared/places.json` uses these.
- Height is z. Street level is `CITYZ`, water is `WL`. Eye height is `FOOT`.
- One cell is roughly 0.6 m for people and cars. Distances between landmarks are squeezed.
- `S.t` is the time of day from 0 to 1. Noon is 0.5.

## One frame (`step` in `src/22-loop.js`)

1. Move the player, or carry them if they are aboard the ferry or Skyway (`stepAboard`).
2. Advance the time and weather, and load map tiles near the player.
3. `updateCity`: traffic, people, trains, boats, aircraft (`src/06-traffic.js`).
4. `mindStep`: timed powers, residents, conversation, director, model (`src/21a` to `21d`).
5. `render`: one ray per column across the ground and buildings (`src/16-render.js`), then solid 3D models (`src/14-solids.js`), then trees and people (`organic` in `src/15-surfaces.js`), all sharing one depth buffer `ZB`.
6. Each character has a glyph `CH`, a colour `CK` and a background `CKB`. WebGL draws the grid (`src/12-output.js`), with a 2D canvas fallback.
7. `hud` draws the overlay on its own canvas, including speech (`drawSpeech`).

## Residents

| State | Meaning |
| --- | --- |
| `lx, ly` | position in city coordinates |
| `path` | waypoints left to walk, `[x, y, on a bridge]` |
| `place`, `doing` | where they are or are going, and what they are up to |
| `over` | until when an instruction overrides their daily routine |
| `act`, `actEnd` | the gesture being acted out |
| `say` | the speech bubble and when it ends |
| `follow` | walking with the player |

`slotOf` picks the current line of their day. `route` finds a way over pavement corners, crossings and the Main Street and Acosta bridges, so nobody walks on water. A resident far from view moves much faster, so routines keep up with a short day.

## Who decides what

1. `BRAIN.talk` asks the model, if there is one, and waits up to 45 seconds.
2. No model, no answer or a bad answer: `reflex` replies from the resident's own lines, places, events and memory.
3. `director` provides small talk and events when no model does. With a model connected it only fills quiet moments.

On kifer.ai the site's agent takes the model's place in step 1, and the player may also ask it for changes to their own world (`src/21e-kifer.js`).

Every path ends in `doAct`. That is why the built-in city and a model-driven one behave the same way.

## What is remembered, and where

| What | Where | Who can see it |
| --- | --- | --- |
| Your name, times met, up to 8 notes per resident, best scores | your browser, `asciiworld.mem.v1` | only you; the last 3 notes go to the model when you talk |
| City events and residents' diaries | `brain/data/memory.json` | whoever runs the brain |
| Player positions | nowhere; passed on and forgotten | everyone online |
