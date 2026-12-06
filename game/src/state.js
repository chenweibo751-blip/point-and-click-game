// state.js — the whole mystery in one object: what Wren carries, what she has
// learned, and when the case is closed. Every other module reads or mutates
// this; nothing else keeps progress, so a screenshot preset is just a state.

export const ITEMS = {
  magnifier: { name: "Magnifying glass", short: "Magnifier" },
  notebook:  { name: "Notebook",         short: "Notebook" },
  letter:    { name: "Torn letter",      short: "Torn letter" },
  key:       { name: "Brass key",        short: "Brass key" },
  watch:     { name: "Stopped pocket watch", short: "Pocket watch" },
};

export function freshState() {
  return {
    // Inventory starts with exactly the two tools of the trade.
    inventory: ["magnifier", "notebook"],
    selected: null,          // item id currently held up for combining
    // The three-evidence loop.
    drawerOpened: false,     // desk drawer -> torn letter
    paintingMoved: false,    // crooked painting -> brass key
    boxOpened: false,        // iron box in the cold fireplace -> pocket watch
    letterRead: false,       // magnifier + letter: invisible ink appears
    watchLogged: false,      // watch + notebook: 11:47 written down
    solved: false,           // both clues known: the butler lied
    catTalks: 0,             // the cat remembers being spoken to
    examined: {},            // flavour hotspots already looked at
    panel: null,             // close-up overlay: "letter" | "watch" | "stamp"
    help: false,
    sound: false,
    // Wren's feet: she walks to whatever you click.
    wren: { x: 618, targetX: 618, facing: 1, walkPhase: 0, moving: false },
    pending: null,           // hotspot id to use once she arrives
    hover: null,             // hotspot id under the cursor
    hoverItem: null,         // inventory item under the cursor
    toast: null,             // { text, until } small floating feedback
    startedAt: performance.now(),
  };
}

export function has(state, item) {
  return state.inventory.includes(item);
}

export function give(state, item) {
  if (!has(state, item)) state.inventory.push(item);
}

// The case closes the moment both deductions are on paper: the ink names the
// meeting place, the stopped watch names the hour. Either order works.
export function checkSolved(state) {
  if (!state.solved && state.letterRead && state.watchLogged) {
    state.solved = true;
    state.panel = "stamp";
    return true;
  }
  return false;
}

// One line at the top of the screen always tells the player the next thread
// to pull, so nobody is left clicking the wallpaper.
export function objective(state) {
  if (state.solved) return "Case closed — the butler's story never stood a chance.";
  if (state.letterRead && state.watchLogged) return "Put the two clues together…";
  if (has(state, "watch") && !state.watchLogged)
    return "The watch stopped at some hour. Log it: watch + notebook.";
  if (has(state, "letter") && !state.letterRead)
    return "Faint marks on the torn letter. Try magnifier + letter.";
  if (has(state, "key") && !state.boxOpened)
    return "A brass key, still warm from behind the painting. What does it open?";
  const found = [state.drawerOpened, state.paintingMoved, state.boxOpened].filter(Boolean).length;
  if (found === 0) return "Search the study: drawer, painting, fireplace. The cat saw everything.";
  return `Evidence found: ${found} of 3. Keep looking — and ask the cat.`;
}

// Screenshot presets: real states of the real game, reached the same way a
// player reaches them, used by shots.json so the cover shows true renders.
export function applyShotPreset(state, shot) {
  if (shot === "letter") {
    state.drawerOpened = true;
    give(state, "letter");
    state.letterRead = true;
    state.panel = "letter";
    state.wren.x = state.wren.targetX = 262;
  } else if (shot === "box") {
    state.drawerOpened = true; give(state, "letter");
    state.paintingMoved = true; give(state, "key");
    state.boxOpened = true; give(state, "watch");
    state.panel = "watch";
    state.wren.x = state.wren.targetX = 952;
    state.wren.facing = 1;
  } else if (shot === "end") {
    state.drawerOpened = true; give(state, "letter");
    state.paintingMoved = true; give(state, "key");
    state.boxOpened = true; give(state, "watch");
    state.letterRead = true;
    state.watchLogged = true;
    state.solved = true;
    state.panel = "stamp";
    state.wren.x = state.wren.targetX = 760;
  }
  return state;
}
