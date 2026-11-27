// screens.js — title, pause, caught and escaped screens drawn over the world.

import { VIEW_WIDTH, VIEW_HEIGHT, ESCAPE_DISTANCE } from './config.js';
import { drawTurkey, drawFarmer } from './render.js';

function panel(ctx, w, h) {
  const x = (VIEW_WIDTH - w) / 2;
  const y = (VIEW_HEIGHT - h) / 2;
  ctx.fillStyle = 'rgba(43,22,5,0.88)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 22);
  ctx.fill();
  ctx.strokeStyle = '#ffb02e';
  ctx.lineWidth = 5;
  ctx.stroke();
  return { x, y };
}

function bigTitle(ctx, text, y, size = 74) {
  ctx.font = `bold ${size}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 10;
  ctx.strokeText(text, VIEW_WIDTH / 2, y);
  ctx.fillStyle = '#ffd94d';
  ctx.fillText(text, VIEW_WIDTH / 2, y);
}

function line(ctx, text, y, size = 26, color = '#fff7e6') {
  ctx.font = `${size}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillStyle = color;
  ctx.fillText(text, VIEW_WIDTH / 2, y);
}

function buttonHint(ctx, text, y) {
  ctx.font = 'bold 28px Georgia, serif';
  ctx.textAlign = 'center';
  const w = ctx.measureText(text).width + 44;
  ctx.fillStyle = '#c2571f';
  ctx.beginPath();
  ctx.roundRect(VIEW_WIDTH / 2 - w / 2, y - 34, w, 50, 25);
  ctx.fill();
  ctx.fillStyle = '#fff7e6';
  ctx.fillText(text, VIEW_WIDTH / 2, y);
}

export function drawTitleScreen(ctx, world) {
  // A posed scene: turkey mid-stride, farmer looming behind.
  drawTurkey(ctx, world);
  drawFarmer(ctx, world);
  ctx.fillStyle = 'rgba(43,22,5,0.45)';
  ctx.fillRect(0, 96, VIEW_WIDTH, 478);
  bigTitle(ctx, 'GOBBLE RUN', 208);
  line(ctx, 'A TURKEY ESCAPE', 262, 34, '#ffb02e');
  line(ctx, 'Thanksgiving is coming — and Gobbles the turkey is NOT on the menu!', 316, 25);
  line(ctx, 'Outrun Farmer Brown, hurdle the fences, duck the oven & the carving knife,', 350, 23);
  line(ctx, `and sprint ${ESCAPE_DISTANCE}m to the Freedom Forest!`, 380, 23);
  buttonHint(ctx, '▶  PRESS SPACE OR CLICK TO RUN!', 452);
  line(ctx, 'SPACE / ↑ jump (twice = double jump) • ↓ duck • P pause • grab corn & pie', 512, 22, '#ffe3a3');
  line(ctx, 'Beware: if the farmer gets close enough, he grabs — three lives, that is all!', 546, 22, '#ffe3a3');
}

export function drawPauseScreen(ctx) {
  panel(ctx, 520, 300);
  bigTitle(ctx, 'PAUSED', 330, 56);
  line(ctx, 'The farmer is catching his breath too…', 386, 24);
  buttonHint(ctx, 'PRESS P TO KEEP RUNNING', 470);
}

export function drawCaughtScreen(ctx, world) {
  panel(ctx, 760, 430);
  bigTitle(ctx, 'CAUGHT!', 268, 66);
  line(ctx, 'Farmer Brown got his Thanksgiving turkey… this time.', 322, 25);
  line(ctx, `You ran ${Math.floor(world.distance)}m of ${ESCAPE_DISTANCE}m to freedom`, 366, 26, '#ffb02e');
  line(ctx, `FINAL SCORE  ${Math.floor(world.score)}`, 412, 32, '#ffd94d');
  line(ctx, `Corn collected: ${world.cornCount} 🌽`, 452, 24);
  buttonHint(ctx, '↻  PRESS SPACE TO RUN AGAIN', 528);
}

export function drawEscapedScreen(ctx, world) {
  panel(ctx, 760, 430);
  bigTitle(ctx, 'YOU ESCAPED! 🎉', 268, 62);
  line(ctx, 'Gobbles made it to the Freedom Forest — no turkey on this table!', 322, 25);
  line(ctx, `Full ${ESCAPE_DISTANCE}m sprint with ${world.lives} ${world.lives === 1 ? 'life' : 'lives'} to spare`, 366, 26, '#ffb02e');
  line(ctx, `FINAL SCORE  ${Math.floor(world.score)}  (includes +500 escape bonus)`, 412, 29, '#ffd94d');
  line(ctx, `Corn collected: ${world.cornCount} 🌽`, 452, 24);
  buttonHint(ctx, '↻  PRESS SPACE TO RUN AGAIN', 528);
}
