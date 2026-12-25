# Android plan

A plan only. Nothing has been built for Android, and nothing will be until Mark says to start.

## In short

- The app will be the same game in a thin Android shell, with every file inside it, so it works offline from the first start.
- The web version must be settled first. Scores depend on the rules, and the app and the website share leaderboards.
- The slowest part is Google's test: for newer personal accounts, 12 testers for 14 days in a row, then a review that usually takes seven days or less (Google, n.d.-a). So allow **at least three weeks** from the first test build to a public release.

## Before starting

| Needed | Who | Status |
|---|---|---|
| Mark is happy with the web version | Mark | Waiting |
| Leaderboard rules pasted into Firebase | Mark | Not confirmed |
| 12 or more testers, each with a Google account | Mark | To arrange; ask 15 to 20 so a few can drop out |
| French and Russian read by a fluent speaker | Mark | Open |
| Store icon, 512 x 512 | Claude | `icon-512.png` exists and has the right size; check it against Google's icon rules |
| Store text, screenshots and banner | Claude | Done, in `store/` |

## How it will be built

1. **Shell.** One Android screen holding a WebView, Android's built-in browser view. The game's files are packed into the app and loaded with `WebViewAssetLoader`, which gives them a normal `https` address (Android Developers, n.d.-b). `index.html`, `privacy.html`, `online.json` and **all of `pics/`** go in. `sw.js` is left out, since the app needs no offline cache.
2. **Android version.** Target Android 16 (API level 36), which Google Play has required for new apps since August 31, 2026 (Google, n.d.-b). Oldest version supported: Android 8 (assumption, to check against the WebView features the game uses).
3. **Bridge.** The game already looks for `window.BFNative`. When it is there, the game vibrates through it, skips the service worker, and reads `online.json` from the website, so leaderboards can be switched off without an app update. Nothing else needs to pass between the game and Android.
4. **Back button.** Back closes an open window, or goes from an order to the title, or leaves the game from the title. The run is saved after every move, so leaving is always safe.
5. **Screen edges.** Apps for Android 16 always draw behind the status and navigation bars (Android Developers, n.d.-a). The shell must hand the safe edges to the game, so no button sits under the camera or the gesture bar.
6. **Rotation and big screens.** Both ways up are allowed. Turning or unfolding must not restart the game.
7. **Pausing.** Music stops when the app is hidden, and starts again when it returns.
8. **Links.** Privacy policy opens inside the app. Email opens the mail app. No other page may load in the game's window.
9. **Permissions.** Internet and vibration only. No ads, analytics, accounts or notifications.
10. **Name on the store.** Bright Freight: Light Puzzle. App ID `io.github.markfourman.brightfreight` (suggestion). **It can't be changed after the first upload**, so Mark confirms it first.

## Signing key

- Made once, on Mark's own computer or kept by Mark. It is **never committed**, and neither is its password. `.gitignore` already blocks the usual names, and every publish checks for them.
- Use Play App Signing: Google holds the main key, and Mark holds an upload key. A lost upload key can be reset in the Play Console (Google, n.d.-e).
- Keep two copies of the upload key and its password in different places, such as a password manager and a USB stick.

## Testing before upload

- Install on Mark's phone and one older phone.
- Drag glass on the board, both ways up, left and right handed. Check the edge squares against Android's back swipe, which starts at the sides of the screen.
- Airplane mode from the very first start.
- Close the app in the middle of an order, a boss fight, the shop and the map, then reopen.
- Boss fights at High graphics: smoothness, heat and battery over 20 minutes.
- Sound, vibration, screen reader, largest text size.
- Update from an older build with a run in progress: the run must still be there.

## Play Console steps

1. Create the app, then paste the text and pictures from `store/`.
2. Fill in **App content**: privacy policy link, no ads, content rating, target age 13 and up (the leaderboards show nicknames).
3. Fill in **Data safety**. Every app in closed, open or production testing must (Google, n.d.-d). Suggested answers, to be checked against the form:

   | Question | Answer |
   |---|---|
   | Data collected | Random player ID, nickname, scores and moves; only when leaderboards are used |
   | Shared or sold | No |
   | Encrypted on the way | Yes |
   | Can be deleted | Yes: Take me off, Erase my data, or email |

4. The in-app account deletion rule covers apps that let people create an account, but every developer answers the data deletion questions (Google, n.d.-c). The game has no accounts; it uses anonymous sign-in for the leaderboards. Describe that honestly on the form.
5. Upload to **internal testing** first, for Mark alone.
6. Move to **closed testing** with 12 or more testers. Keep them opted in for 14 days in a row.
7. Apply for production, then wait for the review.

## Timing

| Step | Time |
|---|---|
| Closed test | 14 days at least (Google, n.d.-a) |
| Production review | Usually seven days or less, sometimes longer (Google, n.d.-a) |
| Building the app and fixing what testing finds | Not estimated |

**Assumption:** the 12-tester rule applies. It covers personal accounts made after November 13, 2023 (Google, n.d.-a). Google's page speaks of a test "for their app", so it probably applies to each new app, but it doesn't say so plainly.

## Keeping the web and the app in step

- Both must use the same `RULES_VERSION`, or their players land on different leaderboards. While the app is waiting for review, don't publish rule changes on the website.
- Each app update needs a higher version code. Saved runs carry over by the same code the website uses.

## Questions for Mark

1. Is the app ID above right?
2. When was the Play account made, and has Crossdock already passed the 12-tester test?
3. Which older phone can be used for testing?
4. Should it also be offered on Android TV? The keys work, but it has never been tried on a TV.

## Sources

Archive links look up the nearest saved copy. They could not be opened from here, so check that each has a copy.

- Android Developers. (n.d.-a). *Behavior changes: Apps targeting Android 16 or higher*. Retrieved December 25, 2026, from https://developer.android.com/about/versions/16/behavior-changes-16 ([archive](https://web.archive.org/web/2026/https://developer.android.com/about/versions/16/behavior-changes-16))
- Android Developers. (n.d.-b). *Load in-app content*. Read as a search excerpt only. Retrieved December 25, 2026, from https://developer.android.com/guide/webapps/load-local-content ([archive](https://web.archive.org/web/2026/https://developer.android.com/guide/webapps/load-local-content))
- Google. (n.d.-a). *App testing requirements for new personal developer accounts*. Play Console Help. Retrieved December 25, 2026, from https://support.google.com/googleplay/android-developer/answer/14151465 ([archive](https://web.archive.org/web/2026/https://support.google.com/googleplay/android-developer/answer/14151465))
- Google. (n.d.-b). *Target API level requirements for Google Play apps*. Play Console Help. Retrieved December 25, 2026, from https://support.google.com/googleplay/android-developer/answer/11926878 ([archive](https://web.archive.org/web/2026/https://support.google.com/googleplay/android-developer/answer/11926878))
- Google. (n.d.-c). *Understanding Google Play's app account deletion requirements*. Play Console Help. Retrieved December 25, 2026, from https://support.google.com/googleplay/android-developer/answer/13327111 ([archive](https://web.archive.org/web/2026/https://support.google.com/googleplay/android-developer/answer/13327111))
- Google. (n.d.-d). *Provide information for Google Play's Data safety section*. Play Console Help. Retrieved December 25, 2026, from https://support.google.com/googleplay/android-developer/answer/10787469 ([archive](https://web.archive.org/web/2026/https://support.google.com/googleplay/android-developer/answer/10787469))
- Google. (n.d.-e). *Use Play App Signing*. Play Console Help. Retrieved December 25, 2026, from https://support.google.com/googleplay/android-developer/answer/9842756 ([archive](https://web.archive.org/web/2026/https://support.google.com/googleplay/android-developer/answer/9842756))
