# Build 3.4: smoother, calmer, and a new engine

Written January 1, 2027, from Mark's notes after playing 3.3. **Nothing here is built yet.** The live game is 3.3.0 (version code 15). Build 3.4.0 (version code 16) on branch `v3.4`. The rules stay at 18: this is sound, pictures and movement only, so no save, code or leaderboard may change.

Read `docs/HANDOFF.md` and `CLAUDE.md` first. Mark is low on usage: work in this order, commit and push after each step, and if he says "continue", go on from the last commit. "Checked" means seen in the running game or in the code. "Mark heard" means only he has heard it, because Claude can't listen.

## 1. Bugs, with their causes

| # | Mark's note | What was found | Fix |
|---|---|---|---|
| 1 | The train noise sounds twice: opening, after a win, and moving on the map | Checked in code. `play("whistle")` is called once, but each of its three versions is two or three blasts. After a win, "win" plays over it and "chuff" follows 1.15 s later. On the map, "chuff" starts together with it | One blast. Never whistle and chuff together. See 2a |
| 2 | The train noise is low and odd | Checked in code. It is plain square waves at 523 to 932 Hz. 3.3 added two versions, both with lower notes than the old one (587, 740, 880) | New horn, see 2a |
| 3 | Album and other menus flash the old and new screen | Checked, filmed frame by frame. The window fades in see-through over the title, so for about 0.2 s the logo, buttons and album cards show through each other. Cause: `dialog{opacity:0;transition:opacity .2s}`, `style.css` line 272 | The window must be solid from its first frame and slide up. Only the dark backdrop fades. Same when closing. Also check menus that replace another menu |
| 4 | Birds, and beach noises at Cerberus | Checked in code. Birds are the Timber Camp's `bird`. Cerberus lives in the Ember Forge, whose background is low noise that swells every 3 s, which is very likely the "surf". The harbour and pass use the same trick | Remove every noise bed and most small sounds, see 2b |
| 5 | Too many music changes | Checked. Every order, shop and boss starts another tune from bar 0, after a gap of about 0.12 s and with no fade. 3.3 also changes the instruments | See 2c |
| 6 | Boss voices come too late | Checked in code. On arrival the voice waits 1.1 s, and the files begin with about 0.1 s of silence, but the boss's card is up after 0.5 s. A slow phone may add up to 1.5 s more (`LATE`) | See 2d |
| 7 | The train is cut off in transitions | Checked, filmed on a 390 px wide screen. The engine's nose is at the right edge from the start, so it is never seen whole. Most of the 2.7 s goes to loading crates | See 3a |

## 2. Sound

**2a. Horn.** One blast, about 0.9 s, soft start and end, a little echo. Modern diesel horns play a chord, so use 4 or 5 notes together, higher and brighter than now, with rounded waves, not square. Use it in two places only: the first tap on the opening screen, and the train leaving after the last order of an area. An ordinary win has only the "win" notes and a soft engine hum as the train passes. Map travel has only the hum. Replace "chuff" with that hum everywhere, since the new engine is a diesel.

**2b. Surroundings.** Delete all the noise beds. Keep only sounds that belong to the place: a hammer on an anvil in the forge, a clock in the Clock Tower, a drip in the tunnel. Nothing in the other areas. Play one at most every 40 to 70 s, never in a boss fight, never twice in a row the same way. Glass clinks and crate notes from 3.3: go back to the 3.2.1 sounds.

**2c. Music.** Go back to the 3.2.1 soundtrack (commit `3670303`): its tunes, and every tune on its original instruments (`BANDS[0]`). Turn off the other three bands and the four-bar drum rests.
- Use a few of the 22 new tunes, as extras only: one for special orders, one for the endless ride after order 15, and second boss tunes from climb level 3 up. Delete the rest, and `tools/compose.mjs` if it is no longer needed.
- Fewer changes: one tune for both ordinary orders in an area, and one shop tune for a whole run, also used for map, fork and workshop.
- Coming back to a tune continues where it stopped, not at bar 0.
- Crossfade every change over about 1 second, starting on a bar line. This needs two music channels in `sound.js`. Bosses may come in faster (0.4 s). No silence between tunes, except the heartbeat before the last shot, which stays.
- A run carried on must still sound the same (tested).

**2d. Voices.** Start the arrival line as the card lands: wait 0.45 s, not 1.1. Skip the silence at the start of each file when playing (find the first sound after decoding; don't edit Mark's recordings). Decode a boss's lines while the order before him is played, so nothing is decoded late. Lower `LATE` to 400. Check the other two moments too: the angry line (now 0.25 s after he attacks) and the freed line (now 0.5 s after the card opens). `pinch_freed_en` has a pause after 0.86 s: leave it, it is part of the line.

**2e. Creature sounds.** The eight beasts get short cries without words, like a monster game: on arrival, when angry, and when beaten. About 0.4 to 1.2 s, made in code like the other effects, each clearly different. They follow the Voices slider, obey the same rules as boss voices, and never play over one. Their text stays on the screen. This doesn't break the "no artificial voices" rule, which is about the bosses' spoken lines.

| Beast | Idea |
|---|---|
| Ticket Griffin | eagle screech falling into a growl |
| Stormbird | sharp shriek with an electric crackle |
| Undertow | deep bubbling gulp |
| Cinder Wyrm | hiss growing into a roar |
| Iron Bison | heavy snort, then a metal stomp |
| Stone Giant | slow grinding rumble |
| Rail Creeper | quick clicks and a squeak |
| The Watcher | two hollow, eerie hoots |

## 3. Movement

**3a. Train after a win** (`sendOff` and the two train drawings in `view.js`). The crates are already on the wagons when it appears. It rolls in from the left, slows with the **whole engine in the middle of the screen**, then pulls away to the right until the last wagon is gone. About 2.2 s in all, a tap still speeds it up. On narrow phones make the train small enough that the whole engine fits with some room. Fireworks stay. Film it on 320, 390, 844x390 and 1280 px wide screens.

**3b. Every screen change.** No cuts and no see-through mixing. Title to game, order to shop, shop to map, map to order, game to title: one short shared movement of 0.25 to 0.35 s, with the next picture loaded before it starts. "Less motion" keeps a plain short fade to dark and back.

## 4. The new engine

Mark's choice: a modern freight diesel shaped like the Wabtec/GE ET44AC, in deep red and gold, with bright white LED headlights behind lenses.

- **No real names, logos or exact paint scheme.** CPKC and Wabtec are real companies, and the game goes on Google Play. Use our own design: deep red body, gold bands, brass lamp housing, "BF" or no lettering. Whether a closer match would be allowed was not checked.
- The engine's facts in Mark's note (fuel tank, lamp life) came from Gemini and were not checked. Don't put them in the game.
- **Keep the poster style.** Ink outlines and painted shading stay. The world stays 1930s, and the modern engine is the odd one out, pulling the light through it.
- The beam may get a whiter core, but crates, glass colours and the Great Lamp stay as they are.

**Pictures needed from Mark (prompts below).** Steps 1 to 3 don't wait for them. If they are missing when those are done, publish 3.4 with the old engine and put the new one in 3.5: never show two different engines in one version.

| File | Where it is used | Size |
|---|---|---|
| `train-engine` | the train after a win, and the album's engine | side view, 720 x 331 |
| `train-tail` | replaces the red caboose: a wagon with a rear light | side view, 560 x 253 |
| `title` | opening and title screen | 900 x 1445 |
| `icon` | app icon, all sizes | square |
| `banner` | Play Store banner | 1024 x 500 |
| `story-run-lost`, `story-5-one-headlight`, `story-6-ending`, `story-7-station` | losing screen and story | 16:9 |

Also change by hand: the headlight on the board and the train from above (code in `src/train.js`), smoke puffs and lamp glow on the title (`.puff`, `.lamp1` in `style.css`: remove the steam, move the glow), wheels and lamp position (`T.painted`, `lampAt`), `coverAlt` (it says "steam train"), and the social preview (`cover.webp`). The five engines, "Ghost Boiler" and "Runaway boiler" keep their names and rules; ask Mark before renaming. Tiny trains on the map and in distant views can stay. The Reddit picture is made in Blender (`tools/promo/`): later. New store pictures come from `node tools/shots.mjs`, and must be marked as AI-made in Play Console where Google asks.

### Prompts for Gemini

Attach `art/style-sheet.jpg` each time. Make number 1 first, and attach the approved one to all the others.

1. **`train-engine`**
> Match the attached style sheet: 1930s cartoon poster look, thick dark ink outlines, painted shading. A modern North American six-axle heavy freight diesel locomotive with a wide nose and a long hood, painted in an original design: deep red body, gold bands, brass details. Exact flat side view, facing right, the whole locomotive in the picture with empty space around it, all wheels visible in a straight line. Bright white LED headlights behind round glass lenses in a brass housing. No smoke. Plain flat magenta (#FF00FF) background. No text, letters, numbers, logos or real railway markings.

2. **`train-tail`**
> The last wagon of the same train as in the attached picture, same style and colours: a low red and gold freight wagon with a small glowing red rear lamp. Exact flat side view, facing right, all wheels visible. Plain flat magenta (#FF00FF) background. No text, letters, numbers or logos.

3. **`title`** (upright 9:16)
> The same locomotive as in the attached picture, same style and colours, seen from the front right at a low angle, coming towards the viewer at night with wagons behind it. Its white headlight shines strongly to the right. Deep navy sky with pale gold poster rays. Keep the top 40 percent empty sky for a title. No smoke. No text, letters, numbers or logos.

4. **`icon`** (1:1)
> The same locomotive as in the attached picture, same style and colours, seen exactly from the front, filling the square, with a large glowing white lens headlight in the centre and pale gold poster rays on navy behind it. Simple and clear at a very small size. No text, letters, numbers or logos.

5. **`banner`** (wide 2:1)
> The same locomotive as in the attached picture, same style and colours, on the left side, front three-quarter view facing right, its white beam splitting into coloured rays towards the right. Dark navy evening sky. Keep the right half calm for a title. No text, letters, numbers or logos.

6. **The four story pictures.** Attach the old picture from `art/` as well, and use this for each:
> Repaint the first attached picture with the same scene, light, style and framing, but replace the steam locomotive with the locomotive in the second attached picture. Remove steam and smoke from it. Change nothing else. No text, letters, numbers or logos.

## 5. Done when

- Each row in part 1 was checked again in the running game, with film of the album opening and the train.
- New tests: no window is see-through while opening, the whole engine is inside the screen at mid-transition, one horn per event, no change of tune without a crossfade, no area sound in a boss fight, the arrival voice within 0.6 s of the card.
- `npm test`, all browser checks one at a time (the machine has 2 cores), and the 18 full runs, two at a time.
- `CLAUDE.md` updated: its 3.3 lines about bands, four tunes per area and `AIR` will be wrong. `docs/V3.4.md` written, `docs/HANDOFF.md` brought up to date.
- Website and Play closed test, if Mark says it should go up. Steps: `docs/HANDOFF.md`.
- Tell Mark what couldn't be tested. Claude can't hear: he has to judge the horn, the creature cries and the music.

## 6. Changelog for 3.4 (draft: remove what wasn't built)

```
<en-US>
• The original soundtrack is back, with smooth fades
• New train horn, and far fewer background noises
• Smoother menus and screen changes
• The train now rolls across the whole screen
• Boss voices start on time, and beasts have their own cries
• A new red and gold engine
</en-US>
<fr-FR>
• La musique d’origine est de retour, avec des fondus
• Nouveau klaxon de train et bien moins de bruits de fond
• Menus et changements d’écran plus fluides
• Le train traverse maintenant tout l’écran
• Voix des chefs au bon moment, et des cris pour les bêtes
• Une nouvelle locomotive rouge et or
</fr-FR>
<ru-RU>
• Вернулась прежняя музыка, с плавными переходами
• Новый гудок поезда и намного меньше фоновых звуков
• Плавные меню и смена экранов
• Поезд теперь проезжает через весь экран
• Голоса боссов звучат вовремя, у зверей свои крики
• Новый красно-золотой локомотив
</ru-RU>
```

## 7. Message to start the next chat

> You're my Bright Freight builder. Build version 3.4. The project is https://github.com/markfourman/bright-freight, branch v3.4. Read docs/HANDOFF.md, CLAUDE.md and docs/BUILD-3.4.md before changing anything. Everything in the build file is agreed. My usage is low: no helpers, save after each step, and if I say "continue", pick up where you stopped. New train pictures are attached if I have them; if not, leave the engine for 3.5. When everything passes, put it on the website and send it to the Google Play closed test. Only touch Bright Freight in Play Console, and never put the key or its password on GitHub or in the chat.
