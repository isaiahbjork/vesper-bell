// The cabinet HUD, carved in the same limestone as the window: score at the top centre with the
// high score beside it, lives in the top-left corner, the wave in the top-right, credits in the
// bottom-right. Parchment cards down each side say the one rule, what pays, the nearest threat,
// the choir on the board and why you died.
import { ARENA, COLORS, PARRY, SCORE, VIEW, WAVES } from './config.js';
import { BESTIARY, ROSTER } from './foes.js';
import { SHAPES } from './art.js';
import { BLESSINGS, blessingByKey } from './blessings.js';
import { MEDALS } from './medals.js';
import { bossPhase } from './boss.js';

export const FONT_NUM = '"Barlow Condensed", "Arial Narrow", sans-serif';
export const FONT_TITLE = '"Fraunces", Georgia, serif';

export const fmt = (n) => Math.round(n).toLocaleString('en-US');

/** Plain ink on stone or paper. */
export function ink(ctx, str, x, y, size, color = COLORS.ink, align = 'left', weight = 700, font = FONT_NUM) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

/** A stamped word on the board: bright fill, heavy dark edge, so it reads over any glass. */
export function stamp(ctx, str, x, y, size, color, align = 'center', font = FONT_NUM, weight = 800) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  if (font === FONT_TITLE) {
    // The serif's overlapping contours tear under a stroke, so it gets a hard drop shadow instead.
    ctx.fillStyle = COLORS.lead;
    for (const [dx, dy] of [[-2, -2], [2, -2], [-2, 2], [2, 2], [0, 3], [3, 4], [5, 6]]) ctx.fillText(str, x + dx, y + dy);
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
    return;
  }
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(4, size / 4.5);
  ctx.strokeStyle = COLORS.lead;
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

/** Kept for older callers: a stamp at the given size. */
export const text = (ctx, str, x, y, size, color, align = 'left', weight = 700, font = FONT_NUM) => stamp(ctx, str, x, y, size, color, align, font, weight);

/** A parchment card with a coloured header strip and a hard drop shadow. */
export function card(ctx, x, y, w, h, title, edge) {
  ctx.fillStyle = 'rgba(60,35,15,0.28)';
  ctx.fillRect(x + 4, y + 4, w, h);
  ctx.fillStyle = COLORS.paper;
  ctx.fillRect(x, y, w, h);
  if (title) {
    ctx.fillStyle = edge;
    ctx.fillRect(x, y, w, 22);
    ink(ctx, title, x + 8, y + 17, 15, COLORS.light, 'left', 700);
  }
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = COLORS.lead;
  ctx.strokeRect(x, y, w, h);
}

/** A small bell icon for the lives counter. */
export function bellIcon(ctx, x, y, s, lit = true) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-5, -12);
  ctx.quadraticCurveTo(0, -17, 5, -12);
  ctx.quadraticCurveTo(8, -2, 12, 8);
  ctx.lineTo(-12, 8);
  ctx.quadraticCurveTo(-8, -2, -5, -12);
  ctx.closePath();
  ctx.fillStyle = lit ? COLORS.gold : 'rgba(255,255,255,0.35)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = lit ? COLORS.lead : COLORS.dim;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 10, 3, 0, Math.PI * 2);
  ctx.fillStyle = lit ? COLORS.player : 'rgba(255,255,255,0.35)';
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function topBand(ctx, world, hi) {
  ctx.fillStyle = '#e4d0a6';
  ctx.fillRect(0, 0, VIEW.width, 54);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(0, 0, VIEW.width, 3);
  ctx.fillStyle = COLORS.lead;
  ctx.fillRect(0, 54, VIEW.width, 3);

  // Lives: the top-left corner.
  ink(ctx, 'LIVES', 14, 17, 13, COLORS.dim, 'left', 700);
  // Up to five bell icons; past that the count says the rest.
  const icons = Math.min(5, Math.max(world.lives, 3));
  for (let i = 0; i < icons; i += 1) bellIcon(ctx, 28 + i * 30, 36, 1.05, i < world.lives);
  const after = 28 + icons * 30 - 8;
  if (world.lives === 1) ink(ctx, 'LAST BELL!', after, 44, 17, COLORS.threat, 'left', 800);
  else ink(ctx, `x${world.lives}`, after, 44, 20, COLORS.ink, 'left', 800);

  // Score: the top centre, with the high score beside it.
  ink(ctx, 'SCORE', VIEW.width / 2, 15, 13, COLORS.dim, 'center', 700);
  ink(ctx, fmt(world.scoring.score), VIEW.width / 2, 49, 40, COLORS.ink, 'center', 800);
  ink(ctx, 'HI-SCORE', VIEW.width / 2 + 128, 22, 13, COLORS.dim, 'left', 700);
  ink(ctx, fmt(Math.max(hi, world.scoring.score)), VIEW.width / 2 + 128, 45, 22, COLORS.goldDeep, 'left', 800);
  ink(ctx, 'MULT', VIEW.width / 2 - 128, 22, 13, COLORS.dim, 'right', 700);
  ink(ctx, `x${world.scoring.multiplier.toFixed(1)}`, VIEW.width / 2 - 128, 45, 22, world.scoring.multiplier >= 4 ? COLORS.goldDeep : COLORS.ink, 'right', 800);

  // Wave: the top-right corner.
  const wave = Math.max(1, world.wave);
  ink(ctx, 'WAVE', VIEW.width - 14, 20, 14, COLORS.dim, 'right', 700);
  const encore = wave > WAVES.total;
  ink(ctx, encore ? `ENCORE ${wave - WAVES.total}` : `${String(wave).padStart(2, '0')}/${WAVES.total}`, VIEW.width - 14, 47, 30, COLORS.ink, 'right', 800);
  const boss = wave % WAVES.bossEvery === 0;
  ink(ctx, boss ? 'BOSS WAVE' : `${world.foes.length + world.queue.length} FOES LEFT`, VIEW.width - (encore ? 160 : 110), 44, 15, boss ? COLORS.threat : COLORS.dim, 'right', 700);
}

/** Lines of the one-rule card, wrapped by hand to fit. */
function ruleCard(ctx) {
  card(ctx, 12, 66, 200, 120, 'ONE RULE', COLORS.playerDeep);
  ink(ctx, 'NO GUN. CLICK TO RING.', 22, 110, 21, COLORS.ink, 'left', 800);
  ink(ctx, 'Every bolt inside the ring', 22, 134, 16, COLORS.ink, 'left', 600);
  ink(ctx, 'flies back at your cursor.', 22, 153, 16, COLORS.ink, 'left', 600);
  ink(ctx, 'Late click = PERFECT.', 22, 175, 16, COLORS.goldDeep, 'left', 800);
}

function riskCard(ctx, world) {
  const s = world.scoring;
  card(ctx, 12, 196, 200, 214, 'RISK PAYS', COLORS.goldDeep);
  ink(ctx, `x${s.multiplier.toFixed(1)}`, 22, 254, 42, s.multiplier >= 4 ? COLORS.goldDeep : COLORS.ink, 'left', 800);
  const holding = s.sinceParry < 2.5;
  ink(ctx, holding ? 'HOLDING' : 'DRAINING', 202, 236, 15, holding ? COLORS.good : COLORS.warn, 'right', 800);
  ink(ctx, `peak x${s.peakMultiplier.toFixed(1)}`, 202, 254, 14, COLORS.dim, 'right', 700);
  ctx.fillStyle = '#e6d6b4';
  ctx.fillRect(22, 262, 180, 9);
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(22, 262, 180 * Math.min(1, s.multiplier / SCORE.multiplierMax), 9);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = COLORS.lead;
  ctx.strokeRect(22, 262, 180, 9);
  const rows = [
    ['PERFECT', `+${SCORE.perfectMultiplier}x · gold bolt x3`, COLORS.goldDeep],
    ['GOOD', `+${SCORE.goodMultiplier}x`, COLORS.playerDeep],
    ['GRAZE', '+0.02x · pass close', COLORS.ink],
    ['CHAIN', '2nd kill x2, 3rd x3', COLORS.playerDeep],
    ['WHIFF', 'ring locks 0.5 s', COLORS.warn],
    ['HIT', 'multiplier to x1', COLORS.threat],
  ];
  rows.forEach(([k, v, c], i) => {
    ink(ctx, k, 22, 294 + i * 19, 15, c, 'left', 800);
    ink(ctx, v, 82, 294 + i * 19, 14, COLORS.ink, 'left', 600);
  });
}

/** What this run has kept: its blessings (one per boss) and its medals. */
function runCard(ctx, world) {
  card(ctx, 12, 420, 200, 104, `BLESSINGS ${new Set(world.blessings).size}/${BLESSINGS.length}`, COLORS.good);
  // Newest first, a blessing kept twice shown once with its count.
  const counts = {};
  for (const key of world.blessings) counts[key] = (counts[key] ?? 0) + 1;
  const kept = [...new Set([...world.blessings].reverse())].slice(0, 2).map((key) => ({ ...blessingByKey(key), name: `${blessingByKey(key).name}${counts[key] > 1 ? ` x${counts[key]}` : ''}` }));
  if (kept.length === 0) {
    ink(ctx, 'none yet', 22, 462, 17, COLORS.dim, 'left', 800);
    ink(ctx, 'beat a boss, keep 1 of 3', 22, 482, 15, COLORS.dim, 'left', 600);
  }
  kept.forEach((b, i) => {
    ink(ctx, b.name, 22, 460 + i * 19, 15, COLORS.good, 'left', 800);
    ink(ctx, b.text.length > 15 ? `${b.text.slice(0, 14)}…` : b.text, 202, 460 + i * 19, 13, COLORS.dim, 'right', 600);
  });
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(13, 500, 198, 23);
  ink(ctx, `MEDALS ${world.medals.length}/${MEDALS.length}`, 22, 517, 16, COLORS.ink, 'left', 800);
  ink(ctx, `chain best x${world.scoring.bestChain}`, 202, 517, 14, COLORS.ink, 'right', 700);
}

/** A medal just earned: a gold ribbon low over the window. */
function medalToast(ctx, fx) {
  const m = fx.medal;
  if (!m) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, m.age * 6, (m.life - m.age) * 3);
  const w = 330;
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(ARENA.x - w / 2, 506, w, 40);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = COLORS.lead;
  ctx.strokeRect(ARENA.x - w / 2, 506, w, 40);
  ink(ctx, `MEDAL · ${m.name}`, ARENA.x, 525, 18, COLORS.ink, 'center', 800);
  ink(ctx, m.text, ARENA.x, 541, 13, COLORS.ink, 'center', 600);
  ctx.restore();
}

/** The threat that will reach the bell first, and how soon: a bolt closing in, a Lancer or Watcher about to strike. */
export function nearestThreat(world) {
  const p = world.player;
  let best = null;
  for (const bolt of world.bolts) {
    if (bolt.friendly) continue;
    const dx = p.x - bolt.x;
    const dy = p.y - bolt.y;
    const d = Math.hypot(dx, dy);
    const closing = (bolt.vx * dx + bolt.vy * dy) / (d || 1);
    if (closing <= 20) continue;
    const t = Math.max(0, d - PARRY.perfectRadius) / closing;
    if (!best || t < best.t) best = { t, d, name: bolt.cause.replace(/^(a|an|the) /i, ''), x: bolt.x, y: bolt.y, what: bolt };
  }
  for (const foe of world.foes) {
    if (!foe.alive || foe.boss) continue;
    if ((foe.type === 'lancer' && foe.phase === 'aim') || (foe.type === 'watcher' && foe.phase === 'sight')) {
      const t = (1 - foe.charge) * (foe.type === 'lancer' ? 0.85 : 1.1);
      if (!best || t < best.t) best = { t, d: Math.hypot(p.x - foe.x, p.y - foe.y), name: foe.type === 'lancer' ? 'Lancer charge' : 'Watcher lance', x: foe.x, y: foe.y, what: foe };
    }
  }
  return best;
}

function threatCard(ctx, world) {
  card(ctx, 748, 66, 200, 92, 'NEAREST THREAT', COLORS.threat);
  const threat = nearestThreat(world);
  if (!threat) {
    ink(ctx, 'clear', 758, 112, 20, COLORS.good, 'left', 800);
    ink(ctx, 'nothing closing on you', 758, 134, 15, COLORS.dim, 'left', 600);
    return;
  }
  const name = threat.name.length > 24 ? `${threat.name.slice(0, 23)}…` : threat.name;
  ink(ctx, name.toUpperCase(), 758, 110, 17, COLORS.threat, 'left', 800);
  ink(ctx, `${threat.t.toFixed(1)} s`, 758, 144, 30, COLORS.ink, 'left', 800);
  ink(ctx, `${Math.round(threat.d)} px away`, 938, 140, 15, COLORS.dim, 'right', 700);
}

function choirCard(ctx, world, time) {
  if (world.boss) {
    const b = world.boss;
    card(ctx, 748, 166, 200, 244, 'BOSS', COLORS.threat);
    ink(ctx, b.boss.name, 758, 210, 21, COLORS.threat, 'left', 800);
    ink(ctx, b.boss.title, 758, 230, 14, COLORS.dim, 'left', 600);
    ctx.fillStyle = '#e6d6b4';
    ctx.fillRect(758, 240, 180, 14);
    ctx.fillStyle = COLORS.threat;
    ctx.fillRect(758, 240, 180 * (b.hp / b.maxHp), 14);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = COLORS.lead;
    ctx.strokeRect(758, 240, 180, 14);
    const phase = bossPhase(b);
    ink(ctx, `PHASE ${phase}/3`, 758, 272, 17, phase === 3 ? COLORS.threat : COLORS.ink, 'left', 800);
    ink(ctx, `${b.hp} / ${b.maxHp}`, 938, 272, 14, COLORS.dim, 'right', 700);
    ink(ctx, 'ATTACKS', 758, 294, 14, COLORS.dim, 'left', 700);
    b.boss.attacks.forEach((attack, i) => {
      const now = i === b.attack;
      const locked = i === 3 && phase < 2;
      ink(ctx, `${now ? '▶ ' : ''}${attack.name}${locked ? '  (phase 2)' : ''}`, 758, 314 + i * 20, 15, now ? COLORS.warn : locked ? COLORS.dim : COLORS.ink, 'left', now ? 800 : 600);
    });
    ink(ctx, 'Only returned bolts hurt it.', 758, 398, 14, COLORS.dim, 'left', 600);
    return;
  }
  const counts = {};
  let gilded = 0;
  for (const foe of world.foes) {
    if (!foe.alive || foe.boss) continue;
    counts[foe.type] = (counts[foe.type] ?? 0) + 1;
    if (foe.elite) gilded += 1;
  }
  card(ctx, 748, 166, 200, 116, `ON THE BOARD${gilded ? ` · ${gilded} GILDED` : ''}`, COLORS.ink);
  // Two columns of four: every kind met so far, lit when it is on the board.
  BESTIARY.forEach((type, i) => {
    const x = 758 + (i % 2) * 96;
    const y = 204 + Math.floor(i / 2) * 22;
    const n = counts[type] ?? 0;
    const met = ROSTER[type].wave <= Math.max(1, world.wave);
    ctx.save();
    ctx.globalAlpha = n ? 1 : met ? 0.45 : 0.15;
    ctx.translate(x + 9, y - 5);
    ctx.scale(0.5, 0.5);
    SHAPES[type](ctx, { r: ROSTER[type].r, charge: 0, spin: time, facing: 0 });
    ctx.restore();
    ink(ctx, ROSTER[type].name, x + 22, y + 1, 14, n ? COLORS.ink : COLORS.dim, 'left', 700);
    if (n) ink(ctx, `x${n}`, x + 92, y + 1, 14, COLORS.threat, 'right', 800);
  });
  ledgerCard(ctx, world);
}

/** The risk ledger: the last three payouts, each with the sum that made it. */
function ledgerCard(ctx, world) {
  card(ctx, 748, 290, 200, 120, 'RISK LEDGER', COLORS.goldDeep);
  const rows = world.ledger.slice(-3).reverse();
  if (rows.length === 0) ink(ctx, 'no payouts yet', 758, 332, 15, COLORS.dim, 'left', 700);
  const tint = { chain: COLORS.playerDeep, gold: COLORS.goldDeep, plain: COLORS.ink };
  rows.forEach((row, i) => {
    const y = 330 + i * 30;
    ink(ctx, row.label, 758, y, 16, tint[row.kind], 'left', 800);
    ink(ctx, `+${fmt(row.got)}`, 938, y, 16, COLORS.ink, 'right', 800);
    const math = row.math.length > 34 ? `${row.math.slice(0, 33)}…` : row.math;
    ink(ctx, math, 758, y + 14, 12, COLORS.dim, 'left', 700);
  });
}

function diedCard(ctx, world) {
  card(ctx, 748, 420, 200, 104, 'WHY YOU DIED', COLORS.ink);
  const deaths = world.deaths.slice(-3).reverse();
  if (deaths.length === 0) {
    ink(ctx, 'not yet', 758, 462, 18, COLORS.good, 'left', 800);
    ink(ctx, 'a hit costs a bell and', 758, 484, 15, COLORS.dim, 'left', 600);
    ink(ctx, 'drops the multiplier to x1', 758, 503, 15, COLORS.dim, 'left', 600);
    return;
  }
  deaths.forEach((d, i) => {
    const cause = d.cause.replace(/^(a|an|the) /i, '');
    ink(ctx, `W${d.wave}`, 758, 460 + i * 21, 15, COLORS.threat, 'left', 800);
    ink(ctx, cause.length > 24 ? `${cause.slice(0, 23)}…` : cause, 796, 460 + i * 21, 15, COLORS.ink, 'left', 600);
  });
}

function bottomBar(ctx) {
  ctx.fillStyle = '#e4d0a6';
  ctx.fillRect(0, VIEW.height - 26, VIEW.width, 26);
  ctx.fillStyle = COLORS.lead;
  ctx.fillRect(0, VIEW.height - 27, VIEW.width, 2);
  const keys = [['WASD', 'move'], ['CLICK', 'ring / parry'], ['MOUSE', 'aim the return'], ['R', 'restart at once'], ['P', 'pause'], ['M', 'mute']];
  let x = 14;
  ctx.font = `700 14px ${FONT_NUM}`;
  for (const [k, v] of keys) {
    const w = ctx.measureText(k).width + 10;
    ctx.fillStyle = COLORS.ink;
    ctx.fillRect(x, VIEW.height - 21, w, 17);
    ink(ctx, k, x + 5, VIEW.height - 8, 14, COLORS.light, 'left', 700);
    x += w + 5;
    ink(ctx, v, x, VIEW.height - 8, 14, COLORS.ink, 'left', 600);
    x += ctx.measureText(v).width + 16;
  }
  ink(ctx, 'CREDITS 01', VIEW.width - 14, VIEW.height - 8, 16, COLORS.ink, 'right', 800);
}

function banner(ctx, fx) {
  const b = fx.banner;
  if (!b) return;
  const fade = Math.min(1, b.age * 5, (b.life - b.age) * 3);
  ctx.save();
  ctx.globalAlpha = fade;
  const y = ARENA.y - 34;
  const edge = b.boss ? COLORS.threat : b.clear ? COLORS.good : COLORS.goldDeep;
  card(ctx, ARENA.x - 200, y - 46, 400, b.sub ? 82 : 58, null, edge);
  ctx.fillStyle = edge;
  ctx.fillRect(ARENA.x - 200, y - 46, 400, 6);
  ink(ctx, b.title, ARENA.x, y - 2, 34, b.boss ? COLORS.threat : COLORS.ink, 'center', 700, FONT_TITLE);
  if (b.sub) ink(ctx, b.sub, ARENA.x, y + 24, 16, b.clear ? COLORS.good : COLORS.ink, 'center', 700);
  ctx.restore();
}

function callout(ctx, fx) {
  const c = fx.callout;
  if (!c) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, (c.life - c.age) * 2);
  ctx.fillStyle = COLORS.threat;
  ctx.fillRect(ARENA.x - 190, 64, 380, 28);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = COLORS.lead;
  ctx.strokeRect(ARENA.x - 190, 64, 380, 28);
  ink(ctx, c.text, ARENA.x, 84, 17, COLORS.light, 'center', 800);
  ctx.restore();
}

export function drawHud(ctx, world, fx, hi, time) {
  topBand(ctx, world, hi);
  ruleCard(ctx);
  riskCard(ctx, world);
  runCard(ctx, world);
  threatCard(ctx, world);
  choirCard(ctx, world, time);
  diedCard(ctx, world);
  bottomBar(ctx);
  banner(ctx, fx);
  callout(ctx, fx);
  medalToast(ctx, fx);
}
