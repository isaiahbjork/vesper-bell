// The score pays for risk: a PERFECT (the bolt almost touching you when you click) is worth five
// GOODs, a graze feeds the multiplier, and one returned bolt that kills again and again pays its
// chain count times over. Getting hit drops the multiplier to x1. Every point is filed under where
// it came from, for the game over tally.
import { PLAYER, SCORE } from './config.js';
import { ROSTER } from './foes.js';

export function createScore() {
  return {
    score: 0,
    multiplier: 1,
    peakMultiplier: 1,
    sinceParry: 0,
    perfects: 0,
    goods: 0,
    whiffs: 0,
    grazes: 0,
    kills: 0,
    bestChain: 0,
    nextLife: 0,
    fromKills: 0,
    fromChains: 0,
    fromPerfects: 0,
    fromParries: 0,
    fromBonus: 0,
  };
}

const bump = (s, amount) => {
  s.multiplier = Math.min(SCORE.multiplierMax, s.multiplier + amount);
  s.peakMultiplier = Math.max(s.peakMultiplier, s.multiplier);
};

/** Adds points under `bucket` and hands out a life at each threshold. Returns the points added. */
export function award(world, points, bucket) {
  const s = world.scoring;
  const gained = Math.round(points);
  s.score += gained;
  s[bucket] += gained;
  while (s.nextLife < PLAYER.extraLifeAt.length && s.score >= PLAYER.extraLifeAt[s.nextLife]) {
    s.nextLife += 1;
    world.lives += 1;
    world.events.push({ type: 'life', x: world.player.x, y: world.player.y - 30 });
  }
  return gained;
}

/** Pays one caught bolt. Returns the points, so one click's catches can be stamped together. */
export function scoreParry(world, perfect) {
  const s = world.scoring;
  s.sinceParry = 0;
  if (perfect) {
    s.perfects += 1;
    bump(s, SCORE.perfectMultiplier);
    return award(world, SCORE.perfect * s.multiplier, 'fromPerfects');
  }
  s.goods += 1;
  bump(s, SCORE.goodMultiplier);
  return award(world, SCORE.good * s.multiplier, 'fromParries');
}

export function scoreGraze(world, x, y) {
  const s = world.scoring;
  s.grazes += 1;
  bump(s, SCORE.grazeMultiplier);
  award(world, SCORE.graze * s.multiplier * world.mods.grazePay, 'fromParries');
  world.events.push({ type: 'graze', x, y });
}

/** Writes one payout into the risk ledger the HUD shows: what paid, the sum behind it, the total. */
export function noteLedger(world, label, math, got, kind) {
  world.ledger.push({ label, math, got, kind });
  if (world.ledger.length > 6) world.ledger.shift();
}

/** A returned bolt killed `foe`; `chain` is how many this bolt has now killed. */
export function scoreKill(world, foe, chain, gilded) {
  const s = world.scoring;
  s.kills += 1;
  s.bestChain = Math.max(s.bestChain, chain);
  const base = foe.points * (gilded ? 3 : 1) * s.multiplier;
  const step = chain > 1 ? chain - 1 + world.mods.chain : 0;
  const got = award(world, base, 'fromKills') + (step > 0 ? award(world, base * step, 'fromChains') : 0);
  const text = foe.boss ? `${foe.boss.name} BROKEN! +${got.toLocaleString('en-US')}` : chain > 1 ? `CHAIN x${chain + world.mods.chain}! +${got.toLocaleString('en-US')}` : `+${got.toLocaleString('en-US')}`;
  const name = foe.boss ? foe.boss.name.replace('THE ', '') : `${foe.elite ? 'Gilded ' : ''}${ROSTER[foe.type].name}`;
  const math = `${name} ${foe.points}${gilded ? ' x3 gold' : ''} × x${s.multiplier.toFixed(1)}${chain > 1 ? ` × ${chain + world.mods.chain}` : ''}`;
  noteLedger(world, foe.boss ? 'BOSS' : chain > 1 ? `CHAIN x${chain + world.mods.chain}` : gilded ? 'GOLD BOLT' : 'BREAK', math, got, chain > 1 ? 'chain' : gilded ? 'gold' : 'plain');
  world.events.push({ type: 'kill', x: foe.x, y: foe.y, text, chain, gilded, foe: foe.type, boss: !!foe.boss, bossKey: foe.boss?.key, elite: !!foe.elite });
}

export function scoreHit(world) {
  world.scoring.multiplier = 1;
}

/** The multiplier holds for a while after each parry, then drains toward x1. */
export function decayMultiplier(world, dt) {
  const s = world.scoring;
  s.sinceParry += dt;
  if (s.sinceParry > SCORE.decayDelay + world.mods.hold) s.multiplier = Math.max(1, s.multiplier - SCORE.decayPerSecond * dt);
}

/** Wave clear bonus: a no-hit bonus and a speed bonus. Returns the lines to show. */
export function scoreWaveClear(world) {
  const lines = [];
  const speed = Math.max(0, Math.round((40 - world.waveTime) * SCORE.waveClearPerSecond));
  if (speed > 0) lines.push(['SPEED', award(world, speed, 'fromBonus')]);
  if (world.waveHits === 0) lines.push(['NO HIT', award(world, SCORE.noHitWave * world.wave, 'fromBonus')]);
  return lines;
}
