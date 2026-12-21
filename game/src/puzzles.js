// Puzzle state and the chain of locks. Every step is deducible from the room:
// matches -> lamp -> stained glass; coat key -> drawer -> log + screwdriver;
// tide chart -> keypad safe -> iron key; log's "read the glass backwards" ->
// symbol dial; screwdriver -> floor grate -> crank; then key + dial + crank.
import { SYMBOLS } from './art.js';

export const SAFE_CODE = '4193';
export const DIAL_TARGET = ['star', 'bell', 'wave']; // glass reads wave-bell-star; the sea reads it backwards

export function newGame() {
  return {
    startedAt: performance.now(),
    elapsed: 0,
    moves: 0,
    hintsUsed: 0,
    lastProgressAt: performance.now(),
    inventory: [],
    selected: null,
    panel: 'title', // title | none | chart | log | keypad | dial | examine | help | escape
    examine: null,
    message: '',
    messageAt: 0,
    keypadEntry: '',
    keypadShakeAt: 0,
    dial: [0, 1, 4], // wave, bell, moon — one ring already true, as a kindness
    flags: {
      matchesTaken: false,
      lampLit: false,
      coatSearched: false,
      drawerOpen: false,
      logTaken: false,
      rugMoved: false,
      grateOpen: false,
      safeOpen: false,
      dialSet: false,
      keyUsed: false,
      crankInstalled: false,
      escaped: false,
    },
  };
}

export const has = (s, item) => s.inventory.includes(item);
export function give(s, item) { if (!has(s, item)) s.inventory.push(item); }
export function take(s, item) { s.inventory = s.inventory.filter((i) => i !== item); if (s.selected === item) s.selected = null; }

export function say(s, message) {
  s.message = message;
  s.messageAt = performance.now();
  const el = document.getElementById('status');
  if (el) el.textContent = message;
}

export function progress(s) {
  s.lastProgressAt = performance.now();
  s.moves += 1;
}

// Seconds the player must be stalled before the keeper's hint will speak.
export const HINT_STALL_SECONDS = 40;
export function hintReady(s) {
  return (performance.now() - s.lastProgressAt) / 1000 >= HINT_STALL_SECONDS;
}
export function hintWait(s) {
  return Math.max(0, Math.ceil(HINT_STALL_SECONDS - (performance.now() - s.lastProgressAt) / 1000));
}

export function currentHint(s) {
  const f = s.flags;
  if (!f.matchesTaken) return 'The stove is cold, but something small and useful sits on its top plate.';
  if (!f.lampLit) return 'A lit lamp changes what a room is willing to show you. The desk lamp first.';
  if (!f.coatSearched) return 'Keepers keep small things in coat pockets. Search the coat by the door-side wall.';
  if (!f.drawerOpen) return 'The brass key is too small for the iron door. Small keys open small locks — the desk drawer.';
  if (!f.safeOpen) return 'The log page trusts the tide chart, not the clock. Read the chart\'s four red marks in time order, then try the safe keypad.';
  if (!f.dialSet) return 'The stained glass shows wave, bell, star — but the log says read the glass as the sea reads it: backwards.';
  if (!f.grateOpen) return 'Something is screwed down under the rug\'s curled corner. You have a screwdriver now.';
  if (!f.keyUsed) return 'The iron key from the safe belongs in the door\'s keyhole plate.';
  if (!f.crankInstalled) return 'The wheel has no handle. The crank from the grate fits its hub.';
  return 'Key turned, dial true, crank fitted. Turn the wheel, keeper.';
}

export function locksDone(s) {
  return [
    { label: 'Keypad safe', done: s.flags.safeOpen },
    { label: 'Symbol dial', done: s.flags.dialSet },
    { label: 'Iron door key', done: s.flags.keyUsed },
  ];
}

// Clickable regions of the single-frame room, in canvas coordinates (1280x720).
export function hotspots(s) {
  const f = s.flags;
  return [
    { id: 'coat', x: 34, y: 238, w: 84, h: 238, label: f.coatSearched ? 'Keeper\'s coat (searched)' : 'Keeper\'s coat' },
    { id: 'shelf', x: 128, y: 150, w: 196, h: 118, label: 'Shelf of bells & logbooks' },
    { id: 'desk', x: 120, y: 392, w: 322, h: 168, label: 'Keeper\'s desk' },
    { id: 'lamp', x: 356, y: 316, w: 72, h: 92, label: f.lampLit ? 'Oil lamp (lit)' : 'Oil lamp (dark)' },
    { id: 'drawer', x: 140, y: 452, w: 190, h: 62, label: f.drawerOpen ? 'Open drawer' : 'Locked desk drawer' },
    { id: 'window', x: 336, y: 62, w: 196, h: 252, label: 'Stained-glass window' },
    { id: 'stove', x: 458, y: 420, w: 104, h: 140, label: f.matchesTaken ? 'Cold stove' : 'Stove — matches on top' },
    { id: 'chart', x: 556, y: 96, w: 178, h: 206, label: 'Tide chart' },
    { id: 'gauge', x: 580, y: 326, w: 92, h: 92, label: 'Tide gauge' },
    { id: 'safe', x: 600, y: 430, w: 150, h: 130, label: f.safeOpen ? 'Open safe' : 'Keypad safe' },
    { id: 'clock', x: 752, y: 84, w: 86, h: 300, label: 'Stopped clock' },
    { id: 'rug', x: 380, y: 566, w: 470, h: 74, label: f.rugMoved ? 'Floor grate' : 'Woven rug' },
    { id: 'door', x: 872, y: 104, w: 222, h: 456, label: 'Iron tide door' },
    { id: 'dial', x: 918, y: 168, w: 132, h: 62, label: 'Symbol dial (3 rings)' },
    { id: 'keyhole', x: 888, y: 330, w: 62, h: 92, label: f.keyUsed ? 'Iron key (turned)' : 'Door keyhole' },
    { id: 'wheel', x: 950, y: 318, w: 104, h: 104, label: f.crankInstalled ? 'Door wheel — turn it' : 'Door wheel (no handle)' },
    { id: 'plant', x: 1120, y: 420, w: 110, h: 140, label: 'Salt-bitten fern' },
  ];
}

export function dialSymbols(s) {
  return s.dial.map((i) => SYMBOLS[i]);
}
export function dialCorrect(s) {
  return dialSymbols(s).join(',') === DIAL_TARGET.join(',');
}
