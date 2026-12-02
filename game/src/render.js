// Draws one frame in layers: the window, the tells, the choir, the bolts, the bell and its ring,
// the effects, the HUD, and the title or game over on top.
import { ARENA, COLORS, VIEW } from './config.js';
import { drawStage } from './stage.js';
import { drawAim, drawBell, drawBolt, drawFoe, drawParryRing, drawTell } from './art.js';
import { drawBoss } from './bossart.js';
import { FONT_NUM, drawHud, ink, nearestThreat, text } from './hud.js';
import { drawBlessingChoice, drawGameOver, drawTitle } from './screens.js';

function drawWords(ctx, fx) {
  for (const w of fx.words) {
    ctx.globalAlpha = Math.min(1, (w.life - w.age) * 3);
    text(ctx, w.text, w.x, w.y, w.size, w.color, 'center');
  }
  ctx.globalAlpha = 1;
}

function drawSparks(ctx, fx) {
  for (const s of fx.sparks) {
    ctx.save();
    ctx.globalAlpha = 1 - s.age / s.life;
    ctx.translate(s.x, s.y);
    ctx.rotate(s.spin);
    ctx.fillStyle = s.color;
    ctx.strokeStyle = COLORS.lead;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(s.size, 0);
    ctx.lineTo(-s.size * 0.6, s.size * 0.7);
    ctx.lineTo(-s.size * 0.4, -s.size * 0.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  for (const r of fx.rings) {
    ctx.save();
    ctx.globalAlpha = 1 - r.age / r.life;
    ctx.strokeStyle = r.color;
    ctx.lineWidth = r.width;
    ctx.beginPath();
    ctx.arc(r.x, r.y, 50 + (r.age / r.life) * 40, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

/** A tag pinned beside the threat that reaches the bell first, with its time to impact. */
function threatTag(ctx, world) {
  const threat = nearestThreat(world);
  if (!threat || threat.t > 1.5) return;
  const label = `NEAREST · ${threat.t.toFixed(1)} s`;
  ctx.font = `800 14px ${FONT_NUM}`;
  const w = ctx.measureText(label).width + 12;
  // Pinned to the right of the threat, or to its left when that would leave the window.
  const x = threat.x + 16 + w > ARENA.x + ARENA.radius ? threat.x - 16 - w : threat.x + 16;
  const y = threat.y - 24;
  ctx.fillStyle = COLORS.threat;
  ctx.fillRect(x, y, w, 19);
  ctx.lineWidth = 2;
  ctx.strokeStyle = COLORS.lead;
  ctx.strokeRect(x, y, w, 19);
  ctx.beginPath();
  ctx.moveTo(x, y + 19);
  ctx.lineTo(threat.x + (x < threat.x ? -6 : 6), threat.y - 6);
  ctx.stroke();
  ink(ctx, label, x + 6, y + 15, 14, COLORS.light, 'left', 800);
}

export function drawFrame(ctx, view) {
  const { world, fx, scale, time, scores, rank } = view;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.save();
  if (fx.shake > 0) ctx.translate((Math.random() - 0.5) * fx.shake * 18, (Math.random() - 0.5) * fx.shake * 18);
  drawStage(ctx, world, scale, time);
  for (const foe of world.foes) if (foe.alive && !foe.boss) drawTell(ctx, foe);
  for (const foe of world.foes) if (foe.alive && !foe.boss) drawFoe(ctx, foe);
  if (world.boss) drawBoss(ctx, world.boss, time);
  if (world.mode === 'play') drawParryRing(ctx, world, time);
  for (const bolt of world.bolts) drawBolt(ctx, bolt, world.nearest);
  if (world.mode !== 'title') drawBell(ctx, world.player, time);
  drawSparks(ctx, fx);
  drawWords(ctx, fx);
  if (world.mode === 'play') drawAim(ctx, world);
  if (world.mode === 'play') threatTag(ctx, world);
  ctx.restore();
  if (fx.flash > 0) {
    ctx.fillStyle = `rgba(255,240,200,${fx.flash})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
  drawHud(ctx, world, fx, scores[0]?.score ?? 0, time);
  if (world.mode === 'play' && world.phase === 'bless') drawBlessingChoice(ctx, world, time);
  if (world.mode === 'title') drawTitle(ctx, scores, time);
  if (world.mode === 'over') drawGameOver(ctx, world, scores, rank);
}
