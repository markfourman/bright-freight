# Bright Freight: Light Puzzle

Aim a train's headlight through glass, light up the crates and set off fireworks. A free one-thumb puzzle game with no ads and no account, in English, French and Russian.

**Play in your browser:** https://markfourman.github.io/bright-freight/

![Three screens: lit crates on the wagons as new ones drop in at the Drowned Harbour, fighting Triple-Engine Cerberus, and the train leaving under fireworks](docs/screens.jpg)

## How it plays

1. Place up to 3 pieces of glass on the 5 by 5 board. Tap a mirror or prism to turn it.
2. Fire. Crates add cargo, glass raises your multiplier, and your score is cargo times multiplier.
3. Lit crates ship out onto the waiting wagons, and as many new ones drop in elsewhere. Your glass stays, so move it for the next shot.
4. Beat the target within 3 shots and the train leaves under the fireworks.
5. Spend your coins on stranger glass and permits that bend the rules. Every third order is a boss.
6. Pick your route on the map, win the five lamp parts and reach the Clock Tower. A full run is 10 orders, with Director Clockwork at the end.

## What it does

- A short tutorial, one tap at a time, with a practice order if you want one
- Two rides: **Normal**, and **Relaxed** with lower targets and the same story and ending
- A short, skippable story: the Great Lamp has gone dark, and yours is the last headlight on the Long Line
- Six painted areas, each with its own danger, and ten bosses who announce every move and get angry at half health
- Five lamp parts that you keep for good, even after a loss. Two ride along on each run
- 12 kinds of glass and 12 permits
- After a loss: how close you were, and a tip worked out from that run
- Works in portrait and landscape, left or right handed: tap to place, or drag a piece that floats clear of your thumb
- Plays with a keyboard or a TV remote's arrows, too
- Saves after every move, and works offline after the first visit
- A daily run that is the same for everyone, and challenge codes so a friend can play your exact boards
- Shapes and line patterns for each colour, bigger text, light menus, less flashing, less motion and a battery saver
- Fireworks, crates, glass, music and sounds are all made in code. The cover, bosses and backgrounds were made with Google Gemini.

Leaderboards (daily best and all-time best) are optional: nothing is sent until you tap **Add my scores**. They run on Firebase with the rules in `firebase-rules.json`.

The Android app is the same game with every file inside it. It is being tested before it goes on Google Play: see [docs/ANDROID.md](docs/ANDROID.md).

[Privacy page](https://markfourman.github.io/bright-freight/privacy.html)

## How it was tested

- Automatic rule tests cover every piece of glass, permit and boss rule.
- A computer player plays thousands of runs at six levels of skill to set the targets and prices. The results, and what they can't tell you, are in [docs/balance.md](docs/balance.md).
- Full runs are played in a real browser at three screen sizes, both ways up, in all three languages.

## More from my portfolio

- [Crossdock Arcade](https://markfourman.github.io/crossdock-arcade/): four quick games in one app
- [Design Modularity Slider](https://markfourman.github.io/design-modularity-slider/)
- [Cargo Voyage](https://markfourman.github.io/cargo-voyage/)
- [Canada's Free Trade Map](https://markfourman.github.io/canada-fta-map/)

## Credits

- Built by Mark F. with Claude.
- Fonts: Sofia Sans Semi Condensed by Lettersoup and Yeseva One by Jovanny Lemonad, SIL Open Font License 1.1 ([licence](LICENSE-FONT.txt)).
