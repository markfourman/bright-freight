# Handoff: start here

Written December 27, 2026, and brought up to date for 3.5 on January 1, 2027, for the next Claude. It replaces the old chat, so you don't need that. Read this page, then `CLAUDE.md` (every rule that must hold, and what each file does). Open anything else only when the job needs it.

**If you have the zip:** it is this project without its history, the full-size art and the store screenshots. Everything is on GitHub, which is public: https://github.com/markfourman/bright-freight, on `main` and on branch `claude/kind-brown-6069v6`. Work from GitHub if you can.

## Where things stand

| What | State on January 2, 2027 |
|---|---|
| Website | 3.6.0 (rules 19): https://markfourman.github.io/bright-freight/ |
| Google Play | Closed test (Alpha), 12 testers opted in. 3.6.0 (version code 20) was sent for review on January 2, 2027 |
| Leaderboards | On, in Mark's Firebase project. 3.6 has new, empty boards. The Firebase rules did not change |
| Tests | 3.6: the unit tests, the browser checks (one at a time; one failed, was fixed and passed on its own) and all 18 full runs passed. No person has played the Mainspring |
| Next version code | 21 |

## What comes next

0. Mark should play the Mainspring (the preview app's "Test: Director, level 6" button goes straight there) and say how it feels. See `docs/V3.6.md`.
1. **A new recording from Mark's Pixel 10** of opening Album and How to play, checked with his `flash.py` (in his Downloads folder): it must say "0 flashes". See `docs/V3.5.md`. His notes on 3.4 by ear (horn, cries, fades, soundtrack) are still open too.
2. Around January 10, 2027 (an estimate: 12 testers were opted in from December 27), the 14 days should be complete. Google then asks how testers were found, what they did and what they said, about 300 characters each. Write the answers from real feedback only. Until then never pause or replace the closed test, or remove a tester group.
3. Pictures still cropped from older ones: Signal, Lantern, most permits and the action cards. Prompts: `art/PROMPTS-V2.md`. The Reddit pictures (`store/reddit-*.jpg`, `tools/promo/`) still show the blue steam engine.
4. Spare pictures in `art/v3/spare/`: seven area backgrounds, a brass ticket, a whistle, a signal lantern.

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
4. Build and sign the app: `docs/ANDROID.md`. **This needs the upload key and its password file.** They are in Mark's Drive, in `Github/Keys - private/bright-freight` (on his computer `~/My Drive/...`; the letter G: only points there). Ask for read access to that one folder, or have him attach both files. Never print the password, commit either file, or put them in a zip. The certificate's SHA-256 starts `D3:AB:2D:74`.
5. Send Mark the `.aab`, and put a copy in his Downloads folder if his computer is linked.
6. Play Console, in the Claude desktop app's built-in browser, where he is signed in: Closed testing, Alpha, Create new release, fill in the release notes. The file can go in by script, with his yes: see "Putting an update in by script" in `docs/PLAY-STORE.md`. Otherwise he uploads it himself, since Windows' file window can't be clicked for him. Then Next, Save, Go to overview, Submit for review, Send changes for review.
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

- On a small machine (2 cores, 8 GB) run them one at a time, or pages run out of memory and time out: `LANES=1 node tests/browser-checks.mjs`. A few names at a time is safer still.
- `finger drag`, `send-off`, `the boss never` and `bosses are` measure time. If one fails while the computer is busy, run it again alone.
- `pictures: slow` sometimes fails with a 6 second timeout while a page opens. 2.0 does it as often as 2.1 (2 and 3 of 6 tries), so it is the test browser. Run it again.
- Edit `src/`, build, then commit `index.html`, `sw.js` and `pics/` with it.
- New app version: raise `versionCode` in `android/app/build.gradle`. Steps: "Putting up a new version" above.

## Save your context

- **Never open whole:** `index.html`, `sw.js` and `pics/` (built files), and `package-lock.json`.
- **Search first, then read a few lines:** `src/main.js` (121 KB), `tests/browser-checks.mjs` (109 KB), `src/style.css`, `src/rules.js` and `src/lang/*`. Their lines are long, so cut them: `grep -n word src/main.js | cut -c1-300`.
- **History, only if asked why:** `PRD.md`, `docs/ADVENTURE.md`, `docs/OVERNIGHT.md`, `docs/V1.1.md` to `docs/V1.5.md`.
- **Balance:** the tables in `docs/balance.md` are long. The latest summary is in `docs/V2.5.md`.

| Job | Read |
|---|---|
| A rule, a price, a target | `src/rules.js`, then `tests/promises.test.mjs` and `docs/balance.md` |
| A screen or a button | `src/main.js`, `src/style.css`, the three language files |
| The board, light or animation | `src/view.js`, `src/draw.js`, `src/fx.js` |
| Cards, the hand, the big card | `docs/V2.1.md`, `src/cards.js`, `src/examples.js`, `plate` in `src/main.js` |
| A boss or a beast | `src/boss.js`, `src/rules.js` (`makePlan`), `art/README.md` |
| Google Play | `docs/PLAY-STORE.md`, `store/README.md` |
| Promo pictures | `store/invite.md`, `tools/promo/README.md` |
