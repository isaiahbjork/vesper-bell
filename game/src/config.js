// Every tunable number in one place: the field, the one rule (parry), the scoring that pays for
// risk, and the pace of the waves. The rest of the game reads these and holds no magic numbers.

/** The logical screen. The canvas scales it to fit, keeping 16:10. */
export const VIEW = { width: 960, height: 600 };

/** The round arena: the rose window the whole fight happens inside. */
export const ARENA = { x: 480, y: 318, radius: 236 };

/** Fixed simulation step: 120 per second, so input answers on the frame it lands. */
export const STEP = 1 / 120;

export const PLAYER = {
  speed: 250,
  /** The hurt box is the small bright core, not the whole sprite. */
  hitRadius: 6,
  drawRadius: 17,
  lives: 3,
  /** Seconds of blink after a life is lost. */
  invulnerable: 2.2,
  /** Lives earned at these scores. */
  extraLifeAt: [150000, 600000, 2000000],
};

/** The one rule: click to parry. Whatever is inside the ring flies back at your cursor. */
export const PARRY = {
  radius: 50,
  /** A bolt this close when you click is a PERFECT: it turns gold, pierces and pays triple. */
  perfectRadius: 25,
  /** How long the ring stays open after the click. */
  window: 0.15,
  /** A click that catches nothing locks the ring this long: spam is punished. */
  whiffLock: 0.5,
  /** A click that catches something is ready again almost at once. */
  hitLock: 0.08,
  returnSpeed: 1.75,
  minReturnSpeed: 430,
};

export const SCORE = {
  perfect: 250,
  good: 50,
  graze: 10,
  grazeRadius: 26,
  multiplierMax: 10,
  perfectMultiplier: 0.2,
  goodMultiplier: 0.05,
  grazeMultiplier: 0.02,
  /** Seconds without a parry before the multiplier starts to drain, and how fast it drains. */
  decayDelay: 2.5,
  decayPerSecond: 0.35,
  /** A returned bolt that kills again pays its chain count times over. */
  chainStep: 1,
  noHitWave: 2000,
  waveClearPerSecond: 40,
};

export const WAVES = {
  /** A boss holds every fifth wave. */
  bossEvery: 5,
  /** The night's length; past it the Encore runs on with no end. */
  total: 100,
  /** Seconds of breathing room and the wave banner between waves. */
  intermission: 2.4,
  /** How much faster every bolt flies per wave after the first. */
  speedPerWave: 0.035,
  speedMax: 1.9,
};

/** Sunlit cathedral: pale limestone and parchment, dark lead and ink, crimson for every threat. */
export const COLORS = {
  lead: '#24170f',
  stone: '#eadbbb',
  stoneDark: '#cdb88f',
  paper: '#fbf3e1',
  ink: '#2a1b12',
  dim: '#7d6a55',
  light: '#fffaf0',
  gold: '#ffc21a',
  goldDeep: '#b97c00',
  player: '#14b3c7',
  playerDeep: '#0a6f80',
  threat: '#d4102f',
  threatHot: '#ffffff',
  friendly: '#21d4ea',
  warn: '#e8650c',
  good: '#0f8a5f',
};
