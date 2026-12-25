# The Long Line: story, areas and powers

## The story

The Great Lamp at the end of the Long Line has gone out. Director Clockwork, who runs the railway, switched it off. "Light makes people linger," he says. "In the dark, everything runs on time."

Without light, the railway's workers turned strange and hostile. The last daylight was packed into crates: the **bright freight**.

You drive the last train with a working headlight. **Light wakes the crates, and woken crates climb aboard.** Carry enough daylight to the Clock Tower and you can relight the Great Lamp.

This answers every question the game raises:

| Question | Answer |
| --- | --- |
| Why a train? | It has the last working headlight. |
| Why fire beams? | Only light wakes a crate. |
| Why fireworks? | Spare daylight escapes when a crate wakes. |
| Why fight bosses? | They are lost workers. Enough light brings them back. |
| Why keep going? | Each relit boss joins you and improves your lamp. |

**Opening, six pictures, one line each, skippable**

1. The Great Lamp once lit the whole Long Line.
2. Then the Director switched it off.
3. In the dark, the line went quiet.
4. Even the workers forgot themselves.
5. The last daylight was packed into crates.
6. One headlight still works. Yours.

After that, story appears only as one line on entering an area, one boss line before a fight, and one after. No long scenes.

## The world

See `world-map.png`. A full run is 10 orders: three areas of two orders and a boss, then the Director. At 25 seconds a shot and 20 seconds a shop, that is about 15 to 16 minutes (an estimate).

| Area | Sealed until | Danger on the board | Boss | Power gained |
| --- | --- | --- | --- | --- |
| Warehouse | Open | Walls | King Pallet | **Ram Beam:** the first wall hit each shot breaks |
| Night Yard | Open | Points turn some glass after each shot | Switchmaster Spike | **Switch Key:** once an order, choose which side the train enters |
| Drowned Harbour | Ram Beam | The tide covers the bottom row on shots 2 and 3; covered crates pay half | Captain Pinch | **Fog Lamp:** crates beside the beam pay half |
| Ember Forge | Switch Key | Marked hot squares melt glass after one shot | Triple-Engine Cerberus | **Heat Beam:** thaws ice, and white light counts as red |
| Frozen Pass | Heat Beam | Frozen crates need two hits, or one from red light | Ymir | **Twin Headlight:** once an order, a second beam from the opposite side |
| Clock Tower | Twin Headlight | All glass turns after each shot | Director Clockwork | Relights the Great Lamp |

**Guest bosses.** So runs differ, an area sometimes swaps its boss: Swipes or Baron Brick (Warehouse), The Midnight Express (Night Yard). Runaway Ray can stop any run for a bonus fight. The area's power is still awarded.

**Later, not in this version:** Coal King, Captain Crane, Charon, Jörmungandr, the Container Colossus and the World-Train Dreadnought. They have no full art set yet.

## Growing stronger

- A power is kept forever and works at once, so a power won mid-run can open the next area in that run.
- Before the Twin Headlight is found, a run ends in victory at its third boss. The map then shows the sealed tower and what opens it.
- **Carry two powers per run.** This keeps choices interesting and stops experienced players from always winning.
- The Daily run and challenge codes give everyone the same two powers, and every area is open. Everyone gets the same route choices. Leaderboards stay fair.
- A player who loses still keeps any power won, and sees one new line of story.

First run: Warehouse, Night Yard, Ember Forge. Second run: Frozen Pass opens. After that, the tower.

## Boss moves

Each is announced before the player places glass.

| Boss | Move | Added at half health |
| --- | --- | --- |
| King Pallet | Walls off a named row | Also locks one empty square |
| Switchmaster Spike | Turns the glass in a named column | Turns the glass in a second column |
| Captain Pinch | Takes one named piece from your hand until next shot | Takes two |
| Cerberus | Each head marks a column; the lit head's column pays double, the others pay half | Heads change columns every shot |
| Ymir | Freezes two named crates | Freezes a whole row |
| Baron Brick | Bricks up one named square | Bricks up two |
| Swipes | Steals mirrors for one shot | Also steals your newest piece, and returns it if hit by three beams |
| The Midnight Express | Hides crate colours | Also hides the last two squares of the beam preview |
| Runaway Ray | Moves the train one square | Moves it two |
| Director Clockwork | Halves the multiplier of your next shot | Announces one move from each boss already relit |

These numbers are starting points. The auto-player must test them.

The captions on the Gemini sheets mention costs, timers, armour and damage to the player. The game has none of these, so use this table instead.

## Drama

- **Entrance:** lights fail, one whistle, then your headlight sweeps across and finds the boss. Two seconds, skippable.
- **Second form:** the music doubles its drums, the picture reddens, and the boss lunges. Use the boss's angry picture.
- **Last shot:** other sounds drop away to a heartbeat until you fire.
- **Close call:** if a shot wins by a little, slow the final crate.
- **Relighting:** when a boss falls, colour floods the grey scene, the boss smiles or salutes, says one line and hands over the lamp part.
- **The map grows brighter** with each area relit. This is the player's long-term progress.
- **Each area sounds different:** same band, new instrument. Warehouse brass, Yard banjo, Harbour accordion, Forge heavy drums, Pass bells, Tower ticking 7/8.

## Boss lines

| Boss | Before | After |
| --- | --- | --- |
| King Pallet | None shall pass, old chap! | I kept them safe... from you? Take the Ram Beam. |
| Switchmaster Spike | Round and round it goes! | Which way was home? Oh. That way. |
| Captain Pinch | I'll be taking two of those! | Fair catch. Mind the fog, driver. |
| Cerberus | Three heads. One ticket. | Good dog. Good dog. Good dog. |
| Ymir | Nothing moves in my pass. | Warm... I had forgotten warm. |
| Director Clockwork | You are eleven minutes late. | How long has it been morning? |

## Art

All the pictures are in the repo's `art/` folder: six areas, the map, the story, the ending, and three versions of each boss. Runaway Ray has one picture. The send-off train is still drawn in code.
