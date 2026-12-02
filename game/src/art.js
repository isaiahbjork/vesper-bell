// Every sprite, drawn in code as leaded glass: a jewel-coloured pane, a thick dark lead outline and
// one bright facet. Threat bolts are the hottest colour on screen; your own returned bolts are
// cyan, and gold when they came from a PERFECT.
import { ARENA, COLORS, PARRY } from './config.js';
import { perfectRadius, ringRadius } from './parry.js';

const TAU = Math.PI * 2;

/** Fills the current path as a glass pane: jewel colour, dark lead edge. */
function pane(ctx, fill, lead = 3) {
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = lead;
  ctx.strokeStyle = COLORS.lead;
  ctx.stroke();
}

function facet(ctx, x, y, w, h, alpha = 0.55) {
  ctx.fillStyle = `rgba(255,255,255,${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, -0.6, 0, TAU);
  ctx.fill();
}

function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
}

/** The player: a bronze-gold bell with its bright core, the only spot a bolt can hurt. */
export function drawBell(ctx, p, time) {
  const blink = p.invulnerable > 0 && Math.floor(time * 16) % 2 === 0;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.tilt + Math.sin(time * 3) * 0.04);
  ctx.scale(1.35, 1.35);
  glow(ctx, 0, 0, 40, 'rgba(255,210,74,0.9)', 0.35);
  if (!blink) {
    ctx.beginPath();
    ctx.moveTo(-6, -15);
    ctx.quadraticCurveTo(0, -21, 6, -15);
    ctx.quadraticCurveTo(10, -2, 15, 10);
    ctx.lineTo(-15, 10);
    ctx.quadraticCurveTo(-10, -2, -6, -15);
    ctx.closePath();
    const g = ctx.createLinearGradient(-15, -18, 15, 12);
    g.addColorStop(0, '#fff0a8');
    g.addColorStop(0.45, COLORS.gold);
    g.addColorStop(1, COLORS.goldDeep);
    pane(ctx, g, 3);
    ctx.beginPath();
    ctx.ellipse(0, 10, 16, 4.5, 0, 0, TAU);
    pane(ctx, COLORS.goldDeep, 3);
    ctx.beginPath();
    ctx.arc(0, -19, 3.5, 0, TAU);
    pane(ctx, COLORS.gold, 2);
    facet(ctx, -5, -6, 2.5, 6, 0.7);
  }
  ctx.restore();
  // The hurt core: small, white-hot, always drawn on top.
  glow(ctx, p.x, p.y + 2, 12, COLORS.player, 0.9);
  ctx.beginPath();
  ctx.arc(p.x, p.y + 2, 4, 0, TAU);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = COLORS.playerDeep;
  ctx.stroke();
}

/** The parry ring: faint when ready, blazing while open, red and broken while locked. */
export function drawParryRing(ctx, world, time) {
  const p = world.player;
  const parry = world.parry;
  ctx.save();
  if (parry.open > 0 || parry.flash > 0) {
    const k = Math.max(parry.open / PARRY.window, parry.flash / 0.22);
    ctx.globalAlpha = 0.35 + 0.65 * k;
    ctx.lineWidth = 6;
    ctx.strokeStyle = parry.perfects ? COLORS.gold : COLORS.player;
    ctx.beginPath();
    ctx.arc(p.x, p.y, ringRadius(world), 0, TAU);
    ctx.stroke();
    ctx.globalAlpha = 0.18 * k + 0.08;
    ctx.fillStyle = parry.perfects ? COLORS.gold : COLORS.player;
    ctx.fill();
  } else if (parry.lock > 0 || parry.whiffFlash > 0) {
    ctx.strokeStyle = COLORS.threat;
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 8]);
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(p.x, p.y, ringRadius(world), 0, TAU * (1 - parry.lock / PARRY.whiffLock));
    ctx.stroke();
  } else {
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = COLORS.player;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 7]);
    ctx.lineDashOffset = -time * 20;
    ctx.beginPath();
    ctx.arc(p.x, p.y, ringRadius(world), 0, TAU);
    ctx.stroke();
    ctx.setLineDash([2, 5]);
    ctx.strokeStyle = COLORS.gold;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.arc(p.x, p.y, perfectRadius(world), 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
}

/** The aim: where a returned bolt will fly. */
export function drawAim(ctx, world) {
  const p = world.player;
  const a = Math.atan2(world.aimY - p.y, world.aimX - p.x);
  ctx.save();
  ctx.strokeStyle = COLORS.player;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 2;
  ctx.setLineDash([3, 9]);
  ctx.beginPath();
  ctx.moveTo(p.x + Math.cos(a) * 56, p.y + Math.sin(a) * 56);
  ctx.lineTo(world.aimX, world.aimY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(world.aimX, world.aimY, 9, 0, TAU);
  ctx.moveTo(world.aimX - 15, world.aimY);
  ctx.lineTo(world.aimX - 5, world.aimY);
  ctx.moveTo(world.aimX + 5, world.aimY);
  ctx.lineTo(world.aimX + 15, world.aimY);
  ctx.moveTo(world.aimX, world.aimY - 15);
  ctx.lineTo(world.aimX, world.aimY - 5);
  ctx.moveTo(world.aimX, world.aimY + 5);
  ctx.lineTo(world.aimX, world.aimY + 15);
  ctx.stroke();
  ctx.restore();
}

/** A bolt: hot pink shard with a white core when it threatens you; cyan or gold when it is yours. */
export function drawBolt(ctx, bolt, nearest) {
  const a = Math.atan2(bolt.vy, bolt.vx);
  if (bolt.friendly && bolt.trail && bolt.trail.length > 2) {
    ctx.save();
    ctx.lineCap = 'round';
    // A comet tail with a dark edge, so your own shots read on bright glass.
    for (const pass of [0, 1]) {
      ctx.strokeStyle = pass === 0 ? COLORS.lead : bolt.gilded ? COLORS.gold : COLORS.friendly;
      for (let i = 2; i < bolt.trail.length; i += 2) {
        const k = i / bolt.trail.length;
        ctx.globalAlpha = pass === 0 ? k * 0.8 : 0.35 + k * 0.65;
        ctx.lineWidth = k * (bolt.gilded ? 13 : 10) + (pass === 0 ? 4 : 0);
        ctx.beginPath();
        ctx.moveTo(bolt.trail[i - 2], bolt.trail[i - 1]);
        ctx.lineTo(bolt.trail[i], bolt.trail[i + 1] ?? bolt.y);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  ctx.save();
  ctx.translate(bolt.x, bolt.y);
  ctx.rotate(a);
  const r = bolt.r * (bolt.heavy ? 1.2 : 1);
  if (bolt.friendly) {
    glow(ctx, 0, 0, r * 3, bolt.gilded ? COLORS.gold : COLORS.player, 0.55);
    ctx.beginPath();
    ctx.moveTo(r * 1.8, 0);
    ctx.lineTo(0, r * 0.9);
    ctx.lineTo(-r * 1.2, 0);
    ctx.lineTo(0, -r * 0.9);
    ctx.closePath();
    pane(ctx, bolt.gilded ? COLORS.gold : COLORS.friendly, 2.5);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.4, 0, TAU);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  } else {
    glow(ctx, 0, 0, r * 2.6, COLORS.threat, bolt === nearest ? 0.8 : 0.45);
    // A white halo first, so a threat stands off any pane of glass behind it.
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.45, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fill();
    ctx.beginPath();
    if (bolt.heavy) {
      ctx.moveTo(r * 2.4, 0);
      ctx.lineTo(-r * 1.2, r * 0.8);
      ctx.lineTo(-r * 0.6, 0);
      ctx.lineTo(-r * 1.2, -r * 0.8);
    } else {
      ctx.moveTo(r * 1.5, 0);
      ctx.lineTo(0, r);
      ctx.lineTo(-r * 1.1, 0);
      ctx.lineTo(0, -r);
    }
    ctx.closePath();
    pane(ctx, COLORS.threat, 2.5);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.45, 0, TAU);
    ctx.fillStyle = COLORS.threatHot;
    ctx.fill();
  }
  ctx.restore();
  if (bolt === nearest) {
    ctx.save();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(bolt.x, bolt.y, bolt.r + 7, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }
}

// ---- the Hollow Choir ----

function charged(ctx, foe, color) {
  if (foe.charge > 0.05) glow(ctx, foe.x, foe.y, foe.r * (1.6 + foe.charge * 1.6), color, 0.25 + foe.charge * 0.6);
}

const SHAPES = {
  choirling(ctx, f) {
    ctx.beginPath();
    ctx.moveTo(0, -f.r * 1.2);
    ctx.bezierCurveTo(f.r * 1.2, -f.r * 1.1, f.r * 1.1, f.r * 0.8, 0, f.r * 1.2);
    ctx.bezierCurveTo(-f.r * 1.1, f.r * 0.8, -f.r * 1.2, -f.r * 1.1, 0, -f.r * 1.2);
    pane(ctx, '#9b5cff');
    ctx.beginPath();
    ctx.ellipse(0, f.r * 0.1, f.r * 0.32, f.r * 0.45 + f.charge * 3, 0, 0, TAU);
    pane(ctx, f.charge > 0.2 ? '#fff1f4' : '#2a1640', 2);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(s * f.r * 0.42, -f.r * 0.45, 2.2, 0, TAU);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }
    facet(ctx, -f.r * 0.5, -f.r * 0.6, 2.5, 5);
  },
  fanwing(ctx, f) {
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.lineTo(s * f.r * 1.9, -f.r * 0.9);
      ctx.lineTo(s * f.r * 1.5, f.r * 0.2);
      ctx.lineTo(s * f.r * 1.9, f.r * 0.9);
      ctx.lineTo(0, 6);
      ctx.closePath();
      pane(ctx, '#18c98b');
    }
    ctx.beginPath();
    ctx.arc(0, 0, f.r * 0.62, 0, TAU);
    pane(ctx, '#0e7d63');
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, TAU);
    ctx.fillStyle = f.charge > 0.2 ? '#ffffff' : '#bfffe8';
    ctx.fill();
    facet(ctx, -f.r * 1.2, -f.r * 0.3, 2, 4);
  },
  rosette(ctx, f) {
    ctx.rotate(f.spin);
    for (let i = 0; i < 8; i += 1) {
      ctx.save();
      ctx.rotate((i / 8) * TAU);
      ctx.beginPath();
      ctx.ellipse(f.r * 0.72, 0, f.r * 0.55, f.r * 0.3, 0, 0, TAU);
      pane(ctx, i % 2 ? '#e0245e' : '#ff5c8a', 2.5);
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, f.r * 0.45, 0, TAU);
    pane(ctx, f.charge > 0.3 ? '#fff1f4' : COLORS.gold, 2.5);
  },
  lancer(ctx, f) {
    ctx.rotate(f.facing);
    ctx.beginPath();
    ctx.moveTo(f.r * 1.9, 0);
    ctx.lineTo(-f.r * 0.6, f.r * 0.85);
    ctx.lineTo(-f.r * 1.2, 0);
    ctx.lineTo(-f.r * 0.6, -f.r * 0.85);
    ctx.closePath();
    pane(ctx, '#ff8a1f');
    ctx.beginPath();
    ctx.moveTo(f.r * 1.9, 0);
    ctx.lineTo(-f.r * 0.6, 0);
    ctx.lineWidth = 2;
    ctx.strokeStyle = COLORS.lead;
    ctx.stroke();
    facet(ctx, f.r * 0.2, -f.r * 0.3, 4, 2);
  },
  mirrorkin(ctx, f) {
    ctx.rotate(f.facing);
    ctx.beginPath();
    ctx.arc(0, 0, f.r * 0.8, 0, TAU);
    pane(ctx, '#3b2f63');
    ctx.beginPath();
    ctx.arc(-f.r * 0.1, 0, f.r * 1.25, -1.05, 1.05);
    ctx.arc(-f.r * 0.1, 0, f.r * 0.85, 1.05, -1.05, true);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, -f.r, f.r, f.r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, '#9fd7ff');
    pane(ctx, g, 3);
    ctx.beginPath();
    ctx.arc(-f.r * 0.2, 0, 3, 0, TAU);
    ctx.fillStyle = f.charge > 0.2 ? '#ffffff' : '#b27bff';
    ctx.fill();
  },
  splinter(ctx, f) {
    ctx.rotate(f.spin * 0.3);
    ctx.beginPath();
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * TAU;
      const rr = i % 2 ? f.r * 0.7 : f.r * 1.3;
      ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    pane(ctx, '#ffb31f');
    ctx.beginPath();
    ctx.moveTo(-f.r * 0.9, 0);
    ctx.lineTo(f.r * 0.9, 0);
    ctx.moveTo(0, -f.r * 0.9);
    ctx.lineTo(0, f.r * 0.9);
    ctx.lineWidth = 2;
    ctx.strokeStyle = COLORS.lead;
    ctx.stroke();
    facet(ctx, -f.r * 0.4, -f.r * 0.5, 2.5, 4);
  },
  shard(ctx, f) {
    ctx.rotate(f.spin);
    ctx.beginPath();
    ctx.moveTo(f.r * 1.4, 0);
    ctx.lineTo(-f.r, f.r);
    ctx.lineTo(-f.r * 0.6, -f.r);
    ctx.closePath();
    pane(ctx, '#ffcf5c', 2.5);
  },
  watcher(ctx, f) {
    ctx.rotate(f.facing);
    ctx.beginPath();
    ctx.moveTo(f.r * 1.4, 0);
    ctx.lineTo(0, f.r * 1.05);
    ctx.lineTo(-f.r * 1.4, 0);
    ctx.lineTo(0, -f.r * 1.05);
    ctx.closePath();
    pane(ctx, '#c41d3a');
    ctx.beginPath();
    ctx.ellipse(0, 0, f.r * 0.7, f.r * 0.45, 0, 0, TAU);
    pane(ctx, '#fff1f4', 2);
    ctx.beginPath();
    ctx.arc(f.r * 0.2, 0, f.r * 0.25, 0, TAU);
    ctx.fillStyle = f.charge > 0.6 ? COLORS.threat : COLORS.lead;
    ctx.fill();
  },
  warden(ctx, f) {
    ctx.rotate(f.spin * 0.25);
    ctx.beginPath();
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * TAU;
      ctx.lineTo(Math.cos(a) * f.r, Math.sin(a) * f.r);
    }
    ctx.closePath();
    pane(ctx, '#2a5bd7', 4);
    ctx.beginPath();
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * TAU + 0.52;
      ctx.lineTo(Math.cos(a) * f.r * 0.6, Math.sin(a) * f.r * 0.6);
    }
    ctx.closePath();
    pane(ctx, '#7aa2ff', 3);
    ctx.beginPath();
    ctx.arc(0, 0, f.r * 0.28, 0, TAU);
    pane(ctx, f.charge > 0.3 ? '#ffffff' : COLORS.gold, 2.5);
  },
};

const TELL = { choirling: '#c9a6ff', fanwing: '#5dffa8', rosette: '#ff5c8a', lancer: COLORS.warn, mirrorkin: '#9fd7ff', splinter: '#ffd24a', shard: '#ffd24a', watcher: COLORS.threat, warden: '#7aa2ff' };

/** A foe's tell line: the Lancer's charge path and the Watcher's sight, drawn before they strike. */
export function drawTell(ctx, foe) {
  if (!(foe.type === 'lancer' && foe.phase === 'aim') && !(foe.type === 'watcher' && foe.phase === 'sight')) return;
  ctx.save();
  ctx.beginPath();
  ctx.arc(ARENA.x, ARENA.y, ARENA.radius, 0, TAU);
  ctx.clip();
  const len = 620;
  ctx.strokeStyle = foe.type === 'lancer' ? COLORS.warn : COLORS.threat;
  ctx.globalAlpha = 0.35 + foe.charge * 0.6;
  ctx.lineWidth = foe.type === 'lancer' ? 4 + foe.charge * 12 : 1.5 + foe.charge * 3;
  if (foe.type === 'lancer') ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.moveTo(foe.x, foe.y);
  ctx.lineTo(foe.x + Math.cos(foe.aimAngle) * len, foe.y + Math.sin(foe.aimAngle) * len);
  ctx.stroke();
  ctx.restore();
}

/** Draws one ordinary foe with its tell glow and a white flash when struck. */
export function drawFoe(ctx, foe) {
  charged(ctx, foe, TELL[foe.type]);
  if (foe.elite) {
    // A gilded elite wears a gold halo with a dark lead edge and three gold points.
    ctx.save();
    ctx.beginPath();
    ctx.arc(foe.x, foe.y, foe.r + 7, 0, TAU);
    ctx.lineWidth = 8;
    ctx.strokeStyle = COLORS.lead;
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.strokeStyle = COLORS.gold;
    ctx.stroke();
    for (let i = -1; i <= 1; i += 1) {
      const a = -Math.PI / 2 + i * 0.45;
      ctx.beginPath();
      ctx.moveTo(foe.x + Math.cos(a - 0.12) * (foe.r + 8), foe.y + Math.sin(a - 0.12) * (foe.r + 8));
      ctx.lineTo(foe.x + Math.cos(a) * (foe.r + 19), foe.y + Math.sin(a) * (foe.r + 19));
      ctx.lineTo(foe.x + Math.cos(a + 0.12) * (foe.r + 8), foe.y + Math.sin(a + 0.12) * (foe.r + 8));
      ctx.closePath();
      ctx.fillStyle = COLORS.gold;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = COLORS.lead;
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.save();
  ctx.translate(foe.x, foe.y);
  SHAPES[foe.type](ctx, foe);
  ctx.restore();
  if (foe.flash > 0) {
    ctx.save();
    ctx.globalAlpha = foe.flash * 6;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(foe.x, foe.y, foe.r, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  if (foe.maxHp > 1) {
    for (let i = 0; i < foe.maxHp; i += 1) {
      ctx.fillStyle = i < foe.hp ? '#ffffff' : 'rgba(255,255,255,0.2)';
      ctx.fillRect(foe.x - foe.maxHp * 3.5 + i * 7, foe.y + foe.r + 7, 5, 3);
    }
  }
}

export { glow, pane, facet, SHAPES, TAU };
