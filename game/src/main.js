// GOBBLE RUN — the loop: wire input, model, sound and rendering together.
// One job: run the game at 60 frames a second in the browser. The model
// lives in game.js; this file only drives it and paints it.

import { WORLD } from './config.js';
import { createGame, stepGame, RUN_STATE } from './game.js';
import { createInput, bindInput, clearEdgeIntents } from './input.js';
import { handleScreenInput } from './screens.js';
import { drawFrame, fitCanvas } from './render.js';
import {
  createAudio,
  playGobble,
  playCorn,
  playFeather,
  playHurt,
  playAlarm,
  playWin,
  playLose,
  stepAudio,
} from './audio.js';
import { parseShot, stageShot, markShotReady } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = WORLD.width;
canvas.height = WORLD.height;
const statusEl = document.getElementById('status');

const { shot, seed } = parseShot();
let game = createGame(seed);
const input = createInput();
const audio = createAudio();
bindInput(input, canvas);
fitCanvas(canvas);
window.addEventListener('resize', () => fitCanvas(canvas));

if (shot) {
  stageShot(game, shot, seed);
  drawFrame(ctx, game);
  drawFrame(ctx, game);
  markShotReady();
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function playEvents(events) {
  for (const e of events) {
    if (e === 'gobble') playGobble(audio);
    else if (e === 'corn') playCorn(audio);
    else if (e === 'feather') playFeather(audio);
    else if (e === 'hurt' || e === 'mud') playHurt(audio);
    else if (e === 'alarm') playAlarm(audio);
    else if (e === 'win') playWin(audio);
    else if (e === 'lose') playLose(audio);
  }
}

let last = performance.now();
let frames = 0;

function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  frames += 1;

  if (input.mute) audio.muted = !audio.muted;
  game = handleScreenInput(game, input);
  if (game.state === RUN_STATE.PLAY) {
    stepGame(game, input, dt);
    playEvents(game.events);
    if (game.state === RUN_STATE.ESCAPED) announce(`Escaped! Score ${game.score}.`);
    if (game.state === RUN_STATE.CAUGHT) announce(`Caught! Score ${game.score}. Press R to run again.`);
  }
  stepAudio(audio, dt);
  drawFrame(ctx, game);
  clearEdgeIntents(input);
  if (frames === 2 && shot) markShotReady();
  requestAnimationFrame(loop);
}

if (!shot) requestAnimationFrame(loop);
