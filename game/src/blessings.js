// Blessings: after every boss the window offers three, you keep one. Each bends the one rule a
// little (a wider ring, a longer toll, a bolt that splits on return), so no two long runs play
// the same. Every blessing is a number the parry, scoring and bolts read through `mods`.
import { ARENA } from './config.js';

export const BLESSINGS = [
  { key: 'wide', name: 'WIDE PEAL', text: 'ring +12% wider', apply: (m) => { m.ring += 6; } },
  { key: 'long', name: 'LONG TOLL', text: 'ring stays open +40%', apply: (m) => { m.window += 0.06; } },
  { key: 'ear', name: 'GOLDEN EAR', text: 'PERFECT zone +6 px', apply: (m) => { m.perfect += 6; } },
  { key: 'clapper', name: 'QUICK CLAPPER', text: 'whiff lock halved', apply: (m) => { m.whiffLock *= 0.5; } },
  { key: 'split', name: 'TWIN RETURN', text: 'a PERFECT bolt splits in two', apply: (m) => { m.split = true; } },
  { key: 'bronze', name: 'HEAVY BRONZE', text: 'returned bolts +1 damage', apply: (m) => { m.damage += 1; } },
  { key: 'pierce', name: 'THREADED', text: 'every return pierces 1 more', apply: (m) => { m.pierce += 1; } },
  { key: 'sanctuary', name: 'SANCTUARY', text: 'grazes reach +8 px, pay x2', apply: (m) => { m.graze += 8; m.grazePay *= 2; } },
  { key: 'patience', name: 'PATIENCE', text: 'multiplier holds +2 s', apply: (m) => { m.hold += 2; } },
  { key: 'wind', name: 'SECOND WIND', text: 'one more bell, now', apply: (m, world) => { world.lives += 1; } },
  { key: 'canticle', name: 'CANTICLE', text: 'chains pay one step more', apply: (m) => { m.chain += 1; } },
  { key: 'homing', name: 'LODESTONE', text: 'returns bend toward foes', apply: (m) => { m.homing += 1.6; } },
];

/** The neutral modifiers: a run with no blessing plays by these. */
export function createMods() {
  return { ring: 0, window: 0, perfect: 0, whiffLock: 1, split: false, damage: 0, pierce: 0, graze: 0, grazePay: 1, hold: 0, chain: 0, homing: 0 };
}

/** Three blessings the run does not have yet, drawn from the world's own seed. */
export function offerBlessings(world) {
  // Fresh blessings first; once a run holds all twelve, any of them can stack again.
  const fresh = BLESSINGS.filter((b) => !world.blessings.includes(b.key));
  const pool = fresh.length >= 3 ? fresh : [...fresh, ...BLESSINGS.filter((b) => !fresh.includes(b))];
  const offer = [];
  while (offer.length < 3 && pool.length > 0) offer.push(pool.splice(Math.floor(world.rng() * pool.length), 1)[0].key);
  return offer;
}

/** Keeps the chosen blessing and applies it at once. */
export function takeBlessing(world, key) {
  const blessing = BLESSINGS.find((b) => b.key === key);
  if (!blessing) return;
  world.blessings.push(key);
  blessing.apply(world.mods, world);
  world.events.push({ type: 'blessing', name: blessing.name, text: blessing.text });
}

export const blessingByKey = (key) => BLESSINGS.find((b) => b.key === key);

/** Where the three offered cards sit over the window: one shared layout for drawing and clicking. */
export function blessCardRect(i) {
  const w = 150;
  const gap = 14;
  const left = ARENA.x - (3 * w + 2 * gap) / 2;
  return { x: left + i * (w + gap), y: ARENA.y - 76, w, h: 176 };
}

/** The card under the cursor, or -1. */
export function blessCardAt(x, y) {
  for (let i = 0; i < 3; i += 1) {
    const r = blessCardRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}
