// EMBERLIGHT — tuning constants. One place for every number the game balances on,
// so a wave, a speed or a score value can be changed without touching game logic.

export const VIEW = {
  width: 1280,
  height: 720,
  hudHeight: 64,
  playTop: 72,
  playBottom: 712,
  playLeft: 8,
  playRight: 1272,
};

export const PLAYER = {
  radius: 20,
  accel: 2600,
  maxSpeed: 340,
  friction: 5.2,
  invulnerableMs: 1800,
  trailLength: 14,
};

export const EMBER = {
  radius: 13,
  baseScore: 10,
  comboWindowMs: 2600,
  maxCombo: 8,
  driftSpeed: 14,
  pulseHz: 2.4,
};

// How many embers a wave asks for before the next wave begins.
export const waveQuota = (wave) => 7 + wave * 2;

// How many wraiths hunt at once on a given wave.
export const wraithCount = (wave) => Math.min(2 + wave, 12);

export const WRAITH = {
  radius: 19,
  baseSpeed: 96,
  speedPerWave: 13,
  maxSpeed: 235,
  turnRate: 3.4,
  wobbleHz: 1.7,
  spawnMargin: 46,
};

export const BRAVE = {
  // Grabbing an ember this close to a wraith pays the brave bonus.
  dangerRadius: 130,
  bonusPerWave: 25,
};

export const FLARE = {
  radius: 16,
  durationMs: 4000,
  wraithScore: 100,
  // Roughly one flare star every so many seconds of play.
  spawnEveryMs: 22000,
};

export const LIVES = {
  start: 3,
  max: 5,
  // A fresh lantern every fourth wave, up to the cap.
  bonusEveryWave: 4,
};

export const COLORS = {
  ink: '#0b1026',
  deep: '#131a3d',
  panel: 'rgba(10, 14, 38, 0.82)',
  ember: '#ffc23d',
  emberHot: '#ff8a2a',
  lantern: '#ffe9a8',
  lanternCore: '#fff6d8',
  wraith: '#7a4fd0',
  wraithDark: '#3d2066',
  wraithEye: '#ff4d6d',
  flare: '#7df9ff',
  text: '#f4f1ff',
  dim: '#9aa3d1',
  danger: '#ff4d6d',
  good: '#7dff9e',
};
