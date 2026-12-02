// The screenshot scenes behind ?shot=play|boss|over|title. Each plays the real rules forward from
// a seeded world with an autopilot at the controls (it parries a bolt as it touches the perfect
// ring, aims at the nearest foe and steps off a Lancer's line), so every frame is a real moment of
// a real run and the same seed always gives the same picture.
import { ARENA, PARRY, STEP } from './config.js';
import { makeRng } from './rng.js';
import { beginRun, createWorld, stepWorld } from './world.js';
import { absorbEvents, createFx, updateFx } from './fx.js';
import { recordScore, loadScores } from './records.js';
import { hitsMirrorFace } from './foes.js';
import { perfectRadius, ringRadius } from './parry.js';

const PILOT_TASTE = ['split', 'homing', 'ear', 'canticle', 'long', 'wide', 'bronze', 'pierce', 'patience', 'clapper', 'sanctuary', 'wind'];
/** The pilot takes what it has least of, its taste breaking ties. */
const pilotBlessing = (offer, kept) => {
  const held = (key) => kept.filter((k) => k === key).length;
  const best = [...offer].sort((a, b) => held(a) - held(b) || PILOT_TASTE.indexOf(a) - PILOT_TASTE.indexOf(b))[0];
  return offer.indexOf(best);
};

/** The pilot's choice for one step. `skill` is the share of bolts it parries at the perfect line. */
export function autopilot(world, skill, rng, miss = 0) {
  const p = world.player;
  // Aim down the line that strings the most foes together (a chain), never into a Mirrorkin's face.
  let target = world.boss;
  let best = -Infinity;
  for (const foe of world.foes) {
    if (!foe.alive || foe.boss) continue;
    const dx = foe.x - p.x;
    const dy = foe.y - p.y;
    const d = Math.hypot(dx, dy) || 1;
    let lined = 0;
    let blocked = false;
    for (const other of world.foes) {
      if (!other.alive) continue;
      const ox = other.x - p.x;
      const oy = other.y - p.y;
      const along = (ox * dx + oy * dy) / d;
      const off = Math.abs(ox * dy - oy * dx) / d;
      if (along > 0 && off < other.r + 6) {
        if (other.type === 'mirrorkin' && hitsMirrorFace(other, dx, dy)) blocked = true;
        else lined += 1;
      }
    }
    const value = blocked ? -100 : lined * 300 - d;
    if (value > best && !world.boss) {
      best = value;
      target = foe;
    }
  }
  let parry = false;
  for (const bolt of world.bolts) {
    if (bolt.friendly) continue;
    const d = Math.hypot(bolt.x - p.x, bolt.y - p.y);
    // Each bolt gets one decision: wait for the perfect line, play safe at the outer ring, or
    // (a human slip, `miss` of the time) not see it at all.
    if (bolt.pilot === undefined) bolt.pilot = rng() < miss ? 'miss' : rng() < skill ? 'perfect' : 'safe';
    if (bolt.pilot === 'miss') continue;
    const line = bolt.pilot === 'perfect' ? perfectRadius(world) + bolt.r - 3 : ringRadius(world) + bolt.r - 4;
    if (d < line && world.parry.lock <= 0 && world.parry.open <= 0) parry = true;
  }
  // Drift toward a calm spot below the centre; slide off any Lancer's line.
  let parryNow = false;
  let mx = (ARENA.x - p.x) * 0.01 + Math.sin(world.time * 0.7) * 0.8;
  let my = (ARENA.y + 70 - p.y) * 0.01 + Math.cos(world.time * 0.5) * 0.5;
  for (const foe of world.foes) {
    if (foe.type === 'lancer' && (foe.phase === 'aim' || foe.phase === 'charge')) {
      const nx = -Math.sin(foe.aimAngle);
      const ny = Math.cos(foe.aimAngle);
      const side = (p.x - foe.x) * nx + (p.y - foe.y) * ny;
      const ahead = (p.x - foe.x) * Math.cos(foe.aimAngle) + (p.y - foe.y) * Math.sin(foe.aimAngle);
      // Step just off the line, close enough that the charge passes through the ring: then riposte it.
      if (Math.abs(side) < 36 && ahead > -20) {
        mx += nx * Math.sign(side || 1) * 8;
        my += ny * Math.sign(side || 1) * 8;
      }
      const d = Math.hypot(foe.x - p.x, foe.y - p.y);
      if (foe.phase === 'charge' && d < ringRadius(world) + foe.r - 4 && world.parry.lock <= 0 && world.parry.open <= 0) parryNow = true;
      continue;
    }
    const d = Math.hypot(foe.x - p.x, foe.y - p.y);
    if (d < 90) {
      mx += ((p.x - foe.x) / d) * 2;
      my += ((p.y - foe.y) / d) * 2;
    }
  }
  const len = Math.hypot(mx, my);
  return {
    moveX: len > 0.25 ? mx / len : 0,
    moveY: len > 0.25 ? my / len : 0,
    aimX: target ? target.x : ARENA.x,
    aimY: target ? target.y : ARENA.y - 100,
    parry: parry || parryNow,
    // After a boss the pilot keeps the blessing it likes best of the three on offer.
    choose: world.phase === "bless" ? pilotBlessing(world.offer, world.blessings) : undefined,
  };
}

/** Plays forward until `until(world)` holds or `limit` seconds pass, feeding the effects. */
function play(view, skill, until, limit, rng, miss = 0) {
  const steps = Math.round(limit / STEP);
  for (let i = 0; i < steps; i += 1) {
    stepWorld(view.world, autopilot(view.world, skill, rng, miss));
    if (view.world.events.length) {
      absorbEvents(view.fx, view.world.events);
      if (view.world.events.some((e) => e.type === 'over')) {
        const result = recordScore(view.scores, view.world);
        view.scores = result.scores;
        view.rank = result.rank;
      }
      view.world.events.length = 0;
    }
    updateFx(view.fx, STEP);
    view.time += STEP;
    if (until(view.world, view.fx)) return true;
  }
  return false;
}

const SCENES = {
  /** Mid-run, wave 12 or later: a crowded window, a tell on screen, a stamp just landed. */
  play(view, rng) {
    play(view, 0.9, (w) => w.wave >= 61 && w.phase === "fight" && w.waveTime > 4, 2400, rng);
    const busy = (w, fx) => {
      const threats = w.bolts.filter((b) => !b.friendly).length;
      const mine = w.bolts.filter((b) => b.friendly).length;
      const tell = w.foes.some((f) => (f.type === 'lancer' && f.phase === 'aim') || (f.type === 'watcher' && f.phase === 'sight'));
      const stamp = fx.words.some((x) => /CHAIN|RIPOSTE/.test(x.text) && x.age < 0.35);
      return w.foes.length >= 6 && threats >= 16 && mine >= 2 && tell && stamp;
    };
    if (!play(view, 0.9, busy, 240, rng)) play(view, 0.9, (w, fx) => fx.words.some((x) => x.text.startsWith('PERFECT') && x.age < 0.2), 30, rng);
  },
  /** The Rose Engine at wave 10, mid-attack. */
  boss(view, rng) {
    play(view, 0.95, (w) => w.wave >= 10 && w.boss && w.boss.hp < w.boss.maxHp * 0.7, 1200, rng);
    play(view, 0.95, (w) => w.bolts.filter((b) => !b.friendly).length > 30 && w.bolts.some((b) => b.friendly), 20, rng);
  },
  /** The second boss has just fallen: three blessings on offer, one already kept. */
  bless(view, rng) {
    play(view, 0.95, (w) => w.phase === 'bless' && w.wave >= 10, 1500, rng);
  },
  /** A run that ends: a weaker pilot, and the game over it reaches. */
  over(view, rng) {
    play(view, 0.85, (w) => w.mode === 'over', 2000, rng, 0.012);
  },
  title(view) {
    view.world.mode = 'title';
    view.time = 0.2;
  },
};

export function runShot(name, seed, view, draw) {
  const rng = makeRng(seed * 977 + 3);
  Math.random = makeRng(seed * 31 + 11);
  view.scores = loadScores();
  view.world = createWorld(seed, 'play');
  view.fx = createFx();
  if (name !== 'title') beginRun(view.world);
  (SCENES[name] ?? SCENES.play)(view, rng);
  const go = () => {
    draw();
    window.__shotReady = true;
  };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(go));
  else requestAnimationFrame(go);
}
