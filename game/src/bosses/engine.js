// The Rose Engine, second boss (waves 10, 25, 40...): petal spirals, a thorn crown, sown Rosettes, and in phase 2 a Full Bloom.
import { ARENA } from '../config.js';
import { aimed, angleTo, ring, spiral } from '../patterns.js';
import { makeFoe } from '../foes.js';

export const ROSE_ENGINE = {
  key: 'engine',
  name: 'THE ROSE ENGINE',
  title: 'a window that learned to turn',
  hp: 42,
  r: 56,
  points: 10000,
  attacks: [
    { name: 'PETAL SPIRAL', tell: 0.9, length: 3.2, beat: 0.12, fire: (w, b, n) => spiral(w, b.x, b.y, 4, 140, n * 0.21, 'the Rose Engine’s Petal Spiral') },
    { name: 'THORN CROWN', tell: 1.0, length: 2.2, beat: 0.7, fire: (w, b, n) => { ring(w, b.x, b.y, 24, 115, n * 0.13, 'the Rose Engine’s Thorn Crown'); aimed(w, b.x, b.y, 200, 'the Rose Engine’s Thorn Crown'); } },
    { name: 'SOW ROSETTES', tell: 0.8, length: 1.0, beat: 0.5, fire: (w, b, n) => n < 2 && makeFoe(w, 'rosette', angleTo(ARENA.x, ARENA.y, b.x, b.y) + Math.PI + (n ? 0.7 : -0.7)) },
    { name: 'FULL BLOOM', tell: 1.0, length: 3.0, beat: 0.14, fire: (w, b, n) => { spiral(w, b.x, b.y, 3, 135, n * 0.24, 'the Rose Engine’s Full Bloom'); spiral(w, b.x, b.y, 3, 120, -n * 0.24, 'the Rose Engine’s Full Bloom'); } },
  ],
};
