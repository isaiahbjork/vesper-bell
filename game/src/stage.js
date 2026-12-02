// The stage: a great rose window seen from inside a dark nave. Its glass is drawn once, dim, so
// every bolt and foe stands out against it; light from the bell and from returned bolts brightens
// the panes they pass.
import { ARENA, COLORS, VIEW } from './config.js';
import { makeRng } from './rng.js';

const TAU = Math.PI * 2;
/**
 * Two lights for the same window. Vespers (the default): deep evening jewels, so every bolt and
 * foe burns bright against it. Sunlit: pale noon pastels.
 */
const MOODS = {
  vespers: { glass: ['#1d4d94', '#7c1a43', '#8c6414', '#17694f', '#4a2c8c', '#8e4519', '#155f73'], lit: 1.55, deep: 0.62, streaks: 0.5, wash: 'rgba(18,10,30,0.22)' },
  sunlit: { glass: ['#6ab6ee', '#f07d9f', '#f3c04e', '#74d1a6', '#a98ff0', '#f39a63', '#5ec8d8'], lit: 1.32, deep: 0.78, streaks: 1, wash: 'rgba(255,249,236,0.4)' },
};
const moodName = typeof location === 'undefined' ? 'vespers' : new URLSearchParams(location.search).get('mood') ?? 'vespers';
const mood = MOODS[moodName] ?? MOODS.vespers;
const GLASS = mood.glass;

let cached = null;

/** Paints the stone, the tracery and the glass cells into a canvas once per scale. */
function paintWindow(scale) {
  const canvas = document.createElement('canvas');
  canvas.width = VIEW.width * scale;
  canvas.height = VIEW.height * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  const rng = makeRng(7);
  const { x: cx, y: cy, radius: R } = ARENA;

  // The nave wall: dark stone courses.
  const wall = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  wall.addColorStop(0, '#f1e4c8');
  wall.addColorStop(1, '#dcc8a2');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.strokeStyle = 'rgba(120,90,50,0.16)';
  ctx.lineWidth = 1.5;
  for (let y = 70; y < VIEW.height; y += 28) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
    for (let x = (y / 28) % 2 ? 0 : 30; x < VIEW.width; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 28);
      ctx.stroke();
    }
  }

  // Sun shafts slanting across the nave.
  ctx.save();
  ctx.globalAlpha = 0.18;
  for (let i = 0; i < 5; i += 1) {
    const x0 = -200 + i * 260;
    const shaft = ctx.createLinearGradient(x0, 0, x0 + 260, VIEW.height);
    shaft.addColorStop(0, 'rgba(255,255,255,0)');
    shaft.addColorStop(0.5, 'rgba(255,252,235,1)');
    shaft.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = shaft;
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    ctx.lineTo(x0 + 90, 0);
    ctx.lineTo(x0 + 330, VIEW.height);
    ctx.lineTo(x0 + 240, VIEW.height);
    ctx.fill();
  }
  ctx.restore();

  // The glass: rings of cells, more cells further out, each a dim jewel pane.
  const rings = [0, 0.2, 0.42, 0.66, 0.84, 1];
  const counts = [1, 8, 12, 16, 24];
  for (let i = 0; i < counts.length; i += 1) {
    const r0 = rings[i] * R;
    const r1 = rings[i + 1] * R;
    const n = counts[i];
    for (let j = 0; j < n; j += 1) {
      const a0 = (j / n) * TAU + i * 0.13;
      const a1 = ((j + 1) / n) * TAU + i * 0.13;
      ctx.beginPath();
      if (r0 === 0) ctx.arc(cx, cy, r1, 0, TAU);
      else {
        ctx.arc(cx, cy, r1, a0, a1);
        ctx.arc(cx, cy, r0, a1, a0, true);
        ctx.closePath();
      }
      const base = GLASS[(j * 3 + i * 5 + (j % 2) * 2) % GLASS.length];
      // Sun from the upper left: each pane is brighter on its lit corner, deeper on the far one.
      const mid = (a0 + a1) / 2;
      const mx = cx + Math.cos(mid) * (r0 + r1) / 2;
      const my = cy + Math.sin(mid) * (r0 + r1) / 2;
      const span = Math.max(30, r1 - r0);
      const g = ctx.createLinearGradient(mx - span, my - span, mx + span, my + span);
      g.addColorStop(0, shade(base, mood.lit));
      g.addColorStop(0.55, shade(base, 1.0 + rng() * 0.08));
      g.addColorStop(1, shade(base, mood.deep));
      ctx.fillStyle = g;
      ctx.fill();
      // Seeds and streaks in old glass.
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = '#ffffff';
      for (let k = 0; k < 3; k += 1) {
        const a = rng.range(a0, a1);
        const rr = rng.range(r0, r1);
        ctx.globalAlpha = rng.range(0.15, 0.4) * mood.streaks;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
        ctx.lineTo(cx + Math.cos(a + 0.05) * (rr + 26), cy + Math.sin(a + 0.05) * (rr + 26));
        ctx.lineWidth = rng.range(1.5, 4);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  // A wash keeps the panes behind the fight, then the lead goes on crisp and dark.
  ctx.fillStyle = mood.wash;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, TAU);
  ctx.fill();
  // Petal tracery over the third ring.
  ctx.strokeStyle = COLORS.lead;
  ctx.lineWidth = 5;
  for (let j = 0; j < 12; j += 1) {
    const a = (j / 12) * TAU;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * R * 0.54, cy + Math.sin(a) * R * 0.54, R * 0.15, 0, TAU);
    ctx.stroke();
  }
  // The centre medallion: a gold rose.
  for (let j = 0; j < 8; j += 1) {
    const a = (j / 8) * TAU + 0.2;
    ctx.beginPath();
    ctx.ellipse(cx + Math.cos(a) * R * 0.11, cy + Math.sin(a) * R * 0.11, R * 0.075, R * 0.045, a, 0, TAU);
    ctx.fillStyle = j % 2 ? '#ffd970' : '#ffe9a8';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.05, 0, TAU);
  ctx.fillStyle = '#f2789b';
  ctx.fill();
  ctx.stroke();
  // The lead: rings and spokes, thick and dark.
  ctx.lineWidth = 6;
  for (const r of rings.slice(1)) {
    ctx.beginPath();
    ctx.arc(cx, cy, r * R, 0, TAU);
    ctx.stroke();
  }
  for (let i = 1; i < counts.length; i += 1) {
    const n = counts[i];
    ctx.lineWidth = i > 2 ? 4 : 6;
    for (let j = 0; j < n; j += 1) {
      const a = (j / n) * TAU + i * 0.13;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rings[i] * R, cy + Math.sin(a) * rings[i] * R);
      ctx.lineTo(cx + Math.cos(a) * rings[i + 1] * R, cy + Math.sin(a) * rings[i + 1] * R);
      ctx.stroke();
    }
  }
  // The stone frame around the window, with its carved bosses.
  ctx.lineWidth = 22;
  ctx.strokeStyle = '#d9c398';
  ctx.beginPath();
  ctx.arc(cx, cy, R + 12, 0, TAU);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.strokeStyle = COLORS.lead;
  ctx.beginPath();
  ctx.arc(cx, cy, R + 2, 0, TAU);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, R + 23, 0, TAU);
  ctx.stroke();
  for (let j = 0; j < 24; j += 1) {
    const a = (j / 24) * TAU;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * (R + 12), cy + Math.sin(a) * (R + 12), 5, 0, TAU);
    ctx.fillStyle = '#f3e6c8';
    ctx.fill();
    ctx.strokeStyle = COLORS.lead;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  return canvas;
}

function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.round(((n >> 16) & 255) * k));
  const g = Math.min(255, Math.round(((n >> 8) & 255) * k));
  const b = Math.min(255, Math.round((n & 255) * k));
  return `rgb(${r},${g},${b})`;
}

/** Draws the window, then lights the glass near the bell and near every returned bolt. */
export function drawStage(ctx, world, scale, time) {
  if (!cached || cached.scale !== scale) cached = { scale, canvas: paintWindow(scale) };
  ctx.drawImage(cached.canvas, 0, 0, VIEW.width, VIEW.height);
  ctx.save();
  ctx.beginPath();
  ctx.arc(ARENA.x, ARENA.y, ARENA.radius, 0, TAU);
  ctx.clip();
  ctx.globalCompositeOperation = 'lighter';
  const light = (x, y, r, color, alpha) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  light(world.player.x, world.player.y, 130, 'rgba(255,200,90,1)', 0.16);
  for (const bolt of world.bolts) if (bolt.friendly) light(bolt.x, bolt.y, 60, bolt.gilded ? 'rgba(255,200,60,1)' : 'rgba(60,220,255,1)', 0.12);
  ctx.globalCompositeOperation = 'source-over';
  if (world.boss) light(world.boss.x, world.boss.y, 200, 'rgba(212,16,47,1)', 0.08 + 0.04 * Math.sin(time * 4));
  ctx.restore();
}
