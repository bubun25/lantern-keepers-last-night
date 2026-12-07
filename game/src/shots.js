// shots.js: the three scenes the screenshots are taken from. Each one
// sets the world to a state a real play reaches — the same flags, the
// same inventory, the same dialogue a player would have at that moment —
// so the frame is what the game really looks like, and the same seed
// always gives the same frame. No autopilot: a point and click game is
// posed by its state, not by playing it forward.

import { fishermanLine, OPENING } from './dialogue.js';

/** Pose `world` for the screenshot named by `shot`. */
export function applyShot(world, shot) {
  if (shot === 'start') {
    // The night begins: Nara mid-shore, the door locked, the lamp dark,
    // and the opening line in the dialogue box. Two items in the strip.
    world.screen = 'play';
    world.time = 0;
    world.nara.x = 860;
    world.nara.face = -1;
    world.inventory = ['key', 'map'];
    world.selected = null;
    world.dialogue = { speaker: 'Nara', text: OPENING };
    world.toast = 'Click a glowing spot to walk there. Click an item, then a spot, to use it.';
    world.toastUntil = 999;
    return;
  }
  if (shot === 'play') {
    // Mid-game: the door is open, the map is handed over, the old man is
    // talking, and the oil, the wick and the matches are in the strip.
    world.screen = 'play';
    world.time = 180;
    world.nara.x = 392;
    world.nara.face = -1;
    world.flags.doorOpen = true;
    world.flags.mapGiven = true;
    world.flags.hasOil = false;
    world.flags.hasWick = true;
    world.flags.hasMatches = true;
    world.inventory = ['oil', 'wick', 'matches'];
    world.selected = 'oil';
    world.dialogue = { speaker: 'Old Man', text: fishermanLine('mapGiven') };
    world.toast = 'Received: a New Wick and a box of Matches.';
    world.toastUntil = 999;
    return;
  }
  // end: the lamp is lit, the beam sweeps the bay, and the win screen
  // tells the night's end. Every item has been used.
  world.screen = 'win';
  world.time = 420;
  world.nara.x = 900;
  world.nara.face = 1;
  world.flags.doorOpen = true;
  world.flags.mapGiven = true;
  world.flags.hasOil = true;
  world.flags.hasWick = true;
  world.flags.hasMatches = true;
  world.flags.lampOiled = true;
  world.flags.lampWicked = true;
  world.flags.lampLit = true;
  world.inventory = [];
  world.selected = null;
  world.dialogue = null;
  world.toast = null;
}
