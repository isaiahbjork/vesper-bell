// Sixty-six medals, each a feat the rules make possible: a triple PERFECT, a chain of four, a
// Lancer broken mid-charge, a Mirrorkin struck from behind, every boss silenced. They are checked
// against each step's events and stamped on the board the moment they are earned.

export const MEDALS = [
  { key: 'first', name: 'FIRST TOLL', text: 'a PERFECT parry', test: (w, e) => e.some((x) => x.type === 'perfect') },
  { key: 'triple', name: 'CLEAN TRIPLE', text: '3 PERFECTs in one click', test: (w) => w.parry.perfects >= 3 },
  { key: 'chain2', name: 'TWO FOR ONE', text: 'a chain of 2', test: (w) => w.scoring.bestChain >= 2 },
  { key: 'chain3', name: 'THREE IN A ROW', text: 'a chain of 3', test: (w) => w.scoring.bestChain >= 3 },
  { key: 'chain4', name: 'FOUR-PART HARMONY', text: 'a chain of 4', test: (w) => w.scoring.bestChain >= 4 },
  { key: 'riposte', name: 'RIPOSTE', text: 'break a Lancer mid-charge', test: (w, e) => e.some((x) => x.type === 'riposte' && x.text.startsWith('RIPOSTE')) },
  { key: 'blank', name: 'POINT BLANK', text: 'strike a foe with the ring', test: (w, e) => e.some((x) => x.type === 'riposte' && x.text.startsWith('POINT')) },
  { key: 'tenfold', name: 'TENFOLD', text: 'reach x10', test: (w) => w.scoring.multiplier >= 10 },
  { key: 'shave', name: 'CLOSE SHAVE', text: '25 grazes in a run', test: (w) => w.scoring.grazes >= 25 },
  { key: 'saint', name: 'SAINT OF CLOSE CALLS', text: '100 grazes in a run', test: (w) => w.scoring.grazes >= 100 },
  { key: 'untouched', name: 'UNTOUCHED', text: 'clear a wave with no hit', test: (w, e) => e.some((x) => x.type === 'clear') && w.waveHits === 0 },
  { key: 'mirror', name: 'BEHIND THE GLASS', text: 'break a Mirrorkin', test: (w, e) => e.some((x) => x.type === 'kill' && x.foe === 'mirrorkin') },
  { key: 'gilded', name: 'GILT BREAKER', text: 'break a gilded elite', test: (w, e) => e.some((x) => x.type === 'kill' && x.elite) },
  { key: 'cantor', name: 'CANTOR SILENCED', text: 'beat the Cantor', test: (w, e) => e.some((x) => x.type === 'kill' && x.bossKey === 'cantor') },
  { key: 'engine', name: 'ENGINE STOPPED', text: 'beat the Rose Engine', test: (w, e) => e.some((x) => x.type === 'kill' && x.bossKey === 'engine') },
  { key: 'organ', name: 'ORGAN BROKEN', text: 'beat the Hollow Organ', test: (w, e) => e.some((x) => x.type === 'kill' && x.bossKey === 'organ') },
  { key: 'blessed', name: 'THRICE BLESSED', text: 'keep 3 blessings', test: (w) => w.blessings.length >= 3 },
  { key: 'million', name: 'MILLION TOLLS', text: 'score 1,000,000', test: (w) => w.scoring.score >= 1000000 },
  { key: 'encore', name: 'ENCORE', text: 'play past wave 200', test: (w) => w.wave > 200 },
  // Three per foe kind, bronze, silver and gold: break 25, 100 and 250 of them in a run.
  ...['choirling', 'fanwing', 'rosette', 'lancer', 'mirrorkin', 'splinter', 'watcher', 'warden'].flatMap((type) => [[25, 'BRONZE'], [100, 'SILVER'], [250, 'GOLD']].map(([n, tier]) => ({
    key: `hunt-${type}-${n}`,
    name: `${tier} ${type.toUpperCase()} BANE`,
    text: `break ${n} ${type}s`,
    test: (w) => (w.broken[type] ?? 0) >= n,
  }))),
  // One per boss: silence it without losing a bell in its wave.
  ...['cantor', 'engine', 'organ'].map((key) => ({
    key: `flawless-${key}`,
    name: `FLAWLESS ${key.toUpperCase()}`,
    text: 'beat it without a hit',
    test: (w, e) => e.some((x) => x.type === 'kill' && x.bossKey === key) && w.waveHits === 0,
  })),
  // The night's milestones, every tenth wave.
  ...Array.from({ length: 20 }, (_, i) => (i + 1) * 10).map((n) => ({ key: `wave-${n}`, name: `WAVE ${n}`, text: `reach wave ${n}`, test: (w) => w.wave >= n })),
];

/** Awards every medal this step earned. Call it at the end of a step, before its events are read. */
export function checkMedals(world) {
  const events = world.events;
  for (const medal of MEDALS) {
    if (world.medals.includes(medal.key)) continue;
    if (!medal.test(world, events)) continue;
    world.medals.push(medal.key);
    events.push({ type: 'medal', name: medal.name, text: medal.text, x: world.player.x, y: world.player.y - 70 });
  }
}
