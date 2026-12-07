// main.js: the game loop. One canvas, one world, one frame at a time:
// update the world, draw the scene, and — when the page is opened with
// ?shot=start|play|end — pose the game for its screenshot and stop the
// clock, so the frame is the same every time it is taken.

import { VIEW } from './config.js';
import { draw } from './art.js';
import { bindInput } from './input.js';
import { newAudio } from './audio.js';
import { newWorld, update } from './world.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');

const world = newWorld();
const audio = newAudio();
bindInput(canvas, world, audio);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const shotMode = shot === 'start' || shot === 'play' || shot === 'end';

if (shotMode) applyShot(world, shot);

// For the makers' screenshots: a fixed time, so the waves and the stars
// sit in the same place in every run. For a player, the clock runs.
const FIXED_T = 2.5;
let last = performance.now();
let t = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shotMode) {
    t += dt;
    update(world, dt);
  }
  draw(ctx, world, shotMode ? FIXED_T : t);
  if (!shotMode) requestAnimationFrame(frame);
}

if (shotMode) {
  draw(ctx, world, FIXED_T);
  window.__shotReady = true;
} else {
  requestAnimationFrame(frame);
}

// For debugging in the browser console: window.__game.
window.__game = { world, canvas };
