// The three bosses, drawn large in the same leaded glass: the Cantor's singing mask, the Rose
// Engine's turning petals, the Hollow Organ's pipes. Each glows as it tells its next attack.
import { COLORS } from './config.js';
import { facet, glow, pane, TAU } from './art.js';

function cantor(ctx, b, time) {
  for (let i = 0; i < 10; i += 1) {
    const a = Math.PI + (i / 9) * Math.PI;
    ctx.save();
    ctx.rotate(a + Math.PI / 2);
    ctx.beginPath();
    ctx.rect(-5, -b.r * 1.55, 10, b.r * 0.6);
    pane(ctx, i % 2 ? COLORS.gold : '#ff9b2f', 3);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.ellipse(0, 0, b.r * 0.85, b.r, 0, 0, TAU);
  pane(ctx, '#7d3cff', 5);
  ctx.beginPath();
  ctx.ellipse(0, -b.r * 0.15, b.r * 0.62, b.r * 0.7, 0, 0, TAU);
  pane(ctx, '#e8dcff', 4);
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(s * b.r * 0.25, -b.r * 0.35, 7, 4, s * 0.3, 0, TAU);
    pane(ctx, COLORS.lead, 2);
  }
  const open = 8 + b.charge * 10 + Math.sin(time * 6) * 2;
  ctx.beginPath();
  ctx.ellipse(0, b.r * 0.12, 11, open, 0, 0, TAU);
  pane(ctx, b.charge > 0.2 ? '#ffffff' : '#2a1640', 3);
  facet(ctx, -b.r * 0.4, -b.r * 0.5, 5, 11);
}

function engine(ctx, b) {
  ctx.rotate(b.spin);
  for (let i = 0; i < 12; i += 1) {
    ctx.save();
    ctx.rotate((i / 12) * TAU);
    ctx.beginPath();
    ctx.moveTo(b.r * 0.4, 0);
    ctx.quadraticCurveTo(b.r * 0.9, -b.r * 0.42, b.r * 1.28, 0);
    ctx.quadraticCurveTo(b.r * 0.9, b.r * 0.42, b.r * 0.4, 0);
    pane(ctx, i % 2 ? '#e0245e' : '#ff5c8a', 3);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, b.r * 0.55, 0, TAU);
  pane(ctx, '#5a1838', 5);
  for (let i = 0; i < 6; i += 1) {
    ctx.save();
    ctx.rotate((i / 6) * TAU);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(b.r * 0.55, 0);
    ctx.lineWidth = 3;
    ctx.strokeStyle = COLORS.lead;
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, b.r * 0.22, 0, TAU);
  pane(ctx, b.charge > 0.2 ? '#ffffff' : COLORS.gold, 3);
}

function organ(ctx, b) {
  const heights = [0.9, 1.2, 1.5, 1.8, 1.5, 1.2, 0.9];
  heights.forEach((h, i) => {
    const x = (i - 3) * 15;
    ctx.beginPath();
    ctx.rect(x - 6, -b.r * h * 0.7, 12, b.r * h);
    pane(ctx, i % 2 ? '#9fd7ff' : '#d8f1ff', 3);
    ctx.beginPath();
    ctx.ellipse(x, -b.r * h * 0.7 + b.r * h * 0.65, 4, 3, 0, 0, TAU);
    pane(ctx, b.charge > 0.2 ? '#ffffff' : COLORS.lead, 2);
  });
  ctx.beginPath();
  ctx.rect(-b.r * 1.25, b.r * 0.35, b.r * 2.5, b.r * 0.45);
  pane(ctx, '#2a5bd7', 4);
  ctx.beginPath();
  ctx.rect(-b.r * 1.05, b.r * 0.42, b.r * 2.1, b.r * 0.12);
  pane(ctx, COLORS.gold, 2);
}

const DRAW = { cantor, engine, organ };

export function drawBoss(ctx, boss, time) {
  glow(ctx, boss.x, boss.y, boss.r * 2.4, boss.charge > 0 ? 'rgba(255,155,47,1)' : 'rgba(255,61,110,1)', 0.25 + boss.charge * 0.5);
  ctx.save();
  ctx.translate(boss.x, boss.y);
  DRAW[boss.boss.key](ctx, boss, time);
  ctx.restore();
  if (boss.flash > 0) {
    ctx.save();
    ctx.globalAlpha = boss.flash * 4;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(boss.x, boss.y, boss.r, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
}
