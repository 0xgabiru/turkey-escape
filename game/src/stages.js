// GOBBLE RUN — stages and the world the turkey runs through.
// One job: which stage the run is in, the banners between stages, the
// parallax background, and the forest gate the turkey escapes through.

import { STAGES, WORLD } from './config.js';

export function stageIndexFor(distanceMeters) {
  let index = 0;
  for (let i = 0; i < STAGES.length; i += 1) {
    if (distanceMeters >= STAGES[i].from) index = i;
  }
  return index;
}

export function createStages() {
  return {
    index: 0,
    banner: '',
    bannerT: 0,
    gateX: null,
  };
}

export function stepStages(stages, distanceMeters, dt) {
  const index = stageIndexFor(distanceMeters);
  if (index !== stages.index) {
    stages.index = index;
    stages.banner = STAGES[index].name === 'BARN'
      ? 'INTO THE BARN!'
      : 'THE KITCHEN! RUN!';
    stages.bannerT = 2.2;
  }
  if (stages.bannerT > 0) stages.bannerT -= dt;
  if (distanceMeters >= WORLD.finishMeters - 60) stages.gateX = WORLD.width - 200;
}

export function drawBackground(ctx, stage, distanceMeters, time) {
  const s = STAGES[stage];
  // The horizon sits above the lanes so the turkey, the farmer and every
  // hazard stand on the ground band instead of floating in the sky.
  const horizonY = 400;
  // Sky.
  const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
  sky.addColorStop(0, s.skyTop);
  sky.addColorStop(1, s.sky);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WORLD.width, horizonY);
  // Sun.
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(1050, 120, 52, 0, Math.PI * 2);
  ctx.fill();
  // Clouds drift.
  ctx.fillStyle = 'rgba(255, 243, 214, 0.8)';
  for (let i = 0; i < 3; i += 1) {
    const cx = ((i * 430 + time * 12) % (WORLD.width + 240)) - 120;
    ctx.beginPath();
    ctx.ellipse(cx, 90 + i * 46, 70, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Hills (parallax layer 1).
  ctx.fillStyle = s.grass;
  ctx.beginPath();
  ctx.moveTo(0, horizonY);
  for (let x = 0; x <= WORLD.width; x += 80) {
    const off = (x * 0.7 + distanceMeters * 18) % 320;
    ctx.lineTo(x, horizonY - 60 - Math.sin((x + off) * 0.01) * 26);
  }
  ctx.lineTo(WORLD.width, horizonY);
  ctx.closePath();
  ctx.fill();
  // Ground.
  ctx.fillStyle = s.ground;
  ctx.fillRect(0, horizonY, WORLD.width, WORLD.height - horizonY);
  // Fence posts scrolling past (parallax layer 2).
  ctx.fillStyle = '#7a4a22';
  const spacing = 220;
  const start = -((distanceMeters * 50) % spacing);
  for (let x = start; x < WORLD.width; x += spacing) {
    ctx.fillRect(x, horizonY - 46, 8, 46);
    ctx.fillRect(x + 8, horizonY - 40, 60, 6);
  }
  // Kitchen stage: pots and pans hanging from the top.
  if (stage === 2) {
    ctx.fillStyle = '#3a3a44';
    for (let i = 0; i < 4; i += 1) {
      const px = 180 + i * 300;
      ctx.beginPath();
      ctx.ellipse(px, 70, 34, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(px - 4, 70, 8, 26);
    }
  }
}

export function drawGate(ctx, gateX) {
  if (gateX === null) return;
  ctx.save();
  ctx.translate(gateX, WORLD.groundY);
  // Forest gate: two posts and an arch of leaves.
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(-14, -190, 16, 190);
  ctx.fillRect(120, -190, 16, 190);
  ctx.fillStyle = '#2e6b34';
  ctx.beginPath();
  ctx.ellipse(60, -190, 100, 40, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('FOREST', -8, -210);
  ctx.restore();
}
