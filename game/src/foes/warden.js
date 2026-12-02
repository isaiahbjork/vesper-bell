// The Warden: a slow six-hit tank that rests, then spins a three-armed spiral.
import { spiral } from '../patterns.js';
import { glide, roam, tellTime } from './motion.js';

export function warden(world, foe, dt) {
  glide(foe, dt, 0.5);
  if (Math.hypot(foe.tx - foe.x, foe.ty - foe.y) < 10) roam(world, foe, 110);
  foe.beat -= dt;
  foe.spin += dt * 1.8;
  if (foe.phase === 'sing') {
    foe.t += dt;
    foe.charge = 1;
    if (foe.t > 0.16) {
      foe.t = 0;
      foe.sung += 1;
      spiral(world, foe.x, foe.y, 3, 135, foe.spin, 'a Warden’s spiral');
      if (foe.sung >= 10) {
        foe.phase = 'rest';
        foe.charge = 0;
        foe.beat = world.rng.range(2.2, 2.8) / world.firePace;
      }
    }
  } else {
    foe.charge = Math.max(0, 1 - foe.beat / tellTime(world, 0.6));
    if (foe.beat <= 0) {
      foe.phase = 'sing';
      foe.t = 0;
      foe.sung = 0;
    }
  }
}
