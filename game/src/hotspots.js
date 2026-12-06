// hotspots.js — the three usable things, plus the cat and two quiet corners.
// Each hotspot knows where it glints, where Wren stands to use it, and what
// happens. The chain interlocks: drawer -> letter, painting -> key,
// key + fireplace box -> watch; neither clue alone closes the case.

import { give, has } from "./state.js";
import { say, sayMany, catLine, EXAMINE } from "./dialogue.js";

export const HOTSPOTS = [
  { id: "drawer",    label: "Desk drawer",    x: 742, y: 464, w: 150, h: 84,  standX: 742, glint: [688, 464], key: "1" },
  { id: "painting",  label: "Crooked painting", x: 1002, y: 212, w: 190, h: 234, standX: 946, glint: [1002, 112], key: "2" },
  { id: "fireplace", label: "Iron box in the fireplace", x: 1183, y: 470, w: 150, h: 190, standX: 1058, glint: [1183, 478], key: "3" },
  { id: "cat",       label: "Miso the cat",   x: 1016, y: 520, w: 110, h: 130, standX: 934, glint: [952, 492], key: "4" },
  { id: "window",    label: "Rainy window",   x: 218, y: 260, w: 270, h: 400, standX: 300, glint: [300, 150] },
  { id: "books",     label: "Bookshelf",      x: 476, y: 277, w: 176, h: 396, standX: 520, glint: [520, 140] },
  { id: "lamp",      label: "Banker's lamp",  x: 846, y: 330, w: 120, h: 110, standX: 820, glint: [846, 300] },
];

export function hotspotAt(x, y) {
  // Smallest area first, so the lamp wins over the desk-sized drawer zone.
  const hits = HOTSPOTS.filter(
    (h) => Math.abs(x - h.x) <= h.w / 2 && Math.abs(y - h.y) <= h.h / 2,
  );
  hits.sort((a, b) => a.w * a.h - b.w * b.h);
  return hits[0] ?? null;
}

export function isDone(state, id) {
  if (id === "drawer") return state.drawerOpened;
  if (id === "painting") return state.paintingMoved;
  if (id === "fireplace") return state.boxOpened;
  return false;
}

function useDrawer(state, dialogue) {
  if (!state.drawerOpened) {
    state.drawerOpened = true;
    give(state, "letter");
    sayMany(dialogue, [
      ["Wren", "The drawer sticks, then gives. Inside: a letter, torn in half — and only one half kept."],
      ["Wren", "Someone wanted this unread. The paper smells faintly of lemon. Lemon, and secrets."],
    ]);
    return "Torn letter taken";
  }
  say(dialogue, "Wren", "Empty now, but for dust in the shape of a ledger. The accounts walked out of here.");
  return null;
}

function usePainting(state, dialogue) {
  if (!state.paintingMoved) {
    state.paintingMoved = true;
    give(state, "key");
    sayMany(dialogue, [
      ["Wren", "Great-Aunt Honoria hangs crooked. She never hung crooked in her life. Behind her—"],
      ["Wren", "A brass key, taped to the wall. Warm, too. Hidden tonight, by a hand in a hurry."],
    ]);
    return "Brass key taken";
  }
  say(dialogue, "Wren", "Honoria, straightened. Her eyes still follow the butler's side of the room. Noted.");
  return null;
}

function useFireplace(state, dialogue) {
  if (state.boxOpened) {
    say(dialogue, "Wren", "Ash, embers, and an empty iron box. The fire was lit to hide, not to warm.");
    return null;
  }
  if (!has(state, "key")) {
    sayMany(dialogue, [
      ["Wren", "An iron box in the cold ash, padlocked. Heavy. Whatever's inside mattered enough to burn around."],
      ["Miso", "Mrrp. (A key exists. Keys always exist. Look where eyes keep drifting.)"],
    ]);
    return "Locked — needs a key";
  }
  state.boxOpened = true;
  give(state, "watch");
  state.panel = "watch";
  sayMany(dialogue, [
    ["Wren", "The brass key turns like it was oiled yesterday. Inside the box, wrapped in a handkerchief—"],
    ["Wren", "A pocket watch, stopped dead. The glass is cracked from a fall. Whose fall, and when?"],
  ]);
  return "Pocket watch taken";
}

function useCat(state, dialogue) {
  const [speaker, line] = catLine(state);
  say(dialogue, speaker, line);
  return null;
}

function examine(state, dialogue, id) {
  const lines = EXAMINE[id];
  const seen = state.examined[id] ?? 0;
  state.examined[id] = seen + 1;
  const [speaker, line] = lines[Math.min(seen, lines.length - 1)];
  say(dialogue, speaker, line);
  return null;
}

// Returns a toast string when something is gained, else null.
export function useHotspot(state, dialogue, id) {
  state.panel = null;
  switch (id) {
    case "drawer": return useDrawer(state, dialogue);
    case "painting": return usePainting(state, dialogue);
    case "fireplace": return useFireplace(state, dialogue);
    case "cat": return useCat(state, dialogue);
    default: return examine(state, dialogue, id);
  }
}
