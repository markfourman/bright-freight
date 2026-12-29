# Notes for the next update (Mark is still collecting, December 28, 2026)

Don't build until he says so.

1. **Workshop shows too much.** Show only glass that can still be polished, with a "Your deck" button for the full list. Bug: an action card can be picked there and "Polish it" lights up but does nothing (`workSheet` in `src/main.js` only skips `R.shiny`; it must skip `isAction` too). Check what happens when nothing is left to polish.
2. **Zoom and slow motion come too often.** His words: "the zoom and slo mo frequency is a bit too high, to increase the threshhold for when it occurs". Whatever is chosen must still not give the result away.
   Agreed December 28: no slow motion just for being the last shot (silence and heartbeat stay); close calls only within about 5%, above or below; huge shots keep it with a higher bar. His words: "Reward good placement or good luck or unfortunate luck". Count how often it happens with the computer players, before and after; aim for two or three times a run.
3. **Cross-dock looks like it vanishes.** Mark had two in hand (cross+ and cross), placed one, then the other, and said "the other disappeared". By the rules the second is the first one's partner, so nothing was lost, but two cards in hand look like two pairs. Not agreed yet; suggested: show a pair as one card marked "2", and draw a link between two halves.
   He says he only played the polished one; the screenshots show both halves on the board (the regular one at the far left, second row from the bottom). No code found that places a half by itself. He also said he "couldn't undo". Suggested: the card flies to its square, a purple flash links the halves, and the line says "Linked!".
4. **Restart the round?** He looked for it in the menu after the Cross-dock surprise. Not decided. Concern: replaying a fight with its arrivals known would make the leaderboards unfair.
