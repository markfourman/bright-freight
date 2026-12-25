# Balance report

Made by `npm run autoplay`. The auto-player picks the best single step it notices, shops at random, and never plans ahead for the next shot. These are computer players, not people, so treat them as a starting point.

Targets: 70, 100, 160, 320, 520, 850, 1400, 2200, 3600, 5000

## A new player, with no lamp powers (the run ends at the third boss unless the Twin Headlight is won on the way)

1000 runs each.

| Player | Share of moves noticed | Beats order 1 | Beats the first area | Beats the second area | Wins the run |
|---|--:|--:|--:|--:|--:|
| newcomer | 3% | 73% | 21% | 1% | 0% |
| beginner | 6% | 91% | 50% | 7% | 1% |
| casual | 12% | 97% | 72% | 22% | 4% |
| careful | 50% | 100% | 93% | 67% | 36% |
| sharp | 100% | 100% | 94% | 73% | 48% |
| careful, shops well | 50% | 100% | 94% | 89% | 82% |

How often each order is beaten by those who reach it, and the middle score there:

| Order | Target | newcomer | beginner | casual | careful | sharp | careful, shops well |
|---|--:|--:|--:|--:|--:|--:|--:|
| 1 | 70 | 73% (80) | 91% (90) | 97% (120) | 100% (150) | 100% (160) | 100% (150) |
| 2 | 100 | 68% (120) | 86% (130) | 96% (150) | 99% (180) | 99% (200) | 99% (250) |
| 3 | 160 | 42% (122) | 64% (180) | 77% (200) | 95% (250) | 95% (280) | 95% (300) |
| 4 | 320 | 55% (324) | 68% (360) | 82% (442) | 96% (600) | 97% (660) | 99% (860) |
| 5 | 520 | 39% (470) | 51% (522) | 68% (630) | 90% (840) | 93% (960) | 98% (1240) |
| 6 | 850 | 23% (540) | 43% (720) | 56% (902) | 82% (1265) | 87% (1406) | 98% (1696) |
| 7 | 1400 | 20% (480) | 45% (1239) | 70% (1790) | 88% (2390) | 94% (2520) | 99% (2934) |
| 8 | 2200 | 0% (486) | 48% (1720) | 53% (2250) | 83% (3278) | 87% (3510) | 98% (4185) |
| 9 | 3600 | none | 31% (996) | 45% (3518) | 74% (4464) | 81% (5078) | 95% (6065) |
| 10 | 5000 | none | none | none | none | none | none |

## Every area open, no powers taken along (10 orders)

1000 runs each.

| Player | Share of moves noticed | Beats order 1 | Beats the first area | Beats the second area | Wins the run |
|---|--:|--:|--:|--:|--:|
| newcomer | 3% | 73% | 20% | 1% | 0% |
| beginner | 6% | 91% | 50% | 6% | 0% |
| casual | 12% | 97% | 75% | 23% | 0% |
| careful | 50% | 100% | 95% | 66% | 15% |
| sharp | 100% | 100% | 95% | 71% | 20% |
| careful, shops well | 50% | 100% | 95% | 88% | 62% |

How often each order is beaten by those who reach it, and the middle score there:

| Order | Target | newcomer | beginner | casual | careful | sharp | careful, shops well |
|---|--:|--:|--:|--:|--:|--:|--:|
| 1 | 70 | 73% (80) | 91% (90) | 97% (120) | 100% (150) | 100% (160) | 100% (150) |
| 2 | 100 | 68% (120) | 86% (130) | 96% (150) | 99% (180) | 99% (200) | 99% (250) |
| 3 | 160 | 41% (120) | 65% (180) | 80% (200) | 96% (264) | 97% (290) | 96% (328) |
| 4 | 320 | 46% (280) | 61% (360) | 81% (440) | 95% (580) | 96% (600) | 98% (800) |
| 5 | 520 | 44% (480) | 53% (540) | 70% (651) | 90% (860) | 91% (938) | 97% (1155) |
| 6 | 850 | 34% (603) | 34% (616) | 54% (900) | 81% (1280) | 85% (1344) | 98% (1694) |
| 7 | 1400 | 21% (570) | 33% (1080) | 53% (1450) | 82% (2072) | 87% (2296) | 96% (2744) |
| 8 | 2200 | 0% (335) | 28% (1485) | 52% (2278) | 75% (3005) | 80% (3132) | 94% (3738) |
| 9 | 3600 | none | 40% (1840) | 33% (2335) | 65% (4355) | 71% (4630) | 90% (5747) |
| 10 | 5000 | none | 0% (2856) | 10% (2692) | 56% (5240) | 58% (5406) | 86% (7095) |

## A player's first runs

200 made-up players each, starting with nothing and keeping the lamp powers they win, up to 30 runs.

| Player | First area beaten in the first run | Within 3 runs | Within 5 runs | Director beaten within 10 runs | Within 20 runs | Within 30 runs |
|---|--:|--:|--:|--:|--:|--:|
| newcomer | 23% | 49% | 74% | 0% | 0% | 0% |
| beginner | 51% | 85% | 95% | 0% | 0% | 0% |
| casual | 71% | 98% | 100% | 1% | 7% | 19% |
| careful | 94% | 100% | 100% | 69% | 98% | 100% |
| sharp | 92% | 100% | 100% | 87% | 100% | 100% |
| careful, shops well | 93% | 100% | 100% | 99% | 100% | 100% |

## Areas and bosses

Careful and sharp players, every area open. Orders 4 to 9 get harder by number, so compare areas on the same leg.

| Area | Ordinary orders played | Beaten |
|---|--:|--:|
| warehouse | 3993 | 99% |
| yard | 2028 | 94% |
| harbour | 1691 | 92% |
| forge | 1276 | 82% |
| pass | 1248 | 81% |

| Boss | Fights | Beaten |
|---|--:|--:|
| pallet | 785 | 96% |
| spike | 481 | 83% |
| pinch | 732 | 80% |
| cerberus | 455 | 69% |
| ymir | 443 | 67% |
| director | 612 | 57% |
| swipes | 586 | 97% |
| brick | 603 | 97% |
| midnight | 437 | 87% |
| ray | 625 | 98% |

## Lamp powers

Careful players, every area open, 500 runs for each row. "Wins" is the whole run, with the Director.

| Powers taken | Beats the first area | Beats the second area | Wins the run | Middle order reached |
|---|--:|--:|--:|--:|
| none | 94% | 64% | 12% | 8 |
| twin | 97% | 82% | 27% | 9 |
| fog | 99% | 80% | 24% | 9 |
| key | 99% | 78% | 18% | 9 |
| heat | 95% | 72% | 18% | 8 |
| ram | 97% | 73% | 17% | 8 |
| fog + twin | 100% | 91% | 35% | 10 |
| key + twin | 99% | 90% | 33% | 10 |
| key + fog | 99% | 90% | 32% | 10 |
| heat + twin | 97% | 84% | 31% | 9 |
| ram + fog | 100% | 86% | 30% | 9 |
| ram + twin | 99% | 86% | 30% | 9 |
| fog + heat | 99% | 85% | 28% | 9 |
| ram + key | 100% | 85% | 25% | 9 |
| key + heat | 99% | 82% | 24% | 9 |
| ram + heat | 97% | 77% | 20% | 9 |

## Shop

Win rate among runs that reached order 6, with and without each buy (random shopping, careful and sharp players, average 21%):

| Buy | Runs with it | Wins with | Wins without | Difference |
|---|--:|--:|--:|--:|
| Permit: mystery | 378 | 43% | 15% | +28 |
| Permit: fragile | 312 | 41% | 17% | +24 |
| Permit: wrap | 385 | 34% | 17% | +17 |
| Permit: overtime | 657 | 30% | 15% | +15 |
| Permit: customs | 553 | 26% | 19% | +7 |
| Permit: jit | 522 | 25% | 19% | +5 |
| Permit: light | 878 | 22% | 20% | +2 |
| Permit: split | 510 | 23% | 20% | +2 |
| Permit: bulk | 490 | 21% | 21% | -1 |
| Permit: backhaul | 727 | 20% | 22% | -2 |
| Permit: ftl | 683 | 19% | 22% | -3 |
| Permit: night | 833 | 18% | 24% | -6 |
| Glass: prism | 883 | 30% | 11% | +19 |
| Glass: splitter | 999 | 26% | 14% | +11 |
| Glass: back | 1166 | 24% | 13% | +11 |
| Glass: red | 1147 | 23% | 16% | +7 |
| Glass: express | 1019 | 24% | 17% | +6 |
| Glass: blue | 1168 | 23% | 17% | +6 |
| Glass: green | 1109 | 23% | 17% | +6 |
| Glass: convoy | 1032 | 23% | 17% | +6 |
| Glass: mirror | 928 | 23% | 18% | +5 |
| Glass: safety | 1152 | 23% | 18% | +5 |
| Glass: double | 999 | 23% | 18% | +5 |
| Glass: cross | 993 | 23% | 19% | +4 |
