// Ember & the Tide-Lantern — the puzzle chain: what happens when the
// player uses an object on a hotspot, and what a plain click on a
// hotspot does. Every step follows from the story, never from guessing.

import { Game, addItem, removeItem, hasItem } from './state.js';
import { say, maroLines, EXAMINE_LINES } from './dialogue.js';
import { Sounds } from './audio.js';

const WREN = 'Wren';

/** Use an inventory item on a hotspot. Returns true when something happened. */
export function useItemOn(itemId, hotspotId) {
  const f = Game.flags;
  const wrong = (text) => {
    Sounds.thud();
    say([{ speaker: WREN, text }]);
  };

  if (hotspotId === 'lantern') {
    if (itemId === 'oil-can' && !f.lanternOiled && !f.lanternLit) {
      f.lanternOiled = true;
      removeItem('oil-can');
      Sounds.pickup();
      say([
        { speaker: WREN, text: 'There. Oil in the reservoir, wick soaked through. She smells like she used to, when grandmother kept her.' },
        { speaker: WREN, text: 'Now she needs a spark. The striker — in the sea chest, if Maro is to be believed.' },
      ]);
      return true;
    }
    if (itemId === 'flint-striker' && f.lanternOiled && !f.lanternLit) {
      f.lanternLit = true;
      f.won = true;
      Sounds.kindle();
      say([
        { speaker: WREN, text: 'One strike — the wick catches! The flame climbs the glass, gold and hungry!' },
      ]);
      return true;
    }
    if (itemId === 'flint-striker' && !f.lanternOiled) {
      wrong('A spark on a dry wick is just a spark. She needs oil first, or the flame will starve.');
      return true;
    }
    if (f.lanternLit) {
      wrong('She is burning bright already. Best not to fuss with a lit lantern.');
      return true;
    }
  }

  if (hotspotId === 'chest') {
    if (itemId === 'brass-key' && !f.chestOpen) {
      f.chestOpen = true;
      Sounds.creak();
      say([
        { speaker: WREN, text: 'The key turns — stiff, then smooth. The sea chest sighs open.' },
        { speaker: WREN, text: "Wrapped in oilcloth: grandmother's flint striker. Still sharp after all these years." },
      ]);
      addItem('flint-striker');
      f.strikerTaken = true;
      return true;
    }
    if (f.chestOpen) {
      wrong('The chest stands open and empty now, smelling of salt and old oilcloth.');
      return true;
    }
  }

  if (hotspotId === 'coat' && itemId === 'brass-key') {
    wrong('The key came from that pocket. There is nothing more to find in the coat.');
    return true;
  }

  if (hotspotId === 'maro') {
    wrong('Maro just watches you, one eyebrow raised. Best to talk to him, not wave things at him.');
    return true;
  }

  // A wrong combination still answers at once — the game never leaves you waiting.
  const itemName = itemId === 'oil-can' ? 'the oil can' : itemId === 'brass-key' ? 'the brass key' : 'the striker';
  wrong(`That does nothing with ${itemName}. Some things only work where the story says they should.`);
  return true;
}

/** A plain click on a hotspot: talk, take, open, or look. */
export function activateHotspot(hotspotId) {
  const f = Game.flags;
  switch (hotspotId) {
    case 'maro':
      Sounds.click();
      say(maroLines());
      return;
    case 'table':
      if (!f.oilTaken) {
        f.oilTaken = true;
        addItem('oil-can');
        Sounds.pickup();
        say([
          { speaker: WREN, text: 'The oil can — half full, heavy, honest. Into the satchel it goes.' },
          { speaker: WREN, text: 'Maro is watching me. He always knows what I have taken before I say a word.' },
        ]);
      } else {
        Sounds.click();
        say(EXAMINE_LINES.table);
      }
      return;
    case 'coat':
      if (!f.keyTaken) {
        f.keyTaken = true;
        addItem('brass-key');
        Sounds.pickup();
        say([
          { speaker: WREN, text: 'A pocket, and in it — a small brass key, still warm. Maro hid it here, just as he said he would.' },
        ]);
      } else {
        Sounds.click();
        say(EXAMINE_LINES.coat);
      }
      return;
    case 'chest':
      if (!f.chestOpen) {
        if (hasItem('brass-key')) {
          // The key is in hand: the chest invites its use.
          say([{ speaker: WREN, text: 'Locked fast. But I have the brass key now — it should turn in this lock.' }]);
        } else {
          Sounds.thud();
          say([{ speaker: WREN, text: 'Locked. The keyhole is small and brass, and it smells of the sea. Somewhere in this room is its key.' }]);
        }
      } else if (!f.strikerTaken) {
        f.strikerTaken = true;
        addItem('flint-striker');
        Sounds.pickup();
        say([{ speaker: WREN, text: "Grandmother's flint striker, wrapped in oilcloth. One good spark and a wick will catch." }]);
      } else {
        Sounds.click();
        say([{ speaker: WREN, text: 'The chest stands open and empty, smelling of salt and old oilcloth.' }]);
      }
      return;
    case 'lantern':
      if (f.lanternLit) {
        Sounds.click();
        say([{ speaker: WREN, text: 'She burns gold and steady, and her light is already sweeping the storm. The fleet will see her.' }]);
      } else if (f.lanternOiled) {
        say([{ speaker: WREN, text: 'Oiled and waiting. She needs only a spark now — the striker.' }]);
      } else {
        Sounds.click();
        say(EXAMINE_LINES.lantern);
      }
      return;
    case 'window':
      Sounds.click();
      say(EXAMINE_LINES.window);
      return;
    default:
      Sounds.click();
      return;
  }
}
