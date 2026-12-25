# Balance report

Made by `npm run autoplay`. The auto-player picks the best single step it notices, shops at random, and never plans ahead for the next shot. These are computer players, not people, so treat them as a starting point.

Runs per player: 3000. Targets: 100, 180, 300, 500, 800, 1300, 2100, 3400, 5800

| Player | Share of moves noticed | Beats order 1 | Beats zone 1 | Beats zone 2 | Wins the run |
|---|--:|--:|--:|--:|--:|
| newcomer | 3% | 65% | 8% | 0% | 0% |
| casual | 12% | 97% | 57% | 9% | 0% |
| careful | 50% | 100% | 87% | 46% | 11% |
| sharp | 100% | 100% | 88% | 56% | 17% |
| careful, shops well | 50% | 100% | 95% | 84% | 57% |

How often each order is beaten by those who reach it, and the middle score there:

| Order | Target | newcomer | casual | careful | sharp | careful, shops well |
|---|--:|--:|--:|--:|--:|--:|
| 1 | 100 | 65% (120) | 97% (140) | 100% (160) | 100% (180) | 100% (160) |
| 2 | 180 | 45% (160) | 87% (240) | 98% (264) | 98% (264) | 98% (320) |
| 3 | 300 | 27% (180) | 68% (350) | 90% (440) | 90% (460) | 97% (567) |
| 4 | 500 | 42% (422) | 69% (600) | 89% (780) | 92% (840) | 97% (1100) |
| 5 | 800 | 25% (486) | 58% (860) | 82% (1170) | 87% (1248) | 97% (1633) |
| 6 | 1300 | 15% (726) | 38% (1013) | 73% (1680) | 79% (1840) | 94% (2380) |
| 7 | 2100 | 25% (600) | 45% (1854) | 76% (2846) | 80% (3080) | 94% (3760) |
| 8 | 3400 | 0% (1898) | 46% (3154) | 68% (4038) | 74% (4554) | 91% (5440) |
| 9 | 5800 | none | 13% (1400) | 45% (5200) | 53% (5949) | 79% (7866) |

Win rate among runs that reached order 6, with and without each buy (random shopping, careful and sharp players, average 21%):

| Buy | Runs with it | Wins with | Wins without | Difference |
|---|--:|--:|--:|--:|
| Permit: mystery | 1083 | 41% | 14% | +27 |
| Permit: fragile | 657 | 39% | 18% | +21 |
| Permit: wrap | 863 | 32% | 18% | +15 |
| Permit: customs | 1235 | 29% | 17% | +12 |
| Permit: jit | 1051 | 28% | 18% | +10 |
| Permit: overtime | 1510 | 27% | 17% | +10 |
| Permit: split | 1226 | 24% | 20% | +4 |
| Permit: bulk | 1012 | 24% | 20% | +4 |
| Permit: ftl | 1334 | 23% | 20% | +3 |
| Permit: backhaul | 1650 | 22% | 21% | +1 |
| Permit: light | 1961 | 21% | 21% | +1 |
| Permit: night | 1409 | 19% | 22% | -3 |
| Glass: prism | 1933 | 29% | 14% | +15 |
| Glass: back | 2508 | 24% | 16% | +7 |
| Glass: mirror | 2087 | 24% | 17% | +7 |
| Glass: splitter | 2116 | 24% | 18% | +6 |
| Glass: double | 2169 | 23% | 19% | +3 |
| Glass: green | 2444 | 22% | 20% | +2 |
| Glass: convoy | 2121 | 22% | 20% | +2 |
| Glass: safety | 2448 | 22% | 20% | +1 |
| Glass: red | 2431 | 22% | 20% | +1 |
| Glass: cross | 2083 | 22% | 20% | +1 |
| Glass: blue | 2504 | 21% | 21% | +1 |
| Glass: express | 2174 | 21% | 21% | -0 |
