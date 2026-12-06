// Ember & the Tide-Lantern — hotspots: the clickable places of the room.
// Each hotspot has a shape in canvas coordinates, a label for the cursor,
// and a hover glow drawn by the painter.

export const HOTSPOTS = [
  {
    id: 'window',
    label: 'Storm window',
    shape: { kind: 'rect', x: 56, y: 64, w: 252, h: 168 },
  },
  {
    id: 'maro',
    label: 'Old Maro',
    shape: { kind: 'rect', x: 348, y: 150, w: 150, h: 390 },
  },
  {
    id: 'lantern',
    label: 'The tide-lantern',
    shape: { kind: 'circle', x: 830, y: 290, r: 165 },
  },
  {
    id: 'coat',
    label: "Maro's coat",
    shape: { kind: 'rect', x: 1124, y: 170, w: 108, h: 240 },
  },
  {
    id: 'chest',
    label: 'Sea chest',
    shape: { kind: 'rect', x: 84, y: 430, w: 240, h: 120 },
  },
  {
    id: 'table',
    label: 'Worktable',
    shape: { kind: 'rect', x: 490, y: 440, w: 200, h: 110 },
  },
];

/** The hotspot under a canvas point, or null. Later hotspots win ties. */
export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    const s = h.shape;
    if (s.kind === 'rect') {
      if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return h;
    } else if (s.kind === 'circle') {
      const dx = x - s.x;
      const dy = y - s.y;
      if (dx * dx + dy * dy <= s.r * s.r) return h;
    }
  }
  return null;
}
