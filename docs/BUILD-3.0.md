# Building 3.0

**Done on December 29, 2026: see `docs/V3.0.md`.**

Written December 29, 2026, for the builder of 3.0. Mark agreed to all of it. `docs/NEXT.md` has every note with his words, screenshots' times and causes found; read it whole. This file gives the order, the pictures and the decisions still to make. Where the two differ, this file is newer.

**State today:** 2.5.1 (version code 11, rules 16) is on the website and was sent to the closed test on December 28. 3.0 needs version code 12, `RULES_VERSION` 17, new leaderboards.

## Order of work

Commit after each step, with the tests green.

1. **Rules together, once** (rules 17): Cross-dock twins; Mystery load without Express, Flare, Convoy, Signal lamp and Weighbridge; "Take it off"; more distance on higher climb levels; the endless ride. `carryOver` 16 to 17, promises, then balance: compare with 2.5's table in `docs/V2.5.md` before going on.
2. **Bugs:** cut-off title at the fork; action cards in the Workshop; empty danger squares that say nothing; the distance bar that refills; shop description cut by the red bar; the wrong "on its way to the leaderboard".
3. **True words and numbers:** real numbers on tiles (polished, Mystery load, `glazier`); star line for polished cards; coloured key words (teal cargo, orange multiplier, gold coins, red the catch, always bold too); clearer texts for Overtime, Flare and the Heat Beam. English, French and Russian.
4. **Clearer play:** squares light up for the picked card; the shot record on the health bar; Undo that explains itself, and holding it; the Workshop with "Your deck"; boss and area dangers together; the Cross-dock link.
5. **Feel:** slow motion only within 5% of the target or for huge shots, two or three times a run (count it); jewel digits coloured by place; "Jackpot!".
6. **The Great Lamp**, then **the train**, then **the ending**, then **the endless ride's look**.
7. **Leaderboards:** best runs with climb level, best shot today, Daily run. The new `firebase-rules.json` is **already written and tested** (December 29); Mark pastes it while you build, so send exactly what it accepts (below) and don't change it without telling him, or he has to paste again. The game must also work if it isn't pasted yet: hide what Firebase refuses, and send the best run without the level.
8. All tests, 18 full runs, store pictures and texts, `docs/V3.0.md`, `docs/HANDOFF.md`, `CLAUDE.md`. Then the website and the closed test (`docs/PLAY-STORE.md`, "Putting an update in by script").

## Pictures

Mark's choices are in `art/v3/`, the rest in `art/v3/spare/`. `python3 tools/art30.py` makes the game's copies in `src/art/v3/` (about 0.9 MB in all). It is not run yet, so nothing unused is in the game.

| Picture | Use |
|---|---|
| `lamp-lit`, `lamp-dark` | The Great Lamp. Both 640 by 640 and in exactly the same place. Draw the dark one, then clip a circle of the lit one for each part won. Circles: middle 320,320; eight of radius 60 at distance 241, every 45 degrees from the top. The lens: radius 103, lit only when all eight are won |
| `train-engine`, `train-wagon`, `train-caboose` | The send-off, facing right. Good widths together: engine 520, wagon 330, caboose 330. The cab windows are empty for the driver, drawn in code. The caboose was a gift in Mark's pack: glass that stays can ride there, or it can close the train |
| `train-track` | Repeats sideways. Its top edge is the rail; wheels stand about 6 lower |
| `ending-lamp-room` | First scene of the ending: the lamp stands on the brass stand (about 440 wide on a 768 picture, bottom at the top of the stand) and fills part by part |
| `ending-line-wakes` | Second scene: every area awake. Then the bosses' friendly portraits, then the record page |
| `area-endless` | Background of the endless ride |
| `medal-lamp`, `medal-endless` | Two new medals: 20 in all |

Which circle is which part, clockwise from the top (a suggestion that fits the areas): gear Heat Beam, anchor Fog Lamp, ship's wheel Switch Key, diamond Loading Arm, shield Ram Beam, star Ghost Boiler, crest Crane Hook, compass Twin Headlight. Show the part's own icon and name when it is tapped.

The engine on the board (`headlight` from above) stays drawn in code, but should turn blue and red to match. `src/train.js` was teal.

Spares worth remembering: seven more area backgrounds (`b-area-*`), a brass ticket, a whistle and a signal lantern.

## What the new Firebase rules accept

All under `boards/v17/`. `n` name, `s` score, `t` server time, all whole numbers. Nothing else is accepted. 2.5.1 keeps working with these rules.

| Path | Fields |
|---|---|
| `best/<player>` | `n s o t`, and `l` if wanted: `o` orders 0 to 15, `l` climb level 0 to 6 |
| `daily/<day % 7>/<player>` | `n s o r t`, and `l` if wanted: `r` = day * 1,000,000,000 + `s` |
| `shot/<day % 7>/<player>` | `n s r t`, and `l` if wanted: today's best shot, `r` as above |
| `far/<player>` | `n s o r t`: the endless ride, if it gets a board. `o` orders 1 to 9,999, `r` = `o` * 1,000,000,000 + `s` |
| `proof/<board>/<player>` | `d m s p t`; the board is `best`, `far`, `0` to `6`, or `shot0` to `shot6`. `m` up to 30,000 characters |

Order `best` by `s` and the others by `r`. "Take me off" must clear all of them.

## Decisions for the builder

- **Endless ride:** opens after the level 6 win. Targets keep growing until a loss; areas and bosses come round again. Show how far the player got, keep a best. It must stay off the "best runs" board, or it would bury every normal run. A board of its own (`far`) is optional; the rules already allow it.
- **Distance:** the last item on `TRACK` (2,650 km) should open at about the time a good player finishes the climb. Mark finished with 1,570 km after 18 runs and 8 wins.
- **"Take it off"** must not be the tap that turns a mirror. Suggested: a small button beside the hint line after tapping an old piece.
- **Hand limit** when a twin comes to a full hand.
- **Full lamp:** looks only (short scene, medal, golden headlight). Never power.
- **Players who already have all eight parts,** like Mark, should see the finished lamp once after updating. A player who has already finished the climb should be able to see the new ending again.

## Not in 3.0

Restarting a round; a limit on lamp parts; made-up card words.
