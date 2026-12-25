# Balance report

Made by `npm run autoplay`. The auto-player picks the best single step it notices, shops at random, and never plans ahead for the next shot. These are computer players, not people, so treat them as a starting point.

Runs per player: 600. Targets: 100, 180, 300, 500, 800, 1300, 2100, 3400, 5800

| Player | Share of moves noticed | Beats order 1 | Beats zone 1 | Beats zone 2 | Wins the run |
|---|--:|--:|--:|--:|--:|
| newcomer | 3% | 62% | 7% | 0% | 0% |
| casual | 12% | 98% | 55% | 9% | 1% |
| careful | 50% | 100% | 88% | 46% | 8% |
| sharp | 100% | 100% | 89% | 55% | 17% |
| careful, shops well | 50% | 100% | 94% | 81% | 55% |

How often each order is beaten by those who reach it, and the middle score there:

| Order | Target | newcomer | casual | careful | sharp | careful, shops well |
|---|--:|--:|--:|--:|--:|--:|
| 1 | 100 | 62% (110) | 98% (140) | 100% (170) | 100% (180) | 100% (170) |
| 2 | 180 | 46% (160) | 88% (240) | 99% (270) | 98% (260) | 98% (320) |
| 3 | 300 | 26% (180) | 63% (330) | 89% (450) | 91% (460) | 96% (580) |
| 4 | 500 | 48% (486) | 73% (650) | 87% (800) | 93% (850) | 96% (1152) |
| 5 | 800 | 29% (486) | 57% (850) | 82% (1170) | 86% (1194) | 97% (1600) |
| 6 | 1300 | 0% (339) | 39% (935) | 74% (1680) | 78% (1800) | 92% (2420) |
| 7 | 2100 | none | 44% (1573) | 77% (2940) | 83% (3250) | 93% (3580) |
| 8 | 3400 | none | 42% (2754) | 64% (4060) | 75% (4713) | 94% (5640) |
| 9 | 5800 | none | 50% (4680) | 35% (4326) | 49% (5668) | 77% (7560) |

Win rate among runs that reached order 6, with and without each buy (random shopping, careful and sharp players, average 19%):

| Buy | Runs with it | Wins with | Wins without | Difference |
|---|--:|--:|--:|--:|
| Permit: mystery | 215 | 35% | 12% | +23 |
| Permit: fragile | 127 | 35% | 15% | +20 |
| Permit: wrap | 169 | 30% | 15% | +15 |
| Permit: customs | 260 | 25% | 16% | +9 |
| Permit: jit | 222 | 25% | 16% | +9 |
| Permit: ftl | 266 | 24% | 16% | +8 |
| Permit: bulk | 197 | 21% | 18% | +3 |
| Permit: split | 225 | 20% | 18% | +3 |
| Permit: light | 398 | 20% | 17% | +3 |
| Permit: backhaul | 328 | 19% | 18% | +0 |
| Permit: overtime | 313 | 19% | 19% | +0 |
| Permit: night | 295 | 18% | 19% | -1 |
| Glass: prism | 371 | 26% | 12% | +14 |
| Glass: green | 491 | 21% | 15% | +6 |
| Glass: blue | 489 | 20% | 15% | +5 |
| Glass: double | 441 | 20% | 16% | +4 |
| Glass: splitter | 422 | 20% | 16% | +4 |
| Glass: back | 489 | 20% | 17% | +3 |
| Glass: convoy | 424 | 20% | 17% | +3 |
| Glass: cross | 409 | 20% | 17% | +3 |
| Glass: mirror | 383 | 20% | 18% | +2 |
| Glass: red | 480 | 19% | 18% | +1 |
| Glass: express | 408 | 18% | 19% | -0 |
| Glass: safety | 489 | 18% | 20% | -2 |
