// obstacles.js — the hazards and pickups of Gobble Run.
// Kinds: fence / haybale / dog (jump them), knife / oven (duck or dodge),
// corn / pie (grab them). The farmer tripping on his own obstacles is the
// game's best joke, so fences and hay bales double as farmer traps.

import { GROUND_Y, WORLD, ZONES, ESCAPE_DISTANCE } from './config.js';
import { randomRange, randomPick } from './random.js';

export const OBSTACLE_DEFS = {
  fence:   { w: 74, h: 62, action: 'jump', label: 'Fence' },
  haybale: { w: 84, h: 58, action: 'jump', label: 'Hay bale' },
  dog:     { w: 86, h: 56, action: 'jump', label: 'Farm dog' },
  knife:   { w: 96, h: 66, action: 'duck', label: 'Carving knife', top: 118 },
  oven:    { w: 104, h: 96, action: 'duck', label: 'Roasting oven', top: 0 },
  corn:    { w: 40, h: 40, action: 'pickup', label: 'Corn', score: 25 },
  pie:     { w: 52, h: 30, action: 'pickup', label: 'Pumpkin pie', score: 60 },
};

// Which hazards belong to which zone index (farmyard, cornfield, kitchen yard).
const ZONE_HAZARDS = [
  ['fence', 'haybale', 'dog', 'fence'],
  ['fence', 'dog', 'knife', 'haybale'],
  ['oven', 'knife', 'oven', 'dog', 'knife'],
];

export function zoneIndexFor(distance) {
  for (let i = 0; i < ZONES.length; i++) {
    if (distance < ZONES[i].until) return i;
  }
  return ZONES.length - 1;
}

export function zoneNameFor(distance) {
  return ZONES[zoneIndexFor(distance)].name;
}

// Spawns the next thing ahead of the camera. Returns null near the finish
// so the last stretch to the forest is a clean sprint.
export function spawnNext(rng, distance, worldX) {
  if (distance > ESCAPE_DISTANCE - 90) return null;
  const zone = zoneIndexFor(distance);
  const roll = rng();
  let kind;
  if (roll < 0.16) kind = 'corn';
  else if (roll < 0.21) kind = 'pie';
  else kind = randomPick(rng, ZONE_HAZARDS[zone]);
  const def = OBSTACLE_DEFS[kind];
  const y = def.action === 'duck' && def.top !== undefined && kind === 'knife'
    ? GROUND_Y - def.top - def.h
    : GROUND_Y - def.h;
  return {
    kind,
    x: worldX,
    y: kind === 'corn' ? GROUND_Y - 120 - rng() * 90 : y,
    w: def.w,
    h: def.h,
    passed: false,
    collected: false,
    bobPhase: rng() * Math.PI * 2,
  };
}

export function nextSpawnGap(rng, speed) {
  const speedTighten = Math.min(90, speed * 0.12);
  return randomRange(rng, WORLD.spawnMinGap - speedTighten, WORLD.spawnMaxGap - speedTighten);
}
