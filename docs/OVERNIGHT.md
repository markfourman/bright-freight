# Overnight job: the adventure update

Mark's request, saved word for word so a later session can pick up where this one stopped. Progress is at the top.

## Progress

The version before this work is commit `3d4a572` (`3d4a5727` on `main`). The tag `before-adventure` was made here, but this cloud session is not allowed to push tags, so it is not on GitHub yet.

- [x] Stage 1: bosses that act
- [x] Stage 2: six areas and the map
- [x] Stage 3: lamp powers
- [x] Stage 4: story and drama
- [x] Stage 5: test and balance

Choices made along the way are listed at the bottom.

## The request

I'm going to bed. Work through this on your own, in order. Don't ask me
questions: make the sensible choice and list it for me at the end.

FIRST
- Tag the current version "before-adventure" so we can go back.
- Save the attached ADVENTURE.md and world-map.png in docs/. This copy
  replaces any older one. Save this prompt there too, as OVERNIGHT.md, and
  tick off each stage, so you can pick up where you left off.
- After each stage: run all tests, commit, publish, then start the next.
  Never publish a broken stage. If one won't work, leave it out and explain.

STAGE 1: BOSSES THAT ACT
- Use the boss moves in ADVENTURE.md, with a second move at half health.
- Announce each move before I place glass, and mark the exact squares or
  pieces it affects. One short line and one clear symbol.
- The move is a quick lunge and a sound, under one second.
- On the smallest phones the boss is a thin strip. Always show the whole face.

STAGE 2: SIX AREAS AND THE MAP
- Build all six areas with their dangers, painted backgrounds and bosses,
  including Cerberus, Ymir and Director Clockwork. The art is in art/.
- A run is 10 orders: three areas of three, then the Director. I pick the
  route on the painted map. Sealed areas show what opens them.
- Guest bosses: only Swipes, Baron Brick, The Midnight Express and Runaway
  Ray.
- Teach each danger the first time I meet it, in one line.

STAGE 3: LAMP POWERS
- Build the five powers. Winning one is a big moment. They are kept forever,
  even after a loss, and open new areas straight away.
- I choose two before a run. Daily runs and challenge codes give everyone
  the same two powers, with every area open.

STAGE 4: STORY AND DRAMA
- Six-picture opening, one line per area, one boss line before and after.
  Everything skippable. The ending plays only after beating the Director.
- Boss entrance: lights fail, a whistle, the headlight finds the boss. Two
  seconds, skippable.
- A beaten boss turns friendly as colour floods back. The map brightens with
  each area relit. A heartbeat plays before the last shot. Each area gets its
  own version of the music.
- Redraw the send-off train to match the cover art: teal boiler, red cab and
  cowcatcher, brass bands and pipes, rivets, glowing windows, the goggled
  driver waving, painted shading, ink outlines, turning wheels with moving
  rods, smoke, sparks and a real headlight beam. Wagons need wood grain,
  metal edges and a small bounce as cargo lands. Match the small train on the
  board. Build it from separate parts, so painted pictures can replace them.
  Keep the send-off under 3 seconds.

STAGE 5: TEST AND BALANCE
- Auto-play thousands of runs with no powers and with every pair. No pair
  should win far more than the rest. A new player should usually beat the
  first area within a few tries. Keep the numbers in docs/balance.md.
- Play full runs in a browser at every size, both ways up, in all three
  languages. Check for cut-off text and covered crates.
- Then hunt for bugs as if someone else wrote it, and fix them.

RULES
- One-thumb play, Less motion, Less flashing, battery saver and offline play
  must keep working. Load each area's pictures only when needed.
- Old saves must not crash. Don't delete leaderboard scores: put the new
  version's scores on a separate board. If that needs new Firebase rules,
  write them and give me the steps. Until I add them, hide the new board.
- All names, art and music stay original. No Android build yet. Never commit
  signing keys or passwords.

WHEN DONE, tell me in plain language: the link, what's finished, what isn't,
choices you made, win rates, and two things I should try first.

## Choices made

**First steps**

- The world map picture arrived as an image in the chat, so `docs/world-map.png` was saved from that.
- The tag could not be pushed from the cloud session. To add it yourself: `git tag before-adventure 3d4a572`, then `git push origin before-adventure`.

**Stage 1**

- A boss's move takes hold at the start of each shot, so what you see is always what you get. Ray's roll happens after the shot.
- Glass that Spike turns is also jammed for that shot. Otherwise you could just turn it back.
- King Pallet never boards the row the light comes in on, nor the first two squares it crosses.
- Targets stayed the same: the auto-player showed the moves barely change the difficulty.
- The new scores go to separate boards, hidden until the new Firebase rules are added. The old scores are kept, under "First edition".

**Stage 2**

- With no lamp parts, a new player goes Warehouse, Night Yard, Ember Forge, because Spike's Switch Key opens the Forge at once. The run is won at the third boss, and the end screen says the Clock Tower still needs the Twin Headlight.
- If both ways on are sealed, the line loops back to the area you skipped.
- Guest bosses (Swipes, Baron Brick, The Midnight Express) only stand in once that area's own boss has given you his lamp part, so nobody misses a part. The part is still given if you beat a guest.
- Runaway Ray is a bonus fight on the way to the second or third area, in about 4 runs in 10, once you own a lamp part. He pays 8 coins. If he gets away, the run goes on.
- Glass turned by railway points, or by the Clock Tower, stays stuck for one shot, so the turn always matters.
- Tide: the two shots under water are shots 2 and 3, and at least two crates start in the bottom row.
- Baron Brick's walls stay for the whole order. He never builds right in front of the train.
- Cerberus's bright column moves on every shot; under half health the columns change too.
- The Director halves the multiplier on shots 1 and 3, not on all of them. Under half health he copies the bosses you beat on that run.
- Targets are lower than before, because the areas are harder: 90, 150, 240, 420, 650, 1,000, 1,600, 2,500, 4,000 and 5,000.
- Saved runs from the last version are dropped, because the rules changed. Best scores and settings are kept.

**Stage 3**

- With one or two lamp parts, they all ride along. From the third, you choose two before each run, and your last choice is remembered.
- Switch Key and Twin Headlight are buttons beside the hint line. The other three work by themselves, and tapping them explains what they do. Undo gives a used one back until you fire.
- A part won during a run joins that run if there is room for it. In a daily run or a challenge you keep it, but it waits for your next run.
- The daily pair changes from day to day. A challenge code carries the two parts its maker had. Codes are now 15 characters, and older codes get a clear message.
- Balance: the Twin Headlight won far too often at first (53% with Heat Beam), so its light adds cargo but no multiplier. Colour customs still counts Heat Beam light as white. The Ram Beam was weakest, so a broken wall also gives multiplier +3.
- Every pair now wins between 16% and 27% of runs with the "careful" computer player, against 9% with no parts.

**Stage 4**

- The opening plays once for everyone, before the next new run, and again from How to play. You tap from picture to picture, so nobody is rushed. Skip ends it.
- For picture 2, I used the one with the Director at the switch, because the line is about him.
- Arriving in an area shows its name and line for under three seconds (shorter on later visits). A tap ends it.
- After each boss there is one short window: colour floods back, he says his line, and he hands over his lamp part if it is new. "Take the Ram Beam" is only said when you win it.
- The guest bosses and Runaway Ray had no "after" line in ADVENTURE.md, so I wrote them. I also wrote the six area lines and eight lines for lost runs, which come one at a time.
- A close call slows the last crate on both sides of the target, just over or just under. Slowing only the wins would give the result away.
- The heartbeat plays before the last shot of every order, not only in boss fights. If sound effects are off, the music plays on instead.
- With "Less motion" the boss's entrance is skipped, and the map and the bosses change at once.
- Each area has two tunes and a boss tune of its own, and the menu and the shop have theirs: 18 in all. The Clock Tower has only a boss tune, in 7/8, as you asked, with a ticking clock.
- The train is drawn in 20 separate parts. To use a painted picture for one, add it to `PAINTED` in `src/train.js`.

**Stage 5**

- Orders 1 to 9 have lower targets, so new players get through the first area more often: 70, 100, 160, 320, 520, 850, 1,400, 2,200, 3,600 and 5,000.
- Ymir's crates no longer start frozen; he freezes them himself. He was the hardest area boss.
- Night shift costs 3 (was 4) and each wall gives multiplier +12 (was +8), because it was hardly worth buying. With the Ram Beam, the first wall also gives the beam's +3.
- Mystery load costs 8 (was 7), because it was the strongest permit.
- These changes drop unfinished saved runs and make older challenge codes out of date. Codes from the last version now say so.
- Bugs fixed: a new player's best scores were cleared on the next visit; Runaway Ray never looked angry at half health; a waiting score from older rules could block a new one; the heartbeat did not come back after watching the opening from How to play in the middle of an order.
- The first target is 70, not 60: at 60, 44% of first orders could be won without placing any glass (at 70, 9%). The tutorial's practice order keeps its own target of 90 for the same reason.
