// Ember & the Tide-Lantern — the painter: every pixel of the room is
// drawn here in code. No image files, no fonts from the network: gradients,
// paths and light, in the game's own flat dusk palette.

import { Game } from './state.js';
import { HOTSPOTS } from './hotspots.js';

/** The canvas is painted at this fixed size; CSS scales it to the window. */
export const VIEW_W = 1280;
export const VIEW_H = 800;

/** How far the dawn has broken (0 at night, 1 at the win). Eased in main. */
let dawnT = 0;

/** Advance the dawn blend toward its target (1 once the lantern is lit). */
export function updateDawn(dt) {
  const target = Game.flags.lanternLit ? 1 : 0;
  dawnT += (target - dawnT) * Math.min(1, dt * 0.6);
}

/** Mix two [r,g,b] colours. */
function mix(a, b, t) {
  return `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)},${Math.round(a[1] + (b[1] - a[1]) * t)},${Math.round(a[2] + (b[2] - a[2]) * t)})`;
}

/** Paint the whole room for one frame. `t` is seconds since the game began. */
export function drawScene(ctx, t) {
  drawWalls(ctx, t);
  drawWindow(ctx, t);
  drawChart(ctx, t);
  drawLantern(ctx, t);
  drawMaro(ctx, t);
  drawCoat(ctx, t);
  drawChest(ctx, t);
  drawTable(ctx, t);
  drawFloor(ctx, t);
  if (Game.flags.lanternLit) drawBeams(ctx, t);
  drawHotspotGlints(ctx, t);
  drawHover(ctx);
  drawVignette(ctx);
}

function drawWalls(ctx, t) {
  const nightTop = [36, 26, 68];
  const nightBot = [68, 42, 92];
  const dawnTop = [96, 84, 130];
  const dawnBot = [214, 138, 92];
  const g = ctx.createLinearGradient(0, 0, 0, 800);
  g.addColorStop(0, mix(nightTop, dawnTop, dawnT));
  g.addColorStop(1, mix(nightBot, dawnBot, dawnT));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 800);
  // Plaster mottling: soft darker blotches for a painted feel.
  ctx.globalAlpha = 0.16;
  for (let i = 0; i < 26; i++) {
    const x = ((i * 173) % 1280);
    const y = ((i * 97) % 620);
    const r = 40 + ((i * 53) % 90);
    const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, 'rgba(10,6,26,0.9)');
    rg.addColorStop(1, 'rgba(10,6,26,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Wooden beams across the ceiling.
  ctx.fillStyle = '#2c1e12';
  ctx.fillRect(0, 0, 1280, 26);
  ctx.fillStyle = '#3a2716';
  ctx.fillRect(0, 26, 1280, 8);
  // A hanging rope and a brass bell by the door.
  ctx.strokeStyle = '#6d5626';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1180, 34);
  ctx.lineTo(1180, 120);
  ctx.stroke();
  ctx.fillStyle = '#c9a35c';
  ctx.beginPath();
  ctx.moveTo(1180, 120);
  ctx.lineTo(1164, 148);
  ctx.lineTo(1196, 148);
  ctx.closePath();
  ctx.fill();
}

function drawWindow(ctx, t) {
  const x = 56, y = 64, w = 252, h = 168;
  // Storm sea outside.
  const sea = ctx.createLinearGradient(0, y, 0, y + h);
  sea.addColorStop(0, mix([58, 52, 96], [150, 140, 170], dawnT));
  sea.addColorStop(0.55, mix([30, 60, 84], [210, 140, 96], dawnT));
  sea.addColorStop(1, mix([16, 38, 58], [120, 70, 60], dawnT));
  ctx.fillStyle = sea;
  ctx.fillRect(x, y, w, h);
  // Rolling waves.
  ctx.strokeStyle = 'rgba(220,235,255,0.5)';
  ctx.lineWidth = 3;
  for (let row = 0; row < 4; row++) {
    const wy = y + 96 + row * 20;
    ctx.beginPath();
    for (let px = 0; px <= w; px += 8) {
      const yy = wy + Math.sin(px * 0.06 + t * 1.6 + row * 2.1) * 5;
      if (px === 0) ctx.moveTo(x + px, yy);
      else ctx.lineTo(x + px, yy);
    }
    ctx.stroke();
  }
  // Rain streaks.
  ctx.strokeStyle = 'rgba(200,215,255,0.35)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 14; i++) {
    const rx = x + ((i * 37 + t * 60) % w);
    const ry = y + ((i * 53) % h);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 6, ry + 18);
    ctx.stroke();
  }
  // A distant ship with a dark sail, waiting for the light.
  ctx.fillStyle = 'rgba(12,10,26,0.9)';
  ctx.fillRect(x + 150, y + 78, 46, 8);
  ctx.beginPath();
  ctx.moveTo(x + 162, y + 78);
  ctx.lineTo(x + 162, y + 44);
  ctx.lineTo(x + 186, y + 78);
  ctx.closePath();
  ctx.fill();
  // Window frame and crossbars.
  ctx.fillStyle = '#241a10';
  ctx.fillRect(x - 10, y - 10, w + 20, 12);
  ctx.fillRect(x - 10, y + h - 2, w + 20, 12);
  ctx.fillRect(x - 10, y - 10, 12, h + 20);
  ctx.fillRect(x + w - 2, y - 10, 12, h + 20);
  ctx.fillRect(x + w / 2 - 4, y, 8, h);
  ctx.fillRect(x, y + h / 2 - 4, w, 8);
  // Sill with a sleeping gull.
  ctx.fillStyle = '#3a2716';
  ctx.fillRect(x - 16, y + h + 2, w + 32, 14);
  ctx.fillStyle = '#e8e2d2';
  ctx.beginPath();
  ctx.ellipse(x + 40, y + h - 4, 16, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e2d2';
  ctx.beginPath();
  ctx.arc(x + 54, y + h - 12, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d98a2b';
  ctx.beginPath();
  ctx.moveTo(x + 60, y + h - 12);
  ctx.lineTo(x + 68, y + h - 9);
  ctx.lineTo(x + 60, y + h - 7);
  ctx.closePath();
  ctx.fill();
}

/** A framed sea-chart on the wall, marking where the fleet waits. */
function drawChart(ctx, t) {
  const x = 540, y = 96, w = 150, h = 118;
  ctx.fillStyle = '#241a10';
  ctx.fillRect(x - 8, y - 8, w + 16, h + 16);
  ctx.fillStyle = '#d8c49a';
  ctx.fillRect(x, y, w, h);
  // Coastline and the fleet's mark.
  ctx.strokeStyle = '#5d4a26';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 8, y + 84);
  ctx.quadraticCurveTo(x + 50, y + 40, x + 70, y + 62);
  ctx.quadraticCurveTo(x + 95, y + 88, x + 142, y + 46);
  ctx.stroke();
  ctx.strokeStyle = '#7a3a2a';
  ctx.beginPath();
  ctx.moveTo(x + 108, y + 30);
  ctx.lineTo(x + 122, y + 44);
  ctx.moveTo(x + 122, y + 30);
  ctx.lineTo(x + 108, y + 44);
  ctx.stroke();
  ctx.fillStyle = '#7a3a2a';
  ctx.font = 'italic 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('the fleet', x + 100, y + 60);
  // Compass rose.
  ctx.strokeStyle = '#5d4a26';
  ctx.beginPath();
  ctx.moveTo(x + 26, y + 18);
  ctx.lineTo(x + 26, y + 42);
  ctx.moveTo(x + 14, y + 30);
  ctx.lineTo(x + 38, y + 30);
  ctx.stroke();
  ctx.fillStyle = '#5d4a26';
  ctx.font = '11px Georgia, serif';
  ctx.fillText('N', x + 22, y + 14);
}

function drawLantern(ctx, t) {
  const cx = 830, cy = 290;
  const f = Game.flags;
  // Stone pedestal.
  ctx.fillStyle = '#4a4450';
  ctx.beginPath();
  ctx.moveTo(cx - 150, 540);
  ctx.lineTo(cx - 120, 430);
  ctx.lineTo(cx + 120, 430);
  ctx.lineTo(cx + 150, 540);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d5566';
  ctx.fillRect(cx - 150, 532, 300, 16);
  ctx.fillStyle = '#3a3442';
  ctx.fillRect(cx - 132, 460, 264, 10);
  // Brass base ring.
  ctx.fillStyle = '#8a6a2e';
  ctx.beginPath();
  ctx.ellipse(cx, 430, 132, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a35c';
  ctx.beginPath();
  ctx.ellipse(cx, 426, 132, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  // Glass dome.
  const lit = f.lanternLit;
  const flick = lit ? 0.9 + Math.sin(t * 7.3) * 0.06 + Math.sin(t * 13.1) * 0.04 : 0;
  if (lit) {
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 260);
    glow.addColorStop(0, `rgba(255,205,110,${0.55 * flick})`);
    glow.addColorStop(0.5, 'rgba(255,170,70,0.22)');
    glow.addColorStop(1, 'rgba(255,170,70,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 260, 0, Math.PI * 2);
    ctx.fill();
  }
  const glass = ctx.createLinearGradient(cx - 110, cy - 140, cx + 110, cy + 140);
  if (lit) {
    glass.addColorStop(0, '#ffe9a8');
    glass.addColorStop(0.5, '#ffbf55');
    glass.addColorStop(1, '#e8912f');
  } else {
    glass.addColorStop(0, '#5d6a80');
    glass.addColorStop(0.5, '#3d4a61');
    glass.addColorStop(1, '#232c3e');
  }
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(cx - 104, cy + 130);
  ctx.quadraticCurveTo(cx - 118, cy - 40, cx - 62, cy - 128);
  ctx.lineTo(cx + 62, cy - 128);
  ctx.quadraticCurveTo(cx + 118, cy - 40, cx + 104, cy + 130);
  ctx.closePath();
  ctx.fill();
  // Flame when lit.
  if (lit) {
    ctx.fillStyle = `rgba(255,236,170,${0.95 * flick})`;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 46, 26, 62 + Math.sin(t * 9) * 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff7d6';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 58, 13, 34 + Math.sin(t * 11) * 3, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Cold wick.
    ctx.fillStyle = '#1c1410';
    ctx.fillRect(cx - 4, cy + 96, 8, 34);
    if (f.lanternOiled) {
      ctx.fillStyle = 'rgba(201,163,92,0.85)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 92, 14, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Brass ribs over the glass.
  ctx.strokeStyle = '#7a5c22';
  ctx.lineWidth = 7;
  for (const dx of [-62, 0, 62]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx * 1.7, cy + 130);
    ctx.quadraticCurveTo(cx + dx * 1.9, cy - 40, cx + dx, cy - 128);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(cx, cy + 128, 106, 14, 0, 0, Math.PI);
  ctx.stroke();
  // Cap and finial.
  ctx.fillStyle = '#8a6a2e';
  ctx.beginPath();
  ctx.moveTo(cx - 78, cy - 128);
  ctx.lineTo(cx + 78, cy - 128);
  ctx.lineTo(cx + 48, cy - 168);
  ctx.lineTo(cx - 48, cy - 168);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9a35c';
  ctx.beginPath();
  ctx.arc(cx, cy - 178, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(cx - 3, cy - 196, 6, 12);
  // Oiled sheen note: a small brass tag on the pedestal.
  ctx.fillStyle = '#d8c08a';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(f.lanternLit ? 'SHE BURNS' : f.lanternOiled ? 'OILED — SHE WAITS FOR A SPARK' : 'TIDE-LANTERN · EST. 1886', cx, 505);
}

function drawMaro(ctx, t) {
  // Old Maro: wide-brim hat, hunched shoulders, long coat, white beard —
  // a silhouette you can read at a glance.
  const bx = 423, by = 540;
  const sway = Math.sin(t * 0.9) * 2;
  ctx.save();
  ctx.translate(sway, 0);
  // Long coat.
  ctx.fillStyle = '#2e2a3a';
  ctx.beginPath();
  ctx.moveTo(bx - 52, by - 300);
  ctx.quadraticCurveTo(bx - 66, by - 180, bx - 58, by);
  ctx.lineTo(bx + 58, by);
  ctx.quadraticCurveTo(bx + 66, by - 180, bx + 52, by - 300);
  ctx.closePath();
  ctx.fill();
  // Coat hem and buttons.
  ctx.fillStyle = '#241f2e';
  ctx.fillRect(bx - 58, by - 12, 116, 12);
  ctx.fillStyle = '#c9a35c';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(bx, by - 250 + i * 34, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Shoulders and hunched back.
  ctx.fillStyle = '#322c42';
  ctx.beginPath();
  ctx.ellipse(bx, by - 302, 58, 26, 0, Math.PI, 0);
  ctx.fill();
  // Head and white beard.
  ctx.fillStyle = '#d9a06a';
  ctx.beginPath();
  ctx.arc(bx, by - 330, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2ede0';
  ctx.beginPath();
  ctx.moveTo(bx - 24, by - 322);
  ctx.quadraticCurveTo(bx - 30, by - 272, bx, by - 258);
  ctx.quadraticCurveTo(bx + 30, by - 272, bx + 24, by - 322);
  ctx.quadraticCurveTo(bx, by - 306, bx - 24, by - 322);
  ctx.fill();
  // Nose and one bright eye.
  ctx.fillStyle = '#d9a06a';
  ctx.beginPath();
  ctx.moveTo(bx + 14, by - 332);
  ctx.lineTo(bx + 26, by - 324);
  ctx.lineTo(bx + 14, by - 320);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(bx + 12, by - 336, 3, 0, Math.PI * 2);
  ctx.fill();
  // Wide-brim hat.
  ctx.fillStyle = '#1f1a2c';
  ctx.beginPath();
  ctx.ellipse(bx, by - 350, 62, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(bx - 34, by - 350);
  ctx.quadraticCurveTo(bx - 30, by - 392, bx, by - 394);
  ctx.quadraticCurveTo(bx + 30, by - 392, bx + 34, by - 350);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9a35c';
  ctx.fillRect(bx - 32, by - 360, 64, 6);
  // His staff, planted beside him.
  ctx.strokeStyle = '#6d4a22';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(bx + 66, by - 320);
  ctx.lineTo(bx + 70, by);
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(bx + 66, by - 324, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // A soft floor shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(bx, by + 4, 74, 10, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawCoat(ctx, t) {
  const x = 1124, y = 170;
  // Hook and the oilskin coat.
  ctx.fillStyle = '#c9a35c';
  ctx.beginPath();
  ctx.arc(x + 54, y, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#54452c';
  ctx.beginPath();
  ctx.moveTo(x + 14, y + 18);
  ctx.quadraticCurveTo(x - 6, y + 90, x + 6, y + 226);
  ctx.lineTo(x + 102, y + 226);
  ctx.quadraticCurveTo(x + 114, y + 90, x + 94, y + 18);
  ctx.quadraticCurveTo(x + 54, y + 34, x + 14, y + 18);
  ctx.closePath();
  ctx.fill();
  // Collar, pocket and a brass button.
  ctx.fillStyle = '#2c2417';
  ctx.beginPath();
  ctx.moveTo(x + 34, y + 18);
  ctx.lineTo(x + 54, y + 44);
  ctx.lineTo(x + 74, y + 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c2417';
  ctx.fillRect(x + 62, y + 128, 34, 40);
  if (!Game.flags.keyTaken) {
    ctx.fillStyle = '#c9a35c';
    ctx.beginPath();
    ctx.arc(x + 79, y + 128, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#c9a35c';
  ctx.beginPath();
  ctx.arc(x + 54, y + 90, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawChest(ctx, t) {
  const x = 84, y = 430, w = 240, h = 120;
  const open = Game.flags.chestOpen;
  // Body.
  ctx.fillStyle = '#5d3d1e';
  ctx.fillRect(x, y + 34, w, h - 34);
  ctx.fillStyle = '#6d4a26';
  ctx.fillRect(x + 8, y + 42, w - 16, h - 50);
  // Iron bands and lock.
  ctx.fillStyle = '#3a3a40';
  ctx.fillRect(x + 26, y + 34, 14, h - 34);
  ctx.fillRect(x + w - 40, y + 34, 14, h - 34);
  // Lid: shut, or swung open.
  ctx.fillStyle = '#6d4a26';
  if (open) {
    ctx.save();
    ctx.translate(x + 10, y + 34);
    ctx.rotate(-0.8);
    ctx.fillRect(-14, -46, w + 8, 46);
    ctx.fillStyle = '#3a3a40';
    ctx.fillRect(12, -46, 14, 46);
    ctx.fillRect(w - 66, -46, 14, 46);
    ctx.restore();
    // Oilcloth and the striker's glint inside.
    ctx.fillStyle = '#b8a888';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + 52, 70, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    if (!Game.flags.strikerTaken) {
      ctx.fillStyle = '#ffd98a';
      ctx.beginPath();
      ctx.moveTo(x + 130, y + 40);
      ctx.lineTo(x + 150, y + 52);
      ctx.lineTo(x + 132, y + 58);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    ctx.beginPath();
    ctx.moveTo(x, y + 34);
    ctx.quadraticCurveTo(x + w / 2, y - 26, x + w, y + 34);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a3a40';
    ctx.fillRect(x + 26, y - 6, 14, 44);
    ctx.fillRect(x + w - 40, y - 6, 14, 44);
    ctx.fillStyle = '#c9a35c';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 30, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241a08';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 30, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTable(ctx, t) {
  const x = 490, y = 440, w = 200, h = 110;
  // Tabletop and legs.
  ctx.fillStyle = '#4a2f16';
  ctx.fillRect(x, y, w, 16);
  ctx.fillStyle = '#3a2410';
  ctx.fillRect(x + 10, y + 16, 14, h - 16);
  ctx.fillRect(x + w - 24, y + 16, 14, h - 16);
  // A brass funnel and rags.
  ctx.fillStyle = '#8a6a2e';
  ctx.beginPath();
  ctx.moveTo(x + 150, y - 26);
  ctx.lineTo(x + 186, y - 26);
  ctx.lineTo(x + 172, y);
  ctx.lineTo(x + 164, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a6a55';
  ctx.beginPath();
  ctx.ellipse(x + 60, y - 4, 30, 8, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // The oil can, until the player takes it.
  if (!Game.flags.oilTaken) {
    ctx.fillStyle = '#c9a35c';
    ctx.fillRect(x + 96, y - 44, 40, 44);
    ctx.fillStyle = '#a8843e';
    ctx.beginPath();
    ctx.moveTo(x + 96, y - 44);
    ctx.lineTo(x + 106, y - 62);
    ctx.lineTo(x + 126, y - 62);
    ctx.lineTo(x + 136, y - 44);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c9a35c';
    ctx.beginPath();
    ctx.moveTo(x + 136, y - 38);
    ctx.lineTo(x + 156, y - 48);
    ctx.lineTo(x + 152, y - 28);
    ctx.lineTo(x + 136, y - 24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a2c10';
    ctx.beginPath();
    ctx.arc(x + 116, y - 24, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // A candle stub burning low.
  ctx.fillStyle = '#e8ddc0';
  ctx.fillRect(x + 196, y - 22, 10, 22);
  const fl = 0.8 + Math.sin(t * 8) * 0.2;
  ctx.fillStyle = `rgba(255,190,90,${fl})`;
  ctx.beginPath();
  ctx.ellipse(x + 201, y - 28, 4, 8, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawFloor(ctx, t) {
  // Wooden floorboards along the bottom of the visible room, with a baseboard.
  ctx.fillStyle = '#241a10';
  ctx.fillRect(0, 520, 1280, 8);
  ctx.fillStyle = '#2c1e12';
  ctx.fillRect(0, 528, 1280, 44);
  ctx.strokeStyle = 'rgba(201,163,92,0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const y = 534 + i * 5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  // Warm light pooling on the floor when the lantern burns.
  if (Game.flags.lanternLit) {
    const g = ctx.createRadialGradient(830, 580, 20, 830, 580, 300);
    g.addColorStop(0, 'rgba(255,200,110,0.28)');
    g.addColorStop(1, 'rgba(255,200,110,0)');
    ctx.fillStyle = g;
    ctx.fillRect(380, 540, 900, 60);
  }
}

function drawBeams(ctx, t) {
  // Two slow beams sweeping the storm from the lantern's crown.
  const cx = 830, cy = 112;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 2; k++) {
    const ang = t * 0.35 + k * Math.PI;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang);
    const g = ctx.createLinearGradient(0, 0, 460, 0);
    g.addColorStop(0, 'rgba(255,220,140,0.5)');
    g.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(460, -90);
    ctx.lineTo(460, 90);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawHotspotGlints(ctx, t) {
  // Every usable spot shimmers gently, so the room reads as clickable
  // even before the mouse moves.
  for (const h of HOTSPOTS) {
    const s = h.shape;
    const cx = s.kind === 'rect' ? s.x + s.w / 2 : s.x;
    const cy = s.kind === 'rect' ? s.y + s.h / 2 : s.y;
    const pulse = 0.45 + Math.sin(t * 2.2 + cx * 0.01) * 0.3;
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffd98a';
    ctx.shadowColor = '#ffd98a';
    ctx.shadowBlur = 12;
    drawSparkle(ctx, cx, cy - (s.kind === 'rect' ? s.h / 2 - 14 : s.r - 16), 7);
    ctx.restore();
  }
}

function drawSparkle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

function drawHover(ctx) {
  const hovered = Game.hovered;
  if (!hovered) return;
  const h = HOTSPOTS.find((x) => x.id === hovered);
  if (!h) return;
  const s = h.shape;
  ctx.save();
  ctx.strokeStyle = '#ffd98a';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 7]);
  ctx.shadowColor = '#ffd98a';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  if (s.kind === 'rect') {
    ctx.strokeRect(s.x - 6, s.y - 6, s.w + 12, s.h + 12);
  } else {
    ctx.arc(s.x, s.y, s.r + 6, 0, Math.PI * 2);
  }
  ctx.stroke();
  ctx.restore();
}

function drawVignette(ctx) {
  const g = ctx.createRadialGradient(640, 380, 300, 640, 400, 900);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(8,4,20,0.5)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 800);
}
