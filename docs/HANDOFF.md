# Handoff: start here

Written December 27, 2026, and brought up to date for 2.5 on December 28, for the next Claude. It replaces the old chat, so you don't need that. Read this page, then `CLAUDE.md` (every rule that must hold, and what each file does). Open anything else only when the job needs it.

**If you have the zip:** it is this project without its history, the full-size art and the store screenshots. Everything is on GitHub, which is public: https://github.com/markfourman/bright-freight, on `main` and on branch `claude/kind-brown-6069v6`. Work from GitHub if you can.

## Where things stand

| What | State on December 28, 2026 |
|---|---|
| Website | 2.5.0 (rules 16) is live from `main`: https://markfourman.github.io/bright-freight/ |
| Google Play | Closed test (Alpha). Testers have 2.0.0. **2.1.0 (version code 9) was sent for review at about 3:10 PM**; the review starts by itself once Google's quick checks pass. Earlier ones took hours, not days. The listing has 2.0's words and pictures |
| Leaderboards | On, in Mark's Firebase project. 2.5 changed the rules, so it has new, empty boards |
| Tests | 345 in `npm test`, 50 browser checks and 18 full runs passed for 2.1. See the note on "pictures: slow" below |
| Next version code | 11 |

## What comes next

1. Mark plays and says what to change. Build it, test it, put it up. He was asked: does the big card help or get in the way in boss fights, is 2.0 hard enough, how do action cards feel. He hasn't answered yet.
2. Around January 9, 2027 (an estimate), the 14 days with 12 testers should be complete. Google then asks how testers were found, what they did and what they said, about 300 characters each. Write the answers from real feedback only. Until then never pause or replace the closed test, or remove a tester group.
3. When Mark has Gemini credits again: paintings for Paint shop and Gold ticket (drawn in code now), then Signal, Weighbridge, Lantern, the permits and the action cards (cropped from older pictures). Prompts: `art/PROMPTS-V2.md`. `tools/cards.py` turns them into cards.
4. Small polish, not asked for: the store screenshots still show 2.0's hand, without the big card (`tools/shots.mjs`); square and diamond fireworks look like white blocks as they open.

Nobody has reported heat, battery or frame rate from a long session on a real phone. French and Russian have had no fluent reader: Mark decided not to.

## How Mark wants it done

- "a customer at this stage and just play and let you know of what to change and you just do it broadly." Decide, build, test, then tell him briefly.
- "when i say the update should go up, just put it up. in testing phase i just want rapid updating. restarting the review isnt a problem." This covers the website and the Play closed test. It does not cover going public on Play.
- Never post on Reddit or anywhere else as him. Give him the text. `store/invite.md` has it.
- He inspires, never copies: Cuphead and Fallout for music, Clash Royale for buttons, Slay the Spire for cards.

## Putting up a new version

1. Raise the version in `package.json`, `package-lock.json`, `src/main.js` and `android/app/build.gradle`, with `versionCode` one higher. Write `docs/VX.md` with release notes in three languages.
2. `npm run build`, `npm test`, the browser checks, and the 18 full runs after anything big. Commit `index.html`, `sw.js` and `pics/` too.
3. Push the branch, then `git push origin HEAD:main`. The website changes in about a minute. Compare it with `index.html`.
4. Build and sign the app: `docs/ANDROID.md`. **This needs the upload key and its password file, which only Mark has.** The next chat must have both files attached by him. Never print the password, commit either file, or put them in a zip. The certificate's SHA-256 starts `D3:AB:2D:74`.
5. Send Mark the `.aab`, and put a copy in his Downloads folder if his computer is linked.
6. Play Console, in the Claude desktop app's built-in browser, where he is signed in: Closed testing, Alpha, Create new release, fill in the release notes. He uploads the file himself (Windows' file window can't be clicked for him). Then Next, Save, Go to overview, Submit for review, Send changes for review.
7. Only one chat at a time should use the Play Console. Don't touch his other app there unless asked. `store/README.md` has what was learned about uploading store pictures.

## Working with Mark

- Plain language, answer first, short. Canadian spelling, metric, CAD.
- He says "just do it": make the sensible choice, then list it. Ask one short question only when stuck.
- He pastes what you write as it is, so leave no placeholders. Figures from outside the game need APA citations with the date retrieved and an archive link.
- Say plainly what wasn't tested. Computer players are not people.
- His full name and Gmail never go in the project. In public he is "Mark F.", markfourman@proton.me.

## Never

- Commit the Android upload key or its password, or repeat the password in a reply. Mark has both. They are not in the project or in any zip. Without them you can build a test app, but not one for Google Play.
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
- `pictures: slow` sometimes fails with a 6 second timeout while a page opens. 2.0 does it as often as 2.1 (2 and 3 of 6 tries), so it is the test browser. Run it again.
- Edit `src/`, build, then commit `index.html`, `sw.js` and `pics/` with it.
- New app version: raise `versionCode` in `android/app/build.gradle`. Steps: "Putting up a new version" above.

## Save your context

- **Never open whole:** `index.html`, `sw.js` and `pics/` (built files), and `package-lock.json`.
- **Search first, then read a few lines:** `src/main.js` (121 KB), `tests/browser-checks.mjs` (109 KB), `src/style.css`, `src/rules.js` and `src/lang/*`. Their lines are long, so cut them: `grep -n word src/main.js | cut -c1-300`.
- **History, only if asked why:** `PRD.md`, `docs/ADVENTURE.md`, `docs/OVERNIGHT.md`, `docs/V1.1.md` to `docs/V1.5.md`.
- **Balance:** the tables in `docs/balance.md` are long. The latest summary is in `docs/V2.0.md`.

| Job | Read |
|---|---|
| A rule, a price, a target | `src/rules.js`, then `tests/promises.test.mjs` and `docs/balance.md` |
| A screen or a button | `src/main.js`, `src/style.css`, the three language files |
| The board, light or animation | `src/view.js`, `src/draw.js`, `src/fx.js` |
| Cards, the hand, the big card | `docs/V2.1.md`, `src/cards.js`, `src/examples.js`, `plate` in `src/main.js` |
| A boss or a beast | `src/boss.js`, `src/rules.js` (`makePlan`), `art/README.md` |
| Google Play | `docs/PLAY-STORE.md`, `store/README.md` |
| Promo pictures | `store/invite.md`, `tools/promo/README.md` |
