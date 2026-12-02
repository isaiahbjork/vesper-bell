// The high-score table, kept in this browser. Storage can be missing (a private window), so every
// read and write is guarded and the cabinet's own default table stands in.

const KEY = 'vesper-bell-scores-v1';

const HOUSE = [
  { name: 'ABBESS', score: 90000000, wave: 200 },
  { name: 'SEXTON', score: 40000000, wave: 130 },
  { name: 'NOVICE', score: 15000000, wave: 80 },
  { name: 'CHORUS', score: 4000000, wave: 40 },
  { name: 'PILGRIM', score: 600000, wave: 12 },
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
