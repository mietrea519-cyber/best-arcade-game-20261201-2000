// Keyboard and mouse, read fresh every frame. Arrows or WASD steer the lantern;
// holding the mouse button steers toward the pointer instead. Enter/Space start,
// R restarts instantly, P pauses, M mutes. Every press is also recorded as an
// edge so menus can react on the exact frame a key goes down.

const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  Enter: 'confirm', Space: 'confirm',
  KeyR: 'restart', KeyP: 'pause', KeyM: 'mute', Escape: 'pause',
};

export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  const mouse = { x: 0, y: 0, down: false, clicked: false, inside: false };

  const toLocal = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  window.addEventListener('keydown', (ev) => {
    const action = KEYMAP[ev.code];
    if (!action) return;
    ev.preventDefault();
    if (!ev.repeat) pressed.add(action);
    held.add(action);
  });
  window.addEventListener('keyup', (ev) => {
    const action = KEYMAP[ev.code];
    if (action) held.delete(action);
  });
  window.addEventListener('blur', () => held.clear());

  canvas.addEventListener('pointermove', (ev) => {
    const p = toLocal(ev.clientX, ev.clientY);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inside = true;
  });
  canvas.addEventListener('pointerdown', (ev) => {
    const p = toLocal(ev.clientX, ev.clientY);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.down = true;
    mouse.clicked = true;
    mouse.inside = true;
  });
  window.addEventListener('pointerup', () => { mouse.down = false; });

  return {
    held,
    mouse,
    isDown(action) { return held.has(action); },
    // True only on the frame the key went down; consumed by endFrame().
    wasPressed(action) { return pressed.has(action); },
    steerVector() {
      let x = 0;
      let y = 0;
      if (held.has('left')) x -= 1;
      if (held.has('right')) x += 1;
      if (held.has('up')) y -= 1;
      if (held.has('down')) y += 1;
      if (x !== 0 || y !== 0) {
        const len = Math.hypot(x, y);
        return { x: x / len, y: y / len };
      }
      return null;
    },
    endFrame() { pressed.clear(); mouse.clicked = false; },
  };
}
