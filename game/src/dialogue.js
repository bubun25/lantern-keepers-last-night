// dialogue.js: every line anyone says. The fisherman remembers what the
// player did: his lines change after the map is handed over, and again
// after the lamp is lit. No line is longer than a breath.

/** The opening narration, shown when the night begins. */
export const OPENING =
  'The lighthouse flame went out at dusk, and the fishing boats are still out. ' +
  'Light the lamp before dawn — or they will not find their way home.';

/** The fisherman's lines, by stage. */
export function fishermanLine(stage) {
  if (stage === 'first') {
    return 'Eh? The keeper\u2019s girl. My boat went down in the bay, forty years ago, ' +
      'and the chart of where she lies is torn in two. Bring me the torn map in your ' +
      'pocket, and my oil is yours.';
  }
  if (stage === 'mapGiven') {
    return 'That\u2019s her. That\u2019s my boat, right where I left her. Take the wick and ' +
      'the matches, girl — and the oil is in the barrel behind me. Light that lamp.';
  }
  return 'The oil is in the barrel, the lamp is up the stair. Go on, girl — the boats are waiting.';
}

/** The lamp's lines, as it is prepared. */
export function lampLine(stage) {
  if (stage === 'oiled') return 'Oil glugs into the reservoir. The lamp smells of the sea already.';
  if (stage === 'wicked') return 'The new wick sits straight and true. It only wants a flame.';
  return 'The match catches. The lamp blooms — and the whole bay turns gold.';
}

/** Short narration lines for the toast strip. */
export function narration(kind) {
  if (kind === 'start') return 'Click a glowing spot to walk there. Click an item, then a spot, to use it.';
  if (kind === 'door') return 'The lighthouse door is open.';
  return '';
}
