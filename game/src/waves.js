// The escalation: fifteen scripted waves that bring in one new foe at a time, a boss every fifth,
// then an endless Encore where the mix grows and every bolt flies faster.
import { WAVES } from './config.js';
import { BESTIARY, ROSTER, eliteChance, makeFoe } from './foes.js';
import { spawnBoss } from './boss.js';

/** Waves 1 to 15, as lists of foes. A boss wave is the string 'boss'. */
const SCRIPT = [
  ['choirling', 'choirling', 'choirling', 'choirling'],
  ['choirling', 'choirling', 'fanwing', 'choirling', 'fanwing'],
  ['fanwing', 'rosette', 'fanwing', 'rosette', 'choirling', 'fanwing'],
  ['choirling', 'lancer', 'rosette', 'choirling', 'lancer', 'fanwing'],
  'boss',
  ['mirrorkin', 'choirling', 'fanwing', 'mirrorkin', 'choirling', 'fanwing', 'rosette'],
  ['splinter', 'rosette', 'splinter', 'lancer', 'splinter', 'choirling', 'rosette'],
  ['watcher', 'fanwing', 'mirrorkin', 'watcher', 'fanwing', 'mirrorkin', 'choirling'],
  ['warden', 'lancer', 'choirling', 'lancer', 'choirling', 'splinter', 'choirling'],
  'boss',
  ['warden', 'watcher', 'splinter', 'watcher', 'splinter', 'warden', 'fanwing', 'rosette'],
  ['mirrorkin', 'lancer', 'rosette', 'mirrorkin', 'lancer', 'rosette', 'mirrorkin', 'lancer'],
  ['warden', 'watcher', 'fanwing', 'watcher', 'fanwing', 'warden', 'watcher', 'fanwing'],
  ['splinter', 'mirrorkin', 'watcher', 'lancer', 'rosette', 'warden', 'splinter', 'fanwing', 'choirling'],
  'boss',
];

/** What the banner says about a wave: the new foe it brings, or the boss. */
export function waveTitle(wave) {
  if (wave % WAVES.bossEvery === 0) return 'BOSS';
  if (wave > WAVES.total) return `ENCORE — bolts ${Math.round(Math.min(WAVES.speedMax, 1 + WAVES.speedPerWave * (wave - 1)) * 100)}% speed`;
  if (wave > SCRIPT.length) return `THE FULL CHOIR — bolts ${Math.round(Math.min(WAVES.speedMax, 1 + WAVES.speedPerWave * (wave - 1)) * 100)}% · ${Math.round(eliteChance(wave) * 100)}% gilded`;
  const fresh = BESTIARY.find((type) => ROSTER[type].wave === wave);
  return fresh ? `NEW: ${ROSTER[fresh].name.toUpperCase()} — ${ROSTER[fresh].tell}` : 'THE CHOIR GATHERS';
}

/** The list of foes for a wave past the script: bigger and meaner each time. */
function encoreList(world, wave) {
  const size = Math.min(16, 6 + Math.floor((wave - SCRIPT.length) / 4));
  const pool = BESTIARY.filter((type) => type !== 'warden' || wave % 2 === 0);
  return Array.from({ length: size }, () => world.rng.pick(pool));
}

/** Sets the pace of bolts and fire for `wave` and queues its foes. */
export function startWave(world, wave) {
  world.wave = wave;
  world.boltPace = Math.min(WAVES.speedMax, 1 + WAVES.speedPerWave * (wave - 1));
  world.firePace = Math.min(1.7, 1 + 0.03 * (wave - 1));
  world.waveHits = 0;
  world.waveTime = 0;
  world.queue = [];
  const entry = wave <= SCRIPT.length ? SCRIPT[wave - 1] : wave % WAVES.bossEvery === 0 ? 'boss' : encoreList(world, wave);
  if (entry === 'boss') {
    world.queue.push({ at: 0.6, boss: true });
  } else {
    let at = 0.4;
    const base = world.rng.range(0, Math.PI * 2);
    entry.forEach((type, i) => {
      world.queue.push({ at, type, angle: base + i * 2.399 });
      at += Math.max(0.45, 1.15 - wave * 0.04);
    });
  }
  world.events.push({ type: 'wave', wave, title: waveTitle(wave) });
}

/** Lets the queued foes in on time. Returns true once the wave is fully spawned and cleared. */
export function updateWave(world, dt) {
  world.waveTime += dt;
  while (world.queue.length > 0 && world.queue[0].at <= world.waveTime) {
    const next = world.queue.shift();
    if (next.boss) spawnBoss(world, world.wave);
    else makeFoe(world, next.type, next.angle, { elite: world.rng() < eliteChance(world.wave) });
  }
  return world.queue.length === 0 && world.foes.every((foe) => !foe.alive);
}
