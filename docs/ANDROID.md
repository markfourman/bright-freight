# The Android app

Version 3.4.0 (version code 16) followed on January 1, 2027. Version 3.3.0 (version code 15) and 3.2.1 (version code 14) followed 3.2.0 on December 31, 2026. Where things stand: `docs/HANDOFF.md`. Version 1.0.0 (version code 1) is in closed testing on Google Play. Version 1.2.0 (version code 3) was sent and was in review on December 26, 2026. 1.1.0 (version code 2) was built but never sent. `docs/PLAY-STORE.md` has every step.

## In short

- The app is the same game in a thin Android shell. Every file is inside it, so it works offline from the first start.
- The app and the website share leaderboards, so both must use the same `RULES_VERSION`. While the app is being tested or reviewed, don't publish rule changes on the website.
- The slowest part is Google's test: 12 testers for 14 days in a row, then a review that usually takes seven days or less (Google, n.d.-a). Allow **at least three weeks**.

## What was decided

| Question | Answer |
|---|---|
| App ID | `io.github.markfourman.brightfreight`. It can't be changed after the first upload |
| Version | 1.0.0, version code 1. Latest: 3.4.1, version code 17. The next is version code 18 |
| Android versions | Built for Android 16 (API 36), which Google Play has required for new apps since August 31, 2026 (Google, n.d.-b). Works from Android 8 (API 26) |
| Devices | Phones and tablets. A touch screen is required, which keeps TVs out |
| Permissions | Internet and vibration only |
| Public contact | markfourman@proton.me, "Mark F." |

## How it works

Everything is in `android/`, and the code is one file, `MainActivity.java`.

- **The page.** `copyGame` in `android/app/build.gradle` copies `index.html`, `privacy.html`, the font licence and all of `pics/` and `voice/` into the app on every build. The page opens at `https://appassets.androidplatform.net/index.html`, an address that exists only inside the app (Android Developers, n.d.-b). **Saves belong to that address, so it must never change.** `sw.js` and `online.json` are left out: the app needs no offline cache, and reads `online.json` from the website so leaderboards can be switched off without an update.
- **The bridge.** The page finds the app as `window.BFNative`: `vibrate`, `safe`, `big`, `edges`, `save` and `load`. The app calls `BFsafe` and `BFback` in the page.
- **Back.** `BFback()` closes what is open, or goes from an order to the title. When it answers false, Android does what it always does: the app goes to the background.
- **Screen edges.** Apps for Android 16 draw behind the bars and the camera (Android Developers, n.d.-a). The app measures them and the page keeps its buttons clear, through `--st`, `--sr`, `--sb` and `--sl` in `style.css`.
- **Back swipes.** The strip that holds the hand is marked with `setSystemGestureExclusionRects`, so dragging a card from the edge is not a Back swipe. Android allows 200 dp per side, more than the strip needs. It has no say over phones set to three buttons, which have no Back swipe.
- **Turning and folding** never restart the game.
- **Pausing.** Leaving the app saves the run and stops the music.
- **Two copies of the saves.** Android's browser view can take a minute to write its own storage, so the page also hands every save to the app, which writes it to a file at once. On opening, the newer copy wins (`src/save.js`). Only that file goes into the phone's own backup.
- **Links.** The privacy page opens in the app, email in the mail app, and anything else in the browser.
- **Old phones.** The page needs Android System WebView 105 or newer. With an older one, the app says so and offers the update.

## Releasing 1.2

The rules change from version 10 to 12, so the website and the app must change together, or players land on separate leaderboards.

1. Send 1.2 to the same closed test once the 1.0 review is finished: `docs/PLAY-STORE.md`, "Updating to version 1.2". Google's page on testing doesn't say whether an update restarts the 14 days.
2. The website changes to 1.2 when this branch reaches `main`.
3. Unfinished 1.0 runs carry over with their own targets, and stay off the leaderboards. Lamp parts and bests are kept. Old challenge codes stop working.

## Building it

You need Java 17 or newer and the Android SDK (platform 36). Android Studio has both. In the `android` folder:

```bash
./gradlew assembleDebug
```

For a signed version, make a small text file **outside the project** with four lines: `storeFile`, `storePassword`, `keyAlias` and `keyPassword`. Then:

```bash
BF_KEY_PROPS=/path/to/key.properties ./gradlew bundleRelease assembleRelease
```

The `.aab` is in `app/build/outputs/bundle/release`, and the `.apk` in `app/build/outputs/apk/release`. For an update, raise `versionCode` by one and `versionName` as you like, in `android/app/build.gradle`.

For a test app that installs beside the real one, with its own saves and no leaderboards:

```bash
./gradlew -Ppreview assembleDebug
```

## Signing key

- The upload key was made outside the project and sent to Mark with its password. **Neither is ever committed.** `.gitignore` blocks the usual names, and every publish checks for them.
- With Play App Signing, Google holds the main key and Mark holds the upload key. A lost upload key can be reset in the Play Console (Google, n.d.-e).
- Keep two copies of the key and its password in different places, such as a password manager and a USB stick.

## Testing

**In a real browser, standing in for the app:** Back, safe edges at six sizes with cut-outs and bars, both hands, the strip kept free of Back swipes, and the second copy of saves (`node tests/browser-checks.mjs "Android shell"`).

**On an emulated phone (Android 14, offline, test build of the app):**

- Passed: opening, starting a run, dragging a piece from 14 units off the screen edge both ways up, turning without losing the run, the camera cut-out, Back from every screen, the privacy page, being closed suddenly mid-order, and restoring saves from the second copy.
- The computer had no hardware support for emulators. Android's web view stopped at one of its own start-up checks there, so that check was skipped on the emulator only. The app was not changed for this.
- Low graphics, battery saver and Less motion were on, and sound was off for most of it, so it says nothing about speed or sound.
- One line changed afterwards, to stop a harmless error as the app opens. The final signed build was checked for its contents but not run.
- Not tested: the Back swipe from the screen edge (this emulator has none), music pausing, vibration, and Android 16. On an Android 16 emulator the web view crashed, and so did Android's own test browser.

**On a real phone:** nothing yet. `docs/PLAY-STORE.md`, step 2, has the list to go through.

## Sources

Archive links look up the nearest saved copy. They could not be opened from here, so check that each has a copy.

- Android Developers. (n.d.-a). *Behavior changes: Apps targeting Android 16 or higher*. Retrieved December 25, 2026, from https://developer.android.com/about/versions/16/behavior-changes-16 ([archive](https://web.archive.org/web/2026/https://developer.android.com/about/versions/16/behavior-changes-16))
- Android Developers. (n.d.-b). *Load in-app content*. Read as a search excerpt only. Retrieved December 25, 2026, from https://developer.android.com/guide/webapps/load-local-content ([archive](https://web.archive.org/web/2026/https://developer.android.com/guide/webapps/load-local-content))
- Google. (n.d.-a). *App testing requirements for new personal developer accounts*. Play Console Help. Retrieved December 25, 2026, from https://support.google.com/googleplay/android-developer/answer/14151465 ([archive](https://web.archive.org/web/2026/https://support.google.com/googleplay/android-developer/answer/14151465))
- Google. (n.d.-b). *Target API level requirements for Google Play apps*. Play Console Help. Retrieved December 25, 2026, from https://support.google.com/googleplay/android-developer/answer/11926878 ([archive](https://web.archive.org/web/2026/https://support.google.com/googleplay/android-developer/answer/11926878))
- Google. (n.d.-c). *Understanding Google Play's app account deletion requirements*. Play Console Help. Retrieved December 25, 2026, from https://support.google.com/googleplay/android-developer/answer/13327111 ([archive](https://web.archive.org/web/2026/https://support.google.com/googleplay/android-developer/answer/13327111))
- Google. (n.d.-d). *Provide information for Google Play's Data safety section*. Play Console Help. Retrieved December 25, 2026, from https://support.google.com/googleplay/android-developer/answer/10787469 ([archive](https://web.archive.org/web/2026/https://support.google.com/googleplay/android-developer/answer/10787469))
- Google. (n.d.-e). *Use Play App Signing*. Play Console Help. Retrieved December 25, 2026, from https://support.google.com/googleplay/android-developer/answer/9842756 ([archive](https://web.archive.org/web/2026/https://support.google.com/googleplay/android-developer/answer/9842756))
