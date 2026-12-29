# Changelog

## 9.2.0
- On kifer.ai, the site's AI (KIFER) speaks for the residents and grants wishes: press K
- Thirteen new actions that only the player's own wishes may use
- The arcade frame's pause and F-keys work again

## 9.1.0
- Residents step around each other, you, trees and lamps
- With other players online, everyone shares the same time of day
- A word filter for what a model says

## 9.0.1
Two new rainy-day lines for Earl.

## 9.0.0

**In the game**
- Sixteen named residents with daily routines, moods, friends and memories of you. Press E to talk, O to see who is about.
- Sixteen activities: fishing, a river taxi, songs, weather, shooting stars, a race, repainting the skyline, traffic, fireworks, dolphins, the Skyway, shard hints, a dog, a taxi, a rocket and saucers.
- People act things out: waving, dancing, cheering, umbrellas in the rain, running from staff fire, gathering in crowds.
- The city can change: fog, storms, light colours, blackout, traffic, headlines, the stadium board.

**Behind it**
- One checked list of actions (`shared/actions.json`) is the only way a model, or the built-in director, changes the world.
- `brain/`: a small server that connects a local model to the game, on one computer or for the public site.
- The relay gained a `/brain` socket, closed unless the `BRAIN_KEY` secret is set.
- The single file became modules in `src/`, built by `tools/build.mjs`, with tests that also guard every deploy.

## 8.0.0
Downtown Jacksonville, 3D cars, the live view, weather, ultra fine detail. Kept as `v8.html`.

## 7.0.0
The circular metropolis. Kept as `v7.html` and as the tag `v7.0`.

Older versions are `v1.html` to `v6.html`.
