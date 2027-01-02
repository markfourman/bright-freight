# Bright Freight: notes for later sessions

**Version 1.2 (rules 12) is on the website and with Google Play's testers since December 26, 2026.** **1.3 (version code 4, same rules) is on the website since December 26, 2026**, and Google approved it the same day: `docs/V1.3.md`. **1.4 (version code 5, rules 13)** went on the website and was sent to the closed test on December 27, 2026: `docs/V1.4.md`. **1.5 (version code 6, rules 14)** followed the same day: `docs/V1.5.md`. **2.0 (version code 8, rules 15)** came after it: a 6 by 6 board, cards with paintings, action cards. Read `docs/V2.0.md` before changing rules or cards. **2.1 (version code 9, same rules)** shows the picked card large: `docs/V2.1.md`. **2.5 (version code 10, rules 16)** adds cards that multiply the multiplier, the climb and its ending, and a new score show: `docs/V2.5.md`. **2.5.1 (version code 11, same rules)** makes story pictures wait for a tap: `docs/V2.5.1.md`. **3.0 (version code 12, rules 17)** is the big one: twins, Take it off, the Great Lamp, a painted train, the long ending, the endless ride and new boards. Read `docs/V3.0.md` before changing any of it. **3.2 (version code 13, rules 18)** adds ten special orders, engine badges and the bosses' voices: `docs/V3.2.md`. **3.2.1 (version code 14, same rules)** gives each voice its own effects: end of the same file. **3.3 (version code 15, same rules)** opens with "Tap to start", and has many more tunes, bands and sounds: `docs/V3.3.md`. **3.4 (version code 16, same rules)** brings the old soundtrack back with crossfades, a red and gold engine, solid menus and one slide between all screens: `docs/V3.4.md`. **3.5 (version code 18, same rules)** fills tall phones with one start picture, stops menus flashing, and has a new icon and a button on every square for screen readers: `docs/V3.5.md`. **3.6 (version code 20, rules 19)** adds the Mainspring, a second form of the last boss on Timetable level 6: `docs/V3.6.md`. New here? Start with `docs/HANDOFF.md`. Nobody but Mark had played by then, so he said old saves don't have to be kept for 1.2.

`PRD.md` is the plan. Where this file differs, this file is newer. The name is final: **Bright Freight** (Mark looked at it again on December 26, 2026, and kept it). The full title is **Bright Freight: Beam Roguelite** from 1.3 on (1.1 and 1.2 said "Roguelike", 1.0 "Light Puzzle"). Things carry over between runs, so it is a roguelite. It is used in the store, the page title and `manifest.webmanifest`; on the phone the app is just "Bright Freight".

## Rules that must hold

- **3.6 (rules 19), where it differs from the lines below:**
  - The Director is no longer always the end. On Timetable level 6 in an ordinary run he has `KEEPER_END` health and the Mainspring (`SECOND`, `s.form === 2`, `SPRING` health) follows him in the same order. Use `hasSecond`, `bossOf` and `targetOf`; never take `order === LAST` to mean the run ends with him. It is not in `BOSSES` or `BEASTS` and has no lamp part, friendly picture or voice.
  - While the Director's last shot plays out, `ui.was` holds the state before it: screens that show the boss read `staged()`. What the Director's win gives (`relight`) is saved the moment the shot is fired.
  - The clock hand (`s.plan.hands`, `sweep`) is drawn under the pieces; glass it will sweep wears the warning sign (`sweptBy`).
  - After changing anything in the fight, run `node tools/mainspring.mjs`: a careful player should win 7 to 12%, a sharp one 18 to 24%, and beat the Mainspring 50 to 70% of the times it is reached. Only `SPRING` may be tuned (40,000 to 60,000).
  - The test button on the title screen exists only in the preview app (`<meta name="bf-test">`, set by `android/app/build.gradle`). It must never show on the website or in the release app.
- **3.5 (rules 18), where it differs from the lines below:**
  - A class put on `body` must never be the name of a card or box with its own look: `arrive` on both made the home screen jump in 3.3 to 3.5.0 (3.5.1, tested).
  - Upright, one picture fills the whole start and home screen (`#art`, `--w` and `--h` in `style.css`); the lamp is placed in per cent of that picture, so a new picture needs a new place for `.lamp1`. Check the "start picture" test.
  - A menu keeps `will-change: transform`. `cover()` puts the menu's colour behind a menu that covers the whole screen, once it has finished opening, and `uncover()` takes it away before it closes. Never close `#sheet` without it.
  - A menu with pictures opens through `ready(need, open)`, and a picture that arrives late repaints only what uses it (`paintPics(root, only)`, `posts(src)`).
  - The board's 36 buttons (`squares`) must never take a finger or a mouse (`pointer-events: none`) and are named by `cellName` after each change, never while a shot travels.
  - Icons come from `art/v3.5/icon-clean.png` through `tools/brand.py`. The banner and `share.jpg` stay as they are unless `--banner` is given.
- **3.4 (rules 18), where it differs from the lines below:**
  - Icons and banners stand on #4B5C6B, the same in all of Mark's apps, and the banner's light has only the game's four colours: `tools/brand.py`.
  - One engine in the whole game: the red and gold diesel (`art/v3.4/`, `tools/art34.py`, `src/train.js`). Never show the blue steam engine again as the player's train, never add a real railway's name, logo or exact colours, and no smoke from it.
  - Every change of screen goes through `change(fn, { back, need })` in `main.js`. What must happen after it belongs inside `fn`, or in `setOff`'s `then`: the code after the call runs first. `title`, `enter`, `setOff` and `after` already do it; `titleNow`, `enterNow` and `setOffNow` are for use inside another change.
  - A window (`dialog`) is never see-through: only its backdrop fades (tested).
  - Music: each tune plays on its own deck in `sound.js` (`now` and `old`). Never cut or silence a tune: ask for another with `tune`, or use `dip` to lower the band under a fanfare. The only silence is the heartbeat. `snd.id` and `snd.how` say what is wanted, `snd.now` what is heard.
  - One tune for both ordinary orders of an area, one for every shop, map, fork and workshop of a run. The eleven guests in `src/tunes33.js` play only where `docs/V3.4.md` says.
  - `horn` sounds in two places only: the first tap, and leaving an area for good. Never together with `hum`.
  - Area sounds (`AIR`) are three, 40 to 70 seconds apart, never in a boss fight and never twice the same way. No noise beds: Mark heard them as surf.
  - Beasts' cries (`src/cries.js`) obey the rules of the voices. They are not the artificial voices Mark refused, which is about the bosses' spoken lines.
- **3.3 (rules 18), where it differs from the lines below:**
  - The opening screen (`intro`, `arrive` in `main.js`) comes once each time the game is opened, never when going back to the title. Nothing may sound before its tap (Mark's words: "only that's when the audio should play"). It never holds the player up: an early tap works. What should happen after it goes in `opened`. Tests skip it with `BFquick` or `BFdirect`.
  - `set.mute` silences everything; always give the sound its volumes with `loud()`. Moving a slider turns the sound back on.
  - Skip in the tutorial must end it with one tap at any moment, also while light travels (tested).
- **3.2 (rules 18), where it differs from the lines below:**
  - Special orders (`SPECIALS`, `s.special`): `s.order` is only the kind of order and can come twice. For "how far", use `stepOf` and `ordersIn`; for a seed, `tagOf`. Next order's area, boss and target: `R.act(s, ["n"])`. They have no map, no fork and no code, and change nothing that lasts except `world().spec` and their own medal (`s_<id>`).
  - An ordinary run waits in `bf.aside` while a special order is played. Never lose it: go through `shelve` and `leaveSpecial`.
  - After changing a special order, run `node tools/specials.mjs`: the sharp player should win about 30 to 60%, and no order may feel like an ordinary ride.
  - Hidden colours: ask `isDark(s)`, never `plan.dark` alone.
  - Voices (`src/voice.js`, `voice/`): the text on the screen is the promise, the voice is extra. One at a time, once a fight, any tap ends it, never before a shot's result is seen. Recordings are Mark's and finished: never ask for retakes, never use artificial voices. The effects on them came from Mark on December 31, 2026 (`voice-character.zip`). The credit is "Voices: Mark F."
  - `world().eng` holds the highest climb level won with each engine. Relaxed, Endless and special orders never count.
  - An endless ride begun in 3.0 has `s.mild` and keeps its old targets.
- **3.0 (rules 17), where it differs from the lines below:**
  - Cross-dock halves join only their own kind (`up` or not), so there can be two lone halves: use `waitAll`, and `loneCross(cells, up)`. Mystery load offers `wildPool`, not `glassPool`. Glass made with it (`cell.plain`) shows "+0" and can't be polished.
  - Take it off (`["l", square]`, `canLift`) must never be the same tap that turns a piece: its button (`#lift`) stands beside the hint line.
  - `s.endless` rides have no last order. Never use `order` as an index without `zoneOf`, never assume `order < ORDERS`, and say "Order 16", not "16 of 15" (`orderText`). They never touch `stats.best`, `bestEntry` or the "best runs" board; they have `stats.far` and `farEntry`.
  - Distance comes from `R.kmOf(s)`, never from `KM`.
  - Slow motion is decided in `src/feel.js` and is for close calls (5% either side) and huge shots only. It must stay about two or three times a run, and never tell the result.
  - A number on a tile or card is the real one: `gainOf`. Texts with key words go through `desc`, `brief` or `kw`, never plain `t(id + "_d")`, except in labels for screen readers. After changing such a text, check the patterns in `src/words.js` in all three languages.
  - The Great Lamp is looks only, never power. `lampWhole` is shown once (`told.lamp`).
  - `run.sent` says what a run put on the boards. The page after a run must only claim what is in it.
  - A run from 2.5 or 3.0 (rules 16 and 17) is carried over whole. Keep that branch of `carryOver` if the board and the targets stay the same.
- **During the testing phase, when Mark says an update should go up, send it at once,** even if it restarts a Google review (his words, December 27, 2026: "in testing phase i just want rapid updating"). The app file can go in by script (`docs/PLAY-STORE.md`).
- **2.5 (rules 16):** exclusive cards are glass or permits with `rare: 1`; ask `isRare`. `header` doubles the multiplier so far (`mul` on its events) and the `boiler` multiplies every shot by `steamOf` tenths: keep such sums in whole tenths. Nothing may pass `TOP`, or Firebase refuses the score. The board shows one big number and never the sum as well; the sum is below it (`calc`). Slow motion: see 3.0. "Less motion" stops the camera, shakes and swaying digits. The new number pictures must keep the measures of `digits.webp` (`tools/art25.py` does).
- **The climb** (`src/climb.js`) is how the Timetable is shown. Nothing of it before the first win. A win at the highest open level opens the next and picks it; level 6 has its own ending (`DAWN`) and the medal `final`. Relaxed never counts.
- **2.0 (rules 15):** the board is `SIZE` (6) squares wide. Action cards (`ACTIONS`, move `["a", card, square]`) happen at once and cost no placement; ask `isAction` before treating a card as glass. A shot with nothing placed or played counts for half (`lazy`). Painted cards are for the hand, shop and lists; the board keeps plain tiles.
- **2.1:** glass in the hand must look like the tile on the board, large. The painting and the explanation belong on the big card (`plate`), which never covers the board, hand or hint line. A new piece needs an example in `src/examples.js`, and an action card must visibly show what it changed (`flyCard`, `boost`).
- **1.5 (rules 14):** one shop item can be reserved (`["h", i]`, `kept`) and keeps its price. Never show what a shot will score before it is fired: 1.4 did, and Mark said it "takes away the surprise". Squares that cost glass must look dangerous and say so before firing (`warn`, `inDanger`). See `docs/V1.5.md`.
- **1.4 (rules 13):** a boss's first shot takes `HOLD` of his health at most, and the run's score still gets all of it. The shop's sixth card is the trade-in (`["x", i]`, `shop.trade`): paying to delete a mirror was never worth it. Permits with `rare: 1` are exclusive and only appear past the first area. Every bar empties towards zero. `odds` shows only the shots left. `tally` may cover the board only while the light travels. See `docs/V1.4.md`.
- **Never commit the Android signing key or its password.** `.gitignore` blocks the usual names; check anyway.
- The game is by "Mark F.", contact markfourman@proton.me. His full name and Gmail never go in the app, store text, README or privacy page.
- `src/rules.js` never touches the screen, the clock or `Math.random`. The same seed and moves must always give the same score, or saved games, challenge codes and leaderboard checks break. After release, changing a rule changes old codes.
- Every word lives in `src/lang/en.js`, `fr.js` and `ru.js`, with the same keys. Leave 40% extra room for French and Russian.
- Dragging by touch: the piece floats `LIFT` (1.3) squares from the finger, straight above it, or sideways to the side away from the hand (`lift` in `main.js`). The square under the piece counts, never the one under the finger. That distance is exact from the first moment; only the first 0.09 seconds of getting there are for show. `near` in `view.js` holds on to a square until the piece is clearly past its edge, and still counts a flick just past the far sides. This is the only dragging style. Letting go off the board cancels. Tap to pick and tap to place still work under the finger, and a mouse drags right under the pointer. The "finger drag" test reaches all 36 squares and flicks to every corner on 16 sizes, both hands.
- New glass may go on top of glass from an earlier shot (`covers` in `rules.js`; `cell.old` is set when firing). Never on jammed, locked or boarded squares, or on the same piece. The old piece stays in the deck. Taught once, outside boss fights (`overHelps`).
- A Cross-dock costs one placement for the pair. Placing the first half always brings the other to the hand (`partner` in `rules.js`), from the pile or new, and the second half is free (`costOf`). Swap and Captain Pinch leave the waiting half in the hand (`waiting`). `cell.pair` keeps a pair together; a half with no partner is marked "?" on the board. If one made with Mystery load (`cell.wild`) loses its partner, a new one comes in place of the next draw. The trade-in takes both halves together.
- After each shot the lit crates leave (`s.moved.out`, then `s.cargo` on the wagons) and `arrive` in `rules.js` brings the same colours and values to seeded random squares: never on glass, walls or boards, on a square just lit or a marked one only when nothing else is free, and with `KEEP` empty squares left on the light's path. A crate that only thawed stays. Nothing arrives when the order is over. New crates always show their colour and have no ice. Bosses plan after the crates land, except boards, which come first. In tests, `feed` puts a crate back in the light.
- The show for it is `view.ship`: under half a second, on wagons beside the board that never cover it. They leave with the train.
- A casual computer player who builds once and then only fires must win order 1 no more than half the time on Normal (`docs/balance.md`). Check that table after any change to boards, targets or arrivals.
- The hand never goes over five, counting what a boss holds (`room`). Use `canPick`, not `placed`, to ask if a card can still be placed.
- Every sentence on a card, lamp part, boss or area is a promise with its own check in `tests/promises.test.mjs`, which fails if a sentence has none or the numbers differ between languages. Change the words and the check together.
- New stock costs 1 more each time in the same shop: use `rerollCost`. `weakest` picks the piece the shop suggests trading in.
- Nothing may cover the board while placing, apart from the piece being dragged. Messages take the place of the hint line, or of the heading in a sheet.
- The tutorial runs before anyone's first run (`set.learned`) and never touches a saved run. If a rule changes, check that its sums still hold (tested).
- No more than three big flashes a second (`src/fx.js`, tested).
- A run is fifteen orders: one area from each of the five `LEGS`, three orders in each, and the Director last. Every area is always open and every route leads to the Clock Tower. From the second run on (`open > 0`), a run begins on the map at order -1 with the choice between the Warehouse and the Timber Camp; the first run always starts in the Warehouse. Daily runs and codes choose too, so browser tests start runs with `begin`. Mark's words: "its weird that choosing one path locks the other behind an item but then theres no reason to go to that area". Never bring sealed areas back.
- After an area's first order comes the shop, then a fork (`phase: "fork"`) with two ways to the second order: a beast (`way.id` "beast", `way.who`, target times `WILD` for a permit), or the quiet way, which is the workshop (`work`: polish a piece) or someone on the platform (`event`). The eight `BEASTS` are bosses in every way but these: they have no lamp part, they are not in `BOSSES`, their angry look is drawn in code, and once beaten they leave (`isBeast`). Moves are `y`, `u` and `e`. The new target is always shown before choosing.
- Runaway Ray is a bonus fight (`s.bonus`) that stops some runs between areas. Losing to him never ends a run (`missed`).
- A run starts from four letters (`startText`): how many things travelling has opened, the lamp part taken along or `-`, the engine, and the ride (`0` to `6` for the Timetable, `e` for Relaxed, `x` for Endless, another letter for a special order). It is saved as `run.start` and must be passed to `newRun` and `replay`, or the replay goes wrong.
- What stays between runs: kilometres (`world().km`, `KM` for each order shipped, won or lost), which open the things on `TRACK`; the lamp parts ever won (`powers`), one of which can ride along; and the Timetable level. **Opening things must never make runs harder:** a wider choice makes good permits rarer, so the track has two permanent perks. Check the "opened" table in `docs/balance.md` after adding to it.
- Each area has one danger (`board.points`, `hot`, `tide`, `turn`, `rock`, hollow logs, the dark, or ice on crates), drawn by `marks` in `view.js` and explained once, in the hint line (`meetArea`). Swipes is the only guest, and never comes on a player's first run.
- The Twin Headlight must never lower a score (tested on 12,000 random boards). The main light runs as if alone: the second never shares its path list, Wraparound pass or Ram Beam, and ice it thaws early never costs the main light its double.
- The Fog Lamp does not reach into boarded squares, unless Night shift lets light through them.
- Eight lamp parts (`POWERS`): Ram Beam, Switch Key, Fog Lamp, Heat Beam, Twin Headlight, Loading Arm, Ghost Boiler, Crane Hook. Each boss beaten gives his for the rest of that run, and one won before can be taken along from the start (`pickRide` in `main.js`). They are shown beside the hint line (`#lamps`); with more than two, those that work by themselves share one button (`partSheet`). The key (move `["k",side]`) and the twin (`["w"]`) are used by hand, once an order, and can be undone. The preview must show what a power will do: cracks on the wall that breaks, dashed frames on crates Fog reaches.
- Daily runs (Timetable level 1 to 3) and challenge codes give everyone the same start (`dailyStart`, or the start text inside the code). Codes have 17 characters and two dashes; other lengths mean an old version.
- Beating an area's boss marks its lamp part as won for good, even in a daily run. It is saved the moment the shot is fired (`relight` in `main.js`), before any animation.
- Bosses act. `makePlan` in `rules.js` works out the boss's move at the start of each shot (`s.plan`), and a second one at half health (`plan.mad`). The plan is always announced in the hint line (`moveLine`) and marked on the board (`under` and `over` in `view.js`) before any glass is placed. Whatever is shown must be true: never let a move surprise the player.
- Glass a boss has turned is jammed for that shot (`cell.jam`), or turning would be pointless. Use `canPlace` and `canTurn`, never `cells[i]` alone.
- Each boss picture has a `face` box in `src/boss.js`. All of it must show, even in the thin strip on small phones.
- Story is short and never in the way: the opening and ending (`story` in `main.js`), one line on arriving in an area, a boss's entrance, and one line when he is set free (`freed`). Story pictures never turn by themselves; each waits for a tap, and Skip is always there. Any tap or key ends a scene. Nothing holds the player up for more than three seconds.
- A boss arrives on a card that rises over the board, then flies to his place while the board deals itself in. Nothing may flash or black out: Mark called the old entrance "like theres a glitch". The check "a boss appears smoothly" films it and counts changes of light.
- `run.freed` and `run.gain` are saved with the run until the player has seen them. `world().glow` is an area the map has not yet been seen to light up.
- Before an order's last shot the band falls silent and a heart beats (`lastShot`). `snd.hush(false)` must follow whenever the game leaves that moment.
- (3.0) A shot that ends within 5% of the target, above or below, slows before its last crate. It must be both sides, or the slowing gives the result away.
- The browser tests set `window.BFquick`, which skips all scenes. The "story and scenes" check and the full runs play them.
- `RULES_VERSION` goes up whenever a rule or the saved state changes. Old codes are then refused. An unfinished run is carried over if `carryOver` in `save.js` can do it, and stays off the leaderboards. `verify.mjs` only checks today's version; for older boards, use the commit that had those rules.
- Relaxed rides (`s.easy`, targets in `EASY`) never reach the leaderboards, a daily run or a challenge code (tested). Their best is `stats.easy`. Relaxed is suggested after three losses in a row (`slump`).
- Always read a target with `targetOf` or `targetAt`, never from `TARGETS`.
- The tip after a loss (`src/tips.js`) comes from replaying that run and must be true (tested).
- New things are explained when they first matter: the shop on the first visit (`told.shop`), swapping on order 2 (`swapNew`). Don't add them back to the tutorial.
- Sideways, ordinary orders fill the side panel (`land` in `main.js`): area, next boss, permits in words. On the smallest phones four or more permits take the whole panel. Both ways up use the same painted map. Sideways only part of it fits, so `placesHtml` lists all nine areas beside it (a tap slides there) and its edges fade where there is more.
- Store screenshots come from `node tools/shots.mjs`. Take them again when the look changes.
- Music, bosses and art are original. The style is 1930s cartoons, which Mark likes from Cuphead; never copy its tunes, characters or name.
- Saves can be damaged or refused by the phone. Read them through `record`, `goodSettings` and `goodRun` in `src/save.js`, never straight into the game.
- Replacing an unfinished run banks its score (`bank` in `main.js`), so the daily run can't be restarted for a better one.
- The look is a 1930s poster: cream cards, thick ink outlines, brick panels, teal shop, Yeseva One for headings (it has Russian letters). "Dark" menus are the same with dark cards. `INK` in `draw.js` is the outline colour on the board.
- Each fight control has its own corner: menu and coins at the top; Undo, Swap, Fire (with the shot dots) and Deck at the bottom. The boss's trick is on its speech tag (`#tag`), which must stay off the board.
- The shop is six cards: five for sale and "Trade in a piece". Each has a few words (`<id>_s` in the language files) and the full text below. Wide screens also show the deck beside it without scrolling; phones reach it with "Your deck". The trade-in must stay on show. Every icon needs a name or a label (tested).
- Players see "multiplier"; the code and the PRD call it `chain`. Descriptions must say what the player gets, with the number.
- The album (`album` and `who` in `main.js`) shows every boss and beast, dark until beaten, and 30 medals, ten of them for special orders (purple ribbon). `medalsFor` in `src/medals.js` decides them and has no pictures in it, so the tests can load it. Medals and the album are kept in `bf.world` (`beat`, `medals`) and never change the rules.
- Buttons are solid blocks (the "blocks" part of `style.css`): a glossy face, a dark lip below, and they sink when pressed. Gold is for the one main thing on a screen, green for going on, red for closing. White letters have an ink outline, and the contrast check measures against that. A new kind of button should reuse these. Mark's words: "Comparing to clash Royale, the buttons need to be 3d". Take the idea, never its art, names or fonts.
- Taps rest for a moment when a window opens or closes (`settleTaps` and `early` in `main.js`), so a double tap never presses anything on the next screen. Keys don't. Browser tests without `BFquick` must wait for `BF.ready`, or about 0.7 seconds, before tapping in a new window.
- What a beast does to permits and cards shows on them: a web over a muted permit (`permit` in `main.js`), a flame on a burnt card. Burnt cards stay in the hand as `.card.held`.
- At a fork, both ways and the beast's trick must fit without scrolling on every phone (tested). `snug` shrinks the pictures to make room.
- `tied` in `text.js` keeps French and Russian signs and units on the same line as their number. In code that puts a colon after a word, use `C()`.
- Every run mixes its own music. Always play through `tune` in `main.js`, never `snd.tune` directly, except for the tutorial and the opening, which play a tune as written. `pickTune` in `music.js` turns the run's seed into a tune, key, tempo, first player, order of parts and solos; a run carried on must sound the same. From the second time round, eight bars are a made-up solo (tested to fit the chords). A new tune joins by its name: `yard4` would be found by `SETS` (up to 9).
- Never put code after a `//` comment on the same line. It once hid the tutorial's arrow.
- The game open twice: the tab played last wins, and the other goes to the title (`storage` in `main.js`).
- Not holiday themed. No ads, accounts, notifications or share button that leaves the app.
- `index.html`, `sw.js` and `pics/` are built files. Edit `src/`, then run `npm run build`, and commit all three.
- The game must work with any picture missing or late. Ask for one with `pic()` in `src/pics.js`, which returns it or null; never wait for it. The Android app must include all of `pics/`.
- Nothing may show a shot's result before the light lands. While `ui.busy`, screens read the score with `seenScore`, not `run.s.score`. A boss turns angry only as its bar passes half (`drain` in `main.js`), and always before it is knocked out (tested).
- Bosses are drawn on every frame, stepping down to 30 or 20 a second only if frames come late (`foeTick`). With "Less motion" they stand still.
- Glass that will break under Fragile wears the Fragile sign before firing (`view.doomed`). Glass that stays glows after the shot, and rides the train when an order is beaten.
- On small screens the boss's place is `#fslot` in the header (upright) or side panel (sideways); on tall phones it is above the board, where a train from the top is drawn short. Check sizes with the "bosses are big" test.
- The Android app talks to the page through `window.BFNative` (`vibrate`, `safe`, `big`, `edges`, `save`, `load`), and calls `BFsafe` and `BFback` in it. Everything must also work when any of them is missing. The "Android shell" browser check stands in for the app.
- Use `var(--st)`, `--sr`, `--sb` and `--sl` for the safe edges of the screen, never `env(safe-area-inset-...)`: the app sets them. A rule that sets the bottom padding of `#ctl`, `#sf` or `.tabbar` must add `var(--sb)`.
- The app keeps a second copy of every save (`src/save.js`). `bf.n` counts saves, and the newer copy wins on opening.
- The app's address, `https://appassets.androidplatform.net/`, must never change, or players lose their saves. The app ID can't change either.
- Until the app is public, a rule change on the website splits the leaderboards from the app's testers.
- Runaway Ray keeps his masked handcar driver and the red, ember-filled angry look drawn in code. New versions looked too much like Thomas the Tank Engine.

## Files

| File | Job |
|---|---|
| `src/rules.js` | All rules, targets, prices, shop, seeds, replay, challenge codes |
| `android/` | The Android app: one screen that shows the game from files inside it. `docs/ANDROID.md` explains it and how to build it |
| `docs/PLAY-STORE.md`, `store/invite.md` | Every Play Console step with the text to paste; invitations for testers |
| `tools/shots.mjs` | Takes the Play Store screenshots |
| `tools/promo/` | Makes the 3D promo picture for Reddit, with Blender |
| `src/cards.js`, `src/art/cards/`, `tools/cards.py` | Painted cards: drawing them, their pictures, and the script that made the pictures |
| `src/examples.js`, `src/demo.js` | The small example on each big card: its board, and drawing it |
| `src/bot.js` | Computer player used for balance and tests |
| `src/lamp.js`, `src/finale.js` | The Great Lamp: drawing it and its buttons; the real ending |
| `src/shotlog.js`, `src/words.js`, `src/feel.js` | The record of an order's shots; coloured key words; when a shot is special |
| `tools/art30.py`, `art/v3/`, `src/art/v3/` | Makes the pictures of 3.0 from Mark's paintings, and the jewel digits in four colours |
| `src/main.js` | Screens, controls, saving, shop, settings, album |
| `src/medals.js` | What earns each medal |
| `src/climb.js` | The climb: the screen of the Timetable's levels, and its card on the page after a win |
| `tools/art25.py`, `art/v2.5/` | Makes the pictures of 2.5 from Mark's paintings: numbers, bursts, five cards, the climb, the ending, its medal |
| `src/world.js` | The map of the Long Line, and what the player keeps between runs (`bf.world`): kilometres, Timetable level, lamp parts won, areas relit, dangers met |
| `src/tutorial.js` | The tutorial's board and its 11 steps; the words are `tut1` to `tut11`. `due` says where its new crates land |
| `src/view.js` | Draws the board, beam and send-off; picks the graphics quality |
| `src/draw.js`, `src/scene.js`, `src/fx.js` | Pieces; backgrounds; fireworks |
| `src/train.js`, `tools/art34.py`, `art/v3.4/` | The train: painted from the side, drawn from above, with a plain stand-in until a painting has loaded; and the script that makes all its pictures |
| `tools/brand.py`, `art/brand/` | The icons, the Play Store banner and the link picture |
| `src/cries.js` | The beasts' cries, made in code |
| `src/drama.js` | The story's pictures and the boss's entrance |
| `src/tunes33.js` | The eleven guest tunes |
| `src/music.js` | The tunes: short original pieces in 1930s styles, as plain data. Each area has three, a boss tune and its own instrument (`add`); the Clock Tower is in 7/8 (`eighths`) |
| `src/sound.js` | Plays the band and the effects, all made in code |
| `src/art/bosses/*.webp` | The boss pictures, made by Mark with Gemini. The build copies them to `pics/`, with a name that changes when the picture does |
| `art/spare/`, `tools/tunnel.py`, `tools/banner.py` | Pictures kept for later; the code that makes the Long Tunnel and the store banner |
| `.github/workflows/android.yml` | Builds the app unsigned, by hand or on a tag. The key never goes on GitHub |
| `art/` | Full-size originals of Mark's pictures, including ones waiting for later steps; its README says where each goes and what is missing |
| `src/art/title.webp`, `logo.webp`, `icons/` | The home screen: the painting and painted name are inside `index.html`, the four small pictures are in `pics/` |
| `src/art/places/*.webp` | The nine backgrounds, by area id (`tunnel` is made by `tools/tunnel.py` from his quarry and yard pictures); `src/scene.js` fits them to the screen and moves their lamp light |
| `src/pics.js` | Loads each picture just before it is needed, and saves the rest quietly for offline play |
| `src/art/scenes/*.webp` | The shopkeeper behind the shop, the losing screen, the map, and the story's eight pictures |
| `store/` | Words and pictures for the Play Store page only; see its README |
| `src/boss.js` | Frames each boss picture around its face and animates it: breathing, glowing eyes, embers, hits, laughs, second form |
| `src/tips.js` | Works out the tip shown after a loss |
| `src/save.js`, `src/online.js`, `src/names.js` | Phone storage (`bf.` prefix); leaderboards; rude-word filter |
| `src/lang/*.js`, `src/text.js` | Words |
| `tools/build.mjs` | Makes the single `index.html` and `sw.js` |
| `tools/autoplay.mjs` | Balance report: `npm run autoplay -- 400 docs/balance.md 150` |
| `src/voice.js`, `voice/` | The bosses' voices: fetching, playing, and the 99 recordings |
| `tools/specials.mjs` | How often the computer players win each special order |
| `tools/verify.mjs` | Finds made-up leaderboard scores in a Firebase export |
| `LICENSE-FONT.txt` | Licences for the two fonts inside `index.html`; keep it with the game |
| `firebase-rules.json`, `online.json` | Leaderboard rules and settings (settings empty means off) |

GitHub Pages serves the `main` branch. Keep `google1537ea32cf792bf5.html`: it proves to Google Search Console that Mark owns the site. `.aab`, `.apk` and key files are never committed.

## Tests

- `npm test`: rules, words, flashing, sheet music (no note on a strong beat clashes with its chord). Seconds.
- `node tests/browser-checks.mjs [name]`: saving, offline, controls, settings, leaderboard with a stand-in server, send-off time.
- `node tests/browser-runs.mjs <folder> <part> <parts>`: 18 full runs with screenshots, through every area, boss, engine and event. First `node tests/browser-runs.mjs <folder> pick`, which chooses runs the computer player wins, and again after any change to the rules or targets. Then 18 parts, four at a time (two on a machine with 2 cores).
- `tests/stand.mjs`: `at({ boss, area, order })` builds a run standing at the start of any order or fight.
- `node tests/speed.mjs`: frame rate on this computer, not a phone.

Browser tests load Playwright from `/opt/node-tools`, which is where Claude's cloud sessions keep it. Elsewhere, change that line in `tests/helpers.mjs`.

Raise the version in `package.json`, `src/main.js` (Settings) and `android/app/build.gradle` together (tested).

## Where the game differs from the PRD

Changed because of the auto-player's results or Mark's later message:

- The light comes from a train's headlight, and beaten orders end with the train leaving.
- Targets are in `TARGETS` in `rules.js` (120 to 10,000 over fifteen orders), not 150 to 15,000, set from auto-player runs (`docs/balance.md`).
- Wraparound returns only the first beam to leave, and not on the last shot. Unlimited, it won far too often.
- Lamp parts are weaker than in `docs/ADVENTURE.md`, so none wins far more than the rest: the second headlight adds cargo but no multiplier (not from walls either) and breaks no walls, Customs still sees Heat Beam light as white, and Ram Beam adds 5 multiplier so it is not the weakest. The Crane Hook only doubles, or starting in the Timber Camp was far better than the Warehouse.
- Shop numbers were set by playing the same run twice, with a permit or with its price in coins (`docs/balance.md`). Night shift no longer costs a shot: it adds two walls to each order and 7 multiplier per wall passed (12 for the first with the Ram Beam, which breaks nothing then). Mystery load is one of the first 12 pieces. Fragile adds 3. Glass from Mystery load adds no multiplier. Return lanes let light through as well with Backhaul. Full truckload adds 12. Colour customs pays half in white light. Prism and cross-dock add 2 chain. Backhaul comes with a return lane.
- Just in time triples the last shot, whichever that is. Overtime works once, counts at half, and is then used up.

## Leaderboards (on)

- Four boards from 3.0 on: best runs (with the climb level), best shot today, the Daily run, and the endless ride. The last three things need the rules Mark pasted for 3.0 (`Online.more`); everything must also work without them. `tests/boards.test.mjs` checks what is sent against the real rules file.
- Each version of the rules has its own boards: `boards/v<RULES_VERSION>/best`, `daily`, `shot`, `far` and `proof`. The Firebase rules accept any version number, so raising `RULES_VERSION` needs no new paste.
- `bf.bestEntry` is the best run under today's rules and is only ever compared with itself; `stats.best` is the player's own record under any rules (tested).
- `bf.sent` holds the best score sent under each version (tested), so a lower best after a rules change is still sent. "Take me off" uses it to clear every version's board.
- There is no First edition board. It was removed before release, with its code and Firebase paths.
- A score is saved with the text its run started from (`p`: powers owned and taken), because the replay needs it.
- The boards stay hidden until Firebase accepts them (`probe` in `online.js`). That needs Mark to paste `firebase-rules.json` into the console once; no code change.
- Live since December 2026 in Mark's Firebase project `bright-freight` (free plan, us-central1, anonymous sign-in, no Analytics). The two values in `online.json` are public by design; never commit a service account key.
- To switch leaderboards off everywhere, empty both values in `online.json`. The Android app reads the same file from the website, so no app update is needed.
- If `firebase-rules.json` changes, Mark must paste it into the console again. The file alone changes nothing.
- To ban someone, add `banned/<player ID>: true` in the console and delete their entries. To find made-up scores, export the database and run `tools/verify.mjs`.
- The browser tests always get empty settings (`tests/helpers.mjs`), so they never write to the real boards.
