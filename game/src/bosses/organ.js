// The Hollow Organ, third boss (waves 15, 30, 45...): pipe lances, chord walls with gaps, a dirge, and in phase 2 the Last Chord.
import { angleTo, lance, ring, spiral } from '../patterns.js';

export const HOLLOW_ORGAN = {
  key: 'organ',
  name: 'THE HOLLOW ORGAN',
  title: 'the choir’s last instrument',
  hp: 58,
  r: 56,
  points: 20000,
  attacks: [
    { name: 'PIPE LANCES', tell: 1.0, length: 2.8, beat: 0.55, fire: (w, b, n) => lance(w, b.x + (n % 2 ? -34 : 34), b.y + 20, angleTo(b.x, b.y, w.player.x, w.player.y) + (n % 3 - 1) * 0.12, 'the Organ’s Pipe Lances') },
    { name: 'CHORD WALLS', tell: 1.1, length: 2.6, beat: 0.85, fire: (w, b, n) => { for (let i = 0; i < 30; i += 1) if (i % 10 > 1) spawnArc(w, b, i, n); } },
    { name: 'DIRGE', tell: 0.9, length: 3.0, beat: 0.1, fire: (w, b, n) => spiral(w, b.x, b.y, 3, 130, (n % 2 ? 1 : -1) * n * 0.19, 'the Organ’s Dirge') },
    { name: 'LAST CHORD', tell: 1.1, length: 3.0, beat: 0.6, fire: (w, b, n) => { ring(w, b.x, b.y, 20, 110, n * 0.15, 'the Organ’s Last Chord'); lance(w, b.x, b.y + 30, angleTo(b.x, b.y, w.player.x, w.player.y), 'the Organ’s Last Chord'); } },
  ],
};

function spawnArc(world, boss, i, n) {
  const angle = (i / 30) * Math.PI * 2 + n * 0.31;
  ring(world, boss.x, boss.y, 1, 120, angle, 'the Organ’s Chord Walls');
}
