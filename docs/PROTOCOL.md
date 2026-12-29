# Protocol

How a brain and the game talk. Anything that speaks this can run the city: another model, a script, or a person with a keyboard.

## Actions

An action is a JSON object: `{"do": "fireworks", "count": 6, "place": "plaza"}`. The full list lives in `shared/actions.json`.

| Action | What it does | Arguments | Who may use it |
| --- | --- | --- | --- |
| `weather` | Change the weather for everyone nearby. | `kind`: one of clear, rain, storm, auto; `minutes`: 1 to 30 (default 4) | anyone |
| `fog` | Roll in fog. 0 clears it, 1 is thick. | `amount`: 0 to 1 (default 0.6); `minutes`: 1 to 30 (default 4) | anyone |
| `time` | Glide to a time of day, 0 to 24. 20.5 is a good dark evening, 7 is dawn. | `hour`: 0 to 24 | director only |
| `fireworks` | Launch fireworks over a place. Best after dark. | `count`: 1 to 12 (default 5); `place`: a place id (default plaza) | anyone |
| `meteors` | A shower of shooting stars. Night only. | `count`: 3 to 40 (default 16) | anyone |
| `dolphins` | Dolphins leap in the St. Johns River. | `count`: 1 to 12 (default 5) | anyone |
| `traffic` | Set how the traffic behaves. | `mode`: one of normal, calm, rush, stopped; `minutes`: 1 to 15 (default 3) | director only |
| `lights` | Change the city's lights at night: blackout, rainbow, or one named colour. | `mode`: one of normal, blackout, rainbow, teal, gold, pink, red, blue, green, white; `minutes`: 1 to 15 (default 3) | anyone |
| `crowd` | People gather at a place and dance, cheer or just watch. | `place`: a place id; `mood`: one of dance, cheer, watch (default watch); `minutes`: 1 to 10 (default 3) | director only |
| `sign` | Put a word on the stadium's big board. Letters and spaces only. | `text`: text, up to 10 characters, letters and spaces | director only |
| `saucers` | Show or hide the flying saucers over downtown. | `on`: true or false (default true); `minutes`: 1 to 15 (default 3) | director only |
| `rocket` | Start the ten second countdown at Cecil Spaceport, west of town. | none | anyone |
| `music` | Someone plays a short tune. | `mood`: one of happy, slow, spooky, funk (default happy) | anyone |
| `headline` | A line of local news across the top of the screen. | `text`: text, up to 90 characters | director only |
| `say` | A resident says one short line out loud. | `npc`: a resident id; `text`: text, up to 160 characters | anyone |
| `go` | A resident walks to a place. | `npc`: a resident id; `place`: a place id; `minutes`: 1 to 20 (default 5) | anyone |
| `meet` | One resident walks over to another so they can talk. | `npc`: a resident id; `with`: a resident id | director only |
| `gesture` | A resident acts something out. | `npc`: a resident id; `act`: one of wave, dance, cheer, point, think, laugh, bow | anyone |
| `mood` | Change how a resident feels. | `npc`: a resident id; `mood`: one of cheerful, calm, excited, grumpy, worried, sad, curious, proud | anyone |
| `follow` | A resident follows the person they are talking to, or stops. | `npc`: a resident id; `on`: true or false (default true) | anyone |
| `offer` | A resident offers their special activity again (the button in the chat). | `npc`: a resident id | anyone |
| `dayspeed` | How fast days pass for the player. 0 stops time. | `speed`: 0 to 1 | the player's own wishes |
| `shades` | Night creatures on or off. | `on`: true or false | the player's own wishes |
| `summon` | Call shades to the player. Night only. | `count`: 1 to 5 (default 2) | the player's own wishes |
| `portal` | Send the player through a portal, by its name. | `to`: text, up to 40 characters | the player's own wishes |
| `hollow` | Take the player down into the hollow earth. | none | the player's own wishes |
| `surface` | Bring the player back up from the hollow earth. | none | the player's own wishes |
| `fly` | The player flies or walks. | `on`: true or false | the player's own wishes |
| `heal` | Full hearts and staff charge. | none | the player's own wishes |
| `matter` | Give matter, spent at tower printers. | `count`: 1 to 10 (default 3) | the player's own wishes |
| `look` | Colour grading of the whole view. | `name`: one of natural, vivid, phosphor, ink | the player's own wishes |
| `words` | Spell everything out with its own name. | `on`: true or false | the player's own wishes |
| `view` | Top-down map view, or 3D. | `top`: true or false | the player's own wishes |
| `map` | The world map overlay. | `on`: true or false | the player's own wishes |

**Director only** actions are refused when they come from a reply to a visitor. A reply can still change the weather or launch fireworks, but only on that visitor's own screen. What the director does is seen by everyone. **The player's own wishes** can only come from that player asking KIFER on kifer.ai: no director or resident may use them, because they move the player or change their view.

`cleanAction` in `shared/validate.mjs` checks every action twice: in the brain, and again in the browser. Unknown actions and unknown ids are refused, numbers are clamped, extra fields are dropped, and text is cut to length and to plain ASCII. The brain also drops any reply, headline or line that `brain/words.mjs` finds unfit: rude words, links, addresses and phone numbers.

## On your own computer: HTTP

The brain listens on `http://127.0.0.1:8787` only. Requests from other sites are refused.

| Request | Body | Answer |
| --- | --- | --- |
| `GET /` | | the game |
| `GET /brain/health` | | `{"ok": true, "model": "...", "problem": "", "relay": "off"}` |
| `POST /brain/talk` | a talk context | `{"text": "...", "acts": [...], "note": "..."}`; an empty text means "use the built-in personality" |
| `POST /brain/director` | an observation | `{"acts": [...]}` |

With no model available, both POST requests answer 503.

**Talk context**

```json
{"npc": "earl", "text": "what the visitor typed", "name": "Jax", "met": 3, "notes": ["you landed a 9 pound redfish"],
 "mood": "calm", "doing": "fishing", "place": "southwalk",
 "hist": [{"who": "Visitor", "text": "..."}, {"who": "You", "text": "..."}], "obs": {}}
```

**Observation.** Ids and numbers only. Because the director's words reach everyone, an observation must never carry free text.

```json
{"hour": 20.5, "wet": 0, "at": "plaza", "near": ["pix", "boom"], "traffic": "normal", "lights": "teal",
 "online": 2, "res": [["earl", "southwalk", "calm", 0]]}
```

`res` lists each resident: id, place, mood, and 1 if they are walking.

## On the public site: WebSocket

Players connect to `/ws`. The brain connects out to `/brain` with the header `Authorization: Bearer <BRAIN_KEY>`.

| Message | From, to | Meaning |
| --- | --- | --- |
| `{"t":"p","p":{...}}` | player, everyone | position and appearance |
| `{"t":"hi","me":"id","peers":[...],"now":0}` | relay, player | welcome, with the relay's clock in milliseconds, so that every player's day runs together |
| `{"t":"bye","id":"..."}` | relay, players | someone left |
| `{"t":"say","q":1,"c":{talk context}}` | player, brain | a question. The relay adds `id` |
| `{"t":"obs","o":{observation}}` | player, brain | what is going on. The relay adds `id` |
| `{"t":"ready","model":"..."}` | brain, relay | the brain is able to answer |
| `{"t":"brain","on":true,"model":"..."}` | relay, players | a brain is, or is not, connected |
| `{"t":"rep","id":"...","q":1,"text":"...","acts":[],"note":""}` | brain, one player | the answer |
| `{"t":"act","acts":[...],"to":"id"}` | brain, players | city events. Without `to`, for everyone |
| `{"t":"join","id":"..."}` | relay, brain | a player arrived |

**Limits, in `cloudflare/worker.js`:** 100 players, 30 messages a second each, 1,800 characters per player message, 8,000 per brain message, one question every 2 seconds and 25 every 5 minutes per player, one observation every 20 seconds per player. Only one brain is connected at a time; a new one replaces the old.

## On kifer.ai: the site's agent

The game runs in the arcade frame on the same address, reads `KIFER_CONFIG.agentEndpoint` from the page around it, and posts `{"messages":[{"role":"user","content":"..."}]}` with the site's sign-in. The answer is plain text or a stream that contains one JSON object: `{"say":"...","acts":[...],"note":"..."}`. The agent allows 4,000 characters a message and ten messages a minute. The frame also passes `arcade-pause` and `arcade-show`, and the game sends `{"game":"asciiworld","nav":"F1"}` to `F4`.

## Adding an action

1. Describe it in `shared/actions.json`. Use `"who": "director"` unless a visitor's conversation should be able to cause it.
2. Add a `case` in `doAct` in `src/21a-powers.js`. If it lasts, make it end by itself in `powersStep`.
3. If it is a big change, give it a pause in `COOL` in `brain/mind.mjs`.
4. Add it to the table above. Build, then test. The tests run every action once.
