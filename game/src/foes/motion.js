// How every foe moves and times its tell: where the rim is, gliding to a post, picking a new spot
// to roam to, and how long a tell shows before it fires (shorter as the waves climb).
import { ARENA } from '../config.js';

/** A point just inside the rim at `angle`, `inset` pixels in. */
export const rimPoint = (angle, inset) => ({
  x: ARENA.x + Math.cos(angle) * (ARENA.radius - inset),
  y: ARENA.y + Math.sin(angle) * (ARENA.radius - inset),
});

/** Eases a foe toward its target post. */
export const glide = (foe, dt, rate) => {
  foe.x += (foe.tx - foe.x) * Math.min(1, dt * rate);
  foe.y += (foe.ty - foe.y) * Math.min(1, dt * rate);
};

/** Picks a fresh spot inside the window, `inset` pixels clear of the rim. */
export const roam = (world, foe, inset) => {
  const angle = world.rng.range(0, Math.PI * 2);
  const dist = world.rng.range(0, ARENA.radius - inset);
  foe.tx = ARENA.x + Math.cos(angle) * dist;
  foe.ty = ARENA.y + Math.sin(angle) * dist;
};

/** How long a foe's tell shows before it fires; shorter as the waves climb. */
export const tellTime = (world, base) => base * Math.max(0.6, 1 - (world.wave - 1) * 0.02);

/** An angle folded into -PI..PI. */
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
