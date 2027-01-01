# Putting Bright Freight on Google Play

Every step in order, with the text to paste. Parts A and B set up version 1.0, which is in closed testing. **To send version 1.2, go to "Updating to version 1.2" near the end.** It replaces 1.1, which never has to be sent.

**⚠ marks an answer to check**, because Google's wording or rules leave room for doubt. Button names can differ a little from what you see, as Google changes the Play Console often.

## Read this first

1. **Google will show your legal name.** On a personal account that sells nothing, Google Play itself shows your legal name, your country and your developer email (Google, n.d.-f). The app, the store text and the privacy page say "Mark F.", but they can't change that part of the page. ⚠ Open Crossdock's page on Google Play while signed out to see what is shown for you today. I found no setting that hides it on a personal account.
2. **The developer email must be `markfourman@proton.me`.** Check it before publishing: Play Console > your account's settings. It is shared by all your apps.
3. **The app ID can't be changed after the first upload:** `io.github.markfourman.brightfreight`.
4. **Allow at least three weeks:** 12 testers for 14 days in a row, then a review that usually takes up to seven days (Google, n.d.-a). This assumes the rule applies to your account. It covers personal accounts made after November 13, 2023.
5. **Try the .apk on your phone first.** It is signed with a different key from the copy Google Play sends out, so **uninstall it before installing from Google Play**. Uninstalling erases its saves.

## Files you need

| File | Where it is |
|---|---|
| `bright-freight-1.0.0.aab` | Sent to you in the chat. It is not on GitHub |
| Upload key and its password | Sent to you in the chat. You don't upload these. Keep two copies in different places |
| Texts | `store/en/listing.txt`, `store/fr/listing.txt`, `store/ru/listing.txt` |
| Pictures | `store/` (the table in step 3 says which goes where) |

---

## Part A: internal testing (you alone, the same day)

Internal testing can start before the rest of the setup is done, and takes up to 100 testers (Google, n.d.-b).

### 1. Create the app

Play Console > **Home** > **Create app**.

| Question | Answer |
|---|---|
| App name | `Bright Freight: Beam Roguelite` (1.0 was sent in as "Light Puzzle") |
| Package name, if asked | `io.github.markfourman.brightfreight` |
| Default language | English (Canada) |
| App or game | Game |
| Free or paid | Free. ⚠ A free app can't be made paid later |
| Contact email, if asked | `markfourman@proton.me` |
| Declarations | Read and tick them |

### 2. Upload the first version

1. **Test and release** > **Testing** > **Internal testing** > **Create new release**.
2. If asked about signing, keep **Google-generated key** (Play App Signing). Google holds the main key, and your upload key only proves that an update came from you.
3. Upload `bright-freight-1.0.0.aab`.
4. Release name: `1.0.0`
5. Release notes:

```
<en-CA>
First version of Bright Freight. Thank you for testing!
</en-CA>
<fr-CA>
Première version de Bright Freight. Merci de tester le jeu !
</fr-CA>
<ru-RU>
Первая версия Bright Freight. Спасибо за тестирование!
</ru-RU>
```

If the box refuses a language, add that language in step 3 first, or leave only the English part.

6. **Next** > **Save and publish**.
7. **Testers** tab > **Create email list**. Name it `Me`, add the Google account your phone uses, and tick the list.
8. Feedback address: `markfourman@proton.me`. **Save**.
9. **Copy link**, open it on your phone, tap **Accept**, then install. The first link can take several hours to work (Google, n.d.-b).

### What to try on your phone

- [ ] Turn on airplane mode, then open the game for the first time
- [ ] Drag glass to every edge, both ways up. Android's Back swipe must not start when you drag a card from the hand
- [ ] Press Back in an order, in the shop, on the map and on the title
- [ ] Turn the phone in the middle of a shot
- [ ] Take a call or switch apps: the music must stop, then return
- [ ] Close the game from the recent apps list in the middle of a boss fight, then open it again
- [ ] Copy a challenge code and paste it somewhere
- [ ] Open Scores, add yours, then take yourself off
- [ ] Turn on TalkBack and Android's largest text size
- [ ] Play for 20 minutes and check the heat and the battery

---

## Part B: closed testing (12 testers, 14 days)

### 3. Store page

**Grow users** > **Store presence** > **Main store listing**. Paste from `store/en/listing.txt`: name, short description, full description.

Then **Manage translations** > **Add your own translations**. Add **French (Canada)** and **Russian**, and paste from their files. ⚠ A fluent reader has not checked the French or Russian. Leave them out for now if you'd rather wait.

| Google asks for | Upload |
|---|---|
| App icon, 512 x 512 | `store/icon-512.png` |
| Feature graphic, 1024 x 500 | `store/play-banner-1024x500.png` |
| Phone screenshots, 2 to 8 | All eight in `store/en/phone`, in number order. For French and Russian, use `store/fr/phone` and `store/ru/phone` |
| 7-inch tablet screenshots | All five in `store/en/tablet` |
| 10-inch tablet screenshots | The same five |
| Video | Leave empty |

If Google asks for unfolded phone pictures, use `store/en/unfolded`. The sizes follow Google's page on store pictures (Google, n.d.-c). Text for screen readers (**alt text**) is at the end of each `listing.txt`.

### 4. Store settings

**Grow users** > **Store presence** > **Store settings**.

| Question | Answer |
|---|---|
| App or game, category | Game, **Puzzle** |
| Tags | Puzzle, Logic puzzle, Roguelike, Offline, Single player. ⚠ Pick the closest ones Google offers |
| Email | `markfourman@proton.me` |
| Phone | Leave empty |
| Website | `https://markfourman.github.io/bright-freight/` |

### 5. App content

**Policy and programs** > **App content**. Answer each one:

| Section | Answer |
|---|---|
| Privacy policy | `https://markfourman.github.io/bright-freight/privacy.html` |
| Ads | No, my app does not contain ads |
| App access | All functionality is available without special access |
| Advertising ID | No |
| Government app | No |
| Financial features | None |
| Health | None |
| News app | No |

### 6. Content rating

Email: `markfourman@proton.me`. Category: **Game**.

⚠ Google only shows the questions inside the Play Console, so these are the facts to answer from. If a question doesn't match one, answer what is true.

| Topic | Answer |
|---|---|
| Violence | ⚠ Mild and cartoon only. A light beam drains a boss's health bar. No blood, no injury and no weapons used on people, and beaten bosses become friends. If asked about violence against cartoon or fantasy characters, say yes |
| Fear | ⚠ Mild. Some bosses look angry, such as a three-headed engine with glowing eyes |
| Sex, nudity, bad language, drugs, alcohol, tobacco | No |
| Gambling, or games of chance for money or prizes | No. The shop's stock is random, but it only takes coins earned in the game |
| Spending real money | No |
| Players can interact or share content | ⚠ Yes, in a small way: players who join the leaderboards show a nickname and scores to others. There is no chat, no messages and no pictures. Rude nicknames are filtered |
| Shares the player's location with others | No |
| Open web access | No |

### 7. Target audience

| Question | Answer |
|---|---|
| Age groups | **13-15, 16-17, 18 and over**. Don't tick any group under 13, or Google's rules for children's apps apply (Google, n.d.-e) |
| Could the store page appeal to children by accident? | ⚠ Google may ask this because of the cartoon art. The game isn't made for children: it has sums, long runs and a small leaderboard. Google may refuse a page that looks made for children (Google, n.d.-e). If it does, tell me what it says |

### 8. Data safety

Every app in closed testing must fill this in (Google, n.d.-d).

| Question | Answer |
|---|---|
| Does your app collect or share any of the required user data types? | Yes |
| Is all of it encrypted in transit? | Yes |
| Account creation | My app does not allow users to create an account. ⚠ Joining the leaderboards makes a random player ID with no email, password or login |
| Can users ask for their data to be deleted? | Yes |
| Link for deletion requests | `https://markfourman.github.io/bright-freight/privacy.html` |

Tick these three types, and nothing else:

| Type | What it is | Collected | Shared | Kept only in memory | Required? | Why |
|---|---|---|---|---|---|---|
| Personal info > **Name** | The nickname. Google counts nicknames as names | Yes | No ⚠ | No | Optional | App functionality |
| Personal info > **User IDs** ⚠ | The random player ID | Yes | No | No | Optional | App functionality |
| App activity > **Other actions** ⚠ | Scores and the moves behind them. Google lists "gameplay" here | Yes | No ⚠ | No | Optional | App functionality; Fraud prevention, security, and compliance |

- **Shared: No.** Firebase only stores the data for you, and Google says passing data to a service provider isn't sharing (Google, n.d.-d). ⚠ Other players do see the nickname and scores, but only after the player taps **Add my scores**, which says so.
- **User IDs.** Google means IDs "that relate to an identifiable person" (Google, n.d.-d). A random ID may not count, but it is safer to list it.

### 9. Start the closed test

1. **Test and release** > **Testing** > **Closed testing** > the **Alpha** track > **Manage track**.
2. **Countries**: add every country your testers live in. If unsure, add all of them.
3. **Testers**: create an email list called `Testers`. Each tester's address must be the Google account they use in the Play Store. For strangers from Reddit, a Google Group is easier: people join it themselves.
4. Feedback address: `markfourman@proton.me`.
5. **Create new release** > **Add from library** > choose version 1 (1.0.0). Paste the same notes as in step 2.
6. **Next** > **Save**, then send it for review from **Publishing overview**.
7. When it is approved, copy the link on the Testers tab. It should be:

   `https://play.google.com/apps/testing/io.github.markfourman.brightfreight`

   ⚠ The invitations in `store/invite.md` already use this address. Check that it is the same before sending them.
8. Ask **15 to 20 people**, so that a few can drop out. At least 12 must stay opted in for 14 days in a row. Someone who leaves early doesn't count (Google, n.d.-a).

### 10. During the 14 days

- Ask testers to open the game on several days, not only once. Google looks at how much they used it (Google, n.d.-a).
- Write down what they report and what you changed. You will be asked.
- An update is fine and doesn't restart the 14 days, as far as Google's page says. ⚠ It isn't stated plainly.
- Don't change scoring rules on the website during the test, or the app and the website will have separate leaderboards.

### 11. Apply for production

**Dashboard** > **Apply for production**. Google asks about three things (Google, n.d.-a). Fill in the real numbers and events from your test:

| Google asks | What to cover |
|---|---|
| How easy it was to find testers | Where they came from: friends, classmates, Reddit |
| How testers used the app | How many finished the tutorial, beat a boss or joined the leaderboards |
| What feedback you got | The two or three most common points |
| Who the app is for | `People aged 13 and up who like short puzzle games on their phone and want no ads or purchases.` |
| What makes it worth having | `You bend a train's light through glass to score. Every shot can be planned, runs take one thumb, it works offline, and it is free with no ads or purchases.` |
| Installs in the first year | ⚠ Your own guess. Choose the lowest range if unsure |
| What you changed after the test | From your notes |
| How you know it is ready | From your notes, such as no open crash reports |

---

## Updating to version 1.2

You need `bright-freight-1.2.0.aab` (version code 3, sent to you in the chat) and the pictures in `store/`.

### 1. Wait until the 1.0 review is finished

Open **Publishing overview**. If anything is still "in review", wait. Google says a change sent during a review can put the app at the back of the queue (Google, n.d.-g). Once 1.0 is approved, testers can join, and their 14 days start.

### 2. Upload 1.2 to the closed test

1. **Test and release** > **Testing** > **Closed testing** > **Manage track** on your current track. Don't create a new track, or testers would have to join again.
2. **Create new release**.
3. Upload `bright-freight-1.2.0.aab`. Version 1 (1.0.0) should show as no longer included. That is correct.
4. Release name: `1.2.0`
5. Release notes: below. The tags must match the languages of your store page, so leave out the ones you don't use.
6. **Next** > check for errors > **Save**. Warnings don't block a release; errors do (Google, n.d.-h).

### 3. Change the store page

**Grow users** > **Store presence** > **Store listings** > edit the main listing.

| What | Use |
|---|---|
| App name | `Bright Freight: Beam Roguelite` (30 of 30 characters) |
| Short and full description | `store/en/listing.txt`. Replace the old text completely |
| App icon | `store/icon-512.png` |
| Feature graphic | No change |
| Phone screenshots | Delete the old ones, then add all eight from `store/en/phone` in number order |
| Tablet screenshots, 7-inch and 10-inch | Delete the old ones, then add the five from `store/en/tablet` to both |
| Unfolded phones, if shown | The four from `store/en/unfolded` |

**Save**. The package name, privacy policy, data safety, content rating and target age stay the same. Version 1.2 collects nothing new.

### 4. Send both together

**Publishing overview** > check that the release and the store page are both listed > **Send for review**.

### 5. On the day Google approves it

- The website should already run 1.2, so the app and the website share leaderboards again from this day.
- Testers do nothing. The Play Store updates the app for them (Google, n.d.-b), and their lamp parts and bests stay. An unfinished run carries on, but doesn't count for the leaderboards. Old challenge codes stop working.
- The Firebase rules don't change.
- ⚠ Google's page doesn't say whether an update restarts the 14 days. It does encourage fixing problems during the test, and it counts how long testers stay opted in (Google, n.d.-a). Watch the count on your **Dashboard** after the update.

**Your own phone:** someone who joined the internal test can't get the closed test until they leave the internal one (Google, n.d.-b). A copy installed from an `.apk` must be uninstalled first, which erases its saves.

### Release notes

```
<en-CA>
A longer line: runs of fifteen orders through five of nine areas, all open from the start. Eleven bosses, eight beasts that block the track, an album and medals to fill, new engines, glass and permits, a new home screen, and buttons you can feel.
</en-CA>
<fr-CA>
Une ligne plus longue : des parties de quinze commandes à travers cinq zones sur neuf, toutes ouvertes dès le début. Onze boss, huit bêtes qui bloquent la voie, un album et des médailles, de nouvelles locomotives, de nouveaux verres et permis, un nouvel écran d'accueil et des boutons en relief.
</fr-CA>
<ru-RU>
Линия стала длиннее: поездки по пятнадцать заказов через пять мест из девяти, и все открыты с самого начала. Одиннадцать боссов, восемь зверей на путях, альбом и медали, новые паровозы, стёкла и допуски, новый главный экран и объёмные кнопки.
</ru-RU>
```

## Putting an update in by script (worked on December 28 and 29, 2026)

In the Claude desktop app's built-in browser, with Mark signed in and his yes for that upload:

1. Closed testing > Alpha > **Create new release**. If a button is off the side of the window, press it with script.
2. The app file: the page can `fetch` it from a public address, such as a temporary branch on GitHub (`raw.githubusercontent.com`). Check its SHA-256, wrap it in a `File`, put that in a `DataTransfer`, give it to `input[type=file][accept=".aab"]` and send a `change` event. Use the branch `tmp-app-upload`, which Mark keeps for this (December 28, 2026: "you can use it for future apps and updates"). Take the file off straight after, by making the branch equal to `main`, but leave the branch itself.
3. Release notes: set the text area's value and send `input` and `change`. The page should say "3 of 3 languages".
4. Store pictures: each group is an `assets-holder` with a `debug-id`, such as `phone-screenshots-holder`. Press its close buttons to empty it, then send `dragenter`, `dragover` and `drop` to its `.container-v2`, one picture at a time, waiting for each name to appear. Save each language as a draft before changing to the next. Open "Tablet assets" first, or tablet pictures hang while loading. The picture library adds a search box, so find name and short description as the two text boxes just before the big one.
   Seen on January 1, 2027: do the tablet pictures first, right after opening their section; later in the same visit they hang. Count the pictures instead of waiting for a name, since Google keeps the old name when a picture is the same as one it has. The address is `/store-listings/default/edit`.
5. **Next** > "Label AI-generated assets": tick every new picture, since they show paintings made with Gemini > **Save**. Then Publishing overview: read the list of changes before sending.

## Any later update

1. Raise `versionCode` by one and set `versionName` in `android/app/build.gradle`.
2. Build it with your upload key: see `docs/ANDROID.md`.
3. Follow steps 1, 2 and 4 above.

## Sources

Archive links look up the nearest saved copy. They could not be opened from here, so check that each has a copy.

- Google. (n.d.-a). *App testing requirements for new personal developer accounts*. Play Console Help. Retrieved December 25, 2026, from https://support.google.com/googleplay/android-developer/answer/14151465 ([archive](https://web.archive.org/web/2026/https://support.google.com/googleplay/android-developer/answer/14151465))
- Google. (n.d.-b). *Set up an open, closed, or internal test*. Play Console Help. Retrieved December 25, 2026, from https://support.google.com/googleplay/android-developer/answer/9845334 ([archive](https://web.archive.org/web/2026/https://support.google.com/googleplay/android-developer/answer/9845334))
- Google. (n.d.-c). *Add preview assets to showcase your app*. Play Console Help. Retrieved December 25, 2026, from https://support.google.com/googleplay/android-developer/answer/9866151 ([archive](https://web.archive.org/web/2026/https://support.google.com/googleplay/android-developer/answer/9866151))
- Google. (n.d.-d). *Provide information for Google Play's Data safety section*. Play Console Help. Retrieved December 25, 2026, from https://support.google.com/googleplay/android-developer/answer/10787469 ([archive](https://web.archive.org/web/2026/https://support.google.com/googleplay/android-developer/answer/10787469))
- Google. (n.d.-e). *Manage target audience and app content settings*. Play Console Help. Retrieved December 25, 2026, from https://support.google.com/googleplay/android-developer/answer/9867159 ([archive](https://web.archive.org/web/2026/https://support.google.com/googleplay/android-developer/answer/9867159))
- Google. (n.d.-f). *Required information to create a Play Console developer account*. Play Console Help. Retrieved December 25, 2026, from https://support.google.com/googleplay/android-developer/answer/13628312 ([archive](https://web.archive.org/web/2026/https://support.google.com/googleplay/android-developer/answer/13628312))
- Google. (n.d.-g). *Control when app changes are reviewed and published*. Play Console Help. Retrieved December 25, 2026, from https://support.google.com/googleplay/android-developer/answer/9859654 ([archive](https://web.archive.org/web/2026/https://support.google.com/googleplay/android-developer/answer/9859654))
- Google. (n.d.-h). *Prepare and roll out a release*. Play Console Help. Retrieved December 25, 2026, from https://support.google.com/googleplay/android-developer/answer/9859348 ([archive](https://web.archive.org/web/2026/https://support.google.com/googleplay/android-developer/answer/9859348))
