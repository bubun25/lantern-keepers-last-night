// world.js: the game state and the puzzle logic. One scene, one goal —
// relight the lighthouse before dawn — and every action is a function of
// the state, never of a name: the same rules would run for any keeper.

import { GROUND_Y, HOTSPOTS, ITEMS, NARA_START_X, NIGHT_SECONDS, WALK_SPEED } from './config.js';
import { fishermanLine, lampLine, narration } from './dialogue.js';

/** A fresh world: the lighthouse is dark, the door is locked, and Nara
 *  carries only a brass key and a torn map. */
export function newWorld() {
  return {
    screen: 'title', // title | play | win
    time: 0, // seconds since the night began (play only)
    nara: { x: NARA_START_X, targetX: null, walking: false, face: -1 },
    inventory: ['key', 'map'],
    selected: null, // the id of the inventory item held, or null
    flags: {
      doorOpen: false,
      mapGiven: false,
      hasOil: false,
      hasWick: false,
      hasMatches: false,
      lampOiled: false,
      lampWicked: false,
      lampLit: false,
      stallMet: false,
    },
    dialogue: null, // { speaker, text } shown in the dialogue box
    toast: null, // one short narration line under the scene
    toastUntil: 0,
    hover: null, // hotspot id under the mouse
    pending: null, // { hotspot } waiting for Nara to arrive
    winAt: null,
  };
}

/** The items in the inventory, as full item records. */
export function inventoryItems(world) {
  return world.inventory.map((id) => ITEMS[id]);
}

/** A short narration line, shown briefly under the scene. */
export function say(world, text, seconds = 3) {
  world.toast = text;
  world.toastUntil = world.time + seconds;
}

/** Open the dialogue box with a line from `speaker`. */
export function talk(world, speaker, text) {
  world.dialogue = { speaker, text };
}

/** Close the dialogue box. */
export function closeDialogue(world) {
  world.dialogue = null;
}

/** Send Nara walking toward `x`; when she arrives, `onArrive` runs. */
export function walkTo(world, x, onArrive) {
  world.nara.targetX = x;
  world.nara.walking = true;
  world.nara.face = x < world.nara.x ? -1 : 1;
  world.pending = onArrive ? { run: onArrive } : null;
}

/** Advance the world by `dt` seconds: walking, the clock, the toast. */
export function update(world, dt) {
  if (world.screen !== 'play') return;
  world.time += dt;
  const n = world.nara;
  if (n.walking && n.targetX !== null) {
    const dx = n.targetX - n.x;
    const step = WALK_SPEED * dt;
    if (Math.abs(dx) <= step) {
      n.x = n.targetX;
      n.walking = false;
      n.targetX = null;
      const pending = world.pending;
      world.pending = null;
      if (pending) pending.run();
    } else {
      n.x += Math.sign(dx) * step;
    }
  }
  if (world.toast !== null && world.time > world.toastUntil) world.toast = null;
}

/** The seconds left on the night clock. */
export function secondsLeft(world) {
  return Math.max(0, NIGHT_SECONDS - world.time);
}

/** Give the player an item, with a line about it. */
function give(world, id) {
  if (!world.inventory.includes(id)) world.inventory.push(id);
  if (id === 'oil') world.flags.hasOil = true;
  if (id === 'wick') world.flags.hasWick = true;
  if (id === 'matches') world.flags.hasMatches = true;
}

/** Take an item out of the inventory. */
function take(world, id) {
  world.inventory = world.inventory.filter((x) => x !== id);
  if (world.selected === id) world.selected = null;
}

// ---- the puzzle: what each hotspot does when Nara reaches it ----------

function useDoor(world) {
  const f = world.flags;
  if (f.doorOpen) {
    talk(world, 'Nara', 'The door stands open. The lamp room waits above.');
    return;
  }
  if (world.selected === 'key') {
    take(world, 'key');
    f.doorOpen = true;
    talk(world, 'Nara', 'The brass key turns. The door swings open on the dark stair.');
    say(world, 'The lighthouse door is open.');
  } else {
    talk(world, 'Nara', 'Locked. The key in my pocket should fit — if I hold it first.');
    say(world, 'Select the Brass Key in the inventory, then click the door.');
  }
}

function useFisherman(world) {
  const f = world.flags;
  if (world.selected === 'map' && !f.mapGiven) {
    take(world, 'map');
    f.mapGiven = true;
    give(world, 'wick');
    give(world, 'matches');
    talk(world, 'Old Man', fishermanLine('mapGiven'));
    say(world, 'Received: a New Wick and a box of Matches.');
    return;
  }
  if (world.selected) {
    talk(world, 'Old Man', 'That is no use to an old man. The map, girl — the map of the bay.');
    return;
  }
  talk(world, 'Old Man', fishermanLine(f.mapGiven ? 'afterMap' : 'first'));
}

function useBarrel(world) {
  const f = world.flags;
  if (f.hasOil) {
    talk(world, 'Nara', 'The barrel is nearly empty now. I have what I need.');
    return;
  }
  if (!f.mapGiven) {
    talk(world, 'Old Man', 'Hands off my oil, girl. The map first — then we talk.');
    say(world, 'The old man guards the oil. He wants the torn map.');
    return;
  }
  give(world, 'oil');
  talk(world, 'Nara', 'The oil can is full. One lamp, one long night.');
  say(world, 'Received: an Oil Can.');
}

function useLamp(world) {
  const f = world.flags;
  if (f.lampLit) {
    talk(world, 'Nara', 'The lamp burns steady. The boats will see it for miles.');
    return;
  }
  if (!f.doorOpen) {
    talk(world, 'Nara', 'The lamp room is above, behind the locked door.');
    return;
  }
  if (!f.lampOiled) {
    if (world.selected === 'oil') {
      take(world, 'oil');
      f.lampOiled = true;
      talk(world, 'Nara', lampLine('oiled'));
    } else {
      talk(world, 'Nara', 'The lamp is dry as bone. It needs oil first — hold the Oil Can.');
    }
    return;
  }
  if (!f.lampWicked) {
    if (world.selected === 'wick') {
      take(world, 'wick');
      f.lampWicked = true;
      talk(world, 'Nara', lampLine('wicked'));
    } else {
      talk(world, 'Nara', 'Oil is in, but there is no wick to carry the flame. Hold the New Wick.');
    }
    return;
  }
  if (world.selected === 'matches') {
    take(world, 'matches');
    f.lampLit = true;
    world.screen = 'win';
    world.winAt = world.time;
    talk(world, 'Nara', lampLine('lit'));
  } else {
    talk(world, 'Nara', 'Oil in, wick set. One strike of a match and the night is ours.');
    say(world, 'Select the Matches, then click the lamp.');
  }
}

function useStall(world) {
  const f = world.flags;
  if (!f.stallMet) {
    f.stallMet = true;
    talk(world, 'Nara', 'The stall is shuttered. A cat sleeps on the counter, dreaming of fish.');
    say(world, 'Nothing to buy tonight. The cat owns the stall now.');
  } else {
    talk(world, 'Nara', 'Still shuttered. The cat has not moved a whisker.');
  }
}

// ---- clicks ------------------------------------------------------------

/** What happens when the player clicks hotspot `id` (Nara walks first). */
export function clickHotspot(world, id) {
  if (world.screen !== 'play' || world.dialogue) return;
  const spot = HOTSPOTS[id];
  if (!spot) return;
  const run = {
    door: () => useDoor(world),
    fisherman: () => useFisherman(world),
    barrel: () => useBarrel(world),
    lamp: () => useLamp(world),
    stall: () => useStall(world),
  }[id];
  walkTo(world, spot.walkTo, run);
}

/** Clicking the scene floor: Nara walks there, nothing else. */
export function clickFloor(world, x) {
  if (world.screen !== 'play' || world.dialogue) return;
  walkTo(world, Math.max(60, Math.min(1220, x)), null);
}

/** Clicking an inventory slot: select it, or put it back. */
export function clickItem(world, id) {
  if (world.screen !== 'play') return;
  if (world.dialogue) return;
  world.selected = world.selected === id ? null : id;
  const item = ITEMS[id];
  if (world.selected) say(world, `${item.label}: ${item.blurb}`, 4);
}

/** The hint a hotspot shows while Nara stands near it, for the cursor label. */
export function hotspotHint(world, id) {
  const f = world.flags;
  if (id === 'door') return f.doorOpen ? 'The open door' : 'Locked door';
  if (id === 'lamp') return f.lampLit ? 'The burning lamp' : 'The dark lamp';
  if (id === 'barrel') return f.hasOil ? 'Empty barrel' : 'Oil barrel';
  return HOTSPOTS[id].label;
}

/** The win line, for the end screen. */
export function winLine(world) {
  const left = Math.round(secondsLeft(world));
  const m = Math.floor(left / 60);
  const s = String(left % 60).padStart(2, '0');
  return `The lamp is lit with ${m}:${s} of night to spare. Out on the water, the boats turn for home.`;
}

export { GROUND_Y, narration };
