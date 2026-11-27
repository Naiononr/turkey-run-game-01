// render.js — all canvas drawing for Gobble Run: parallax autumn scenery,
// the turkey, the farmer, every obstacle, and the HUD. Original vector art.

import { VIEW_WIDTH, VIEW_HEIGHT, GROUND_Y, TURKEY, ESCAPE_DISTANCE } from './config.js';
import { zoneIndexFor } from './obstacles.js';
import { farmerX } from './world.js';

const SKY_BY_ZONE = [
  ['#ffe3a3', '#ffb35c'],
  ['#ffd98e', '#ff9e4f'],
  ['#ffc98a', '#f08a4b'],
];

export function renderWorld(ctx, world, particles) {
  const zone = zoneIndexFor(world.distance);
  drawSky(ctx, zone, world.time);
  drawParallax(ctx, world, zone);
  drawGround(ctx, world, zone);
  for (const ob of world.obstacles) drawObstacle(ctx, ob, world.time);
  drawFarmer(ctx, world);
  drawTurkey(ctx, world);
  particles.draw(ctx);
  drawHud(ctx, world);
  if (world.bannerTime > 0) drawBanner(ctx, world);
  if (world.messageTime > 0) drawFeedback(ctx, world);
}

function drawSky(ctx, zone, time) {
  const [top, bottom] = SKY_BY_ZONE[zone];
  const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  grad.addColorStop(0, top);
  grad.addColorStop(1, bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_WIDTH, GROUND_Y);
  // Sun with a soft halo.
  ctx.fillStyle = 'rgba(255,244,200,0.55)';
  ctx.beginPath(); ctx.arc(1120, 108, 74, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath(); ctx.arc(1120, 108, 50, 0, Math.PI * 2); ctx.fill();
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,250,238,0.85)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 360 + time * (6 + i * 2)) % (VIEW_WIDTH + 240)) - 120;
    const cy = 56 + (i % 3) * 44;
    cloud(ctx, cx, cy, 34 + (i % 2) * 12);
  }
}

function cloud(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.arc(x + r * 0.9, y + 4, r * 0.7, 0, Math.PI * 2);
  ctx.arc(x - r * 0.9, y + 5, r * 0.62, 0, Math.PI * 2);
  ctx.fill();
}

function drawParallax(ctx, world, zone) {
  // Far tree line / kitchen rooftops, scrolling slowly.
  const off = -(world.scrollX * 0.25 % 320);
  for (let x = off - 320; x < VIEW_WIDTH + 320; x += 320) {
    if (zone === 2) drawHouseSilhouette(ctx, x, GROUND_Y - 218);
    else drawTree(ctx, x + 60, GROUND_Y - 128, 1.15, zone);
    drawTree(ctx, x + 210, GROUND_Y - 110, 0.9, zone);
  }
  // Mid layer: fence posts in the farmyard, corn stalks in the field,
  // picket fence + pumpkins near the kitchen.
  const midOff = -(world.scrollX * 0.55 % 210);
  for (let x = midOff - 210; x < VIEW_WIDTH + 210; x += 210) {
    if (zone === 0) drawBarnPost(ctx, x, GROUND_Y);
    else if (zone === 1) drawCornStalk(ctx, x, GROUND_Y, 150);
    else drawPicket(ctx, x, GROUND_Y);
  }
  if (zone === 0) drawBarn(ctx, 880 - (world.scrollX * 0.25 % 1600), GROUND_Y);
}

function drawTree(ctx, x, baseY, scale, zone) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(-7, -38, 14, 40);
  const colors = zone === 1 ? ['#d9822b', '#c2571f', '#e8a33c'] : ['#c2571f', '#d9822b', '#a83e1c'];
  colors.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc((i - 1) * 20, -64 - (i % 2) * 14, 34 - i * 4, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawHouseSilhouette(ctx, x, baseY) {
  ctx.fillStyle = 'rgba(146,74,32,0.5)';
  ctx.fillRect(x, baseY + 60, 190, 158);
  ctx.beginPath();
  ctx.moveTo(x - 12, baseY + 62);
  ctx.lineTo(x + 95, baseY);
  ctx.lineTo(x + 202, baseY + 62);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,214,120,0.9)';
  ctx.fillRect(x + 34, baseY + 104, 30, 36);
  ctx.fillRect(x + 122, baseY + 104, 30, 36);
}

function drawBarn(ctx, x, groundY) {
  if (x < -320 || x > VIEW_WIDTH + 60) return;
  ctx.fillStyle = '#a83e1c';
  ctx.fillRect(x, groundY - 190, 240, 190);
  ctx.fillStyle = '#8c3315';
  ctx.beginPath();
  ctx.moveTo(x - 16, groundY - 190);
  ctx.lineTo(x + 120, groundY - 262);
  ctx.lineTo(x + 256, groundY - 190);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f7e8d0';
  ctx.fillRect(x + 84, groundY - 118, 72, 118);
  ctx.strokeStyle = '#7c4a21';
  ctx.lineWidth = 6;
  ctx.strokeRect(x + 84, groundY - 118, 72, 118);
  ctx.beginPath();
  ctx.moveTo(x + 84, groundY - 118); ctx.lineTo(x + 156, groundY);
  ctx.moveTo(x + 156, groundY - 118); ctx.lineTo(x + 84, groundY);
  ctx.stroke();
  ctx.fillStyle = '#fff7e6';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('HAPPY HARVEST FARM', x + 120, groundY - 140);
}

function drawBarnPost(ctx, x, groundY) {
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(x, groundY - 64, 12, 64);
  ctx.fillRect(x - 30, groundY - 52, 74, 9);
  ctx.fillRect(x - 30, groundY - 26, 74, 9);
}

function drawCornStalk(ctx, x, groundY, h) {
  ctx.strokeStyle = '#7a8c2f';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x, groundY);
  ctx.quadraticCurveTo(x + 6, groundY - h * 0.6, x, groundY - h);
  ctx.stroke();
  ctx.fillStyle = '#5d7023';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(x + (i % 2 ? 14 : -14), groundY - 36 - i * 38, 20, 7, i % 2 ? 0.5 : -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.ellipse(x + 4, groundY - h * 0.62, 8, 18, 0.2, 0, Math.PI * 2);
  ctx.fill();
}

function drawPicket(ctx, x, groundY) {
  ctx.fillStyle = '#f3e6cf';
  for (let i = 0; i < 3; i++) {
    const px = x + i * 26;
    ctx.beginPath();
    ctx.moveTo(px, groundY);
    ctx.lineTo(px, groundY - 54);
    ctx.lineTo(px + 8, groundY - 64);
    ctx.lineTo(px + 16, groundY - 54);
    ctx.lineTo(px + 16, groundY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#e07b26';
  ctx.beginPath(); ctx.ellipse(x + 96, groundY - 14, 24, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5d7023';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 96, groundY - 28); ctx.quadraticCurveTo(x + 100, groundY - 38, x + 108, groundY - 38); ctx.stroke();
}

function drawGround(ctx, world, zone) {
  ctx.fillStyle = zone === 2 ? '#9c6b43' : '#b07a3f';
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, VIEW_HEIGHT - GROUND_Y);
  ctx.fillStyle = zone === 1 ? '#8fae3e' : '#7ec850';
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, 16);
  ctx.fillStyle = 'rgba(90,55,20,0.35)';
  const off = -(world.scrollX % 90);
  for (let x = off; x < VIEW_WIDTH + 90; x += 90) {
    ctx.fillRect(x, GROUND_Y + 44 + ((x * 7) % 40), 34, 6);
  }
  // The forest edge = freedom, drawn when the finish is near.
  const forestX = TURKEY.x + (ESCAPE_DISTANCE - world.distance) / 0.055;
  if (forestX < VIEW_WIDTH + 300) {
    drawForestGate(ctx, forestX);
  }
}

function drawForestGate(ctx, x) {
  for (let i = 0; i < 4; i++) {
    drawTree(ctx, x + 40 + i * 64, GROUND_Y - 96, 1.5, 0);
  }
  ctx.fillStyle = '#3f6123';
  ctx.fillRect(x - 8, GROUND_Y - 210, 300, 26);
  ctx.fillStyle = '#fff7e6';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM FOREST →', x + 142, GROUND_Y - 190);
}

// --- characters ------------------------------------------------------------

export function drawTurkey(ctx, world) {
  const t = world.turkey;
  const ducking = t.ducking;
  const h = ducking ? TURKEY.duckHeight : TURKEY.height;
  const top = ducking ? GROUND_Y - h : t.y;
  const blink = t.invulnerable > 0 && Math.floor(world.time * 14) % 2 === 0;
  ctx.save();
  ctx.translate(TURKEY.x + TURKEY.width / 2, top + h);
  ctx.scale(1, 1 + t.squash * 0.4);
  ctx.translate(-(TURKEY.x + TURKEY.width / 2), -(top + h));
  if (blink) ctx.globalAlpha = 0.35;

  const legSwing = Math.sin(t.runPhase) * (ducking ? 4 : 10);
  const footY = Math.min(GROUND_Y, top + h + 15); // feet plant on the dirt, dangle in the air
  ctx.strokeStyle = '#e07b26';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(TURKEY.x + 36, top + h - 4); ctx.lineTo(TURKEY.x + 32 + legSwing, footY);
  ctx.moveTo(TURKEY.x + 58, top + h - 4); ctx.lineTo(TURKEY.x + 62 - legSwing, footY);
  ctx.stroke();

  // Tail feathers: a fan of autumn plumes.
  const fan = ducking ? 0.72 : 1;
  const featherColors = ['#b3543f', '#d9822b', '#8c4a1f', '#e8a33c', '#7a3418'];
  featherColors.forEach((color, i) => {
    const angle = (-0.9 + i * 0.34) * fan;
    ctx.save();
    ctx.translate(TURKEY.x + 14, top + h * 0.52);
    ctx.rotate(angle - 1.35);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.42, 9, h * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Body.
  const bodyGrad = ctx.createLinearGradient(0, top, 0, top + h);
  bodyGrad.addColorStop(0, '#a05a2c');
  bodyGrad.addColorStop(1, '#7c421c');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(TURKEY.x + 48, top + h * 0.55, 40, h * 0.46, ducking ? -0.12 : 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#8c4a1f';
  ctx.beginPath();
  ctx.ellipse(TURKEY.x + 44, top + h * 0.58, 22, h * 0.26, 0.3 + Math.sin(t.runPhase * 0.7) * 0.08, 0, Math.PI * 2);
  ctx.fill();

  // Neck & head, stretched forward when ducking.
  const headX = TURKEY.x + (ducking ? 96 : 82);
  const headY = top + (ducking ? h * 0.42 : 8);
  ctx.strokeStyle = '#5b7fa6';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(TURKEY.x + 66, top + h * 0.4);
  ctx.quadraticCurveTo(TURKEY.x + 80, top + h * 0.2, headX - 6, headY + 8);
  ctx.stroke();
  ctx.fillStyle = '#6f97bd';
  ctx.beginPath(); ctx.arc(headX, headY, 15, 0, Math.PI * 2); ctx.fill();
  // Wattle & snood.
  ctx.fillStyle = '#d63c2f';
  ctx.beginPath(); ctx.ellipse(headX + 6, headY + 12, 5, 10, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(headX + 13, headY - 3, 4, 8, 0.7, 0, Math.PI * 2); ctx.fill();
  // Beak & eye.
  ctx.fillStyle = '#ffb02e';
  ctx.beginPath();
  ctx.moveTo(headX + 12, headY - 2); ctx.lineTo(headX + 28, headY + 3); ctx.lineTo(headX + 12, headY + 8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1c1410';
  ctx.beginPath(); ctx.arc(headX + 4, headY - 3, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(headX + 5.2, headY - 4.2, 1.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawFarmer(ctx, world) {
  const f = world.farmer;
  const x = farmerX(world);
  const tripped = f.stumble > 0;
  const bob = tripped ? 0 : Math.abs(Math.sin(f.runPhase)) * 7;
  const baseY = GROUND_Y - bob;
  ctx.save();
  if (tripped) {
    ctx.translate(x + 46, GROUND_Y - 16);
    ctx.rotate(-0.32);
    ctx.translate(-(x + 46), -(GROUND_Y - 16));
  }
  // Legs (overalls blue).
  const swing = tripped ? 0 : Math.sin(f.runPhase) * 15;
  ctx.strokeStyle = '#33549e';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(x + 38, baseY - 62); ctx.lineTo(x + 30 + swing, baseY - 2);
  ctx.moveTo(x + 56, baseY - 62); ctx.lineTo(x + 64 - swing, baseY - 2);
  ctx.stroke();
  // Boots.
  ctx.fillStyle = '#4a2c14';
  ctx.fillRect(x + 20 + swing, baseY - 8, 20, 8);
  ctx.fillRect(x + 54 - swing, baseY - 8, 20, 8);
  // Body: plaid shirt + overalls bib.
  ctx.fillStyle = '#c23b2a';
  ctx.fillRect(x + 22, baseY - 122, 52, 66);
  ctx.fillStyle = '#33549e';
  ctx.fillRect(x + 30, baseY - 92, 36, 38);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(x + 22, baseY - 112 + i * 16); ctx.lineTo(x + 74, baseY - 112 + i * 16); ctx.stroke();
  }
  // Arm reaching for the turkey, waving.
  const wave = Math.sin(f.armWave) * 8;
  ctx.strokeStyle = '#e8b08a';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(x + 70, baseY - 112);
  ctx.quadraticCurveTo(x + 96, baseY - 118 + wave, x + 108, baseY - 96 + wave);
  ctx.stroke();
  // The carving knife in his other hand.
  ctx.save();
  ctx.translate(x + 16, baseY - 104 + wave * 0.4);
  ctx.rotate(0.5 + Math.sin(f.armWave) * 0.1);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(-4, -4, 9, 22);
  ctx.fillStyle = '#dfe6ee';
  ctx.beginPath();
  ctx.moveTo(0, -34); ctx.lineTo(9, -6); ctx.lineTo(-3, -6);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  // Head + straw hat.
  ctx.fillStyle = '#e8b08a';
  ctx.beginPath(); ctx.arc(x + 48, baseY - 136, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c1410';
  ctx.beginPath(); ctx.arc(x + 56, baseY - 140, 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7a3418';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x + 54, baseY - 128, 7, 0.25, Math.PI - 0.6); ctx.stroke(); // angry mouth
  ctx.fillStyle = '#e8c95c';
  ctx.fillRect(x + 22, baseY - 152, 52, 9);
  ctx.fillRect(x + 32, baseY - 168, 32, 17);
  ctx.restore();
  if (tripped) {
    ctx.fillStyle = '#7c4a21';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('OOF!', x + 48, GROUND_Y - 148);
  }
}

// --- obstacles ---------------------------------------------------------------

function drawObstacle(ctx, ob, time) {
  switch (ob.kind) {
    case 'fence': drawFence(ctx, ob); break;
    case 'haybale': drawHaybale(ctx, ob); break;
    case 'dog': drawDog(ctx, ob, time); break;
    case 'knife': drawKnife(ctx, ob, time); break;
    case 'oven': drawOven(ctx, ob, time); break;
    case 'corn': drawCorn(ctx, ob, time); break;
    case 'pie': drawPie(ctx, ob, time); break;
  }
}

function drawFence(ctx, ob) {
  ctx.fillStyle = '#9c6b35';
  ctx.fillRect(ob.x, ob.y, 10, ob.h);
  ctx.fillRect(ob.x + ob.w - 10, ob.y, 10, ob.h);
  ctx.fillStyle = '#b07f42';
  ctx.fillRect(ob.x - 4, ob.y + 10, ob.w + 8, 13);
  ctx.fillRect(ob.x - 4, ob.y + 34, ob.w + 8, 13);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.fillRect(ob.x - 4, ob.y + 21, ob.w + 8, 2);
  ctx.fillRect(ob.x - 4, ob.y + 45, ob.w + 8, 2);
}

function drawHaybale(ctx, ob) {
  ctx.fillStyle = '#e0aa3e';
  ctx.beginPath();
  ctx.ellipse(ob.x + ob.w / 2, ob.y + ob.h / 2, ob.w / 2, ob.h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b9822a';
  ctx.lineWidth = 3;
  for (const r of [0.3, 0.62, 0.92]) {
    ctx.beginPath();
    ctx.ellipse(ob.x + ob.w / 2, ob.y + ob.h / 2, ob.w / 2 * r, ob.h / 2 * r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawDog(ctx, ob, time) {
  const bounce = Math.abs(Math.sin(time * 11 + ob.bobPhase)) * 5;
  const y = ob.y - bounce;
  ctx.fillStyle = '#c9ced6';
  ctx.beginPath(); ctx.ellipse(ob.x + 42, y + 30, 34, 19, 0, 0, Math.PI * 2); ctx.fill(); // body
  ctx.beginPath(); ctx.arc(ob.x + 74, y + 16, 15, 0, Math.PI * 2); ctx.fill(); // head
  ctx.fillStyle = '#9aa1ab';
  ctx.beginPath(); ctx.ellipse(ob.x + 66, y + 6, 7, 12, 0.6, 0, Math.PI * 2); ctx.fill(); // ear
  ctx.strokeStyle = '#c9ced6';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(ob.x + 10, y + 24); ctx.quadraticCurveTo(ob.x - 6, y + 12, ob.x + 2, y + 2 + bounce); ctx.stroke(); // tail
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(ob.x + 24, y + 44); ctx.lineTo(ob.x + 20, y + 56);
  ctx.moveTo(ob.x + 58, y + 44); ctx.lineTo(ob.x + 64, y + 56);
  ctx.stroke();
  ctx.fillStyle = '#1c1410';
  ctx.beginPath(); ctx.arc(ob.x + 79, y + 13, 3, 0, Math.PI * 2); ctx.fill(); // eye
  ctx.beginPath(); ctx.ellipse(ob.x + 88, y + 20, 5, 4, 0, 0, Math.PI * 2); ctx.fill(); // nose
  ctx.fillStyle = '#d63c2f';
  ctx.fillRect(ob.x + 58, y + 22, 18, 6); // collar
}

function drawKnife(ctx, ob, time) {
  const sway = Math.sin(time * 5 + ob.bobPhase) * 0.08;
  ctx.save();
  ctx.translate(ob.x + ob.w / 2, ob.y + 8);
  ctx.rotate(-0.5 + sway);
  // Blade.
  ctx.fillStyle = '#dfe6ee';
  ctx.beginPath();
  ctx.moveTo(-52, 0);
  ctx.quadraticCurveTo(10, -14, 44, 2);
  ctx.quadraticCurveTo(10, 12, -52, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(120,140,160,0.5)';
  ctx.fillRect(-50, 8, 88, 3);
  // Handle.
  ctx.fillStyle = '#5a3418';
  ctx.fillRect(42, -3, 30, 17);
  ctx.fillStyle = '#c9a25e';
  ctx.beginPath(); ctx.arc(52, 5, 3, 0, Math.PI * 2); ctx.arc(64, 5, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  labelAbove(ctx, 'CARVING KNIFE!', ob.x + ob.w / 2, ob.y - 10);
}

function labelAbove(ctx, text, x, y) {
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.strokeStyle = '#fff7e6';
  ctx.lineWidth = 4;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = '#7c2d12';
  ctx.fillText(text, x, y);
}

function drawOven(ctx, ob, time) {
  ctx.fillStyle = '#3d3d44';
  ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
  ctx.fillStyle = '#54545e';
  ctx.fillRect(ob.x, ob.y, ob.w, 18);
  // Burners with flames.
  for (let i = 0; i < 3; i++) {
    const bx = ob.x + 20 + i * 32;
    ctx.fillStyle = '#22222a';
    ctx.beginPath(); ctx.arc(bx, ob.y + 9, 9, 0, Math.PI * 2); ctx.fill();
    const flicker = 5 + Math.sin(time * 13 + i * 2 + ob.bobPhase) * 2.5;
    ctx.fillStyle = '#ff8c2e';
    ctx.beginPath(); ctx.ellipse(bx, ob.y + 7, 5, flicker, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath(); ctx.ellipse(bx, ob.y + 8, 2.6, flicker * 0.55, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Oven door window with fire glow inside.
  const glow = 0.75 + Math.sin(time * 7 + ob.bobPhase) * 0.25;
  ctx.fillStyle = `rgba(255,${Math.floor(110 + glow * 60)},30,${0.85})`;
  ctx.fillRect(ob.x + 14, ob.y + 30, ob.w - 28, 40);
  ctx.strokeStyle = '#22222a';
  ctx.lineWidth = 4;
  ctx.strokeRect(ob.x + 14, ob.y + 30, ob.w - 28, 40);
  ctx.fillStyle = '#22222a';
  ctx.fillRect(ob.x + 10, ob.y + 78, ob.w - 20, 7);
  labelAbove(ctx, 'ROASTING OVEN', ob.x + ob.w / 2, ob.y - 10);
}

function drawCorn(ctx, ob, time) {
  const bobY = Math.sin(time * 3 + ob.bobPhase) * 6;
  ctx.save();
  ctx.translate(ob.x + ob.w / 2, ob.y + ob.h / 2 + bobY);
  ctx.rotate(0.5);
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.ellipse(0, 0, 11, 21, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d9a41c';
  ctx.lineWidth = 1.6;
  for (let r = -12; r <= 12; r += 6) {
    ctx.beginPath(); ctx.moveTo(-10, r); ctx.lineTo(10, r); ctx.stroke();
  }
  ctx.fillStyle = '#5d7023';
  ctx.beginPath(); ctx.ellipse(-9, 14, 6, 13, 0.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(9, 14, 6, 13, -0.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawPie(ctx, ob, time) {
  const bobY = Math.sin(time * 3 + ob.bobPhase) * 4;
  const y = ob.y + bobY;
  ctx.fillStyle = '#c8ccd4';
  ctx.beginPath(); ctx.ellipse(ob.x + 26, y + 22, 27, 8, 0, 0, Math.PI * 2); ctx.fill(); // tin
  ctx.fillStyle = '#e07b26';
  ctx.beginPath(); ctx.ellipse(ob.x + 26, y + 15, 24, 10, 0, 0, Math.PI * 2); ctx.fill(); // filling
  ctx.strokeStyle = '#c2571f';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(ob.x + 8, y + 12); ctx.lineTo(ob.x + 44, y + 18); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ob.x + 8, y + 18); ctx.lineTo(ob.x + 44, y + 12); ctx.stroke();
  ctx.fillStyle = '#fff7e6';
  ctx.beginPath(); ctx.arc(ob.x + 26, y + 8, 6, 0, Math.PI * 2); ctx.fill(); // cream dollop
}

// --- HUD ----------------------------------------------------------------------

export function drawHud(ctx, world) {
  // Top bar.
  ctx.fillStyle = 'rgba(58,30,8,0.82)';
  ctx.fillRect(0, 0, VIEW_WIDTH, 64);
  ctx.fillStyle = '#fff7e6';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${Math.floor(world.score)}`, 22, 42);
  ctx.textAlign = 'center';
  ctx.fillText(`DISTANCE ${Math.floor(world.distance)}m / ${ESCAPE_DISTANCE}m`, VIEW_WIDTH / 2, 42);
  // Lives as turkey heads.
  ctx.textAlign = 'right';
  ctx.fillText('LIVES', VIEW_WIDTH - 148, 42);
  for (let i = 0; i < 3; i++) {
    const cx = VIEW_WIDTH - 118 + i * 38;
    ctx.globalAlpha = i < world.lives ? 1 : 0.25;
    ctx.fillStyle = '#6f97bd';
    ctx.beginPath(); ctx.arc(cx, 32, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffb02e';
    ctx.beginPath();
    ctx.moveTo(cx + 10, 28); ctx.lineTo(cx + 22, 33); ctx.lineTo(cx + 10, 38);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d63c2f';
    ctx.beginPath(); ctx.ellipse(cx + 4, 42, 4, 7, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  // Escape progress bar.
  ctx.fillStyle = 'rgba(255,247,230,0.3)';
  ctx.fillRect(340, 74, 600, 12);
  ctx.fillStyle = '#7ec850';
  ctx.fillRect(340, 74, 600 * Math.min(1, world.distance / ESCAPE_DISTANCE), 12);
  ctx.fillStyle = '#fff7e6';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌲 FREEDOM', 340 + 600 + 52, 86);
  ctx.fillText('ESCAPE PROGRESS', 640, 104);
  // Farmer-danger meter: how close the grab is.
  const danger = 1 - (world.farmer.gap - 92) / (430 - 92);
  ctx.fillStyle = 'rgba(255,247,230,0.3)';
  ctx.fillRect(22, 74, 180, 12);
  ctx.fillStyle = danger > 0.66 ? '#d63c2f' : danger > 0.4 ? '#ff9d3c' : '#ffd94d';
  ctx.fillRect(22, 74, 180 * Math.max(0, Math.min(1, danger)), 12);
  ctx.fillStyle = '#fff7e6';
  ctx.textAlign = 'left';
  ctx.fillText('FARMER!', 22, 104);
  if (world.cornCount > 0) {
    ctx.fillText(`🌽 × ${world.cornCount}`, 240, 86);
  }
}

function drawBanner(ctx, world) {
  const alpha = Math.min(1, world.bannerTime / 0.4);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#7c2d12';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.strokeStyle = '#fff7e6';
  ctx.lineWidth = 8;
  ctx.strokeText(world.banner, VIEW_WIDTH / 2, 190);
  ctx.fillText(world.banner, VIEW_WIDTH / 2, 190);
  ctx.restore();
}

function drawFeedback(ctx, world) {
  ctx.save();
  ctx.globalAlpha = Math.min(1, world.messageTime / 0.3);
  ctx.fillStyle = '#fff7e6';
  ctx.font = 'bold 27px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 5;
  const y = 250 - (1.1 - world.messageTime) * 30;
  ctx.strokeText(world.message, VIEW_WIDTH / 2, y);
  ctx.fillText(world.message, VIEW_WIDTH / 2, y);
  ctx.restore();
}
