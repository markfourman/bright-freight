# Handoff: start here

Written December 26, 2026, for the next agent. It replaces the old chat, so you don't need that. Read this page, then `CLAUDE.md` (about 24 KB: every rule that must hold, and what each file does). Open anything else only when the job needs it.

**If you have the zip:** it is this project without its history, the full-size art in `art/` and the store screenshots, to keep it small. The game builds and `npm test` passes without them. Everything is on GitHub, which is public: https://github.com/markfourman/bright-freight, branch `claude/kind-brown-6069v6`. Work from GitHub if you can, and take the zip only as a copy.

## Where things stand

| What | State |
|---|---|
| Website | Version 1.2.0 (rules 12) is live from `main`: https://markfourman.github.io/bright-freight/ |
| Google Play | Closed testing (Alpha), 176 countries. 1.2.0 (version code 3) reached testers on December 26, 2026. The new icon, French and Russian screenshots and the Testers Community group were approved the same day |
| Leaderboards | On, in Mark's Firebase project. Each rules version has its own boards |
| Tests | On December 26, 2026: 305 `npm test` tests, every browser check and 18 full runs, all passing |
| Working branch | `claude/kind-brown-6069v6`. It holds version 1.3 in progress (`docs/V1.3.md`): more music, the "Roguelite" wording and the new icon |

## What Mark is doing next

1. Collect testers' reports, then finish 1.3.
2. Post on Reddit with the text in `store/invite.md` and a picture: `store/reddit-2160.jpg` or `store/reddit-3d.jpg`.
3. Collect feedback from testers. Google is assumed to want 12 testers who stay for 14 days in a row before the app can go public.

## Still open

- Mark says everything works on his phone (December 26, 2026). Heat and battery over a long session have not been measured.
- French and Russian stay as they are: Mark decided not to have them proofread.
- The Long Tunnel's background is made in code (`tools/tunnel.py`), and looks like the paintings. Spare pictures are in `art/spare/`.
- The Google Group `bright-freight-testers` can't be seen by people outside it, so invitations use `crossdockarcade`, which is on the same tester list.
- Reddit's filters have removed some of Mark's posts. Use few links and different words in each community, and never repost.

## Ask Mark first

- **Pushing to `main`** publishes the website at once. Commit to a working branch until he says yes.
- **Changing a rule** (`RULES_VERSION`) splits the leaderboards between the website and the app, and needs a new app version.
- Anything sent to Google, Firebase or Reddit. For the Play Console he prefers that Claude clicks, in the Claude app's built-in browser, and asks before sending.

## Working with Mark

- Plain language, answer first, short. Canadian spelling, metric, CAD.
- He says "just do it": make the sensible choice, then list it. Ask one short question only when stuck.
- He pastes what you write as it is, so leave no placeholders. Figures from outside the game need APA citations with the date retrieved and an archive link.
- Say plainly what wasn't tested. Computer players are not people.
- His full name and Gmail never go in the project. In public he is "Mark F.", markfourman@proton.me.

## Never

- Commit the Android upload key or its password, or ask for them in chat. Mark has both. They are not in the project or in any zip. Without them you can build a test app, but not one for Google Play.
- Change the app ID `io.github.markfourman.brightfreight` or the app's inner address: players would lose their saves.
- Copy another game's art, names or music. Several of Mark's Gemini pictures were left out because they looked like someone else's characters.

## Commands

```bash
npm ci && npm run build && npm test
```

All the browser checks (several minutes; it runs three at a time). They need Playwright: see "Tests" in `CLAUDE.md`. Add a name to run one.

```bash
node tests/browser-checks.mjs
```

- `finger drag`, `send-off`, `the boss never` and `bosses are` measure time. If one fails while the computer is busy, run it again alone.
- Edit `src/`, build, then commit `index.html`, `sw.js` and `pics/` with it.
- New app version: raise `versionCode` in `android/app/build.gradle`. The next is 4. Steps: `docs/ANDROID.md`, then "Updating to version 1.2" in `docs/PLAY-STORE.md`.

## Save your context

- **Never open whole:** `index.html`, `sw.js` and `pics/` (built files), and `package-lock.json`.
- **Search first, then read a few lines:** `src/main.js` (121 KB), `tests/browser-checks.mjs` (109 KB), `src/style.css`, `src/rules.js` and `src/lang/*`. Their lines are long, so cut them: `grep -n word src/main.js | cut -c1-300`.
- **History, only if asked why:** `PRD.md`, `docs/ADVENTURE.md`, `docs/OVERNIGHT.md`, `docs/V1.1.md`, `docs/V1.2.md`.
- **Balance:** the tables in `docs/balance.md` are long. The summary is in `docs/V1.2.md`.

| Job | Read |
|---|---|
| A rule, a price, a target | `src/rules.js`, then `tests/promises.test.mjs` and `docs/balance.md` |
| A screen or a button | `src/main.js`, `src/style.css`, the three language files |
| The board, light or animation | `src/view.js`, `src/draw.js`, `src/fx.js` |
| A boss or a beast | `src/boss.js`, `src/rules.js` (`makePlan`), `art/README.md` |
| Google Play | `docs/PLAY-STORE.md`, `store/README.md` |
| Promo pictures | `store/invite.md`, `tools/promo/README.md` |
