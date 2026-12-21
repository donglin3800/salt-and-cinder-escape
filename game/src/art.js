// Shared drawing helpers and the room's palette: sea-slate, tar, brass, lamp-amber.
export const INK = '#e8dcc3';
export const DIM = '#9db0b8';
export const BRASS = '#c9973f';
export const BRASS_HI = '#f0c46a';
export const TEAL = '#2e6f73';
export const RUST = '#a34a2e';

export function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

export function fillRR(g, x, y, w, h, r, color) {
  rr(g, x, y, w, h, r);
  g.fillStyle = color;
  g.fill();
}

export function strokeRR(g, x, y, w, h, r, color, width = 2) {
  rr(g, x, y, w, h, r);
  g.strokeStyle = color;
  g.lineWidth = width;
  g.stroke();
}

export function text(g, str, x, y, size, color = INK, align = 'left', weight = '600', font = 'Georgia, "Times New Roman", serif') {
  g.fillStyle = color;
  g.font = `${weight} ${size}px ${font}`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(str, x, y);
}

export function wrapText(g, str, x, y, maxWidth, size, lineHeight, color = INK, align = 'left') {
  g.font = `600 ${size}px Georgia, "Times New Roman", serif`;
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (g.measureText(trial).width > maxWidth && line) { lines.push(line); line = word; }
    else line = trial;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => text(g, l, x, y + i * lineHeight, size, color, align));
  return lines.length;
}

export function circle(g, x, y, r, color) {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
}

export function ring(g, x, y, r, color, width = 3) {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.strokeStyle = color;
  g.lineWidth = width;
  g.stroke();
}

export function line(g, x1, y1, x2, y2, color, width = 2) {
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.stroke();
}

// The five dial symbols, drawn as simple bold glyphs that read at a glance.
export const SYMBOLS = ['wave', 'bell', 'star', 'key', 'moon'];

export function drawSymbol(g, name, x, y, s, color) {
  g.save();
  g.translate(x, y);
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = Math.max(2, s * 0.11);
  g.lineCap = 'round';
  if (name === 'wave') {
    for (const dy of [-s * 0.28, s * 0.12]) {
      g.beginPath();
      for (let i = 0; i <= 24; i++) {
        const px = -s * 0.55 + (i / 24) * s * 1.1;
        const py = dy + Math.sin((i / 24) * Math.PI * 2) * s * 0.16;
        if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.stroke();
    }
  } else if (name === 'bell') {
    g.beginPath();
    g.moveTo(0, -s * 0.55);
    g.quadraticCurveTo(s * 0.42, -s * 0.5, s * 0.42, s * 0.05);
    g.quadraticCurveTo(s * 0.42, s * 0.3, s * 0.58, s * 0.42);
    g.lineTo(-s * 0.58, s * 0.42);
    g.quadraticCurveTo(-s * 0.42, s * 0.3, -s * 0.42, s * 0.05);
    g.quadraticCurveTo(-s * 0.42, -s * 0.5, 0, -s * 0.55);
    g.fill();
    circle(g, 0, s * 0.62, s * 0.14, color);
    circle(g, 0, -s * 0.62, s * 0.1, color);
  } else if (name === 'star') {
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? s * 0.62 : s * 0.26;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath();
    g.fill();
  } else if (name === 'key') {
    ring(g, -s * 0.32, 0, s * 0.3, color, Math.max(2, s * 0.12));
    line(g, -s * 0.05, 0, s * 0.58, 0, color, Math.max(2, s * 0.12));
    line(g, s * 0.38, 0, s * 0.38, s * 0.34, color, Math.max(2, s * 0.12));
    line(g, s * 0.58, 0, s * 0.58, s * 0.42, color, Math.max(2, s * 0.12));
  } else if (name === 'moon') {
    g.beginPath();
    g.arc(0, 0, s * 0.55, Math.PI * 0.32, Math.PI * 1.68);
    g.quadraticCurveTo(-s * 0.18, 0, Math.cos(Math.PI * 0.32) * s * 0.55, Math.sin(Math.PI * 0.32) * s * 0.55);
    g.fill();
  }
  g.restore();
}

const ITEM_LABELS = {
  matches: 'Matches',
  smallKey: 'Brass key',
  log: 'Log page',
  screwdriver: 'Screwdriver',
  ironKey: 'Iron key',
  crank: 'Crank handle',
};
export const itemLabel = (id) => ITEM_LABELS[id] || id;

export function drawItemIcon(g, id, x, y, s) {
  g.save();
  g.translate(x, y);
  if (id === 'matches') {
    fillRR(g, -s * 0.5, -s * 0.34, s, s * 0.68, 4, '#7a3b26');
    fillRR(g, -s * 0.5, -s * 0.1, s, s * 0.2, 2, '#c9973f');
    for (const dx of [-0.22, 0, 0.22]) {
      line(g, dx * s, -s * 0.34, dx * s, -s * 0.58, '#d8b98a', 3);
      circle(g, dx * s, -s * 0.62, s * 0.09, '#c23b2a');
    }
  } else if (id === 'smallKey' || id === 'ironKey') {
    const c = id === 'smallKey' ? BRASS_HI : '#b9c4c9';
    drawSymbol(g, 'key', 0, 0, s * 0.95, c);
  } else if (id === 'log') {
    fillRR(g, -s * 0.42, -s * 0.55, s * 0.84, s * 1.1, 3, '#e3d3ac');
    for (let i = 0; i < 5; i++) line(g, -s * 0.28, -s * 0.32 + i * s * 0.18, s * 0.28, -s * 0.32 + i * s * 0.18, '#8a7648', 2);
  } else if (id === 'screwdriver') {
    line(g, -s * 0.55, s * 0.4, s * 0.18, -s * 0.3, '#b9c4c9', 5);
    line(g, s * 0.14, -s * 0.26, s * 0.52, -s * 0.62, '#a34a2e', 11);
  } else if (id === 'crank') {
    ring(g, -s * 0.3, s * 0.3, s * 0.2, '#b9c4c9', 5);
    line(g, -s * 0.3, s * 0.3, s * 0.3, -s * 0.3, '#b9c4c9', 6);
    line(g, s * 0.3, -s * 0.3, s * 0.58, -s * 0.3, '#8a5a33', 10);
  }
  g.restore();
}
