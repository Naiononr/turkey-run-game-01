// main.js — Gobble Run entry point: owns the canvas, the game loop and
// the mode transitions (title → playing → paused / caught / escaped).

import { createWorld, startRun, updateWorld } from './world.js';
import { renderWorld } from './render.js';
import { drawTitleScreen, drawPauseScreen, drawCaughtScreen, drawEscapedScreen } from './screens.js';import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createParticles } from './particles.js';
import { buildShotScene, readShotRequest } from './shots.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createAudio();
const particles = createParticles();
const fx = { audio, particles };

const shot = readShotRequest();
let world = shot ? buildShotScene(shot.name, shot.seed) : createWorld((Math.random() * 1e9) | 0);
if (!shot) world.mode = 'title';

// Debug/testing handle: lets a headless browser verify live game state.
window.__gobbleRun = {
  get world() { return world; },
  restart() { startRun(world); particles.clear(); },
};

let lastStamp = performance.now();
let titleIdle = 0;

function frame(now) {
  const dt = Math.min(0.033, (now - lastStamp) / 1000 || 0.016);
  lastStamp = now;
  const pressed = input.consumePressed();

  if (shot) {
    // Frozen staged scene for screenshots: draw once per frame, never advance.
    renderWorld(ctx, world, particles);
    if (world.mode === 'title') drawTitleScreen(ctx, world);
    if (world.mode === 'caught') drawCaughtScreen(ctx, world);
    if (world.mode === 'escaped') drawEscapedScreen(ctx, world);
    requestAnimationFrame(frame);
    return;
  }

  if (pressed.any) audio.unlock();

  if (world.mode === 'title') {
    titleIdle += dt;
    world.time += dt;
    world.turkey.runPhase += dt * 7; // idle strut on the title screen
    if (pressed.any && titleIdle > 0.25) {
      startRun(world);
      particles.clear();
    }
  } else if (world.mode === 'playing') {
    if (pressed.pause) {
      world.mode = 'paused';
    } else {
      updateWorld(world, dt, { held: input.held, pressed }, fx);
      particles.update(dt);
      audio.updateMusic(dt, true);
    }
  } else if (world.mode === 'paused') {
    if (pressed.pause || pressed.jump) world.mode = 'playing';
  } else if (world.mode === 'caught' || world.mode === 'escaped') {
    particles.update(dt);
    if (pressed.any) {
      startRun(world);
      particles.clear();
    }
  }

  ctx.save();
  if (world.shake > 0) {
    ctx.translate((Math.random() - 0.5) * world.shake, (Math.random() - 0.5) * world.shake);
  }
  renderWorld(ctx, world, particles);
  ctx.restore();

  if (world.mode === 'title') drawTitleScreen(ctx, world);
  else if (world.mode === 'paused') drawPauseScreen(ctx);
  else if (world.mode === 'caught') drawCaughtScreen(ctx, world);
  else if (world.mode === 'escaped') drawEscapedScreen(ctx, world);

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
