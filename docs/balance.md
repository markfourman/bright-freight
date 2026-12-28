# Balance report

Made by `npm run autoplay`. The auto-player picks the best single step it notices and never plans ahead for the next shot. In the shop it buys what the shop test below found worth most, as often as its “shops sensibly” share says, and otherwise something at random. These are computer players, not people, so treat them as a starting point.

Normal targets: 120, 180, 200, 600, 700, 850, 1700, 2000, 2500, 3900, 4700, 5700, 6900, 8200, 10000

Relaxed targets: 70, 110, 120, 300, 350, 430, 750, 900, 1150, 1600, 1900, 2300, 2700, 3100, 3500

## Normal, a new player's first run

160 runs each.

| Player | Share of moves noticed | Shops sensibly | Beats order 1 | Beats the 1st boss | 2nd boss | 3rd boss | 4th boss | Beats the Director |
|---|--:|--:|--:|--:|--:|--:|--:|--:|
| newcomer | 3% | 0% | 41% | 7% | 2% | 0% | 0% | 0% |
| beginner | 6% | 25% | 79% | 29% | 7% | 2% | 0% | 0% |
| casual | 12% | 50% | 98% | 85% | 49% | 26% | 8% | 0% |
| careful | 50% | 75% | 100% | 99% | 97% | 91% | 78% | 44% |
| sharp | 100% | 100% | 100% | 99% | 98% | 96% | 88% | 57% |

How often each order is beaten by those who reach it, and the middle score there:

| Order | Target | newcomer | beginner | casual | careful | sharp |
|---|--:|--:|--:|--:|--:|--:|
| 1 | 120 | 41% (90) | 79% (140) | 98% (180) | 100% (240) | 100% (240) |
| 2 | 180 | 32% (130) | 71% (210) | 96% (270) | 100% (370) | 100% (480) |
| 3 | 200 | 52% (200) | 52% (200) | 90% (300) | 99% (580) | 99% (670) |
| 4 | 600 | 55% (700) | 62% (682) | 88% (850) | 100% (1170) | 100% (1470) |
| 5 | 700 | 50% (650) | 66% (745) | 83% (1040) | 99% (1540) | 99% (1820) |
| 6 | 850 | 100% (1127) | 58% (966) | 80% (1073) | 99% (1667) | 100% (1675) |
| 7 | 1700 | 67% (2011) | 73% (2134) | 91% (2370) | 99% (2990) | 100% (3612) |
| 8 | 2000 | 50% (1776) | 88% (2780) | 76% (2509) | 99% (3252) | 100% (3512) |
| 9 | 2500 | 0% (1806) | 43% (2408) | 76% (3068) | 95% (4050) | 98% (3815) |
| 10 | 3900 | none | 100% (4912) | 79% (4651) | 99% (5983) | 99% (6380) |
| 11 | 4700 | none | 33% (4668) | 67% (5742) | 97% (7448) | 95% (7872) |
| 12 | 5700 | none | 0% (2346) | 55% (5706) | 91% (7960) | 97% (8018) |
| 13 | 6900 | none | none | 67% (7524) | 95% (9102) | 96% (9964) |
| 14 | 8200 | none | none | 38% (7777) | 87% (11508) | 93% (11976) |
| 15 | 10000 | none | none | 0% (4620) | 67% (10772) | 72% (11215) |

## Normal, everything opened

160 runs each.

| Player | Share of moves noticed | Shops sensibly | Beats order 1 | Beats the 1st boss | 2nd boss | 3rd boss | 4th boss | Beats the Director |
|---|--:|--:|--:|--:|--:|--:|--:|--:|
| newcomer | 3% | 0% | 79% | 37% | 12% | 3% | 0% | 0% |
| beginner | 6% | 25% | 93% | 74% | 38% | 13% | 3% | 0% |
| casual | 12% | 50% | 100% | 98% | 75% | 46% | 17% | 3% |
| careful | 50% | 75% | 100% | 99% | 98% | 95% | 83% | 52% |
| sharp | 100% | 100% | 100% | 100% | 100% | 99% | 98% | 75% |

How often each order is beaten by those who reach it, and the middle score there:

| Order | Target | newcomer | beginner | casual | careful | sharp |
|---|--:|--:|--:|--:|--:|--:|
| 1 | 120 | 79% (145) | 93% (200) | 100% (270) | 100% (420) | 100% (500) |
| 2 | 180 | 69% (213) | 93% (320) | 99% (400) | 100% (660) | 100% (820) |
| 3 | 200 | 68% (272) | 86% (320) | 98% (410) | 99% (828) | 100% (1150) |
| 4 | 600 | 61% (640) | 85% (880) | 94% (1005) | 100% (1490) | 100% (1870) |
| 5 | 700 | 67% (942) | 83% (1122) | 93% (1220) | 100% (1882) | 100% (1992) |
| 6 | 850 | 79% (1069) | 72% (1145) | 88% (1267) | 99% (1685) | 100% (2037) |
| 7 | 1700 | 68% (2096) | 75% (2070) | 95% (2569) | 100% (3290) | 100% (3250) |
| 8 | 2000 | 62% (2547) | 67% (2434) | 79% (2810) | 98% (3740) | 100% (4150) |
| 9 | 2500 | 50% (2348) | 70% (2630) | 81% (3303) | 99% (4786) | 99% (4634) |
| 10 | 3900 | 25% (3802) | 52% (4366) | 88% (5164) | 99% (6120) | 100% (6144) |
| 11 | 4700 | 0% (3858) | 82% (6132) | 66% (5506) | 96% (7374) | 99% (7426) |
| 12 | 5700 | none | 56% (6092) | 64% (6194) | 91% (7778) | 99% (8331) |
| 13 | 6900 | none | 20% (6566) | 74% (7846) | 96% (9180) | 97% (9628) |
| 14 | 8200 | none | 0% (2675) | 65% (9006) | 91% (11529) | 93% (11570) |
| 15 | 10000 | none | none | 38% (8690) | 72% (11400) | 86% (12840) |

## Relaxed, a new player's first run

160 runs each.

| Player | Share of moves noticed | Shops sensibly | Beats order 1 | Beats the 1st boss | 2nd boss | 3rd boss | 4th boss | Beats the Director |
|---|--:|--:|--:|--:|--:|--:|--:|--:|
| newcomer | 3% | 0% | 64% | 21% | 9% | 6% | 3% | 0% |
| beginner | 6% | 25% | 94% | 64% | 32% | 19% | 13% | 2% |
| casual | 12% | 50% | 100% | 91% | 76% | 66% | 56% | 39% |
| careful | 50% | 75% | 100% | 100% | 99% | 99% | 99% | 89% |
| sharp | 100% | 100% | 100% | 100% | 100% | 99% | 99% | 95% |

How often each order is beaten by those who reach it, and the middle score there:

| Order | Target | newcomer | beginner | casual | careful | sharp |
|---|--:|--:|--:|--:|--:|--:|
| 1 | 70 | 64% (80) | 94% (100) | 100% (140) | 100% (200) | 100% (240) |
| 2 | 110 | 62% (120) | 89% (150) | 98% (216) | 100% (330) | 100% (400) |
| 3 | 120 | 52% (128) | 77% (160) | 92% (240) | 100% (480) | 100% (610) |
| 4 | 300 | 58% (370) | 82% (410) | 98% (528) | 100% (1010) | 100% (1260) |
| 5 | 350 | 84% (738) | 70% (450) | 91% (723) | 100% (1250) | 100% (1628) |
| 6 | 430 | 94% (913) | 86% (670) | 94% (780) | 99% (1201) | 100% (1450) |
| 7 | 750 | 87% (870) | 88% (1059) | 98% (1340) | 100% (2448) | 100% (3344) |
| 8 | 900 | 77% (1240) | 84% (1290) | 95% (1628) | 100% (2240) | 100% (2862) |
| 9 | 1150 | 90% (1280) | 82% (1642) | 93% (1825) | 99% (2975) | 99% (2912) |
| 10 | 1600 | 78% (1931) | 97% (2114) | 99% (2436) | 100% (4437) | 100% (5184) |
| 11 | 1900 | 86% (2268) | 93% (2738) | 90% (3068) | 100% (4578) | 100% (5064) |
| 12 | 2300 | 67% (2338) | 75% (2632) | 96% (3128) | 100% (4498) | 100% (4038) |
| 13 | 2700 | 75% (3360) | 67% (2944) | 97% (3786) | 99% (5828) | 100% (7250) |
| 14 | 3100 | 67% (3528) | 57% (3602) | 97% (4536) | 98% (5596) | 99% (6780) |
| 15 | 3500 | 0% (2292) | 38% (2514) | 75% (4216) | 93% (4988) | 97% (5614) |

A won run takes 26 shots in the middle case.

## A player's runs one after another: Relaxed

80 made-up players each. They start with nothing, keep the distance, lamp parts and engines, and stop once they beat the Director.

| Player | 1st boss beaten in the first run | Within 3 runs | Director beaten within 5 runs | 10 runs | 20 runs | 30 runs |
|---|--:|--:|--:|--:|--:|--:|
| newcomer | 8% | 35% | 1% | 3% | 5% | 6% |
| beginner | 56% | 86% | 16% | 40% | 71% | 86% |
| casual | 90% | 100% | 89% | 100% | 100% | 100% |
| careful | 100% | 100% | 100% | 100% | 100% | 100% |
| sharp | 100% | 100% | 100% | 100% | 100% | 100% |

## A player's runs one after another: Normal

80 made-up players each. They start with nothing, keep the distance, lamp parts and engines, and stop once they beat the Director.

| Player | 1st boss beaten in the first run | Within 3 runs | Director beaten within 5 runs | 10 runs | 20 runs | 30 runs |
|---|--:|--:|--:|--:|--:|--:|
| newcomer | 1% | 11% | 0% | 0% | 0% | 0% |
| beginner | 33% | 60% | 0% | 1% | 1% | 1% |
| casual | 74% | 99% | 9% | 20% | 38% | 44% |
| careful | 100% | 100% | 99% | 100% | 100% | 100% |
| sharp | 100% | 100% | 100% | 100% | 100% | 100% |

Out of 19 things that distance opens, a casual player has opened 0.9 after 1, 3.3 after 3, 4.9 after 5, 8.3 after 10, 10.8 after 15 runs.

## Areas and bosses

Casual, careful and sharp players, everything opened. Compare the areas of one leg with each other; later legs are met by stronger decks.

| Leg | Area | Ordinary orders played | Beaten |
|---|--:|--:|--:|
| 1 | warehouse | 510 | 100% |
| 1 | timber | 450 | 100% |
| 2 | yard | 378 | 99% |
| 2 | harbour | 386 | 98% |
| 3 | forge | 342 | 98% |
| 3 | pass | 339 | 97% |
| 4 | quarry | 309 | 97% |
| 4 | tunnel | 292 | 97% |
| 5 | tower | 484 | 94% |

| Boss | Fights | Beaten |
|---|--:|--:|
| pallet | 161 | 99% |
| spike | 172 | 97% |
| pinch | 234 | 94% |
| cerberus | 199 | 97% |
| ymir | 205 | 93% |
| director | 268 | 78% |
| swipes | 229 | 99% |
| brick | 181 | 95% |
| midnight | 163 | 88% |
| ray | 188 | 100% |
| oak | 139 | 100% |
| griffin | 45 | 93% |
| stormbird | 100 | 90% |
| undertow | 92 | 100% |
| wyrm | 89 | 88% |
| bison | 98 | 94% |
| golem | 85 | 91% |
| creeper | 72 | 83% |
| watcher | 69 | 80% |

| Way at the fork | Orders | Beaten |
|---|--:|--:|
| beast | 650 | 90% |
| work | 461 | 96% |
| event | 458 | 97% |

## Engines, lamp parts and what has been opened

Careful players, 80 runs for each row, give or take about 10 points.

|  | Beats the 1st boss | Beats the 3rd boss | Wins |
|---|--:|--:|--:|
| Engine: old | 99% | 98% | 40% |
| Engine: paint | 98% | 91% | 54% |
| Engine: echo | 100% | 91% | 44% |
| Engine: convoy | 100% | 93% | 30% |
| Engine: beacon | 100% | 94% | 39% |
| Engine: rocket | 100% | 91% | 29% |
| Part: none | 99% | 98% | 40% |
| Part: ram | 100% | 94% | 41% |
| Part: key | 100% | 90% | 50% |
| Part: fog | 98% | 90% | 48% |
| Part: heat | 99% | 96% | 46% |
| Part: twin | 100% | 98% | 45% |
| Part: arm | 100% | 91% | 50% |
| Part: ghost | 100% | 96% | 45% |
| Part: hook | 100% | 94% | 48% |
| Opened: 0 of 19 | 99% | 91% | 43% |
| Opened: 4 of 19 | 100% | 95% | 51% |
| Opened: 8 of 19 | 100% | 94% | 40% |
| Opened: 19 of 19 | 99% | 98% | 40% |

## The Timetable

Everything opened, 80 runs for each row.

| Level | Casual wins | Careful wins | Sharp wins |
|---|--:|--:|--:|
| 0 | 1% | 41% | 61% |
| 1 | 0% | 35% | 56% |
| 2 | 0% | 35% | 56% |
| 3 | 0% | 35% | 48% |
| 4 | 0% | 33% | 54% |
| 5 | 0% | 25% | 55% |
| 6 | 0% | 6% | 21% |

## Crowding

Casual players, nothing opened. How often, when the third shot of an order begins, the light’s path has one square or none where glass can go.

| Order | Third shots | Counting empty squares only | Counting old glass that can be replaced |
|---|--:|--:|--:|
| 1 | 40 | 5% | 0% |
| 2 | 87 | 3% | 0% |
| 3 | 167 | 12% | 4% |
| 4 | 113 | 4% | 0% |
| 5 | 110 | 2% | 1% |
| 6 | 75 | 5% | 3% |
| 7 | 54 | 4% | 0% |
| 8 | 50 | 4% | 0% |
| 9 | 44 | 0% | 0% |

## Building once, then only firing

Casual players, nothing opened. The same boards are finished in two ways: building before every shot, or building before the first shot and then only firing. Lit crates ship out after each shot and new ones arrive elsewhere, so glass that is never moved soon lights nothing.

| Order | Normal: keeps building | Normal: builds once | Relaxed: keeps building | Relaxed: builds once |
|---|--:|--:|--:|--:|
| 1 | 98% | 52% | 100% | 68% |
| 2 | 96% | 41% | 96% | 69% |
| 3 | 75% | 9% | 90% | 11% |
| 4 | 81% | 26% | 97% | 50% |
| 5 | 63% | 20% | 86% | 36% |
| 6 | 72% | 19% | 94% | 32% |
| 7 | 86% | 38% | 91% | 54% |
| 8 | 67% | 31% | 87% | 35% |
| 9 | 71% | 21% | 88% | 44% |
| 10 | too few | too few | 96% | 71% |
| 11 | too few | too few | 89% | 45% |
| 12 | too few | too few | 86% | 45% |
| 13 | too few | too few | 91% | 59% |
| 14 | too few | too few | 88% | 47% |
| 15 | too few | too few | 67% | 13% |

## Shop: is it worth the price?

Each of 80 runs (careful player who shops at random, everything opened) is played twice on the same boards. After order 6, one copy is given the item and the other its price in coins. Only runs that got that far are counted. The difference is in points of win rate, give or take about 10. The auto-player doesn’t plan around what it owns, so pieces that need a plan do better for people.

| Item | Price | Pairs | Wins with the coins | Wins with the item | Difference |
|---|--:|--:|--:|--:|--:|
| Permit: mystery | 10 | 77 | 34% | 57% | +23 |
| Permit: overtime | 13 | 77 | 34% | 56% | +22 |
| Permit: boiler | 20 | 77 | 60% | 82% | +22 |
| Permit: trophy | 6 | 77 | 29% | 49% | +21 |
| Permit: night | 6 | 77 | 29% | 48% | +19 |
| Permit: spectrum | 6 | 77 | 29% | 45% | +17 |
| Permit: heavy | 16 | 77 | 38% | 49% | +12 |
| Permit: light | 5 | 77 | 32% | 42% | +9 |
| Permit: split | 6 | 77 | 29% | 38% | +9 |
| Permit: crew | 18 | 77 | 36% | 45% | +9 |
| Permit: thin | 6 | 77 | 29% | 36% | +8 |
| Permit: glazier | 15 | 77 | 36% | 44% | +8 |
| Permit: ticket | 14 | 77 | 30% | 36% | +6 |
| Permit: customs | 5 | 77 | 32% | 38% | +5 |
| Permit: backhaul | 4 | 77 | 35% | 40% | +5 |
| Permit: round | 6 | 77 | 29% | 34% | +5 |
| Permit: bulk | 7 | 77 | 35% | 38% | +3 |
| Permit: returns | 5 | 77 | 32% | 35% | +3 |
| Permit: jit | 7 | 77 | 35% | 35% | +0 |
| Permit: ftl | 4 | 77 | 35% | 32% | -3 |
| Permit: fragile | 7 | 77 | 35% | 31% | -4 |
| Permit: savings | 4 | 77 | 35% | 29% | -6 |
| Permit: wrap | 8 | 77 | 36% | 29% | -8 |

| Item | Price | Pairs | Wins with the coins | Wins with the item | Difference |
|---|--:|--:|--:|--:|--:|
| Glass: prism | 6 | 77 | 29% | 49% | +21 |
| Glass: mirror+ | 4 | 77 | 35% | 44% | +9 |
| Glass: splitter | 4 | 77 | 35% | 42% | +6 |
| Glass: express+ | 6 | 77 | 29% | 34% | +5 |
| Glass: blue | 3 | 77 | 36% | 40% | +4 |
| Glass: cross | 4 | 77 | 35% | 38% | +3 |
| Glass: dye | 4 | 77 | 35% | 35% | +0 |
| Glass: flare | 3 | 77 | 36% | 35% | -1 |
| Glass: green | 3 | 77 | 36% | 34% | -3 |
| Glass: back | 3 | 77 | 36% | 34% | -3 |
| Glass: red | 3 | 77 | 36% | 32% | -4 |
| Glass: header | 10 | 77 | 34% | 30% | -4 |
| Glass: mirror | 2 | 77 | 38% | 32% | -5 |
| Glass: express | 4 | 77 | 35% | 30% | -5 |
| Glass: safety | 3 | 77 | 36% | 31% | -5 |
| Glass: weigh | 5 | 77 | 32% | 27% | -5 |
| Glass: lantern | 4 | 77 | 35% | 30% | -5 |
| Glass: double | 4 | 77 | 35% | 27% | -8 |
| Glass: convoy | 4 | 77 | 35% | 25% | -10 |
| Glass: signal | 4 | 77 | 35% | 25% | -10 |
