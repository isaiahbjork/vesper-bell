// The Rosette: holds its post, glows, then sings a full ring that turns a little each time.
import { ring } from '../patterns.js';
import { glide, tellTime } from './motion.js';

export function rosette(world, foe, dt) {
  glide(foe, dt, 1.5);
  foe.spin += dt * 0.7;
  foe.beat -= dt;
  foe.charge = Math.max(0, 1 - foe.beat / tellTime(world, 0.7));
  if (foe.beat <= 0) {
    ring(world, foe.x, foe.y, world.wave >= 12 ? 16 : 12, 120, foe.spin, 'a Rosette’s ring');
    foe.beat = world.rng.range(3.0, 3.8) / world.firePace;
  }
}
