// The Splinter: wanders and sings single bolts; when it breaks it scatters into two Shards.
import { aimed } from '../patterns.js';
import { glide, roam, tellTime } from './motion.js';

export function splinter(world, foe, dt) {
  foe.spin += dt * 2;
  glide(foe, dt, 0.8);
  if (Math.hypot(foe.tx - foe.x, foe.ty - foe.y) < 8) roam(world, foe, 70);
  foe.beat -= dt;
  foe.charge = Math.max(0, 1 - foe.beat / tellTime(world, 0.4));
  if (foe.beat <= 0) {
    aimed(world, foe.x, foe.y, 185, 'a Splinter’s bolt');
    foe.beat = world.rng.range(2.0, 2.6) / world.firePace;
  }
}
