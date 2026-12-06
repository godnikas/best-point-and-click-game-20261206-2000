// Ember & the Tide-Lantern — the satchel: inventory strip rendering and
// the little hand-drawn icons for each object (inline SVG, no image files).

import { Game, ITEMS } from './state.js';

/** Six slots; empty ones stay dashed so the strip always reads as a strip. */
const SLOT_COUNT = 6;

/** Inline SVG icons, drawn in the game's own flat brass-and-ember style. */
const ICONS = {
  'oil-can': `<svg viewBox="0 0 48 48" fill="none" aria-label="Oil can">
    <path d="M12 20h20v18a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4V20z" fill="#c9a35c" stroke="#7a5c22" stroke-width="2"/>
    <path d="M12 20l4-8h12l4 8" fill="#a8843e" stroke="#7a5c22" stroke-width="2"/>
    <path d="M32 24l8-4-2 10-6 2" fill="#c9a35c" stroke="#7a5c22" stroke-width="2"/>
    <circle cx="20" cy="30" r="4" fill="#3a2c10"/>
    <path d="M14 38h16" stroke="#7a5c22" stroke-width="2"/>
  </svg>`,
  'brass-key': `<svg viewBox="0 0 48 48" fill="none" aria-label="Brass key">
    <circle cx="15" cy="15" r="8" fill="#c9a35c" stroke="#7a5c22" stroke-width="2"/>
    <circle cx="15" cy="15" r="3.5" fill="#241a08"/>
    <path d="M21 21L38 38" stroke="#c9a35c" stroke-width="5" stroke-linecap="round"/>
    <path d="M32 32l4 4M36 36l3-1 1 3-3 1" stroke="#c9a35c" stroke-width="3" stroke-linecap="round"/>
  </svg>`,
  'flint-striker': `<svg viewBox="0 0 48 48" fill="none" aria-label="Flint striker">
    <path d="M10 34L24 8l14 26-14 6-14-6z" fill="#8d8578" stroke="#4a4438" stroke-width="2"/>
    <path d="M24 8l6 12-6 4-6-4 6-12z" fill="#d8d2c4"/>
    <path d="M34 12l6-4 2 6-4 4" stroke="#ffd98a" stroke-width="3" stroke-linecap="round"/>
    <path d="M38 22l5 2-3 4" stroke="#ffd98a" stroke-width="2" stroke-linecap="round"/>
  </svg>`,
};

/** Redraw the strip from the game's inventory. */
export function renderInventory(onSelect) {
  const slotsEl = document.getElementById('slots');
  slotsEl.innerHTML = '';
  for (let i = 0; i < SLOT_COUNT; i++) {
    const id = Game.inventory[i];
    const slot = document.createElement('div');
    slot.className = 'slot' + (id ? '' : ' empty') + (Game.selected === id ? ' selected' : '');
    if (id) {
      slot.innerHTML = ICONS[id] + `<span class="slot-name">${ITEMS[id].name}</span>`;
      slot.title = ITEMS[id].blurb;
      slot.addEventListener('click', (ev) => {
        ev.stopPropagation();
        onSelect(id);
      });
    }
    slotsEl.appendChild(slot);
  }
  const hint = document.getElementById('inv-hint');
  if (Game.selected) {
    hint.textContent = `Using ${ITEMS[Game.selected].name} — click something in the room, or click it again to put it away.`;
  } else if (Game.inventory.length === 0) {
    hint.textContent = 'Your satchel is empty. Click things in the room to pick them up.';
  } else {
    hint.textContent = 'Click an object, then click where to use it.';
  }
}
