// config.js — every tuning number for Gobble Run in one place.

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
export const GROUND_Y = 596; // top edge of the dirt the turkey runs on

export const ESCAPE_DISTANCE = 1500; // metres to the forest = freedom

export const TURKEY = {
  x: 300, // fixed screen position; the world scrolls past
  width: 92,
  height: 74,
  duckHeight: 46,
  gravity: 2600,
  jumpVelocity: -1080,
  doubleJumpVelocity: -920,
  startLives: 3,
  invulnerableSeconds: 1.4,
};

export const FARMER = {
  startGap: 210, // px behind the turkey when a run begins
  minGap: 92, // closest he ever gets without grabbing
  maxGap: 430,
  baseChase: 26, // px/s he closes in by himself
  stumbleSeconds: 1.6, // how long a tripped farmer stays down
};

export const WORLD = {
  startSpeed: 330, // px/s at the first metre
  maxSpeed: 760,
  speedPerMetre: 0.42,
  metresPerPixel: 0.055,
  spawnMinGap: 300,
  spawnMaxGap: 560,
};

// Score values.
export const SCORE = {
  perMetre: 1,
  corn: 25,
  pie: 60,
  nearMiss: 15,
  escapeBonus: 500,
};

// The run changes scenery as the turkey crosses the farm.
export const ZONES = [
  { until: 420, name: 'THE FARMYARD' },
  { until: 950, name: 'THE CORNFIELD' },
  { until: ESCAPE_DISTANCE, name: 'THE KITCHEN YARD' },
];
