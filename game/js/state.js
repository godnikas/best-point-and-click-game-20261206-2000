// Ember & the Tide-Lantern — the game's state: flags, inventory, selection.
// One object owns every fact the story can change, so the NPC, the puzzles
// and the painter all read the same truth.

export const Game = {
  // Story flags. Maro's memory and the puzzle chain both read these.
  flags: {
    metMaro: false,
    oilTaken: false,
    keyTaken: false,
    chestOpen: false,
    strikerTaken: false,
    lanternOiled: false,
    lanternLit: false,
    won: false,
  },
  // Item ids in satchel order.
  inventory: [],
  // The id of the selected inventory item, or null.
  selected: null,
  // Dialogue queue: { speaker, text } lines waiting to be shown.
  dialogueQueue: [],
  // The line currently on screen, or null.
  currentLine: null,
  // Hovered hotspot id, or null.
  hovered: null,
  // Mouse position in canvas (logical) coordinates.
  mouse: { x: -1, y: -1 },
};

/** All the objects the player can carry. Names and blurbs are the game's own. */
export const ITEMS = {
  'oil-can': {
    id: 'oil-can',
    name: 'Oil can',
    blurb: 'A brass oil can, still half full. It smells of whale oil and rain.',
  },
  'brass-key': {
    id: 'brass-key',
    name: 'Brass key',
    blurb: 'A small brass key, warm from the coat pocket. It fits the sea chest.',
  },
  'flint-striker': {
    id: 'flint-striker',
    name: 'Flint striker',
    blurb: "Your grandmother's striker. One good spark and a wick will catch.",
  },
};

/** Reset every flag and the satchel, for a fresh playthrough. */
export function resetGame() {
  for (const key of Object.keys(Game.flags)) Game.flags[key] = false;
  Game.inventory = [];
  Game.selected = null;
  Game.dialogueQueue = [];
  Game.currentLine = null;
  Game.hovered = null;
}

/** True when the player carries the item. */
export function hasItem(id) {
  return Game.inventory.includes(id);
}

/** Put an item in the satchel (once only). */
export function addItem(id) {
  if (!hasItem(id)) Game.inventory.push(id);
}

/** Take an item out of the satchel. */
export function removeItem(id) {
  Game.inventory = Game.inventory.filter((x) => x !== id);
  if (Game.selected === id) Game.selected = null;
}
