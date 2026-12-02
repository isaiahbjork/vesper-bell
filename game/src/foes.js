// The Hollow Choir: eight kinds of glass singer, each with one readable habit and a tell before
// it fires. The roster is also the bestiary the title screen shows.
import { angleTo } from './patterns.js';
import { rimPoint, wrap } from './foes/motion.js';
import { choirling } from './foes/choirling.js';
import { fanwing } from './foes/fanwing.js';
import { rosette } from './foes/rosette.js';
import { lancer } from './foes/lancer.js';
import { mirrorkin } from './foes/mirrorkin.js';
import { splinter } from './foes/splinter.js';
import { shard } from './foes/shard.js';
import { watcher } from './foes/watcher.js';
import { warden } from './foes/warden.js';

export const ROSTER = {
  choirling: { name: 'Choirling', points: 100, hp: 1, r: 17, wave: 1, tell: 'sings one bolt at you' },
  fanwing: { name: 'Fanwing', points: 150, hp: 1, r: 17, wave: 2, tell: 'a fan of three' },
  rosette: { name: 'Rosette', points: 200, hp: 2, r: 20, wave: 3, tell: 'glows, then a full ring' },
  lancer: { name: 'Lancer', points: 250, hp: 1, r: 17, wave: 4, tell: 'shows a line, then charges it' },
  mirrorkin: { name: 'Mirrorkin', points: 300, hp: 2, r: 19, wave: 6, tell: 'its turning mirror sends bolts back' },
  splinter: { name: 'Splinter', points: 200, hp: 1, r: 18, wave: 7, tell: 'breaks into two shards' },
  shard: { name: 'Shard', points: 80, hp: 1, r: 11, wave: 7, tell: 'small and quick' },
  watcher: { name: 'Watcher', points: 350, hp: 2, r: 19, wave: 8, tell: 'a red sight line, then a lance' },
  warden: { name: 'Warden', points: 500, hp: 6, r: 27, wave: 9, tell: 'a slow tank that spins spirals' },
};

/** The bestiary order, first met first. */
export const BESTIARY = ['choirling', 'fanwing', 'rosette', 'lancer', 'mirrorkin', 'splinter', 'watcher', 'warden'];

/** A new foe enters at the rim at `angle` and glides to a post inside the window. */
export function makeFoe(world, type, angle, opts = {}) {
  const kind = ROSTER[type];
  const start = opts.at ?? rimPoint(angle, 4);
  const depth = type === 'watcher' || type === 'lancer' ? 30 : world.rng.range(70, 170);
  const post = opts.post ?? rimPoint(angle + world.rng.range(-0.25, 0.25), depth);
  const foe = {
    id: world.nextId++,
    type,
    x: start.x,
    y: start.y,
    tx: post.x,
    ty: post.y,
    r: kind.r,
    hp: kind.hp,
    maxHp: kind.hp,
    points: kind.points,
    phase: 'enter',
    t: 0,
    beat: world.rng.range(0.6, 1.6),
    charge: 0,
    facing: angle + Math.PI,
    spin: world.rng.range(0, Math.PI * 2),
    flash: 0,
    aimAngle: 0,
    turn: world.rng.sign() * world.rng.range(0.8, 1.1),
    vx: 0,
    vy: 0,
    alive: true,
  };
  if (opts.elite) {
    // A gilded elite: one more hit to break, a quicker song, double the points.
    foe.elite = true;
    foe.hp += 1;
    foe.maxHp += 1;
    foe.points *= 2;
  }
  world.foes.push(foe);
  return foe;
}

/** The chance a foe arrives gilded on `wave`: none before wave 11, then rising to four in five by wave 50. */
export const eliteChance = (wave) => Math.min(0.8, Math.max(0, (wave - 10) * 0.02));

/** Each kind's habit, one file apiece under foes/. */
const BEHAVIOUR = { choirling, fanwing, rosette, lancer, mirrorkin, splinter, shard, watcher, warden };

/** Moves and fires every foe for one step. Bosses run their own script in boss.js. */
export function updateFoes(world, dt) {
  for (const foe of world.foes) {
    if (!foe.alive) continue;
    foe.flash = Math.max(0, foe.flash - dt);
    if (foe.boss) continue;
    if (foe.phase === 'enter' && Math.hypot(foe.tx - foe.x, foe.ty - foe.y) < 6) foe.phase = 'hold';
    BEHAVIOUR[foe.type](world, foe, foe.elite ? dt * 1.25 : dt);
    if (foe.type !== 'lancer' && foe.type !== 'mirrorkin') foe.facing = angleTo(foe.x, foe.y, world.player.x, world.player.y);
  }
}

/** True when a returned bolt at (bx, by) moving (vx, vy) strikes a Mirrorkin's face, not its back. */
export function hitsMirrorFace(foe, vx, vy) {
  const incoming = Math.atan2(-vy, -vx);
  return Math.abs(wrap(incoming - foe.facing)) < 1.15;
}

/** A Splinter breaks into two Shards where it died. */
export function splitSplinter(world, foe) {
  for (const side of [-1, 1]) {
    const shard = makeFoe(world, 'shard', 0, { at: { x: foe.x, y: foe.y }, post: { x: foe.x + side * 60, y: foe.y + world.rng.range(-40, 40) } });
    shard.phase = 'hold';
    shard.beat = world.rng.range(1.2, 2);
  }
}
