// Salt & Cinder — The Keeper's Last Watch.
// One room, one frame, three locks. Input, HUD, inventory and the lock chain.
import { INK, DIM, BRASS, BRASS_HI, fillRR, strokeRR, text, circle, drawItemIcon, itemLabel } from './art.js';
import { drawRoom } from './room.js';
import { drawChartPanel, drawLogPanel, drawKeypadPanel, drawDialPanel, drawExaminePanel, drawHelpPanel, drawTitle, drawEscapePanel, KEYPAD_BUTTONS, DIAL_BUTTONS } from './panels.js';
import { newGame, has, give, take, say, progress, currentHint, hintReady, hintWait, locksDone, hotspots, dialCorrect, SAFE_CODE } from './puzzles.js';
import { sfx, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');
const W = 1280;
const H = 720;
let s = newGame();
let mouse = { x: -99, y: -99 };
let shell = null;
let titleButtons = null;
let escapeButtons = null;
let dialFocus = 0;

function resize() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.width = Math.round(W * scale * window.devicePixelRatio);
  canvas.height = Math.round(H * scale * window.devicePixelRatio);
  canvas.style.width = `${Math.round(W * scale)}px`;
  canvas.style.height = `${Math.round(H * scale)}px`;
  canvas.style.left = `${Math.round((window.innerWidth - W * scale) / 2)}px`;
  canvas.style.top = `${Math.round((window.innerHeight - H * scale) / 2)}px`;
  canvas.style.position = 'fixed';
}
window.addEventListener('resize', resize);
resize();

function toGame(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}
const inside = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

function examine(title, body) {
  s.examine = { title, body };
  s.panel = 'examine';
  sfx.click();
}

function openPanel(name) {
  s.panel = name;
  sfx.click();
}

function tryEscape() {
  const f = s.flags;
  if (f.keyUsed && f.dialSet && f.crankInstalled && !f.escaped) {
    f.escaped = true;
    s.elapsed = (performance.now() - s.startedAt) / 1000;
    s.panel = 'escape';
    progress(s);
    sfx.crank();
    setTimeout(() => sfx.bell(), 350);
    setTimeout(() => sfx.escape(), 700);
    say(s, 'The tide door swings open on the dawn.');
    return true;
  }
  return false;
}

function useWheel() {
  const f = s.flags;
  if (!f.crankInstalled) {
    if (has(s, 'crank')) {
      take(s, 'crank');
      f.crankInstalled = true;
      progress(s);
      sfx.grate();
      say(s, 'The crank seats into the wheel hub with a satisfying clunk.');
      if (!tryEscape()) say(s, 'Crank fitted. The wheel still will not turn — a lock is holding.');
    } else {
      examine('The Door Wheel', 'A great iron wheel, and an empty square hub where its crank handle should be. The keeper would not leave it far. Somewhere screwed down, perhaps.');
    }
    return;
  }
  if (!tryEscape()) {
    const missing = locksDone(s).filter((l) => !l.done).map((l) => l.label).join(' and ');
    sfx.denied();
    say(s, `The wheel strains and holds. Still locked: ${missing}.`);
  }
}

function useKeyhole() {
  const f = s.flags;
  if (f.keyUsed) { say(s, 'The iron key stands turned. One lock down.'); return; }
  if (has(s, 'ironKey')) {
    take(s, 'ironKey');
    f.keyUsed = true;
    progress(s);
    sfx.keyTurn();
    say(s, 'The iron key turns like it remembers the way. Lock 3 is open.');
    tryEscape();
  } else {
    examine('The Iron Keyhole', 'A heavy keyhole plate, stamped IRON KEY. The key is not in this room\'s open — a keeper locks the key to the door inside something with a number on it.');
  }
}

function useDrawer() {
  const f = s.flags;
  if (f.drawerOpen) {
    if (!f.logTaken) {
      f.logTaken = true;
      give(s, 'log');
      give(s, 'screwdriver');
      progress(s);
      sfx.pickup();
      say(s, 'Inside: a torn log page and a screwdriver. Click the log page below to read it.');
    } else say(s, 'The drawer holds only pencil stubs and string now.');
    return;
  }
  if (has(s, 'smallKey')) {
    take(s, 'smallKey');
    f.drawerOpen = true;
    progress(s);
    sfx.keyTurn();
    setTimeout(() => sfx.drawer(), 140);
    say(s, 'The brass key fits the drawer. Inside: a log page and a screwdriver — click the drawer again to take them.');
  } else {
    sfx.denied();
    say(s, 'Locked. A small brass keyhole — the key is small too, and kept close to a keeper.');
  }
}

function useRug() {
  const f = s.flags;
  if (!f.rugMoved) {
    f.rugMoved = true;
    progress(s);
    sfx.drawer();
    say(s, 'Under the rug\'s curled corner: an iron floor grate, screwed down at four corners.');
    return;
  }
  if (!f.grateOpen) {
    if (has(s, 'screwdriver')) {
      f.grateOpen = true;
      progress(s);
      sfx.screw();
      setTimeout(() => sfx.grate(), 420);
      say(s, 'Four screws, a groan of iron — and in the dark below, a crank handle. Click the grate to take it.');
    } else {
      examine('The Screwed Grate', 'Four slotted screws hold this grate. Through the bars, something iron glints. You need a screwdriver — keepers keep tools with their papers.');
    }
    return;
  }
  if (!has(s, 'crank') && !f.crankInstalled) {
    give(s, 'crank');
    progress(s);
    sfx.pickup();
    say(s, 'Taken: the spare crank handle, oiled and ready. It belongs on the door wheel.');
  } else say(s, 'Only harbour dark down there now.');
}

function roomAction(id) {
  const f = s.flags;
  s.moves += 1;
  switch (id) {
    case 'stove':
      if (!f.matchesTaken) {
        f.matchesTaken = true;
        give(s, 'matches');
        progress(s);
        sfx.pickup();
        say(s, 'Taken: a box of harbour matches, dry as bone.');
      } else examine('The Cold Stove', 'Embers, a kettle, and the smell of last night\'s tea. The storm took the chimney draught with it.');
      break;
    case 'lamp':
      if (f.lampLit) say(s, 'The lamp burns steady. The room shows its colours now.');
      else if (has(s, 'matches')) {
        f.lampLit = true;
        progress(s);
        sfx.match();
        setTimeout(() => sfx.lamp(), 200);
        say(s, 'The lamp catches. Colours wake — look at the stained glass: WAVE · BELL · STAR.');
      } else say(s, 'An oil lamp, full and trimmed, wanting only a match. Something on the stove, perhaps.');
      break;
    case 'coat':
      if (!f.coatSearched) {
        f.coatSearched = true;
        give(s, 'smallKey');
        progress(s);
        sfx.pickup();
        say(s, 'In the coat pocket: a small brass key, warm from nobody. Small keys open small locks.');
      } else say(s, 'Lint, a button, and the ghost of tobacco. Nothing more.');
      break;
    case 'drawer': useDrawer(); break;
    case 'desk':
      examine('The Keeper\'s Desk', 'Logbooks, a shell for a paperweight, ink gone to tar. The drawer is the interesting part — and it is locked.');
      break;
    case 'shelf':
      examine('Bells & Logbooks', 'Three harbour bells for the three watches, and forty years of logbooks. Tonight\'s page, someone tore out.');
      break;
    case 'window':
      examine('The Stained Glass', f.lampLit
        ? 'Lit from inside, the three panes burn clear: WAVE, then BELL, then STAR, left to right. A clue in plain sight — but is left-to-right how the sea reads?'
        : 'Three coloured panes, too dim to read in the gloom. Light the room first; glass keeps its secrets in the dark.');
      break;
    case 'chart': openPanel('chart'); break;
    case 'gauge':
      examine('The Tide Gauge', 'The needle trembles at the third mark and falling. Whatever the chart promised, the water is keeping its word.');
      break;
    case 'safe':
      if (f.safeOpen && !has(s, 'ironKey') && !f.keyUsed) {
        give(s, 'ironKey');
        progress(s);
        sfx.pickup();
        say(s, 'Taken: the iron door key, heavy as a promise.');
      } else if (f.safeOpen) say(s, 'The safe stands open. Its note reads: “all three must agree.”');
      else openPanel('keypad');
      break;
    case 'clock':
      examine('The Stopped Clock', '11:58, and the pendulum barely swaying. The log is blunt about this clock: never trust it for numbers.');
      break;
    case 'rug': useRug(); break;
    case 'dial':
      if (f.dialSet) say(s, 'STAR · BELL · WAVE. The rings hold fast. Lock 2 is open.');
      else openPanel('dial');
      break;
    case 'keyhole': useKeyhole(); break;
    case 'wheel': useWheel(); break;
    case 'door':
      examine('The Iron Tide Door', 'Three locks guard it: the symbol dial above, the iron keyhole, and — by the keeper\'s design — the keypad safe that holds the key. The wheel turns only when all three agree.');
      break;
    case 'plant':
      examine('The Salt-Bitten Fern', 'It has survived eleven keepers and one flood. It is not hiding anything. Probably.');
      break;
    default: break;
  }
}

function keypadPress(key) {
  if (s.flags.safeOpen) return;
  if (key === 'C') { s.keypadEntry = ''; sfx.click(); return; }
  if (key === '⏎') {
    if (s.keypadEntry === SAFE_CODE) {
      s.flags.safeOpen = true;
      progress(s);
      sfx.safeOpen();
      say(s, '4-1-9-3. The safe sighs open: the iron key, and a note — “all three must agree.” Click the safe to take the key.');
      s.panel = 'none';
    } else {
      s.keypadShakeAt = performance.now();
      s.keypadEntry = '';
      sfx.denied();
      say(s, 'The keypad buzzes, unimpressed. The chart\'s four red marks, in time order.');
    }
    return;
  }
  if (s.keypadEntry.length < 4) {
    s.keypadEntry += key;
    sfx.keypad(Number(key) || 0);
    if (s.keypadEntry.length === 4) setTimeout(() => keypadPress('⏎'), 260);
  }
}

function dialTurn(ringIndex, dir) {
  if (s.flags.dialSet) return;
  s.dial[ringIndex] = (s.dial[ringIndex] + dir + 5) % 5;
  sfx.dialTurn();
  if (dialCorrect(s)) {
    s.flags.dialSet = true;
    progress(s);
    setTimeout(() => sfx.dialSet(), 120);
    say(s, 'STAR · BELL · WAVE — read backwards, as the sea reads. The rings bite. Lock 2 is open.');
    setTimeout(() => { if (s.panel === 'dial') s.panel = 'none'; tryEscape(); }, 900);
  }
}

function askHint() {
  if (s.panel === 'title' || s.flags.escaped) return;
  if (!hintReady(s)) {
    say(s, `The room has not stalled yet. Think a little longer — a hint in ${hintWait(s)}s if you are still stuck.`);
    sfx.click();
    return;
  }
  s.hintsUsed += 1;
  s.lastProgressAt = performance.now() - 20000; // next hint comes sooner, but not at once
  say(s, `Keeper's hint: ${currentHint(s)}`);
  sfx.bell();
}

function restart() {
  const panel = 'title';
  s = newGame();
  s.panel = panel;
  say(s, '');
}

function inventorySlot(i) {
  return { x: 150 + i * 118, y: 656, w: 108, h: 56 };
}

function handleClick(p) {
  if (s.panel === 'title') {
    if (titleButtons && inside(p, { x: titleButtons.beginX, y: titleButtons.beginY, w: titleButtons.beginW, h: titleButtons.beginH })) {
      s.panel = 'none';
      s.startedAt = performance.now();
      s.lastProgressAt = performance.now();
      sfx.bell();
      say(s, '11:58. The tide door is sealed. Start anywhere — the stove, the coat, the chart.');
    }
    return;
  }
  if (s.panel === 'escape') {
    if (escapeButtons && inside(p, { x: escapeButtons.againX, y: escapeButtons.againY, w: escapeButtons.againW, h: escapeButtons.againH })) restart();
    return;
  }
  // Inventory bar is always live.
  if (p.y >= 648) {
    for (let i = 0; i < s.inventory.length; i++) {
      if (inside(p, inventorySlot(i))) {
        const item = s.inventory[i];
        if (item === 'log') { openPanel('log'); return; }
        s.selected = s.selected === item ? null : item;
        sfx.click();
        say(s, s.selected ? `${itemLabel(item)} in hand. Click where it belongs.` : `${itemLabel(item)} put away.`);
        return;
      }
    }
    if (inside(p, { x: 1010, y: 656, w: 118, h: 56 })) { askHint(); return; }
    if (inside(p, { x: 1140, y: 656, w: 118, h: 56 })) { openPanel('help'); return; }
    return;
  }
  if (s.panel !== 'none') {
    if (shell && inside(p, { x: shell.closeX, y: shell.closeY, w: shell.closeW, h: shell.closeH })) {
      s.panel = 'none';
      sfx.click();
      return;
    }
    if (s.panel === 'keypad') {
      const button = KEYPAD_BUTTONS.find((b) => inside(p, b));
      if (button) keypadPress(button.key);
      return;
    }
    if (s.panel === 'dial') {
      const button = DIAL_BUTTONS.find((b) => inside(p, b));
      if (button) dialTurn(button.ring, button.dir);
      return;
    }
    return;
  }
  // Room hotspots, smallest first so locks beat the door behind them.
  const spots = hotspots(s).sort((a, b) => a.w * a.h - b.w * b.h);
  const spot = spots.find((h) => inside(p, h));
  if (spot) roomAction(spot.id);
}

canvas.addEventListener('pointermove', (event) => { mouse = toGame(event); });
canvas.addEventListener('pointerdown', (event) => { mouse = toGame(event); handleClick(mouse); });

window.addEventListener('keydown', (event) => {
  const key = event.key;
  if (key === 'm' || key === 'M') { setMuted(!isMuted()); say(s, isMuted() ? 'Sound off. The surf waits.' : 'Sound on.'); return; }
  if (key === 'r' || key === 'R') { restart(); return; }
  if (s.panel === 'title' && (key === 'Enter' || key === ' ')) {
    handleClick({ x: 640, y: 471 });
    return;
  }
  if (key === 'Escape' && s.panel !== 'none' && s.panel !== 'title') { s.panel = 'none'; return; }
  if (key === 'h' || key === 'H') { if (s.panel === 'none') askHint(); else if (s.panel !== 'title') s.panel = 'help'; return; }
  if (s.panel === 'keypad') {
    if (/^[0-9]$/.test(key)) keypadPress(key);
    else if (key === 'Enter') keypadPress('⏎');
    else if (key === 'Backspace' || key === 'c' || key === 'C') keypadPress('C');
    return;
  }
  if (s.panel === 'dial') {
    if (key === 'ArrowLeft') dialFocus = (dialFocus + 2) % 3;
    else if (key === 'ArrowRight') dialFocus = (dialFocus + 1) % 3;
    else if (key === 'ArrowUp') dialTurn(dialFocus, 1);
    else if (key === 'ArrowDown') dialTurn(dialFocus, -1);
    return;
  }
  if (s.panel === 'none' && /^[1-6]$/.test(key)) {
    const item = s.inventory[Number(key) - 1];
    if (item === 'log') openPanel('log');
    else if (item) { s.selected = item; say(s, `${itemLabel(item)} in hand.`); }
  }
});

function drawHud(t) {
  // Objective and lock checklist.
  fillRR(g, 14, 12, 430, 44, 10, 'rgba(10,16,22,0.78)');
  strokeRR(g, 14, 12, 430, 44, 10, 'rgba(201,151,63,0.55)', 2);
  text(g, '⚓ Escape before the tide bell', 30, 34, 17, INK, 'left', '700');
  const locks = locksDone(s);
  fillRR(g, 836, 12, 430, 44, 10, 'rgba(10,16,22,0.78)');
  strokeRR(g, 836, 12, 430, 44, 10, 'rgba(201,151,63,0.55)', 2);
  locks.forEach((lock, i) => {
    const x = 856 + i * 140;
    circle(g, x + 8, 34, 9, lock.done ? '#2e6f5e' : 'rgba(255,255,255,0.08)');
    text(g, lock.done ? '✓' : '🔒', x + 8, 35, 12, lock.done ? '#b8f4cf' : DIM, 'center', '800');
    text(g, lock.label, x + 24, 34, 14, lock.done ? '#b8f4cf' : INK, 'left', '700');
  });
  // Clock chip: elapsed watch time.
  if (s.panel !== 'title' && !s.flags.escaped) {
    const elapsed = (performance.now() - s.startedAt) / 1000;
    const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
    const ss = String(Math.floor(elapsed % 60)).padStart(2, '0');
    fillRR(g, 590, 12, 100, 36, 10, 'rgba(10,16,22,0.78)');
    text(g, `◷ ${mm}:${ss}`, 640, 31, 16, DIM, 'center', '700');
  }
  void t;
}

function drawInventory() {
  fillRR(g, 0, 648, 1280, 72, 0, '#0d141c');
  g.fillStyle = BRASS;
  g.fillRect(0, 648, 1280, 3);
  text(g, 'INVENTORY', 74, 676, 15, BRASS_HI, 'center', '800');
  text(g, 'what you have found', 74, 698, 11, DIM, 'center', 'italic');
  for (let i = 0; i < 6; i++) {
    const slot = inventorySlot(i);
    const item = s.inventory[i];
    fillRR(g, slot.x, slot.y, slot.w, slot.h, 10, item ? '#1b2833' : 'rgba(255,255,255,0.04)');
    strokeRR(g, slot.x, slot.y, slot.w, slot.h, 10, s.selected === item && item ? BRASS_HI : 'rgba(201,151,63,0.4)', s.selected === item && item ? 3 : 2);
    if (item) {
      drawItemIcon(g, item, slot.x + 30, slot.y + 28, 34);
      text(g, itemLabel(item), slot.x + 73, slot.y + 22, itemLabel(item).length > 9 ? 11.5 : 13, INK, 'center', '700');
      text(g, item === 'log' ? 'click to read' : `key ${i + 1}`, slot.x + 72, slot.y + 40, 10, DIM, 'center', 'italic');
    } else {
      text(g, '·', slot.x + slot.w / 2, slot.y + 28, 20, 'rgba(157,176,184,0.4)', 'center', '700');
    }
  }
  const ready = hintReady(s);
  fillRR(g, 1010, 656, 118, 56, 10, ready ? '#6e5326' : '#1b2833');
  strokeRR(g, 1010, 656, 118, 56, 10, ready ? BRASS_HI : 'rgba(201,151,63,0.4)', 2);
  text(g, ready ? '💡 HINT' : 'HINT', 1069, 678, 16, ready ? '#fff4e0' : DIM, 'center', '800');
  text(g, ready ? 'the keeper speaks' : `if stalled · ${hintWait(s)}s`, 1069, 698, 11, DIM, 'center', 'italic');
  fillRR(g, 1140, 656, 118, 56, 10, '#1b2833');
  strokeRR(g, 1140, 656, 118, 56, 10, 'rgba(201,151,63,0.4)', 2);
  text(g, '? HELP', 1199, 678, 16, INK, 'center', '800');
  text(g, 'how to escape', 1199, 698, 11, DIM, 'center', 'italic');
}

function drawHoverAndMessage() {
  if (s.panel === 'none' && mouse.y < 648) {
    const spots = hotspots(s).sort((a, b) => a.w * a.h - b.w * b.h);
    const spot = spots.find((h) => inside(mouse, h));
    if (spot) {
      strokeRR(g, spot.x, spot.y, spot.w, spot.h, 10, 'rgba(240,196,106,0.85)', 2.5);
      const labelW = Math.max(120, spot.label.length * 8.4 + 24);
      const lx = Math.min(1266 - labelW, Math.max(14, mouse.x - labelW / 2));
      const ly = Math.max(64, mouse.y - 52);
      fillRR(g, lx, ly, labelW, 34, 9, 'rgba(10,16,22,0.92)');
      strokeRR(g, lx, ly, labelW, 34, 9, BRASS, 2);
      text(g, spot.label, lx + labelW / 2, ly + 18, 15, INK, 'center', '700');
      canvas.style.cursor = 'pointer';
    } else canvas.style.cursor = 'default';
  } else canvas.style.cursor = s.panel === 'none' ? 'default' : 'pointer';
  if (s.message && s.panel !== 'title') {
    const age = (performance.now() - s.messageAt) / 1000;
    const alpha = age > 9 ? Math.max(0, 1 - (age - 9)) : 1;
    if (alpha > 0) {
      g.globalAlpha = alpha;
      const w = Math.min(1080, Math.max(420, s.message.length * 8.6 + 48));
      fillRR(g, 640 - w / 2, 596, w, 42, 11, 'rgba(10,16,22,0.92)');
      strokeRR(g, 640 - w / 2, 596, w, 42, 11, 'rgba(240,196,106,0.7)', 2);
      text(g, s.message, 640, 618, 16, INK, 'center', '600');
      g.globalAlpha = 1;
    }
  }
}

function frame(t) {
  const scale = canvas.width / W;
  g.setTransform(scale, 0, 0, scale, 0, 0);
  drawRoom(g, s, t);
  shell = null;
  if (s.panel === 'chart') shell = drawChartPanel(g, s);
  else if (s.panel === 'log') shell = drawLogPanel(g, s);
  else if (s.panel === 'keypad') shell = drawKeypadPanel(g, s, t);
  else if (s.panel === 'dial') shell = drawDialPanel(g, s);
  else if (s.panel === 'examine') shell = drawExaminePanel(g, s);
  else if (s.panel === 'help') shell = drawHelpPanel(g);
  else if (s.panel === 'title') titleButtons = drawTitle(g, s, t);
  else if (s.panel === 'escape') escapeButtons = drawEscapePanel(g, s);
  drawHud(t);
  drawInventory();
  drawHoverAndMessage();
  requestAnimationFrame(frame);
}

// Screenshot poses: real states of the real game, staged for the cover sheet.
function stageShot(name) {
  const f = s.flags;
  s.panel = 'none';
  s.startedAt = performance.now() - 214000;
  s.lastProgressAt = performance.now();
  if (name === 'cover') {
    f.matchesTaken = true; f.lampLit = true; f.coatSearched = true;
    f.drawerOpen = true; f.logTaken = true; f.rugMoved = true;
    s.inventory = ['matches', 'log', 'screwdriver'];
    s.moves = 9;
    say(s, '');
  } else if (name === 'keypad') {
    f.matchesTaken = true; f.lampLit = true; f.coatSearched = true;
    f.drawerOpen = true; f.logTaken = true; f.rugMoved = true;
    s.inventory = ['matches', 'log', 'screwdriver'];
    s.keypadEntry = '419';
    s.panel = 'keypad';
    say(s, '');
  } else if (name === 'dial') {
    f.matchesTaken = true; f.lampLit = true; f.coatSearched = true;
    f.drawerOpen = true; f.logTaken = true; f.rugMoved = true; f.grateOpen = true;
    f.safeOpen = true;
    s.inventory = ['matches', 'log', 'screwdriver', 'ironKey', 'crank'];
    s.dial = [2, 1, 4]; // star, bell, moon — one ring from true
    s.panel = 'dial';
    say(s, '');
  } else if (name === 'escape') {
    f.matchesTaken = true; f.lampLit = true; f.coatSearched = true;
    f.drawerOpen = true; f.logTaken = true; f.rugMoved = true; f.grateOpen = true;
    f.safeOpen = true; f.dialSet = true; f.keyUsed = true; f.crankInstalled = true;
    f.escaped = true;
    s.dial = [2, 1, 0];
    s.inventory = ['matches', 'log', 'screwdriver'];
    s.elapsed = 386;
    s.moves = 17;
    s.panel = 'escape';
    say(s, '');
  }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);
requestAnimationFrame(frame);
