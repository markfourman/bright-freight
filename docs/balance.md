# Balance report

Made by `npm run autoplay`. The auto-player picks the best single step it notices and never plans ahead for the next shot. In the shop it buys what the shop test below found worth most, as often as its “shops sensibly” share says, and otherwise something at random. These are computer players, not people, so treat them as a starting point.

Normal targets: 120, 180, 200, 600, 700, 850, 1700, 2000, 2500, 3900, 4700, 5700, 6900, 8200, 10000

Relaxed targets: 70, 110, 120, 300, 350, 430, 750, 900, 1150, 1600, 1900, 2300, 2700, 3100, 3500

## Normal, a new player's first run

160 runs each.

| Player | Share of moves noticed | Shops sensibly | Beats order 1 | Beats the 1st boss | 2nd boss | 3rd boss | 4th boss | Beats the Director |
|---|--:|--:|--:|--:|--:|--:|--:|--:|
| newcomer | 3% | 0% | 39% | 4% | 1% | 0% | 0% | 0% |
| beginner | 6% | 25% | 78% | 28% | 8% | 3% | 1% | 0% |
| casual | 12% | 50% | 98% | 77% | 56% | 38% | 14% | 0% |
| careful | 50% | 75% | 100% | 100% | 97% | 94% | 78% | 43% |
| sharp | 100% | 100% | 100% | 99% | 98% | 96% | 88% | 59% |

How often each order is beaten by those who reach it, and the middle score there:

| Order | Target | newcomer | beginner | casual | careful | sharp |
|---|--:|--:|--:|--:|--:|--:|
| 1 | 120 | 39% (90) | 78% (140) | 98% (180) | 100% (240) | 100% (240) |
| 2 | 180 | 37% (120) | 70% (220) | 96% (270) | 100% (360) | 100% (480) |
| 3 | 200 | 30% (120) | 50% (190) | 82% (292) | 100% (580) | 99% (670) |
| 4 | 600 | 43% (510) | 64% (660) | 90% (930) | 100% (1254) | 100% (1440) |
| 5 | 700 | 67% (862) | 64% (843) | 90% (1096) | 99% (1520) | 99% (1820) |
| 6 | 850 | 100% (1127) | 67% (1080) | 89% (1139) | 98% (1625) | 100% (1690) |
| 7 | 1700 | 50% (1672) | 75% (1976) | 89% (2358) | 99% (3036) | 100% (3616) |
| 8 | 2000 | 0% (1304) | 67% (2478) | 87% (2870) | 98% (3375) | 100% (3528) |
| 9 | 2500 | none | 83% (2998) | 88% (3182) | 99% (4154) | 98% (3815) |
| 10 | 3900 | none | 60% (4342) | 79% (5074) | 99% (5950) | 99% (6306) |
| 11 | 4700 | none | 67% (6000) | 75% (5580) | 93% (6990) | 95% (7986) |
| 12 | 5700 | none | 100% (6384) | 61% (5894) | 91% (7600) | 96% (7794) |
| 13 | 6900 | none | 0% (3269) | 59% (7020) | 94% (9400) | 96% (10097) |
| 14 | 8200 | none | none | 54% (8972) | 86% (10623) | 93% (11976) |
| 15 | 10000 | none | none | 0% (5710) | 68% (11380) | 75% (11314) |

## Normal, everything opened

160 runs each.

| Player | Share of moves noticed | Shops sensibly | Beats order 1 | Beats the 1st boss | 2nd boss | 3rd boss | 4th boss | Beats the Director |
|---|--:|--:|--:|--:|--:|--:|--:|--:|
| newcomer | 3% | 0% | 81% | 37% | 14% | 4% | 0% | 0% |
| beginner | 6% | 25% | 94% | 68% | 31% | 13% | 2% | 0% |
| casual | 12% | 50% | 99% | 96% | 75% | 53% | 18% | 4% |
| careful | 50% | 75% | 100% | 99% | 99% | 98% | 89% | 49% |
| sharp | 100% | 100% | 100% | 100% | 100% | 99% | 98% | 78% |

How often each order is beaten by those who reach it, and the middle score there:

| Order | Target | newcomer | beginner | casual | careful | sharp |
|---|--:|--:|--:|--:|--:|--:|
| 1 | 120 | 81% (140) | 94% (190) | 99% (266) | 100% (420) | 100% (500) |
| 2 | 180 | 68% (213) | 93% (300) | 100% (416) | 100% (702) | 100% (820) |
| 3 | 200 | 67% (252) | 78% (280) | 97% (400) | 99% (820) | 100% (1150) |
| 4 | 600 | 63% (690) | 83% (864) | 93% (1027) | 100% (1500) | 100% (1870) |
| 5 | 700 | 76% (1078) | 77% (950) | 92% (1190) | 100% (1752) | 100% (1995) |
| 6 | 850 | 79% (1127) | 71% (1220) | 92% (1290) | 99% (1745) | 100% (2020) |
| 7 | 1700 | 73% (2114) | 78% (2142) | 92% (2340) | 100% (3255) | 100% (3220) |
| 8 | 2000 | 63% (2435) | 68% (2432) | 85% (2772) | 99% (3498) | 100% (4150) |
| 9 | 2500 | 70% (2796) | 77% (2826) | 90% (3266) | 99% (4450) | 99% (4634) |
| 10 | 3900 | 29% (3368) | 65% (4076) | 82% (5220) | 99% (6200) | 100% (6235) |
| 11 | 4700 | 50% (3030) | 31% (4524) | 67% (5606) | 97% (7625) | 99% (7426) |
| 12 | 5700 | 0% (1850) | 75% (6580) | 60% (6852) | 95% (7911) | 99% (8130) |
| 13 | 6900 | none | 67% (7367) | 68% (7948) | 95% (10080) | 97% (9693) |
| 14 | 8200 | none | 50% (8113) | 84% (10688) | 88% (11430) | 94% (11618) |
| 15 | 10000 | none | 0% (5056) | 38% (8036) | 66% (11273) | 87% (13060) |

## Relaxed, a new player's first run

160 runs each.

| Player | Share of moves noticed | Shops sensibly | Beats order 1 | Beats the 1st boss | 2nd boss | 3rd boss | 4th boss | Beats the Director |
|---|--:|--:|--:|--:|--:|--:|--:|--:|
| newcomer | 3% | 0% | 63% | 13% | 6% | 4% | 1% | 0% |
| beginner | 6% | 25% | 94% | 56% | 25% | 16% | 8% | 2% |
| casual | 12% | 50% | 100% | 93% | 83% | 76% | 62% | 38% |
| careful | 50% | 75% | 100% | 99% | 99% | 99% | 98% | 89% |
| sharp | 100% | 100% | 100% | 100% | 100% | 99% | 99% | 95% |

How often each order is beaten by those who reach it, and the middle score there:

| Order | Target | newcomer | beginner | casual | careful | sharp |
|---|--:|--:|--:|--:|--:|--:|
| 1 | 70 | 63% (80) | 94% (100) | 100% (120) | 100% (200) | 100% (240) |
| 2 | 110 | 59% (120) | 87% (160) | 99% (200) | 100% (320) | 100% (400) |
| 3 | 120 | 35% (80) | 68% (150) | 94% (240) | 99% (480) | 100% (610) |
| 4 | 300 | 71% (376) | 81% (470) | 99% (540) | 100% (910) | 100% (1260) |
| 5 | 350 | 67% (560) | 68% (550) | 95% (715) | 100% (1176) | 100% (1628) |
| 6 | 430 | 90% (917) | 82% (631) | 94% (835) | 99% (1183) | 100% (1455) |
| 7 | 750 | 89% (962) | 90% (1040) | 99% (1334) | 100% (2310) | 100% (3344) |
| 8 | 900 | 88% (1242) | 81% (1152) | 95% (1505) | 100% (2275) | 100% (2862) |
| 9 | 1150 | 86% (1280) | 86% (1541) | 98% (1901) | 100% (2535) | 99% (2912) |
| 10 | 1600 | 100% (2325) | 92% (2380) | 98% (2603) | 100% (3780) | 100% (5184) |
| 11 | 1900 | 50% (1957) | 74% (2602) | 88% (3136) | 100% (4370) | 100% (5096) |
| 12 | 2300 | 33% (1764) | 76% (2504) | 94% (3227) | 99% (4218) | 100% (4174) |
| 13 | 2700 | 100% (3482) | 85% (3480) | 96% (3570) | 100% (5382) | 100% (7372) |
| 14 | 3100 | 100% (4612) | 64% (3315) | 92% (4984) | 99% (5980) | 99% (6704) |
| 15 | 3500 | 0% (2248) | 43% (3285) | 70% (4050) | 92% (5875) | 97% (5590) |

A won run takes 26 shots in the middle case.

## A player's runs one after another: Relaxed

80 made-up players each. They start with nothing, keep the distance, lamp parts and engines, and stop once they beat the Director.

| Player | 1st boss beaten in the first run | Within 3 runs | Director beaten within 5 runs | 10 runs | 20 runs | 30 runs |
|---|--:|--:|--:|--:|--:|--:|
| newcomer | 16% | 45% | 0% | 0% | 3% | 4% |
| beginner | 51% | 95% | 25% | 40% | 66% | 81% |
| casual | 90% | 100% | 89% | 99% | 100% | 100% |
| careful | 100% | 100% | 100% | 100% | 100% | 100% |
| sharp | 100% | 100% | 100% | 100% | 100% | 100% |

## A player's runs one after another: Normal

80 made-up players each. They start with nothing, keep the distance, lamp parts and engines, and stop once they beat the Director.

| Player | 1st boss beaten in the first run | Within 3 runs | Director beaten within 5 runs | 10 runs | 20 runs | 30 runs |
|---|--:|--:|--:|--:|--:|--:|
| newcomer | 4% | 13% | 0% | 0% | 0% | 0% |
| beginner | 26% | 66% | 0% | 0% | 0% | 1% |
| casual | 69% | 99% | 14% | 28% | 53% | 68% |
| careful | 100% | 100% | 98% | 100% | 100% | 100% |
| sharp | 100% | 100% | 100% | 100% | 100% | 100% |

Out of 19 things that distance opens, a casual player has opened 0.9 after 1, 3.1 after 3, 4.8 after 5, 8.2 after 10, 10.9 after 15 runs.

## Areas and bosses

Casual, careful and sharp players, everything opened. Compare the areas of one leg with each other; later legs are met by stronger decks.

| Leg | Area | Ordinary orders played | Beaten |
|---|--:|--:|--:|
| 1 | warehouse | 509 | 100% |
| 1 | timber | 449 | 100% |
| 2 | yard | 366 | 99% |
| 2 | harbour | 397 | 97% |
| 3 | forge | 339 | 97% |
| 3 | pass | 336 | 98% |
| 4 | quarry | 352 | 97% |
| 4 | tunnel | 275 | 96% |
| 5 | tower | 524 | 94% |

| Boss | Fights | Beaten |
|---|--:|--:|
| pallet | 160 | 98% |
| spike | 173 | 98% |
| pinch | 229 | 97% |
| cerberus | 206 | 98% |
| ymir | 205 | 97% |
| director | 278 | 75% |
| swipes | 226 | 99% |
| brick | 204 | 94% |
| midnight | 150 | 91% |
| ray | 195 | 99% |
| oak | 139 | 100% |
| griffin | 49 | 94% |
| stormbird | 90 | 93% |
| undertow | 84 | 96% |
| wyrm | 96 | 95% |
| bison | 95 | 95% |
| golem | 80 | 93% |
| creeper | 77 | 75% |
| watcher | 57 | 77% |

| Way at the fork | Orders | Beaten |
|---|--:|--:|
| beast | 628 | 90% |
| work | 476 | 97% |
| event | 476 | 97% |

## Engines, lamp parts and what has been opened

Careful players, 80 runs for each row, give or take about 10 points.

|  | Beats the 1st boss | Beats the 3rd boss | Wins |
|---|--:|--:|--:|
| Engine: old | 99% | 91% | 46% |
| Engine: paint | 98% | 96% | 61% |
| Engine: echo | 100% | 96% | 50% |
| Engine: convoy | 100% | 90% | 34% |
| Engine: beacon | 100% | 100% | 41% |
| Engine: rocket | 100% | 90% | 43% |
| Part: none | 99% | 91% | 46% |
| Part: ram | 100% | 96% | 51% |
| Part: key | 100% | 91% | 57% |
| Part: fog | 98% | 93% | 50% |
| Part: heat | 99% | 95% | 48% |
| Part: twin | 100% | 98% | 49% |
| Part: arm | 100% | 94% | 61% |
| Part: ghost | 100% | 98% | 53% |
| Part: hook | 100% | 93% | 50% |
| Opened: 0 of 19 | 100% | 94% | 38% |
| Opened: 4 of 19 | 99% | 91% | 44% |
| Opened: 8 of 19 | 100% | 96% | 49% |
| Opened: 19 of 19 | 99% | 91% | 46% |

## The Timetable

Everything opened, 80 runs for each row.

| Level | Casual wins | Careful wins | Sharp wins |
|---|--:|--:|--:|
| 0 | 3% | 51% | 60% |
| 1 | 1% | 25% | 56% |
| 2 | 0% | 26% | 56% |
| 3 | 0% | 31% | 51% |
| 4 | 0% | 35% | 59% |
| 5 | 0% | 26% | 57% |
| 6 | 0% | 8% | 21% |

## Crowding

Casual players, nothing opened. How often, when the third shot of an order begins, the light’s path has one square or none where glass can go.

| Order | Third shots | Counting empty squares only | Counting old glass that can be replaced |
|---|--:|--:|--:|
| 1 | 43 | 9% | 0% |
| 2 | 84 | 5% | 0% |
| 3 | 163 | 15% | 2% |
| 4 | 123 | 6% | 1% |
| 5 | 99 | 0% | 0% |
| 6 | 77 | 10% | 8% |
| 7 | 53 | 2% | 2% |
| 8 | 60 | 3% | 0% |
| 9 | 34 | 6% | 0% |

## Building once, then only firing

Casual players, nothing opened. The same boards are finished in two ways: building before every shot, or building before the first shot and then only firing. Lit crates ship out after each shot and new ones arrive elsewhere, so glass that is never moved soon lights nothing.

| Order | Normal: keeps building | Normal: builds once | Relaxed: keeps building | Relaxed: builds once |
|---|--:|--:|--:|--:|
| 1 | 98% | 52% | 100% | 68% |
| 2 | 92% | 41% | 97% | 69% |
| 3 | 78% | 8% | 94% | 14% |
| 4 | 77% | 21% | 94% | 50% |
| 5 | 71% | 22% | 90% | 39% |
| 6 | 58% | 15% | 88% | 26% |
| 7 | 83% | 31% | 94% | 59% |
| 8 | 70% | 33% | 90% | 41% |
| 9 | 76% | 33% | 90% | 39% |
| 10 | too few | too few | 96% | 65% |
| 11 | too few | too few | 89% | 45% |
| 12 | too few | too few | 85% | 35% |
| 13 | too few | too few | 90% | 63% |
| 14 | too few | too few | 96% | 48% |
| 15 | too few | too few | 69% | 8% |

## Shop: is it worth the price?

Each of 80 runs (careful player who shops at random, everything opened) is played twice on the same boards. After order 6, one copy is given the item and the other its price in coins. Only runs that got that far are counted. The difference is in points of win rate, give or take about 10. The auto-player doesn’t plan around what it owns, so pieces that need a plan do better for people.

| Item | Price | Pairs | Wins with the coins | Wins with the item | Difference |
|---|--:|--:|--:|--:|--:|
| Permit: boiler | 20 | 79 | 34% | 75% | +41 |
| Permit: trophy | 6 | 79 | 23% | 51% | +28 |
| Permit: night | 6 | 79 | 23% | 49% | +27 |
| Permit: spectrum | 6 | 79 | 23% | 39% | +16 |
| Permit: wrap | 8 | 79 | 24% | 37% | +13 |
| Permit: split | 6 | 79 | 23% | 34% | +11 |
| Permit: light | 5 | 79 | 25% | 35% | +10 |
| Permit: overtime | 13 | 79 | 34% | 44% | +10 |
| Permit: round | 6 | 79 | 23% | 33% | +10 |
| Permit: customs | 5 | 79 | 25% | 34% | +9 |
| Permit: returns | 5 | 79 | 25% | 32% | +6 |
| Permit: thin | 6 | 79 | 23% | 28% | +5 |
| Permit: mystery | 10 | 79 | 41% | 44% | +4 |
| Permit: heavy | 16 | 79 | 42% | 42% | +0 |
| Permit: savings | 4 | 79 | 38% | 37% | -1 |
| Permit: jit | 7 | 79 | 35% | 33% | -3 |
| Permit: bulk | 7 | 79 | 35% | 33% | -3 |
| Permit: crew | 18 | 79 | 43% | 39% | -4 |
| Permit: ftl | 4 | 79 | 38% | 33% | -5 |
| Permit: ticket | 14 | 79 | 34% | 28% | -6 |
| Permit: fragile | 7 | 79 | 35% | 28% | -8 |
| Permit: backhaul | 4 | 79 | 38% | 29% | -9 |
| Permit: glazier | 15 | 79 | 51% | 38% | -13 |

| Item | Price | Pairs | Wins with the coins | Wins with the item | Difference |
|---|--:|--:|--:|--:|--:|
| Glass: prism | 6 | 79 | 23% | 44% | +22 |
| Glass: mirror | 2 | 79 | 30% | 41% | +10 |
| Glass: express+ | 6 | 79 | 23% | 29% | +6 |
| Glass: splitter | 4 | 79 | 38% | 41% | +3 |
| Glass: green | 3 | 79 | 37% | 39% | +3 |
| Glass: cross | 4 | 79 | 38% | 41% | +3 |
| Glass: weigh | 5 | 79 | 25% | 28% | +3 |
| Glass: red | 3 | 79 | 37% | 35% | -1 |
| Glass: back | 3 | 79 | 37% | 34% | -3 |
| Glass: blue | 3 | 79 | 37% | 33% | -4 |
| Glass: convoy | 4 | 79 | 38% | 34% | -4 |
| Glass: double | 4 | 79 | 38% | 33% | -5 |
| Glass: flare | 3 | 79 | 37% | 32% | -5 |
| Glass: signal | 4 | 79 | 38% | 33% | -5 |
| Glass: mirror+ | 4 | 79 | 38% | 32% | -6 |
| Glass: header | 10 | 79 | 41% | 33% | -8 |
| Glass: safety | 3 | 79 | 37% | 28% | -9 |
| Glass: dye | 4 | 79 | 38% | 29% | -9 |
| Glass: lantern | 4 | 79 | 38% | 29% | -9 |
| Glass: express | 4 | 79 | 38% | 24% | -14 |
