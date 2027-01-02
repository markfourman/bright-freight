# Balance report

Made by `npm run autoplay`. The auto-player picks the best single step it notices and never plans ahead for the next shot. In the shop it buys what the shop test below found worth most, as often as its “shops sensibly” share says, and otherwise something at random. These are computer players, not people, so treat them as a starting point.

Normal targets: 120, 180, 200, 600, 700, 850, 1700, 2000, 2500, 3900, 4700, 5700, 6900, 8200, 10000

Relaxed targets: 70, 110, 120, 300, 350, 430, 750, 900, 1150, 1600, 1900, 2300, 2700, 3100, 3500

## Normal, a new player's first run

400 runs each.

| Player | Share of moves noticed | Shops sensibly | Beats order 1 | Beats the 1st boss | 2nd boss | 3rd boss | 4th boss | Beats the Director |
|---|--:|--:|--:|--:|--:|--:|--:|--:|
| newcomer | 3% | 0% | 42% | 5% | 2% | 1% | 0% | 0% |
| beginner | 6% | 25% | 81% | 32% | 12% | 3% | 1% | 0% |
| casual | 12% | 50% | 98% | 77% | 53% | 34% | 11% | 1% |
| careful | 50% | 75% | 100% | 99% | 96% | 91% | 80% | 45% |
| sharp | 100% | 100% | 100% | 99% | 99% | 98% | 91% | 60% |

How often each order is beaten by those who reach it, and the middle score there:

| Order | Target | newcomer | beginner | casual | careful | sharp |
|---|--:|--:|--:|--:|--:|--:|
| 1 | 120 | 42% (100) | 81% (140) | 98% (180) | 100% (240) | 100% (240) |
| 2 | 180 | 39% (130) | 72% (220) | 96% (280) | 100% (400) | 100% (440) |
| 3 | 200 | 32% (120) | 54% (200) | 82% (300) | 99% (562) | 99% (660) |
| 4 | 600 | 43% (500) | 65% (720) | 90% (894) | 100% (1274) | 100% (1518) |
| 5 | 700 | 67% (882) | 76% (930) | 86% (1080) | 99% (1508) | 100% (1800) |
| 6 | 850 | 100% (1127) | 76% (1125) | 89% (1164) | 98% (1626) | 100% (1775) |
| 7 | 1700 | 67% (2041) | 69% (1968) | 86% (2344) | 99% (3000) | 100% (3360) |
| 8 | 2000 | 50% (1599) | 67% (2312) | 84% (2772) | 97% (3501) | 99% (3630) |
| 9 | 2500 | 100% (2547) | 50% (2473) | 88% (3131) | 98% (4070) | 99% (4022) |
| 10 | 3900 | 0% (1566) | 55% (4342) | 83% (5088) | 99% (5950) | 99% (6324) |
| 11 | 4700 | none | 67% (5809) | 69% (5762) | 94% (7402) | 97% (7860) |
| 12 | 5700 | none | 75% (6384) | 58% (5894) | 94% (7910) | 96% (7750) |
| 13 | 6900 | none | 0% (4966) | 62% (7236) | 95% (9482) | 98% (9880) |
| 14 | 8200 | none | none | 46% (8552) | 89% (11186) | 93% (11782) |
| 15 | 10000 | none | none | 23% (5724) | 67% (11106) | 73% (11248) |

## Normal, everything opened

400 runs each.

| Player | Share of moves noticed | Shops sensibly | Beats order 1 | Beats the 1st boss | 2nd boss | 3rd boss | 4th boss | Beats the Director |
|---|--:|--:|--:|--:|--:|--:|--:|--:|
| newcomer | 3% | 0% | 77% | 34% | 11% | 4% | 0% | 0% |
| beginner | 6% | 25% | 94% | 68% | 34% | 12% | 2% | 0% |
| casual | 12% | 50% | 100% | 95% | 75% | 52% | 19% | 3% |
| careful | 50% | 75% | 100% | 100% | 99% | 97% | 87% | 51% |
| sharp | 100% | 100% | 100% | 100% | 100% | 99% | 95% | 71% |

How often each order is beaten by those who reach it, and the middle score there:

| Order | Target | newcomer | beginner | casual | careful | sharp |
|---|--:|--:|--:|--:|--:|--:|
| 1 | 120 | 77% (140) | 94% (190) | 100% (260) | 100% (440) | 100% (520) |
| 2 | 180 | 72% (230) | 92% (310) | 99% (416) | 100% (660) | 100% (756) |
| 3 | 200 | 62% (220) | 79% (286) | 96% (420) | 100% (870) | 100% (1140) |
| 4 | 600 | 63% (660) | 84% (860) | 96% (1050) | 100% (1520) | 100% (1800) |
| 5 | 700 | 69% (920) | 77% (998) | 92% (1220) | 100% (1820) | 100% (2137) |
| 6 | 850 | 75% (1127) | 77% (1127) | 90% (1289) | 99% (1745) | 100% (2225) |
| 7 | 1700 | 68% (1856) | 80% (2150) | 92% (2450) | 100% (3182) | 100% (3300) |
| 8 | 2000 | 63% (2448) | 64% (2376) | 84% (2815) | 99% (3520) | 100% (3960) |
| 9 | 2500 | 84% (3018) | 68% (2888) | 89% (3410) | 99% (4355) | 100% (4552) |
| 10 | 3900 | 63% (4570) | 60% (4076) | 86% (5071) | 99% (5960) | 100% (6396) |
| 11 | 4700 | 40% (3504) | 50% (5049) | 68% (5745) | 96% (7590) | 99% (7976) |
| 12 | 5700 | 25% (4613) | 57% (6042) | 63% (6440) | 94% (7800) | 97% (8100) |
| 13 | 6900 | 0% (5461) | 25% (5703) | 78% (8040) | 97% (9576) | 98% (9693) |
| 14 | 8200 | none | 50% (8113) | 66% (9600) | 88% (11462) | 94% (11988) |
| 15 | 10000 | none | 0% (5056) | 33% (8036) | 68% (11217) | 81% (12530) |

## Relaxed, a new player's first run

400 runs each.

| Player | Share of moves noticed | Shops sensibly | Beats order 1 | Beats the 1st boss | 2nd boss | 3rd boss | 4th boss | Beats the Director |
|---|--:|--:|--:|--:|--:|--:|--:|--:|
| newcomer | 3% | 0% | 67% | 17% | 6% | 3% | 1% | 0% |
| beginner | 6% | 25% | 93% | 60% | 31% | 20% | 11% | 2% |
| casual | 12% | 50% | 100% | 94% | 82% | 73% | 60% | 37% |
| careful | 50% | 75% | 100% | 99% | 99% | 99% | 98% | 92% |
| sharp | 100% | 100% | 100% | 100% | 100% | 100% | 99% | 97% |

How often each order is beaten by those who reach it, and the middle score there:

| Order | Target | newcomer | beginner | casual | careful | sharp |
|---|--:|--:|--:|--:|--:|--:|
| 1 | 70 | 67% (80) | 93% (100) | 100% (140) | 100% (200) | 100% (240) |
| 2 | 110 | 61% (120) | 89% (160) | 99% (210) | 100% (360) | 100% (400) |
| 3 | 120 | 41% (90) | 72% (150) | 95% (240) | 99% (460) | 100% (610) |
| 4 | 300 | 72% (390) | 80% (460) | 98% (550) | 100% (980) | 100% (1326) |
| 5 | 350 | 65% (414) | 77% (558) | 95% (716) | 100% (1250) | 100% (1602) |
| 6 | 430 | 81% (775) | 84% (607) | 93% (840) | 100% (1255) | 100% (1475) |
| 7 | 750 | 80% (962) | 90% (1086) | 98% (1341) | 100% (2250) | 100% (3150) |
| 8 | 900 | 70% (1065) | 81% (1242) | 95% (1541) | 100% (2400) | 100% (2808) |
| 9 | 1150 | 93% (1369) | 87% (1546) | 96% (1825) | 100% (2683) | 100% (3000) |
| 10 | 1600 | 92% (2325) | 92% (2442) | 97% (2575) | 100% (4068) | 100% (4992) |
| 11 | 1900 | 67% (2645) | 76% (2527) | 91% (3000) | 100% (4370) | 100% (4948) |
| 12 | 2300 | 50% (2015) | 76% (2840) | 92% (3144) | 99% (4270) | 100% (4462) |
| 13 | 2700 | 50% (1500) | 90% (3580) | 95% (3744) | 100% (5412) | 100% (6355) |
| 14 | 3100 | 100% (4032) | 74% (3672) | 92% (4823) | 99% (5738) | 99% (6570) |
| 15 | 3500 | 50% (2248) | 32% (3036) | 70% (4027) | 95% (5792) | 98% (5863) |

A won run takes 26 shots in the middle case.

## A player's runs one after another: Relaxed

100 made-up players each. They start with nothing, keep the distance, lamp parts and engines, and stop once they beat the Director.

| Player | 1st boss beaten in the first run | Within 3 runs | Director beaten within 5 runs | 10 runs | 20 runs | 30 runs |
|---|--:|--:|--:|--:|--:|--:|
| newcomer | 17% | 44% | 0% | 0% | 2% | 3% |
| beginner | 51% | 94% | 25% | 38% | 64% | 79% |
| casual | 91% | 100% | 91% | 99% | 100% | 100% |
| careful | 100% | 100% | 100% | 100% | 100% | 100% |
| sharp | 100% | 100% | 100% | 100% | 100% | 100% |

## A player's runs one after another: Normal

100 made-up players each. They start with nothing, keep the distance, lamp parts and engines, and stop once they beat the Director.

| Player | 1st boss beaten in the first run | Within 3 runs | Director beaten within 5 runs | 10 runs | 20 runs | 30 runs |
|---|--:|--:|--:|--:|--:|--:|
| newcomer | 5% | 12% | 0% | 0% | 0% | 0% |
| beginner | 26% | 62% | 0% | 0% | 0% | 1% |
| casual | 73% | 98% | 16% | 28% | 54% | 67% |
| careful | 99% | 100% | 97% | 100% | 100% | 100% |
| sharp | 100% | 100% | 100% | 100% | 100% | 100% |

Out of 19 things that distance opens, a casual player has opened 0.9 after 1, 3.1 after 3, 4.8 after 5, 8.2 after 10, 10.9 after 15 runs.

## Areas and bosses

Casual, careful and sharp players, everything opened. Compare the areas of one leg with each other; later legs are met by stronger decks.

| Leg | Area | Ordinary orders played | Beaten |
|---|--:|--:|--:|
| 1 | warehouse | 1213 | 100% |
| 1 | timber | 1185 | 100% |
| 2 | yard | 922 | 99% |
| 2 | harbour | 966 | 98% |
| 3 | forge | 831 | 97% |
| 3 | pass | 854 | 98% |
| 4 | quarry | 823 | 97% |
| 4 | tunnel | 749 | 97% |
| 5 | tower | 1265 | 95% |

| Boss | Fights | Beaten |
|---|--:|--:|
| pallet | 371 | 98% |
| spike | 441 | 98% |
| pinch | 571 | 96% |
| cerberus | 497 | 98% |
| ymir | 522 | 96% |
| director | 689 | 73% |
| swipes | 579 | 99% |
| brick | 467 | 93% |
| midnight | 414 | 89% |
| ray | 413 | 100% |
| oak | 361 | 99% |
| griffin | 106 | 92% |
| stormbird | 256 | 93% |
| undertow | 217 | 97% |
| wyrm | 237 | 92% |
| bison | 241 | 94% |
| golem | 184 | 90% |
| creeper | 193 | 80% |
| watcher | 179 | 80% |

| Way at the fork | Orders | Beaten |
|---|--:|--:|
| beast | 1613 | 90% |
| work | 1179 | 97% |
| event | 1167 | 96% |

## Engines, lamp parts and what has been opened

Careful players, 150 runs for each row, give or take about 7 points.

|  | Beats the 1st boss | Beats the 3rd boss | Wins |
|---|--:|--:|--:|
| Engine: old | 99% | 93% | 49% |
| Engine: paint | 99% | 96% | 59% |
| Engine: echo | 99% | 93% | 53% |
| Engine: convoy | 100% | 89% | 35% |
| Engine: beacon | 100% | 100% | 44% |
| Engine: rocket | 100% | 92% | 42% |
| Part: none | 99% | 93% | 49% |
| Part: ram | 100% | 96% | 53% |
| Part: key | 100% | 93% | 54% |
| Part: fog | 97% | 91% | 49% |
| Part: heat | 99% | 96% | 50% |
| Part: twin | 100% | 95% | 52% |
| Part: arm | 100% | 93% | 56% |
| Part: ghost | 100% | 97% | 56% |
| Part: hook | 100% | 95% | 63% |
| Opened: 0 of 19 | 100% | 93% | 41% |
| Opened: 4 of 19 | 99% | 93% | 53% |
| Opened: 8 of 19 | 100% | 95% | 49% |
| Opened: 19 of 19 | 99% | 93% | 49% |

## The Timetable

Everything opened, 150 runs for each row.

| Level | Casual wins | Careful wins | Sharp wins |
|---|--:|--:|--:|
| 0 | 3% | 53% | 65% |
| 1 | 1% | 33% | 55% |
| 2 | 0% | 33% | 55% |
| 3 | 1% | 33% | 51% |
| 4 | 0% | 35% | 63% |
| 5 | 0% | 32% | 60% |
| 6 | 0% | 6% | 13% |

## Crowding

Casual players, nothing opened. How often, when the third shot of an order begins, the light’s path has one square or none where glass can go.

| Order | Third shots | Counting empty squares only | Counting old glass that can be replaced |
|---|--:|--:|--:|
| 1 | 113 | 9% | 0% |
| 2 | 205 | 5% | 0% |
| 3 | 407 | 14% | 2% |
| 4 | 284 | 4% | 1% |
| 5 | 248 | 3% | 1% |
| 6 | 190 | 6% | 4% |
| 7 | 160 | 3% | 1% |
| 8 | 149 | 3% | 0% |
| 9 | 99 | 4% | 1% |

## Building once, then only firing

Casual players, nothing opened. The same boards are finished in two ways: building before every shot, or building before the first shot and then only firing. Lit crates ship out after each shot and new ones arrive elsewhere, so glass that is never moved soon lights nothing.

| Order | Normal: keeps building | Normal: builds once | Relaxed: keeps building | Relaxed: builds once |
|---|--:|--:|--:|--:|
| 1 | 98% | 51% | 100% | 67% |
| 2 | 94% | 40% | 98% | 67% |
| 3 | 79% | 12% | 90% | 15% |
| 4 | 78% | 28% | 95% | 53% |
| 5 | 74% | 27% | 90% | 41% |
| 6 | 74% | 25% | 88% | 27% |
| 7 | 86% | 37% | 93% | 54% |
| 8 | 71% | 32% | 91% | 42% |
| 9 | 87% | 38% | 90% | 43% |
| 10 | 79% | 33% | 97% | 60% |
| 11 | 58% | 17% | 91% | 45% |
| 12 | 68% | 16% | 90% | 35% |
| 13 | 62% | 19% | 93% | 60% |
| 14 | too few | too few | 89% | 44% |
| 15 | too few | too few | 69% | 7% |

## Shop: is it worth the price?

Each of 150 runs (careful player who shops at random, everything opened) is played twice on the same boards. After order 6, one copy is given the item and the other its price in coins. Only runs that got that far are counted. The difference is in points of win rate, give or take about 7. The auto-player doesn’t plan around what it owns, so pieces that need a plan do better for people.

| Item | Price | Pairs | Wins with the coins | Wins with the item | Difference |
|---|--:|--:|--:|--:|--:|
| Permit: boiler | 20 | 149 | 40% | 77% | +36 |
| Permit: night | 6 | 149 | 27% | 53% | +26 |
| Permit: trophy | 6 | 149 | 27% | 50% | +23 |
| Permit: spectrum | 6 | 149 | 27% | 43% | +16 |
| Permit: overtime | 13 | 149 | 36% | 50% | +14 |
| Permit: mystery | 10 | 149 | 38% | 48% | +10 |
| Permit: round | 6 | 149 | 27% | 36% | +9 |
| Permit: split | 6 | 149 | 27% | 35% | +8 |
| Permit: customs | 5 | 149 | 32% | 38% | +6 |
| Permit: light | 5 | 149 | 32% | 36% | +4 |
| Permit: heavy | 16 | 149 | 41% | 44% | +3 |
| Permit: thin | 6 | 149 | 27% | 29% | +2 |
| Permit: wrap | 8 | 149 | 36% | 36% | -1 |
| Permit: savings | 4 | 149 | 38% | 37% | -1 |
| Permit: crew | 18 | 149 | 43% | 40% | -3 |
| Permit: returns | 5 | 149 | 32% | 28% | -4 |
| Permit: glazier | 15 | 149 | 43% | 39% | -4 |
| Permit: jit | 7 | 149 | 43% | 38% | -5 |
| Permit: ticket | 14 | 149 | 34% | 29% | -5 |
| Permit: ftl | 4 | 149 | 38% | 32% | -6 |
| Permit: backhaul | 4 | 149 | 38% | 32% | -6 |
| Permit: bulk | 7 | 149 | 43% | 36% | -7 |
| Permit: fragile | 7 | 149 | 43% | 26% | -17 |

| Item | Price | Pairs | Wins with the coins | Wins with the item | Difference |
|---|--:|--:|--:|--:|--:|
| Glass: prism | 6 | 149 | 27% | 46% | +19 |
| Glass: express+ | 6 | 149 | 27% | 32% | +5 |
| Glass: mirror | 2 | 149 | 30% | 34% | +3 |
| Glass: splitter | 4 | 149 | 38% | 40% | +3 |
| Glass: green | 3 | 149 | 36% | 38% | +2 |
| Glass: cross | 4 | 149 | 38% | 40% | +2 |
| Glass: red | 3 | 149 | 36% | 38% | +1 |
| Glass: back | 3 | 149 | 36% | 37% | +1 |
| Glass: blue | 3 | 149 | 36% | 36% | -1 |
| Glass: weigh | 5 | 149 | 32% | 30% | -2 |
| Glass: convoy | 4 | 149 | 38% | 35% | -3 |
| Glass: double | 4 | 149 | 38% | 33% | -5 |
| Glass: flare | 3 | 149 | 36% | 32% | -5 |
| Glass: header | 10 | 149 | 38% | 33% | -5 |
| Glass: signal | 4 | 149 | 38% | 30% | -7 |
| Glass: dye | 4 | 149 | 38% | 30% | -7 |
| Glass: mirror+ | 4 | 149 | 38% | 30% | -7 |
| Glass: express | 4 | 149 | 38% | 30% | -8 |
| Glass: lantern | 4 | 149 | 38% | 30% | -8 |
| Glass: safety | 3 | 149 | 36% | 26% | -10 |
