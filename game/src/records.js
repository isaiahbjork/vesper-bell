// The high-score table, kept in this browser. Storage can be missing (a private window), so every
// read and write is guarded and the cabinet's own default table stands in.

const KEY = 'vesper-bell-scores-v1';

const HOUSE = [
  { name: 'ABBESS', score: 40000000, wave: 100 },
  { name: 'SEXTON', score: 18000000, wave: 72 },
  { name: 'NOVICE', score: 6000000, wave: 41 },
  { name: 'CHORUS', score: 1500000, wave: 20 },
  { name: 'PILGRIM', score: 250000, wave: 8 },
];

export function loadScores() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (Array.isArray(saved) && saved.length) return saved;
  } catch {
    // No storage: use the house table.
  }
  return HOUSE.map((row) => ({ ...row }));
}

/** Files a finished run. Returns the new table and the run's place in it (-1 when off it). */
export function recordScore(scores, world) {
  const row = { name: 'YOU', score: world.scoring.score, wave: world.wave };
  const next = [...scores, row].sort((a, b) => b.score - a.score).slice(0, 5);
  const rank = next.indexOf(row);
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Unsaved; the table still shows for this session.
  }
  return { scores: next, rank };
}
