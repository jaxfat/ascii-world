# ASCII world

A walkable 3D landscape drawn entirely in ASCII characters, rendered live in the browser with a plain `<canvas>` and no libraries.

Islands, beaches, forests, rocky mountains and snowy peaks, with drifting clouds, a moving sun and moon, stars at night and a full day/night cycle.

## Run it

Open `index.html` in any modern browser. No build step or server needed.

## Controls

| Input | Action |
| --- | --- |
| W A S D / arrow keys | Move and turn |
| Mouse drag | Look around |
| Q / E | Fly up / down |
| Shift | Run |
| Touch buttons | Move and fly on phones and tablets |

It starts in **auto tour** mode, gliding over the terrain; any movement key takes over. Panels let you set the time of day, day speed and character detail (Chunky / Normal / Fine).

## How it works

- A 512×512 wrapping heightmap is generated from fractal value noise, with ridged mountains, a sea level, and scattered tree canopies.
- Each frame, a voxel-space style ray sweep runs across the screen columns, front to back, projecting terrain heights into character rows.
- Surface slope and sun direction give each cell a brightness, which picks a glyph from a per-material ramp (water `~ - =`, grass `, ; v Y W`, trees `^ A T & #`, rock and snow `: = + # % @`) and a colour, blended into distance fog.
- Sky cells get a gradient, sun and moon glyphs, twinkling stars and clouds projected onto a plane above the camera.
- Characters are drawn in runs of the same colour per row, keeping it fast enough for 60 fps.
