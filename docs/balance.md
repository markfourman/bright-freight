# Balance report

Made by `npm run autoplay`. The auto-player picks the best single step it notices and never plans ahead for the next shot. In the shop it buys what the shop test below found worth most, as often as its “shops sensibly” share says, and otherwise something at random. These are computer players, not people, so treat them as a starting point.

Normal targets: 80, 130, 140, 330, 440, 680, 1000, 1400, 2100, 2700, 3500, 4900, 5300, 6500, 8200

Relaxed targets: 60, 100, 110, 220, 280, 380, 560, 750, 1050, 1300, 1600, 2100, 2400, 2800, 3200

## Normal, a new player's first run

400 runs each.

| Player | Share of moves noticed | Shops sensibly | Beats order 1 | Beats the 1st boss | 2nd boss | 3rd boss | 4th boss | Beats the Director |
|---|--:|--:|--:|--:|--:|--:|--:|--:|
| newcomer | 3% | 0% | 56% | 8% | 1% | 1% | 0% | 0% |
| beginner | 6% | 25% | 89% | 46% | 20% | 6% | 1% | 0% |
| casual | 12% | 50% | 99% | 84% | 70% | 50% | 25% | 5% |
| careful | 50% | 75% | 100% | 100% | 99% | 99% | 97% | 83% |
| sharp | 100% | 100% | 100% | 100% | 100% | 100% | 100% | 98% |

How often each order is beaten by those who reach it, and the middle score there:

| Order | Target | newcomer | beginner | casual | careful | sharp |
|---|--:|--:|--:|--:|--:|--:|
| 1 | 80 | 56% (80) | 89% (100) | 99% (120) | 100% (160) | 100% (180) |
| 2 | 130 | 43% (100) | 82% (160) | 95% (200) | 100% (270) | 100% (300) |
| 3 | 140 | 34% (100) | 63% (160) | 89% (208) | 100% (330) | 100% (370) |
| 4 | 330 | 52% (360) | 84% (450) | 97% (630) | 100% (950) | 100% (1300) |
| 5 | 440 | 47% (454) | 73% (600) | 95% (780) | 100% (1408) | 100% (1920) |
| 6 | 680 | 63% (704) | 72% (799) | 91% (1000) | 100% (1740) | 100% (2538) |
| 7 | 1000 | 80% (1208) | 81% (1264) | 98% (1702) | 100% (2968) | 100% (4175) |
| 8 | 1400 | 75% (1456) | 71% (1842) | 88% (2115) | 100% (3552) | 100% (4752) |
| 9 | 2100 | 67% (2420) | 51% (2116) | 82% (2688) | 100% (4165) | 100% (5324) |
| 10 | 2700 | 0% (1600) | 58% (2782) | 92% (3782) | 100% (5405) | 100% (7366) |
| 11 | 3500 | none | 64% (3950) | 81% (4762) | 100% (6480) | 100% (8120) |
| 12 | 4900 | none | 33% (3204) | 68% (5443) | 98% (7175) | 100% (9024) |
| 13 | 5300 | none | 67% (6016) | 79% (6729) | 98% (8838) | 100% (10516) |
| 14 | 6500 | none | 100% (11524) | 68% (8190) | 99% (10537) | 100% (11246) |
| 15 | 8200 | none | 0% (6005) | 37% (5842) | 88% (9997) | 98% (11021) |

## Normal, everything opened

400 runs each.

| Player | Share of moves noticed | Shops sensibly | Beats order 1 | Beats the 1st boss | 2nd boss | 3rd boss | 4th boss | Beats the Director |
|---|--:|--:|--:|--:|--:|--:|--:|--:|
| newcomer | 3% | 0% | 74% | 30% | 6% | 1% | 0% | 0% |
| beginner | 6% | 25% | 93% | 68% | 37% | 10% | 2% | 0% |
| casual | 12% | 50% | 100% | 91% | 78% | 57% | 24% | 5% |
| careful | 50% | 75% | 100% | 100% | 100% | 99% | 97% | 79% |
| sharp | 100% | 100% | 100% | 100% | 100% | 100% | 99% | 98% |

How often each order is beaten by those who reach it, and the middle score there:

| Order | Target | newcomer | beginner | casual | careful | sharp |
|---|--:|--:|--:|--:|--:|--:|
| 1 | 80 | 74% (90) | 93% (120) | 100% (156) | 100% (240) | 100% (288) |
| 2 | 130 | 71% (160) | 89% (200) | 97% (260) | 100% (480) | 100% (630) |
| 3 | 140 | 58% (150) | 82% (200) | 94% (260) | 100% (514) | 100% (728) |
| 4 | 330 | 69% (385) | 85% (480) | 97% (660) | 100% (1408) | 100% (1980) |
| 5 | 440 | 60% (527) | 87% (680) | 95% (896) | 100% (1705) | 100% (2772) |
| 6 | 680 | 50% (670) | 73% (838) | 92% (1025) | 100% (1980) | 100% (2990) |
| 7 | 1000 | 60% (1016) | 79% (1302) | 98% (1670) | 100% (3060) | 100% (4515) |
| 8 | 1400 | 47% (1358) | 62% (1784) | 91% (2256) | 100% (3731) | 100% (4800) |
| 9 | 2100 | 29% (1640) | 53% (2139) | 83% (2768) | 99% (4224) | 100% (5325) |
| 10 | 2700 | 0% (1662) | 58% (2720) | 87% (3806) | 100% (5610) | 100% (7150) |
| 11 | 3500 | none | 55% (3510) | 73% (4930) | 99% (6680) | 100% (8200) |
| 12 | 4900 | none | 50% (4072) | 66% (5603) | 99% (7704) | 100% (8784) |
| 13 | 5300 | none | 67% (6870) | 79% (6224) | 99% (8988) | 100% (9875) |
| 14 | 6500 | none | 25% (2990) | 64% (7834) | 98% (10920) | 100% (11350) |
| 15 | 8200 | none | 0% (7953) | 41% (7707) | 84% (10494) | 98% (11830) |

## Relaxed, a new player's first run

400 runs each.

| Player | Share of moves noticed | Shops sensibly | Beats order 1 | Beats the 1st boss | 2nd boss | 3rd boss | 4th boss | Beats the Director |
|---|--:|--:|--:|--:|--:|--:|--:|--:|
| newcomer | 3% | 0% | 72% | 20% | 7% | 4% | 1% | 0% |
| beginner | 6% | 25% | 94% | 61% | 39% | 28% | 15% | 4% |
| casual | 12% | 50% | 100% | 91% | 86% | 80% | 70% | 48% |
| careful | 50% | 75% | 100% | 100% | 100% | 100% | 100% | 100% |
| sharp | 100% | 100% | 100% | 100% | 100% | 100% | 100% | 100% |

How often each order is beaten by those who reach it, and the middle score there:

| Order | Target | newcomer | beginner | casual | careful | sharp |
|---|--:|--:|--:|--:|--:|--:|
| 1 | 60 | 72% (70) | 94% (80) | 100% (100) | 100% (150) | 100% (180) |
| 2 | 100 | 54% (100) | 89% (140) | 98% (160) | 100% (240) | 100% (280) |
| 3 | 110 | 51% (110) | 73% (140) | 93% (170) | 100% (270) | 100% (350) |
| 4 | 220 | 66% (260) | 92% (350) | 98% (480) | 100% (880) | 100% (1300) |
| 5 | 280 | 73% (420) | 83% (476) | 99% (644) | 100% (1300) | 100% (1904) |
| 6 | 380 | 71% (495) | 84% (560) | 99% (720) | 100% (1608) | 100% (2520) |
| 7 | 560 | 89% (832) | 90% (840) | 99% (1144) | 100% (2730) | 100% (4158) |
| 8 | 750 | 92% (1064) | 93% (1186) | 98% (1520) | 100% (3052) | 100% (4477) |
| 9 | 1050 | 73% (1260) | 84% (1600) | 95% (1840) | 100% (3534) | 100% (5066) |
| 10 | 1300 | 81% (1842) | 91% (2033) | 98% (2420) | 100% (4800) | 100% (7178) |
| 11 | 1600 | 62% (1712) | 83% (2307) | 97% (2919) | 100% (5166) | 100% (7450) |
| 12 | 2100 | 50% (1900) | 73% (2479) | 92% (3044) | 100% (5340) | 100% (8602) |
| 13 | 2400 | 25% (1382) | 85% (3354) | 93% (3680) | 100% (6804) | 100% (9176) |
| 14 | 2800 | 0% (2424) | 71% (3480) | 95% (4540) | 100% (6732) | 100% (9450) |
| 15 | 3200 | none | 41% (2822) | 78% (3770) | 100% (5232) | 100% (6162) |

A won run takes 20 shots in the middle case.

## A player's runs one after another: Relaxed

100 made-up players each. They start with nothing, keep the distance, lamp parts and engines, and stop once they beat the Director.

| Player | 1st boss beaten in the first run | Within 3 runs | Director beaten within 5 runs | 10 runs | 20 runs | 30 runs |
|---|--:|--:|--:|--:|--:|--:|
| newcomer | 23% | 47% | 0% | 2% | 3% | 4% |
| beginner | 61% | 94% | 21% | 44% | 57% | 70% |
| casual | 91% | 100% | 96% | 100% | 100% | 100% |
| careful | 100% | 100% | 100% | 100% | 100% | 100% |
| sharp | 100% | 100% | 100% | 100% | 100% | 100% |

## A player's runs one after another: Normal

100 made-up players each. They start with nothing, keep the distance, lamp parts and engines, and stop once they beat the Director.

| Player | 1st boss beaten in the first run | Within 3 runs | Director beaten within 5 runs | 10 runs | 20 runs | 30 runs |
|---|--:|--:|--:|--:|--:|--:|
| newcomer | 7% | 19% | 0% | 0% | 0% | 0% |
| beginner | 43% | 81% | 0% | 0% | 0% | 0% |
| casual | 77% | 100% | 32% | 48% | 68% | 77% |
| careful | 100% | 100% | 100% | 100% | 100% | 100% |
| sharp | 100% | 100% | 100% | 100% | 100% | 100% |

Out of 13 things that distance opens, a casual player has opened 1.2 after 1, 3.7 after 3, 5.6 after 5, 9.2 after 10, 12.1 after 15 runs.

## Areas and bosses

Casual, careful and sharp players, everything opened. Compare the areas of one leg with each other; later legs are met by stronger decks.

| Leg | Area | Ordinary orders played | Beaten |
|---|--:|--:|--:|
| 1 | warehouse | 2398 | 99% |
| 2 | yard | 1155 | 99% |
| 2 | harbour | 1159 | 99% |
| 3 | forge | 1101 | 99% |
| 3 | pass | 1113 | 98% |
| 4 | quarry | 1009 | 96% |
| 4 | tunnel | 1007 | 96% |
| 5 | tower | 1740 | 97% |

| Boss | Fights | Beaten |
|---|--:|--:|
| pallet | 740 | 97% |
| spike | 421 | 99% |
| pinch | 567 | 97% |
| cerberus | 536 | 96% |
| ymir | 539 | 94% |
| director | 822 | 89% |
| swipes | 596 | 98% |
| brick | 471 | 94% |
| midnight | 464 | 94% |
| ray | 415 | 99% |

| Way at the fork | Orders | Beaten |
|---|--:|--:|
| rush | 1597 | 96% |
| work | 1247 | 97% |
| event | 1263 | 97% |

## Engines, lamp parts and what has been opened

Careful players, 150 runs for each row, give or take about 7 points.

|  | Beats the 1st boss | Beats the 3rd boss | Wins |
|---|--:|--:|--:|
| Engine: old | 99% | 99% | 82% |
| Engine: paint | 100% | 99% | 84% |
| Engine: echo | 100% | 99% | 78% |
| Engine: convoy | 100% | 99% | 71% |
| Part: none | 99% | 99% | 82% |
| Part: ram | 100% | 99% | 71% |
| Part: key | 99% | 98% | 77% |
| Part: fog | 100% | 99% | 77% |
| Part: heat | 99% | 99% | 82% |
| Part: twin | 99% | 99% | 79% |
| Part: arm | 99% | 99% | 81% |
| Part: ghost | 100% | 100% | 80% |
| Opened: 0 of 13 | 99% | 99% | 85% |
| Opened: 4 of 13 | 100% | 98% | 80% |
| Opened: 8 of 13 | 98% | 98% | 80% |
| Opened: 13 of 13 | 99% | 99% | 82% |

## The Timetable

Everything opened, 150 runs for each row.

| Level | Casual wins | Careful wins | Sharp wins |
|---|--:|--:|--:|
| 0 | 3% | 71% | 98% |
| 1 | 3% | 51% | 89% |
| 2 | 1% | 50% | 89% |
| 3 | 0% | 46% | 93% |
| 4 | 1% | 53% | 92% |
| 5 | 1% | 55% | 90% |
| 6 | 0% | 21% | 57% |

## Crowding

Casual players, nothing opened. How often, when the third shot of an order begins, the light’s path has one square or none where glass can go.

| Order | Third shots | Counting empty squares only | Counting old glass that can be replaced |
|---|--:|--:|--:|
| 1 | 89 | 10% | 0% |
| 2 | 229 | 6% | 0% |
| 3 | 351 | 25% | 4% |
| 4 | 238 | 6% | 1% |
| 5 | 243 | 9% | 2% |
| 6 | 248 | 10% | 4% |
| 7 | 166 | 4% | 1% |
| 8 | 192 | 2% | 1% |
| 9 | 169 | 6% | 0% |

## Building once, then only firing

Casual players, nothing opened. The same boards are finished in two ways: building before every shot, or building before the first shot and then only firing. Lit crates ship out after each shot and new ones arrive elsewhere, so glass that is never moved soon lights nothing.

| Order | Normal: keeps building | Normal: builds once | Relaxed: keeps building | Relaxed: builds once |
|---|--:|--:|--:|--:|
| 1 | 99% | 39% | 100% | 50% |
| 2 | 94% | 33% | 96% | 46% |
| 3 | 80% | 32% | 87% | 44% |
| 4 | 85% | 34% | 94% | 56% |
| 5 | 85% | 32% | 92% | 50% |
| 6 | 78% | 31% | 88% | 51% |
| 7 | 84% | 37% | 97% | 63% |
| 8 | 82% | 29% | 89% | 53% |
| 9 | 60% | 26% | 89% | 57% |
| 10 | 76% | 31% | 94% | 62% |
| 11 | 65% | 17% | 90% | 58% |
| 12 | 50% | 12% | 87% | 47% |
| 13 | too few | too few | 90% | 54% |
| 14 | too few | too few | 84% | 41% |
| 15 | too few | too few | 55% | 12% |

## Shop: is it worth the price?

Each of 150 runs (careful player who shops at random, everything opened) is played twice on the same boards. After order 6, one copy is given the item and the other its price in coins. Only runs that got that far are counted. The difference is in points of win rate, give or take about 7. The auto-player doesn’t plan around what it owns, so pieces that need a plan do better for people.

| Item | Price | Pairs | Wins with the coins | Wins with the item | Difference |
|---|--:|--:|--:|--:|--:|
| Permit: overtime | 13 | 149 | 33% | 50% | +17 |
| Permit: backhaul | 4 | 149 | 32% | 40% | +9 |
| Permit: mystery | 10 | 149 | 30% | 39% | +9 |
| Permit: jit | 7 | 149 | 35% | 42% | +7 |
| Permit: light | 5 | 149 | 38% | 44% | +6 |
| Permit: customs | 5 | 149 | 38% | 43% | +5 |
| Permit: night | 6 | 149 | 37% | 41% | +4 |
| Permit: ftl | 4 | 149 | 32% | 34% | +3 |
| Permit: spectrum | 6 | 149 | 37% | 40% | +3 |
| Permit: bulk | 7 | 149 | 35% | 37% | +2 |
| Permit: wrap | 8 | 149 | 35% | 36% | +1 |
| Permit: split | 6 | 149 | 37% | 38% | +1 |
| Permit: thin | 6 | 149 | 37% | 36% | -1 |
| Permit: savings | 4 | 149 | 32% | 28% | -4 |
| Permit: fragile | 7 | 149 | 35% | 30% | -5 |
| Permit: returns | 5 | 149 | 38% | 28% | -10 |

| Item | Price | Pairs | Wins with the coins | Wins with the item | Difference |
|---|--:|--:|--:|--:|--:|
| Glass: mirror+ | 4 | 149 | 32% | 42% | +11 |
| Glass: prism | 6 | 149 | 37% | 44% | +7 |
| Glass: back | 3 | 149 | 34% | 38% | +5 |
| Glass: flare | 3 | 149 | 34% | 36% | +2 |
| Glass: splitter | 4 | 149 | 32% | 32% | +1 |
| Glass: dye | 4 | 149 | 32% | 33% | +1 |
| Glass: double | 4 | 149 | 32% | 32% | +0 |
| Glass: convoy | 4 | 149 | 32% | 32% | +0 |
| Glass: mirror | 2 | 149 | 35% | 33% | -2 |
| Glass: express | 4 | 149 | 32% | 30% | -2 |
| Glass: cross | 4 | 149 | 32% | 29% | -3 |
| Glass: express+ | 6 | 149 | 37% | 34% | -3 |
| Glass: green | 3 | 149 | 34% | 30% | -4 |
| Glass: red | 3 | 149 | 34% | 28% | -5 |
| Glass: blue | 3 | 149 | 34% | 29% | -5 |
| Glass: signal | 4 | 149 | 32% | 23% | -8 |
| Glass: weigh | 5 | 149 | 38% | 30% | -8 |
| Glass: safety | 3 | 149 | 34% | 25% | -9 |
