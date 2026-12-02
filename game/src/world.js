// The game state and one fixed step of it: the bell moves, the parry answers, the choir sings,
// returned bolts strike, grazes pay, a hit costs a life and names what took it.
import { ARENA, PLAYER, SCORE, STEP, WAVES } from './config.js';
import { makeRng } from './rng.js';
import { createParry, updateParry } from './parry.js';
import { createScore, decayMultiplier, scoreGraze, scoreHit, scoreWaveClear } from './scoring.js';
import { ROSTER, hitsMirrorFace, updateFoes } from './foes.js';
import { strikeFoe } from './strike.js';
import { updateBoss } from './boss.js';
import { startWave, updateWave } from './waves.js';

export function createWorld(seed, mode = 'title') {
  return {
    seed,
    rng: makeRng(seed),
    mode,
    time: 0,
    nextId: 1,
    player: { x: ARENA.x, y: ARENA.y + 120, vx: 0, vy: 0, invulnerable: 0, tilt: 0 },
    aimX: ARENA.x,
    aimY: ARENA.y - 100,
    parry: createParry(),
    scoring: createScore(),
    lives: PLAYER.lives,
    wave: 0,
    phase: 'fight',
    phaseT: 0,
    clearLines: [],
    boltPace: 1,
    firePace: 1,
    waveTime: 0,
    waveHits: 0,
    queue: [],
    foes: [],
    bolts: [],
    boss: null,
    nearest: null,
    deaths: [],
    lastDeath: null,
    /** The score once a second, for the game over graph. */
    trace: [],
    traceT: 0,
    events: [],
  };
}

/** Starts a run at wave 1 at once: there is no fade, the first step is already play. */
export function beginRun(world) {
  world.mode = 'play';
  startWave(world, 1);
}

function loseLife(world, cause) {
  const p = world.player;
  world.lives -= 1;
  world.waveHits += 1;
  const lostMultiplier = world.scoring.multiplier;
  scoreHit(world);
  const whiffedLately = world.time - world.parry.lastWhiff < 0.6;
  const death = { cause, wave: world.wave, x: p.x, y: p.y, time: world.time, lostMultiplier, whiffedLately };
  world.deaths.push(death);
  world.lastDeath = death;
  p.invulnerable = PLAYER.invulnerable;
  // Mercy: the bolts around the bell shatter, so a hit never chains into a second.
  for (const bolt of world.bolts) if (!bolt.friendly && Math.hypot(bolt.x - p.x, bolt.y - p.y) < 170) bolt.dead = true;
  world.events.push({ type: 'hit', x: p.x, y: p.y, cause });
  world.trace.push({ score: world.scoring.score, wave: world.wave });
  if (world.lives <= 0) {
    world.mode = 'over';
    world.events.push({ type: 'over' });
  }
}

function movePlayer(world, input, dt) {
  const p = world.player;
  let mx = input.moveX;
  let my = input.moveY;
  const len = Math.hypot(mx, my);
  if (len > 0) {
    mx /= len;
    my /= len;
  }
  p.vx = mx * PLAYER.speed;
  p.vy = my * PLAYER.speed;
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  p.tilt += (mx * 0.35 - p.tilt) * Math.min(1, dt * 12);
  const dx = p.x - ARENA.x;
  const dy = p.y - ARENA.y;
  const d = Math.hypot(dx, dy);
  const limit = ARENA.radius - PLAYER.drawRadius - 6;
  if (d > limit) {
    p.x = ARENA.x + (dx / d) * limit;
    p.y = ARENA.y + (dy / d) * limit;
  }
  p.invulnerable = Math.max(0, p.invulnerable - dt);
}

function moveBolts(world, dt) {
  const p = world.player;
  let nearest = null;
  let nearestD = Infinity;
  for (const bolt of world.bolts) {
    if (bolt.dead) continue;
    bolt.x += bolt.vx * dt;
    bolt.y += bolt.vy * dt;
    bolt.age += dt;
    if (bolt.friendly && bolt.trail) {
      bolt.trail.push(bolt.x, bolt.y);
      if (bolt.trail.length > 28) bolt.trail.splice(0, 2);
    }
    if (Math.hypot(bolt.x - ARENA.x, bolt.y - ARENA.y) > ARENA.radius + 14 || bolt.age > 9) {
      bolt.dead = true;
      continue;
    }
    if (bolt.friendly) {
      for (const foe of world.foes) {
        if (!foe.alive || bolt.dead || bolt.lastHit === foe.id) continue;
        if (Math.hypot(foe.x - bolt.x, foe.y - bolt.y) > foe.r + bolt.r) continue;
        if (foe.type === 'mirrorkin' && !foe.boss && hitsMirrorFace(foe, bolt.vx, bolt.vy)) {
          bolt.friendly = false;
          bolt.gilded = false;
          bolt.vx = -bolt.vx * 0.45;
          bolt.vy = -bolt.vy * 0.45;
          bolt.cause = 'your own bolt, sent back by a Mirrorkin’s face';
          bolt.grazed = false;
          foe.flash = 0.2;
          world.events.push({ type: 'mirror', x: bolt.x, y: bolt.y });
          break;
        }
        bolt.lastHit = foe.id;
        strikeFoe(world, foe, bolt.damage, bolt);
        if (bolt.pierce > 0) bolt.pierce -= 1;
        else bolt.dead = true;
      }
      continue;
    }
    const d = Math.hypot(bolt.x - p.x, bolt.y - p.y);
    if (d < nearestD) {
      nearestD = d;
      nearest = bolt;
    }
    if (p.invulnerable > 0) continue;
    if (d < PLAYER.hitRadius + bolt.r * 0.7) {
      bolt.dead = true;
      loseLife(world, bolt.cause);
      if (world.mode !== 'play') return;
    } else if (!bolt.grazed && d < SCORE.grazeRadius) {
      bolt.grazed = true;
      scoreGraze(world, bolt.x, bolt.y);
    }
  }
  world.nearest = nearest && nearestD < 220 ? nearest : null;
  world.bolts = world.bolts.filter((bolt) => !bolt.dead);
}

function touchFoes(world) {
  const p = world.player;
  if (p.invulnerable > 0) return;
  for (const foe of world.foes) {
    if (!foe.alive) continue;
    if (Math.hypot(foe.x - p.x, foe.y - p.y) < foe.r + PLAYER.hitRadius) {
      const cause = foe.boss ? `touching ${foe.boss.name.toLowerCase()}` : foe.type === 'lancer' && foe.phase === 'charge' ? 'a Lancer’s charge' : `touching a ${ROSTER[foe.type].name}`;
      loseLife(world, cause);
      return;
    }
  }
}

/** One fixed step of play. `input` gives movement, the cursor and whether parry was clicked. */
export function stepWorld(world, input) {
  const dt = STEP;
  if (world.mode !== 'play') return;
  world.time += dt;
  world.traceT -= dt;
  if (world.traceT <= 0) {
    world.traceT = 1;
    world.trace.push({ score: world.scoring.score, wave: world.wave });
  }
  world.aimX = input.aimX;
  world.aimY = input.aimY;
  movePlayer(world, input, dt);
  updateParry(world, input.parry, dt);
  updateFoes(world, dt);
  updateBoss(world, dt);
  moveBolts(world, dt);
  if (world.mode !== 'play') return;
  touchFoes(world);
  if (world.mode !== 'play') return;
  decayMultiplier(world, dt);
  world.foes = world.foes.filter((foe) => foe.alive);
  if (world.phase === 'fight') {
    if (updateWave(world, dt)) {
      world.phase = 'clear';
      world.phaseT = WAVES.intermission;
      world.clearLines = scoreWaveClear(world);
      world.events.push({ type: 'clear', wave: world.wave, lines: world.clearLines });
    }
  } else {
    world.phaseT -= dt;
    if (world.phaseT <= 0) {
      world.phase = 'fight';
      startWave(world, world.wave + 1);
    }
  }
}
