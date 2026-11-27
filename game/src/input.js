// Gobble Dash — keyboard and pointer input.
// Tracks held keys plus edge-triggered "just pressed" keys, so a jump fires
// exactly once per press and holding Space does not bunny-hop forever.

const HANDLED = ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

export function createInput(canvas, onFirstGesture) {
  const held = new Set();
  const pressed = new Set();
  let clicked = false;
  let clickX = 0;
  let clickY = 0;
  let gestured = false;

  function gesture() {
    if (!gestured) {
      gestured = true;
      if (onFirstGesture) onFirstGesture();
    }
  }

  window.addEventListener('keydown', (event) => {
    if (HANDLED.includes(event.code)) event.preventDefault();
    if (!event.repeat) pressed.add(event.code);
    held.add(event.code);
    gesture();
  });
  window.addEventListener('keyup', (event) => {
    held.delete(event.code);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    clickX = ((event.clientX - rect.left) / rect.width) * 1280;
    clickY = ((event.clientY - rect.top) / rect.height) * 720;
    clicked = true;
    gesture();
  });
  window.addEventListener('blur', () => {
    held.clear();
  });

  return {
    isHeld(code) {
      return held.has(code);
    },
    wasPressed(code) {
      return pressed.has(code);
    },
    takeClick() {
      if (!clicked) return null;
      clicked = false;
      return { x: clickX, y: clickY };
    },
    endFrame() {
      pressed.clear();
    },
  };
}
