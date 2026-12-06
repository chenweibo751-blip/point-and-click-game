// scene.js — the painted study. Everything is drawn with canvas strokes each
// frame: layered washes, ink outlines that wobble like a hand held the pen,
// warm lamplight against cold rain-blue. No images, no assets, no network.

const INK = "rgba(24,20,32,0.85)";

// Deterministic pseudo-random so the painting is the same painting every
// frame (brush dabs must not shimmer), while rain and embers still move.
function seeded(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function wash(ctx, x, y, w, h, colour, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = colour;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

// A hand-inked rectangle: edges bow slightly, corners overshoot a touch.
function inkRect(ctx, x, y, w, h, wobble = 2) {
  const r = seeded((x * 31 + y * 17 + w) | 0);
  const j = () => (r() - 0.5) * 2 * wobble;
  ctx.beginPath();
  ctx.moveTo(x + j(), y + j());
  ctx.lineTo(x + w + j(), y + j());
  ctx.lineTo(x + w + j(), y + h + j());
  ctx.lineTo(x + j(), y + h + j());
  ctx.closePath();
}

function strokeInk(ctx, width = 2.5) {
  ctx.strokeStyle = INK;
  ctx.lineWidth = width;
  ctx.lineJoin = "round";
  ctx.stroke();
}

// Short translucent brush dabs over a region: the watercolour grain.
function grain(ctx, x, y, w, h, colour, count, seed) {
  const r = seeded(seed);
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.lineCap = "round";
  for (let i = 0; i < count; i++) {
    ctx.globalAlpha = 0.04 + r() * 0.08;
    ctx.lineWidth = 2 + r() * 5;
    const gx = x + r() * w, gy = y + r() * h, len = 14 + r() * 42;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + len, gy + (r() - 0.5) * 8);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWall(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 600);
  g.addColorStop(0, "#2c3550");
  g.addColorStop(0.55, "#38415e");
  g.addColorStop(1, "#2a3049");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 600);
  // Panel mouldings, picked out in a slightly lighter wash.
  ctx.strokeStyle = "rgba(190,205,240,0.13)";
  ctx.lineWidth = 3;
  for (const x of [24, 372, 884]) ctx.strokeRect(x, 36, x === 372 ? 496 : 330, 470);
  grain(ctx, 0, 0, 1280, 520, "#aebfe8", 130, 11);
  grain(ctx, 0, 0, 1280, 520, "#141a2c", 90, 23);
  // Picture rail and skirting.
  wash(ctx, 0, 28, 1280, 6, "#1c2238", 0.9);
  wash(ctx, 0, 512, 1280, 14, "#20263e", 0.95);
}

function drawFloor(ctx) {
  const g = ctx.createLinearGradient(0, 520, 0, 620);
  g.addColorStop(0, "#4a3423");
  g.addColorStop(1, "#2e1f14");
  ctx.fillStyle = g;
  ctx.fillRect(0, 520, 1280, 100);
  const r = seeded(7);
  ctx.strokeStyle = "rgba(16,10,6,0.55)";
  for (let i = 0; i < 9; i++) {
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 530 + i * 11 + r() * 3);
    ctx.lineTo(1280, 526 + i * 11 + r() * 3);
    ctx.stroke();
  }
  for (let i = 0; i < 26; i++) { // plank ends
    const x = r() * 1280, y = 528 + r() * 84;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 3, y + 10); ctx.stroke();
  }
  grain(ctx, 0, 520, 1280, 100, "#c98d4e", 60, 31);
  // The rug: deep red field, gold border, worn diamond pattern.
  ctx.save();
  ctx.translate(640, 548);
  ctx.scale(1, 0.32);
  ctx.beginPath(); ctx.arc(0, 0, 282, 0, Math.PI * 2);
  ctx.fillStyle = "#6e2430"; ctx.fill();
  ctx.lineWidth = 10; ctx.strokeStyle = "#c9a24e"; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 244, 0, Math.PI * 2);
  ctx.lineWidth = 4; ctx.strokeStyle = "rgba(233,201,140,0.7)"; ctx.stroke();
  ctx.fillStyle = "rgba(233,201,140,0.5)";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.save();
    ctx.translate(Math.cos(a) * 204, Math.sin(a) * 204);
    ctx.rotate(a);
    ctx.fillRect(-13, -13, 26, 26);
    ctx.restore();
  }
  ctx.restore();
}

function drawWindow(ctx, t) {
  const x = 92, y = 64, w = 252, h = 392;
  // Night sky and moon behind the glass.
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, "#0d1830");
  g.addColorStop(0.7, "#1a2c4e");
  g.addColorStop(1, "#243a63");
  ctx.fillStyle = g;
  inkRect(ctx, x, y, w, h, 1.5); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const moon = ctx.createRadialGradient(x + 178, y + 78, 6, x + 178, y + 78, 90);
  moon.addColorStop(0, "rgba(240,244,220,0.95)");
  moon.addColorStop(0.25, "rgba(214,226,245,0.35)");
  moon.addColorStop(1, "rgba(214,226,245,0)");
  ctx.fillStyle = moon;
  ctx.fillRect(x, y, w, h);
  ctx.beginPath(); ctx.arc(x + 178, y + 78, 27, 0, Math.PI * 2);
  ctx.fillStyle = "#eef1dc"; ctx.fill();
  ctx.beginPath(); ctx.arc(x + 166, y + 70, 24, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(24,40,74,0.55)"; ctx.fill();
  // Rooftops and a swinging garden gate, far below.
  ctx.fillStyle = "#0a1224";
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 300); ctx.lineTo(x + 60, y + 262); ctx.lineTo(x + 118, y + 300);
  ctx.lineTo(x + 180, y + 272); ctx.lineTo(x + w, y + 308); ctx.lineTo(x + w, y + h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,196,96,0.9)";
  for (const [wx, wy] of [[x + 34, y + 318], [x + 150, y + 330], [x + 208, y + 322]])
    ctx.fillRect(wx, wy, 9, 12);
  // Rain: two layers of slanted streaks, recycled by time.
  for (const [count, speed, len, alpha] of [[70, 0.55, 26, 0.35], [45, 0.9, 40, 0.55]]) {
    const r = seeded(count * 13);
    ctx.strokeStyle = `rgba(190,214,250,${alpha})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const rx = x + r() * (w + 60) - 30;
      const ry = y + ((r() * h + t * speed) % (h + 40)) - 20;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + len);
    }
    ctx.stroke();
  }
  // Condensation smears on the inside of the glass.
  grain(ctx, x, y + h - 120, w, 120, "#cfe0ff", 26, 41);
  ctx.restore();
  // Frame, muntins, sill, and heavy curtains.
  ctx.fillStyle = "#3a2a1c";
  inkRect(ctx, x - 12, y - 12, w + 24, 16); ctx.fill(); strokeInk(ctx, 2);
  inkRect(ctx, x - 16, y + h, w + 32, 18); ctx.fill(); strokeInk(ctx, 2);
  ctx.fillRect(x - 10, y, 12, h);
  ctx.fillRect(x + w - 2, y, 12, h);
  ctx.fillRect(x + w / 2 - 4, y, 8, h);
  ctx.fillRect(x, y + h / 3, w, 8);
  ctx.fillRect(x, y + (2 * h) / 3, w, 8);
  inkRect(ctx, x, y, w, h, 1.5); strokeInk(ctx, 3);
  for (const side of [0, 1]) {
    const cx = side ? x + w - 6 : x + 6;
    const dir = side ? 1 : -1;
    ctx.beginPath();
    ctx.moveTo(cx, y - 18);
    ctx.bezierCurveTo(cx + dir * 52, y + 90, cx + dir * 18, y + 250, cx + dir * 44, y + h + 26);
    ctx.lineTo(cx + dir * 4, y + h + 26);
    ctx.bezierCurveTo(cx - dir * 8, y + 240, cx + dir * 16, y + 90, cx - dir * 14, y - 18);
    ctx.closePath();
    ctx.fillStyle = side ? "#5d2233" : "#66263a";
    ctx.fill(); strokeInk(ctx, 2.5);
    grain(ctx, Math.min(cx, cx + dir * 50), y, 52, h, "#e88aa0", 18, 53 + side);
  }
  wash(ctx, x - 34, y - 26, w + 68, 9, "#8a6a34", 1); // curtain rod
}

function drawBookshelf(ctx) {
  const x = 392, y = 84, w = 168, h = 386;
  ctx.fillStyle = "#33241a";
  inkRect(ctx, x, y, w, h); ctx.fill(); strokeInk(ctx, 3);
  const palette = ["#7a3b2e", "#31556e", "#5c6e35", "#8a6a34", "#5d3355", "#274156", "#94502f", "#476b5d"];
  const r = seeded(97);
  for (let shelf = 0; shelf < 4; shelf++) {
    const sy = y + 22 + shelf * 94;
    let bx = x + 14;
    while (bx < x + w - 26) {
      const bw = 13 + r() * 13, bh = 58 + r() * 16;
      if (shelf === 1 && bx > x + 96 && bx < x + 130) { bx += 30; continue; } // the ledger gap
      ctx.save();
      ctx.translate(bx + bw / 2, sy + 72);
      ctx.rotate((r() - 0.5) * 0.05);
      ctx.fillStyle = palette[(r() * palette.length) | 0];
      ctx.fillRect(-bw / 2, -bh, bw, bh);
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
      ctx.strokeRect(-bw / 2, -bh, bw, bh);
      ctx.fillStyle = "rgba(240,220,170,0.75)";
      ctx.fillRect(-bw / 2 + 2, -bh + 8, bw - 4, 3);
      ctx.fillRect(-bw / 2 + 2, -14, bw - 4, 3);
      ctx.restore();
      bx += bw + 2.5;
    }
    ctx.fillStyle = "#46301f";
    ctx.fillRect(x + 6, sy + 72, w - 12, 9);
    strokeInk(ctx, 1.8);
  }
  // A small globe and a skull keep watch from the top shelf.
  ctx.beginPath(); ctx.arc(x + 132, y + 52, 21, 0, Math.PI * 2);
  ctx.fillStyle = "#7fa6b8"; ctx.fill(); strokeInk(ctx, 2);
  ctx.strokeStyle = "rgba(30,60,80,0.7)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x + 132, y + 52, 21, 8, 0.4, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x + 132, y + 52, 8, 21, 0.2, 0, Math.PI * 2); ctx.stroke();
}

function drawDesk(ctx, state, t) {
  const x = 584, y = 404, w = 316;
  // Lamp glow first: it pools over the desk and the rug.
  const glow = ctx.createRadialGradient(x + 262, y - 66, 10, x + 262, y - 66, 330);
  glow.addColorStop(0, "rgba(255,205,120,0.5)");
  glow.addColorStop(0.5, "rgba(255,180,90,0.16)");
  glow.addColorStop(1, "rgba(255,180,90,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(x - 120, y - 320, 640, 460);
  // Pedestals and top.
  ctx.fillStyle = "#4c3420";
  inkRect(ctx, x, y + 26, 84, 128); ctx.fill(); strokeInk(ctx, 3);
  inkRect(ctx, x + w - 84, y + 26, 84, 128); ctx.fill(); strokeInk(ctx, 3);
  ctx.fillStyle = "#5f4128";
  inkRect(ctx, x - 14, y, w + 28, 30); ctx.fill(); strokeInk(ctx, 3);
  grain(ctx, x - 14, y, w + 28, 30, "#e0aa66", 22, 61);
  // The famous drawer, centre front: shut, or gaping with papers.
  const dx = x + 96, dy = y + 34, dw = 124, dh = 52;
  ctx.fillStyle = state.drawerOpened ? "#241708" : "#66462a";
  inkRect(ctx, dx, dy, dw, dh); ctx.fill(); strokeInk(ctx, 3);
  if (state.drawerOpened) {
    ctx.fillStyle = "#e8dcc0";
    ctx.save(); ctx.translate(dx + 30, dy + 30); ctx.rotate(-0.16);
    ctx.fillRect(-24, -14, 52, 30); ctx.strokeStyle = INK; ctx.strokeRect(-24, -14, 52, 30);
    ctx.restore();
    ctx.save(); ctx.translate(dx + 84, dy + 34); ctx.rotate(0.2);
    ctx.fillRect(-22, -12, 48, 27); ctx.strokeRect(-22, -12, 48, 27);
    ctx.restore();
  } else {
    ctx.strokeStyle = "rgba(240,210,160,0.35)"; ctx.lineWidth = 2;
    ctx.strokeRect(dx + 8, dy + 8, dw - 16, dh - 16);
  }
  ctx.beginPath(); ctx.arc(dx + dw / 2, dy + dh / 2, 7, 0, Math.PI * 2);
  ctx.fillStyle = "#c9a24e"; ctx.fill(); strokeInk(ctx, 2);
  // Knee-hole shadow and a fallen book.
  wash(ctx, x + 88, y + 92, 140, 62, "#170f08", 0.75);
  ctx.save(); ctx.translate(x + 150, y + 158); ctx.rotate(-0.24);
  ctx.fillStyle = "#31556e"; ctx.fillRect(-34, -8, 68, 16);
  ctx.strokeStyle = INK; ctx.strokeRect(-34, -8, 68, 16);
  ctx.fillStyle = "#e8dcc0"; ctx.fillRect(-30, -5, 60, 4);
  ctx.restore();
  // On the desk: papers, inkwell, spectacles, a teacup gone cold.
  ctx.save(); ctx.translate(x + 84, y - 4); ctx.rotate(-0.07);
  ctx.fillStyle = "#ece0c4"; ctx.fillRect(-52, -12, 104, 24);
  ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.strokeRect(-52, -12, 104, 24);
  ctx.strokeStyle = "rgba(60,50,80,0.65)"; ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(-42, -5 + i * 6);
    ctx.bezierCurveTo(-16, -8 + i * 6, 12, -2 + i * 6, 40, -5 + i * 6); ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = "#1d2739";
  inkRect(ctx, x + 168, y - 16, 26, 18); ctx.fill(); strokeInk(ctx, 2);
  ctx.strokeStyle = "rgba(30,30,40,0.8)"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x + 216, y - 6, 11, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 240, y - 6, 11, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 227, y - 8); ctx.lineTo(x + 229, y - 8); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x + 40, y - 2, 17, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#d8dde6"; ctx.fill(); strokeInk(ctx, 1.8);
  // The banker's lamp: brass stem, green shade, a breathing halo.
  const flicker = 0.9 + Math.sin(t / 340) * 0.05 + Math.sin(t / 97) * 0.03;
  ctx.strokeStyle = "#8a6a34"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x + 262, y + 2);
  ctx.bezierCurveTo(x + 262, y - 44, x + 250, y - 58, x + 262, y - 72); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x + 262, y + 4, 30, 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#8a6a34"; ctx.fill(); strokeInk(ctx, 2);
  ctx.save();
  ctx.translate(x + 262, y - 82); ctx.rotate(-0.1);
  ctx.beginPath();
  ctx.moveTo(-52, 18); ctx.quadraticCurveTo(-46, -26, 0, -28);
  ctx.quadraticCurveTo(46, -26, 52, 18); ctx.quadraticCurveTo(0, 30, -52, 18);
  ctx.closePath();
  const shade = ctx.createLinearGradient(0, -28, 0, 24);
  shade.addColorStop(0, "#2e7d5b"); shade.addColorStop(1, "#17573d");
  ctx.fillStyle = shade; ctx.fill(); strokeInk(ctx, 2.5);
  ctx.beginPath(); ctx.ellipse(0, 19, 50, 10, 0, 0, Math.PI);
  ctx.fillStyle = `rgba(255,224,150,${0.95 * flicker})`; ctx.fill();
  ctx.restore();
}

function drawPainting(ctx, state) {
  const cx = 1002, cy = 212, w = 176, h = 220;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(state.paintingMoved ? 0.02 : -0.085); // crooked until searched
  // The dark rectangle it usually hides, and the key glinting behind it.
  if (state.paintingMoved) {
    ctx.fillStyle = "#141a2c";
    ctx.fillRect(-w / 2 + 18, -h / 2 + 26, 64, 84);
    ctx.strokeStyle = "rgba(200,215,250,0.25)"; ctx.strokeRect(-w / 2 + 18, -h / 2 + 26, 64, 84);
  }
  const frame = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  frame.addColorStop(0, "#a37c36"); frame.addColorStop(0.5, "#7c5a24"); frame.addColorStop(1, "#b98d42");
  ctx.fillStyle = frame;
  inkRect(ctx, -w / 2, -h / 2, w, h); ctx.fill(); strokeInk(ctx, 3);
  ctx.fillStyle = "#c9a24e";
  inkRect(ctx, -w / 2 + 12, -h / 2 + 12, w - 24, h - 24); ctx.fill();
  // The portrait: a stern ancestor, moonlit moor behind her.
  const px = -w / 2 + 20, py = -h / 2 + 20, pw = w - 40, ph = h - 40;
  const sky = ctx.createLinearGradient(0, py, 0, py + ph);
  sky.addColorStop(0, "#31456e"); sky.addColorStop(0.62, "#5a6d8f"); sky.addColorStop(1, "#2c3a2e");
  ctx.fillStyle = sky; ctx.fillRect(px, py, pw, ph);
  ctx.beginPath(); ctx.arc(px + pw - 30, py + 34, 15, 0, Math.PI * 2);
  ctx.fillStyle = "#e8ecd4"; ctx.fill();
  ctx.fillStyle = "#22301f";
  ctx.beginPath();
  ctx.moveTo(px, py + ph); ctx.lineTo(px, py + ph - 44);
  ctx.quadraticCurveTo(px + pw / 2, py + ph - 74, px + pw, py + ph - 40);
  ctx.lineTo(px + pw, py + ph); ctx.closePath(); ctx.fill();
  // Her silhouette: high collar, bun, a gaze that follows burglars.
  ctx.fillStyle = "#1c1a26";
  ctx.beginPath();
  ctx.moveTo(-40, py + ph); ctx.quadraticCurveTo(-38, py + 108, -14, py + 96);
  ctx.lineTo(14, py + 96); ctx.quadraticCurveTo(38, py + 108, 40, py + ph);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(0, py + 74, 25, 0, Math.PI * 2);
  ctx.fillStyle = "#d9b48f"; ctx.fill(); strokeInk(ctx, 2);
  ctx.beginPath(); ctx.arc(0, py + 58, 26, Math.PI, Math.PI * 2);
  ctx.fillStyle = "#3a2c20"; ctx.fill();
  ctx.beginPath(); ctx.arc(0, py + 36, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#241d18";
  ctx.beginPath(); ctx.arc(-9, py + 74, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(9, py + 74, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#8a4a3a"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-7, py + 90); ctx.quadraticCurveTo(0, py + 86, 7, py + 90); ctx.stroke();
  ctx.fillStyle = "#e8dcc0";
  ctx.beginPath();
  ctx.moveTo(-16, py + 98); ctx.lineTo(0, py + 122); ctx.lineTo(16, py + 98);
  ctx.lineTo(10, py + 94); ctx.lineTo(-10, py + 94); ctx.closePath(); ctx.fill();
  grain(ctx, px, py, pw, ph, "#ffffff", 16, 71);
  ctx.restore();
}

function drawFireplace(ctx, state, t) {
  const x = 1108, y = 318, w = 150, h = 240;
  // Stone surround and mantel with clock, candlesticks, a photograph.
  ctx.fillStyle = "#4b4356";
  inkRect(ctx, x - 14, y, w + 28, h); ctx.fill(); strokeInk(ctx, 3);
  grain(ctx, x - 14, y, w + 28, h, "#cfc4e8", 34, 83);
  ctx.fillStyle = "#5f4128";
  inkRect(ctx, x - 28, y - 22, w + 56, 24); ctx.fill(); strokeInk(ctx, 3);
  ctx.beginPath(); ctx.arc(x + w / 2, y - 52, 27, 0, Math.PI * 2);
  ctx.fillStyle = "#ece0c4"; ctx.fill(); strokeInk(ctx, 3.5);
  ctx.strokeStyle = "#3a2c20"; ctx.lineWidth = 3; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x + w / 2, y - 52); ctx.lineTo(x + w / 2 - 4, y - 70); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + w / 2, y - 52); ctx.lineTo(x + w / 2 + 13, y - 44); ctx.stroke();
  for (const cx of [x + 6, x + w - 6]) {
    ctx.fillStyle = "#e8e2d2"; ctx.fillRect(cx - 4, y - 58, 8, 36);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.strokeRect(cx - 4, y - 58, 8, 36);
    ctx.fillStyle = "#8a6a34"; ctx.fillRect(cx - 9, y - 24, 18, 5);
  }
  ctx.save(); ctx.translate(x + 38, y - 40); ctx.rotate(-0.06);
  ctx.fillStyle = "#8a6a34"; ctx.fillRect(-17, -22, 34, 42);
  ctx.fillStyle = "#b9c4d4"; ctx.fillRect(-13, -18, 26, 34);
  ctx.fillStyle = "#33415e";
  ctx.beginPath(); ctx.arc(0, -6, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-10, 2, 20, 14);
  ctx.restore();
  // The firebox: cold ash, charred logs, embers that refuse to die.
  const fx = x + 14, fy = y + 44, fw = w - 28, fh = h - 62;
  ctx.fillStyle = "#120d10";
  inkRect(ctx, fx, fy, fw, fh); ctx.fill(); strokeInk(ctx, 3);
  ctx.save();
  ctx.beginPath(); ctx.rect(fx, fy, fw, fh); ctx.clip();
  const emberGlow = ctx.createRadialGradient(fx + fw / 2, fy + fh - 16, 4, fx + fw / 2, fy + fh - 16, 110);
  emberGlow.addColorStop(0, "rgba(255,120,50,0.4)");
  emberGlow.addColorStop(1, "rgba(255,120,50,0)");
  ctx.fillStyle = emberGlow; ctx.fillRect(fx, fy, fw, fh);
  ctx.fillStyle = "#6b6259";
  ctx.beginPath(); ctx.ellipse(fx + fw / 2, fy + fh - 4, fw / 2, 22, 0, Math.PI, Math.PI * 2); ctx.fill();
  const r = seeded(101);
  for (let i = 0; i < 46; i++) {
    const ex = fx + 12 + r() * (fw - 24), ey = fy + fh - 8 - r() * 26;
    const pulse = 0.35 + 0.65 * Math.abs(Math.sin(t / 620 + i * 1.7));
    ctx.fillStyle = i % 3 ? `rgba(255,${110 + (r() * 70) | 0},40,${pulse})` : "rgba(40,34,32,0.9)";
    ctx.beginPath(); ctx.arc(ex, ey, 1.6 + r() * 3.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "#241a14"; ctx.lineCap = "round";
  for (const [lx, ly, ang] of [[fx + 34, fy + fh - 30, 0.22], [fx + fw - 36, fy + fh - 26, -0.18], [fx + fw / 2, fy + fh - 44, 0.05]]) {
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(ang);
    ctx.lineWidth = 15;
    ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(34, 0); ctx.stroke();
    ctx.strokeStyle = "rgba(255,140,60,0.5)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-26, -5); ctx.lineTo(20, -5); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  // The iron box sits in the ash: padlocked, or open and empty.
  const bx = fx + fw / 2 - 34, by = fy + fh - 66;
  ctx.fillStyle = "#2c3038";
  inkRect(ctx, bx, by, 68, 42); ctx.fill(); strokeInk(ctx, 3);
  ctx.fillStyle = "#3d434f";
  inkRect(ctx, bx - 3, by - (state.boxOpened ? 20 : 8), 74, 14); ctx.fill(); strokeInk(ctx, 2.5);
  ctx.strokeStyle = "rgba(200,215,240,0.3)"; ctx.lineWidth = 2;
  ctx.strokeRect(bx + 7, by + 7, 54, 28);
  if (!state.boxOpened) {
    ctx.beginPath(); ctx.arc(bx + 34, by + 22, 10, 0, Math.PI * 2);
    ctx.fillStyle = "#c9a24e"; ctx.fill(); strokeInk(ctx, 2.5);
    ctx.fillStyle = "#241a08";
    ctx.beginPath(); ctx.arc(bx + 34, by + 20, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(bx + 32.4, by + 20, 3.2, 7);
  } else {
    ctx.fillStyle = "#0d0f14";
    ctx.fillRect(bx + 8, by + 2, 52, 12);
  }
  // Hearth stone and the poker leaning by.
  ctx.fillStyle = "#3d3749";
  inkRect(ctx, x - 24, y + h, w + 48, 16); ctx.fill(); strokeInk(ctx, 2.5);
  ctx.strokeStyle = "#191c24"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x - 34, y + h + 12); ctx.lineTo(x - 12, y + 96); ctx.stroke();
  ctx.beginPath(); ctx.arc(x - 11, y + 90, 7, 0, Math.PI * 2);
  ctx.strokeStyle = "#8a6a34"; ctx.lineWidth = 4; ctx.stroke();
}

function drawCat(ctx, t) {
  const x = 1016, y = 540;
  const breathe = Math.sin(t / 900) * 1.6;
  const tail = Math.sin(t / 700) * 10;
  ctx.save();
  ctx.translate(x, y);
  // Tail curling round his paws, tip flicking with judgement.
  ctx.strokeStyle = "#17141f"; ctx.lineWidth = 13; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(26, -6);
  ctx.bezierCurveTo(58, 2, 44, 18, 6, 16);
  ctx.bezierCurveTo(-22, 15, -34 + tail * 0.4, 6, -26 + tail, -4);
  ctx.stroke();
  // Body: a loaf of darkness with a cream bib.
  ctx.beginPath();
  ctx.ellipse(0, -22 + breathe * 0.3, 40, 34 + breathe, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#1d1928"; ctx.fill(); strokeInk(ctx, 2.5);
  ctx.beginPath(); ctx.ellipse(0, -12, 17, 22, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#e6d9bd"; ctx.fill();
  // Head, ears, and eyes that have seen the crime.
  ctx.beginPath(); ctx.arc(0, -64 + breathe * 0.4, 27, 0, Math.PI * 2);
  ctx.fillStyle = "#211c30"; ctx.fill(); strokeInk(ctx, 2.5);
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 10, -84); ctx.lineTo(s * 26, -108); ctx.lineTo(s * 28, -76);
    ctx.closePath();
    ctx.fillStyle = "#211c30"; ctx.fill(); strokeInk(ctx, 2);
    ctx.beginPath();
    ctx.moveTo(s * 16, -84); ctx.lineTo(s * 24, -98); ctx.lineTo(s * 25, -80);
    ctx.closePath();
    ctx.fillStyle = "#b87a86"; ctx.fill();
  }
  const blink = (t % 4200) > 4040;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(s * 11, -66, 6.5, blink ? 1 : 7.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#e8b93e"; ctx.fill();
    if (!blink) {
      ctx.beginPath(); ctx.ellipse(s * 11, -66, 2, 6, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#14100a"; ctx.fill();
    }
  }
  ctx.fillStyle = "#b87a86";
  ctx.beginPath(); ctx.moveTo(-3.4, -54); ctx.lineTo(3.4, -54); ctx.lineTo(0, -50); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(240,235,220,0.75)"; ctx.lineWidth = 1.6;
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(s * 12, -54 + i * 3);
    ctx.quadraticCurveTo(s * 30, -56 + i * 4, s * 44, -52 + i * 5);
    ctx.stroke();
  }
  // Front paws, neatly together. He is not helping. He is supervising.
  ctx.fillStyle = "#1d1928";
  ctx.beginPath(); ctx.ellipse(-13, 12, 12, 7, 0, 0, Math.PI * 2); ctx.fill(); strokeInk(ctx, 2);
  ctx.beginPath(); ctx.ellipse(13, 12, 12, 7, 0, 0, Math.PI * 2); ctx.fill(); strokeInk(ctx, 2);
  ctx.restore();
}

function drawWren(ctx, state, t) {
  const { x, facing, moving, walkPhase } = state.wren;
  const feet = 566;
  const bob = moving ? Math.abs(Math.sin(walkPhase)) * 5 : Math.sin(t / 1100) * 1.4;
  const swing = moving ? Math.sin(walkPhase) * 16 : 0;
  ctx.save();
  ctx.translate(x, feet - bob);
  ctx.scale(facing, 1);
  // Shadow.
  ctx.beginPath(); ctx.ellipse(0, bob + 4, 46, 10, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(8,6,12,0.45)"; ctx.fill();
  // Legs and boots, mid-stride when walking.
  ctx.strokeStyle = "#2a2438"; ctx.lineWidth = 13; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-6, -86); ctx.lineTo(-8 + swing, -8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -86); ctx.lineTo(10 - swing, -8); ctx.stroke();
  ctx.fillStyle = "#17121e";
  ctx.beginPath(); ctx.ellipse(-4 + swing, -4, 15, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(14 - swing, -4, 15, 6, 0, 0, Math.PI * 2); ctx.fill();
  // The trench coat: belted, collar up against the rain she came through.
  const coat = ctx.createLinearGradient(0, -190, 0, -70);
  coat.addColorStop(0, "#7d6440"); coat.addColorStop(1, "#57422a");
  ctx.beginPath();
  ctx.moveTo(-26, -186);
  ctx.quadraticCurveTo(-40, -120, -34 - swing * 0.3, -72);
  ctx.quadraticCurveTo(0, -62, 36 + swing * 0.3, -74);
  ctx.quadraticCurveTo(38, -126, 26, -186);
  ctx.quadraticCurveTo(0, -198, -26, -186);
  ctx.closePath();
  ctx.fillStyle = coat; ctx.fill(); strokeInk(ctx, 3);
  grain(ctx, -36, -190, 72, 120, "#e8cf9f", 14, 113);
  ctx.fillStyle = "#3d2d1a";
  ctx.fillRect(-30, -122, 62, 11);
  ctx.strokeStyle = "#c9a24e"; ctx.lineWidth = 3;
  ctx.strokeRect(-7, -122, 15, 11);
  ctx.strokeStyle = "rgba(30,22,14,0.8)"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(2, -186); ctx.lineTo(2, -76); ctx.stroke();
  ctx.fillStyle = "#2e2114";
  for (const by of [-168, -148, -100, -84]) {
    ctx.beginPath(); ctx.arc(10, by, 3.2, 0, Math.PI * 2); ctx.fill();
  }
  // Arms: one swinging, one in the pocket where the notebook lives.
  ctx.strokeStyle = "#66502f"; ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(-24, -178);
  ctx.quadraticCurveTo(-42, -140, -30 - swing * 0.7, -104); ctx.stroke();
  ctx.beginPath(); ctx.arc(-30 - swing * 0.7, -100, 8, 0, Math.PI * 2);
  ctx.fillStyle = "#d9a97e"; ctx.fill(); strokeInk(ctx, 2);
  ctx.strokeStyle = "#66502f";
  ctx.beginPath(); ctx.moveTo(25, -178);
  ctx.quadraticCurveTo(42, -146, 26, -116); ctx.stroke();
  // Scarf, face in three-quarter view, and the hat.
  ctx.fillStyle = "#8c2f3d";
  ctx.beginPath();
  ctx.moveTo(-19, -196); ctx.quadraticCurveTo(0, -186, 20, -196);
  ctx.lineTo(17, -178); ctx.quadraticCurveTo(0, -170, -16, -178);
  ctx.closePath(); ctx.fill(); strokeInk(ctx, 2);
  ctx.beginPath();
  ctx.moveTo(14, -182); ctx.quadraticCurveTo(30, -150, 24, -126);
  ctx.lineTo(8, -130); ctx.quadraticCurveTo(12, -156, 6, -180);
  ctx.closePath(); ctx.fill(); strokeInk(ctx, 2);
  ctx.beginPath(); ctx.arc(2, -216, 24, 0, Math.PI * 2);
  ctx.fillStyle = "#e2b184"; ctx.fill(); strokeInk(ctx, 2.5);
  ctx.beginPath(); ctx.arc(-12, -226, 20, Math.PI * 0.7, Math.PI * 1.75);
  ctx.strokeStyle = "#4a2f1d"; ctx.lineWidth = 11; ctx.stroke(); // hair under the brim
  ctx.fillStyle = "#241d18";
  ctx.beginPath(); ctx.arc(12, -218, 3, 0, Math.PI * 2); ctx.fill(); // eye
  ctx.strokeStyle = "#4a2f1d"; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(5, -228); ctx.quadraticCurveTo(13, -231, 19, -227); ctx.stroke();
  ctx.strokeStyle = "#a85f43";
  ctx.beginPath(); ctx.moveTo(8, -202); ctx.quadraticCurveTo(15, -199, 21, -203); ctx.stroke();
  ctx.fillStyle = "rgba(214,120,90,0.4)";
  ctx.beginPath(); ctx.ellipse(17, -209, 6, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(0, -234); ctx.rotate(-0.06);
  ctx.beginPath(); ctx.ellipse(0, 0, 44, 10, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#3d2d1a"; ctx.fill(); strokeInk(ctx, 2.5);
  ctx.beginPath();
  ctx.moveTo(-26, 0); ctx.quadraticCurveTo(-24, -30, 0, -32);
  ctx.quadraticCurveTo(24, -30, 26, 0); ctx.closePath();
  ctx.fillStyle = "#4c3822"; ctx.fill(); strokeInk(ctx, 2.5);
  ctx.fillStyle = "#8c2f3d"; ctx.fillRect(-26, -11, 52, 8);
  ctx.restore();
  ctx.restore();
}

// Hotspot glints: a soft pulsing ring and a sparkle, brighter on hover, so
// the three usable things read as usable even in a still screenshot.
export function drawGlint(ctx, x, y, t, hovered, done) {
  const pulse = 0.5 + 0.5 * Math.sin(t / 480 + x);
  ctx.save();
  ctx.globalAlpha = done ? 0.25 : 0.45 + pulse * 0.4;
  ctx.strokeStyle = hovered ? "#ffe9b0" : "#f2cd7e";
  ctx.lineWidth = hovered ? 3.4 : 2.4;
  ctx.beginPath();
  ctx.arc(x, y, (hovered ? 17 : 13) + pulse * 3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = done ? 0.3 : 0.75;
  ctx.fillStyle = "#fff3cf";
  const s = hovered ? 9 : 6.5;
  ctx.beginPath();
  ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x, y, x + s, y);
  ctx.quadraticCurveTo(x, y, x, y + s); ctx.quadraticCurveTo(x, y, x - s, y);
  ctx.quadraticCurveTo(x, y, x, y - s);
  ctx.fill();
  ctx.restore();
}

export function drawScene(ctx, state, t) {
  drawWall(ctx);
  drawWindow(ctx, t);
  drawBookshelf(ctx);
  drawPainting(ctx, state);
  drawFireplace(ctx, state, t);
  drawFloor(ctx);
  drawDesk(ctx, state, t);
  drawCat(ctx, t);
  drawWren(ctx, state, t);
  // Vignette: the room falls away at the edges, the desk keeps the light.
  const v = ctx.createRadialGradient(640, 330, 340, 640, 360, 860);
  v.addColorStop(0, "rgba(6,8,16,0)");
  v.addColorStop(1, "rgba(6,8,16,0.52)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, 1280, 620);
}
