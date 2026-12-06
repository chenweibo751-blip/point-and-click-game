// dialogue.js — every spoken line in the study. Wren narrates like a noir
// detective who has read too much; the cat, Miso, answers in the order the
// evidence demands, and remembers how often you have bothered him.

export function makeDialogue() {
  return {
    speaker: "Wren",
    line: "Rain on the glass, a study gone cold, and a butler who swears he was never here. Let's see what the room says.",
    queue: [],
  };
}

export function say(dialogue, speaker, line) {
  dialogue.speaker = speaker;
  dialogue.line = line;
  dialogue.queue = [];
}

export function sayMany(dialogue, pairs) {
  const [first, ...rest] = pairs;
  dialogue.speaker = first[0];
  dialogue.line = first[1];
  dialogue.queue = rest;
}

// Clicking the dialogue bar (or pressing space) steps through a queue.
export function advance(dialogue) {
  const next = dialogue.queue.shift();
  if (next) {
    dialogue.speaker = next[0];
    dialogue.line = next[1];
    return true;
  }
  return false;
}

// Miso the cat is the game's memory: his hints track the evidence chain, so
// talking to him is never wasted and never repeats itself verbatim.
export function catLine(state) {
  state.catTalks += 1;
  if (state.solved) {
    return ["Miso", "Mrrp. (Translation: the butler. It is always the butler. Now, dinner.)"];
  }
  if (state.watchLogged && !state.letterRead) {
    return ["Miso", "Mew. (11:47, yes. But a time without a place is just a number, detective.)"];
  }
  if (state.letterRead && !state.watchLogged) {
    return ["Miso", "Mrrrow. (The boathouse at midnight, the ink said. What hour did the watch die?) "];
  }
  if (state.boxOpened) {
    return ["Miso", "Prrt. (A watch that stopped. Write the hour down before it fades — notebook, yes?) "];
  }
  if (state.paintingMoved && !state.boxOpened) {
    return ["Miso", "Mew-mew. (Brass key, cold iron box in the fireplace. Even I can do this maths.)"];
  }
  if (state.drawerOpened && !state.paintingMoved) {
    return ["Miso", "Mrrp? (You found the letter. Notice anything crooked on the wall? I keep staring at it.)"];
  }
  if (state.catTalks === 1) {
    return ["Miso", "Mrrrow. (Smoke in a cold fireplace, detective. Someone burned something, then hid the rest.)"];
  }
  return ["Miso", "Mew. (Drawer. Painting. Fireplace. I watched him touch all three, in that order.)"];
}

// Flavour examination lines for the room's quiet corners; the second look
// always notices something new, so re-reading the scene pays off.
export const EXAMINE = {
  window: [
    ["Wren", "Rain, and the garden gate swinging. Whoever left, left in a hurry — and left it open."],
    ["Wren", "Mud on the sill, inside. He climbed in through the window he claims was latched all night."],
  ],
  books: [
    ["Wren", "First editions, all present. Our thief wanted one thing, and it wasn't literature."],
    ["Wren", "A gap in the shelf shaped like a ledger. The household accounts are missing. Interesting."],
  ],
  lamp: [
    ["Wren", "The lamp is still warm. Someone read by this light not long ago."],
    ["Wren", "Warm lamp, cold fireplace. He worked here, then staged the room to look untouched."],
  ],
};
