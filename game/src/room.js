// The single-frame room: a tide keeper's watch room at 3 a.m., storm outside,
// one iron door, three locks, and every clue in plain sight.
import { INK, DIM, BRASS, BRASS_HI, TEAL, RUST, rr, fillRR, strokeRR, text, circle, ring, line, drawSymbol } from './art.js';
import { SYMBOLS } from './art.js';

function stoneWall(g, t) {
  const grad = g.createLinearGradient(0, 0, 0, 560);
  grad.addColorStop(0, '#22303a');
  grad.addColorStop(0.6, '#1a2630');
  grad.addColorStop(1, '#141e26');
  g.fillStyle = grad;
  g.fillRect(0, 0, 1280, 562);
  // Stone courses with staggered joints.
  g.strokeStyle = 'rgba(0,0,0,0.35)';
  g.lineWidth = 2;
  for (let row = 0; row < 9; row++) {
    const y = 34 + row * 62;
    line(g, 0, y, 1280, y, 'rgba(0,0,0,0.32)', 2);
    const offset = row % 2 ? 70 : 0;
    for (let x = offset; x < 1280; x += 140) line(g, x, y - 62, x, y, 'rgba(0,0,0,0.25)', 2);
  }
  // Damp streaks and a salt tide-line low on the wall.
  for (let i = 0; i < 14; i++) {
    const x = (i * 173) % 1280;
    const grad2 = g.createLinearGradient(0, 60, 0, 420);
    grad2.addColorStop(0, 'rgba(70,110,110,0.16)');
    grad2.addColorStop(1, 'rgba(70,110,110,0)');
    g.fillStyle = grad2;
    g.fillRect(x, 60, 16 + (i % 3) * 8, 360);
  }
  g.fillStyle = 'rgba(190,205,190,0.10)';
  g.fillRect(0, 512, 1280, 10);
  text(g, 'high-water mark, the winter the harbour froze', 16, 502, 12, 'rgba(180,200,195,0.55)', 'left', 'italic');
  void t;
}

function floorBoards(g) {
  const grad = g.createLinearGradient(0, 562, 0, 648);
  grad.addColorStop(0, '#3a2c20');
  grad.addColorStop(1, '#241a12');
  g.fillStyle = grad;
  g.fillRect(0, 562, 1280, 86);
  for (let x = -80; x < 1360; x += 92) {
    line(g, x, 648, x + 44, 562, 'rgba(0,0,0,0.45)', 2);
  }
  line(g, 0, 562, 1280, 562, '#0d0a07', 4);
}

function stainedGlass(g, s, t) {
  const x = 336, y = 62, w = 196, h = 252;
  // Arched frame.
  g.beginPath();
  g.moveTo(x, y + h);
  g.lineTo(x, y + 78);
  g.quadraticCurveTo(x, y, x + w / 2, y);
  g.quadraticCurveTo(x + w, y, x + w, y + 78);
  g.lineTo(x + w, y + h);
  g.closePath();
  const sky = g.createLinearGradient(0, y, 0, y + h);
  if (s.flags.lampLit) { sky.addColorStop(0, '#274b63'); sky.addColorStop(1, '#17384a'); }
  else { sky.addColorStop(0, '#16242f'); sky.addColorStop(1, '#0f1a23'); }
  g.fillStyle = sky;
  g.fill();
  g.save();
  g.clip();
  // Storm sea and rain beyond the glass.
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    for (let px = 0; px <= w; px += 8) {
      const py = y + 196 + i * 14 + Math.sin(px * 0.05 + t * 0.0016 + i) * 5;
      if (px === 0) g.moveTo(x + px, py); else g.lineTo(x + px, py);
    }
    g.strokeStyle = `rgba(140,190,200,${0.5 - i * 0.08})`;
    g.lineWidth = 3;
    g.stroke();
  }
  g.strokeStyle = 'rgba(190,220,230,0.35)';
  g.lineWidth = 1.5;
  for (let i = 0; i < 26; i++) {
    const rx = x + ((i * 67 + t * 0.12) % w);
    const ry = y + ((i * 41 + t * 0.35) % h);
    line(g, rx, ry, rx - 5, ry + 13, 'rgba(190,220,230,0.35)', 1.5);
  }
  circle(g, x + 152, y + 52, 17, 'rgba(232,220,195,0.85)');
  circle(g, x + 144, y + 47, 15, 'rgba(22,40,54,0.9)');
  // Three symbol panes: WAVE · BELL · STAR, left to right.
  const panes = [
    { sym: 'wave', color: '#3f8f96' },
    { sym: 'bell', color: '#b57e2e' },
    { sym: 'star', color: '#7a4a72' },
  ];
  panes.forEach((pane, i) => {
    const px = x + 14 + i * 60;
    const py = y + 96;
    const glow = s.flags.lampLit ? 0.92 : 0.34;
    g.globalAlpha = glow;
    fillRR(g, px, py, 52, 76, 8, pane.color);
    g.globalAlpha = 1;
    strokeRR(g, px, py, 52, 76, 8, '#0c1218', 4);
    drawSymbol(g, pane.sym, px + 26, py + 34, 30, s.flags.lampLit ? '#f6ead0' : 'rgba(220,210,190,0.45)');
    if (s.flags.lampLit) text(g, pane.sym.toUpperCase(), px + 26, py + 64, 10, '#f6ead0', 'center', '700');
  });
  g.restore();
  g.beginPath();
  g.moveTo(x, y + h);
  g.lineTo(x, y + 78);
  g.quadraticCurveTo(x, y, x + w / 2, y);
  g.quadraticCurveTo(x + w, y, x + w, y + 78);
  g.lineTo(x + w, y + h);
  g.strokeStyle = '#0b0f14';
  g.lineWidth = 10;
  g.stroke();
  line(g, x - 8, y + h + 4, x + w + 8, y + h + 4, '#2c2118', 8);
  if (s.flags.lampLit) text(g, 'the glass, lit from inside', x + w / 2, y + h + 22, 13, 'rgba(240,196,106,0.8)', 'center', 'italic');
}

function shelfAndBells(g) {
  fillRR(g, 128, 238, 200, 12, 3, '#4a3524');
  fillRR(g, 128, 164, 200, 10, 3, '#4a3524');
  const bookColors = ['#6e3b2e', '#2e5a5e', '#71582a', '#4a3a5e', '#5e2e3a', '#33523a'];
  bookColors.forEach((c, i) => {
    const bw = 20 + (i % 3) * 5;
    fillRR(g, 138 + i * 27, 196 - (i % 2) * 8, bw, 42 + (i % 2) * 8, 2, c);
    line(g, 142 + i * 27, 206, 142 + i * 27 + bw - 8, 206, 'rgba(240,220,180,0.5)', 2);
  });
  // Three harbour bells of decreasing size, engraved I, II, III.
  [0, 1, 2].forEach((i) => {
    const bx = 168 + i * 56;
    const bs = 30 - i * 5;
    drawSymbol(g, 'bell', bx, 140, bs, i === 1 ? BRASS_HI : BRASS);
    text(g, ['I', 'II', 'III'][i], bx, 162, 11, DIM, 'center', '700');
  });
  text(g, 'bells for the three watches', 228, 266, 12, 'rgba(157,176,184,0.75)', 'center', 'italic');
}

function coat(g, s) {
  line(g, 76, 232, 76, 252, '#11161c', 6);
  circle(g, 76, 230, 7, BRASS);
  g.beginPath();
  g.moveTo(52, 256);
  g.quadraticCurveTo(76, 242, 100, 256);
  g.lineTo(108, 452);
  g.quadraticCurveTo(76, 468, 44, 452);
  g.closePath();
  g.fillStyle = '#31454a';
  g.fill();
  g.strokeStyle = 'rgba(0,0,0,0.5)';
  g.lineWidth = 3;
  g.stroke();
  line(g, 76, 262, 76, 452, 'rgba(0,0,0,0.4)', 3);
  [300, 340, 380].forEach((y) => circle(g, 84, y, 4, BRASS));
  // The pocket, and the glint if unsearched and the lamp is lit.
  strokeRR(g, 52, 392, 40, 34, 4, 'rgba(0,0,0,0.55)', 3);
  if (!s.flags.coatSearched && s.flags.lampLit) {
    circle(g, 84, 398, 4, BRASS_HI);
    text(g, '✦', 96, 388, 16, BRASS_HI, 'center', '700');
  }
  if (s.flags.coatSearched) text(g, 'pocket empty', 76, 486, 12, DIM, 'center', 'italic');
}

function deskAndLamp(g, s, t) {
  // Desk body and top.
  fillRR(g, 120, 424, 322, 136, 6, '#43301f');
  fillRR(g, 112, 410, 338, 20, 5, '#5a4028');
  line(g, 112, 430, 450, 430, 'rgba(0,0,0,0.5)', 3);
  // Papers, inkwell, a chart-weight shell.
  fillRR(g, 150, 388, 92, 26, 2, '#d9c9a3');
  fillRR(g, 160, 382, 92, 26, 2, '#e6d7b4');
  for (let i = 0; i < 3; i++) line(g, 170, 390 + i * 6, 238, 390 + i * 6, '#9a8660', 2);
  circle(g, 272, 402, 10, '#1c2733');
  circle(g, 272, 399, 5, '#0a0e14');
  g.beginPath();
  g.arc(312, 404, 14, Math.PI, 0);
  g.fillStyle = '#cbb59a';
  g.fill();
  for (let i = -2; i <= 2; i++) line(g, 312, 404, 312 + i * 6, 392, '#a68f70', 2);
  // Drawer: locked, or open with its contents shown.
  if (s.flags.drawerOpen) {
    fillRR(g, 140, 452, 196, 62, 5, '#2c1e12');
    fillRR(g, 148, 458, 180, 48, 4, '#1d130b');
    if (!s.flags.logTaken) {
      fillRR(g, 166, 466, 74, 34, 2, '#e3d3ac');
      for (let i = 0; i < 3; i++) line(g, 174, 474 + i * 8, 230, 474 + i * 8, '#8a7648', 2);
    }
    text(g, 'drawer open', 238, 530, 12, DIM, 'center', 'italic');
  } else {
    fillRR(g, 140, 452, 196, 62, 5, '#4e3823');
    strokeRR(g, 148, 458, 180, 50, 4, 'rgba(0,0,0,0.45)', 3);
    circle(g, 238, 483, 11, BRASS);
    circle(g, 238, 480, 4, '#14100a');
    fillRR(g, 236, 482, 4, 8, 2, '#14100a');
    text(g, 'locked drawer', 238, 530, 12, DIM, 'center', 'italic');
  }
  // Cupboard door on the right of the desk.
  strokeRR(g, 352, 452, 76, 96, 5, 'rgba(0,0,0,0.45)', 3);
  circle(g, 362, 500, 5, BRASS);
  // Oil lamp with a living flame.
  const lx = 392, ly = 410;
  fillRR(g, lx - 24, ly - 12, 48, 12, 4, '#6e5326');
  g.beginPath();
  g.moveTo(lx - 13, ly - 12);
  g.quadraticCurveTo(lx - 17, ly - 52, lx, ly - 78);
  g.quadraticCurveTo(lx + 17, ly - 52, lx + 13, ly - 12);
  g.closePath();
  g.fillStyle = s.flags.lampLit ? 'rgba(255,214,140,0.28)' : 'rgba(160,180,190,0.14)';
  g.fill();
  g.strokeStyle = 'rgba(220,200,160,0.6)';
  g.lineWidth = 2;
  g.stroke();
  if (s.flags.lampLit) {
    const flicker = Math.sin(t * 0.012) * 2 + Math.sin(t * 0.031) * 1.4;
    g.beginPath();
    g.moveTo(lx, ly - 62 + flicker);
    g.quadraticCurveTo(lx + 8, ly - 40, lx, ly - 24);
    g.quadraticCurveTo(lx - 8, ly - 40, lx, ly - 62 + flicker);
    g.fillStyle = '#ffb347';
    g.fill();
    circle(g, lx, ly - 34, 5, '#ffe9b0');
    const halo = g.createRadialGradient(lx, ly - 44, 8, lx, ly - 44, 330);
    halo.addColorStop(0, 'rgba(255,180,80,0.30)');
    halo.addColorStop(1, 'rgba(255,180,80,0)');
    g.fillStyle = halo;
    g.fillRect(lx - 340, ly - 380, 680, 680);
  } else {
    text(g, 'dark', lx, ly - 44, 12, DIM, 'center', 'italic');
  }
}

function stove(g, s, t) {
  fillRR(g, 470, 452, 84, 108, 10, '#232a31');
  strokeRR(g, 470, 452, 84, 108, 10, '#0d1116', 3);
  fillRR(g, 492, 396, 40, 58, 6, '#1a2129');
  circle(g, 512, 500, 27, '#141a20');
  ring(g, 512, 500, 27, '#39434d', 4);
  const ember = 0.35 + 0.2 * Math.sin(t * 0.004);
  circle(g, 512, 500, 13, `rgba(230,110,50,${ember})`);
  circle(g, 512, 500, 6, `rgba(255,180,90,${ember + 0.15})`);
  fillRR(g, 462, 440, 100, 14, 5, '#2e3741');
  if (!s.flags.matchesTaken) {
    fillRR(g, 486, 420, 52, 20, 3, '#7a3b26');
    fillRR(g, 486, 427, 52, 6, 2, BRASS);
    text(g, 'matches', 512, 408, 12, BRASS_HI, 'center', '700');
  }
  // Kettle.
  g.beginPath();
  g.arc(512, 440, 1, 0, 0);
  fillRR(g, 540, 416, 30, 26, 8, '#3d4a54');
  line(g, 546, 416, 555, 404, '#3d4a54', 5);
}

export function drawTideGraph(g, x, y, w, h, detailed = false) {
  fillRR(g, x, y, w, h, 4, '#e0d0a8');
  strokeRR(g, x, y, w, h, 4, '#8a7648', 3);
  text(g, 'TIDE TABLE', x + w / 2, y + 18, detailed ? 20 : 14, '#4a3a20', 'center', '700');
  text(g, 'the four marks, in time order', x + w / 2, y + (detailed ? 42 : 34), detailed ? 14 : 10, '#7a6238', 'center', 'italic');
  const gx = x + 32, gy = y + (detailed ? 62 : 48), gw = w - 64, gh = h - (detailed ? 92 : 68);
  for (let i = 0; i <= 4; i++) {
    const yy = gy + gh - (i / 4) * gh;
    line(g, gx, yy, gx + gw, yy, 'rgba(120,100,60,0.35)', 1);
  }
  const marks = [4, 1, 9, 3];
  const pts = marks.map((m, i) => [gx + (i / 3) * gw, gy + gh - (m / 10) * gh]);
  g.beginPath();
  g.moveTo(gx, gy + gh * 0.55);
  pts.forEach(([px, py], i) => {
    const cx = px - gw / 7;
    g.quadraticCurveTo(cx, py - (i % 2 ? -16 : 16), px, py);
  });
  g.quadraticCurveTo(gx + gw, gy + gh * 0.4, gx + gw, gy + gh * 0.62);
  g.strokeStyle = TEAL;
  g.lineWidth = detailed ? 4 : 3;
  g.stroke();
  pts.forEach(([px, py], i) => {
    circle(g, px, py, detailed ? 9 : 6, RUST);
    circle(g, px, py, detailed ? 4 : 2.5, '#f6ead0');
    text(g, String(marks[i]), px, py - (detailed ? 22 : 15), detailed ? 22 : 15, RUST, 'center', '800');
    line(g, px, py, px, gy + gh, 'rgba(163,74,46,0.45)', 1.5);
  });
  ['1st bell', '2nd', '3rd', '4th'].forEach((label, i) => {
    text(g, label, gx + (i / 3) * gw, gy + gh + (detailed ? 16 : 11), detailed ? 12 : 9, '#7a6238', 'center', '600');
  });
}

function chartAndGauge(g, s, t) {
  drawTideGraph(g, 556, 96, 178, 206, false);
  circle(g, 566, 106, 4, '#5a4a2e');
  circle(g, 724, 106, 4, '#5a4a2e');
  // Brass tide gauge, needle trembling at the third mark.
  circle(g, 626, 372, 44, '#2a343d');
  ring(g, 626, 372, 44, BRASS, 5);
  circle(g, 626, 372, 36, '#e0d0a8');
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
    line(g, 626 + Math.cos(a) * 28, 372 + Math.sin(a) * 28, 626 + Math.cos(a) * 34, 372 + Math.sin(a) * 34, '#4a3a20', 2);
  }
  const needleA = Math.PI * 0.75 + (3.1 / 10) * Math.PI * 1.5 + Math.sin(t * 0.002) * 0.02;
  line(g, 626, 372, 626 + Math.cos(needleA) * 30, 372 + Math.sin(needleA) * 30, RUST, 4);
  circle(g, 626, 372, 6, BRASS);
  text(g, 'TIDE', 626, 398, 11, '#4a3a20', 'center', '700');
  void s;
}

function safe(g, s) {
  fillRR(g, 600, 430, 150, 130, 10, '#26313a');
  strokeRR(g, 600, 430, 150, 130, 10, '#0d1218', 4);
  if (s.flags.safeOpen) {
    fillRR(g, 614, 444, 122, 102, 8, '#10161d');
    if (!s.inventory.includes('ironKey') && !s.flags.keyUsed) {
      drawSymbol(g, 'key', 675, 486, 44, '#cfd8dd');
      text(g, 'iron key', 675, 522, 13, BRASS_HI, 'center', '700');
    } else {
      text(g, 'empty, but for a note:', 675, 478, 12, DIM, 'center', 'italic');
      text(g, '“all three must agree”', 675, 500, 13, INK, 'center', 'italic');
    }
    // Swung door edge.
    fillRR(g, 736, 438, 16, 114, 5, '#33414d');
  } else {
    strokeRR(g, 614, 444, 122, 102, 8, 'rgba(201,151,63,0.55)', 3);
    // Keypad grid on the safe face.
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        fillRR(g, 640 + c * 26, 466 + r * 24, 20, 18, 4, '#39434d');
        text(g, String(r * 3 + c + 1), 650 + c * 26, 475 + r * 24, 11, INK, 'center', '700');
      }
    }
    fillRR(g, 640, 448, 72, 13, 3, '#0d2a24');
    text(g, '• • • •', 676, 455, 11, '#7fe0b0', 'center', '700');
    text(g, 'KEYPAD SAFE', 675, 552, 12, BRASS_HI, 'center', '700');
  }
}

function clock(g, t) {
  fillRR(g, 752, 84, 86, 300, 8, '#3a2a1a');
  strokeRR(g, 752, 84, 86, 300, 8, '#1c130b', 4);
  circle(g, 795, 140, 36, '#e0d0a8');
  ring(g, 795, 140, 36, BRASS, 5);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(g, 795 + Math.sin(a) * 29, 140 - Math.cos(a) * 29, i % 3 === 0 ? 3 : 1.6, '#4a3a20');
  }
  // Stopped at 11:58 — two minutes to the tide bell, forever.
  const hourA = ((11 + 58 / 60) / 12) * Math.PI * 2;
  const minA = (58 / 60) * Math.PI * 2;
  line(g, 795, 140, 795 + Math.sin(hourA) * 18, 140 - Math.cos(hourA) * 18, '#2a2015', 5);
  line(g, 795, 140, 795 + Math.sin(minA) * 27, 140 - Math.cos(minA) * 27, '#2a2015', 3);
  circle(g, 795, 140, 4, BRASS);
  strokeRR(g, 772, 196, 46, 150, 20, 'rgba(220,200,160,0.35)', 2);
  const sway = Math.sin(t * 0.0011) * 3;
  line(g, 795, 200, 795 + sway, 300, BRASS, 3);
  circle(g, 795 + sway, 312, 15, BRASS);
  text(g, 'stopped 11:58', 795, 402, 12, DIM, 'center', 'italic');
}

function rugAndGrate(g, s) {
  const x = 380, y = 570, w = 470, h = 68;
  fillRR(g, x, y, w, h, 6, '#5e2e3a');
  strokeRR(g, x + 8, y + 8, w - 16, h - 16, 5, '#c9973f', 2);
  for (let i = 0; i < 9; i++) {
    const dx = x + 44 + i * 48;
    g.beginPath();
    g.moveTo(dx, y + 16);
    g.lineTo(dx + 16, y + h / 2);
    g.lineTo(dx, y + h - 16);
    g.lineTo(dx - 16, y + h / 2);
    g.closePath();
    g.strokeStyle = 'rgba(232,220,195,0.5)';
    g.lineWidth = 2;
    g.stroke();
  }
  if (s.flags.rugMoved) {
    // Curled-back corner revealing the screwed grate (or the open hole).
    g.beginPath();
    g.moveTo(x + w - 150, y);
    g.lineTo(x + w, y);
    g.lineTo(x + w, y + h);
    g.lineTo(x + w - 96, y + h);
    g.quadraticCurveTo(x + w - 130, y + h / 2, x + w - 150, y);
    g.closePath();
    g.fillStyle = '#17110c';
    g.fill();
    if (s.flags.grateOpen) {
      fillRR(g, x + w - 138, y + 8, 118, h - 16, 6, '#06090c');
      if (!s.inventory.includes('crank') && !s.flags.crankInstalled) {
        text(g, 'crank handle', x + w - 79, y + h / 2 - 8, 13, BRASS_HI, 'center', '700');
        line(g, x + w - 108, y + h / 2 + 12, x + w - 58, y + h / 2 + 12, '#b9c4c9', 6);
        ring(g, x + w - 112, y + h / 2 + 12, 8, '#b9c4c9', 4);
      } else {
        text(g, 'empty dark', x + w - 79, y + h / 2, 12, DIM, 'center', 'italic');
      }
    } else {
      fillRR(g, x + w - 138, y + 8, 118, h - 16, 6, '#2c343c');
      for (let i = 0; i < 5; i++) line(g, x + w - 128 + i * 24, y + 12, x + w - 128 + i * 24, y + h - 12, '#12181f', 7);
      [[x + w - 130, y + 14], [x + w - 28, y + 14], [x + w - 130, y + h - 14], [x + w - 28, y + h - 14]].forEach(([sx, sy]) => {
        circle(g, sx, sy, 5, '#8d9aa3');
        line(g, sx - 3, sy, sx + 3, sy, '#2c343c', 2);
      });
      text(g, 'screwed grate', x + w - 79, y - 8, 12, BRASS_HI, 'center', '700');
    }
  } else {
    // The corner that does not lie flat.
    g.beginPath();
    g.moveTo(x + w - 44, y + h);
    g.lineTo(x + w, y + h);
    g.lineTo(x + w, y + h - 30);
    g.quadraticCurveTo(x + w - 30, y + h - 8, x + w - 44, y + h);
    g.fillStyle = '#7a4250';
    g.fill();
  }
}

function ironDoor(g, s, t) {
  const x = 872, y = 104, w = 222, h = 456;
  // Stone arch.
  g.beginPath();
  g.moveTo(x - 18, y + h);
  g.lineTo(x - 18, y + 90);
  g.quadraticCurveTo(x - 18, y - 26, x + w / 2, y - 26);
  g.quadraticCurveTo(x + w + 18, y - 26, x + w + 18, y + 90);
  g.lineTo(x + w + 18, y + h);
  g.lineTo(x + w, y + h);
  g.lineTo(x + w, y + 90);
  g.quadraticCurveTo(x + w, y, x + w / 2, y);
  g.quadraticCurveTo(x, y, x, y + 90);
  g.lineTo(x, y + h);
  g.closePath();
  g.fillStyle = '#2b3944';
  g.fill();
  if (s.flags.escaped) {
    const dawn = g.createLinearGradient(0, y, 0, y + h);
    dawn.addColorStop(0, '#f2c184');
    dawn.addColorStop(0.55, '#e8906a');
    dawn.addColorStop(1, '#2e6f73');
    g.beginPath();
    g.moveTo(x, y + h);
    g.lineTo(x, y + 90);
    g.quadraticCurveTo(x, y, x + w / 2, y);
    g.quadraticCurveTo(x + w, y, x + w, y + 90);
    g.lineTo(x + w, y + h);
    g.closePath();
    g.fillStyle = dawn;
    g.fill();
    circle(g, x + w / 2, y + 210, 34, '#fff0c8');
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      for (let px = 0; px <= w; px += 8) {
        const py = y + 300 + i * 24 + Math.sin(px * 0.05 + t * 0.002 + i) * 4;
        if (px === 0) g.moveTo(x + px, py); else g.lineTo(x + px, py);
      }
      g.strokeStyle = 'rgba(255,240,200,0.65)';
      g.lineWidth = 3;
      g.stroke();
    }
    // The door itself, swung wide to the left.
    fillRR(g, x - 64, y + 60, 58, h - 60, 8, '#22303a');
    strokeRR(g, x - 64, y + 60, 58, h - 60, 8, BRASS, 3);
    return;
  }
  // Door leaf with riveted bands.
  g.beginPath();
  g.moveTo(x, y + h);
  g.lineTo(x, y + 90);
  g.quadraticCurveTo(x, y, x + w / 2, y);
  g.quadraticCurveTo(x + w, y, x + w, y + 90);
  g.lineTo(x + w, y + h);
  g.closePath();
  const leaf = g.createLinearGradient(x, 0, x + w, 0);
  leaf.addColorStop(0, '#2e4149');
  leaf.addColorStop(0.5, '#38505a');
  leaf.addColorStop(1, '#27363f');
  g.fillStyle = leaf;
  g.fill();
  g.save();
  g.clip();
  [y + 130, y + 262, y + 394].forEach((by) => {
    g.fillStyle = '#1d2a32';
    g.fillRect(x, by, w, 26);
    for (let i = 0; i < 6; i++) circle(g, x + 22 + i * 37, by + 13, 5, '#57666f');
  });
  for (let i = 0; i < 4; i++) line(g, x + 44 + i * 45, y + 40, x + 44 + i * 45, y + h, 'rgba(0,0,0,0.3)', 3);
  g.restore();
  // Porthole with storm light.
  circle(g, x + w / 2, y + 62, 27, '#12222e');
  ring(g, x + w / 2, y + 62, 27, BRASS, 6);
  drawSymbol(g, 'wave', x + w / 2, y + 62, 24, 'rgba(150,200,205,0.8)');
  // Lock 2: the three-ring symbol dial.
  fillRR(g, 918, 168, 132, 62, 10, '#1d2a32');
  strokeRR(g, 918, 168, 132, 62, 10, s.flags.dialSet ? '#7fe0b0' : BRASS, 3);
  s.dial.forEach((idx, i) => {
    const cx = 944 + i * 40;
    circle(g, cx, 194, 17, '#0f181f');
    ring(g, cx, 194, 17, s.flags.dialSet ? '#7fe0b0' : BRASS, 3);
    drawSymbol(g, SYMBOLS[idx], cx, 194, 17, s.flags.dialSet ? '#b8f4cf' : BRASS_HI);
  });
  text(g, s.flags.dialSet ? 'DIAL ✓' : 'SYMBOL DIAL', 984, 220, 11, s.flags.dialSet ? '#7fe0b0' : BRASS_HI, 'center', '700');
  // Lock 3: keyhole plate.
  fillRR(g, 888, 330, 62, 92, 10, '#1d2a32');
  strokeRR(g, 888, 330, 62, 92, 10, s.flags.keyUsed ? '#7fe0b0' : BRASS, 3);
  if (s.flags.keyUsed) {
    drawSymbol(g, 'key', 919, 366, 30, '#b8f4cf');
    text(g, 'KEY ✓', 919, 404, 11, '#7fe0b0', 'center', '700');
  } else {
    circle(g, 919, 360, 10, '#05090d');
    fillRR(g, 915, 366, 8, 20, 3, '#05090d');
    text(g, 'IRON KEY', 919, 404, 11, BRASS_HI, 'center', '700');
  }
  // The great wheel, and its crank when fitted.
  const wx = 1002, wy = 370;
  ring(g, wx, wy, 46, '#57666f', 9);
  ring(g, wx, wy, 46, 'rgba(240,196,106,0.35)', 2);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 4 + 0.4;
    line(g, wx - Math.cos(a) * 46, wy - Math.sin(a) * 46, wx + Math.cos(a) * 46, wy + Math.sin(a) * 46, '#57666f', 7);
  }
  circle(g, wx, wy, 13, BRASS);
  if (s.flags.crankInstalled) {
    line(g, wx, wy, wx + 34, wy - 34, '#b9c4c9', 8);
    line(g, wx + 34, wy - 34, wx + 58, wy - 34, '#8a5a33', 12);
    text(g, 'TURN THE WHEEL', wx, wy + 70, 12, '#7fe0b0', 'center', '700');
  } else {
    circle(g, wx, wy, 6, '#14100a');
    text(g, 'wheel — no handle', wx, wy + 70, 12, DIM, 'center', 'italic');
  }
  text(g, 'THE TIDE DOOR', x + w / 2, y + h - 22, 14, 'rgba(232,220,195,0.75)', 'center', '700');
}

function fernAndCrates(g) {
  fillRR(g, 1146, 508, 58, 52, 6, '#6e3b2e');
  fillRR(g, 1140, 500, 70, 14, 4, '#7d4636');
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.32;
    const ex = 1175 + Math.cos(a) * (64 + (i % 3) * 16);
    const ey = 500 + Math.sin(a) * (64 + (i % 3) * 16);
    g.beginPath();
    g.moveTo(1175, 502);
    g.quadraticCurveTo(1175 + Math.cos(a) * 40, 502 + Math.sin(a) * 52, ex, ey + 22);
    g.strokeStyle = i % 2 ? '#3f7a52' : '#2e5e40';
    g.lineWidth = 5;
    g.stroke();
  }
  fillRR(g, 1116, 492, 52, 68, 4, '#4a3524');
  strokeRR(g, 1116, 492, 52, 68, 4, '#2c1e12', 3);
  line(g, 1116, 492, 1168, 560, '#2c1e12', 3);
  line(g, 1168, 492, 1116, 560, '#2c1e12', 3);
  text(g, 'lamp oil', 1142, 482, 11, DIM, 'center', 'italic');
}

export function drawRoom(g, s, t) {
  stoneWall(g, t);
  floorBoards(g);
  stainedGlass(g, s, t);
  shelfAndBells(g);
  coat(g, s);
  chartAndGauge(g, s, t);
  clock(g, t);
  deskAndLamp(g, s, t);
  stove(g, s, t);
  safe(g, s);
  rugAndGrate(g, s);
  fernAndCrates(g);
  ironDoor(g, s, t);
  // Dust motes in the lamp light, or cold gloom without it.
  if (s.flags.lampLit) {
    for (let i = 0; i < 36; i++) {
      const mx = 120 + ((i * 131 + t * 0.008 * (1 + (i % 3))) % 900);
      const my = 90 + ((i * 89 + Math.sin(t * 0.001 + i) * 14) % 440);
      circle(g, mx, my, 1.6, 'rgba(255,220,160,0.35)');
    }
  } else {
    const gloom = g.createRadialGradient(640, 320, 200, 640, 320, 820);
    gloom.addColorStop(0, 'rgba(4,8,14,0.08)');
    gloom.addColorStop(1, 'rgba(4,8,14,0.55)');
    g.fillStyle = gloom;
    g.fillRect(0, 0, 1280, 648);
  }
  // Vignette.
  const vig = g.createRadialGradient(640, 330, 420, 640, 330, 900);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.42)');
  g.fillStyle = vig;
  g.fillRect(0, 0, 1280, 648);
}
