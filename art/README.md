# Original pictures

Made by Mark with Google Gemini, kept at full size. Smaller copies used by the game are in `src/art/`.

| Picture | Where it goes |
|---|---|
| `king-pallet`, `switchmaster-spike`, `captain-pinch`, `swipes`, `midnight-express` | In the game: normal, `-angry` under half health, `-friendly` when beaten. Garbled lettering on Pinch's container is painted out in the game's copies |
| `area-warehouse`, `area-night-yard`, `area-drowned-harbour` | In the game: behind the board in each area |
| `area-ember-forge`, `area-frozen-pass`, `area-clock-tower` | In the game: behind the board in each area |
| `cerberus`, `ymir`, `director-clockwork`, with `-angry` and `-friendly` | In the game: normal, `-angry` under half health, `-friendly` when beaten |
| `screen-shop`, `story-run-lost` | In the game: the shop, and the losing screen |
| `screen-map` | In the game: the map (`src/world.js`). The names are real text |
| `story-6-ending` | In the game: only after the Director is beaten |
| `baron-brick`, with `-angry` and `-friendly` | In the game: the Old Quarry's boss |
| `area-old-quarry`, `area-long-tunnel` | In the game, but **placeholders**: made in code from the painted areas, until Mark has painted ones. Prompts are below |
| `icon.jpg` | The app icon from version 1.1, made by Mark with Gemini. The store and web icons are its 800-pixel square from (112, 130); the maskable icon is the whole picture; the Android one is padded so 860 pixels show |
| `story-1` to `story-5` | In the game: the six-picture opening. `story-2b` is the second picture and `story-2` the third. `story-3` had a cream border, cropped off in the game's copy |

Runaway Ray keeps his smaller first picture on purpose; his angry look is drawn in code. `store/play-banner-1024x500.png` is for the Play Store page only.

## Prompts for the two new areas

For Gemini, one at a time. Upright, 9:16, at the largest size offered. Attach `area-night-yard` as the style example. Keep the middle dark and calm, because the board sits there. No text, letters or numbers anywhere.

**Old Quarry** (save as `area-old-quarry`):

> Background painting for a mobile game, 1930s cartoon poster style with ink outlines and painted shading, matching the attached picture. An abandoned stone quarry at night: tall cut cliffs in steps on both sides, a leaning wooden crane, mine carts on a narrow track, loose boulders balanced on ledges, dust in the lamplight. Two warm brass lanterns, one on each side. Rust, sandstone and deep blue shadow. The middle of the picture is dark, simple and nearly empty. No people, no text.

**Long Tunnel** (save as `area-long-tunnel`):

> Background painting for a mobile game, 1930s cartoon poster style with ink outlines and painted shading, matching the attached picture. The inside of a very long brick railway tunnel at night, looking straight along the track: ribbed arches getting smaller into darkness, wet bricks, old signal lamps glowing dim violet and amber along the walls, a faint ghostly mist over the rails. Two lamps near the front, one on each side. Deep violet, indigo and soot black. The middle of the picture is dark, simple and nearly empty. No people, no text.
