// The title card (the one rule, the choir's codex, the bosses) and the game over tally (the final
// score, a grade, what put the bell out, where the points came from, the run as a graph, and an
// instant restart). Both fill the screen with big type: they must read at a glance.
import { ARENA, COLORS, VIEW, WAVES } from './config.js';
import { BLESSINGS, blessCardAt, blessCardRect, blessingByKey } from './blessings.js';
import { MEDALS } from './medals.js';
import { BESTIARY, ROSTER } from './foes.js';
import { BOSSES } from './boss.js';
import { drawFoe } from './art.js';
import { FONT_TITLE, bellIcon, card, fmt, ink, stamp } from './hud.js';

const MID = VIEW.width / 2;

function veil(ctx, alpha) {
  ctx.fillStyle = `rgba(242,230,205,${alpha})`;
  ctx.fillRect(0, 57, VIEW.width, VIEW.height - 84);
}

function scoreTable(ctx, scores, x, y, w, mark, gap = 22) {
  scores.forEach((row, i) => {
    const hot = mark !== undefined && row.score === mark;
    const yy = y + i * gap;
    if (hot) {
      ctx.fillStyle = 'rgba(255,194,26,0.5)';
      ctx.fillRect(x - 4, yy - 16, w + 8, gap - 1);
    }
    ink(ctx, `${i + 1}.`, x, yy, 17, COLORS.dim, 'left', 800);
    ink(ctx, row.name, x + 24, yy, 17, COLORS.ink, 'left', 800);
    ink(ctx, fmt(row.score), x + w - 40, yy, 17, COLORS.ink, 'right', 800);
    ink(ctx, `W${row.wave}`, x + w, yy, 15, COLORS.dim, 'right', 700);
  });
}

/** The attract screen: the rule, the codex, the bosses. */
export function drawTitle(ctx, scores, time) {
  veil(ctx, 0.93);
  bellIcon(ctx, MID - 372, 116, 2.6);
  bellIcon(ctx, MID + 372, 116, 2.6);
  stamp(ctx, 'VESPER BELL', MID, 140, 84, COLORS.gold, 'center', FONT_TITLE, 800);
  ink(ctx, `${WAVES.total} WAVES · ${BESTIARY.length * 2 + 1} FOE KINDS · ${BOSSES.length} BOSSES x 3 PHASES · ${BLESSINGS.length} BLESSINGS · ${MEDALS.length} MEDALS · ENDLESS ENCORE`, MID, 180, 23, COLORS.ink, 'center', 800);

  ctx.fillStyle = COLORS.playerDeep;
  ctx.fillRect(40, 196, 880, 70);
  ctx.lineWidth = 3;
  ctx.strokeStyle = COLORS.lead;
  ctx.strokeRect(40, 196, 880, 70);
  ink(ctx, 'ONE RULE: NO GUN. CLICK TO RING THE BELL.', MID, 228, 32, COLORS.light, 'center', 800);
  ink(ctx, 'Every bolt inside the ring flies back at your cursor. Click late for a gold PERFECT.', MID, 254, 19, '#d8fbff', 'center', 700);

  card(ctx, 40, 280, 880, 196, `THE HOLLOW CHOIR · ${BESTIARY.length * 2 + 1} KINDS: ${BESTIARY.length} FOES + ${BESTIARY.length} GILDED ELITES + SHARDS · EACH WITH A TELL`, COLORS.threat);
  // Each foe beside its gilded twin (from wave 11: one more hit, a quicker song, double points).
  BESTIARY.forEach((type, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 68 + col * 218;
    const y = 340 + row * 76;
    const r = ROSTER[type].r;
    drawFoe(ctx, { x, y: y + 2, type, r, charge: 0, spin: time + i, facing: -0.4, flash: 0, maxHp: 1 });
    drawFoe(ctx, { x: x + 46, y: y + 2, type, r: r * 0.85, charge: 0, spin: time + i, facing: -0.4, flash: 0, maxHp: 1, elite: true });
    const tell = ROSTER[type].tell.length > 26 ? `${ROSTER[type].tell.slice(0, 25)}…` : ROSTER[type].tell;
    ink(ctx, ROSTER[type].name, x + 82, y - 4, 21, COLORS.ink, 'left', 800);
    ink(ctx, `${ROSTER[type].points} · gilded ${ROSTER[type].points * 2}`, x + 82, y + 15, 14, COLORS.goldDeep, 'left', 800);
    ink(ctx, tell, x + 82, y + 32, 12, COLORS.dim, 'left', 600);
  });

  ctx.fillStyle = COLORS.threat;
  ctx.fillRect(40, 486, 560, 40);
  ctx.strokeRect(40, 486, 560, 40);
  ink(ctx, `BOSSES: ${BOSSES.map((b) => b.name.replace('THE ', '')).join(' · ')} · ${BOSSES.length * 4} ATTACKS`, 54, 514, 21, COLORS.light, 'left', 800);
  ink(ctx, `HI ${fmt(scores[0]?.score ?? 0)} · ${scores[0]?.name ?? ''}`, 910, 514, 22, COLORS.ink, 'right', 800);
  if (Math.floor(time * 2) % 2 === 0 || time < 1) stamp(ctx, 'CLICK OR ENTER TO RING · 1 CREDIT', MID, 560, 26, COLORS.gold, 'center');
}

/** After a boss: three blessing cards over the window. Keep one with 1, 2, 3 or a click. */
export function drawBlessingChoice(ctx, world, time) {
  if (!world.offer) return;
  ctx.fillStyle = 'rgba(36,23,15,0.55)';
  ctx.beginPath();
  ctx.arc(ARENA.x, ARENA.y, ARENA.radius, 0, Math.PI * 2);
  ctx.fill();
  const beaten = BOSSES[(Math.floor(world.wave / 5) - 1) % BOSSES.length];
  stamp(ctx, `${beaten.name} IS SILENCED`, ARENA.x, ARENA.y - 128, 30, COLORS.gold, 'center', FONT_TITLE, 800);
  stamp(ctx, 'KEEP ONE BLESSING', ARENA.x, ARENA.y - 94, 24, COLORS.light, 'center');
  const hover = blessCardAt(world.aimX, world.aimY);
  world.offer.forEach((key, i) => {
    const b = blessingByKey(key);
    const r = blessCardRect(i);
    const lift = i === hover ? -8 : 0;
    card(ctx, r.x, r.y + lift, r.w, r.h, `${i + 1}`, i === hover ? COLORS.goldDeep : COLORS.good);
    // A small bell-glass emblem, a different jewel for each blessing.
    const hue = ['#6ab6ee', '#f07d9f', '#f3c04e', '#74d1a6', '#a98ff0', '#f39a63'][BLESSINGS.indexOf(b) % 6];
    ctx.beginPath();
    ctx.arc(r.x + r.w / 2, r.y + lift + 62, 26, 0, Math.PI * 2);
    ctx.fillStyle = hue;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = COLORS.lead;
    ctx.stroke();
    bellIcon(ctx, r.x + r.w / 2, r.y + lift + 64, 1.1);
    const words = b.name.split(' ');
    words.forEach((w, j) => ink(ctx, w, r.x + r.w / 2, r.y + lift + 112 + j * 20, 20, COLORS.ink, 'center', 800));
    ink(ctx, b.text, r.x + r.w / 2, r.y + lift + 160, 13, COLORS.dim, 'center', 700);
  });
  ink(ctx, `blessings kept ${new Set(world.blessings).size}/${BLESSINGS.length} · press 1, 2 or 3`, ARENA.x, ARENA.y + 128, 15, COLORS.light, 'center', 700);
}

/** S to D by how far the run got and how well it paid. */
export function gradeRun(world) {
  const s = world.scoring;
  const points = world.wave * 10 + s.peakMultiplier * 4 + s.bestChain * 6 + s.perfects * 0.5;
  if (points >= 260) return 'S';
  if (points >= 170) return 'A';
  if (points >= 110) return 'B';
  if (points >= 60) return 'C';
  return 'D';
}

function runGraph(ctx, world, x, y, w, h) {
  const trace = world.trace;
  ctx.fillStyle = '#efe2c4';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = COLORS.lead;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, h);
  if (trace.length < 2) return;
  const top = trace[trace.length - 1].score || 1;
  ctx.beginPath();
  trace.forEach((pt, i) => {
    const px = x + (i / (trace.length - 1)) * w;
    const py = y + h - (pt.score / top) * (h - 6) - 3;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,194,26,0.55)';
  ctx.fill();
  ctx.strokeStyle = COLORS.goldDeep;
  ctx.lineWidth = 2;
  ctx.stroke();
  let lastWave = 0;
  trace.forEach((pt, i) => {
    if (pt.wave !== lastWave && pt.wave % 5 === 0) {
      const px = x + (i / (trace.length - 1)) * w;
      ctx.fillStyle = COLORS.threat;
      ctx.fillRect(px - 1, y, 2, h);
    }
    lastWave = pt.wave;
  });
  for (const d of world.deaths) {
    const px = x + Math.min(1, d.time / Math.max(1, world.time)) * w;
    ctx.fillStyle = COLORS.lead;
    ctx.beginPath();
    ctx.arc(px, y + h - 4, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The game over tally. */
export function drawGameOver(ctx, world, scores, rank) {
  veil(ctx, 0.94);
  const s = world.scoring;
  const death = world.lastDeath;

  // Left: the verdict, huge.
  stamp(ctx, 'GAME OVER', 270, 132, 66, COLORS.threat, 'center', FONT_TITLE, 800);
  ink(ctx, 'FINAL SCORE', 270, 170, 18, COLORS.dim, 'center', 800);
  ink(ctx, fmt(s.score), 270, 248, 86, COLORS.ink, 'center', 800);
  ink(ctx, rank === 0 ? 'NEW HIGH SCORE!' : `WAVE ${world.wave} OF ${WAVES.total} · ${rank >= 0 ? `#${rank + 1} ON THE TABLE` : 'OFF THE TABLE'}`, 270, 282, 24, rank === 0 ? COLORS.good : COLORS.ink, 'center', 800);

  ctx.fillStyle = COLORS.threat;
  ctx.fillRect(40, 298, 460, 96);
  ctx.lineWidth = 3;
  ctx.strokeStyle = COLORS.lead;
  ctx.strokeRect(40, 298, 460, 96);
  ink(ctx, 'WHY YOU DIED — THE LAST BELL FELL TO', 270, 322, 16, '#ffd3db', 'center', 800);
  const cause = death ? death.cause.toUpperCase() : '—';
  ink(ctx, cause, 270, 354, cause.length > 26 ? 22 : 28, COLORS.light, 'center', 800);
  const tip = death?.whiffedLately ? 'You had just whiffed: the ring was still locked.' : death && death.lostMultiplier > 1 ? `Wave ${death.wave}. It cost a x${death.lostMultiplier.toFixed(1)} multiplier.` : `Wave ${death?.wave ?? world.wave}. Watch its tell: every foe glows first.`;
  ink(ctx, tip, 270, 382, 17, COLORS.light, 'center', 700);

  ink(ctx, 'THE RUN · red = boss · dot = bell lost', 40, 420, 15, COLORS.dim, 'left', 800);
  runGraph(ctx, world, 40, 428, 460, 96);

  // Right: the grade and the tally.
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(530, 76, 120, 120);
  ctx.lineWidth = 3;
  ctx.strokeStyle = COLORS.lead;
  ctx.strokeRect(530, 76, 120, 120);
  ink(ctx, 'GRADE', 590, 98, 16, COLORS.ink, 'center', 800);
  ink(ctx, gradeRun(world), 590, 182, 84, COLORS.ink, 'center', 800, FONT_TITLE);
  ink(ctx, 'HIGH SCORES', 670, 96, 15, COLORS.dim, 'left', 800);
  scoreTable(ctx, scores.slice(0, 5), 670, 118, 250, s.score, 20);

  card(ctx, 530, 212, 390, 312, 'WHERE THE POINTS CAME FROM', COLORS.goldDeep);
  const from = [
    ['Broken foes', s.fromKills],
    ['Chains (2nd kill x2, 3rd x3)', s.fromChains],
    ['Perfect parries', s.fromPerfects],
    ['Grazes + good parries', s.fromParries],
    ['Wave bonuses', s.fromBonus],
  ];
  from.forEach(([k, v], i) => {
    ink(ctx, k, 544, 260 + i * 26, 19, COLORS.ink, 'left', 700);
    ink(ctx, fmt(v), 906, 260 + i * 26, 19, COLORS.goldDeep, 'right', 800);
  });
  ctx.fillStyle = COLORS.lead;
  ctx.fillRect(544, 384, 362, 2);
  const stats = [['PERFECTS', s.perfects], ['GRAZES', s.grazes], ['BEST CHAIN', `x${s.bestChain}`], ['PEAK MULT', `x${s.peakMultiplier.toFixed(1)}`], ['FOES BROKEN', s.kills], ['WHIFFS', s.whiffs]];
  stats.forEach(([k, v], i) => {
    const x = 544 + (i % 2) * 186;
    const y = 412 + Math.floor(i / 2) * 26;
    ink(ctx, k, x, y, 17, COLORS.ink, 'left', 700);
    ink(ctx, String(v), x + 170, y, 19, COLORS.goldDeep, 'right', 800);
  });
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(531, 488, 388, 35);
  ink(ctx, `MEDALS ${world.medals.length}/${MEDALS.length}`, 544, 512, 21, COLORS.ink, 'left', 800);
  ink(ctx, `BLESSINGS ${new Set(world.blessings).size}/${BLESSINGS.length}`, 906, 512, 21, COLORS.ink, 'right', 800);

  ctx.fillStyle = COLORS.playerDeep;
  ctx.fillRect(40, 536, 880, 30);
  ctx.strokeRect(40, 536, 880, 30);
  ink(ctx, 'PRESS R — RUN AGAIN AT ONCE, NO LOADING', MID, 558, 22, COLORS.light, 'center', 800);
}
