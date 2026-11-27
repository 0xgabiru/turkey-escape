// GOBBLE RUN — the farmer: the chaser.
// One job: the farmer's state machine (CHASE / SEARCH / CORNER) and how he
// is drawn. The farmer is the clock: every stumble lets him close the gap.

import { FARMER, WORLD } from './config.js';

export const FARMER_STATE = {
  CHASE: 'chase',
  SEARCH: 'search',
  CORNER: 'corner',
};

export function createFarmer() {
  return {
    state: FARMER_STATE.CHASE,
    stateT: 0,
    nextSearchIn: FARMER.searchEvery,
    nextCornerIn: FARMER.cornerEvery,
    lane: 1,
    x: -40,
    alert: 0,
    stumbled: false,
    stumbleT: 0,
    runCycle: 0,
  };
}

export function farmerGapDelta(farmer, game, dt) {
  // Returns how much the farmer closes the gap this step (positive = closer).
  if (farmer.state === FARMER_STATE.SEARCH) {
    if (game.turkey.hidden) return -FARMER.hideBonus * dt;
    return FARMER.searchSpotPenalty * dt;
  }
  if (farmer.state === FARMER_STATE.CORNER) return FARMER.cornerCloseRate * dt;
  if (game.stumbled) return FARMER.chaseCloseRate * dt * 2;
  if (game.cleanRun) return -FARMER.chaseOpenRate * dt;
  return 0;
}

export function stepFarmer(farmer, game, dt) {
  farmer.stateT += dt;
  farmer.nextSearchIn -= dt;
  farmer.nextCornerIn -= dt;
  if (farmer.state === FARMER_STATE.CHASE) {
    if (farmer.nextSearchIn <= 0 && game.stageIndex < 2) {
      farmer.state = FARMER_STATE.SEARCH;
      farmer.stateT = 0;
      farmer.nextSearchIn = FARMER.searchEvery;
    } else if (farmer.nextCornerIn <= 0 && game.stageIndex === 2) {
      farmer.state = FARMER_STATE.CORNER;
      farmer.stateT = 0;
      farmer.nextCornerIn = FARMER.cornerEvery;
      farmer.lane = game.turkey.lane;
    }
  } else if (farmer.state === FARMER_STATE.SEARCH) {
    if (farmer.stateT >= FARMER.searchTime) {
      farmer.state = FARMER_STATE.CHASE;
      farmer.stateT = 0;
    }
  } else if (farmer.state === FARMER_STATE.CORNER) {
    farmer.lane = game.turkey.lane;
    if (farmer.stateT >= FARMER.cornerTime) {
      farmer.state = FARMER_STATE.CHASE;
      farmer.stateT = 0;
    }
  }
  if (farmer.stumbled) {
    farmer.stumbleT += dt;
    if (farmer.stumbleT > 0.9) {
      farmer.stumbled = false;
      farmer.stumbleT = 0;
    }
  }
  farmer.runCycle += dt * 7;
  // The farmer trails the turkey on screen: closer gap = closer on screen.
  const targetX = WORLD.width * 0.06 + (1 - game.gap / 20) * 180;
  farmer.x += (targetX - farmer.x) * Math.min(1, dt * 3);
}

export function farmerSpot(farmer) {
  return farmer.state === FARMER_STATE.SEARCH;
}

export function drawFarmer(ctx, farmer, gap) {
  const y = WORLD.lanes[farmer.lane];
  const bob = Math.sin(farmer.runCycle * 2) * 2;
  ctx.save();
  ctx.translate(farmer.x, y + bob);
  if (farmer.stumbled) ctx.rotate(0.25);
  // Legs.
  ctx.strokeStyle = '#2e4a6b';
  ctx.lineWidth = 7;
  const swing = Math.sin(farmer.runCycle * 4) * 10;
  ctx.beginPath();
  ctx.moveTo(-6, 26);
  ctx.lineTo(-6 + swing, 44);
  ctx.moveTo(6, 26);
  ctx.lineTo(6 - swing, 44);
  ctx.stroke();
  // Overalls + shirt.
  ctx.fillStyle = '#3d6fb4';
  ctx.fillRect(-16, -14, 32, 40);
  ctx.fillStyle = '#2e4a6b';
  ctx.fillRect(-16, 8, 32, 18);
  // Arms reaching forward (chasing).
  ctx.strokeStyle = '#3d6fb4';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(10, -6);
  ctx.lineTo(34, 2);
  ctx.stroke();
  // Head + straw hat.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(4, -24, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c95a';
  ctx.beginPath();
  ctx.ellipse(4, -32, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-8, -46, 24, 12);
  // Angry eyes.
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(8, -26, 2, 0, Math.PI * 2);
  ctx.arc(14, -26, 2, 0, Math.PI * 2);
  ctx.fill();
  // State callout.
  if (farmer.state === FARMER_STATE.SEARCH) {
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('WHERE ARE YOU, BIRD?', 20, -56);
  } else if (farmer.state === FARMER_STATE.CORNER) {
    ctx.fillStyle = '#ff5340';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('GOT YOU NOW!', 20, -56);
  } else if (gap < 5) {
    ctx.fillStyle = '#ff5340';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('ALMOST DINNER TIME!', 20, -56);
  }
  ctx.restore();
}
