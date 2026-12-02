// The Shard: what a Splinter leaves behind, small and quick, with a slow single bolt.
import { aimed } from '../patterns.js';
import { glide, roam } from './motion.js';

export function shard(world, foe, dt) {
  foe.spin += dt * 6;
  glide(foe, dt, 1.8);
  if (Math.hypot(foe.tx - foe.x, foe.ty - foe.y) < 10) roam(world, foe, 50);
  foe.beat -= dt;
  if (foe.beat <= 0) {
    aimed(world, foe.x, foe.y, 150, 'a Shard’s bolt');
    foe.beat = world.rng.range(2.6, 3.4) / world.firePace;
  }
}
