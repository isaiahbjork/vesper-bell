// Bolt patterns the Hollow Choir sings: aimed shots, fans, rings, spirals and the Watcher's
// lance. Every bolt carries the name of what fired it, so a death always has a reason to show.

export function spawnBolt(world, x, y, angle, speed, cause, opts = {}) {
  const pace = world.boltPace;
  world.bolts.push({
    x, y,
    vx: Math.cos(angle) * speed * pace,
    vy: Math.sin(angle) * speed * pace,
    r: opts.r ?? 7.5,
    friendly: false,
    gilded: false,
    pierce: 0,
    damage: 1,
    chain: 0,
    grazed: false,
    heavy: opts.heavy ?? false,
    age: 0,
    cause,
  });
}

export const angleTo = (x, y, tx, ty) => Math.atan2(ty - y, tx - x);

/** One bolt straight at the bell. */
export function aimed(world, x, y, speed, cause) {
  spawnBolt(world, x, y, angleTo(x, y, world.player.x, world.player.y), speed, cause);
}

/** `count` bolts spread over `spread` radians, centred on the bell. */
export function fan(world, x, y, count, spread, speed, cause) {
  const mid = angleTo(x, y, world.player.x, world.player.y);
  for (let i = 0; i < count; i += 1) {
    const t = count === 1 ? 0 : i / (count - 1) - 0.5;
    spawnBolt(world, x, y, mid + t * spread, speed, cause);
  }
}

/** A full ring of `count` bolts, turned by `offset`. */
export function ring(world, x, y, count, speed, offset, cause, opts) {
  for (let i = 0; i < count; i += 1) spawnBolt(world, x, y, offset + (i / count) * Math.PI * 2, speed, cause, opts);
}

/** `arms` bolts at once from a turning spiral; call it on a beat. */
export function spiral(world, x, y, arms, speed, turn, cause) {
  for (let i = 0; i < arms; i += 1) spawnBolt(world, x, y, turn + (i / arms) * Math.PI * 2, speed, cause);
}

/** The Watcher's lance: one heavy, fast bolt along the line it showed you. */
export function lance(world, x, y, angle, cause) {
  spawnBolt(world, x, y, angle, 520, cause, { r: 9.5, heavy: true });
}
