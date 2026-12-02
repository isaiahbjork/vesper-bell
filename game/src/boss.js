// The boss script: one boss every fifth wave, each fighting in named attacks with a tell first
// (the name flashes, the glass glows, then the pattern), in three phases. Only bolts you send back
// can hurt them. The bosses themselves live one to a file under bosses/.
import { CANTOR } from './bosses/cantor.js';
import { ROSE_ENGINE } from './bosses/engine.js';
import { HOLLOW_ORGAN } from './bosses/organ.js';
import { ARENA } from './config.js';
import { makeFoe } from './foes.js';

/** The three, in the order they come: one every fifth wave, round and round. */
export const BOSSES = [CANTOR, ROSE_ENGINE, HOLLOW_ORGAN];

/** 1 above two thirds of its glass, 2 above one third, 3 below. */
export const bossPhase = (boss) => (boss.hp > boss.maxHp * 0.66 ? 1 : boss.hp > boss.maxHp * 0.33 ? 2 : 3);

/** Puts the boss for `wave` into the window; returns it. Encore loops come back tougher. */
export function spawnBoss(world, wave) {
  const index = (Math.floor(wave / 5) - 1) % BOSSES.length;
  const loop = Math.floor((Math.floor(wave / 5) - 1) / BOSSES.length);
  const def = BOSSES[index];
  const boss = makeFoe(world, 'warden', -Math.PI / 2, { at: { x: ARENA.x, y: ARENA.y - ARENA.radius - 40 }, post: { x: ARENA.x, y: ARENA.y - 120 } });
  boss.boss = def;
  boss.r = def.r;
  boss.hp = boss.maxHp = Math.round(def.hp * (1 + loop * 0.5));
  boss.points = def.points * (loop + 1);
  boss.attack = -1;
  boss.attackT = 0;
  boss.shots = 0;
  boss.beatT = 0;
  boss.drift = 0;
  world.boss = boss;
  world.events.push({ type: 'boss', name: def.name, title: def.title });
  return boss;
}

/** One step of the boss's script: drift, pick the next attack, tell it, then sing it. */
export function updateBoss(world, dt) {
  const boss = world.boss;
  if (!boss || !boss.alive) return;
  const def = boss.boss;
  boss.drift += dt * 0.5;
  // Three phases: the full script, then a fourth attack unlocks, then enraged and faster.
  const phase = bossPhase(boss);
  if (phase !== boss.phaseNow) {
    if (boss.phaseNow) world.events.push({ type: 'phase', x: boss.x, y: boss.y, text: phase === 2 ? `PHASE 2/3 — ${def.attacks[3].name}` : 'PHASE 3/3 — ENRAGED' });
    boss.phaseNow = phase;
  }
  const enraged = phase === 3;
  boss.tx = ARENA.x + Math.sin(boss.drift) * 120;
  boss.ty = ARENA.y - 110 + Math.sin(boss.drift * 1.7) * 30;
  boss.x += (boss.tx - boss.x) * Math.min(1, dt * 1.5);
  boss.y += (boss.ty - boss.y) * Math.min(1, dt * 1.5);
  boss.spin += dt * (enraged ? 1.4 : 0.7);
  boss.attackT -= dt;
  if (boss.attackT <= 0) {
    const open = phase >= 2 ? def.attacks.length : def.attacks.length - 1;
    boss.attack = (boss.attack + 1) % open;
    const attack = def.attacks[boss.attack];
    boss.telling = attack.tell * (enraged ? 0.75 : 1);
    boss.attackT = boss.telling + attack.length;
    boss.shots = 0;
    boss.beatT = 0;
    world.events.push({ type: 'attack', name: attack.name, x: boss.x, y: boss.y });
  }
  const attack = def.attacks[boss.attack];
  if (boss.telling > 0) {
    boss.telling -= dt;
    boss.charge = 1 - Math.max(0, boss.telling) / attack.tell;
    return;
  }
  boss.charge = 0;
  boss.beatT -= dt;
  if (boss.beatT <= 0) {
    attack.fire(world, boss, boss.shots);
    boss.shots += 1;
    boss.beatT = attack.beat * (enraged ? 0.8 : 1) / world.firePace;
  }
}
