// art.js: every pixel the game shows, drawn in code. No image files: the
// scene is a painted dusk coast — sky, sea, cliff, lighthouse, houses,
// pier, stall and two people who read by silhouette. The same draw runs
// for the player and for the screenshots.

import { GROUND_Y, HOTSPOTS, ITEMS, PALETTE, VIEW } from './config.js';
import { inventoryItems, secondsLeft } from './world.js';

const TAU = Math.PI * 2;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.closePath();
}

/** A deterministic twinkle for star `i` at time `t`. */
function twinkle(i, t) {
  return 0.45 + 0.45 * Math.sin(t * 1.3 + i * 2.7);
}

// ---- the scene -----------------------------------------------------------

function drawSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 420);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(0.9, PALETTE.skyLow);
  g.addColorStop(1, PALETTE.horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, 420);
  // Stars, only high in the sky where the dusk has not eaten them.
  for (let i = 0; i < 70; i++) {
    const x = (i * 173 + 41) % VIEW.width;
    const y = (i * 97 + 13) % 210;
    ctx.fillStyle = `rgba(255, 244, 214, ${twinkle(i, t).toFixed(3)})`;
    ctx.fillRect(x, y, 2, 2);
  }
  // The moon, low and fat, over the sea.
  ctx.fillStyle = '#f4e8c8';
  circle(ctx, 1055, 88, 34);
  ctx.fill();
  ctx.fillStyle = 'rgba(244, 232, 200, 0.25)';
  circle(ctx, 1044, 80, 8);
  ctx.fill();
  circle(ctx, 1066, 96, 6);
  ctx.fill();
  // Two slow clouds.
  ctx.fillStyle = 'rgba(59, 47, 94, 0.85)';
  for (const [cx, cy, s] of [[220, 120, 1], [760, 70, 0.7]]) {
    const drift = Math.sin(t * 0.05 + cx) * 12;
    ctx.beginPath();
    ctx.ellipse(cx + drift, cy, 90 * s, 16 * s, 0, 0, TAU);
    ctx.ellipse(cx + 60 * s + drift, cy + 8, 60 * s, 12 * s, 0, 0, TAU);
    ctx.fill();
  }
}

function drawSea(ctx, t, lampLit) {
  const g = ctx.createLinearGradient(0, 400, 0, 580);
  g.addColorStop(0, PALETTE.seaLight);
  g.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 400, VIEW.width, 180);
  // The horizon's warm reflection.
  ctx.fillStyle = 'rgba(232, 162, 94, 0.35)';
  ctx.fillRect(0, 400, VIEW.width, 3);
  // Waves: three rows of short strokes, drifting with time.
  ctx.strokeStyle = 'rgba(190, 215, 240, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row++) {
    const y = 440 + row * 38;
    for (let i = 0; i < 14; i++) {
      const x = ((i * 97 + row * 53 + t * (12 + row * 6)) % (VIEW.width + 120)) - 60;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 34, y);
      ctx.stroke();
    }
  }
  // The lamp's path on the water, once it burns.
  if (lampLit) {
    const g2 = ctx.createLinearGradient(0, 400, 0, 580);
    g2.addColorStop(0, 'rgba(255, 205, 110, 0.5)');
    g2.addColorStop(1, 'rgba(255, 205, 110, 0)');
    ctx.fillStyle = g2;
    ctx.beginPath();
    ctx.moveTo(960, 400);
    ctx.lineTo(1060, 400);
    ctx.lineTo(1140, 580);
    ctx.lineTo(880, 580);
    ctx.closePath();
    ctx.fill();
  }
  // The fishing boats, small and dark, waiting for the light.
  for (const [bx, by, s] of [[180, 430, 1], [420, 452, 0.8], [700, 438, 0.9]]) {
    ctx.fillStyle = '#10182b';
    ctx.beginPath();
    ctx.moveTo(bx - 26 * s, by);
    ctx.lineTo(bx + 26 * s, by);
    ctx.lineTo(bx + 18 * s, by + 10 * s);
    ctx.lineTo(bx - 18 * s, by + 10 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(bx - 2 * s, by - 22 * s, 3 * s, 22 * s);
    ctx.beginPath();
    ctx.moveTo(bx, by - 22 * s);
    ctx.lineTo(bx + 16 * s, by - 4 * s);
    ctx.lineTo(bx, by - 4 * s);
    ctx.closePath();
    ctx.fill();
  }
}

function drawShore(ctx, t, world) {
  // The sand the village stands on.
  ctx.fillStyle = PALETTE.sand;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(VIEW.width, 540);
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.lineTo(0, VIEW.height);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.sandLight;
  for (let i = 0; i < 40; i++) {
    const x = (i * 131 + 17) % VIEW.width;
    const y = 580 + ((i * 67) % 120);
    ctx.fillRect(x, y, 3, 2);
  }
  drawHouses(ctx);
  drawPier(ctx);
  drawStall(ctx, world);
  drawBarrel(ctx);
  drawLighthouse(ctx, t, world);
}

function drawHouses(ctx) {
  const houses = [
    { x: 430, y: 500, w: 110, h: 80 },
    { x: 560, y: 515, w: 90, h: 65 },
    { x: 700, y: 505, w: 100, h: 75 },
  ];
  for (const h of houses) {
    ctx.fillStyle = PALETTE.houseWall;
    ctx.fillRect(h.x, h.y, h.w, h.h);
    ctx.fillStyle = PALETTE.houseRoof;
    ctx.beginPath();
    ctx.moveTo(h.x - 8, h.y);
    ctx.lineTo(h.x + h.w / 2, h.y - 34);
    ctx.lineTo(h.x + h.w + 8, h.y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.windowLit;
    ctx.fillRect(h.x + 16, h.y + 22, 18, 20);
    ctx.fillRect(h.x + h.w - 34, h.y + 22, 18, 20);
    ctx.fillStyle = '#241a2e';
    ctx.fillRect(h.x + h.w / 2 - 9, h.y + h.h - 34, 18, 34);
  }
}

function drawPier(ctx) {
  ctx.fillStyle = PALETTE.pier;
  ctx.fillRect(40, 545, 190, 10);
  for (let i = 0; i < 5; i++) ctx.fillRect(52 + i * 38, 555, 8, 26);
  ctx.fillStyle = 'rgba(58, 42, 34, 0.8)';
  ctx.fillRect(40, 545, 190, 3);
  // A lantern on a post at the pier's end, swaying a little.
  ctx.fillStyle = '#2e2138';
  ctx.fillRect(218, 505, 5, 42);
  ctx.fillStyle = PALETTE.windowLit;
  rr(ctx, 208, 492, 24, 18, 4);
  ctx.fill();
}

function drawStall(ctx, world) {
  const x = 620, y = 500;
  ctx.fillStyle = '#5a3a28';
  ctx.fillRect(x - 70, y, 140, 70);
  // Striped awning.
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.stallAwning : PALETTE.stall;
    ctx.fillRect(x - 76 + i * 22, y - 26, 22, 26);
  }
  ctx.fillStyle = PALETTE.stall;
  ctx.fillRect(x - 76, y - 26, 154, 6);
  // The cat, asleep on the counter.
  ctx.fillStyle = '#2e2138';
  ctx.beginPath();
  ctx.ellipse(x + 20, y - 4, 26, 10, 0, 0, TAU);
  ctx.fill();
  circle(ctx, x + 40, y - 12, 9);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 34, y - 20);
  ctx.lineTo(x + 36, y - 28);
  ctx.lineTo(x + 40, y - 20);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 42, y - 20);
  ctx.lineTo(x + 46, y - 28);
  ctx.lineTo(x + 48, y - 20);
  ctx.closePath();
  ctx.fill();
  // A tail that flicks when the player has met the stall.
  const flick = world.flags.stallMet ? Math.sin(world.time * 3) * 6 : 0;
  ctx.strokeStyle = '#2e2138';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 4, y - 2);
  ctx.quadraticCurveTo(x - 22, y - 10, x - 26, y - 22 + flick);
  ctx.stroke();
}

function drawBarrel(ctx) {
  const x = 210, y = 540;
  ctx.fillStyle = PALETTE.barrel;
  rr(ctx, x - 34, y - 52, 68, 56, 8);
  ctx.fill();
  ctx.fillStyle = '#5a4023';
  ctx.fillRect(x - 34, y - 40, 68, 5);
  ctx.fillRect(x - 34, y - 16, 68, 5);
  ctx.fillStyle = 'rgba(255, 202, 106, 0.5)';
  ctx.beginPath();
  ctx.ellipse(x, y - 52, 34, 7, 0, 0, TAU);
  ctx.fill();
}

function drawLighthouse(ctx, t, world) {
  const lit = world.flags.lampLit;
  const x = 1010, baseY = 545;
  // The rocky outcrop.
  ctx.fillStyle = PALETTE.cliff;
  ctx.beginPath();
  ctx.moveTo(930, baseY + 40);
  ctx.lineTo(930, baseY - 30);
  ctx.quadraticCurveTo(1010, baseY - 70, 1090, baseY - 30);
  ctx.lineTo(1090, baseY + 40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.cliffEdge;
  ctx.beginPath();
  ctx.moveTo(930, baseY - 30);
  ctx.quadraticCurveTo(1010, baseY - 70, 1090, baseY - 30);
  ctx.lineTo(1090, baseY - 18);
  ctx.quadraticCurveTo(1010, baseY - 56, 930, baseY - 18);
  ctx.closePath();
  ctx.fill();
  // The tower.
  ctx.fillStyle = PALETTE.lighthouse;
  ctx.beginPath();
  ctx.moveTo(976, baseY - 20);
  ctx.lineTo(988, 250);
  ctx.lineTo(1032, 250);
  ctx.lineTo(1044, baseY - 20);
  ctx.closePath();
  ctx.fill();
  // Red bands.
  ctx.fillStyle = PALETTE.lighthouseBand;
  ctx.beginPath();
  ctx.moveTo(982, 330);
  ctx.lineTo(1038, 330);
  ctx.lineTo(1040, 370);
  ctx.lineTo(980, 370);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(986, 430);
  ctx.lineTo(1034, 430);
  ctx.lineTo(1036, 462);
  ctx.lineTo(984, 462);
  ctx.closePath();
  ctx.fill();
  // The door.
  if (world.flags.doorOpen) {
    ctx.fillStyle = '#1a1226';
    rr(ctx, 996, baseY - 92, 28, 72, 4);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 202, 106, 0.25)';
    rr(ctx, 998, baseY - 88, 24, 66, 3);
    ctx.fill();
  } else {
    ctx.fillStyle = '#3a2a1e';
    rr(ctx, 996, baseY - 92, 28, 72, 4);
    ctx.fill();
    ctx.fillStyle = '#ffca6a';
    circle(ctx, 1018, baseY - 56, 3);
    ctx.fill();
  }
  // The lamp room.
  ctx.fillStyle = '#2e2138';
  ctx.fillRect(978, 196, 64, 54);
  if (lit) {
    const flicker = 0.85 + 0.15 * Math.sin(t * 7) * Math.sin(t * 3.1);
    ctx.fillStyle = `rgba(255, 205, 110, ${flicker.toFixed(3)})`;
    rr(ctx, 984, 204, 52, 38, 6);
    ctx.fill();
    // The glow and the beam.
    const glow = ctx.createRadialGradient(1010, 223, 8, 1010, 223, 150);
    glow.addColorStop(0, 'rgba(255, 205, 110, 0.55)');
    glow.addColorStop(1, 'rgba(255, 205, 110, 0)');
    ctx.fillStyle = glow;
    circle(ctx, 1010, 223, 150);
    ctx.fill();
    const angle = Math.sin(t * 0.4) * 0.5;
    ctx.save();
    ctx.translate(1010, 223);
    ctx.rotate(angle);
    ctx.fillStyle = 'rgba(255, 220, 140, 0.20)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-420, -46);
    ctx.lineTo(-420, 46);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = '#4a4458';
    rr(ctx, 984, 204, 52, 38, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // The roof.
  ctx.fillStyle = PALETTE.lighthouseBand;
  ctx.beginPath();
  ctx.moveTo(972, 196);
  ctx.lineTo(1010, 168);
  ctx.lineTo(1048, 196);
  ctx.closePath();
  ctx.fill();
}

// ---- people --------------------------------------------------------------

function drawNara(ctx, world, t) {
  const n = world.nara;
  const bob = n.walking ? Math.abs(Math.sin(t * 9)) * 4 : Math.sin(t * 1.5) * 1.5;
  const x = n.x, y = GROUND_Y - bob;
  // Cloak: a silhouette that reads at a glance.
  ctx.fillStyle = PALETTE.nara;
  ctx.beginPath();
  ctx.moveTo(x - 14, y);
  ctx.lineTo(x - 9, y - 52);
  ctx.quadraticCurveTo(x, y - 60, x + 9, y - 52);
  ctx.lineTo(x + 14, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.naraDark;
  ctx.fillRect(x - 14, y - 8, 28, 8);
  // Head and hair.
  ctx.fillStyle = '#f2c9a0';
  circle(ctx, x, y - 66, 10);
  ctx.fill();
  ctx.fillStyle = '#2e2138';
  ctx.beginPath();
  ctx.arc(x, y - 68, 10, Math.PI, TAU);
  ctx.fill();
  ctx.fillRect(x - 10, y - 70, 20, 5);
  // Her little lantern, glowing.
  ctx.fillStyle = '#3a2a1e';
  ctx.fillRect(x + 12 * n.face, y - 34, 3, 12);
  ctx.fillStyle = PALETTE.windowLit;
  rr(ctx, x + 8 * n.face - 4, y - 46, 10, 12, 3);
  ctx.fill();
  const glow = ctx.createRadialGradient(x + 8 * n.face + 1, y - 40, 2, x + 8 * n.face + 1, y - 40, 22);
  glow.addColorStop(0, 'rgba(255, 202, 106, 0.5)');
  glow.addColorStop(1, 'rgba(255, 202, 106, 0)');
  ctx.fillStyle = glow;
  circle(ctx, x + 8 * n.face + 1, y - 40, 22);
  ctx.fill();
  // Feet.
  ctx.fillStyle = '#2e2138';
  const step = n.walking ? Math.sin(t * 9) * 6 : 0;
  ctx.fillRect(x - 8 + step, y - 4, 7, 5);
  ctx.fillRect(x + 1 - step, y - 4, 7, 5);
}

function drawFisherman(ctx, world, t) {
  const x = 300, y = GROUND_Y;
  const breath = Math.sin(t * 1.2) * 1.5;
  // Sitting on the barrel's edge, hunched, hat wide.
  ctx.fillStyle = PALETTE.fisherman;
  ctx.beginPath();
  ctx.moveTo(x - 26, y);
  ctx.lineTo(x - 22, y - 52 + breath);
  ctx.quadraticCurveTo(x, y - 62 + breath, x + 22, y - 52 + breath);
  ctx.lineTo(x + 26, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.fishermanDark;
  ctx.fillRect(x - 26, y - 6, 52, 6);
  // Head, beard and hat.
  ctx.fillStyle = '#e8b98a';
  circle(ctx, x, y - 66, 10);
  ctx.fill();
  ctx.fillStyle = '#d8d2c4';
  ctx.beginPath();
  ctx.moveTo(x - 9, y - 62);
  ctx.quadraticCurveTo(x, y - 48, x + 9, y - 62);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b5330';
  ctx.beginPath();
  ctx.ellipse(x, y - 74, 20, 5, 0, 0, TAU);
  ctx.fill();
  ctx.fillRect(x - 9, y - 88, 18, 14);
  // His fishing rod, leaning on the barrel.
  ctx.strokeStyle = '#4a3550';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 34, y - 10);
  ctx.lineTo(x + 58, y - 96);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(220, 220, 220, 0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 58, y - 96);
  ctx.quadraticCurveTo(x + 70, y - 60, x + 62, y - 30);
  ctx.stroke();
}

// ---- hotspot markers -----------------------------------------------------

function drawHotspots(ctx, world, t) {
  for (const id of Object.keys(HOTSPOTS)) {
    const s = HOTSPOTS[id];
    const hovered = world.hover === id;
    const pulse = 0.5 + 0.3 * Math.sin(t * 2 + s.x);
    ctx.strokeStyle = hovered ? 'rgba(255, 202, 106, 1)' : `rgba(255, 202, 106, ${pulse.toFixed(3)})`;
    ctx.lineWidth = hovered ? 3 : 2;
    const r = hovered ? 12 : 9 + Math.sin(t * 2 + s.x) * 2;
    ctx.beginPath();
    ctx.arc(s.x, s.y - 40, r, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = hovered ? '#ffca6a' : 'rgba(255, 202, 106, 0.85)';
    circle(ctx, s.x, s.y - 40, 3);
    ctx.fill();
    if (hovered) {
      ctx.font = '600 15px system-ui, sans-serif';
      const label = world.flags.doorOpen && id === 'door' ? 'The open door'
        : world.flags.lampLit && id === 'lamp' ? 'The burning lamp' : s.label;
      const w = ctx.measureText(label).width + 20;
      ctx.fillStyle = 'rgba(16, 14, 32, 0.92)';
      rr(ctx, s.x - w / 2, s.y - 84, w, 26, 8);
      ctx.fill();
      ctx.fillStyle = '#f2e8d5';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, s.x, s.y - 70);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    }
  }
}

// ---- items ---------------------------------------------------------------

/** Draw one item's icon inside a 44x44 box at (x, y). */
export function drawItemIcon(ctx, id, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'key') {
    ctx.strokeStyle = '#ffca6a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-8, -8, 8, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-2, -2);
    ctx.lineTo(12, 12);
    ctx.moveTo(6, 6);
    ctx.lineTo(12, 2);
    ctx.moveTo(9, 9);
    ctx.lineTo(14, 5);
    ctx.stroke();
  } else if (id === 'map') {
    ctx.fillStyle = '#e8dcc8';
    rr(ctx, -14, -12, 28, 24, 3);
    ctx.fill();
    ctx.strokeStyle = '#8a6f4d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-12, 8);
    ctx.quadraticCurveTo(-2, -6, 6, 2);
    ctx.quadraticCurveTo(10, 6, 12, -4);
    ctx.stroke();
    ctx.fillStyle = '#b8452f';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('X', 7, -4);
    ctx.textAlign = 'left';
  } else if (id === 'oil') {
    ctx.fillStyle = '#7a5a33';
    rr(ctx, -12, -10, 24, 22, 4);
    ctx.fill();
    ctx.fillStyle = '#5a4023';
    ctx.fillRect(-12, -2, 24, 4);
    ctx.strokeStyle = '#7a5a33';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(10, -8);
    ctx.lineTo(18, -16);
    ctx.stroke();
    ctx.fillStyle = '#ffca6a';
    circle(ctx, 18, -17, 3);
    ctx.fill();
  } else if (id === 'wick') {
    ctx.strokeStyle = '#f2e8d5';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.quadraticCurveTo(8, -18, 14, -14);
    ctx.stroke();
  } else if (id === 'matches') {
    ctx.fillStyle = '#a03d2d';
    rr(ctx, -13, -9, 26, 18, 3);
    ctx.fill();
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(-13, -9, 26, 5);
    ctx.strokeStyle = '#e8dcc8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-6, 4);
    ctx.lineTo(-2, -4);
    ctx.moveTo(2, 4);
    ctx.lineTo(6, -4);
    ctx.stroke();
    ctx.fillStyle = '#b8452f';
    circle(ctx, -2, -6, 2.5);
    ctx.fill();
    circle(ctx, 6, -6, 2.5);
    ctx.fill();
  }
  ctx.restore();
}

// ---- HUD -----------------------------------------------------------------

function drawTopBar(ctx, world) {
  ctx.fillStyle = 'rgba(16, 14, 32, 0.72)';
  rr(ctx, 16, 14, 430, 40, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = '600 17px system-ui, sans-serif';
  ctx.fillText('The Lantern Keeper\u2019s Last Night', 30, 40);
  const left = secondsLeft(world);
  const m = Math.floor(left / 60);
  const s = String(left % 60).padStart(2, '0');
  ctx.fillStyle = 'rgba(16, 14, 32, 0.72)';
  rr(ctx, VIEW.width - 170, 14, 154, 40, 10);
  ctx.fill();
  ctx.fillStyle = left < 120 ? '#ff9a7a' : PALETTE.uiText;
  ctx.font = '600 17px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`Night left  ${m}:${s}`, VIEW.width - 30, 40);
  ctx.textAlign = 'left';
}

function drawInventory(ctx, world) {
  const items = inventoryItems(world);
  // Nothing carried: no strip at all (the win screen, when every item
  // has been used).
  if (items.length === 0) return { x0: 836, y: 628, slot: 56, gap: 8, count: 0 };
  const slot = 56, gap = 8;
  const x0 = 836, y = 628;
  // The panel: right side of the bottom band, below the scene.
  ctx.fillStyle = PALETTE.uiPanel;
  rr(ctx, 820, 604, 420, 100, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.uiBorder;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.uiDim;
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.fillText('INVENTORY — click an item, then a spot', 836, 622);
  items.forEach((item, i) => {
    const x = x0 + i * (slot + gap);
    const selected = world.selected === item.id;
    ctx.fillStyle = selected ? 'rgba(255, 202, 106, 0.25)' : 'rgba(255, 255, 255, 0.06)';
    rr(ctx, x, y, slot, slot, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffca6a' : 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.stroke();
    drawItemIcon(ctx, item.id, x + slot / 2, y + slot / 2 - 6);
    ctx.fillStyle = PALETTE.uiText;
    ctx.font = '600 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(item.label, x + slot / 2, y + slot - 5);
    ctx.textAlign = 'left';
  });
  return { x0, y, slot, gap, count: items.length };
}

function drawDialogue(ctx, world) {
  const d = world.dialogue;
  if (!d) return;
  // The dialogue sits in the bottom band, left of the inventory, below
  // the characters' feet — it never covers the scene.
  const y = 604;
  ctx.fillStyle = PALETTE.uiPanel;
  rr(ctx, 40, y, 760, 100, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.uiBorder;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.accent;
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText(d.speaker, 60, y + 26);
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = '16px/1.45 system-ui, sans-serif';
  ctx.textAlign = 'left';
  wrapText(ctx, d.text, 60, y + 50, 720, 23);
  ctx.fillStyle = PALETTE.uiDim;
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Click to continue ▸', 780, y + 86);
  ctx.textAlign = 'left';
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, cy);
}

function drawToast(ctx, world) {
  if (!world.toast) return;
  ctx.font = 'italic 15px system-ui, sans-serif';
  const w = ctx.measureText(world.toast).width + 28;
  ctx.fillStyle = 'rgba(16, 14, 32, 0.8)';
  rr(ctx, (VIEW.width - w) / 2, 566, w, 30, 15);
  ctx.fill();
  ctx.fillStyle = PALETTE.uiText;
  ctx.textAlign = 'center';
  ctx.fillText(world.toast, VIEW.width / 2, 586);
  ctx.textAlign = 'left';
}

// ---- screens -------------------------------------------------------------

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(16, 14, 32, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = '700 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Lantern Keeper\u2019s', VIEW.width / 2, 250);
  ctx.fillText('Last Night', VIEW.width / 2, 312);
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('A point and click tale of one lamp, one map, and the boats out at sea.', VIEW.width / 2, 356);
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = '600 18px system-ui, sans-serif';
  const pulse = 0.6 + 0.4 * Math.sin(world.time * 3);
  ctx.fillStyle = `rgba(242, 232, 213, ${pulse.toFixed(3)})`;
  ctx.fillText('Click anywhere to begin', VIEW.width / 2, 430);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.uiDim;
  ctx.fillText('Click glowing spots to walk. Click an item, then a spot, to use it.', VIEW.width / 2, 462);
  ctx.textAlign = 'left';
}

function drawWin(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, 'rgba(232, 162, 94, 0.25)');
  g.addColorStop(1, 'rgba(27, 35, 64, 0.55)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = '700 46px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Lamp Is Lit', VIEW.width / 2, 250);
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = '18px/1.6 system-ui, sans-serif';
  ctx.textAlign = 'left';
  wrapText(ctx, 'The lamp is lit. Out on the water, the boats turn for home — ' +
    'and the old man, watching from his barrel, raises a hand to the light.', VIEW.width / 2 - 330, 300, 660, 28);
  ctx.font = '600 17px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.accent;
  ctx.fillText('Click anywhere to play again', VIEW.width / 2, 430);
  ctx.textAlign = 'left';
}

// ---- the frame -----------------------------------------------------------

/** Draw one frame. `t` is the wall-clock seconds for animation. */
export function draw(ctx, world, t) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawSky(ctx, t);
  drawSea(ctx, t, world.flags.lampLit);
  drawShore(ctx, t, world);
  drawFisherman(ctx, world, t);
  drawNara(ctx, world, t);
  drawHotspots(ctx, world, t);
  if (world.screen === 'play' || world.screen === 'win') {
    drawTopBar(ctx, world);
    drawToast(ctx, world);
    drawDialogue(ctx, world);
    drawInventory(ctx, world);
  }
  if (world.screen === 'title') drawTitle(ctx, world);
  if (world.screen === 'win') drawWin(ctx, world);
}

/** The inventory strip's geometry, for clicks (same math as drawInventory). */
export function inventoryGeometry(world) {
  const items = inventoryItems(world);
  return { x0: 836, y: 628, slot: 56, gap: 8, count: items.length };
}
