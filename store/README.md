# Play Store page

For **version 3.5** (the screenshots are still from 3.4). `docs/PLAY-STORE.md` says where each thing goes, and `docs/V3.5.md` has the release notes.

| What | Where |
|---|---|
| Name, short and full description, text for screen readers | `en/listing.txt`, `fr/listing.txt`, `ru/listing.txt` |
| Phone screenshots, 1080 x 1920 | `en/phone`, `fr/phone`, `ru/phone` (eight each, in order) |
| Unfolded phone screenshots, 1840 x 2208 | `en/unfolded` |
| Tablet screenshots, 1920 x 1080 | `en/tablet` |
| Banner, 1024 x 500 | `play-banner-1024x500.png` |
| App icon, 512 x 512 | `icon-512.png` |
| Invitations for testers, and the Reddit posts | `invite.md` |
| Pictures for Reddit: the painted train (square), and the 3D hand and phone (4:5) | `reddit-2160.jpg`, `reddit-3d.jpg` |

- The screenshots come from the real game. To take them again after a change: `node tools/shots.mjs`.
- French and Russian have not been read by a fluent speaker yet.

## Google's limits

The name can have 30 characters and the short description 80 (Google, n.d.-b). The full description can have 4,000 (Google, n.d.-c). Phones need two to eight screenshots, and Google says unfolded phones will need three from April 2027 (Google, n.d.-a). Check these in the Play Console before uploading, as they change.

- Google. (n.d.-a). *Add preview assets to showcase your app*. Play Console Help. Retrieved December 25, 2026, from https://support.google.com/googleplay/android-developer/answer/9866151 ([archive](https://web.archive.org/web/2026/https://support.google.com/googleplay/android-developer/answer/9866151))
- Google. (n.d.-b). *Create and set up your app*. Play Console Help. Retrieved December 25, 2026, from https://support.google.com/googleplay/android-developer/answer/9859152 ([archive](https://web.archive.org/web/2026/https://support.google.com/googleplay/android-developer/answer/9859152))
- Google. (n.d.-c). *Best practices for your store listing*. Play Console Help. Retrieved December 25, 2026, from https://support.google.com/googleplay/android-developer/answer/13393723 ([archive](https://web.archive.org/web/2026/https://support.google.com/googleplay/android-developer/answer/13393723))
- Uploading (December 27, 2026): pictures can be dropped on the page by script, one at a time, waiting for each to appear. The foldable slot is empty: it needs at least three pictures, one 1:1, one 4:3 and one 10:16, and ours are 5:6.
- After "Label AI-generated assets", press Save on the review step as well, or it stays a draft. Sending a listing while an app version is in review restarts that review.
