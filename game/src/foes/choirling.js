// The Choirling: drifts, glows for a beat, sings one bolt straight at the bell, sometimes moves on.
import { aimed } from '../patterns.js';
import { glide, roam, tellTime } from './motion.js';

export function choirling(world, foe, dt) {
  glide(foe, dt, 1.2);
  foe.beat -= dt;
  foe.charge = Math.max(0, 1 - foe.beat / tellTime(world, 0.45));
  if (foe.beat <= 0) {
    aimed(world, foe.x, foe.y, 165, 'a Choirling’s bolt');
    foe.beat = world.rng.range(1.9, 2.6) / world.firePace;
    if (world.rng() < 0.35) roam(world, foe, 60);
  }
}
