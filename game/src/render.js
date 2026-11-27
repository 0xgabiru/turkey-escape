// GOBBLE RUN — rendering: the world, the HUD and the screens.
// One job: draw the current run state onto the canvas. Nothing here mutates
// the model; every number it paints comes from the game object.

import { WORLD, STAGES, COLORS, TURKEY } from './config.js';
import { drawTurkey } from './turkey.js';
import { drawFarmer, FARMER_STATE } from './farmer.js';
import { drawHazard, drawPickup } from './hazards.js';
import { drawBackground, drawGate } from './stages.js';
import { RUN_STATE } from './game.js';

export function fitCanvas(canvas) {
  const scale = Math.min(window.innerWidth / WORLD.width, window.innerHeight / WORLD.height);
  canvas.style.width = `${Math.floor(WORLD.width * scale)}px`;
  canvas.style.height = `${Math.floor(WORLD.height * scale)}px`;
}

export function drawWorld(ctx, game) {
  drawBackground(ctx, game.stageIndex, game.distance, game.time);
  drawGate(ctx, game.stages.gateX);
  // Hay bales are also hiding spots: draw them behind the turkey.
  for (const item of game.hazards.items) {
    if (item.kind === 'hay') drawHazard(ctx, item);
  }
  for (const p of game.hazards.pickups) drawPickup(ctx, p);
  for (const item of game.hazards.items) {
    if (item.kind !== 'hay') drawHazard(ctx, item);
  }
  const shakeX = game.shake > 0 ? (Math.random() - 0.5) * 10 : 0;
  const shakeY = game.shake > 0 ? (Math.random() - 0.5) * 8 : 0;
  ctx.save();
  ctx.translate(shakeX, shakeY);
  drawFarmer(ctx, game.farmer, game.gap);
  drawTurkey(ctx, game.turkey, TURKEY.x, game.turkey.invulnerable > 0);
  ctx.restore();
}

export function drawHud(ctx, game) {
  const stage = STAGES[game.stageIndex];
  ctx.fillStyle = COLORS.hudBg;
  ctx.fillRect(0, 0, WORLD.width, 64);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${Math.floor(game.score)}`, 20, 42);
  ctx.fillText(`CORN ${game.corn}`, 250, 42);
  ctx.fillText(`${stage.name}`, 470, 42);
  ctx.fillText(`${Math.floor(game.distance)} m / ${WORLD.finishMeters} m`, 700, 42);
  // Lives as hearts.
  ctx.fillStyle = '#ff5340';
  ctx.font = '26px sans-serif';
  ctx.fillText('♥'.repeat(Math.max(0, game.turkey.lives)), 1010, 42);
  // Farmer gap bar.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.fillRect(20, 72, 260, 14);
  const gapFrac = Math.max(0, game.gap / TURKEY.maxGap);
  ctx.fillStyle = game.gap < 5 ? COLORS.alert : COLORS.ok;
  ctx.fillRect(20, 72, 260 * gapFrac, 14);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(game.farmer.state === FARMER_STATE.SEARCH ? 'FARMER SEARCHING — HIDE!' : 'FARMER GAP', 290, 85);
  // Stage banner.
  if (game.stages.bannerT > 0) {
    ctx.fillStyle = 'rgba(20, 12, 6, 0.7)';
    ctx.fillRect(340, 240, 600, 80);
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(game.stages.banner, 640, 296);
    ctx.textAlign = 'left';
  }
  // Controls hint.
  ctx.fillStyle = 'rgba(255, 243, 214, 0.75)';
  ctx.font = '15px sans-serif';
  ctx.fillText('↑↓/W S lanes · SPACE jump · H hide in hay · P pause · M mute', 20, WORLD.height - 14);
}

export function drawTitle(ctx, game) {
  ctx.fillStyle = 'rgba(20, 12, 6, 0.45)';
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 96px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GOBBLE RUN', 640, 210);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('The Great Turkey Escape', 640, 262);
  ctx.font = '24px sans-serif';
  ctx.fillText('Thanksgiving is coming. The farmer is hungry. RUN.', 640, 320);
  ctx.fillText('Dodge fences, ovens and carving knives. Hide in the hay.', 640, 356);
  ctx.fillText('Reach the forest gate at 900 m and you are free.', 640, 392);
  ctx.fillStyle = '#7ddb6a';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('Press SPACE or click to run', 640, 470);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '20px sans-serif';
  ctx.fillText('↑↓ lanes · SPACE jump · H hide · P pause · M mute · R restart', 640, 520);
  ctx.textAlign = 'left';
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(20, 12, 6, 0.6)';
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 64px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', 640, 340);
  ctx.font = '26px sans-serif';
  ctx.fillText('Press P to keep running', 640, 390);
  ctx.textAlign = 'left';
}

export function drawEnd(ctx, game) {
  const escaped = game.state === RUN_STATE.ESCAPED;
  ctx.fillStyle = 'rgba(20, 12, 6, 0.62)';
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  ctx.fillStyle = escaped ? '#7ddb6a' : '#ff5340';
  ctx.font = 'bold 84px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', 640, 230);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '30px sans-serif';
  ctx.fillText(
    escaped
      ? 'You reached the forest gate. No Thanksgiving dinner today!'
      : 'The farmer got you. Thanksgiving dinner it is…',
    640, 290,
  );
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(`SCORE ${Math.floor(game.score)}   ·   ${Math.floor(game.distance)} m   ·   CORN ${game.corn}`, 640, 360);
  ctx.fillStyle = '#7ddb6a';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('Press R or click to run again', 640, 440);
  ctx.textAlign = 'left';
}

export function drawFrame(ctx, game) {
  ctx.clearRect(0, 0, WORLD.width, WORLD.height);
  if (game.state === RUN_STATE.TITLE) {
    drawWorld(ctx, game);
    drawHud(ctx, game);
    drawTitle(ctx, game);
    return;
  }
  drawWorld(ctx, game);
  drawHud(ctx, game);
  if (game.state === RUN_STATE.PAUSED) drawPaused(ctx);
  if (game.state === RUN_STATE.ESCAPED || game.state === RUN_STATE.CAUGHT) drawEnd(ctx, game);
}
