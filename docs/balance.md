# Balance report

Made by `npm run autoplay`. The auto-player picks the best single step it notices, shops at random, and never plans ahead for the next shot. These are computer players, not people, so treat them as a starting point.

Targets: 90, 150, 240, 420, 650, 1000, 1600, 2500, 4000, 5000

## A new player, with no lamp powers (the run ends at the third boss unless the Twin Headlight is won on the way)

500 runs each.

| Player | Share of moves noticed | Beats order 1 | Beats the first area | Beats the second area | Wins the run |
|---|--:|--:|--:|--:|--:|
| newcomer | 3% | 71% | 7% | 0% | 0% |
| casual | 12% | 97% | 50% | 11% | 1% |
| careful | 50% | 100% | 83% | 50% | 15% |
| sharp | 100% | 100% | 87% | 58% | 26% |
| careful, shops well | 50% | 100% | 88% | 81% | 65% |

How often each order is beaten by those who reach it, and the middle score there:

| Order | Target | newcomer | casual | careful | sharp | careful, shops well |
|---|--:|--:|--:|--:|--:|--:|
| 1 | 90 | 71% (110) | 97% (140) | 100% (160) | 100% (180) | 100% (160) |
| 2 | 150 | 47% (140) | 89% (200) | 97% (240) | 99% (240) | 99% (300) |
| 3 | 240 | 20% (120) | 58% (247) | 86% (330) | 88% (360) | 89% (400) |
| 4 | 420 | 35% (216) | 69% (484) | 90% (715) | 93% (720) | 98% (1000) |
| 5 | 650 | 17% (400) | 61% (700) | 85% (960) | 85% (960) | 97% (1340) |
| 6 | 1000 | 0% (306) | 53% (1038) | 79% (1355) | 84% (1440) | 97% (1820) |
| 7 | 1600 | none | 61% (1820) | 80% (2300) | 82% (2250) | 96% (3086) |
| 8 | 2500 | none | 29% (1658) | 73% (3220) | 78% (3492) | 94% (4420) |
| 9 | 4000 | none | 30% (2010) | 52% (4146) | 71% (5040) | 89% (6460) |
| 10 | 5000 | none | none | none | none | none |

## Every area open, no powers taken along (10 orders)

500 runs each.

| Player | Share of moves noticed | Beats order 1 | Beats the first area | Beats the second area | Wins the run |
|---|--:|--:|--:|--:|--:|
| newcomer | 3% | 71% | 7% | 0% | 0% |
| casual | 12% | 97% | 54% | 14% | 0% |
| careful | 50% | 100% | 86% | 55% | 9% |
| sharp | 100% | 100% | 88% | 61% | 16% |
| careful, shops well | 50% | 100% | 93% | 85% | 53% |

How often each order is beaten by those who reach it, and the middle score there:

| Order | Target | newcomer | casual | careful | sharp | careful, shops well |
|---|--:|--:|--:|--:|--:|--:|
| 1 | 90 | 71% (110) | 97% (140) | 100% (160) | 100% (180) | 100% (160) |
| 2 | 150 | 47% (140) | 89% (200) | 97% (240) | 99% (240) | 99% (300) |
| 3 | 240 | 20% (130) | 63% (270) | 88% (350) | 89% (360) | 94% (440) |
| 4 | 420 | 33% (300) | 75% (520) | 90% (704) | 93% (745) | 98% (970) |
| 5 | 650 | 27% (486) | 63% (740) | 87% (970) | 89% (1026) | 96% (1320) |
| 6 | 1000 | 67% (1055) | 53% (1049) | 82% (1470) | 83% (1500) | 97% (1800) |
| 7 | 1600 | 0% (564) | 44% (1440) | 79% (2348) | 81% (2480) | 96% (2880) |
| 8 | 2500 | none | 43% (1791) | 75% (3306) | 79% (3500) | 91% (4228) |
| 9 | 4000 | none | 15% (2846) | 56% (4140) | 63% (4695) | 89% (6243) |
| 10 | 5000 | none | 0% (1006) | 49% (4992) | 67% (6172) | 81% (6880) |

## Areas and bosses

Careful and sharp players, every area open. Orders 4 to 9 get harder by number, so compare areas on the same leg.

| Area | Ordinary orders played | Beaten |
|---|--:|--:|
| warehouse | 1997 | 99% |
| yard | 872 | 91% |
| harbour | 792 | 89% |
| forge | 484 | 79% |
| pass | 559 | 78% |

| Boss | Fights | Beaten |
|---|--:|--:|
| pallet | 415 | 87% |
| spike | 219 | 86% |
| pinch | 330 | 79% |
| cerberus | 168 | 68% |
| ymir | 188 | 52% |
| director | 213 | 59% |
| swipes | 267 | 90% |
| brick | 295 | 90% |
| midnight | 153 | 86% |
| ray | 267 | 97% |

## Shop

Win rate among runs that reached order 6, with and without each buy (random shopping, careful and sharp players, average 18%):

| Buy | Runs with it | Wins with | Wins without | Difference |
|---|--:|--:|--:|--:|
| Permit: mystery | 208 | 36% | 10% | +26 |
| Permit: fragile | 136 | 38% | 13% | +24 |
| Permit: wrap | 142 | 32% | 14% | +18 |
| Permit: customs | 228 | 23% | 15% | +8 |
| Permit: ftl | 265 | 22% | 16% | +6 |
| Permit: backhaul | 288 | 20% | 17% | +3 |
| Permit: overtime | 282 | 20% | 17% | +3 |
| Permit: bulk | 195 | 19% | 18% | +1 |
| Permit: jit | 230 | 19% | 18% | +1 |
| Permit: split | 225 | 19% | 18% | +1 |
| Permit: light | 349 | 18% | 18% | -0 |
| Permit: night | 315 | 14% | 21% | -8 |
| Glass: prism | 351 | 28% | 8% | +21 |
| Glass: back | 484 | 23% | 8% | +15 |
| Glass: red | 460 | 21% | 12% | +10 |
| Glass: splitter | 399 | 22% | 13% | +10 |
| Glass: safety | 457 | 21% | 12% | +9 |
| Glass: cross | 393 | 22% | 13% | +8 |
| Glass: blue | 462 | 21% | 13% | +8 |
| Glass: double | 413 | 21% | 13% | +8 |
| Glass: convoy | 420 | 20% | 15% | +5 |
| Glass: express | 423 | 20% | 15% | +5 |
| Glass: mirror | 388 | 20% | 16% | +4 |
| Glass: green | 475 | 19% | 17% | +2 |
