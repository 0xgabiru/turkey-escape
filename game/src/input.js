// GOBBLE RUN — input: keyboard and mouse.
// One job: turn key presses and clicks into intents the game step consumes.
// The game polls these intents once per frame; edge intents clear after use.

export function createInput() {
  return {
    up: false,
    down: false,
    jump: false,
    hide: false,
    hideHeld: false,
    restart: false,
    pause: false,
    mute: false,
    clickLane: null,
    clickX: 0,
    clickY: 0,
  };
}

export function bindInput(input, canvas) {
  const down = (event) => {
    if (event.repeat) return;
    if (event.code === 'ArrowUp' || event.code === 'KeyW') input.up = true;
    if (event.code === 'ArrowDown' || event.code === 'KeyS') input.down = true;
    if (event.code === 'Space') {
      input.jump = true;
      event.preventDefault();
    }
    if (event.code === 'KeyH') input.hide = true;
    if (event.code === 'KeyR') input.restart = true;
    if (event.code === 'KeyP' || event.code === 'Escape') input.pause = true;
    if (event.code === 'KeyM') input.mute = true;
  };
  const hold = (event) => {
    if (event.code === 'KeyH' || event.code === 'ArrowDown' || event.code === 'KeyS') {
      input.hideHeld = true;
    }
  };
  const release = (event) => {
    if (event.code === 'KeyH' || event.code === 'ArrowDown' || event.code === 'KeyS') {
      input.hideHeld = false;
    }
  };
  const click = (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    input.clickX = x;
    input.clickY = y;
    input.clickLane = y < 460 ? 0 : y < 530 ? 1 : 2;
  };
  window.addEventListener('keydown', down);
  window.addEventListener('keydown', hold);
  window.addEventListener('keyup', release);
  canvas.addEventListener('pointerdown', click);
  return () => {
    window.removeEventListener('keydown', down);
    window.removeEventListener('keydown', hold);
    window.removeEventListener('keyup', release);
    canvas.removeEventListener('pointerdown', click);
  };
}

export function clearEdgeIntents(input) {
  input.up = false;
  input.down = false;
  input.jump = false;
  input.hide = false;
  input.restart = false;
  input.pause = false;
  input.mute = false;
  input.clickLane = null;
}
