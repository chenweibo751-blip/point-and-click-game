// inventory.js — the strip along the bottom, the little painted icons, and
// the two combinations that crack the case. Click one item, then another:
// magnifier reads the letter's invisible ink; notebook logs the watch.

import { ITEMS, checkSolved } from "./state.js";
import { say, sayMany } from "./dialogue.js";

export const STRIP_Y = 648;
const SLOT = 92;
const SLOT_X = 26;

export function slotRect(index) {
  return { x: SLOT_X + index * (SLOT + 12), y: STRIP_Y + 8, w: SLOT, h: 56 };
}

export function itemAt(state, x, y) {
  for (let i = 0; i < state.inventory.length; i++) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return state.inventory[i];
  }
  return null;
}

// Each icon is painted, not typed: brass, glass, paper, ribbon, cracked dial.
export function drawItemIcon(ctx, item, cx, cy, s = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.lineCap = "round";
  if (item === "magnifier") {
    ctx.strokeStyle = "#6b4a26"; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(8, 8); ctx.lineTo(24, 24); ctx.stroke();
    ctx.beginPath(); ctx.arc(-4, -4, 17, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(190,220,250,0.4)"; ctx.fill();
    ctx.strokeStyle = "#c9a24e"; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(-4, -4, 11, Math.PI * 1.05, Math.PI * 1.55); ctx.stroke();
  } else if (item === "notebook") {
    ctx.fillStyle = "#5d2f38";
    ctx.beginPath(); ctx.roundRect(-17, -23, 34, 46, 4); ctx.fill();
    ctx.strokeStyle = "rgba(20,14,20,0.85)"; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = "#e8dcc0"; ctx.fillRect(-11, -23, 5, 46);
    ctx.strokeStyle = "#c9a24e"; ctx.lineWidth = 2.6;
    ctx.strokeRect(-6, -14, 17, 20);
    ctx.fillStyle = "#c9a24e";
    ctx.font = "bold 13px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("W", 2.5, 1);
    ctx.strokeStyle = "#8c2f3d"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(12, 8); ctx.lineTo(12, 26); ctx.stroke();
  } else if (item === "letter") {
    ctx.save(); ctx.rotate(-0.08);
    ctx.fillStyle = "#ece0c4";
    ctx.beginPath();
    ctx.moveTo(-20, -22); ctx.lineTo(14, -22); ctx.lineTo(8, -10); ctx.lineTo(17, -2);
    ctx.lineTo(7, 6); ctx.lineTo(15, 22); ctx.lineTo(-20, 22); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(60,48,30,0.8)"; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.strokeStyle = "rgba(70,60,100,0.7)"; ctx.lineWidth = 1.8;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(-14, -13 + i * 9);
      ctx.bezierCurveTo(-4, -16 + i * 9, 2, -10 + i * 9, 9, -13 + i * 9); ctx.stroke();
    }
    ctx.fillStyle = "#8c2f3d";
    ctx.beginPath(); ctx.arc(-11, 14, 6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  } else if (item === "key") {
    ctx.save(); ctx.rotate(-0.5);
    ctx.strokeStyle = "#c9a24e"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(-14, 0, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(26, 0); ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(18, 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(26, 13); ctx.stroke();
    ctx.strokeStyle = "rgba(255,240,200,0.8)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-4, -2.4); ctx.lineTo(24, -2.4); ctx.stroke();
    ctx.restore();
  } else if (item === "watch") {
    ctx.strokeStyle = "#8a6a34"; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(0, -24, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(0, -13); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 4, 21, 0, Math.PI * 2);
    ctx.fillStyle = "#ece0c4"; ctx.fill();
    ctx.strokeStyle = "#c9a24e"; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = "#3a2c20";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.sin(a) * 16, 4 - Math.cos(a) * 16, i % 3 ? 1.3 : 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "#241d18"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(-4, -6); ctx.stroke();   // hour near XII
    ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(-13, 10); ctx.stroke();  // minute on 47
    ctx.strokeStyle = "rgba(120,130,150,0.55)"; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(13, -9); ctx.lineTo(8, -1); ctx.lineTo(14, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -1); ctx.lineTo(3, 3); ctx.stroke();
  }
  ctx.restore();
}

export function drawInventory(ctx, state) {
  // The strip: dark wood, brass rule, slots like a detective's evidence tray.
  const g = ctx.createLinearGradient(0, STRIP_Y, 0, 720);
  g.addColorStop(0, "#2b2118");
  g.addColorStop(1, "#1a130d");
  ctx.fillStyle = g;
  ctx.fillRect(0, STRIP_Y, 1280, 720 - STRIP_Y);
  ctx.fillStyle = "#c9a24e";
  ctx.fillRect(0, STRIP_Y, 1280, 2.5);
  state.inventory.forEach((item, i) => {
    const r = slotRect(i);
    const held = state.selected === item;
    const hovered = state.hoverItem === item;
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 9);
    ctx.fillStyle = held ? "#4d3a1e" : hovered ? "#3a2d1e" : "#2e2318";
    ctx.fill();
    ctx.strokeStyle = held ? "#ffe9b0" : hovered ? "#e8cf9f" : "rgba(201,162,78,0.55)";
    ctx.lineWidth = held ? 3 : 2;
    ctx.stroke();
    drawItemIcon(ctx, item, r.x + r.w / 2, r.y + 24, 0.82);
    ctx.fillStyle = held ? "#ffe9b0" : "#d8c9a3";
    ctx.font = "600 12.5px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(ITEMS[item].short, r.x + r.w / 2, r.y + r.h - 6);
  });
  // Right side: how combining works, or what is currently held up.
  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(216,201,163,0.9)";
  ctx.font = "italic 15px Georgia, serif";
  const note = state.selected
    ? `${ITEMS[state.selected].name} in hand — click another item to combine`
    : "Click an item, then another, to combine them";
  ctx.fillText(note, 1254, STRIP_Y + 32);
  ctx.fillStyle = "rgba(160,170,195,0.75)";
  ctx.font = "13px Georgia, serif";
  ctx.fillText("H help · M rain · click dialogue to continue", 1254, STRIP_Y + 54);
}

// The deduction engine. Returns a toast when a clue lands.
export function combine(state, dialogue, a, b) {
  const pair = [a, b].sort().join("+");
  state.selected = null;
  if (pair === "letter+magnifier") {
    if (state.letterRead) {
      state.panel = "letter";
      say(dialogue, "Wren", "The lemon-ink again: “Boathouse. Midnight. Come alone, and bring the ledger.”");
      return null;
    }
    state.letterRead = true;
    state.panel = "letter";
    sayMany(dialogue, [
      ["Wren", "Under the glass, faint brown script blooms between the torn lines. Invisible ink — lemon juice, warmed."],
      ["Wren", "“Boathouse. Midnight. Come alone, and bring the ledger.” So the meeting was real. Now: what hour did it turn ugly?"],
    ]);
    if (checkSolved(state)) return "Case closed!";
    return "Invisible ink revealed";
  }
  if (pair === "notebook+watch") {
    if (state.watchLogged) {
      state.panel = "watch";
      say(dialogue, "Wren", "11:47, written in my best hand. The watch died when it fell — and someone fell with it.");
      return null;
    }
    state.watchLogged = true;
    state.panel = "watch";
    sayMany(dialogue, [
      ["Wren", "The hands stopped at 11:47. Into the notebook it goes, underlined twice."],
      ["Wren", "The butler swore he was abed by eleven, and the master alive at midnight. One of those is a lie — and the watch says which."],
    ]);
    if (checkSolved(state)) return "Case closed!";
    return "11:47 logged";
  }
  if (pair === "key+magnifier") {
    say(dialogue, "Wren", "Under the glass: fresh scratches on the key's teeth. It was used tonight, and hastily.");
    return null;
  }
  if (pair === "letter+notebook") {
    say(dialogue, "Wren", "I copy the visible half into the notebook. Half a letter, half a story. The other half is the point.");
    return null;
  }
  if (pair === "key+watch") {
    say(dialogue, "Wren", "The key is not the watch's winder, worse luck. Two secrets, two different locks.");
    return null;
  }
  say(dialogue, "Wren", "Those two refuse to speak to each other. Think, Wren: glass reads, paper remembers.");
  return null;
}

// Clicking a single item examines it; clicking a second combines.
export function clickItem(state, dialogue, item) {
  if (!state.selected) {
    state.selected = item;
    const lines = {
      magnifier: "My magnifying glass. It has read more lies than any priest.",
      notebook: "The notebook: dates, debts, and one page headed BUTLER, underlined.",
      letter: "Half a letter. The visible ink is a grocery list — camouflage, surely.",
      key: "A brass key, still warm from behind Honoria's portrait.",
      watch: "Stopped at 11:47, glass cracked. Time of the fall, frozen.",
    };
    say(dialogue, "Wren", lines[item]);
    return null;
  }
  if (state.selected === item) {
    state.selected = null;
    return null;
  }
  return combine(state, dialogue, state.selected, item);
}
