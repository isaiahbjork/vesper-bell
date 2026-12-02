// The Hollow Choir: eight kinds of glass singer, each with one readable habit and a tell before
// it fires. The roster is also the bestiary the title screen shows.
import { ARENA } from './config.js';
import { aimed, angleTo, fan, lance, ring, spiral } from './patterns.js';

export const ROSTER = {
  choirling: { name: 'Choirling', points: 100, hp: 1, r: 17, wave: 1, tell: 'sings one bolt at you' },
  fanwing: { name: 'Fanwing', points: 150, hp: 1, r: 17, wave: 2, tell: 'a fan of three' },
  rosette: { name: 'Rosette', points: 200, hp: 2, r: 20, wave: 3, tell: 'glows, then a full ring' },
  lancer: { name: 'Lancer', points: 250, hp: 1, r: 17, wave: 4, tell: 'shows a line, then charges it' },
  mirrorkin: { name: 'Mirrorkin', points: 300, hp: 2, r: 19, wave: 6, tell: 'its turning mirror sends bolts back' },
  splinter: { name: 'Splinter', points: 200, hp: 1, r: 18, wave: 7, tell: 'breaks into two shards' },
  shard: { name: 'Shard', points: 80, hp: 1, r: 11, wave: 7, tell: 'small and quick' },
  watcher: { name: 'Watcher', points: 350, hp: 2, r: 19, wave: 8, tell: 'a red sight line, then a lance' },
  warden: { name: 'Warden', points: 500, hp: 6, r: 27, wave: 9, tell: 'a slow tank that spins spirals' },
};

/** The bestiary order, first met first. */
export const BESTIARY = ['choirling', 'fanwing', 'rosette', 'lancer', 'mirrorkin', 'splinter', 'watcher', 'warden'];

const rimPoint = (angle, inset) => ({
  x: ARENA.x + Math.cos(angle) * (ARENA.radius - inset),
  y: ARENA.y + Math.sin(angle) * (ARENA.radius - inset),
});

/** A new foe enters at the rim at `angle` and glides to a post inside the window. */
export function makeFoe(world, type, angle, opts = {}) {
  const kind = ROSTER[type];
  const start = opts.at ?? rimPoint(angle, 4);
  const depth = type === 'watcher' || type === 'lancer' ? 30 : world.rng.range(70, 170);
  const post = opts.post ?? rimPoint(angle + world.rng.range(-0.25, 0.25), depth);
  const foe = {
    id: world.nextId++,
    type,
    x: start.x,
    y: start.y,
    tx: post.x,
    ty: post.y,
    r: kind.r,
    hp: kind.hp,
    maxHp: kind.hp,
    points: kind.points,
    phase: 'enter',
    t: 0,
    beat: world.rng.range(0.6, 1.6),
    charge: 0,
    facing: angle + Math.PI,
    spin: world.rng.range(0, Math.PI * 2),
    flash: 0,
    aimAngle: 0,
    turn: world.rng.sign() * world.rng.range(0.8, 1.1),
    vx: 0,
    vy: 0,
    alive: true,
  };
  world.foes.push(foe);
  return foe;
}

const glide = (foe, dt, rate) => {
  foe.x += (foe.tx - foe.x) * Math.min(1, dt * rate);
  foe.y += (foe.ty - foe.y) * Math.min(1, dt * rate);
};

const roam = (world, foe, inset) => {
  const angle = world.rng.range(0, Math.PI * 2);
  const dist = world.rng.range(0, ARENA.radius - inset);
  foe.tx = ARENA.x + Math.cos(angle) * dist;
  foe.ty = ARENA.y + Math.sin(angle) * dist;
};

/** How long a foe's tell shows before it fires; shorter as the waves climb. */
const tellTime = (world, base) => base * Math.max(0.6, 1 - (world.wave - 1) * 0.02);

const BEHAVIOUR = {
  choirling(world, foe, dt) {
    glide(foe, dt, 1.2);
    foe.beat -= dt;
    foe.charge = Math.max(0, 1 - foe.beat / tellTime(world, 0.45));
    if (foe.beat <= 0) {
      aimed(world, foe.x, foe.y, 165, 'a Choirling’s bolt');
      foe.beat = world.rng.range(1.9, 2.6) / world.firePace;
      if (world.rng() < 0.35) roam(world, foe, 60);
    }
  },
  fanwing(world, foe, dt) {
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
  },
  rosette(world, foe, dt) {
    glide(foe, dt, 1.5);
    foe.spin += dt * 0.7;
    foe.beat -= dt;
    foe.charge = Math.max(0, 1 - foe.beat / tellTime(world, 0.7));
    if (foe.beat <= 0) {
      ring(world, foe.x, foe.y, world.wave >= 12 ? 16 : 12, 120, foe.spin, 'a Rosette’s ring');
      foe.beat = world.rng.range(3.0, 3.8) / world.firePace;
    }
  },
  lancer(world, foe, dt) {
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
  },
  mirrorkin(world, foe, dt) {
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
  },
  splinter(world, foe, dt) {
    foe.spin += dt * 2;
    glide(foe, dt, 0.8);
    if (Math.hypot(foe.tx - foe.x, foe.ty - foe.y) < 8) roam(world, foe, 70);
    foe.beat -= dt;
    foe.charge = Math.max(0, 1 - foe.beat / tellTime(world, 0.4));
    if (foe.beat <= 0) {
      aimed(world, foe.x, foe.y, 185, 'a Splinter’s bolt');
      foe.beat = world.rng.range(2.0, 2.6) / world.firePace;
    }
  },
  shard(world, foe, dt) {
    foe.spin += dt * 6;
    glide(foe, dt, 1.8);
    if (Math.hypot(foe.tx - foe.x, foe.ty - foe.y) < 10) roam(world, foe, 50);
    foe.beat -= dt;
    if (foe.beat <= 0) {
      aimed(world, foe.x, foe.y, 150, 'a Shard’s bolt');
      foe.beat = world.rng.range(2.6, 3.4) / world.firePace;
    }
  },
  watcher(world, foe, dt) {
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
  },
  warden(world, foe, dt) {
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
  },
};

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** Moves and fires every foe for one step. Bosses run their own script in boss.js. */
export function updateFoes(world, dt) {
  for (const foe of world.foes) {
    if (!foe.alive) continue;
    foe.flash = Math.max(0, foe.flash - dt);
    if (foe.boss) continue;
    if (foe.phase === 'enter' && Math.hypot(foe.tx - foe.x, foe.ty - foe.y) < 6) foe.phase = 'hold';
    BEHAVIOUR[foe.type](world, foe, dt);
    if (foe.type !== 'lancer' && foe.type !== 'mirrorkin') foe.facing = angleTo(foe.x, foe.y, world.player.x, world.player.y);
  }
}

/** True when a returned bolt at (bx, by) moving (vx, vy) strikes a Mirrorkin's face, not its back. */
export function hitsMirrorFace(foe, vx, vy) {
  const incoming = Math.atan2(-vy, -vx);
  return Math.abs(wrap(incoming - foe.facing)) < 1.15;
}

/** A Splinter breaks into two Shards where it died. */
export function splitSplinter(world, foe) {
  for (const side of [-1, 1]) {
    const shard = makeFoe(world, 'shard', 0, { at: { x: foe.x, y: foe.y }, post: { x: foe.x + side * 60, y: foe.y + world.rng.range(-40, 40) } });
    shard.phase = 'hold';
    shard.beat = world.rng.range(1.2, 2);
  }
}
