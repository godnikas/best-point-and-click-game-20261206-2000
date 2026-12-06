// Ember & the Tide-Lantern — boot and input: the game loop, mouse and
// keyboard, and the screenshot presets (?shot=cover|chest|lantern|dawn)
// that put the game into a real, reachable state for its photographs.

import { Game, resetGame, addItem } from './state.js';
import { drawScene, updateDawn, VIEW_W, VIEW_H } from './art.js';
import { HOTSPOTS, hotspotAt } from './hotspots.js';
import { say, advanceDialogue, dialogueOpen, INTRO_LINES } from './dialogue.js';
import { renderInventory } from './inventory.js';
import { useItemOn, activateHotspot } from './puzzles.js';
import { Sounds } from './audio.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const tooltip = document.getElementById('tooltip');
const stage = document.getElementById('stage');

/** Fit the fixed 1280x800 stage into the browser window. */
function fitStage() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  stage.style.transform = `scale(${scale})`;
  stage.style.marginLeft = `${(window.innerWidth - VIEW_W * scale) / 2}px`;
}
window.addEventListener('resize', fitStage);
fitStage();

/** Canvas (logical) coordinates of a mouse event. */
function eventPoint(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((ev.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

/** Refresh the satchel strip and the cursor. */
function refresh() {
  renderInventory(selectItem);
  canvas.style.cursor = Game.selected
    ? 'pointer'
    : Game.hovered
      ? 'pointer'
      : 'default';
}

/** Select (or put away) an inventory item. */
function selectItem(id) {
  Game.selected = Game.selected === id ? null : id;
  Sounds.click();
  refresh();
}

/** The mouse moved: hover a hotspot, show its label by the cursor. */
canvas.addEventListener('mousemove', (ev) => {
  const p = eventPoint(ev);
  Game.mouse = p;
  const h = hotspotAt(p.x, p.y);
  Game.hovered = h ? h.id : null;
  if (h) {
    const label = Game.selected
      ? `Use ${Game.selected === 'oil-can' ? 'oil can' : Game.selected === 'brass-key' ? 'brass key' : 'flint striker'} on ${h.label}`
      : h.label;
    tooltip.textContent = label;
    tooltip.hidden = false;
    tooltip.style.left = `${p.x + 18}px`;
    tooltip.style.top = `${p.y + 14}px`;
  } else {
    tooltip.hidden = true;
  }
  refresh();
});

canvas.addEventListener('mouseleave', () => {
  Game.hovered = null;
  tooltip.hidden = true;
  refresh();
});

/** Click the room: advance dialogue first, else use or activate a hotspot. */
canvas.addEventListener('click', (ev) => {
  if (dialogueOpen()) {
    advanceDialogue();
    return;
  }
  const p = eventPoint(ev);
  const h = hotspotAt(p.x, p.y);
  if (!h) {
    Game.selected = null;
    refresh();
    return;
  }
  if (Game.selected) {
    const item = Game.selected;
    Game.selected = null;
    useItemOn(item, h.id);
    afterAction();
    return;
  }
  activateHotspot(h.id);
  afterAction();
});

/** Click the dialogue bar to read on. */
document.getElementById('dialogue').addEventListener('click', () => {
  advanceDialogue();
});

/** Keyboard: number keys pick satchel items, Escape puts things away. */
window.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') {
    Game.selected = null;
    refresh();
    return;
  }
  const n = Number.parseInt(ev.key, 10);
  if (n >= 1 && n <= Game.inventory.length) {
    selectItem(Game.inventory[n - 1]);
  }
});

/** After any action, redraw the satchel and show the ending when won. */
function afterAction() {
  refresh();
  if (Game.flags.won) {
    // Let the kindling line read first, then raise the ending card.
    window.setTimeout(() => {
      document.getElementById('ending').hidden = false;
    }, 2600);
  }
}

/** Play again from the ending card. */
document.getElementById('again').addEventListener('click', () => {
  document.getElementById('ending').hidden = true;
  resetGame();
  refresh();
  say(INTRO_LINES);
});

/**
 * Screenshot presets: real states a player can reach, chosen by ?shot=.
 * cover  — oil and key in hand, Maro mid-memory, lantern dark.
 * chest  — the striker just found, chest open.
 * lantern— lantern oiled, striker in hand, Maro urging the spark.
 * dawn   — the lantern lit, dawn breaking, the ending raised.
 */
function applyShotPreset() {
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (!shot) return false;
  const f = Game.flags;
  if (shot === 'cover') {
    f.metMaro = true;
    f.oilTaken = true;
    f.keyTaken = true;
    addItem('oil-can');
    addItem('brass-key');
    say([
      { speaker: 'Old Maro', text: "Aye, the oil. Now the striker — it's in the sea chest, under the window. The key is in my old coat pocket. I hid it there the winter your grandmother passed." },
    ]);
  } else if (shot === 'chest') {
    f.metMaro = true;
    f.oilTaken = true;
    f.keyTaken = true;
    f.chestOpen = true;
    f.strikerTaken = true;
    addItem('oil-can');
    addItem('brass-key');
    addItem('flint-striker');
    say([
      { speaker: 'Wren', text: "Wrapped in oilcloth: grandmother's flint striker. Still sharp after all these years." },
    ]);
  } else if (shot === 'lantern') {
    f.metMaro = true;
    f.oilTaken = true;
    f.keyTaken = true;
    f.chestOpen = true;
    f.strikerTaken = true;
    f.lanternOiled = true;
    addItem('flint-striker');
    say([
      { speaker: 'Old Maro', text: "She's drinking the oil now. One good strike and she'll catch. Strike like you mean it, Wren." },
    ]);
  } else if (shot === 'dawn') {
    f.metMaro = true;
    f.oilTaken = true;
    f.keyTaken = true;
    f.chestOpen = true;
    f.strikerTaken = true;
    f.lanternOiled = true;
    f.lanternLit = true;
    f.won = true;
    addItem('flint-striker');
    say([
      { speaker: 'Wren', text: 'One strike — the wick catches! The flame climbs the glass, gold and hungry!' },
    ]);
    document.getElementById('ending').hidden = false;
  } else {
    return false;
  }
  refresh();
  return true;
}

// --- boot -----------------------------------------------------------------

const startedAt = performance.now();
let last = startedAt;

/** The frame loop: dawn blend, then a fresh painting of the room. */
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  updateDawn(dt);
  drawScene(ctx, (now - startedAt) / 1000);
  requestAnimationFrame(frame);
}

// Debug handle: the live game state, for play-testing in a browser console.
window.__game = Game;

const preset = applyShotPreset();
if (!preset) say(INTRO_LINES);
refresh();
requestAnimationFrame(frame);

// Keep the hotspot list referenced for the dossier outline.
void HOTSPOTS;
void Sounds;
