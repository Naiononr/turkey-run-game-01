// shots.js — deterministic staging for the maker's screenshots.
// ?shot=cover|play|kitchen|end&seed=N freezes a composed scene so the
// screenshots in shots.json are real renders of this exact code.

import { createWorld } from './world.js';
import { GROUND_Y, ESCAPE_DISTANCE } from './config.js';

function place(world, kind, x, y) {
  const dims = {
    fence: [74, 62], haybale: [84, 58], dog: [86, 56],
    knife: [96, 66], oven: [104, 96], corn: [40, 40], pie: [52, 30],
  };
  const [w, h] = dims[kind];
  world.obstacles.push({
    kind, x,
    y: y !== undefined ? y : GROUND_Y - h,
    w, h, passed: false, collected: false, bobPhase: 1.3,
  });
}

function baseScene(seed) {
  const world = createWorld(seed);
  world.mode = 'playing';
  world.time = 2.4;
  return world;
}

export function buildShotScene(name, seed) {
  const world = baseScene(seed);
  if (name === 'cover') {
    world.mode = 'title';
    world.distance = 12;
    world.scrollX = 260;
    world.turkey.runPhase = 2.2;
    world.farmer.gap = 192;
    world.farmer.runPhase = 1.4;
    place(world, 'fence', 700);
    place(world, 'corn', 830, GROUND_Y - 190);
    place(world, 'haybale', 1010);
    return world;
  }
  if (name === 'play') {
    world.distance = 268;
    world.score = 486;
    world.cornCount = 3;
    world.lives = 3;
    world.scrollX = 4873;
    world.turkey.y = GROUND_Y - 74 - 96; // mid-jump over the fence
    world.turkey.runPhase = 3.4;
    world.farmer.gap = 192;
    world.farmer.runPhase = 2.1;
    place(world, 'fence', 330);
    place(world, 'corn', 600, GROUND_Y - 168);
    place(world, 'corn', 684, GROUND_Y - 198);
    place(world, 'dog', 900);
    place(world, 'haybale', 1120);
    world.message = 'CLOSE! +15';
    world.messageTime = 0.9;
    return world;
  }
  if (name === 'kitchen') {
    world.distance = 1210;
    world.score = 1730;
    world.cornCount = 7;
    world.lives = 2;
    world.scrollX = 21990;
    world.turkey.ducking = true; // sliding under the carving knife
    world.turkey.runPhase = 4.2;
    world.farmer.gap = 190;
    world.farmer.runPhase = 0.6;
    place(world, 'knife', 268, GROUND_Y - 118 - 66);
    place(world, 'oven', 660);
    place(world, 'pie', 880, GROUND_Y - 60);
    place(world, 'knife', 1060, GROUND_Y - 118 - 66);
    world.banner = 'THE KITCHEN YARD — SO CLOSE!';
    world.bannerTime = 1.4;
    return world;
  }
  if (name === 'escaped') {
    world.mode = 'escaped';
    world.distance = ESCAPE_DISTANCE;
    world.score = 2840;
    world.cornCount = 11;
    world.lives = 2;
    world.scrollX = 27270;
    world.farmer.gap = 420;
    world.turkey.runPhase = 2.6;
    return world;
  }
  // end: caught, farmer right on the turkey.
  world.mode = 'caught';
  world.distance = 864;
  world.score = 1215;
  world.cornCount = 5;
  world.lives = 0;
  world.scrollX = 15700;
  world.farmer.gap = 96;
  world.turkey.runPhase = 1.1;
  place(world, 'oven', 760);
  place(world, 'fence', 1020);
  return world;
}

export function readShotRequest() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return null;
  const seed = Number(params.get('seed') ?? '1') || 1;
  return { name: shot, seed };
}
