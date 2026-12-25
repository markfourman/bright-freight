# Bright Freight: Light Puzzle

Aim a train's headlight through glass, light up the crates and set off fireworks. A free one-thumb puzzle game with no ads and no account, in English, French and Russian.

**Play in your browser:** https://markfourman.github.io/bright-freight/

![Three screens: placing glass, firing the beam, and the train leaving under fireworks](docs/screens.jpg)

## How it plays

1. Place up to 3 pieces of glass on the 5 by 5 board. Tap a mirror or prism to turn it.
2. Fire. Crates add cargo, glass raises your multiplier, and your score is cargo times multiplier.
3. Beat the target within 3 shots. The lit crates load onto the train and it leaves under the fireworks.
4. Spend your coins on stranger glass and permits that bend the rules. Beat 9 orders to win.

## What it does

- A guided tutorial before your first run, one tap at a time, then a practice order with a Show me button
- 12 kinds of glass, 12 permits, 6 painted bosses, each with an angry second form, and three places: a loading dock, a night yard and a harbour
- Works in portrait and landscape, left or right handed: tap to place, or slide your thumb from a piece
- Plays with a keyboard or a TV remote's arrows, too
- Saves after every move, and works offline after the first visit
- A daily run that is the same for everyone, and challenge codes so a friend can play your exact boards
- Shapes and line patterns for each colour, bigger text, light menus, less flashing, less motion and a battery saver
- Fireworks, crates, glass, music and sounds are all made in code. The cover, bosses and backgrounds were made with Google Gemini.

Leaderboards (daily best and all-time best) are optional: nothing is sent until you tap **Add my scores**. They run on Firebase with the rules in `firebase-rules.json`.

[Privacy page](https://markfourman.github.io/bright-freight/privacy.html)

## How it was tested

- Automatic rule tests cover every piece of glass, permit and boss rule.
- A computer player ran 3,000 games for each of five kinds of player to set the targets. The results, and what they can't tell you, are in [docs/balance.md](docs/balance.md).
- Full winning runs were played in a real browser at three screen sizes, both ways up, in all three languages.

## More from my portfolio

- [Crossdock Arcade](https://markfourman.github.io/crossdock-arcade/): four quick games in one app
- [Design Modularity Slider](https://markfourman.github.io/design-modularity-slider/)
- [Cargo Voyage](https://markfourman.github.io/cargo-voyage/)
- [Canada's Free Trade Map](https://markfourman.github.io/canada-fta-map/)

## Credits

- Built by Mark Fourmanovskis with Claude.
- Fonts: Sofia Sans Semi Condensed by Lettersoup and Yeseva One by Jovanny Lemonad, SIL Open Font License 1.1 ([licence](LICENSE-FONT.txt)).
