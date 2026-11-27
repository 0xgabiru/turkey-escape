// GOBBLE RUN — screens: how the run moves between title, play, pause
// and the end screens. One job: state transitions. Drawing lives in
// render.js; the model lives in game.js.

import { RUN_STATE, startRun } from './game.js';

export function handleScreenInput(game, input) {
  if (game.state === RUN_STATE.TITLE) {
    if (input.jump || input.restart || input.clickLane !== null) {
      return startRun(game);
    }
    return game;
  }
  if (game.state === RUN_STATE.PAUSED) {
    if (input.pause || input.jump) game.state = RUN_STATE.PLAY;
    return game;
  }
  if (game.state === RUN_STATE.ESCAPED || game.state === RUN_STATE.CAUGHT) {
    if (input.restart || input.jump || input.clickLane !== null) {
      return startRun(game);
    }
    return game;
  }
  if (input.pause) game.state = RUN_STATE.PAUSED;
  return game;
}

export function screenName(state) {
  if (state === RUN_STATE.TITLE) return 'title';
  if (state === RUN_STATE.PLAY) return 'play';
  if (state === RUN_STATE.PAUSED) return 'paused';
  if (state === RUN_STATE.ESCAPED) return 'escaped';
  return 'caught';
}
