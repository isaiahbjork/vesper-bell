# Vesper Bell

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/isaiahbjork/vesper-bell/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/isaiahbjork/vesper-bell/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

**One rule: you have no gun. Click to ring the bell, and every bolt inside the ring flies back at your cursor.**

A single-screen parry arcade game played inside a cathedral rose window at evening (vespers). You are a small bronze bell. The Hollow Choir, glass singers in the window's panes, sing bolts at you. Ring at the last moment, with the bolt almost touching you, and it is a PERFECT: the bolt turns gold, pierces three foes and pays triple.

![cover](screenshots/1-play.jpg)

## How it plays

- **Move** with WASD or the arrow keys. **Aim** with the mouse: a returned bolt flies at the cursor.
- **Ring** with a click (or Space). The ring is open for a split second; every enemy bolt inside it is sent back as your own. A ring that catches nothing locks for half a second, so spam is punished.
- **R** restarts at once from anywhere, with no loading. **P** pauses, **M** mutes, **1 2 3** pick a blessing.

## Risk pays

| Play | Pays |
| --- | --- |
| PERFECT (bolt within the gold inner ring when you click) | +0.2x multiplier, a gold bolt that pierces 3 and pays x3 |
| GOOD (bolt anywhere in the ring) | +0.05x |
| GRAZE (a bolt passes close without hitting) | +0.02x |
| CHAIN (one returned bolt breaks several foes) | 2nd kill x2, 3rd x3, ... |
| RIPOSTE (ring a Lancer mid-charge, point-blank) | breaks it outright, pays like a PERFECT |
| HIT | a bell lost, the multiplier back to x1 |

The multiplier (up to x10) holds while you keep parrying and drains when you stop.

## Depth

- **200 waves** of escalation, then an endless Encore: bolts fly faster every wave, the crowd grows, and from wave 11 foes arrive **gilded** (one more hit, a quicker song, double points), four in five of them by wave 50.
- **8 foes, each with a tell** (Choirling, Fanwing, Rosette, Lancer, Mirrorkin, Splinter and its Shards, Watcher, Warden): 17 kinds with the gilded elites.
- **3 bosses, every fifth wave**: The Cantor, The Rose Engine, The Hollow Organ. Each has 3 phases and 4 named attacks (the fourth unlocks in phase 2, phase 3 is enraged), and each returns stronger every 15 waves.
- **12 blessings**: after each boss you keep 1 of 3 (wider ring, longer toll, twin return, lodestone homing, ...); once you hold all twelve they stack.
- **66 medals**: triple PERFECTs, chains of four, a Lancer broken mid-charge, bronze/silver/gold banes for every foe, flawless bosses, a milestone every ten waves.
- **A live risk ledger** on the HUD shows the sum behind each payout (`CHAIN x3 · Gilded Fanwing 300 × x3.5 × 3 = +3,195`).
- **Every death has a reason**: the hit callout, the WHY YOU DIED panel and the game over all name what took the bell ("a Watcher's lance, wave 32"), and whether you had just whiffed.

## Run it

```sh
node serve.ts            # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes the dossier
```

The game is plain static files under `game/` (ES modules, Canvas 2D, Web Audio), with no build step, no library and no network request. Two fonts are vendored under `game/vendor/fonts/`. All art is drawn in code and all sound is synthesised at play time.

Screenshots are real renders of the game's own code: `game/index.html?shot=play|bless|boss|title|over&seed=N` (add `&mood=sunlit` for the noon glass) plays the real rules forward with an autopilot at the controls (`game/src/shots.js`) and shows that frame.

## License

MIT, see [LICENSE](LICENSE).
