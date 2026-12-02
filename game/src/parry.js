// The one rule. Click and a ring opens around the bell for a split second: every enemy bolt inside
// it turns and flies at your cursor. Clicked with the bolt almost touching you, it is a PERFECT:
// the bolt turns gold, pierces three foes and pays triple. Click at nothing and the ring locks.
import { PARRY, SCORE } from './config.js';
import { noteLedger, scoreParry } from './scoring.js';
import { strikeFoe } from './strike.js';

export function createParry() {
  return { open: 0, lock: 0, caught: 0, perfects: 0, flash: 0, whiffFlash: 0, lastWhiff: -99 };
}

/** The ring's reach and its PERFECT zone, after blessings. */
export const ringRadius = (world) => PARRY.radius + world.mods.ring;
export const perfectRadius = (world) => PARRY.perfectRadius + world.mods.perfect;

/** Sends one enemy bolt back toward the cursor as the player's own. */
function turnBolt(world, bolt, perfect) {
  const p = world.player;
  let dx = world.aimX - p.x;
  let dy = world.aimY - p.y;
  let len = Math.hypot(dx, dy);
  if (len < 8) {
    dx = -bolt.vx;
    dy = -bolt.vy;
    len = Math.hypot(dx, dy) || 1;
  }
  const speed = Math.max(PARRY.minReturnSpeed, Math.hypot(bolt.vx, bolt.vy) * PARRY.returnSpeed) * (perfect ? 1.25 : 1);
  bolt.vx = (dx / len) * speed;
  bolt.vy = (dy / len) * speed;
  bolt.friendly = true;
  bolt.gilded = perfect;
  bolt.pierce = (perfect ? 3 : 0) + world.mods.pierce;
  bolt.damage = (perfect ? 2 : 1) + world.mods.damage;
  bolt.chain = 0;
  bolt.age = 0;
  bolt.trail = [];
  if (perfect && world.mods.split) {
    // Twin Return: a gold twin peels off a few degrees to the side.
    const a = Math.atan2(bolt.vy, bolt.vx) + 0.22;
    world.bolts.push({ ...bolt, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, trail: [] });
  }
  return scoreParry(world, perfect);
}

/** Catches every enemy bolt inside the ring. At the click itself, the close ones are PERFECT. */
function sweep(world, atClick) {
  const p = world.player;
  let caught = 0;
  let perfects = 0;
  let paid = 0;
  for (const bolt of world.bolts) {
    if (bolt.friendly) continue;
    const d = Math.hypot(bolt.x - p.x, bolt.y - p.y);
    if (d > ringRadius(world) + bolt.r) continue;
    const perfect = atClick && d <= perfectRadius(world) + bolt.r;
    const got = turnBolt(world, bolt, perfect);
    caught += 1;
    if (perfect) {
      perfects += 1;
      paid += got;
    }
  }
  world.parry.perfects += perfects;
  // One stamp per click, above the bell, however many bolts it turned gold.
  if (perfects) {
    world.events.push({ type: 'perfect', x: p.x, y: p.y - 44, text: `PERFECT${perfects > 1 ? ` x${perfects}` : ''}! +${paid.toLocaleString('en-US')}` });
    noteLedger(world, `PERFECT${perfects > 1 ? ` x${perfects}` : ''}`, `${SCORE.perfect} × x${world.scoring.multiplier.toFixed(1)} × ${perfects} bolt${perfects > 1 ? 's' : ''}, gilded`, paid, 'gold');
  }
  return caught;
}

/**
 * Point-blank: a foe whose body is inside the ring when you click is struck by the ring itself.
 * A Lancer caught mid-charge breaks outright. It is the only answer to a Lancer, and the riskiest
 * play in the game, so it pays like a PERFECT.
 */
function riposte(world) {
  const p = world.player;
  let struck = 0;
  for (const foe of world.foes) {
    if (!foe.alive) continue;
    const d = Math.hypot(foe.x - p.x, foe.y - p.y);
    if (d > ringRadius(world) + foe.r) continue;
    const charging = foe.type === 'lancer' && foe.phase === 'charge';
    const hitter = { chain: 0, gilded: true };
    world.events.push({ type: 'riposte', x: foe.x, y: foe.y, text: charging ? 'RIPOSTE! LANCER BROKEN' : 'POINT BLANK!' });
    scoreParry(world, true);
    strikeFoe(world, foe, charging ? foe.hp : 2, hitter);
    struck += 1;
  }
  return struck;
}

/** Runs the parry for one step: opens the ring on a click, sweeps while open, locks on a whiff. */
export function updateParry(world, clicked, dt) {
  const parry = world.parry;
  parry.flash = Math.max(0, parry.flash - dt);
  parry.whiffFlash = Math.max(0, parry.whiffFlash - dt);
  if (parry.open > 0) {
    parry.caught += sweep(world, false);
    parry.open -= dt;
    if (parry.open <= 0) {
      if (parry.caught === 0) {
        parry.lock = PARRY.whiffLock * world.mods.whiffLock;
        parry.whiffFlash = 0.35;
        parry.lastWhiff = world.time;
        world.scoring.whiffs += 1;
        world.events.push({ type: 'whiff', x: world.player.x, y: world.player.y });
      } else {
        parry.lock = PARRY.hitLock;
      }
    }
    return;
  }
  parry.lock = Math.max(0, parry.lock - dt);
  if (!clicked || parry.lock > 0) {
    if (clicked) world.events.push({ type: 'locked', x: world.player.x, y: world.player.y });
    return;
  }
  parry.open = PARRY.window + world.mods.window;
  parry.flash = 0.22;
  parry.perfects = 0;
  parry.caught = sweep(world, true) + riposte(world);
  world.events.push({ type: 'parry', x: world.player.x, y: world.player.y, caught: parry.caught, perfects: parry.perfects });
}
