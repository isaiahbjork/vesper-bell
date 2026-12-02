// What happens when something hits a foe: a returned bolt or the ring itself at point-blank.
// It takes the damage, flashes, and on breaking pays its points (times the chain) and, for a
// Splinter, scatters into Shards; a broken boss clears the board.
import { scoreKill } from './scoring.js';
import { splitSplinter } from './foes.js';

/**
 * Strikes `foe` for `damage`. `hitter` carries the chain count and whether it was gilded (a bolt,
 * or the ring's own riposte). Returns true when the foe broke.
 */
export function strikeFoe(world, foe, damage, hitter) {
  foe.hp -= damage;
  foe.flash = 0.12;
  if (foe.hp > 0) {
    world.events.push({ type: 'chip', x: foe.x, y: foe.y, boss: !!foe.boss });
    return false;
  }
  foe.alive = false;
  hitter.chain += 1;
  if (!foe.boss) world.broken[foe.type] = (world.broken[foe.type] ?? 0) + 1;
  scoreKill(world, foe, hitter.chain, hitter.gilded);
  if (foe.type === 'splinter' && !foe.boss) splitSplinter(world, foe);
  if (foe.boss) {
    world.boss = null;
    for (const bolt of world.bolts) if (!bolt.friendly) bolt.dead = true;
    for (const other of world.foes) if (other.alive) other.alive = false;
  }
  return true;
}
