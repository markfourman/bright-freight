# Balance report

Made by `npm run autoplay`. The auto-player picks the best single step it notices, shops at random, and never plans ahead for the next shot. These are computer players, not people, so treat them as a starting point.

Targets: 90, 150, 240, 420, 650, 1000, 1600, 2500, 4000, 5000

## A new player, with no lamp powers (the run ends at the third boss unless the Twin Headlight is won on the way)

400 runs each.

| Player | Share of moves noticed | Beats order 1 | Beats the first area | Beats the second area | Wins the run |
|---|--:|--:|--:|--:|--:|
| newcomer | 3% | 69% | 7% | 0% | 0% |
| casual | 12% | 96% | 50% | 14% | 1% |
| careful | 50% | 100% | 84% | 51% | 23% |
| sharp | 100% | 100% | 88% | 61% | 36% |
| careful, shops well | 50% | 100% | 88% | 82% | 74% |

How often each order is beaten by those who reach it, and the middle score there:

| Order | Target | newcomer | casual | careful | sharp | careful, shops well |
|---|--:|--:|--:|--:|--:|--:|
| 1 | 90 | 69% (110) | 96% (140) | 100% (160) | 100% (180) | 100% (160) |
| 2 | 150 | 47% (130) | 89% (200) | 98% (240) | 99% (240) | 99% (318) |
| 3 | 240 | 22% (150) | 59% (250) | 85% (330) | 89% (350) | 89% (400) |
| 4 | 420 | 38% (216) | 72% (495) | 90% (720) | 93% (700) | 99% (1072) |
| 5 | 650 | 18% (400) | 67% (740) | 84% (1008) | 88% (1020) | 97% (1293) |
| 6 | 1000 | 0% (486) | 60% (1056) | 80% (1370) | 84% (1560) | 96% (1980) |
| 7 | 1600 | none | 50% (1595) | 84% (2328) | 90% (2720) | 99% (3444) |
| 8 | 2500 | none | 55% (2582) | 77% (3552) | 80% (3780) | 97% (4840) |
| 9 | 4000 | none | 19% (2295) | 69% (4682) | 81% (5760) | 94% (6385) |
| 10 | 5000 | none | none | none | none | none |

## Every area open, no powers taken along (10 orders)

400 runs each.

| Player | Share of moves noticed | Beats order 1 | Beats the first area | Beats the second area | Wins the run |
|---|--:|--:|--:|--:|--:|
| newcomer | 3% | 69% | 7% | 1% | 0% |
| casual | 12% | 96% | 54% | 14% | 0% |
| careful | 50% | 100% | 86% | 56% | 9% |
| sharp | 100% | 100% | 88% | 60% | 15% |
| careful, shops well | 50% | 100% | 93% | 85% | 53% |

How often each order is beaten by those who reach it, and the middle score there:

| Order | Target | newcomer | casual | careful | sharp | careful, shops well |
|---|--:|--:|--:|--:|--:|--:|
| 1 | 90 | 69% (110) | 96% (140) | 100% (160) | 100% (180) | 100% (160) |
| 2 | 150 | 47% (130) | 89% (200) | 98% (240) | 99% (240) | 99% (318) |
| 3 | 240 | 22% (160) | 63% (270) | 88% (341) | 89% (360) | 94% (438) |
| 4 | 420 | 39% (300) | 75% (518) | 91% (720) | 92% (747) | 98% (990) |
| 5 | 650 | 27% (486) | 65% (770) | 87% (960) | 90% (1034) | 96% (1332) |
| 6 | 1000 | 67% (1055) | 55% (1100) | 83% (1480) | 82% (1415) | 97% (1768) |
| 7 | 1600 | 0% (564) | 43% (1440) | 80% (2380) | 79% (2444) | 96% (2880) |
| 8 | 2500 | none | 44% (1791) | 73% (3260) | 77% (3480) | 90% (4080) |
| 9 | 4000 | none | 18% (2640) | 56% (4198) | 64% (4690) | 89% (6170) |
| 10 | 5000 | none | 0% (1006) | 47% (4950) | 66% (6120) | 81% (6720) |

## Areas and bosses

Careful and sharp players, every area open. Orders 4 to 9 get harder by number, so compare areas on the same leg.

| Area | Ordinary orders played | Beaten |
|---|--:|--:|
| warehouse | 1599 | 99% |
| yard | 723 | 91% |
| harbour | 608 | 89% |
| forge | 390 | 78% |
| pass | 444 | 78% |

| Boss | Fights | Beaten |
|---|--:|--:|
| pallet | 325 | 87% |
| spike | 188 | 86% |
| pinch | 252 | 79% |
| cerberus | 132 | 70% |
| ymir | 146 | 51% |
| director | 167 | 57% |
| swipes | 219 | 90% |
| brick | 242 | 89% |
| midnight | 123 | 85% |
| ray | 208 | 96% |

## Lamp powers

Careful players, every area open, 400 runs for each row. "Wins" is the whole run, with the Director.

| Powers taken | Beats the first area | Beats the second area | Wins the run | Middle order reached |
|---|--:|--:|--:|--:|
| none | 86% | 56% | 9% | 7 |
| twin | 92% | 67% | 14% | 8 |
| heat | 91% | 58% | 14% | 7 |
| key | 95% | 65% | 13% | 8 |
| fog | 97% | 72% | 13% | 8 |
| ram | 94% | 65% | 11% | 7 |
| fog + twin | 98% | 80% | 27% | 9 |
| ram + twin | 98% | 77% | 23% | 9 |
| heat + twin | 94% | 75% | 22% | 9 |
| ram + fog | 99% | 81% | 21% | 9 |
| key + fog | 98% | 81% | 20% | 9 |
| key + twin | 97% | 77% | 20% | 9 |
| fog + heat | 98% | 74% | 18% | 8 |
| ram + heat | 96% | 67% | 18% | 8 |
| key + heat | 96% | 69% | 18% | 8 |
| ram + key | 99% | 78% | 16% | 9 |

## Shop

Win rate among runs that reached order 6, with and without each buy (random shopping, careful and sharp players, average 17%):

| Buy | Runs with it | Wins with | Wins without | Difference |
|---|--:|--:|--:|--:|
| Permit: mystery | 161 | 35% | 10% | +25 |
| Permit: fragile | 113 | 35% | 12% | +23 |
| Permit: wrap | 115 | 30% | 14% | +17 |
| Permit: customs | 185 | 21% | 15% | +6 |
| Permit: ftl | 210 | 20% | 15% | +5 |
| Permit: split | 181 | 20% | 15% | +5 |
| Permit: backhaul | 234 | 18% | 16% | +2 |
| Permit: overtime | 224 | 18% | 16% | +2 |
| Permit: light | 289 | 18% | 16% | +2 |
| Permit: jit | 183 | 17% | 17% | +1 |
| Permit: bulk | 152 | 17% | 17% | +0 |
| Permit: night | 251 | 13% | 21% | -8 |
| Glass: prism | 280 | 28% | 7% | +21 |
| Glass: back | 386 | 21% | 8% | +13 |
| Glass: safety | 368 | 21% | 10% | +10 |
| Glass: splitter | 320 | 21% | 12% | +9 |
| Glass: red | 363 | 20% | 12% | +8 |
| Glass: double | 331 | 20% | 13% | +8 |
| Glass: blue | 379 | 20% | 12% | +8 |
| Glass: cross | 308 | 20% | 13% | +8 |
| Glass: convoy | 327 | 19% | 14% | +5 |
| Glass: express | 346 | 19% | 14% | +5 |
| Glass: mirror | 311 | 19% | 15% | +4 |
| Glass: green | 383 | 18% | 15% | +3 |
