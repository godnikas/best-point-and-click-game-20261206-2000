// Ember & the Tide-Lantern — dialogue: the lines, and Old Maro's memory.
// Maro answers differently depending on what the player has already done:
// he remembers the oil, the key, the striker and the lighting, in that order.

import { Game } from './state.js';

const MARO = 'Old Maro';
const WREN = 'Wren';
const NARRATOR = '';

/** The opening narration, shown when a new game begins. */
export const INTRO_LINES = [
  { speaker: NARRATOR, text: 'Night is coming to Gullrock, and the great tide-lantern is dark. Out in the storm, the fishing fleet is feeling its way home — and only this light can call them in.' },
  { speaker: MARO, text: 'There you are, Wren. Your grandmother kept this lantern burning forty years, and tonight it falls to you. The oil is on the worktable — but oil alone will not wake her.' },
];

/**
 * What Maro says when talked to. He remembers the story so far: each
 * branch is gated on the flags, so he never repeats a hint you have used.
 */
export function maroLines() {
  const f = Game.flags;
  if (f.lanternLit) {
    return [
      { speaker: MARO, text: 'There she burns! Look at her, Wren — the whole black sea can see us now. Your grandmother would be proud. So am I.' },
    ];
  }
  if (f.lanternOiled) {
    return [
      { speaker: MARO, text: "She's drinking the oil now. One good strike and she'll catch. Strike like you mean it, Wren." },
    ];
  }
  if (f.strikerTaken) {
    return [
      { speaker: MARO, text: "Your grandmother's striker. Oil the lantern first, mind — a dry wick drinks the spark and gives nothing back." },
    ];
  }
  if (f.keyTaken) {
    return [
      { speaker: MARO, text: 'That key opens the sea chest and nothing else. The striker sleeps in there, wrapped in oilcloth. Mind the spiders.' },
    ];
  }
  if (f.oilTaken) {
    return [
      { speaker: MARO, text: "Aye, the oil. Now the striker — it's in the sea chest, under the window. The key is in my old coat pocket. I hid it there the winter your grandmother passed." },
    ];
  }
  if (f.metMaro) {
    return [
      { speaker: MARO, text: 'The oil can is on the worktable, by the window. Take it, and mind you do not spill it — we have no more until the spring boat.' },
    ];
  }
  Game.flags.metMaro = true;
  return [
    { speaker: MARO, text: "Wren. Good, you're here. The fleet is out in that storm, and this old lantern is the only light that can guide them home." },
    { speaker: MARO, text: 'First, oil. The can is on the worktable. Then we will talk about the striker — your grandmother\u2019s striker, locked in the sea chest.' },
  ];
}

/** Lines for looking at each part of the room. */
export const EXAMINE_LINES = {
  lantern: [
    { speaker: WREN, text: 'The great tide-lantern. Her glass is cold and her wick is dry. She has guided ships home for forty years — tonight she must do it once more.' },
  ],
  maro: [
    { speaker: WREN, text: 'Old Maro, keeper of this light before me. He knows every rope and rivet in this room — and he remembers everything.' },
  ],
  chest: [
    { speaker: WREN, text: 'The old sea chest, salt-swollen and locked. Something clinks inside when the wind shakes the room.' },
  ],
  coat: [
    { speaker: WREN, text: "Maro's oilskin coat, hanging by the door. The pockets sag with the weight of years." },
  ],
  table: [
    { speaker: WREN, text: 'The worktable: rags, a brass funnel, and a dented oil can. The smell of whale oil hangs in the air.' },
  ],
  window: [
    { speaker: WREN, text: 'Through the window, the storm is eating the sea. Somewhere out there, the fleet is waiting for a light.' },
  ],
};

/** Queue lines to be shown one at a time. */
export function say(lines) {
  Game.dialogueQueue.push(...lines);
  advanceDialogue();
}

/** Show the next queued line, or hide the dialogue bar when the queue is empty. */
export function advanceDialogue() {
  const bar = document.getElementById('dialogue');
  const speakerEl = document.getElementById('speaker');
  const lineEl = document.getElementById('line');
  const next = Game.dialogueQueue.shift();
  if (!next) {
    Game.currentLine = null;
    bar.hidden = true;
    return;
  }
  Game.currentLine = next;
  speakerEl.textContent = next.speaker || '—';
  lineEl.textContent = next.text;
  bar.hidden = false;
}

/** True while a dialogue line is on screen. */
export function dialogueOpen() {
  return Game.currentLine !== null;
}
