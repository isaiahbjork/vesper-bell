// The Lancer: shows a dashed line at the bell, locks it, then charges along it across the window.
import { ARENA } from '../config.js';
import { angleTo } from '../patterns.js';
import { glide, tellTime } from './motion.js';

export function lancer(world, foe, dt) {
  if (foe.phase === 'charge') {
    foe.x += foe.vx * dt;
    foe.y += foe.vy * dt;
    const out = Math.hypot(foe.x - ARENA.x, foe.y - ARENA.y);
    if (out > ARENA.radius - 18 && foe.t > 0.25) {
      foe.phase = 'rest';
      foe.beat = world.rng.range(1.6, 2.4) / world.firePace;
      foe.tx = foe.x;
      foe.ty = foe.y;
    }
    foe.t += dt;
    return;
  }
  glide(foe, dt, 2);
  foe.beat -= dt;
  if (foe.phase !== 'aim' && foe.beat <= 0) {
    foe.phase = 'aim';
    foe.t = 0;
    foe.aimAngle = angleTo(foe.x, foe.y, world.player.x, world.player.y);
  }
  if (foe.phase === 'aim') {
    foe.t += dt;
    foe.charge = Math.min(1, foe.t / tellTime(world, 0.85));
    if (foe.t < tellTime(world, 0.85) * 0.6) foe.aimAngle = angleTo(foe.x, foe.y, world.player.x, world.player.y);
    foe.facing = foe.aimAngle;
    if (foe.charge >= 1) {
      foe.phase = 'charge';
      foe.t = 0;
      foe.charge = 0;
      const speed = 470 * world.boltPace;
      foe.vx = Math.cos(foe.aimAngle) * speed;
      foe.vy = Math.sin(foe.aimAngle) * speed;
      world.events.push({ type: 'lance', x: foe.x, y: foe.y });
    }
  }
}
