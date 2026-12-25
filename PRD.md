# Prism roguelike: PRD

Dec 24, 2026 · @Mark

## The game in one minute

You run a night warehouse where the cargo is light. Place glass on a small grid, fire one beam, and watch it bounce, split and change colour until the whole board goes off like fireworks.

- **Goal:** beat 9 orders in a row. Each order has a score target and 3 shots.
- **Between orders:** buy stranger glass and rule-breaking permits.
- **Run length:** about 14 minutes. Assumption: 27 shots at 25 seconds each, plus 8 shop visits at 20 seconds.
- **Lose:** miss a target and the run ends. Start again with a new board and new choices.
- **Price:** free, with no ads, no account and nothing locked behind payment.

**Version 1 is done when** a new player finishes a first order without help, a full run plays one-handed in portrait and landscape, and all three languages fit on every screen.

## Name and rivals

**Bright Freight** is the recommended name. It rhymes, says light and cargo, and my searches found no game with that exact name.

| Name | What the search found | Verdict |
| --- | --- | --- |
| Bright Freight | No exact game match. Near misses: [Freight Fright](https://office-canard.itch.io/freight-fright) and [Light Freight Warehouse](https://lordmungi.itch.io/warehouse), both small itch.io games. [Bright Line Freight](https://trademarks.justia.com/881/02/bright-line-88102909.html) is a registered US trademark. | Use |
| Prismodal (prism + intermodal) | Nothing found | Backup; harder to say |
| Refreight (refract + freight) | Nothing found | Looks like a typo |
| Prism | Already [a mobile puzzle game](https://www.pocketgamer.com/prism/) | Avoid |

This was a web search, not a legal trademark check. Before the store page goes up, search the name inside Google Play and the [Canadian trademarks database](https://ised-isde.canada.ca/cipo/trademark-search/srch).

### Two similar games are coming

- [Glissando](https://games-stats.com/steam/game/glissando/): a roguelike where sparks fall through glass pegs and each hit plays a note. Coming to Steam, no date listed.
- [Lumenkeep](https://store.steampowered.com/app/5381870): tower defence with mirrors and prisms. Planned for March 2027; its page lists only Windows.

Bright Freight stands apart by being a phone game played with one thumb, with aimed beams rather than falling sparks, a board that builds up over 3 shots, and a warehouse theme.

## Core play

Every shot scores cargo times chain. Crates add cargo, glass adds chain, and glass stays on the board, so the third shot is far bigger than the first.

*Diagram: One beam through five pieces of glass scores 400 (a sample shot on the 5 by 5 board)*

Dock\
10\
Splitter\
Express\
Mirror\
10\
10\
Mirror\
Red lens\
10 x2\
Cargo: the crates the light reaches\
10 + 10 + 10 + 20 = 50\
A red crate pays double in red light\
Chain: the glass the light hits\
1 + 1 + 3 + 1 + 1 + 1 = 8\
Starts at 1. Express adds 3, other glass adds 1\
Score: cargo times chain\
50 x 8 = 400

### One order

1. You see the target, the crates and where the light enters.
2. You hold 5 pieces. Place up to 3, and tap a placed piece to turn it.
3. A faint line shows the beam’s path as you place. The score stays a surprise.
4. Fire. The beam travels at watchable speed and each hit plays a note.
5. Refill your hand and go again, up to 3 shots. You also get 2 swaps per order.
6. Beat the target to earn coins. Each unused shot pays extra.

### Rules that keep it fair

- Each beam can score a piece once per direction and colour in a shot. This stops endless loops.
- The same seed always gives the same crates, pieces and shop.
- The game saves after every move.

### Targets to start from

| Zone | Order 1 | Order 2 | Inspection (boss) |
| --- | --: | --: | --: |
| 1. Loading dock | 150 | 300 | 500 |
| 2. Night yard | 900 | 1,500 | 2,500 |
| 3. Harbour | 4,500 | 8,000 | 15,000 |

These are guesses. Claude should write a simple auto-player, run thousands of games, and adjust them before anyone tests by hand.

## Glass, permits and inspections

Version 1 has 12 pieces of glass, 12 permits and 6 inspections. That is enough for surprising combinations while staying possible to test.

| Glass | What it does |
| --- | --- |
| Mirror | Turns the beam 90 degrees |
| Splitter | One beam becomes two |
| Red, green and blue lens | Three pieces. Each colours the beam; matching crates pay double |
| Prism | White light becomes red, green and blue beams |
| Express | Adds 3 chain instead of 1 |
| Double stack | Doubles the next crate |
| Return lane | Sends the beam back the way it came |
| Cross-dock | A pair: light enters one and leaves the other |
| Safety stock | Stores 10 cargo each shot; pays it all when hit on shot 3 |
| Convoy | Adds 1 chain for each piece touching it |

| Permit (hold up to 5) | How it bends the rules |
| --- | --- |
| Night shift | Beams pass through walls, but you get 2 shots |
| Just in time | Shot 3 gets triple chain; shots 1 and 2 get half |
| Full truckload | A full hand left unplayed adds 5 chain |
| Wraparound route | Light leaving one side enters the other |
| Colour customs | White light scores nothing; coloured light scores double |
| Fragile | Glass breaks after one shot but adds 4 chain |
| Bulk buyer | Copies of the same glass add 1 more chain each |
| Light packer | Each empty square adds 1 cargo |
| Backhaul | Return lanes add 5 chain |
| Split shipment | Splitters make three beams |
| Overtime | Miss a target once and get one more shot |
| Mystery load | One random piece each order becomes any glass |

**Inspections** change one rule for a single order: no mirrors, one row blocked, colours hidden until lit, a smaller hand, a moving dock, or glass that turns after every shot.

## Look, fireworks and sound

The screen stays dark and calm until you fire. Contrast is what makes the light look stunning.

### Graphics showcase

- **Real light feel:** glowing beams, rainbow edges on glass, and coloured light spilling onto the floor and nearby crates.
- **Fireworks:** every crate launches a shell in its own colour. Bigger chains give bigger bursts, and beating a target sets off a finale shaped by your board.
- **Three places:** a wet loading dock, a night yard with moving containers, and a harbour that reflects the fireworks.
- **Not holiday themed:** no dates, greetings or seasonal art, so it never looks out of date.

### Keeping it smooth

- Aim for 60 frames a second on a mid-range phone. Quality drops by itself if the phone struggles.
- Offer Low, Medium, High and Auto, plus a battery saver.
- Offer reduced flashing and reduced motion. Even at full effects, allow no more than three big flashes a second.
- Draw everything in code. This keeps the download small and avoids image licence questions.

### Music

- Every hit plays a note in key, so each shot writes its own short melody.
- One track per zone, with layers that join as the chain grows. Inspections use an odd, driving 7/8 beat.
- Music starts at medium-low, with separate music and sound sliders. All of it is original and made in code.

## Controls, usability and languages

Everything works with one thumb, and it carries over what already works in Crossdock Arcade.

### One-thumb play

- **Portrait:** board in the middle, with hand, Fire and Swap in the bottom third.
- **Landscape:** board on one side, controls under your thumb on the other. A setting switches left and right hands.
- **Two ways to place:** tap a piece then a square, or slide your thumb in the tray to move a marker on the board without reaching.
- Undo works until you fire.

### Carried over from Crossdock Arcade

- Picture rules, plus a first order that teaches by doing
- Bigger text, dark and light menus, vibration on or off
- Works offline and returns to exactly where you left off
- Remote, keyboard and D-pad control
- No ads, accounts or notifications
- Permissions limited to internet and vibration
- A privacy page and the same public support email
- No share button that takes people out of the app

### Colour-blind support

Red, green and blue each have their own symbol and line pattern, on by default.

### English, Russian and French

- Every word lives in one language file, never inside the game code.
- Leave 40% extra room for longer Russian and French text.
- The name Bright Freight stays the same in every language.
- A fluent reader should check the Russian and French before launch, because short game terms often translate badly.

### Bugs not to repeat

- [ ] A new game starts with an empty board, with no leftover pieces or faded echoes
- [ ] Score pop-ups never cover the board square you need to see
- [ ] Vibration works on a real phone
- [ ] 3D effects never make placing harder

## Online play

Version 1 has a daily run, opt-in leaderboards and challenge codes. Live multiplayer is left out, because it adds the most bugs to a game you don’t plan to update for long.

| Feature | How it works | Needs a server? |
| --- | --- | --- |
| Daily run | Everyone gets the same boards and shop that day | No |
| Challenge code | Copy a short code; a friend plays your exact run and compares scores | No |
| Leaderboards | Daily best and all-time best, joined only if you want to | Firebase |

### Firebase on the free plan

- The free plan allows [100 connections at once, 1 GB stored and 10 GB downloaded a month](https://firebase.google.com/pricing).
- Read the leaderboard with short requests rather than a constant connection, so 100 is not a limit on players.
- Load the top 50 only, and keep a copy for a few minutes.
- Use a new Firebase project, separate from Crossdock and Capcar.
- If Firebase is down or full, the rest of the game still works.

### Fair scores

Scores sent from a phone can be faked. Save the seed and list of moves with each score, so any suspicious entry can be replayed and removed. Player names use the same rude-word filter as Crossdock.

## Release

Release on GitHub Pages for New Year and start the Google Play test at the same time. A public Play release by New Year isn’t realistic.

*Chart: The web version can make New Year; Google Play cannot (best-case release plan)*

Best case, December 2026 to January 2027\
Core game, plain art\
Graphics and music\
Languages, online\
Web release\
Google closed test\
Google review\
Google Play release

- Google asks newer personal accounts for [at least 12 testers opted in for 14 days in a row](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en). It then reviews the request, usually in seven days or less.
- **Assumptions:** this rule applies to your account and to each new app, and Google approves the test build within a day. Google’s page doesn’t say whether an account that has already passed must repeat the test.
- The Crossdock tester group can be reused, but each person must opt in to this app too.
- Invite more than 12 people, so one person leaving doesn’t stall the test.
- New apps must [target Android 16 (API level 36)](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en).
- If the core game isn’t fun by December 27, move the date rather than skip testing.

## Building it with Claude

Use Claude Code in the Code tab, with one GitHub repository. Build the core in a single session, then split the work. No command line is needed.

Starting with several chats would hurt: each would invent its own rules and overwrite the others. Once the core is fixed, art, music and translation live in separate files and can run side by side.

| Step | Where | Model and effort | Result |
| --- | --- | --- | --- |
| 1. Core game | One Code session | Opus 5.6, extra high | Full run with plain shapes, auto-player, tests |
| 2. You play it | Your phone | None | 10 runs and a list of what felt dull |
| 3a. Graphics | Its own session | Opus 5.6, extra high | Light, glass, fireworks, three places |
| 3b. Music | Its own session | Opus 5.6, medium | Three tracks, inspection beat, hit notes |
| 3c. Languages | Its own session | Sonnet 5.6, medium | Russian and French files |
| 4. Online and controls | One Code session | Opus 5.6, high | Leaderboard, codes, remote control |
| 5. Bug hunt | A fresh session | Opus 5.6, high | Tests everything without having built it |
| 6. Android build | A chat, as with Crossdock | Opus 5.6, medium | Signed app file and store text |

### Should you use a Project?

[Projects](https://code.claude.com/docs/en/claude-projects) are the feature for this: one conversation runs several sessions that share a repository and memory. They are in beta and reaching Pro and Max accounts gradually. Try one at step 3 if you see Projects in the Code tab. If not, open three sessions yourself.

The docs warn that a project uses your plan faster than a single session, so ask it to run no more than three threads.

### Spending your usage well

- Until January 3 at 4 pm Pacific (7 pm Toronto), [usage counts half as much](https://support.claude.com/en/articles/19096155) on eligible paid plans.
- Check your usage after step 1. It is the best guide to what the rest will cost.
- Keep the last 25% for steps 5 and 6. A stunning game that crashes helps no one.
- If you run short, cut in this order: remote control, third place, extra permits.

### Setup

1. Create a GitHub repository named `bright-freight`.
2. Download this document as Markdown and add it to the repository as `PRD.md`.
3. Open the Code tab in Claude, connect GitHub and choose the repository.
4. Paste the first prompt below.
5. Never put the Android signing key or its password in the repository.

### First prompt

```text
Read PRD.md. Build step 1 only: the full core game with plain shapes.

- Plain JavaScript that runs on GitHub Pages. Keep separate files for rules,
  drawing, sound, text and saving.
- The rules file must not touch the screen, so tests and an auto-player can use it.
- All 12 glass pieces, 12 permits, 6 inspections, 9 orders and the shop.
- One-thumb controls in portrait and landscape, live beam path, undo, autosave.
- All words in one English language file.
- Write tests, including the 400-point example in the PRD.
- Write an auto-player, run thousands of games, tune the targets, and show me
  the win rate and which pieces are too strong or never worth buying.
- Write CLAUDE.md with the file layout and rules later sessions must follow.

Do not work on fancy graphics, music, Firebase or translation yet.
Finish with a phone link I can test, and a list of what you could not test.
```

## Risks and open questions

| Risk | What to do |
| --- | --- |
| Beautiful but not fun | Play 10 plain-shape runs before any graphics work |
| Turns feel slow, like homework | Small board, live beam path, fast-forward on tap |
| One combination always wins | The auto-player reports win rate by piece and permit |
| Hot phone or drained battery | Automatic quality, battery saver, test on an older phone |
| Two rival games arrive first | Lead with one-thumb play and the warehouse theme |

- [ ] Is Bright Freight the final name?
- [ ] Who can check the Russian and French?
- [ ] Which older phone can you test on?
- [ ] Should it also be listed for Android TV, or only support a remote?

## Sources

All retrieved December 24, 2026. Archive links look up the nearest saved copy; I haven’t opened them, so check that each one has a copy.

- Anthropic. (n.d.). *Let Claude coordinate ongoing work with Projects*. Claude Code Docs. [Page](https://code.claude.com/docs/en/claude-projects) · [Archive](https://web.archive.org/web/2026/https://code.claude.com/docs/en/claude-projects)
- Anthropic. (2026). *Holiday 2026 usage promotion*. Claude Help Center. [Page](https://support.claude.com/en/articles/19096155) · [Archive](https://web.archive.org/web/2026/https://support.claude.com/en/articles/19096155)
- Games-Stats. (n.d.). *Glissando*. [Page](https://games-stats.com/steam/game/glissando/) · [Archive](https://web.archive.org/web/2026/https://games-stats.com/steam/game/glissando/)
- Google. (n.d.-a). *App testing requirements for new personal developer accounts*. Play Console Help. [Page](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) · [Archive](https://web.archive.org/web/2026/https://support.google.com/googleplay/android-developer/answer/14151465?hl=en)
- Google. (n.d.-b). *Firebase pricing*. [Page](https://firebase.google.com/pricing) · [Archive](https://web.archive.org/web/2026/https://firebase.google.com/pricing)
- Google. (n.d.-c). *Target API level requirements for Google Play apps*. Play Console Help. Read as a search excerpt only. [Page](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en) · [Archive](https://web.archive.org/web/2026/https://support.google.com/googleplay/android-developer/answer/11926878?hl=en)
- Simonovic, M. (n.d.). *Lumenkeep*. Steam. [Page](https://store.steampowered.com/app/5381870) · [Archive](https://web.archive.org/web/2026/https://store.steampowered.com/app/5381870)
