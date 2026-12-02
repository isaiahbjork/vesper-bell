// The Mirrorkin: keeps its distance and turns its mirror slowly; bolts that hit the mirror come back.
import { angleTo, fan } from '../patterns.js';
import { glide, tellTime } from './motion.js';

export function mirrorkin(world, foe, dt) {
  const toward = angleTo(foe.x, foe.y, world.player.x, world.player.y);
  const gap = Math.hypot(world.player.x - foe.x, world.player.y - foe.y);
  if (foe.phase !== 'enter' || foe.t > 1.2) {
    const want = gap > 170 ? 30 : gap < 120 ? -40 : 0;
    foe.tx = foe.x + Math.cos(toward) * want + Math.cos(toward + Math.PI / 2) * 25;
    foe.ty = foe.y + Math.sin(toward) * want + Math.sin(toward + Math.PI / 2) * 25;
  }
  foe.t += dt;
  glide(foe, dt, 1.1);
  // The mirror turns on its own, slowly: wait for the glass side to face you, then send it back.
  foe.facing += foe.turn * dt;
  foe.beat -= dt;
  foe.charge = Math.max(0, 1 - foe.beat / tellTime(world, 0.45));
  if (foe.beat <= 0) {
    fan(world, foe.x, foe.y, 2, 0.22, 175, 'a Mirrorkin’s pair');
    foe.beat = world.rng.range(2.4, 3.0) / world.firePace;
  }
}
