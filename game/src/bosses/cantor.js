// The Cantor, first boss (waves 5, 20, 35...): fans, tolling rings, a called choir, and in phase 2 the Dies Irae.
import { ARENA } from '../config.js';
import { angleTo, fan, ring } from '../patterns.js';
import { makeFoe } from '../foes.js';

export const CANTOR = {
  key: 'cantor',
  name: 'THE CANTOR',
  title: 'first voice of the Hollow Choir',
  hp: 28,
  r: 52,
  points: 5000,
  attacks: [
    { name: 'HYMN OF FANS', tell: 0.9, length: 2.6, beat: 0.42, fire: (w, b) => fan(w, b.x, b.y, 5, 0.9, 165, 'the Cantor’s Hymn of Fans') },
    { name: 'TOLLING RINGS', tell: 1.0, length: 2.4, beat: 0.6, fire: (w, b, n) => ring(w, b.x, b.y, 18, 125, n * 0.17, 'the Cantor’s Tolling Rings') },
    { name: 'CALL THE CHOIR', tell: 0.8, length: 1.2, beat: 0.6, fire: (w, b, n) => n < 2 && makeFoe(w, 'choirling', angleTo(ARENA.x, ARENA.y, b.x, b.y) + (n ? 0.9 : -0.9)) },
    { name: 'DIES IRAE', tell: 1.0, length: 2.8, beat: 0.5, fire: (w, b, n) => { ring(w, b.x, b.y, 14, 115, n * 0.23, 'the Cantor’s Dies Irae'); fan(w, b.x, b.y, 3, 0.4, 190, 'the Cantor’s Dies Irae'); } },
  ],
};
