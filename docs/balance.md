# Balance report

Made by `npm run autoplay`. The auto-player picks the best single step it notices, shops at random, and never plans ahead for the next shot. These are computer players, not people, so treat them as a starting point.

Runs per player: 3000. Targets: 100, 180, 300, 500, 800, 1300, 2100, 3400, 5800

| Player | Share of moves noticed | Beats order 1 | Beats zone 1 | Beats zone 2 | Wins the run |
|---|--:|--:|--:|--:|--:|
| newcomer | 3% | 65% | 8% | 0% | 0% |
| casual | 12% | 97% | 57% | 11% | 1% |
| careful | 50% | 100% | 87% | 47% | 14% |
| sharp | 100% | 100% | 89% | 57% | 21% |
| careful, shops well | 50% | 100% | 95% | 87% | 70% |

How often each order is beaten by those who reach it, and the middle score there:

| Order | Target | newcomer | casual | careful | sharp | careful, shops well |
|---|--:|--:|--:|--:|--:|--:|
| 1 | 100 | 65% (120) | 97% (140) | 100% (160) | 100% (180) | 100% (160) |
| 2 | 180 | 45% (160) | 87% (240) | 98% (260) | 98% (250) | 98% (320) |
| 3 | 300 | 27% (180) | 68% (350) | 89% (440) | 91% (450) | 97% (560) |
| 4 | 500 | 38% (360) | 69% (600) | 89% (784) | 92% (832) | 98% (1120) |
| 5 | 800 | 18% (480) | 58% (880) | 82% (1190) | 87% (1260) | 98% (1680) |
| 6 | 1300 | 6% (580) | 46% (1190) | 74% (1728) | 80% (1840) | 96% (2508) |
| 7 | 2100 | 100% (4260) | 50% (2100) | 81% (3080) | 83% (3200) | 97% (3840) |
| 8 | 3400 | 0% (1650) | 49% (3348) | 75% (4375) | 78% (4620) | 95% (5920) |
| 9 | 5800 | none | 22% (2815) | 49% (5580) | 58% (6255) | 88% (9090) |

Win rate among runs that reached order 6, with and without each buy (random shopping, careful and sharp players, average 26%):

| Buy | Runs with it | Wins with | Wins without | Difference |
|---|--:|--:|--:|--:|
| Permit: wrap | 854 | 56% | 18% | +38 |
| Permit: mystery | 1306 | 44% | 18% | +26 |
| Permit: fragile | 828 | 40% | 23% | +17 |
| Permit: customs | 1300 | 34% | 22% | +12 |
| Permit: overtime | 1459 | 33% | 22% | +11 |
| Permit: jit | 1060 | 34% | 24% | +10 |
| Permit: ftl | 1290 | 31% | 24% | +6 |
| Permit: bulk | 1024 | 30% | 25% | +5 |
| Permit: split | 1214 | 29% | 25% | +4 |
| Permit: light | 1453 | 26% | 26% | -0 |
| Permit: backhaul | 1670 | 25% | 27% | -2 |
| Permit: night | 1253 | 23% | 28% | -5 |
| Glass: prism | 1877 | 35% | 19% | +16 |
| Glass: back | 2510 | 29% | 22% | +6 |
| Glass: mirror | 2062 | 29% | 23% | +6 |
| Glass: splitter | 2097 | 28% | 24% | +4 |
| Glass: green | 2428 | 28% | 24% | +4 |
| Glass: red | 2472 | 28% | 24% | +4 |
| Glass: double | 2127 | 28% | 25% | +3 |
| Glass: convoy | 2092 | 27% | 25% | +3 |
| Glass: cross | 2114 | 27% | 25% | +2 |
| Glass: express | 2207 | 27% | 25% | +2 |
| Glass: safety | 2508 | 27% | 25% | +2 |
| Glass: blue | 2527 | 26% | 26% | +1 |
