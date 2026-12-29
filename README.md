# ASCII world

A playable 3D world drawn entirely in ASCII characters, rendered live in the browser with a `<canvas>` (WebGL for the final output, with a 2D fallback) and no libraries.

- `index.html`: **version 9.0**, built from `src/` and `shared/`. Do not edit it by hand
- `src/`, `shared/`: the game's source, and the residents, places and actions as plain data
- `brain/`: connects a local language model to the residents and the city
- `tools/`: build and tests
- `docs/`, `AGENTS.md`: how it works, how to run it and how to hand it over
- `v8.html`: version 8.0, downtown Jacksonville
- `cloudflare/`: the online relay and hosting for playing outside Claude
- `v7.html`: version 7.0, a huge metropolis at the centre of the world
- `v6.html`: version 6.0, online multiplayer
- `v5.html`: version 5.0, a world 100 times bigger, with psychedelic regions and a hollow earth
- `v4.html`: version 4.0, with water reflections, rolling surf, a top-down view, pedestrians, neon signs, matter and the matter printer, and the Words look
- `v3.html`: version 3.0, Metropolis: a skyscraper city, indoor towers, traffic, flying cars you can drive, planes, flying saucers, a rocket and portals
- `v2.html`: version 2.0, the island game with shards, shades and the light staff
- `v1.html`: version 1, the original fly-over landscape

## Run it

Open `index.html` in any modern browser. To let a local model drive the residents, start `start-brain.cmd` (or `node brain/server.mjs`) and open http://localhost:8787. See [docs/BRAIN.md](docs/BRAIN.md).

## Documents

| Read | For |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Rules and map for anyone changing the code, person or model |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | How the pieces fit and how a frame is made |
| [docs/PROTOCOL.md](docs/PROTOCOL.md) | Every action a model can take, and all message formats |
| [docs/BRAIN.md](docs/BRAIN.md) | Setting up a local model, for you or for the public site |
| [docs/OPERATIONS.md](docs/OPERATIONS.md) | Deploys, rollback, secrets, backups |
| [docs/MAINTENANCE.md](docs/MAINTENANCE.md) | Recipes for common changes, and known limits |
| [HANDOFF.md](HANDOFF.md) | Where things stand, what is next, and how Copilot or a local model picks it up |
| [docs/CODEMAP.md](docs/CODEMAP.md) | Every function and where it is (generated) |

## What's new in v9: the residents

Sixteen people live in the city, each with a routine, friends, opinions, a memory of you and something to do together. Press **E** to talk and **O** to see who is about. They work without a model; with one, they can answer anything, and it can direct the weather, lights, traffic, crowds and events through one checked list of actions.

## Online play outside Claude (Cloudflare)

Opened anywhere but inside Claude (on kifer.ai, at the Worker's own address, or as a local file), the game plays online through a small relay on Cloudflare: `wss://ascii-world.kifer-ai.workers.dev/ws`. One Durable Object holds every player's WebSocket and passes each player's position, colour, vehicle and latest shot to the others (up to 100 players, 30 messages a second each, 1.8 KB per message). Players outside Claude get a random colour and a tag like "Player 3F2A". Inside Claude the game keeps using the artifact's room instead.

The `cloudflare/` folder deploys the relay together with the game page:

```powershell
cd cloudflare
npx wrangler deploy
```

The deploy runs the tests, checks that `index.html` was rebuilt from `src/`, and copies it into `public/`.

The game is then at `https://ascii-world.kifer-ai.workers.dev/`.

## What's new in v8: Jacksonville

The city at the centre of the world is now a compressed downtown Jacksonville. Street layout and tower heights follow the real city; distances are squeezed to fit.

- **Skyline:** 35 named buildings with heights in proportion, plus generated offices, brick blocks, garages, car parks, houses and warehouses on spaced lots. Facades have real floors and window bays in true perspective, lit shopfronts, and windows that change through the night.
- **River and bridges:** the St. Johns with both riverwalks, and the Main Street, Acosta, Fuller Warren, Hart, Mathews and Dames Point bridges, all walkable and drivable.
- **Landmarks:** Friendship Fountain, James Weldon Johnson Park, the stadium, arena and ballpark, and the Skyway monorail with stations.
- **Vehicles are solid 3D models:** sedans, SUVs, pickups, taxis, police cars, vans, trucks and buses that obey signals, queue and turn. Cars have a chase view.
- **Activity:** pedestrians, river taxis, sailboats, a tug and a container ship, a news helicopter, dolphins, showers with lightning, and fireworks after dark.
- **Live view:** 18 cameras that switch by themselves.
- **Ultra fine detail X1 to X5:** up to about 127,000 characters in a 1440 x 860 window.

| Input | Action |
| --- | --- |
| L | Live view on / off |
| N / B, P, H | Next / previous camera, hold, hide the overlay |
| T | Chase or driver's view in a car |
| 1 to 5 | Ultra fine detail X1 to X5 |

## What's new in v7: the great Metropolis

Metropolis is rebuilt as one huge city at the exact centre of the world, 1280 cells across (about 100 times the area of the old city). It changes as you go out from the middle:

| Distance from centre | District | What stands there |
| --- | --- | --- |
| 0 to 34 | The heart | A round plaza with the Metropolis portal, around **the Spire**, a 300 m tower you can enter |
| 34 to 150 | The core | Futuristic glass towers up to about 280 m: round, stepped and twin towers, banded with neon that shifts colour, crowned with light at night, with cyan windows |
| 160 to 270 | Midtown | Modern offices and apartment blocks on podiums, 20 to 80 m |
| 270 to 390 | The old town | Brick blocks around courtyards, 9 to 25 m, with small windows |
| 390 to 520 | Terraces | Rows of houses with pitched terracotta or slate roofs and front yards |
| 520 to 640 | Suburbs | Detached houses in gardens with trees, easing out into the countryside |

- **Not a grid:** five ring roads and twelve avenues radiating from the core tie the city together. Between them each district has its own street grid, turned to its own angle and gently warped, so streets meet at odd angles and curve. Only the core keeps a regular grid of superblocks.
- **Varied buildings:** round towers that taper at the edges, setback towers with podiums, twin slabs, flat-roofed brick blocks with parapets, and houses with real pitched roofs.
- **Parks and gardens** are scattered through every district, with trees.
- **Traffic:** cars circle the ring roads, run up and down the avenues and turn at the crossings of the core grid. Flying cars orbit the towers at every height. Pedestrians walk the pavements.
- **Landmarks:** about 90 towers in the core can be entered, each with a lobby, matter printer and Sky Deck. The 12 tallest carry spires, and the 14 tallest carry neon name signs. The sky port with parked flying cars is just north of the centre, and the rocket launches from its pad in the east.
- Planes and flying saucers now fly above the skyline.

The old v3-style city is gone; `v6.html` keeps it.

## What's new in v6: online

Everyone who has the page open at the same time plays in the same world.

- **Other players** appear as figures in their own colour carrying a light staff, with their name floating above them. In a car or flying car they appear as that vehicle. You see their staff shots fly.
- **The HUD** shows how many people are online, and the world map (M) shows other players as `@` in their colours.
- **Both worlds:** you only see players in the same world as you (the surface or the hollow earth). Players inside a tower are hidden from the street.
- **Each player keeps their own game.** Shards, shades, matter and upgrades belong to each player, and so does the time of day.

**How it works:** the world is generated from the same formulas on every screen, so only the players themselves travel over the network. Each page shares its position, world, vehicle, colour and latest shot about ten times a second, and draws everyone else's, gliding them smoothly between updates. Everything it hears from other players is checked and clamped before use.

**Where it works:** online play uses the live room of the Claude artifact, so it works when the page is opened as that artifact by people it is shared with. Opened as a plain file, the game runs as before, single player.

## What's new in v5

- **A world 100 times bigger:** 5120 x 5120 cells instead of 512 x 512, with continents and open oceans. It is far too big to hold in memory at once, so it is generated as you travel (see How it works). Metropolis is still where you start.
- **Psychedelic regions** cover about a fifth of the land:
  - **The Crystal Forest:** glassy ground that glints, and crystal spires that cycle through every colour.
  - **The Fungus Fields:** dark violet ground scattered with glowing spores, and giant neon mushrooms that pulse at night.
  - **The Rainbow Desert:** dunes in bands of colour that flow across the sand.
  - **Strange lakes** in these lands are violet, acid green or rainbow, and glow after dark.
  - Over all of them the sky pulses through colours, with **auroras** rippling overhead. The region's name appears as you cross into it.
- **The hollow earth:** eight cave mouths, each marked by a column of rising embers, lead down inside the planet. There a small sun wanders low around the rim and it is always day. The far side of the inner world arches overhead where the sky would be. Below are terraced mesas, a glowing Lumen Sea, fungus jungles, crystal fields and basalt glowing with seams of lava. No shades follow you down. Walk into a shaft of light to climb back up to the cave you came from.
- **Shards across both worlds:** nine on the surface (three within reach of the city) and three in the hollow earth. The compass shows the ones in the world you're in.
- **Portals** now span the whole planet: Metropolis, the Crystal Forest, the Desert, the Fungus Fields, the Mountains, the Rainbow Desert, the Meadows and the Beach.
- **World map (M):** the whole world, or the whole hollow earth, with the city (`#`), caves (`n`), portals (`O`) and shards (`*`).

## What's new in v4

Each feature borrows one idea from an existing ASCII game.

- **Water reflections** (after ASCIICKER): lakes and the sea mirror the shore, trees and towers above them with a slight ripple. At night lit windows streak across the water.
- **Rolling surf** (after DUHASM): wave crests roll in toward every beach and break into white foam at the shoreline.
- **Top-down view** (after Ultimate ADOM): press **V** to switch to a north-up map of the world, drawn live with lighting, roofs, traffic and people. WASD moves you across it and the mouse wheel zooms. Press **V** again to go back to 3D.
- **Pedestrians** (after the Grow Now! Games ASCII city): 80 people walk the pavements around the city blocks.
- **Neon signs:** the 14 tallest towers carry their names in flickering neon on the roof edge.
- **Matter** (after Effulgence RPG): a banished shade scrambles into glyphs and breaks into violet matter that flies to you. The HUD shows how much you hold.
- **Matter printer:** a printer stands in every tower lobby and on every Sky Deck. Walk into it to spend matter on the next upgrade:

  | Upgrade | Matter | Effect |
  | --- | --- | --- |
  | Focus lens | 5 | +1 staff charge |
  | Shell heart | 8 | A 4th heart |
  | Spring boots | 8 | Run faster |
  | Seeker prism | 12 | Wider aim assist, and bolts curve toward shades |
  | Second shell | 16 | A 5th heart |

- **Words look** (after Torizon Telecom): a Lab checkbox that spells the world out by name. Grass is drawn as `GRASS`, water as `WATER`, trees as `PINE`, towers in the letters of their own names, cars as `CAR`.

## Metropolis (v3)

The game now starts at the west gate of **Metropolis**, a 128 x 128 city of skyscrapers on a grid of streets.

- **Towers:** about 55 skyscrapers, tallest at the centre (up to about 100 m). Facades show floors, pillars and windows: by day the glass reflects the sky, and at night random windows light up. The five tallest towers carry spires with blinking red lights. Towers are solid: you slide along their walls.
- **Streets:** asphalt with dashed centre lines, plazas, small parks and street lamps. At night the street lights warm the city floor.
- **Traffic:** cars drive the street grid and turn at intersections. Flying cars cruise above the streets at several altitudes.
- **Drive:** press **G** next to any car or flying car to get in, and **G** again to get out. Parked flying cars wait at the sky port just north of the city centre. A flying car can fly at night (you can't, on foot). Shades can't reach you while you're in a vehicle.
- **Indoors:** walk through a tower's glowing door to enter its lobby. The elevator at the back goes to the Sky Deck on the top floor, with floor-to-ceiling glass looking out over the real city. Green terminals restore your hearts and staff. Walk into the glass exit doors to leave. Shades can't follow you inside.
- **Sky:** planes cross the island high up with blinking lights, and two flying saucers drift over the city. At night the saucers shine tractor beams down.
- **Rocket:** a rocket stands on the launch pad in the south-east corner of the city. Every 95 seconds it counts down (you'll see the countdown when you're near) and launches on a plume of fire and smoke, then a new one is rolled out.
- **Portals:** walk into a swirling portal to jump to the next one. There is one in the plaza north-west of the city centre, and others in the desert, the mountains, the meadows and on the beach. The minimap shows them as `O`.
- Shades don't spawn inside the lit city.

## The game

Twelve glowing shards rest inside stone circles around the island. A compass across the top points to the remaining shards and shows how far away the nearest one is. Walk or fly into a shard to collect it.

### Night

When the sun sets, **shades** come out: hunched ASCII creatures with glowing red eyes that track you across the island.

- They move a little slower than you walk at deep night and much slower than you run (Shift), and they wade badly through water.
- You can't fly at night.
- You have three hearts (`<3`). A shade that reaches you takes one and knocks you back. Lose all three and you wake in the nearest stone circle you've claimed, or where you started.
- A stone circle whose shard you hold is a **sanctuary**: shades can't enter it.
- Your **light staff** fires bolts of light (click, or X). Two hits banish a shade in a shower of sparks, and each hit stuns it and knocks it back. A gentle aim assist pulls bolts toward a shade near the crosshair.
- The staff holds 4 charges and refills about one every 1.25 seconds. Every 3 shards you collect add another charge, up to 8.
- At dawn the shades dissolve and your hearts refill.
- The HUD shows your hearts, a day/night countdown, a warning when shades are near, `!` marks on the compass and map, and a red flash when you're hit, plus your staff's charges. The Lab panel can turn night creatures off.

### Controls

| Input | Action |
| --- | --- |
| W / S | Forward / back |
| A / D | Strafe |
| Arrow keys | Move and turn |
| Mouse | Look (click the world to capture the mouse, Esc to release); drag also works |
| Space | Jump (walking) or climb (flying) |
| E | Descend while flying |
| F | Toggle walk / fly |
| G | Get in / out of a car or flying car, or leave a building |
| M | Toggle the world map |
| V | Toggle the top-down view (mouse wheel zooms) |
| Click (mouse captured) or X | Fire the light staff |
| Shift | Run |
| Touch buttons | Move, jump, fly, map, fire and get in / out on phones and tablets |

## The Lab panel

| Setting | Options | What it shows |
| --- | --- | --- |
| Look | Natural, Vivid, Phosphor, Ink on paper | Colour grading of the whole scene |
| Cell tint | Off, Soft, Rich | A dim wash of each glyph's colour behind it: off is pure characters, rich is close to pixel art |
| Detail | Chunky, Normal, Fine, Ultra | Font size, so the number of characters on screen |
| Sun shadows | on / off | Cast shadows from hills and mountains |
| Outlines | on / off | Rim light and `/ ^ \` glyphs along silhouettes |
| Objects | on / off | Trees, cacti, boulders, standing stones, shards and birds |
| Night creatures | on / off | The shades that hunt you after dark |
| Words | on / off | Spell everything out with the letters of its name |
| Time, Day speed | sliders | Sun position and how fast the day turns |

## How it works

- **Streaming world:** every cell of the 5120×5120 world (and of the hollow earth) is a pure function of its position, so nothing has to be stored. The game keeps a 1024×1024 window of cells around you as a ring buffer, where world cell (x, y) lives at (x mod 1024, y mod 1024). As you move, the 64×64 tiles coming into reach are generated nearest first, a few milliseconds per frame, together with their slopes, shading, colours and trees. The view distance is 440 cells, inside the window.
- **Terrain:** a wrapping heightmap from fractal value noise with ridged mountains. A second noise field (moisture) sets biomes: beaches, cactus desert with banded dunes, grassland from dry yellow to lush green, flower meadows, forest canopy, layered rock and snow. Shallow water is turquoise and deepens to navy.
- **Lighting:** per-cell normals, sun or moon direction, ambient occlusion from a blurred heightmap, cast shadows updated a few rows per frame, and moving cloud shadows sampled from the same texture as the sky clouds.
- **Rendering:** a voxel-space ray sweep across screen columns, front to back. Brightness picks a glyph from a per-material ramp, steep rock facing left or right becomes `/` or `\`, and distance fades into the horizon colour. A depth buffer per character cell lets sprites sit correctly in front of and behind terrain.
- **Sprites:** ASCII art at several sizes (level of detail), picked by on-screen height: pines, oaks, saguaro cacti, boulders, rune stones and shards, plus cars, flying cars, planes, saucers, the rocket, portals, lamps, doors and spires. Birds flap between two frames.
- **City:** buildings are raised blocks in the same heightmap, so the voxel renderer draws them for free. Each building cell picks a glyph per screen row from the world height of that row, which gives floors, pillars and windows.
- **Indoors:** a separate grid raycaster draws the lobby and Sky Deck walls, floors and lit ceilings. It is drawn over the normal outdoor render (with your own tower removed), and window glass is simply left undrawn, so you see the real city through it.
- **Sky:** gradient, sun with glow, moon, twinkling stars, and clouds projected onto a plane above the camera.
- **Output:** characters are drawn in runs of the same colour per row, with colours quantised to 15 bits.
