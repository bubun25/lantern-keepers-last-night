// The Lantern Keeper's Last Night — a point and click adventure.
// config.js: the one place for the canvas size, the palette, the items and
// the hotspots. Everything else reads these, so the scene stays consistent.

export const VIEW = { width: 1280, height: 720 };

// Dusk palette: a cold blue-violet sky, a warm horizon, a dark sea.
export const PALETTE = {
  skyTop: '#1b2340',
  skyMid: '#3b2f5e',
  skyLow: '#c96f3f',
  horizon: '#e8a25e',
  seaDeep: '#16233d',
  seaLight: '#2c4a6e',
  cliff: '#241d33',
  cliffEdge: '#3a2f52',
  lighthouse: '#e8dcc8',
  lighthouseBand: '#b8452f',
  lampGlass: '#ffd98a',
  lampGlow: 'rgba(255, 205, 110, 0.55)',
  houseWall: '#4a3550',
  houseRoof: '#2e2138',
  windowLit: '#ffca6a',
  pier: '#3a2a22',
  sand: '#6b543a',
  sandLight: '#8a6f4d',
  nara: '#2fa8a0',
  naraDark: '#1f7a74',
  fisherman: '#8a6d3b',
  fishermanDark: '#6b5330',
  barrel: '#7a5a33',
  stall: '#a03d2d',
  stallAwning: '#d9a441',
  uiPanel: 'rgba(16, 14, 32, 0.88)',
  uiBorder: '#8a6f4d',
  uiText: '#f2e8d5',
  uiDim: '#b8a888',
  accent: '#ffca6a',
};

// The ground line the characters walk on, in scene coordinates.
export const GROUND_Y = 560;

// Items the player can carry. The id is the key; label and blurb are shown
// in the inventory strip.
export const ITEMS = {
  key: { id: 'key', label: 'Brass Key', blurb: 'Heavy, warm from Nara\u2019s pocket. It fits the lighthouse door.' },
  map: { id: 'map', label: 'Torn Map', blurb: 'A chart of the bay, torn in half. An old sailor would know the rest.' },
  oil: { id: 'oil', label: 'Oil Can', blurb: 'Lamp oil, smelling of the sea. Enough for one long night.' },
  wick: { id: 'wick', label: 'New Wick', blurb: 'Clean cotton, cut to length. A lamp is nothing without one.' },
  matches: { id: 'matches', label: 'Matches', blurb: 'A waxed box, dry as bone. One strike is all it takes.' },
};

// Hotspots: what the mouse can click, where they sit, and where Nara walks
// to use them. x/y are the centre of the click target; w/h its size.
export const HOTSPOTS = {
  door: {
    id: 'door', label: 'Lighthouse Door', x: 1010, y: 470, w: 110, h: 150,
    walkTo: 940, hint: 'Locked. The brass key should fit.',
  },
  fisherman: {
    id: 'fisherman', label: 'Old Fisherman', x: 300, y: 520, w: 120, h: 120,
    walkTo: 390, hint: 'He has not moved from that barrel all evening.',
  },
  barrel: {
    id: 'barrel', label: 'Oil Barrel', x: 210, y: 540, w: 90, h: 90,
    walkTo: 280, hint: 'Lamp oil, guarded by the old man.',
  },
  lamp: {
    id: 'lamp', label: 'Lamp Room', x: 1010, y: 210, w: 130, h: 120,
    walkTo: 940, hint: 'The great lamp, dark. It needs oil, a wick and a flame.',
  },
  stall: {
    id: 'stall', label: 'Market Stall', x: 620, y: 500, w: 150, h: 130,
    walkTo: 620, hint: 'Shuttered for the night. A cat sleeps on the counter.',
  },
};

// Where Nara starts, and how fast she walks (pixels per second).
export const NARA_START_X = 860;
export const WALK_SPEED = 260;

// The match length, in seconds, shown on the clock. The game is won by
// lighting the lamp before the clock runs out; the clock is generous.
export const NIGHT_SECONDS = 600;
