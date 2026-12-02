// The Fanwing: circles the window and sings a fan of three (five from wave 8) at the bell.
import { ARENA } from '../config.js';
import { fan } from '../patterns.js';
import { glide, tellTime } from './motion.js';

export function fanwing(world, foe, dt) {
  foe.spin += dt * 1.4;
  foe.tx = ARENA.x + Math.cos(foe.spin) * 150;
  foe.ty = ARENA.y + Math.sin(foe.spin * 0.8) * 120;
  glide(foe, dt, 0.9);
  foe.beat -= dt;
  foe.charge = Math.max(0, 1 - foe.beat / tellTime(world, 0.5));
  if (foe.beat <= 0) {
    fan(world, foe.x, foe.y, world.wave >= 8 ? 5 : 3, world.wave >= 8 ? 0.9 : 0.55, 155, 'a Fanwing’s fan');
    foe.beat = world.rng.range(2.4, 3.0) / world.firePace;
  }
}
