// Keyboard and mouse. Presses are latched the instant the browser reports them and read by the
// very next simulation step, so a click parries on the frame it lands, never a frame later.
import { VIEW } from './config.js';

export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  const input = {
    aimX: VIEW.width / 2,
    aimY: 120,
    mouseSeen: false,
    /** True while any movement key is held. */
    moveX: 0,
    moveY: 0,
    isDown: (code) => held.has(code),
    /** True once per press; cleared after the step that reads it. */
    tapped: (code) => pressed.has(code),
    endStep: () => pressed.clear(),
  };

  const toView = (event) => {
    const box = canvas.getBoundingClientRect();
    const scale = Math.min(box.width / VIEW.width, box.height / VIEW.height);
    const offX = (box.width - VIEW.width * scale) / 2;
    const offY = (box.height - VIEW.height * scale) / 2;
    input.aimX = (event.clientX - box.left - offX) / scale;
    input.aimY = (event.clientY - box.top - offY) / scale;
    input.mouseSeen = true;
  };

  const press = (code) => {
    if (!held.has(code)) pressed.add(code);
    held.add(code);
  };

  window.addEventListener('keydown', (event) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault();
    if (event.repeat) return;
    press(event.code);
  });
  window.addEventListener('keyup', (event) => held.delete(event.code));
  window.addEventListener('blur', () => held.clear());
  canvas.addEventListener('mousemove', toView);
  canvas.addEventListener('mousedown', (event) => {
    toView(event);
    press(event.button === 2 ? 'Mouse2' : 'Mouse0');
  });
  window.addEventListener('mouseup', (event) => held.delete(event.button === 2 ? 'Mouse2' : 'Mouse0'));
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  input.readMove = () => {
    const left = held.has('KeyA') || held.has('ArrowLeft');
    const right = held.has('KeyD') || held.has('ArrowRight');
    const up = held.has('KeyW') || held.has('ArrowUp');
    const down = held.has('KeyS') || held.has('ArrowDown');
    input.moveX = (right ? 1 : 0) - (left ? 1 : 0);
    input.moveY = (down ? 1 : 0) - (up ? 1 : 0);
  };
  /** The parry: left click, right click or Space, latched the instant it lands. */
  input.parryTapped = () => pressed.has('Mouse0') || pressed.has('Mouse2') || pressed.has('Space');
  return input;
}
