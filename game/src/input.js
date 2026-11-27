// input.js — keyboard, mouse and touch input for Gobble Run.
// Exposes edge-triggered "pressed" flags the game loop consumes each frame.

export function createInput(canvas) {
  const held = { jump: false, duck: false, pause: false };
  const pressed = { jump: false, duck: false, any: false, pause: false };

  function pressJump() {
    if (!held.jump) pressed.jump = true;
    held.jump = true;
    pressed.any = true;
  }
  function pressDuck(down) {
    if (down && !held.duck) pressed.duck = true;
    held.duck = down;
    if (down) pressed.any = true;
  }
  function pressPause() {
    pressed.pause = true;
    pressed.any = true;
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) {
      if (event.code === 'ArrowDown' || event.code === 'KeyS') pressDuck(true);
      return;
    }
    switch (event.code) {
      case 'Space':
      case 'ArrowUp':
      case 'KeyW':
        pressJump();
        event.preventDefault();
        break;
      case 'ArrowDown':
      case 'KeyS':
        pressDuck(true);
        event.preventDefault();
        break;
      case 'KeyP':
      case 'Escape':
        pressPause();
        break;
      case 'Enter':
        pressed.any = true;
        break;
      default:
        pressed.any = true;
    }
  });
  window.addEventListener('keyup', (event) => {
    if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') held.jump = false;
    if (event.code === 'ArrowDown' || event.code === 'KeyS') pressDuck(false);
  });

  canvas.addEventListener('pointerdown', () => {
    pressed.any = true;
    pressJump();
  });
  canvas.addEventListener('pointerup', () => { held.jump = false; });

  const jumpButton = document.getElementById('touch-jump');
  const duckButton = document.getElementById('touch-duck');
  if (jumpButton) {
    jumpButton.addEventListener('pointerdown', (event) => { event.preventDefault(); pressJump(); });
    jumpButton.addEventListener('pointerup', () => { held.jump = false; });
  }
  if (duckButton) {
    duckButton.addEventListener('pointerdown', (event) => { event.preventDefault(); pressDuck(true); });
    duckButton.addEventListener('pointerup', () => pressDuck(false));
    duckButton.addEventListener('pointerleave', () => pressDuck(false));
  }

  return {
    held,
    // Returns the pressed flags for this frame and clears them.
    consumePressed() {
      const out = { ...pressed };
      pressed.jump = false;
      pressed.duck = false;
      pressed.any = false;
      pressed.pause = false;
      return out;
    },
  };
}
