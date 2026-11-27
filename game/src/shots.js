// GOBBLE RUN — screenshot staging: deterministic setups for the shots.
// One job: given ?shot=title|play|kitchen|end&seed=N, put the run into the
// exact state a screenshot needs, then raise window.__shotReady so the
// capture tool knows the frame is painted. The game itself never reads
// these helpers; only the staging path does.

import { RUN_STATE, createGame, stepGame } from './game.js';
import { WORLD } from './config.js';

export function parseShot() {
  const params = new URLSearchParams(window.location.search);
  return {
    shot: params.get('shot') || null,
    seed: Number(params.get('seed') || 1),
  };
}

function runScripted(game, script, dt) {
  for (const intent of script) {
    stepGame(game, intent, dt);
  }
}

export function stageShot(game, shot, seed) {
  const dt = 1 / 60;
  if (shot === 'title') {
    game.state = RUN_STATE.TITLE;
    game.distance = 40;
    game.time = 2;
    return;
  }
  if (shot === 'play') {
    game.state = RUN_STATE.PLAY;
    // Run a scripted stretch: jump the fence, grab corn, stay clean.
    const script = [];
    for (let i = 0; i < 60 * 7; i += 1) {
      const intent = { up: false, down: false, jump: false, hide: false, hideHeld: false, restart: false, pause: false, mute: false, clickLane: null, clickX: 0, clickY: 0 };
      if (i === 60 * 2) intent.jump = true;
      if (i === 60 * 4) intent.down = true;
      if (i === 60 * 5) intent.up = true;
      script.push(intent);
    }
    runScripted(game, script, dt);
    game.state = RUN_STATE.PLAY;
    return;
  }
  if (shot === 'kitchen') {
    game.state = RUN_STATE.PLAY;
    game.distance = 640;
    game.stageIndex = 2;
    game.stages.index = 2;
    game.gap = 4.5;
    game.time = 40;
    game.turkey.lives = 2;
    game.score = 2840;
    game.corn = 9;
    // Pre-place the kitchen scene: an oven ahead, a knife falling, the
    // farmer cornering in the turkey's lane.
    game.hazards.items = [
      { kind: 'oven', lane: 1, x: 900, passed: false, w: 110, fallY: 0, fallSpeed: 0, swingT: 0, hit: false },
      { kind: 'knife', lane: 2, x: 700, passed: false, w: 34, fallY: 180, fallSpeed: 480, swingT: 0, hit: false },
      { kind: 'pot', lane: 0, x: 1080, passed: false, w: 54, fallY: 0, fallSpeed: 0, swingT: 0, hit: false },
    ];
    game.hazards.pickups = [
      { kind: 'corn', lane: 2, x: 560, taken: false },
    ];
    game.farmer.state = 'corner';
    game.farmer.stateT = 1.2;
    game.farmer.lane = 1;
    game.farmer.x = 220;
    return;
  }
  if (shot === 'end') {
    game.state = RUN_STATE.ESCAPED;
    game.distance = WORLD.finishMeters;
    game.stageIndex = 2;
    game.stages.index = 2;
    game.score = 9120;
    game.corn = 21;
    game.turkey.lives = 2;
    game.stages.gateX = WORLD.width - 200;
    return;
  }
}

export function markShotReady() {
  window.__shotReady = true;
}
