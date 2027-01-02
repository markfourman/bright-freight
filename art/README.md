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
| `area-long-tunnel` | In the game since 1.3. Made in code (`tools/tunnel.py`) with texture from the quarry and yard paintings. The prompt below still works if Mark wants a painted one |
| `area-old-quarry`, `area-timber-camp` | In the game from version 1.2, from Mark's second set of Gemini pictures. The middle was darkened for the board |
| `old-timber`, with `-angry` and `-friendly` | In the game: the Timber Camp's boss |
| `beast-` (eight pictures) | In the game: the beasts at the forks. Their angry look is drawn in code, and beaten they leave instead of making friends |
| `title`, `logo` | In the game: the home screen. The same name, as painted letters |
| `icon-watch`, `icon-tools`, `icon-prism`, `icon-lantern` | In the game: the four small buttons on the home screen |
| `story-7-station` | In the game: the last picture of the ending, and the top of the album once the Director is beaten |
| `v3.5/` | The start picture and the icon painting of 3.5, the old icon it follows and the start mock-up. `tools/art35.py` and `tools/brand.py` read them |
| `icon-beam.png` | The app icon chosen on December 26, 2026: a close crop of Mark's Gemini painting of the blue engine with the big beam. All icon sizes come from this crop; the Android and maskable ones show more of the painting around it |
| `icon.jpg` | The icon used from version 1.1 to 1.2, made by Mark with Gemini |
| `story-1` to `story-5` | In the game: the six-picture opening. `story-2b` is the second picture and `story-2` the third. `story-3` had a cream border, cropped off in the game's copy |

Runaway Ray keeps his smaller first picture on purpose; his angry look is drawn in code. `store/play-banner-1024x500.png` is for the Play Store page only.

## Prompt for the Long Tunnel

For Gemini. Upright, 9:16, at the largest size offered. Attach `area-night-yard` as the style example. Keep the middle dark and calm, because the board sits there. No text, letters or numbers anywhere.

**Long Tunnel** (save as `area-long-tunnel`):

> Background painting for a mobile game, 1930s cartoon poster style with ink outlines and painted shading, matching the attached picture. The inside of a very long brick railway tunnel at night, looking straight along the track: ribbed arches getting smaller into darkness, wet bricks, old signal lamps glowing dim violet and amber along the walls, a faint ghostly mist over the rails. Two lamps near the front, one on each side. Deep violet, indigo and soot black. The middle of the picture is dark, simple and nearly empty. No people, no text.

## Version 2.0

`v2/` holds every picture from Mark's three Gemini zips of December 27, 2026 (a: game_art_assets, b: playing-card-assets, c: poster_style_images), spares included. `tools/cards.py` says which became which card; it reads the unpacked zips.

## Version 2.5

`v2.5/` holds Mark's picks from December 28, 2026, and `v2.5/spare/` the rest. `tools/art25.py` makes the game's copies: `python3 tools/art25.py`. The two sets of numbers go into the exact places of `digits.webp`, so all three fit the same style rules.

## Version 3.0

`v3/` holds the picks from Mark's three Gemini zips of December 29, 2026 (a: pictures-3.0, b: railway-lighthouse-artwork-pack, c: roguelike-3.0-artwork-all-versions), and `v3/spare/` the rest. `tools/art30.py` makes the game's copies. `docs/BUILD-3.0.md` says what each is for.
