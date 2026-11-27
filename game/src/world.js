// world.js — the whole mutable state of a Gobble Run run, and its update.
// Rendering lives in render.js; this file is pure game logic.

import { TURKEY, FARMER, WORLD, SCORE, ESCAPE_DISTANCE, GROUND_Y } from './config.js';
import { createRng } from './random.js';
import { spawnNext, nextSpawnGap, OBSTACLE_DEFS } from './obstacles.js';

export function createWorld(seed) {
  const rng = createRng(seed);
  const world = {
    rng,
    mode: 'title', // title | playing | paused | caught | escaped
    time: 0,
    distance: 0,
    score: 0,
    cornCount: 0,
    lives: TURKEY.startLives,
    speed: WORLD.startSpeed,
    scrollX: 0,
    turkey: {
      y: GROUND_Y - TURKEY.height,
      vy: 0,
      jumpsUsed: 0,
      ducking: false,
      invulnerable: 0,
      runPhase: 0,
      squash: 0,
    },
    farmer: {
      gap: FARMER.startGap,
      stumble: 0,
      runPhase: 0,
      armWave: 0,
    },
    obstacles: [],
    nextSpawnAt: 700,
    banner: '', // centre-screen announcement ("THE KITCHEN YARD!")
    bannerTime: 0,
    message: '', // small floating feedback ("+25 CORN!")
    messageTime: 0,
    shake: 0,
    zone: 0,
    finished: false,
  };
  return world;
}

export function turkeyHitBox(world) {
  const t = world.turkey;
  const h = t.ducking ? TURKEY.duckHeight : TURKEY.height;
  const top = t.ducking ? GROUND_Y - h : t.y;
  return { x: TURKEY.x + 8, y: top + 4, w: TURKEY.width - 14, h: h - 6 };
}

export function farmerX(world) {
  return TURKEY.x - world.farmer.gap - 84;
}

function announce(world, text) {
  world.banner = text;
  world.bannerTime = 1.6;
}

function feedback(world, text) {
  world.message = text;
  world.messageTime = 1.1;
}

export function startRun(world) {
  const fresh = createWorld(world.rng ? (Math.random() * 1e9) | 0 : 1);
  Object.assign(world, fresh);
  world.mode = 'playing';
  announce(world, 'RUN, GOBBLES, RUN!');
}

export function updateWorld(world, dt, input, fx) {
  world.time += dt;
  if (world.bannerTime > 0) world.bannerTime -= dt;
  if (world.messageTime > 0) world.messageTime -= dt;
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 26);
  if (world.mode !== 'playing') return;

  const t = world.turkey;
  const farmer = world.farmer;

  // --- speed & distance -------------------------------------------------
  world.speed = Math.min(WORLD.maxSpeed, WORLD.startSpeed + world.distance * WORLD.speedPerMetre);
  const dx = world.speed * dt;
  world.scrollX += dx;
  world.distance += dx * WORLD.metresPerPixel;
  world.score += dx * WORLD.metresPerPixel * SCORE.perMetre;

  // --- turkey movement ----------------------------------------------------
  const onGround = t.y >= GROUND_Y - TURKEY.height - 0.5;
  t.ducking = input.held.duck && onGround;
  if (input.pressed.jump) {
    if (onGround) {
      t.vy = TURKEY.jumpVelocity;
      t.jumpsUsed = 1;
      t.squash = -0.25;
      fx.audio.jump();
      fx.particles.burst(TURKEY.x + 40, GROUND_Y - 4, 5, ['#d9b380', '#c49a6c'], 130);
    } else if (t.jumpsUsed === 1) {
      t.vy = TURKEY.doubleJumpVelocity;
      t.jumpsUsed = 2;
      fx.audio.doubleJump();
      fx.particles.burst(TURKEY.x + 40, t.y + TURKEY.height, 7, ['#ffffff', '#f3e2c7'], 150);
    }
  }
  if (!onGround || t.vy < 0) {
    const fastFall = input.held.duck ? 2.1 : 1;
    t.vy += TURKEY.gravity * fastFall * dt;
    t.y += t.vy * dt;
    if (t.y >= GROUND_Y - TURKEY.height) {
      t.y = GROUND_Y - TURKEY.height;
      t.vy = 0;
      t.jumpsUsed = 0;
      t.squash = 0.3;
      fx.particles.dust(TURKEY.x + 30, GROUND_Y);
      fx.particles.dust(TURKEY.x + 60, GROUND_Y);
    }
  }
  if (onGround && !t.ducking) {
    t.runPhase += dt * (6 + world.speed * 0.02);
    if (Math.random() < dt * 6) fx.particles.dust(TURKEY.x + 24, GROUND_Y);
  }
  t.squash *= Math.pow(0.0015, dt); // ease back to 0
  if (t.invulnerable > 0) t.invulnerable -= dt;

  // --- farmer ---------------------------------------------------------------
  farmer.runPhase += dt * (5.4 + world.speed * 0.016);
  farmer.armWave += dt * 7;
  if (farmer.stumble > 0) {
    farmer.stumble -= dt;
    farmer.gap += 190 * dt; // turkey pulls away while he is down
  } else {
    farmer.gap -= (FARMER.baseChase + world.distance * 0.012) * dt;
    farmer.gap += world.speed * 0.028 * dt; // turkey's own pace reopens it a touch
    if (t.ducking) farmer.gap -= 7 * dt; // ducking slows the escape
  }
  farmer.gap = Math.max(FARMER.minGap, Math.min(FARMER.maxGap, farmer.gap));
  if (farmer.gap <= FARMER.minGap + 2 && farmer.stumble <= 0) {
    hurtTurkey(world, fx, 'THE FARMER GRABBED YOU!');
  }

  // --- spawning ---------------------------------------------------------------
  world.nextSpawnAt -= dx;
  if (world.nextSpawnAt <= 0) {
    const spawned = spawnNext(world.rng, world.distance, 1340);
    if (spawned) world.obstacles.push(spawned);
    world.nextSpawnAt = nextSpawnGap(world.rng, world.speed);
  }

  // --- obstacles ---------------------------------------------------------------
  const box = turkeyHitBox(world);
  for (let i = world.obstacles.length - 1; i >= 0; i--) {
    const ob = world.obstacles[i];
    ob.x -= dx;
    if (ob.x + ob.w < -80) { world.obstacles.splice(i, 1); continue; }
    const def = OBSTACLE_DEFS[ob.kind];

    if (def.action === 'pickup') {
      if (!ob.collected && overlap(box, ob)) {
        ob.collected = true;
        world.obstacles.splice(i, 1);
        world.score += def.score;
        if (ob.kind === 'corn') { world.cornCount++; fx.audio.corn(); feedback(world, `+${def.score} CORN!`); }
        else { fx.audio.pie(); feedback(world, `+${def.score} PIE POWER!`); farmer.gap = Math.min(FARMER.maxGap, farmer.gap + 70); }
        fx.particles.sparkle(ob.x + ob.w / 2, ob.y + ob.h / 2);
      }
      continue;
    }

    // Farmer trips over jump obstacles he runs into.
    const fxPos = farmerX(world);
    if ((ob.kind === 'fence' || ob.kind === 'haybale') && farmer.stumble <= 0
        && fxPos + 74 > ob.x + 6 && fxPos + 74 < ob.x + ob.w && !ob.passed) {
      farmer.stumble = FARMER.stumbleSeconds;
      ob.passed = true;
      fx.audio.farmerTrip();
      fx.particles.burst(ob.x + ob.w / 2, GROUND_Y - 30, 10, ['#a4713a', '#7c4a21', '#e8c877'], 220);
      feedback(world, 'THE FARMER TRIPPED!');
      world.score += 40;
    }

    if (!ob.passed && overlap(box, shrink(ob, def.action === 'duck' ? 10 : 12))) {
      ob.passed = true;
      hurtTurkey(world, fx, def.action === 'duck' ? `OUCH! THE ${def.label.toUpperCase()}!` : `CRASH! THE ${def.label.toUpperCase()}!`);
    } else if (!ob.passed && ob.x + ob.w < box.x) {
      ob.passed = true;
      world.score += SCORE.nearMiss;
      fx.audio.nearMiss();
      feedback(world, `CLOSE! +${SCORE.nearMiss}`);
    }
  }

  // --- zone changes -------------------------------------------------------------
  const zoneNow = world.distance < 420 ? 0 : world.distance < 950 ? 1 : 2;
  if (zoneNow !== world.zone) {
    world.zone = zoneNow;
    announce(world, zoneNow === 1 ? 'INTO THE CORNFIELD!' : 'THE KITCHEN YARD — SO CLOSE!');
    fx.audio.gobble();
  }

  // --- finish ---------------------------------------------------------------------
  if (world.distance >= ESCAPE_DISTANCE && !world.finished) {
    world.finished = true;
    world.mode = 'escaped';
    world.score += SCORE.escapeBonus;
    fx.audio.escaped();
    fx.particles.burst(TURKEY.x + 46, GROUND_Y - 90, 30, ['#ff9d3c', '#ffd94d', '#7ec850', '#ffffff'], 380);
  }
}

function shrink(box, by) {
  return { x: box.x + by, y: box.y + by * 0.5, w: box.w - by * 2, h: box.h - by * 0.5 };
}

function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function hurtTurkey(world, fx, why) {
  const t = world.turkey;
  if (t.invulnerable > 0 || world.mode !== 'playing') return;
  world.lives -= 1;
  t.invulnerable = TURKEY.invulnerableSeconds;
  world.shake = 9;
  world.farmer.gap = Math.min(FARMER.maxGap, world.farmer.gap + 130);
  fx.audio.hit();
  fx.particles.burst(TURKEY.x + 46, t.y + 30, 12, ['#ffffff', '#e8dcc8', '#b3543f'], 300);
  if (world.lives <= 0) {
    world.mode = 'caught';
    world.finished = true;
    fx.audio.caught();
  } else {
    feedback(world, `${why} ${world.lives} ${world.lives === 1 ? 'LIFE' : 'LIVES'} LEFT!`);
  }
}
