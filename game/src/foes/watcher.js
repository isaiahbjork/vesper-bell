// The Watcher: sits at the rim, tracks the bell with a red sight line, then fires a heavy lance down it.
import { angleTo, lance } from '../patterns.js';
import { glide, tellTime } from './motion.js';

export function watcher(world, foe, dt) {
  glide(foe, dt, 1.4);
  foe.beat -= dt;
  if (foe.phase !== 'sight' && foe.beat <= 0) {
    foe.phase = 'sight';
    foe.t = 0;
  }
  if (foe.phase === 'sight') {
    foe.t += dt;
    const full = tellTime(world, 1.1);
    if (foe.t < full * 0.75) foe.aimAngle = angleTo(foe.x, foe.y, world.player.x, world.player.y);
    foe.charge = Math.min(1, foe.t / full);
    foe.facing = foe.aimAngle;
    if (foe.charge >= 1) {
      lance(world, foe.x, foe.y, foe.aimAngle, 'a Watcher’s lance');
      foe.phase = 'wait';
      foe.charge = 0;
      foe.beat = world.rng.range(3.4, 4.2) / world.firePace;
    }
  }
}
