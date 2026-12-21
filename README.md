# ASCII world

A playable 3D island drawn entirely in ASCII characters, rendered live in the browser with a plain `<canvas>` and no libraries.

- `index.html`: **version 2.0** (playable, with a Lab panel for comparing looks)
- `v1.html`: version 1, the original fly-over landscape

## Run it

Open `index.html` in any modern browser. No build step or server needed.

## The game (v2)

Twelve glowing shards rest inside stone circles around the island. A compass across the top points to the remaining shards and shows how far away the nearest one is. Walk or fly into a shard to collect it.

| Input | Action |
| --- | --- |
| W / S | Forward / back |
| A / D | Strafe |
| Arrow keys | Move and turn |
| Mouse | Look (click the world to capture the mouse, Esc to release); drag also works |
| Space | Jump (walking) or climb (flying) |
| E | Descend while flying |
| F | Toggle walk / fly |
| M | Toggle the ASCII minimap |
| Shift | Run |
| Touch buttons | Move, jump, fly and map on phones and tablets |

## The Lab panel

| Setting | Options | What it shows |
| --- | --- | --- |
| Look | Natural, Vivid, Phosphor, Ink on paper | Colour grading of the whole scene |
| Cell tint | Off, Soft, Rich | A dim wash of each glyph's colour behind it: off is pure characters, rich is close to pixel art |
| Detail | Chunky, Normal, Fine, Ultra | Font size, so the number of characters on screen |
| Sun shadows | on / off | Cast shadows from hills and mountains |
| Outlines | on / off | Rim light and `/ ^ \` glyphs along silhouettes |
| Objects | on / off | Trees, cacti, boulders, standing stones, shards and birds |
| Time, Day speed | sliders | Sun position and how fast the day turns |

## How it works

- **Terrain:** a 512×512 wrapping heightmap from fractal value noise with ridged mountains. A second noise field (moisture) sets biomes: beaches, cactus desert with banded dunes, grassland from dry yellow to lush green, flower meadows, forest canopy, layered rock and snow. Shallow water is turquoise and deepens to navy.
- **Lighting:** per-cell normals, sun or moon direction, ambient occlusion from a blurred heightmap, cast shadows updated a few rows per frame, and moving cloud shadows sampled from the same texture as the sky clouds.
- **Rendering:** a voxel-space ray sweep across screen columns, front to back. Brightness picks a glyph from a per-material ramp, steep rock facing left or right becomes `/` or `\`, and distance fades into the horizon colour. A depth buffer per character cell lets sprites sit correctly in front of and behind terrain.
- **Sprites:** ASCII art at several sizes (level of detail), picked by on-screen height: pines, oaks, saguaro cacti, boulders, rune stones and shards. Birds flap between two frames.
- **Sky:** gradient, sun with glow, moon, twinkling stars, and clouds projected onto a plane above the camera.
- **Output:** characters are drawn in runs of the same colour per row, with colours quantised to 15 bits.
