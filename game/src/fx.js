// Feedback you can read at a glance: glass shards when a foe breaks, floating score words, a ring
// of light on every parry, a short shake on a hit. Fed by the world's events each frame.
import { COLORS } from './config.js';

export function createFx() {
  return { sparks: [], words: [], rings: [], shake: 0, flash: 0, banner: null, callout: null, medal: null };
}

const GLASS = ['#ff3d6e', '#ffd24a', '#7ff6ff', '#b27bff', '#5dffa8', '#ff9b2f'];

function burst(fx, x, y, count, colors, speed) {
  for (let i = 0; i < count; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.35 + Math.random());
    fx.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.5 + Math.random() * 0.5, age: 0, size: 2 + Math.random() * 4, spin: Math.random() * 6, color: colors[i % colors.length] });
  }
}

/** A stamped word; a fresh one never lands on top of another, it stacks above it. */
function word(fx, x, y, text, color, size, life = 1) {
  let yy = y;
  for (let tries = 0; tries < 4; tries += 1) {
    const clash = fx.words.some((w) => Math.abs(w.y - yy) < (w.size + size) * 0.5 && Math.abs(w.x - x) < 140);
    if (!clash) break;
    yy -= size + 4;
  }
  fx.words.push({ x, y: yy, text, color, size, life, age: 0 });
}

/** Turns this step's world events into effects. */
export function absorbEvents(fx, events) {
  for (const e of events) {
    switch (e.type) {
      case 'parry':
        fx.rings.push({ x: e.x, y: e.y, age: 0, life: 0.3, color: e.perfects ? COLORS.gold : COLORS.player, width: e.perfects ? 6 : 4 });
        break;
      case 'perfect':
        word(fx, e.x, e.y - 10, e.text, COLORS.gold, 26, 1.1);
        burst(fx, e.x, e.y + 44, 10, [COLORS.gold, '#fff6c9'], 160);
        fx.flash = Math.max(fx.flash, 0.12);
        break;
      case 'graze':
        burst(fx, e.x, e.y, 2, ['#ffffff'], 60);
        break;
      case 'whiff':
        word(fx, e.x, e.y - 34, 'WHIFF — RING LOCKED', COLORS.threat, 17, 0.8);
        break;
      case 'kill':
        burst(fx, e.x, e.y, e.boss ? 80 : 18, e.gilded ? [COLORS.gold, '#fff6c9', ...GLASS] : GLASS, e.boss ? 360 : 200);
        word(fx, e.x, e.y, e.text, e.boss ? COLORS.gold : e.chain > 1 ? COLORS.friendly : e.gilded ? COLORS.gold : COLORS.light, e.boss ? 30 : e.chain > 1 ? 28 : 18, e.boss ? 2 : 1.1);
        fx.shake = Math.max(fx.shake, e.boss ? 0.6 : 0.08);
        break;
      case 'chip':
        burst(fx, e.x, e.y, 4, ['#ffffff', COLORS.player], 120);
        break;
      case 'phase':
        word(fx, e.x, e.y + 80, e.text, COLORS.threat, 24, 1.6);
        fx.shake = Math.max(fx.shake, 0.3);
        break;
      case 'medal':
        fx.medal = { name: e.name, text: e.text, age: 0, life: 2.4 };
        break;
      case 'blessing':
        fx.banner = { title: e.name, sub: `blessing kept — ${e.text}`, age: 0, life: 2, clear: true };
        break;
      case 'riposte':
        word(fx, e.x, e.y - 30, e.text, COLORS.gold, 26, 1.3);
        burst(fx, e.x, e.y, 16, [COLORS.gold, '#fff6c9', COLORS.friendly], 240);
        fx.flash = Math.max(fx.flash, 0.15);
        break;
      case 'mirror':
        word(fx, e.x, e.y - 14, 'SENT BACK!', COLORS.threat, 18, 0.8);
        break;
      case 'hit':
        burst(fx, e.x, e.y, 30, [COLORS.gold, COLORS.threat, '#ffffff'], 260);
        fx.shake = 0.4;
        fx.flash = 0.25;
        fx.callout = { text: `HIT BY ${e.cause.toUpperCase()}`, age: 0, life: 2.2 };
        break;
      case 'wave':
        fx.banner = { title: `WAVE ${e.wave}`, sub: e.title, age: 0, life: 2.4 };
        break;
      case 'boss':
        fx.banner = { title: e.name, sub: e.title, age: 0, life: 2.6, boss: true };
        break;
      case 'attack':
        word(fx, e.x, e.y + 70, `${e.name}!`, COLORS.warn, 22, 1.2);
        break;
      case 'clear':
        fx.banner = { title: `WAVE ${e.wave} CLEAR`, sub: e.lines.map(([k, v]) => `${k} +${v.toLocaleString('en-US')}`).join('   '), age: 0, life: 2.2, clear: true };
        break;
      case 'life':
        word(fx, e.x, e.y, '1UP', COLORS.gold, 22, 1.4);
        break;
      default:
        break;
    }
  }
}

export function updateFx(fx, dt) {
  for (const s of fx.sparks) {
    s.age += dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vx *= 0.94;
    s.vy *= 0.94;
    s.spin += dt * 8;
  }
  fx.sparks = fx.sparks.filter((s) => s.age < s.life);
  for (const w of fx.words) {
    w.age += dt;
    w.y -= dt * 34;
  }
  fx.words = fx.words.filter((w) => w.age < w.life);
  for (const r of fx.rings) r.age += dt;
  fx.rings = fx.rings.filter((r) => r.age < r.life);
  fx.shake = Math.max(0, fx.shake - dt);
  fx.flash = Math.max(0, fx.flash - dt);
  for (const key of ['banner', 'callout', 'medal']) {
    if (!fx[key]) continue;
    fx[key].age += dt;
    if (fx[key].age > fx[key].life) fx[key] = null;
  }
}
