// Close-up panels: tide chart, keeper's log, keypad, symbol dial, title and dawn.
import { INK, DIM, BRASS, BRASS_HI, TEAL, RUST, fillRR, strokeRR, text, wrapText, circle, ring, line, drawSymbol, SYMBOLS } from './art.js';
import { drawTideGraph } from './room.js';
import { dialSymbols, DIAL_TARGET } from './puzzles.js';

function panelShell(g, x, y, w, h, title) {
  g.fillStyle = 'rgba(4,8,14,0.62)';
  g.fillRect(0, 0, 1280, 648);
  fillRR(g, x, y, w, h, 16, '#16212b');
  strokeRR(g, x, y, w, h, 16, BRASS, 3);
  text(g, title, x + w / 2, y + 34, 24, BRASS_HI, 'center', '700');
  fillRR(g, x + w - 52, y + 14, 38, 38, 9, '#26313a');
  text(g, '✕', x + w - 33, y + 34, 19, INK, 'center', '700');
  text(g, 'Esc or ✕ to step back', x + w / 2, y + h - 20, 13, DIM, 'center', 'italic');
  return { closeX: x + w - 52, closeY: y + 14, closeW: 38, closeH: 38 };
}

export function drawChartPanel(g, s) {
  const shell = panelShell(g, 300, 66, 680, 516, 'The Tide Chart — clue in plain sight');
  drawTideGraph(g, 372, 122, 536, 330, true);
  wrapText(g, 'Four red marks, read in time order. The keeper trusted this chart over the clock — and the safe, the log says, was set by low water.', 640, 478, 560, 17, 24, INK, 'center');
  void s;
  return shell;
}

export function drawLogPanel(g, s) {
  const shell = panelShell(g, 330, 76, 620, 496, 'A Page from the Keeper\'s Log');
  fillRR(g, 386, 128, 508, 356, 6, '#e3d3ac');
  strokeRR(g, 386, 128, 508, 356, 6, '#8a7648', 3);
  const lines = [
    '“Third watch. Storm took the outer stair,',
    'so I have sealed myself in with the tide door.',
    '',
    'The safe keeps the iron key. Its number is',
    'written by low water — read the tide chart\'s',
    'four red marks in time order, never the clock.',
    '',
    'The dial wants the window\'s three signs,',
    'but read the glass as the sea reads it:',
    'backwards.',
    '',
    'And mind the rug. I screwed the spare crank',
    'under the grate, against just such a night.”',
  ];
  lines.forEach((l, i) => text(g, l, 424, 162 + i * 25, 18, '#43331c', 'left', 'italic'));
  text(g, '— E. Marrow, keeper', 820, 462, 16, '#7a6238', 'right', 'italic');
  void s;
  return shell;
}

export const KEYPAD_BUTTONS = [];
export function drawKeypadPanel(g, s, t) {
  const shell = panelShell(g, 250, 66, 780, 516, 'Lock 1 — The Keypad Safe');
  // The clue rides along: the chart, small, beside the keys.
  drawTideGraph(g, 292, 128, 300, 300, false);
  text(g, 'the clue, in plain sight', 442, 452, 14, DIM, 'center', 'italic');
  const shake = performance.now() - s.keypadShakeAt < 420 ? Math.sin(t * 0.09) * 7 : 0;
  const bx = 648 + shake;
  fillRR(g, bx, 122, 300, 62, 10, '#0d2a24');
  strokeRR(g, bx, 122, 300, 62, 10, '#2e6f5e', 3);
  const shown = (s.keypadEntry + '····').slice(0, 4).split('').join('  ');
  text(g, s.flags.safeOpen ? 'O P E N' : shown, bx + 150, 154, 34, '#7fe0b0', 'center', '800', 'ui-monospace, Menlo, monospace');
  KEYPAD_BUTTONS.length = 0;
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⏎'];
  keys.forEach((key, i) => {
    const kx = bx + (i % 3) * 104;
    const ky = 202 + Math.floor(i / 3) * 78;
    const isEnter = key === '⏎';
    fillRR(g, kx, ky, 92, 66, 12, isEnter ? TEAL : '#26313a');
    strokeRR(g, kx, ky, 92, 66, 12, isEnter ? '#7fe0b0' : 'rgba(201,151,63,0.6)', 2);
    text(g, key, kx + 46, ky + 34, 28, INK, 'center', '800');
    KEYPAD_BUTTONS.push({ key, x: kx, y: ky, w: 92, h: 66 });
  });
  text(g, 'four digits · keyboard works too', bx + 150, 532, 14, DIM, 'center', 'italic');
  return shell;
}

export const DIAL_BUTTONS = [];
export function drawDialPanel(g, s) {
  const shell = panelShell(g, 270, 76, 740, 496, 'Lock 2 — The Symbol Dial');
  wrapText(g, s.inventory.includes('log') || s.flags.logTaken
    ? 'The window shows WAVE · BELL · STAR. The log: “read the glass as the sea reads it — backwards.”'
    : 'Three rings, five signs each. Somewhere in this room, the order is written in plain sight.', 640, 148, 620, 17, 23, INK, 'center');
  DIAL_BUTTONS.length = 0;
  s.dial.forEach((idx, i) => {
    const cx = 452 + i * 188;
    const cy = 300;
    // Up / down chevrons.
    fillRR(g, cx - 34, cy - 128, 68, 40, 10, '#26313a');
    text(g, '▲', cx, cy - 107, 20, BRASS_HI, 'center', '800');
    fillRR(g, cx - 34, cy + 88, 68, 40, 10, '#26313a');
    text(g, '▼', cx, cy + 109, 20, BRASS_HI, 'center', '800');
    DIAL_BUTTONS.push({ ring: i, dir: 1, x: cx - 34, y: cy - 128, w: 68, h: 40 });
    DIAL_BUTTONS.push({ ring: i, dir: -1, x: cx - 34, y: cy + 88, w: 68, h: 40 });
    DIAL_BUTTONS.push({ ring: i, dir: 1, x: cx - 74, y: cy - 74, w: 148, h: 148 });
    circle(g, cx, cy, 74, '#0f181f');
    ring(g, cx, cy, 74, s.flags.dialSet ? '#7fe0b0' : BRASS, 6);
    ring(g, cx, cy, 58, 'rgba(201,151,63,0.35)', 2);
    // Neighbour signs peeking at the ring's edge.
    drawSymbol(g, SYMBOLS[(idx + 1) % SYMBOLS.length], cx, cy - 52, 15, 'rgba(157,176,184,0.55)');
    drawSymbol(g, SYMBOLS[(idx + SYMBOLS.length - 1) % SYMBOLS.length], cx, cy + 52, 15, 'rgba(157,176,184,0.55)');
    drawSymbol(g, SYMBOLS[idx], cx, cy, 46, s.flags.dialSet ? '#b8f4cf' : BRASS_HI);
    text(g, SYMBOLS[idx].toUpperCase(), cx, cy + 150, 16, s.flags.dialSet ? '#7fe0b0' : INK, 'center', '800');
  });
  text(g, s.flags.dialSet
    ? `✓ ${dialSymbols(s).join(' · ').toUpperCase()} — the rings bite and hold. Lock 2 is open.`
    : 'click a ring or its chevrons · ← → choose, ↑ ↓ turn', 640, 528, 16, s.flags.dialSet ? '#7fe0b0' : DIM, 'center', 'italic');
  void DIAL_TARGET;
  return shell;
}

export function drawExaminePanel(g, s) {
  const shell = panelShell(g, 340, 150, 600, 330, s.examine?.title || 'Examine');
  if (s.examine) wrapText(g, s.examine.body, 640, 250, 500, 19, 28, INK, 'center');
  return shell;
}

export function drawHelpPanel(g) {
  const shell = panelShell(g, 320, 96, 640, 456, 'How to Escape');
  const rows = [
    'Click objects in the room to examine and use them.',
    'Found items go to the inventory bar below.',
    'Click an item to select it, then click where it belongs —',
    'or simply click the lock; the keeper\'s hands know.',
    '',
    'Three locks guard the tide door: the keypad safe,',
    'the symbol dial, and the iron key. A fourth thing,',
    'the wheel, wants its crank.',
    '',
    'Keys: 1–6 select item · H hint (once stalled) ·',
    'Esc step back · M sound · R restart.',
    '',
    'Every clue is in plain sight. Nothing needs guessing,',
    'and nothing can be lost or broken.',
  ];
  rows.forEach((l, i) => text(g, l, 640, 168 + i * 26, 17, INK, 'center', '600'));
  return shell;
}

export function drawTitle(g, s, t) {
  g.fillStyle = 'rgba(4,8,14,0.45)';
  g.fillRect(0, 0, 1280, 648);
  fillRR(g, 290, 96, 700, 440, 20, 'rgba(16,25,34,0.94)');
  strokeRR(g, 290, 96, 700, 440, 20, BRASS, 3);
  drawSymbol(g, 'wave', 470, 168, 30, TEAL === '#2e6f73' ? '#5fb3b8' : TEAL);
  drawSymbol(g, 'bell', 640, 168, 30, BRASS_HI);
  drawSymbol(g, 'star', 810, 168, 30, '#c9a0c4');
  text(g, 'SALT & CINDER', 640, 238, 58, INK, 'center', '800');
  text(g, 'The Keeper\'s Last Watch — an escape room in one frame', 640, 282, 19, BRASS_HI, 'center', 'italic');
  wrapText(g, 'The storm took the outer stair and the tide door sealed itself at 11:58. Three locks — a keypad safe, a symbol dial, an iron key — and a wheel with no handle. Every clue is in plain sight. Escape before the tide bell.', 640, 330, 580, 18, 26, INK, 'center');
  const pulse = 0.75 + 0.25 * Math.sin(t * 0.004);
  g.globalAlpha = pulse;
  fillRR(g, 490, 440, 300, 62, 14, RUST);
  g.globalAlpha = 1;
  strokeRR(g, 490, 440, 300, 62, 14, BRASS_HI, 2);
  text(g, 'BEGIN THE WATCH', 640, 472, 22, '#fff4e0', 'center', '800');
  text(g, 'mouse & keyboard · sound on for the surf · H for help in-game', 640, 522, 14, DIM, 'center', 'italic');
  void s;
  return { beginX: 490, beginY: 440, beginW: 300, beginH: 62 };
}

export function drawEscapePanel(g, s) {
  const mins = Math.floor(s.elapsed / 60);
  const secs = Math.floor(s.elapsed % 60);
  fillRR(g, 330, 120, 620, 380, 20, 'rgba(16,25,34,0.97)');
  strokeRR(g, 330, 120, 620, 380, 20, BRASS_HI, 3);
  text(g, 'DAWN, AND THE DOOR STANDS OPEN', 640, 178, 30, BRASS_HI, 'center', '800');
  wrapText(g, 'The wheel turns, the three locks sigh together, and cold harbour air rushes in smelling of salt and cinder. Behind you, the tide bell finally strikes — for somebody else\'s watch.', 640, 232, 520, 18, 26, INK, 'center');
  const rank = s.hintsUsed === 0 && s.elapsed < 420 ? 'Keeper of the First Watch — flawless'
    : s.hintsUsed <= 2 ? 'Keeper of the Second Watch'
    : 'Keeper of the Third Watch — out is out';
  text(g, rank, 640, 330, 22, '#7fe0b0', 'center', '800');
  text(g, `escaped in ${mins}:${String(secs).padStart(2, '0')} · ${s.moves} telling moves · ${s.hintsUsed} hint${s.hintsUsed === 1 ? '' : 's'}`, 640, 368, 17, INK, 'center', '600');
  fillRR(g, 500, 404, 280, 56, 13, RUST);
  strokeRR(g, 500, 404, 280, 56, 13, BRASS_HI, 2);
  text(g, 'KEEP ANOTHER WATCH (R)', 640, 433, 18, '#fff4e0', 'center', '800');
  return { againX: 500, againY: 404, againW: 280, againH: 56 };
}
