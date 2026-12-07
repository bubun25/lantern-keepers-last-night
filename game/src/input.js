// input.js: the mouse and the keyboard. Hovering a hotspot lights its
// marker and changes the cursor; clicking walks Nara there and uses it.
// Clicking an inventory slot holds the item; clicking a hotspot while one
// is held uses it there. The cursor always says what answers back.

import { HOTSPOTS, VIEW } from './config.js';
import { clickFloor, clickHotspot, clickItem, closeDialogue, newWorld, say } from './world.js';
import { inventoryGeometry } from './art.js';
import { OPENING } from './dialogue.js';
import { playClick, playPickup, unlock } from './audio.js';

/** The hotspot whose click target holds (x, y), or null. */
function hotspotAt(x, y) {
  for (const id of Object.keys(HOTSPOTS)) {
    const s = HOTSPOTS[id];
    if (Math.abs(x - s.x) <= s.w / 2 && Math.abs(y - s.y) <= s.h / 2) return id;
  }
  return null;
}

/** The inventory item whose slot holds (x, y), or null. */
function itemAt(world, x, y) {
  const g = inventoryGeometry(world);
  if (y < g.y || y > g.y + g.slot) return null;
  for (let i = 0; i < g.count; i++) {
    const sx = g.x0 + i * (g.slot + g.gap);
    if (x >= sx && x <= sx + g.slot) return world.inventory[i];
  }
  return null;
}

/** Wire the canvas up. Returns a function that reads the mouse position
 *  in scene coordinates, for the hover state. */
export function bindInput(canvas, world, audio) {
  function toScene(event) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - r.left) / r.width) * VIEW.width,
      y: ((event.clientY - r.top) / r.height) * VIEW.height,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    if (world.screen !== 'play') {
      world.hover = null;
      canvas.style.cursor = 'pointer';
      return;
    }
    const p = toScene(event);
    const spot = hotspotAt(p.x, p.y);
    const item = spot ? null : itemAt(world, p.x, p.y);
    world.hover = spot;
    canvas.style.cursor = spot || item ? 'pointer' : 'default';
    canvas.title = spot ? HOTSPOTS[spot].hint : '';
  });

  canvas.addEventListener('click', (event) => {
    unlock(audio);
    const p = toScene(event);
    if (world.screen === 'title') {
      world.screen = 'play';
      world.dialogue = { speaker: 'Nara', text: OPENING };
      say(world, 'Click a glowing spot to walk there. Click an item, then a spot, to use it.', 5);
      playClick(audio);
      return;
    }
    if (world.screen === 'win') {
      const fresh = newWorld();
      Object.assign(world, fresh, { screen: 'play' });
      world.dialogue = { speaker: 'Nara', text: OPENING };
      playClick(audio);
      return;
    }
    if (world.dialogue) {
      closeDialogue(world);
      playClick(audio);
      return;
    }
    const spot = hotspotAt(p.x, p.y);
    if (spot) {
      clickHotspot(world, spot);
      playClick(audio);
      return;
    }
    const item = itemAt(world, p.x, p.y);
    if (item) {
      clickItem(world, item);
      playPickup(audio);
      return;
    }
    if (p.y > 400 && p.y < 600) clickFloor(world, p.x);
  });

  canvas.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && world.dialogue) closeDialogue(world);
    const n = Number.parseInt(event.key, 10);
    if (n >= 1 && n <= world.inventory.length) clickItem(world, world.inventory[n - 1]);
  });
  canvas.tabIndex = 0;
}
