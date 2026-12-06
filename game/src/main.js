// main.js — boot, input, and the frame loop. Clicks land in one of three
// places (scene, dialogue, inventory); Wren walks to scene clicks and uses
// the hotspot on arrival, so every action feels caused, never teleported.

import { freshState, applyShotPreset, objective } from "./state.js";
import { drawScene, drawGlint } from "./scene.js";
import { HOTSPOTS, hotspotAt, useHotspot, isDone } from "./hotspots.js";
import { drawInventory, itemAt, clickItem, drawItemIcon, STRIP_Y } from "./inventory.js";
import { makeDialogue, advance, say } from "./dialogue.js";

const canvas = document.getElementById("stage");
const ctx = canvas.getContext("2d");
const state = freshState();
const dialogue = makeDialogue();

// Screenshot presets (?shot=cover|letter|box|end) pose real game states.
const shot = new URLSearchParams(location.search).get("shot");
if (shot) {
  document.getElementById("hint").style.display = "none";
  applyShotPreset(state, shot);
  if (shot === "letter")
    say(dialogue, "Wren", "Under the glass, lemon-ink blooms: “Boathouse. Midnight. Come alone, and bring the ledger.”");
  if (shot === "box")
    say(dialogue, "Wren", "The brass key turns. Inside the iron box: a pocket watch, stopped at 11:47, glass cracked from a fall.");
  if (shot === "end")
    say(dialogue, "Miso", "Mrrp. (The boathouse at midnight, the fall at 11:47. The butler lied, detective. Now, dinner.)");
}

function toast(text) {
  if (text) state.toast = { text, until: performance.now() + 2600 };
}

// --- Rain sound: filtered noise, generated, no audio files. Toggle with M.
let audio = null;
function toggleRain() {
  state.sound = !state.sound;
  if (state.sound && !audio) {
    const ac = new AudioContext();
    const buffer = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04; // brown-ish, like rain on a roof
      data[i] = last * 3.2;
    }
    const source = ac.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = ac.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 900;
    const gain = ac.createGain();
    gain.gain.value = 0.12;
    source.connect(filter).connect(gain).connect(ac.destination);
    source.start();
    audio = { ac, gain };
  }
  if (audio) {
    if (state.sound) audio.ac.resume();
    else audio.ac.suspend();
  }
  toast(state.sound ? "Rain sound on" : "Rain sound off");
}

function clickSound() {
  if (!state.sound || !audio) return;
  const ac = audio.ac;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.frequency.value = 620;
  gain.gain.setValueAtTime(0.05, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.09);
  osc.connect(gain).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + 0.1);
}

// --- Input -----------------------------------------------------------------
function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 720,
  };
}

function walkTo(x, pendingId) {
  state.wren.targetX = Math.max(120, Math.min(1120, x));
  state.wren.facing = state.wren.targetX >= state.wren.x ? 1 : -1;
  state.pending = pendingId;
}

canvas.addEventListener("pointermove", (event) => {
  const { x, y } = canvasPoint(event);
  const spot = y < STRIP_Y ? hotspotAt(x, y) : null;
  state.hover = spot ? spot.id : null;
  state.hoverItem = y >= STRIP_Y ? itemAt(state, x, y) : null;
  canvas.style.cursor = spot || state.hoverItem ? "pointer" : "crosshair";
});

canvas.addEventListener("pointerdown", (event) => {
  const { x, y } = canvasPoint(event);
  clickSound();
  if (state.help) { state.help = false; return; }
  if (y >= STRIP_Y) {
    const item = itemAt(state, x, y);
    if (item) toast(clickItem(state, dialogue, item));
    return;
  }
  if (y >= 560) { // the dialogue bar
    if (!advance(dialogue) && state.panel) state.panel = null;
    return;
  }
  if (state.panel && state.panel !== "stamp") { state.panel = null; return; }
  const spot = hotspotAt(x, y);
  if (spot) walkTo(spot.standX, spot.id);
  else walkTo(x, null);
});

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "h") state.help = !state.help;
  else if (key === "m") toggleRain();
  else if (key === " " || key === "enter") { event.preventDefault(); advance(dialogue); }
  else if (key === "escape") { state.help = false; state.panel = null; state.selected = null; }
  else {
    const spot = HOTSPOTS.find((h) => h.key === key);
    if (spot) walkTo(spot.standX, spot.id);
  }
});

// --- Panels: close-ups that prove the deduction, drawn over the room. ------
function panelFrame(title) {
  ctx.save();
  ctx.fillStyle = "rgba(10,12,22,0.45)";
  ctx.fillRect(0, 0, 1280, 648);
  ctx.beginPath();
  ctx.roundRect(390, 92, 500, 400, 16);
  const g = ctx.createLinearGradient(0, 92, 0, 492);
  g.addColorStop(0, "#f2e7cb");
  g.addColorStop(1, "#e2d2ab");
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = "#8a6a34";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = "#4a3520";
  ctx.font = "700 25px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(title, 640, 140);
  ctx.restore();
}

function drawLetterPanel() {
  panelFrame("The Torn Letter");
  ctx.save();
  ctx.translate(640, 300);
  ctx.rotate(-0.03);
  ctx.fillStyle = "#f7efda";
  ctx.beginPath();
  ctx.moveTo(-170, -110); ctx.lineTo(120, -110); ctx.lineTo(86, -52); ctx.lineTo(150, -8);
  ctx.lineTo(80, 42); ctx.lineTo(132, 118); ctx.lineTo(-170, 118); ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(90,70,40,0.7)";
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(70,60,100,0.75)";
  ctx.font = "italic 19px Georgia, serif";
  ctx.fillText("…tea, lamp oil, candles,", -142, -70);
  ctx.fillText("twine, boot polish…", -142, -40);
  // The invisible ink, bloomed brown between the grocery lines.
  ctx.fillStyle = "#7a3b1e";
  ctx.font = "700 italic 27px Georgia, serif";
  ctx.fillText("Boathouse. Midnight.", -142, 16);
  ctx.fillText("Come alone — bring", -142, 54);
  ctx.fillText("the ledger. — E.", -142, 92);
  ctx.restore();
  drawItemIcon(ctx, "magnifier", 822, 448, 1.5);
  ctx.fillStyle = "#6b543a";
  ctx.font = "italic 16px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("lemon-juice ink, revealed under the glass · click to close", 640, 472);
}

function drawWatchPanel() {
  panelFrame("The Stopped Watch");
  drawItemIcon(ctx, "watch", 640, 292, 4.6);
  ctx.fillStyle = "#4a3520";
  ctx.font = "700 44px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("11:47", 640, 442);
  ctx.font = "italic 16px Georgia, serif";
  ctx.fillStyle = "#6b543a";
  ctx.fillText("the fall froze it · log it in the notebook · click to close", 640, 470);
}

function drawStampPanel(t) {
  ctx.save();
  ctx.translate(640, 286);
  ctx.rotate(-0.14);
  const pop = 1 + Math.max(0, 0.12 - (t % 4000) / 4000) ;
  ctx.scale(pop, pop);
  ctx.strokeStyle = "rgba(160,40,50,0.92)";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.roundRect(-262, -74, 524, 148, 14);
  ctx.stroke();
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-248, -60, 496, 120, 10);
  ctx.stroke();
  ctx.fillStyle = "rgba(160,40,50,0.94)";
  ctx.font = "900 64px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("CASE CLOSED", 0, 8);
  ctx.font = "700 21px Georgia, serif";
  ctx.fillText("THE BUTLER LIED · 11:47 · THE BOATHOUSE", 0, 46);
  ctx.restore();
}

function drawHelp() {
  ctx.save();
  ctx.fillStyle = "rgba(8,10,18,0.72)";
  ctx.fillRect(0, 0, 1280, 720);
  ctx.beginPath();
  ctx.roundRect(340, 110, 600, 430, 16);
  ctx.fillStyle = "#1e2438";
  ctx.fill();
  ctx.strokeStyle = "#c9a24e";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#e8cf9f";
  ctx.font = "700 30px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("How to detect", 640, 166);
  ctx.fillStyle = "#d5dcee";
  ctx.font = "19px Georgia, serif";
  const lines = [
    "Click a glowing hotspot — Wren walks over and investigates.",
    "Three hiding places: the desk drawer, the crooked painting,",
    "and the iron box in the cold fireplace. The key is not in the box.",
    "",
    "Click two inventory items to combine them:",
    "glass reads what ink hides · paper remembers what time stopped.",
    "",
    "Talk to Miso the cat. He saw everything and hints in order.",
    "Keys 1–4 jump to hotspots · H help · M rain · Esc closes panels.",
    "",
    "Click anywhere to return to the rain.",
  ];
  lines.forEach((line, i) => ctx.fillText(line, 640, 216 + i * 30));
  ctx.restore();
}

// --- HUD: title, objective, dialogue, hover label, toast. ------------------
function wrapText(text, x, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  let line = "";
  let cy = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else line = trial;
  }
  if (line) ctx.fillText(line, x, cy);
  return cy;
}

function drawHud(t) {
  // Title plate, top-left, like a chapter heading in a cheap novel.
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(22, 18, 356, 74, 12);
  ctx.fillStyle = "rgba(14,17,30,0.78)";
  ctx.fill();
  ctx.strokeStyle = "rgba(201,162,78,0.7)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f0d9a0";
  ctx.font = "700 27px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("The Rainy Study", 42, 52);
  ctx.fillStyle = "#a9b8d4";
  ctx.font = "italic 15px Georgia, serif";
  ctx.fillText("Wren Halloway, consulting detective · est. tonight", 42, 76);
  // Objective, top-right.
  ctx.beginPath();
  ctx.roundRect(700, 18, 558, 74, 12);
  ctx.fillStyle = "rgba(14,17,30,0.78)";
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#c9a24e";
  ctx.font = "700 13px Georgia, serif";
  ctx.fillText("OBJECTIVE", 722, 42);
  ctx.fillStyle = "#e6ecf8";
  ctx.font = "17px Georgia, serif";
  wrapText(objective(state), 722, 66, 516, 21);
  ctx.restore();

  // Hotspot glints and the hover label that names what you are about to do.
  for (const spot of HOTSPOTS) {
    if (spot.id === "window" || spot.id === "books" || spot.id === "lamp") continue;
    drawGlint(ctx, spot.glint[0], spot.glint[1], t, state.hover === spot.id, isDone(state, spot.id));
  }
  const hovered = HOTSPOTS.find((h) => h.id === state.hover);
  if (hovered) {
    ctx.save();
    ctx.font = "700 17px Georgia, serif";
    const w = ctx.measureText(hovered.label).width + 30;
    const lx = Math.max(14, Math.min(1280 - w - 14, hovered.x - w / 2));
    const ly = Math.max(104, hovered.y - hovered.h / 2 - 44);
    ctx.beginPath();
    ctx.roundRect(lx, ly, w, 34, 17);
    ctx.fillStyle = "rgba(20,16,10,0.88)";
    ctx.fill();
    ctx.strokeStyle = "#e8cf9f";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#ffe9b0";
    ctx.textAlign = "center";
    ctx.fillText(hovered.label, lx + w / 2, ly + 23);
    ctx.restore();
  }

  // Dialogue bar: portrait initial, speaker, line, and a pulsing continue cue.
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(22, 560, 1236, 80, 14);
  ctx.fillStyle = "rgba(12,14,26,0.86)";
  ctx.fill();
  ctx.strokeStyle = "rgba(201,162,78,0.75)";
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(70, 600, 27, 0, Math.PI * 2);
  ctx.fillStyle = dialogue.speaker === "Miso" ? "#2a2438" : "#5d2f38";
  ctx.fill();
  ctx.strokeStyle = "#c9a24e";
  ctx.stroke();
  ctx.fillStyle = "#f0d9a0";
  ctx.font = "700 26px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(dialogue.speaker === "Miso" ? "M" : "W", 70, 610);
  ctx.textAlign = "left";
  ctx.fillStyle = "#e8cf9f";
  ctx.font = "700 17px Georgia, serif";
  ctx.fillText(dialogue.speaker.toUpperCase(), 114, 588);
  ctx.fillStyle = "#eef2fb";
  ctx.font = "20px Georgia, serif";
  wrapText(dialogue.line, 114, 616, 1080, 24);
  if (dialogue.queue.length > 0) {
    ctx.fillStyle = `rgba(255,233,176,${0.5 + 0.5 * Math.sin(t / 260)})`;
    ctx.font = "700 20px Georgia, serif";
    ctx.textAlign = "right";
    ctx.fillText("▸", 1236, 626);
  }
  ctx.restore();

  if (state.toast && performance.now() < state.toast.until) {
    ctx.save();
    ctx.font = "700 19px Georgia, serif";
    const w = ctx.measureText(state.toast.text).width + 44;
    ctx.beginPath();
    ctx.roundRect(640 - w / 2, 112, w, 42, 21);
    ctx.fillStyle = "rgba(46,34,16,0.92)";
    ctx.fill();
    ctx.strokeStyle = "#ffe9b0";
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.fillStyle = "#ffe9b0";
    ctx.textAlign = "center";
    ctx.fillText(`✦ ${state.toast.text}`, 640, 140);
    ctx.restore();
  }
}

// --- Frame loop --------------------------------------------------------------
let last = performance.now();
function frame(now) {
  const dt = Math.min(50, now - last);
  last = now;
  const wren = state.wren;
  const dx = wren.targetX - wren.x;
  if (Math.abs(dx) > 4) {
    const step = Math.sign(dx) * Math.min(Math.abs(dx), dt * 0.42);
    wren.x += step;
    wren.facing = Math.sign(dx);
    wren.moving = true;
    wren.walkPhase += dt * 0.016;
  } else {
    wren.moving = false;
    if (state.pending) {
      const id = state.pending;
      state.pending = null;
      toast(useHotspot(state, dialogue, id));
      if (state.solved) toast("Case closed!");
    }
  }
  drawScene(ctx, state, now);
  if (state.panel === "letter") drawLetterPanel();
  else if (state.panel === "watch") drawWatchPanel();
  else if (state.panel === "stamp") drawStampPanel(now);
  drawHud(now);
  drawInventory(ctx, state);
  if (state.help) drawHelp();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
