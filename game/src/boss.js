// Three bosses, one every fifth wave. Each fights in named attacks with a tell first: the name
// flashes, the glass glows, then the pattern. Only bolts you send back can hurt them.
import { ARENA } from './config.js';
import { aimed, angleTo, fan, lance, ring, spiral } from './patterns.js';
import { makeFoe } from './foes.js';

export const BOSSES = [
  {
    key: 'cantor',
    name: 'THE CANTOR',
    title: 'first voice of the Hollow Choir',
    hp: 28,
    r: 52,
    points: 5000,
    attacks: [
      { name: 'HYMN OF FANS', tell: 0.9, length: 2.6, beat: 0.42, fire: (w, b) => fan(w, b.x, b.y, 5, 0.9, 165, 'the Cantor’s Hymn of Fans') },
      { name: 'TOLLING RINGS', tell: 1.0, length: 2.4, beat: 0.6, fire: (w, b, n) => ring(w, b.x, b.y, 18, 125, n * 0.17, 'the Cantor’s Tolling Rings') },
      { name: 'CALL THE CHOIR', tell: 0.8, length: 1.2, beat: 0.6, fire: (w, b, n) => n < 2 && makeFoe(w, 'choirling', angleTo(ARENA.x, ARENA.y, b.x, b.y) + (n ? 0.9 : -0.9)) },
    ],
  },
  {
    key: 'engine',
    name: 'THE ROSE ENGINE',
    title: 'a window that learned to turn',
    hp: 42,
    r: 56,
    points: 10000,
    attacks: [
      { name: 'PETAL SPIRAL', tell: 0.9, length: 3.2, beat: 0.12, fire: (w, b, n) => spiral(w, b.x, b.y, 4, 140, n * 0.21, 'the Rose Engine’s Petal Spiral') },
      { name: 'THORN CROWN', tell: 1.0, length: 2.2, beat: 0.7, fire: (w, b, n) => { ring(w, b.x, b.y, 24, 115, n * 0.13, 'the Rose Engine’s Thorn Crown'); aimed(w, b.x, b.y, 200, 'the Rose Engine’s Thorn Crown'); } },
      { name: 'SOW ROSETTES', tell: 0.8, length: 1.0, beat: 0.5, fire: (w, b, n) => n < 2 && makeFoe(w, 'rosette', angleTo(ARENA.x, ARENA.y, b.x, b.y) + Math.PI + (n ? 0.7 : -0.7)) },
    ],
  },
  {
    key: 'organ',
    name: 'THE HOLLOW ORGAN',
    title: 'the choir’s last instrument',
    hp: 58,
    r: 56,
    points: 20000,
    attacks: [
      { name: 'PIPE LANCES', tell: 1.0, length: 2.8, beat: 0.55, fire: (w, b, n) => lance(w, b.x + (n % 2 ? -34 : 34), b.y + 20, angleTo(b.x, b.y, w.player.x, w.player.y) + (n % 3 - 1) * 0.12, 'the Organ’s Pipe Lances') },
      { name: 'CHORD WALLS', tell: 1.1, length: 2.6, beat: 0.85, fire: (w, b, n) => { for (let i = 0; i < 30; i += 1) if (i % 10 > 1) spawnArc(w, b, i, n); } },
      { name: 'DIRGE', tell: 0.9, length: 3.0, beat: 0.1, fire: (w, b, n) => spiral(w, b.x, b.y, 3, 130, (n % 2 ? 1 : -1) * n * 0.19, 'the Organ’s Dirge') },
    ],
  },
];

function spawnArc(world, boss, i, n) {
  const angle = (i / 30) * Math.PI * 2 + n * 0.31;
  ring(world, boss.x, boss.y, 1, 120, angle, 'the Organ’s Chord Walls');
}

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
  const enraged = boss.hp < boss.maxHp * 0.4;
  boss.tx = ARENA.x + Math.sin(boss.drift) * 120;
  boss.ty = ARENA.y - 110 + Math.sin(boss.drift * 1.7) * 30;
  boss.x += (boss.tx - boss.x) * Math.min(1, dt * 1.5);
  boss.y += (boss.ty - boss.y) * Math.min(1, dt * 1.5);
  boss.spin += dt * (enraged ? 1.4 : 0.7);
  boss.attackT -= dt;
  if (boss.attackT <= 0) {
    boss.attack = (boss.attack + 1) % def.attacks.length;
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
