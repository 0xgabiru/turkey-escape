// GOBBLE RUN — the run model: one step of the whole game.
// One job: create a run from a seed and advance it. Pure data in, pure data
// out: no canvas, no DOM, no audio here, so Node can sweep the balance.
// main.js wires this model to input, rendering and sound.

import { WORLD, RUN, TURKEY, FARMER } from './config.js';
import { mulberry32 } from './random.js';
import { createTurkey, stepTurkey, turkeyJump, turkeyMoveLane, turkeyHide, turkeyUnhide, turkeyHurt } from './turkey.js';
import { createFarmer, stepFarmer, farmerGapDelta, FARMER_STATE } from './farmer.js';
import { createHazards, stepHazards, checkCollisions, checkPickups, nearHay, PICKUP } from './hazards.js';
import { createStages, stepStages, stageIndexFor } from './stages.js';

export const RUN_STATE = {
  TITLE: 'title',
  PLAY: 'play',
  PAUSED: 'paused',
  ESCAPED: 'escaped',
  CAUGHT: 'caught',
};

export function createGame(seed) {
  const rng = mulberry32(seed);
  return {
    seed,
    rng,
    state: RUN_STATE.TITLE,
    time: 0,
    distance: 0,
    speed: RUN.startSpeed,
    score: 0,
    corn: 0,
    gap: TURKEY.startGap,
    stageIndex: 0,
    stages: createStages(),
    turkey: createTurkey(),
    farmer: createFarmer(),
    hazards: createHazards(),
    stumbled: false,
    cleanRun: true,
    cleanTimer: 0,
    mudSlow: 0,
    shake: 0,
    banner: '',
    events: [],
  };
}

export function startRun(game) {
  const fresh = createGame(game.seed);
  fresh.state = RUN_STATE.PLAY;
  return fresh;
}

export function gameSpeed(game) {
  const t = Math.min(1, game.distance / WORLD.finishMeters);
  const base = RUN.startSpeed + (RUN.maxSpeed - RUN.startSpeed) * t;
  return game.mudSlow > 0 ? base * 0.6 : base;
}

export function stepGame(game, input, dt) {
  if (game.state !== RUN_STATE.PLAY) return;
  game.time += dt;
  game.events = [];
  const speed = gameSpeed(game);
  game.speed = speed;

  // Player intents.
  if (input.jump && turkeyJump(game.turkey)) game.events.push('gobble');
  if (input.up) turkeyMoveLane(game.turkey, -1);
  if (input.down) turkeyMoveLane(game.turkey, 1);
  if (input.clickLane !== null && input.clickLane !== game.turkey.lane) {
    turkeyMoveLane(game.turkey, input.clickLane - game.turkey.lane);
  }
  const hayNear = nearHay(game.hazards, TURKEY.x);
  if (input.hide || input.hideHeld) {
    if (turkeyHide(game.turkey, hayNear)) game.events.push('hide');
  } else {
    turkeyUnhide(game.turkey);
  }

  // Advance the world.
  const prevDistance = game.distance;
  game.distance += (speed * dt) / WORLD.pxPerMeter;
  game.score += ((speed * dt) / WORLD.pxPerMeter) * 2;
  game.stageIndex = stageIndexFor(game.distance);
  stepStages(game.stages, game.distance, dt);
  stepTurkey(game.turkey, dt, speed);
  stepFarmer(game.farmer, game, dt);
  stepHazards(game.hazards, game.rng, game.stageIndex, game.distance, speed, dt);

  // Farmer gap: the chase clock.
  const delta = farmerGapDelta(game.farmer, game, dt);
  game.gap -= delta;
  if (game.gap > TURKEY.maxGap) game.gap = TURKEY.maxGap;

  // Collisions.
  const { hit, mud } = checkCollisions(game.hazards, game.turkey, TURKEY.x);
  if (mud) {
    game.mudSlow = 1;
    game.gap -= RUN.mudGapLoss;
    game.events.push('mud');
  }
  if (game.mudSlow > 0) game.mudSlow -= dt;
  if (hit) {
    if (turkeyHurt(game.turkey)) {
      game.gap -= RUN.stumbleGapLoss;
      game.stumbled = true;
      game.cleanRun = false;
      game.cleanTimer = 0;
      game.shake = 0.35;
      game.events.push('hurt');
      if (game.farmer.state === FARMER_STATE.CHASE) game.farmer.stumbled = false;
    }
  } else {
    game.stumbled = false;
  }
  if (game.shake > 0) game.shake -= dt;

  // Clean-run recovery: 4 seconds without a hit reopens the gap.
  if (!hit) {
    game.cleanTimer += dt;
    if (game.cleanTimer > 4) game.cleanRun = true;
  }

  // Pickups.
  for (const kind of checkPickups(game.hazards, game.turkey, TURKEY.x)) {
    if (kind === PICKUP.CORN) {
      game.score += RUN.cornScore;
      game.corn += 1;
      game.gap = Math.min(TURKEY.maxGap, game.gap + RUN.cornGapBonus);
      game.events.push('corn');
    } else if (kind === PICKUP.FEATHER) {
      game.turkey.feather = RUN.featherTime;
      game.events.push('feather');
    } else if (kind === PICKUP.PIE) {
      game.turkey.lives = Math.min(3, game.turkey.lives + 1);
      game.events.push('pie');
    }
  }

  // Alarm when the farmer is close.
  if (game.gap < 5) game.events.push('alarm');

  // End states.
  if (game.distance >= WORLD.finishMeters) {
    game.state = RUN_STATE.ESCAPED;
    game.events.push('win');
  } else if (game.gap <= 0 || game.turkey.lives <= 0) {
    game.state = RUN_STATE.CAUGHT;
    game.events.push('lose');
  }
  void prevDistance;
}
