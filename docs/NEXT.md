# Notes for the next update (Mark is still collecting, December 28, 2026)

Don't build until he says so.

1. **Workshop shows too much.** Show only glass that can still be polished, with a "Your deck" button for the full list. Bug: an action card can be picked there and "Polish it" lights up but does nothing (`workSheet` in `src/main.js` only skips `R.shiny`; it must skip `isAction` too). Check what happens when nothing is left to polish.
2. **Zoom and slow motion come too often.** His words: "the zoom and slo mo frequency is a bit too high, to increase the threshhold for when it occurs". Whatever is chosen must still not give the result away.
