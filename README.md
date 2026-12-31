# Bright Freight

Aim a train's headlight through glass, light up the crates and set off fireworks. A free one-thumb light puzzle and roguelite with no ads and no account, in English, French and Russian.

**Play in your browser:** https://markfourman.github.io/bright-freight/

![Three screens: choosing the way on the painted map, fighting Triple-Engine Cerberus in the Ember Forge, and the Great Lamp with six of its eight parts found](docs/screens.jpg)

## How it plays

1. Place up to 3 pieces of glass on the 6 by 6 board. Tap a mirror or prism to turn it.
2. Fire. Crates add cargo, glass raises your multiplier, and your score is cargo times multiplier.
3. Lit crates ship out onto the waiting wagons, and as many new ones drop in elsewhere. Your glass stays, so move it for the next shot.
4. Beat the target within 3 shots and the train leaves under the fireworks.
5. Spend your coins on stranger glass and permits that bend the rules. Every third order is a boss.
6. Pick your route. Each area ends with a boss who gives up his lamp part, so the way you go decides what your train becomes. A full run is 15 orders through five of the nine areas, with Director Clockwork at the end.
7. Win or lose, every order you ship moves you along the Long Line and opens something new: glass, permits, engines.

## What it does

- A short tutorial, one tap at a time, with a practice order if you want one
- Two rides: **Normal**, and **Relaxed** with lower targets and the same story and ending
- A short, skippable story: the Great Lamp has gone dark, and yours is the last headlight on the Long Line
- Nine areas, each with its own danger, and eleven bosses who announce every move and get angry at half health
- Forks in the line: fight one of eight beasts for a permit, or take the quiet way to polish your glass or meet someone on the platform
- An album that fills with every boss and beast you beat, and 30 medals to earn
- The Great Lamp: win its eight parts from the bosses and see it light up piece by piece. One part can ride along from the start of each run
- Six engines with their own starting glass, 18 kinds of glass and 23 permits
- Rare cards that multiply the multiplier, for shots that can pass a million
- The climb: six harder levels for players who have beaten the Director, with the real ending at the top. After that, an Endless ride whose targets keep growing
- Ten special orders: short rides with one strange rule each, and a medal for each
- Bosses who speak in English, French and Russian. Voices: Mark F.
- After a loss: how close you were, and a tip worked out from that run
- Works in portrait and landscape, left or right handed: tap to place, or drag a piece that floats clear of your thumb
- Plays with a keyboard or a TV remote's arrows, too
- Saves after every move, and works offline after the first visit
- A daily run that is the same for everyone, and challenge codes so a friend can play your exact boards
- Shapes and line patterns for each colour, bigger text, light menus, less flashing, less motion and a battery saver
- Fireworks, crates, glass, music and sounds are all made in code. The title picture, bosses, beasts and backgrounds were made with Google Gemini.

Leaderboards (best runs, best shot of the day, the Daily run and the Endless ride) are optional: nothing is sent until you tap **Add my scores**. They run on Firebase with the rules in `firebase-rules.json`.

The Android app is the same game with every file inside it. It is being tested before it goes on Google Play: see [docs/ANDROID.md](docs/ANDROID.md).

[Privacy page](https://markfourman.github.io/bright-freight/privacy.html)

## How it was tested

- Automatic rule tests cover every piece of glass, permit and boss rule.
- A computer player plays thousands of runs at five levels of skill to set the targets and prices. The results, and what they can't tell you, are in [docs/balance.md](docs/balance.md).
- Full runs are played in a real browser at three screen sizes, both ways up, in all three languages.
- The boss's entrance is filmed frame by frame to check that nothing flashes.

## More from my portfolio

- [Crossdock Arcade](https://markfourman.github.io/crossdock-arcade/): four quick games in one app
- [Design Modularity Slider](https://markfourman.github.io/design-modularity-slider/)
- [Cargo Voyage](https://markfourman.github.io/cargo-voyage/)
- [Canada's Free Trade Map](https://markfourman.github.io/canada-fta-map/)

## Credits

- Built by Mark F. with Claude.
- Fonts: Sofia Sans Semi Condensed by Lettersoup and Yeseva One by Jovanny Lemonad, SIL Open Font License 1.1 ([licence](LICENSE-FONT.txt)).
