// Boot and loop: a fixed 120 Hz simulation under a display-rate renderer. Title, play and game over
// are one world in three modes; R from anywhere starts a fresh run on the very next step.
import { beginRun, createWorld, stepWorld } from './world.js';
import { STEP, VIEW } from './config.js';
import { createInput } from './input.js';
import { absorbEvents, createFx, updateFx } from './fx.js';
import { drawFrame } from './render.js';
import { playEvents, toggleMute, wakeAudio } from './audio.js';
import { loadScores, recordScore } from './records.js';
import { runShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);

let scale = 1;
function fit() {
  const dpr = window.devicePixelRatio || 1;
  const s = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${VIEW.width * s}px`;
  canvas.style.height = `${VIEW.height * s}px`;
  scale = s * dpr;
  canvas.width = Math.round(VIEW.width * scale);
  canvas.height = Math.round(VIEW.height * scale);
}
window.addEventListener('resize', fit);
fit();

const view = { world: createWorld(Date.now() & 0xffff), fx: createFx(), scale, time: 0, scores: loadScores(), rank: -1, paused: false };

if (params.has('shot')) {
  runShot(params.get('shot'), Number(params.get('seed') ?? 1), view, () => drawFrame(ctx, { ...view, scale }));
} else {
  const input = createInput(canvas);
  const status = document.getElementById('status');

  const newRun = () => {
    view.world = createWorld((Math.random() * 1e9) >>> 0, 'play');
    view.fx = createFx();
    view.rank = -1;
    beginRun(view.world);
  };

  let last = performance.now();
  let acc = 0;
  const frame = (now) => {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    const w = view.world;
    if (input.tapped('KeyM')) toggleMute();
    if (input.tapped('KeyP') && w.mode === 'play') view.paused = !view.paused;
    if (input.tapped('KeyR') || ((input.tapped('Enter') || input.tapped('Mouse0') || input.tapped('Space')) && w.mode !== 'play')) {
      wakeAudio();
      newRun();
      input.endStep();
    }
    if (!view.paused) {
      acc += dt;
      while (acc >= STEP) {
        acc -= STEP;
        input.readMove();
        const choose = ['Digit1', 'Digit2', 'Digit3'].findIndex((code) => input.tapped(code));
        stepWorld(view.world, { moveX: input.moveX, moveY: input.moveY, aimX: input.aimX, aimY: input.aimY, parry: input.parryTapped(), choose: choose >= 0 ? choose : undefined });
        input.endStep();
        const events = view.world.events;
        if (events.length) {
          absorbEvents(view.fx, events);
          playEvents(events);
          if (events.some((e) => e.type === 'over')) {
            const result = recordScore(view.scores, view.world);
            view.scores = result.scores;
            view.rank = result.rank;
            status.textContent = `Game over. Final score ${view.world.scoring.score}.`;
          }
          events.length = 0;
        }
      }
      updateFx(view.fx, dt);
      view.time += dt;
    }
    drawFrame(ctx, { ...view, scale });
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
