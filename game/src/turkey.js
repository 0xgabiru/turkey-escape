// GOBBLE RUN — the turkey: the player.
// One job: the turkey's state (lane, jump, hide, lives) and how it is drawn.
// No DOM here: the model steps on plain data so Node can sweep it.

import { TURKEY, WORLD } from './config.js';

export function createTurkey() {
  return {
    lane: 1,
    laneFrom: 1,
    laneT: 1,
    y: 0,
    vy: 0,
    jumping: false,
    hiding: false,
    hidden: false,
    lives: TURKEY.lives,
    invulnerable: 0,
    feather: 0,
    runCycle: 0,
    gobble: 0,
  };
}

export function turkeyY(turkey) {
  const laneY = WORLD.lanes[turkey.lane];
  return laneY + turkey.y;
}

export function turkeyJump(turkey) {
  if (turkey.jumping || turkey.hiding) return false;
  turkey.vy = TURKEY.jumpVelocity;
  turkey.jumping = true;
  turkey.gobble = 0.25;
  return true;
}

export function turkeyMoveLane(turkey, dir) {
  const next = Math.max(0, Math.min(WORLD.laneCount - 1, turkey.lane + dir));
  if (next === turkey.lane) return false;
  turkey.laneFrom = turkey.lane;
  turkey.lane = next;
  turkey.laneT = 0;
  return true;
}

export function turkeyHide(turkey, nearHay) {
  if (turkey.jumping) return false;
  turkey.hiding = nearHay;
  turkey.hidden = nearHay;
  return nearHay;
}

export function turkeyUnhide(turkey) {
  turkey.hiding = false;
  turkey.hidden = false;
}

export function turkeyHurt(turkey) {
  if (turkey.invulnerable > 0 || turkey.feather > 0) return false;
  turkey.lives -= 1;
  turkey.invulnerable = TURKEY.invulnerableTime;
  return true;
}

export function stepTurkey(turkey, dt, speed) {
  if (turkey.laneT < 1) turkey.laneT = Math.min(1, turkey.laneT + dt / TURKEY.laneChangeTime);
  if (turkey.jumping) {
    turkey.vy += TURKEY.gravity * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= 0) {
      turkey.y = 0;
      turkey.vy = 0;
      turkey.jumping = false;
    }
  }
  if (turkey.invulnerable > 0) turkey.invulnerable -= dt;
  if (turkey.feather > 0) turkey.feather -= dt;
  if (turkey.gobble > 0) turkey.gobble -= dt;
  turkey.runCycle += dt * (speed / 60);
}

export function drawTurkey(ctx, turkey, x, blink) {
  const y = turkeyY(turkey);
  const bob = turkey.jumping ? 0 : Math.sin(turkey.runCycle * 6) * 3;
  const hidden = turkey.hidden;
  ctx.save();
  ctx.translate(x, y + bob);
  if (blink && Math.floor(performance.now() / 120) % 2 === 0) ctx.globalAlpha = 0.35;
  if (hidden) ctx.globalAlpha = 0.55;
  // Tail fan.
  ctx.fillStyle = '#c96a2e';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(-26, -6);
    ctx.rotate(i * 0.35);
    ctx.beginPath();
    ctx.ellipse(-14, 0, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(0, 0, 30, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#6e4520';
  ctx.beginPath();
  ctx.ellipse(-4, 2, 16, 10, -0.3, 0, Math.PI * 2);
  ctx.fill();
  // Head + beak + wattle.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.arc(26, -18, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.moveTo(36, -20);
  ctx.lineTo(50, -15);
  ctx.lineTo(36, -11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d43d2a';
  ctx.beginPath();
  ctx.ellipse(30, -6, 4, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(29, -21, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // Legs (running).
  ctx.strokeStyle = '#f2a541';
  ctx.lineWidth = 4;
  const legSwing = Math.sin(turkey.runCycle * 12) * 8;
  ctx.beginPath();
  ctx.moveTo(-8, 18);
  ctx.lineTo(-8 + legSwing, 30);
  ctx.moveTo(8, 18);
  ctx.lineTo(8 - legSwing, 30);
  ctx.stroke();
  // Gobble bubble.
  if (turkey.gobble > 0) {
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('GOBBLE!', 18, -44);
  }
  ctx.restore();
}
