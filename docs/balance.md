# Balance report

Made by `npm run autoplay`. The auto-player picks the best single step it notices and never plans ahead for the next shot. In the shop it buys what the shop test below found worth most, as often as its “shops sensibly” share says, and otherwise something at random. These are computer players, not people, so treat them as a starting point.

Normal targets: 80, 130, 140, 330, 440, 680, 1000, 1400, 2100, 2700, 3500, 4900, 5300, 6500, 8200

Relaxed targets: 60, 100, 110, 220, 280, 380, 560, 750, 1050, 1300, 1600, 2100, 2400, 2800, 3200

## Normal, a new player's first run

400 runs each.

| Player | Share of moves noticed | Shops sensibly | Beats order 1 | Beats the 1st boss | 2nd boss | 3rd boss | 4th boss | Beats the Director |
|---|--:|--:|--:|--:|--:|--:|--:|--:|
| newcomer | 3% | 0% | 56% | 8% | 1% | 1% | 0% | 0% |
| beginner | 6% | 25% | 89% | 46% | 22% | 7% | 1% | 0% |
| casual | 12% | 50% | 99% | 84% | 69% | 49% | 26% | 4% |
| careful | 50% | 75% | 100% | 100% | 100% | 99% | 97% | 78% |
| sharp | 100% | 100% | 100% | 100% | 100% | 100% | 100% | 97% |

How often each order is beaten by those who reach it, and the middle score there:

| Order | Target | newcomer | beginner | casual | careful | sharp |
|---|--:|--:|--:|--:|--:|--:|
| 1 | 80 | 56% (80) | 89% (100) | 99% (120) | 100% (160) | 100% (180) |
| 2 | 130 | 43% (100) | 82% (160) | 95% (200) | 100% (270) | 100% (300) |
| 3 | 140 | 34% (100) | 63% (160) | 89% (208) | 100% (330) | 100% (370) |
| 4 | 330 | 52% (386) | 85% (454) | 98% (660) | 100% (1050) | 100% (1440) |
| 5 | 440 | 47% (454) | 73% (595) | 94% (810) | 100% (1332) | 100% (2030) |
| 6 | 680 | 63% (684) | 76% (870) | 90% (975) | 100% (1890) | 100% (2772) |
| 7 | 1000 | 100% (1662) | 76% (1287) | 96% (1620) | 100% (2934) | 100% (4608) |
| 8 | 1400 | 60% (1428) | 61% (1710) | 86% (2106) | 99% (3520) | 100% (4550) |
| 9 | 2100 | 100% (2635) | 65% (2492) | 85% (2850) | 100% (4288) | 100% (5883) |
| 10 | 2700 | 67% (2934) | 62% (2973) | 90% (3692) | 100% (5814) | 100% (7920) |
| 11 | 3500 | 0% (1100) | 50% (3522) | 83% (4680) | 99% (6270) | 100% (7968) |
| 12 | 4900 | none | 38% (2518) | 71% (5780) | 99% (7428) | 100% (9036) |
| 13 | 5300 | none | 67% (5752) | 81% (6104) | 99% (8473) | 100% (10496) |
| 14 | 6500 | none | 0% (3960) | 57% (7310) | 95% (10314) | 99% (11590) |
| 15 | 8200 | none | none | 29% (5334) | 85% (9977) | 98% (11199) |

## Normal, everything opened

400 runs each.

| Player | Share of moves noticed | Shops sensibly | Beats order 1 | Beats the 1st boss | 2nd boss | 3rd boss | 4th boss | Beats the Director |
|---|--:|--:|--:|--:|--:|--:|--:|--:|
| newcomer | 3% | 0% | 83% | 47% | 18% | 3% | 0% | 0% |
| beginner | 6% | 25% | 98% | 82% | 52% | 19% | 3% | 0% |
| casual | 12% | 50% | 100% | 97% | 87% | 61% | 31% | 6% |
| careful | 50% | 75% | 100% | 100% | 100% | 100% | 93% | 74% |
| sharp | 100% | 100% | 100% | 100% | 100% | 100% | 99% | 94% |

How often each order is beaten by those who reach it, and the middle score there:

| Order | Target | newcomer | beginner | casual | careful | sharp |
|---|--:|--:|--:|--:|--:|--:|
| 1 | 80 | 83% (110) | 98% (150) | 100% (180) | 100% (300) | 100% (360) |
| 2 | 130 | 78% (184) | 94% (230) | 99% (296) | 100% (480) | 100% (660) |
| 3 | 140 | 72% (180) | 90% (240) | 98% (320) | 100% (600) | 100% (784) |
| 4 | 330 | 77% (490) | 93% (540) | 98% (720) | 100% (1450) | 100% (2088) |
| 5 | 440 | 68% (572) | 83% (720) | 97% (968) | 100% (1624) | 100% (2546) |
| 6 | 680 | 73% (796) | 81% (900) | 94% (1100) | 100% (1840) | 100% (2622) |
| 7 | 1000 | 68% (1116) | 84% (1394) | 98% (1749) | 100% (2967) | 100% (3840) |
| 8 | 1400 | 51% (1528) | 71% (1786) | 86% (2236) | 100% (3008) | 100% (4230) |
| 9 | 2100 | 48% (2031) | 63% (2376) | 83% (2781) | 100% (4047) | 100% (4800) |
| 10 | 2700 | 67% (3051) | 68% (3044) | 88% (3840) | 99% (5100) | 100% (6641) |
| 11 | 3500 | 25% (2479) | 40% (3466) | 78% (4847) | 97% (6380) | 100% (7320) |
| 12 | 4900 | 0% (1877) | 48% (4712) | 74% (6192) | 96% (7315) | 99% (8618) |
| 13 | 5300 | none | 90% (7200) | 78% (6448) | 99% (8100) | 100% (9370) |
| 14 | 6500 | none | 44% (5548) | 60% (8010) | 94% (10305) | 98% (10842) |
| 15 | 8200 | none | 0% (3880) | 41% (7372) | 86% (10136) | 96% (11470) |

## Relaxed, a new player's first run

400 runs each.

| Player | Share of moves noticed | Shops sensibly | Beats order 1 | Beats the 1st boss | 2nd boss | 3rd boss | 4th boss | Beats the Director |
|---|--:|--:|--:|--:|--:|--:|--:|--:|
| newcomer | 3% | 0% | 72% | 20% | 6% | 3% | 1% | 0% |
| beginner | 6% | 25% | 94% | 61% | 40% | 28% | 19% | 7% |
| casual | 12% | 50% | 100% | 91% | 84% | 76% | 68% | 46% |
| careful | 50% | 75% | 100% | 100% | 100% | 100% | 100% | 99% |
| sharp | 100% | 100% | 100% | 100% | 100% | 100% | 100% | 100% |

How often each order is beaten by those who reach it, and the middle score there:

| Order | Target | newcomer | beginner | casual | careful | sharp |
|---|--:|--:|--:|--:|--:|--:|
| 1 | 60 | 72% (70) | 94% (80) | 100% (100) | 100% (150) | 100% (180) |
| 2 | 100 | 54% (100) | 89% (140) | 98% (160) | 100% (240) | 100% (280) |
| 3 | 110 | 51% (110) | 73% (140) | 93% (170) | 100% (270) | 100% (350) |
| 4 | 220 | 66% (260) | 93% (350) | 97% (500) | 100% (990) | 100% (1496) |
| 5 | 280 | 63% (350) | 81% (455) | 97% (650) | 100% (1320) | 100% (1980) |
| 6 | 380 | 73% (560) | 88% (544) | 98% (748) | 100% (1785) | 100% (2772) |
| 7 | 560 | 92% (832) | 96% (912) | 99% (1260) | 100% (2856) | 100% (4556) |
| 8 | 750 | 68% (1014) | 85% (1170) | 95% (1530) | 100% (3060) | 100% (4500) |
| 9 | 1050 | 87% (1361) | 86% (1483) | 96% (2051) | 100% (3348) | 100% (5640) |
| 10 | 1300 | 100% (1626) | 93% (1839) | 100% (3000) | 100% (4830) | 100% (7520) |
| 11 | 1600 | 69% (1756) | 87% (2250) | 96% (3021) | 100% (4914) | 100% (7296) |
| 12 | 2100 | 56% (2226) | 85% (2835) | 95% (3082) | 100% (5577) | 100% (8436) |
| 13 | 2400 | 80% (2544) | 86% (3199) | 97% (3970) | 100% (7050) | 100% (9900) |
| 14 | 2800 | 25% (2136) | 77% (3910) | 91% (4578) | 100% (7015) | 100% (9696) |
| 15 | 3200 | 100% (3374) | 57% (3328) | 77% (3885) | 100% (5300) | 100% (5925) |

A won run takes 20 shots in the middle case.

## A player's runs one after another: Relaxed

100 made-up players each. They start with nothing, keep the distance, lamp parts and engines, and stop once they beat the Director.

| Player | 1st boss beaten in the first run | Within 3 runs | Director beaten within 5 runs | 10 runs | 20 runs | 30 runs |
|---|--:|--:|--:|--:|--:|--:|
| newcomer | 23% | 48% | 1% | 3% | 5% | 7% |
| beginner | 61% | 94% | 26% | 47% | 72% | 86% |
| casual | 91% | 100% | 100% | 100% | 100% | 100% |
| careful | 100% | 100% | 100% | 100% | 100% | 100% |
| sharp | 100% | 100% | 100% | 100% | 100% | 100% |

## A player's runs one after another: Normal

100 made-up players each. They start with nothing, keep the distance, lamp parts and engines, and stop once they beat the Director.

| Player | 1st boss beaten in the first run | Within 3 runs | Director beaten within 5 runs | 10 runs | 20 runs | 30 runs |
|---|--:|--:|--:|--:|--:|--:|
| newcomer | 7% | 20% | 0% | 0% | 0% | 0% |
| beginner | 43% | 82% | 0% | 1% | 2% | 2% |
| casual | 77% | 99% | 32% | 52% | 82% | 86% |
| careful | 100% | 100% | 100% | 100% | 100% | 100% |
| sharp | 100% | 100% | 100% | 100% | 100% | 100% |

Out of 19 things that distance opens, a casual player has opened 1.2 after 1, 3.7 after 3, 5.4 after 5, 9.4 after 10, 12.3 after 15 runs.

## Areas and bosses

Casual, careful and sharp players, everything opened. Compare the areas of one leg with each other; later legs are met by stronger decks.

| Leg | Area | Ordinary orders played | Beaten |
|---|--:|--:|--:|
| 1 | warehouse | 1213 | 100% |
| 1 | timber | 1185 | 100% |
| 2 | yard | 896 | 100% |
| 2 | harbour | 1003 | 99% |
| 3 | forge | 918 | 99% |
| 3 | pass | 917 | 99% |
| 4 | quarry | 900 | 97% |
| 4 | tunnel | 763 | 96% |
| 5 | tower | 1396 | 96% |

| Boss | Fights | Beaten |
|---|--:|--:|
| pallet | 372 | 99% |
| spike | 439 | 98% |
| pinch | 601 | 98% |
| cerberus | 557 | 96% |
| ymir | 536 | 96% |
| director | 794 | 88% |
| swipes | 592 | 99% |
| brick | 520 | 93% |
| midnight | 432 | 95% |
| ray | 428 | 100% |
| oak | 363 | 100% |
| griffin | 117 | 99% |
| stormbird | 293 | 98% |
| undertow | 221 | 97% |
| wyrm | 236 | 95% |
| bison | 217 | 91% |
| golem | 202 | 95% |
| creeper | 191 | 88% |
| watcher | 196 | 81% |

| Way at the fork | Orders | Beaten |
|---|--:|--:|
| beast | 1673 | 93% |
| work | 1246 | 98% |
| event | 1275 | 97% |

## Engines, lamp parts and what has been opened

Careful players, 150 runs for each row, give or take about 7 points.

|  | Beats the 1st boss | Beats the 3rd boss | Wins |
|---|--:|--:|--:|
| Engine: old | 100% | 99% | 70% |
| Engine: paint | 100% | 97% | 77% |
| Engine: echo | 99% | 97% | 75% |
| Engine: convoy | 100% | 97% | 68% |
| Engine: beacon | 100% | 97% | 67% |
| Engine: rocket | 100% | 98% | 67% |
| Part: none | 100% | 99% | 70% |
| Part: ram | 99% | 98% | 75% |
| Part: key | 99% | 99% | 67% |
| Part: fog | 99% | 96% | 69% |
| Part: heat | 100% | 97% | 73% |
| Part: twin | 100% | 100% | 79% |
| Part: arm | 100% | 99% | 68% |
| Part: ghost | 100% | 99% | 77% |
| Part: hook | 100% | 99% | 77% |
| Opened: 0 of 19 | 99% | 99% | 75% |
| Opened: 4 of 19 | 100% | 100% | 83% |
| Opened: 8 of 19 | 100% | 100% | 78% |
| Opened: 19 of 19 | 100% | 99% | 70% |

## The Timetable

Everything opened, 150 runs for each row.

| Level | Casual wins | Careful wins | Sharp wins |
|---|--:|--:|--:|
| 0 | 4% | 75% | 97% |
| 1 | 1% | 52% | 92% |
| 2 | 1% | 54% | 91% |
| 3 | 1% | 58% | 85% |
| 4 | 2% | 61% | 88% |
| 5 | 2% | 52% | 83% |
| 6 | 0% | 24% | 55% |

## Crowding

Casual players, nothing opened. How often, when the third shot of an order begins, the light’s path has one square or none where glass can go.

| Order | Third shots | Counting empty squares only | Counting old glass that can be replaced |
|---|--:|--:|--:|
| 1 | 89 | 10% | 0% |
| 2 | 229 | 6% | 0% |
| 3 | 351 | 25% | 4% |
| 4 | 215 | 6% | 1% |
| 5 | 266 | 9% | 2% |
| 6 | 236 | 11% | 4% |
| 7 | 151 | 5% | 1% |
| 8 | 179 | 9% | 1% |
| 9 | 155 | 5% | 0% |

## Building once, then only firing

Casual players, nothing opened. The same boards are finished in two ways: building before every shot, or building before the first shot and then only firing. Lit crates ship out after each shot and new ones arrive elsewhere, so glass that is never moved soon lights nothing.

| Order | Normal: keeps building | Normal: builds once | Relaxed: keeps building | Relaxed: builds once |
|---|--:|--:|--:|--:|
| 1 | 99% | 39% | 100% | 50% |
| 2 | 94% | 33% | 96% | 46% |
| 3 | 80% | 32% | 87% | 44% |
| 4 | 87% | 36% | 95% | 59% |
| 5 | 76% | 34% | 91% | 50% |
| 6 | 77% | 31% | 92% | 52% |
| 7 | 87% | 40% | 96% | 64% |
| 8 | 74% | 32% | 85% | 49% |
| 9 | 69% | 23% | 91% | 65% |
| 10 | 78% | 35% | 95% | 67% |
| 11 | 66% | 25% | 92% | 59% |
| 12 | 60% | 17% | 87% | 49% |
| 13 | 57% | 14% | 97% | 49% |
| 14 | too few | too few | 87% | 36% |
| 15 | too few | too few | 63% | 13% |

## Shop: is it worth the price?

Each of 150 runs (careful player who shops at random, everything opened) is played twice on the same boards. After order 6, one copy is given the item and the other its price in coins. Only runs that got that far are counted. The difference is in points of win rate, give or take about 7. The auto-player doesn’t plan around what it owns, so pieces that need a plan do better for people.

| Item | Price | Pairs | Wins with the coins | Wins with the item | Difference |
|---|--:|--:|--:|--:|--:|
| Permit: overtime | 13 | 149 | 40% | 56% | +17 |
| Permit: trophy | 6 | 149 | 38% | 52% | +14 |
| Permit: wrap | 8 | 149 | 37% | 47% | +10 |
| Permit: mystery | 10 | 149 | 34% | 44% | +10 |
| Permit: spectrum | 6 | 149 | 38% | 44% | +7 |
| Permit: night | 6 | 149 | 38% | 43% | +5 |
| Permit: bulk | 7 | 149 | 38% | 44% | +5 |
| Permit: jit | 7 | 149 | 38% | 42% | +3 |
| Permit: customs | 5 | 149 | 39% | 42% | +3 |
| Permit: returns | 5 | 149 | 39% | 42% | +3 |
| Permit: round | 6 | 149 | 38% | 40% | +3 |
| Permit: fragile | 7 | 149 | 38% | 40% | +1 |
| Permit: light | 5 | 149 | 39% | 39% | +0 |
| Permit: split | 6 | 149 | 38% | 38% | +0 |
| Permit: savings | 4 | 149 | 42% | 42% | -1 |
| Permit: backhaul | 4 | 149 | 42% | 39% | -3 |
| Permit: thin | 6 | 149 | 38% | 32% | -5 |
| Permit: ftl | 4 | 149 | 42% | 34% | -9 |

| Item | Price | Pairs | Wins with the coins | Wins with the item | Difference |
|---|--:|--:|--:|--:|--:|
| Glass: prism | 6 | 149 | 38% | 42% | +4 |
| Glass: mirror | 2 | 149 | 36% | 37% | +1 |
| Glass: mirror+ | 4 | 149 | 42% | 42% | -1 |
| Glass: express+ | 6 | 149 | 38% | 37% | -1 |
| Glass: red | 3 | 149 | 38% | 35% | -3 |
| Glass: blue | 3 | 149 | 38% | 35% | -3 |
| Glass: flare | 3 | 149 | 38% | 35% | -3 |
| Glass: splitter | 4 | 149 | 42% | 38% | -5 |
| Glass: green | 3 | 149 | 38% | 33% | -5 |
| Glass: express | 4 | 149 | 42% | 37% | -5 |
| Glass: double | 4 | 149 | 42% | 38% | -5 |
| Glass: back | 3 | 149 | 38% | 33% | -5 |
| Glass: safety | 3 | 149 | 38% | 33% | -5 |
| Glass: lantern | 4 | 149 | 42% | 37% | -5 |
| Glass: convoy | 4 | 149 | 42% | 34% | -8 |
| Glass: dye | 4 | 149 | 42% | 34% | -8 |
| Glass: cross | 4 | 149 | 42% | 33% | -9 |
| Glass: weigh | 5 | 149 | 39% | 30% | -9 |
| Glass: signal | 4 | 149 | 42% | 28% | -14 |
