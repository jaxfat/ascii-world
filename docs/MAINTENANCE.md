# Maintenance: how to do common things

After any of these: `node tools/build.mjs`, `node tools/test.mjs`, then look at it in a browser.

## Add or change a resident

1. Copy an entry in `shared/cast.json` and give it a new lower-case `id`.
2. `day` is a list of `[hour, place, activity]` with rising hours. If the activity contains the word running, walking, patrol or stretch, they keep moving.
3. `lines` needs `hi`, `again`, `idle`, `rain`, `night`, `tip` and `bye`. Two or three each is plenty. Plain ASCII.
4. `about` says what they think of at least one other resident.
5. `look`: colours, height, `hat` (cap, beanie, band, sun, hard, flat, foil or null) and `prop`. A new prop is drawn in `prop3` in `src/21b-residents.js`.
6. `deal` is their activity. Reuse one, or write a new one as below.

## Add an activity

Add a function to `DEALS` in `src/21c-talk.js`. It receives the resident. Usual ingredients:

- `sayBack(r, text)`: they speak, in the panel and in a bubble
- `buttons([[label, function], ...])`: offer choices
- `choices(r)`: go back to the usual buttons. Always end with this, or with `closeTalk(true)`
- `doAct({...})`: change the world
- `note(r, text)`: they remember it. Write it to follow "Last time, "
- `S.way = {x, y, name}`: a `+` on the player's compass

## Add a place

Add it to `shared/places.json`: `x` east and `y` south of the city centre, `area` how far people spread out. The tests check it is open ground and can be reached without crossing water.

## Change the city

`src/02-city.js`. Named buildings are the list `LM`, by block `b: [column, row]`; `lmH` gives each shape its height. Streets are named in `VN`, `VS` and `HN`. Bridges are `BRG`.

## Change how a model behaves

Prompts are `talkPrompt` and `directPrompt` in `brain/mind.mjs`. Keep them short: the tests hold them to a size that suits small models. Try a change with a few different residents and a deliberately rude visitor.

## Looking at it properly

The tests run the game without drawing it. They cannot see a floating car or unreadable text. In a browser, check:

- street level by day and by night, and in rain (Lab panel)
- one conversation, and one activity from start to finish
- the live view (L), stepping through the cameras with N
- detail 1 and 5
- a phone, or a narrow window

## Known limits

- **Time of day is shared only while others are online,** and not by a player who set the time or the day speed themselves. An activity that changes the hour holds it for four minutes on that player's screen. Residents are then in the same places, but not in the same steps.
- **Residents step around each other, you, trees and lamps** (`manners` in `src/21b-residents.js`), but not cars or the unnamed crowd. One who is boxed in for two seconds squeezes through, so brief overlaps still happen.
- **A player's conversation is not seen by other players.**
- **The day is short.** At the default speed it lasts about seven minutes, so routines are brisk.
- **Sound** is one small synthesiser, used only for the busker.
- **Distances in the city are squeezed** and its interiors are generic.
- **The 2D fallback is slow** at fine detail. It is only for browsers without WebGL 2.
- **Players' positions are trusted** within limits. The game has no scores worth cheating for.
- **Two or more players with a real model has only been tested by simulation.**
