// Twin Panels — scene painters.
// Every level is one rich procedural illustration drawn twice. The base scene
// is identical on both panels; each difference spot then paints variant "a"
// on the left panel and variant "b" on the right, so the pair differs in
// exactly the listed places and nowhere else. Panel space is 600x600.

export const PW = 600;
export const PH = 600;

// ---- small drawing helpers -------------------------------------------------

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function fill(c, col) { c.fillStyle = col; c.fill(); }
function circ(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 6.29); c.fill(); }
function ell(c, x, y, rx, ry, col) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.29); c.fill(); }
function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
function tri(c, x1, y1, x2, y2, x3, y3, col) {
  c.fillStyle = col; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.fill();
}
function line(c, x1, y1, x2, y2, col, w) {
  c.strokeStyle = col; c.lineWidth = w || 3; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
function grad(c, y0, y1, stops) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}

function cloud(c, x, y, s, col) {
  ell(c, x, y, 46 * s, 17 * s, col);
  ell(c, x - 30 * s, y + 5 * s, 30 * s, 13 * s, col);
  ell(c, x + 32 * s, y + 5 * s, 32 * s, 14 * s, col);
  ell(c, x + 2 * s, y - 11 * s, 28 * s, 15 * s, col);
}

function gull(c, x, y, s, col) {
  c.strokeStyle = col; c.lineWidth = 3 * s; c.lineCap = 'round';
  c.beginPath(); c.arc(x - 11 * s, y, 11 * s, 3.6, 5.9); c.stroke();
  c.beginPath(); c.arc(x + 11 * s, y, 11 * s, 3.55, 5.85); c.stroke();
}

function tree(c, x, y, s, leaf, leaf2) {
  rect(c, x - 5 * s, y - 46 * s, 10 * s, 46 * s, '#6b4632');
  circ(c, x, y - 78 * s, 40 * s, leaf);
  circ(c, x - 32 * s, y - 56 * s, 28 * s, leaf2);
  circ(c, x + 32 * s, y - 56 * s, 28 * s, leaf2);
  circ(c, x - 14 * s, y - 92 * s, 24 * s, leaf2);
  circ(c, x + 18 * s, y - 88 * s, 20 * s, leaf);
}

function person(c, x, y, s, shirt, pants, hat) {
  // y is the ground line; s ~ 1 => about 74px tall
  line(c, x - 6 * s, y - 30 * s, x - 8 * s, y, pants, 8 * s);
  line(c, x + 6 * s, y - 30 * s, x + 9 * s, y, pants, 8 * s);
  rr(c, x - 13 * s, y - 58 * s, 26 * s, 32 * s, 9 * s); fill(c, shirt);
  line(c, x - 12 * s, y - 52 * s, x - 20 * s, y - 30 * s, shirt, 7 * s);
  line(c, x + 12 * s, y - 52 * s, x + 20 * s, y - 32 * s, shirt, 7 * s);
  circ(c, x, y - 68 * s, 11 * s, '#f2c49b');
  if (hat) { ell(c, x, y - 76 * s, 17 * s, 5 * s, hat); rr(c, x - 10 * s, y - 88 * s, 20 * s, 13 * s, 5 * s); fill(c, hat); }
  else { c.fillStyle = '#4a3226'; c.beginPath(); c.arc(x, y - 70 * s, 11 * s, 3.2, 6.2); c.fill(); }
}

function lampPost(c, x, y, h, lit) {
  rect(c, x - 3, y - h, 6, h, '#33414f');
  rect(c, x - 9, y - 6, 18, 6, '#33414f');
  if (lit) { const g = c.createRadialGradient(x, y - h - 12, 2, x, y - h - 12, 44); g.addColorStop(0, 'rgba(255,214,120,0.85)'); g.addColorStop(1, 'rgba(255,214,120,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y - h - 12, 44, 0, 6.29); c.fill(); }
  rr(c, x - 10, y - h - 26, 20, 26, 5); fill(c, lit ? '#ffd873' : '#9fb4c0');
  tri(c, x - 14, y - h - 26, x + 14, y - h - 26, x, y - h - 40, '#33414f');
}

function starShape(c, x, y, r, col) {
  c.fillStyle = col; c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fill();
}

function bunting(c, x1, y1, x2, y2, sag, cols, skip) {
  c.strokeStyle = 'rgba(60,45,35,0.75)'; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(x1, y1);
  c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2); c.stroke();
  const n = 9;
  for (let i = 0; i < n; i++) {
    if (i === skip) continue;
    const t = (i + 0.5) / n;
    const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    tri(c, px - 13, py, px + 13, py, px, py + 30, cols[i % cols.length]);
  }
}

function awning(c, x, y, w, colA, colB) {
  const n = Math.max(4, Math.round(w / 26));
  for (let i = 0; i < n; i++) {
    const sx = x + (w / n) * i;
    c.fillStyle = i % 2 ? colB : colA;
    c.beginPath();
    c.moveTo(sx, y); c.lineTo(sx + w / n, y); c.lineTo(sx + w / n + 7, y + 30); c.lineTo(sx - 7, y + 30);
    c.closePath(); c.fill();
    c.beginPath(); c.arc(sx + w / n / 2, y + 30, w / n / 2, 0, 3.15); c.fill();
  }
}

function houseWindow(c, x, y, w, h, lit, frame) {
  rr(c, x - 3, y - 3, w + 6, h + 6, 4); fill(c, frame || '#f4ead8');
  rect(c, x, y, w, h, lit ? '#ffd873' : '#7fa6b8');
  line(c, x + w / 2, y, x + w / 2, y + h, frame || '#f4ead8', 3);
  line(c, x, y + h / 2, x + w, y + h / 2, frame || '#f4ead8', 3);
  if (lit) { rect(c, x + 3, y + 3, w / 2 - 5, h / 2 - 5, 'rgba(255,255,255,0.45)'); }
}

// ---- Level 1: Harbor Morning ----------------------------------------------

function harborBase(c, t) {
  rect(c, 0, 0, PW, 392, grad(c, 0, 392, [[0, '#8ec9e8'], [0.55, '#cdeef2'], [1, '#fdf0d0']]));
  circ(c, 96, 92, 58, 'rgba(255,214,110,0.35)');
  circ(c, 96, 92, 40, '#ffd873');
  const drift = Math.sin(t * 0.12) * 8;
  cloud(c, 250 + drift, 74, 0.9, 'rgba(255,255,255,0.92)');
  cloud(c, 452 - drift, 52, 0.7, 'rgba(255,255,255,0.85)');
  cloud(c, 520 + drift, 128, 0.55, 'rgba(255,255,255,0.8)');
  gull(c, 330, 120, 1, '#4a6572'); gull(c, 382, 96, 0.8, '#4a6572'); gull(c, 196, 150, 0.7, '#5d7d8c');
  // far hills
  c.fillStyle = '#7fb08e'; c.beginPath(); c.moveTo(0, 392);
  c.quadraticCurveTo(120, 300, 250, 362); c.quadraticCurveTo(360, 408, 470, 352);
  c.quadraticCurveTo(545, 318, 600, 360); c.lineTo(600, 392); c.closePath(); c.fill();
  // harbor houses
  const houses = [
    [18, 268, 92, 124, '#f2b880', '#c95f4a'], [112, 288, 80, 104, '#f7e3b0', '#7a9e7e'],
    [194, 258, 96, 134, '#eec9c9', '#a34a5e'], [292, 292, 78, 100, '#cfe0ea', '#4a6b8a'],
  ];
  for (const [x, y, w, h, wall, roof] of houses) {
    rect(c, x, y, w, h, wall);
    tri(c, x - 8, y + 2, x + w + 8, y + 2, x + w / 2, y - 44, roof);
    houseWindow(c, x + 12, y + 20, 24, 30, false);
    houseWindow(c, x + w - 36, y + 20, 24, 30, true);
    rr(c, x + w / 2 - 13, y + h - 52, 26, 52, 10); fill(c, '#6b4632');
    circ(c, x + w / 2 + 7, y + h - 26, 3, '#ffd873');
  }
  // lighthouse rock + tower (stripes are a difference, painted by variants)
  c.fillStyle = '#8a7a68'; c.beginPath(); c.moveTo(452, 408); c.lineTo(486, 344); c.lineTo(548, 344);
  c.lineTo(586, 408); c.closePath(); c.fill();
  // water
  rect(c, 0, 392, PW, 208, grad(c, 392, 600, [[0, '#5fb3c9'], [1, '#2e7d9b']]));
  const rnd = mulberry32(7);
  c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = rnd() * 580 + 8, y = 408 + rnd() * 178, w = 14 + rnd() * 30;
    const wob = Math.sin(t * 1.6 + i * 1.7) * 3;
    c.beginPath(); c.moveTo(x + wob, y); c.lineTo(x + w + wob, y); c.stroke();
  }
  ell(c, 96, 452, 60, 10, 'rgba(255,216,115,0.4)');
  ell(c, 96, 486, 44, 8, 'rgba(255,216,115,0.3)');
  // quay
  rect(c, 0, 560, PW, 40, '#9a8468');
  rect(c, 0, 560, PW, 8, '#b39a76');
  for (let x = 16; x < 600; x += 64) rect(c, x, 574, 40, 5, 'rgba(90,70,50,0.35)');
  // crates + barrels on the quay
  rect(c, 36, 516, 46, 46, '#b07a45'); rect(c, 36, 516, 46, 8, '#8a5c30');
  line(c, 36, 516, 82, 562, '#8a5c30', 5); line(c, 82, 516, 36, 562, '#8a5c30', 5);
  rect(c, 88, 528, 38, 34, '#c08a50'); rect(c, 88, 528, 38, 7, '#96683a');
  ell(c, 520, 534, 20, 26, '#7a5a3a'); rect(c, 500, 522, 40, 6, '#5d422a'); rect(c, 500, 544, 40, 6, '#5d422a');
  lampPost(c, 160, 562, 96, false);
  person(c, 420, 564, 1, '#c95f4a', '#33414f', '#f2d492');
  person(c, 468, 566, 0.92, '#4a7d8a', '#5d4a6b', null);
}

function boat(c, x, y, s, hull, sailCol, stripeCol) {
  line(c, x, y - 118 * s, x, y - 8 * s, '#6b4632', 5 * s);
  tri(c, x + 5 * s, y - 114 * s, x + 5 * s, y - 20 * s, x + 62 * s, y - 20 * s, sailCol);
  tri(c, x - 5 * s, y - 104 * s, x - 5 * s, y - 20 * s, x - 46 * s, y - 20 * s, '#fdf6e3');
  if (stripeCol) {
    c.save(); c.beginPath();
    c.moveTo(x + 5 * s, y - 114 * s); c.lineTo(x + 5 * s, y - 20 * s); c.lineTo(x + 62 * s, y - 20 * s);
    c.closePath(); c.clip();
    rect(c, x, y - 62 * s, 70 * s, 15 * s, stripeCol);
    c.restore();
  }
  c.fillStyle = hull; c.beginPath();
  c.moveTo(x - 58 * s, y - 14 * s); c.lineTo(x + 66 * s, y - 14 * s);
  c.lineTo(x + 46 * s, y + 16 * s); c.lineTo(x - 38 * s, y + 16 * s); c.closePath(); c.fill();
  rect(c, x - 58 * s, y - 20 * s, 124 * s, 8 * s, '#fdf6e3');
  ell(c, x + 4 * s, y + 26 * s, 58 * s, 7 * s, 'rgba(255,255,255,0.35)');
}

const harbor = {
  name: 'Harbor Morning', sub: 'Level 1 · warm-up', par: 75,
  base: harborBase,
  diffs: [
    { x: 516, y: 268, r: 44, label: 'lighthouse stripes',
      a(c) { lighthouse(c, '#d9534a'); }, b(c) { lighthouse(c, '#3a7ca5'); } },
    { x: 516, y: 196, r: 30, label: 'lighthouse lamp',
      a(c) { lampRoom(c, true); }, b(c) { lampRoom(c, false); } },
    { x: 238, y: 470, r: 58, label: 'sail stripe',
      a(c) { boat(c, 238, 492, 1, '#a34a5e', '#fdf6e3', '#d9534a'); },
      b(c) { boat(c, 238, 492, 1, '#a34a5e', '#fdf6e3', '#2e9b8a'); } },
    { x: 128, y: 308, r: 26, label: 'lit window',
      a(c) { houseWindow(c, 124, 308, 24, 30, true); },
      b(c) { houseWindow(c, 124, 308, 24, 30, false); } },
    { x: 330, y: 176, r: 30, label: 'extra gull',
      a(c) { gull(c, 330, 176, 1.15, '#4a6572'); }, b() {} },
    { x: 238, y: 366, r: 24, label: 'mast flag',
      a(c) { tri(c, 238, 374, 238, 392, 270, 383, '#e8a13a'); }, b() {} },
  ],
};

function lighthouse(c, stripe) {
  // tapered tower over the rock; x center 516, base y 352, top y 222
  c.save();
  c.beginPath(); c.moveTo(488, 352); c.lineTo(498, 222); c.lineTo(534, 222); c.lineTo(544, 352); c.closePath();
  c.clip(); rect(c, 484, 218, 64, 138, '#fdf6e3');
  rect(c, 484, 244, 64, 26, stripe); rect(c, 484, 296, 64, 26, stripe);
  c.restore();
  c.strokeStyle = 'rgba(90,70,50,0.4)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(488, 352); c.lineTo(498, 222); c.lineTo(534, 222); c.lineTo(544, 352); c.stroke();
  rr(c, 506, 322, 20, 30, 8); fill(c, '#33414f');
  houseWindow(c, 507, 272, 18, 22, false);
}
function lampRoom(c, lit) {
  rect(c, 492, 214, 48, 10, '#33414f');
  rr(c, 500, 182, 32, 34, 4); fill(c, lit ? '#ffd873' : '#7fa6b8');
  if (lit) {
    const g = c.createRadialGradient(516, 199, 4, 516, 199, 70);
    g.addColorStop(0, 'rgba(255,216,115,0.75)'); g.addColorStop(1, 'rgba(255,216,115,0)');
    c.fillStyle = g; c.beginPath(); c.arc(516, 199, 70, 0, 6.29); c.fill();
    circ(c, 516, 199, 9, '#fff3c4');
  }
  line(c, 516, 182, 516, 216, '#33414f', 4);
  tri(c, 494, 184, 538, 184, 516, 156, '#c95f4a');
  circ(c, 516, 152, 5, '#33414f');
}

// ---- Level 2: Market Street ------------------------------------------------

function fruitPile(c, x, y, col, col2) {
  const rows = [5, 4, 3];
  rows.forEach((n, ri) => {
    for (let i = 0; i < n; i++) {
      circ(c, x + (i - (n - 1) / 2) * 21, y - ri * 17, 11, (i + ri) % 2 ? col : col2);
      circ(c, x + (i - (n - 1) / 2) * 21 - 3, y - ri * 17 - 4, 3.5, 'rgba(255,255,255,0.55)');
    }
  });
}

function stall(c, x, y, w, awnA, awnB) {
  rect(c, x, y, w, 16, '#8a5c30');
  rect(c, x + 6, y + 16, w - 12, 62, '#a8743f');
  for (let i = 0; i < 5; i++) rect(c, x + 12 + i * ((w - 24) / 5), y + 22, 4, 50, 'rgba(90,55,25,0.4)');
  line(c, x + 8, y, x + 8, y - 86, '#6b4632', 6);
  line(c, x + w - 8, y, x + w - 8, y - 86, '#6b4632', 6);
  awning(c, x - 8, y - 92, w + 16, awnA, awnB);
}

function marketBase(c, t) {
  rect(c, 0, 0, PW, 600, grad(c, 0, 600, [[0, '#a8d8ea'], [0.4, '#e8f3e0'], [1, '#f7e8c8']]));
  circ(c, 540, 66, 34, '#ffd873'); circ(c, 540, 66, 50, 'rgba(255,216,115,0.3)');
  cloud(c, 120 + Math.sin(t * 0.1) * 7, 58, 0.75, 'rgba(255,255,255,0.9)');
  cloud(c, 340, 42, 0.55, 'rgba(255,255,255,0.8)');
  // back buildings
  const backs = [[0, 120, 128, 300, '#e8b4a0'], [128, 92, 116, 328, '#f2d492'], [244, 132, 120, 288, '#b8d0c0'], [364, 100, 118, 320, '#eec9c9'], [482, 126, 118, 294, '#c9d8ea']];
  for (const [x, y, w, h, wall] of backs) {
    rect(c, x, y, w, h, wall);
    tri(c, x - 6, y + 2, x + w + 6, y + 2, x + w / 2, y - 40, '#8a5a4a');
    for (let r = 0; r < 3; r++) for (let colI = 0; colI < 2; colI++)
      houseWindow(c, x + 18 + colI * (w - 60), y + 26 + r * 74, 26, 34, (r + colI) % 3 === 0);
  }
  // clock tower center-back (face is a difference)
  rect(c, 272, 40, 56, 120, '#d8c8a8');
  tri(c, 264, 42, 336, 42, 300, -6, '#7a9e7e');
  // street
  rect(c, 0, 420, PW, 180, '#cbb28a');
  const rnd = mulberry32(21);
  for (let i = 0; i < 90; i++) {
    ell(c, rnd() * 600, 432 + rnd() * 160, 16 + rnd() * 14, 6 + rnd() * 4, 'rgba(150,120,85,0.35)');
  }
  rect(c, 0, 420, PW, 10, '#b39a76');
  // side stalls (fruit + awning colors partly differences)
  stall(c, 26, 470, 168, '#d9534a', '#fdf6e3');
  stall(c, 406, 470, 168, '#2e9b8a', '#fdf6e3');
  // center stall
  stall(c, 222, 486, 156, '#e8a13a', '#fdf6e3');
  fruitPile(c, 262, 478, '#e8a13a', '#d97b2e');
  fruitPile(c, 340, 478, '#a8c256', '#7a9e4a');
  // crates, barrels, sacks
  rect(c, 196, 528, 42, 42, '#b07a45'); line(c, 196, 528, 238, 570, '#8a5c30', 5); line(c, 238, 528, 196, 570, '#8a5c30', 5);
  ell(c, 392, 544, 19, 26, '#7a5a3a'); rect(c, 373, 532, 38, 6, '#5d422a'); rect(c, 373, 552, 38, 6, '#5d422a');
  ell(c, 150, 556, 24, 17, '#d8c8a8'); ell(c, 452, 560, 24, 16, '#c9b490');
  // people
  person(c, 120, 592, 1.05, '#7a4a8a', '#33414f', '#e8a13a');
  person(c, 300, 596, 1.1, '#2e7d9b', '#4a3226', null);
  person(c, 492, 590, 1.0, '#c95f4a', '#33414f', '#fdf6e3');
  lampPost(c, 214, 566, 110, false);
  lampPost(c, 386, 566, 110, false);
}

function clockFace(c, hourAngle, minAngle) {
  circ(c, 300, 86, 27, '#fdf6e3');
  c.strokeStyle = '#6b4632'; c.lineWidth = 5; c.beginPath(); c.arc(300, 86, 27, 0, 6.29); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    line(c, 300 + Math.sin(a) * 21, 86 - Math.cos(a) * 21, 300 + Math.sin(a) * 25, 86 - Math.cos(a) * 25, '#6b4632', 3);
  }
  line(c, 300, 86, 300 + Math.sin(hourAngle) * 14, 86 - Math.cos(hourAngle) * 14, '#33414f', 5);
  line(c, 300, 86, 300 + Math.sin(minAngle) * 20, 86 - Math.cos(minAngle) * 20, '#33414f', 3.5);
  circ(c, 300, 86, 4, '#c95f4a');
}

function cat(c, x, y, col) {
  ell(c, x, y - 12, 24, 14, col);
  circ(c, x + 22, y - 26, 13, col);
  tri(c, x + 12, y - 36, x + 17, y - 50, x + 22, y - 37, col);
  tri(c, x + 24, y - 38, x + 31, y - 50, x + 34, y - 35, col);
  c.strokeStyle = col; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 22, y - 14); c.quadraticCurveTo(x - 42, y - 30, x - 36, y - 52); c.stroke();
  circ(c, x + 27, y - 27, 2.6, '#33414f');
  line(c, x - 12, y - 2, x - 12, y + 4, col, 7); line(c, x + 14, y - 2, x + 14, y + 4, col, 7);
}

const market = {
  name: 'Market Street', sub: 'Level 2 · getting tricky', par: 110,
  base: marketBase,
  diffs: [
    { x: 300, y: 86, r: 34, label: 'clock time',
      a(c) { clockFace(c, 3.14, 0); }, b(c) { clockFace(c, 1.05, 3.14); } },
    { x: 110, y: 392, r: 52, label: 'awning color',
      a(c) { awning(c, 18, 378, 184, '#d9534a', '#fdf6e3'); },
      b(c) { awning(c, 18, 378, 184, '#7a4a8a', '#fdf6e3'); } },
    { x: 76, y: 452, r: 40, label: 'fruit kind',
      a(c) { fruitPile(c, 76, 462, '#d9534a', '#b83a32'); },
      b(c) { fruitPile(c, 76, 462, '#e8a13a', '#d97b2e'); } },
    { x: 490, y: 452, r: 40, label: 'fruit kind',
      a(c) { fruitPile(c, 490, 462, '#7a4a8a', '#5d3570'); },
      b(c) { fruitPile(c, 490, 462, '#d9534a', '#b83a32'); } },
    { x: 300, y: 210, r: 60, label: 'bunting flag',
      a(c) { bunting(c, 60, 176, 540, 176, 64, ['#d9534a', '#e8a13a', '#2e9b8a', '#4a7d8a'], -1); },
      b(c) { bunting(c, 60, 176, 540, 176, 64, ['#d9534a', '#e8a13a', '#2e9b8a', '#4a7d8a'], 4); } },
    { x: 514, y: 330, r: 32, label: 'flower box',
      a(c) {
        rect(c, 494, 336, 42, 13, '#8a5c30');
        for (let i = 0; i < 4; i++) { circ(c, 502 + i * 10, 332, 7, i % 2 ? '#e87a9b' : '#d9534a'); circ(c, 502 + i * 10, 332, 2.5, '#ffd873'); }
      },
      b() {} },
    { x: 548, y: 556, r: 40, label: 'market cat',
      a(c) { cat(c, 540, 566, '#e8913a'); }, b() {} },
  ],
};

// ---- Level 3: Garden Café --------------------------------------------------

function cafeTable(c, x, y, umbrellaCol) {
  line(c, x, y - 96, x, y - 18, '#6b4632', 5);
  c.fillStyle = umbrellaCol; c.beginPath();
  c.moveTo(x - 72, y - 78); c.quadraticCurveTo(x, y - 138, x + 72, y - 78);
  c.quadraticCurveTo(x + 36, y - 64, x, y - 78); c.quadraticCurveTo(x - 36, y - 64, x - 72, y - 78);
  c.closePath(); c.fill();
  for (let i = -2; i <= 2; i++) line(c, x, y - 116, x + i * 34, y - 76, 'rgba(255,255,255,0.5)', 3);
  circ(c, x, y - 120, 5, '#6b4632');
  ell(c, x, y - 20, 46, 10, '#fdf6e3');
  rect(c, x - 4, y - 20, 8, 34, '#8a7a68');
  ell(c, x, y + 16, 24, 6, '#8a7a68');
  // chairs
  for (const s of [-1, 1]) {
    rr(c, x + s * 58 - 16, y - 34, 32, 10, 4); fill(c, '#7a9e7e');
    rect(c, x + s * 58 + (s > 0 ? 10 : -16), y - 66, 7, 36, '#7a9e7e');
    line(c, x + s * 58 - 12, y - 24, x + s * 58 - 14, y + 14, '#5d7d5e', 5);
    line(c, x + s * 58 + 12, y - 24, x + s * 58 + 14, y + 14, '#5d7d5e', 5);
  }
}

function cupCake(c, x, y, cupCol) {
  rr(c, x - 11, y - 12, 22, 14, 3); fill(c, cupCol);
  c.strokeStyle = cupCol; c.lineWidth = 3.5;
  c.beginPath(); c.arc(x + 14, y - 6, 6, -1.2, 1.2); c.stroke();
  ell(c, x, y - 12, 11, 3.5, '#6b4632');
  ell(c, x, y + 4, 16, 4, '#e8dcc4');
}

function gardenBase(c, t) {
  rect(c, 0, 0, PW, 600, grad(c, 0, 600, [[0, '#9fd4e8'], [0.45, '#dff2d8'], [1, '#b8dd9e']]));
  circ(c, 74, 70, 36, '#ffd873'); circ(c, 74, 70, 54, 'rgba(255,216,115,0.3)');
  cloud(c, 300 + Math.sin(t * 0.09) * 8, 56, 0.8, 'rgba(255,255,255,0.92)');
  cloud(c, 500, 96, 0.6, 'rgba(255,255,255,0.85)');
  // café building
  rect(c, 150, 150, 300, 210, '#fdf0d8');
  tri(c, 132, 152, 468, 152, 300, 78, '#a34a5e');
  rect(c, 150, 150, 300, 14, '#e8d0a8');
  houseWindow(c, 182, 196, 44, 56, true);
  houseWindow(c, 374, 196, 44, 56, true);
  rr(c, 272, 252, 56, 108, 24); fill(c, '#7a9e7e');
  circ(c, 316, 308, 4, '#ffd873');
  houseWindow(c, 282, 272, 36, 44, true, '#fdf6e3');
  awning(c, 160, 268, 112, '#2e9b8a', '#fdf6e3');
  awning(c, 328, 268, 112, '#2e9b8a', '#fdf6e3');
  // sign board (symbol is a difference)
  rr(c, 248, 168, 104, 44, 10); fill(c, '#6b4632');
  rr(c, 254, 174, 92, 32, 7); fill(c, '#fdf6e3');
  // lawn + path
  rect(c, 0, 360, PW, 240, grad(c, 360, 600, [[0, '#8fce7a'], [1, '#5da653']]));
  c.fillStyle = '#e8dcc4'; c.beginPath();
  c.moveTo(268, 360); c.lineTo(332, 360); c.lineTo(392, 600); c.lineTo(208, 600); c.closePath(); c.fill();
  const rnd = mulberry32(33);
  for (let i = 0; i < 26; i++) ell(c, 240 + rnd() * 120, 380 + rnd() * 210, 15 + rnd() * 12, 6, 'rgba(180,160,125,0.5)');
  // flower beds
  for (const [bx, bw] of [[16, 190], [394, 190]]) {
    ell(c, bx + bw / 2, 556, bw / 2, 40, '#4a8a44');
    const r2 = mulberry32(bx);
    const cols = ['#e87a9b', '#ffd873', '#d9534a', '#fdf6e3', '#b88ad8'];
    for (let i = 0; i < 42; i++) {
      const fx = bx + 12 + r2() * (bw - 24), fy = 528 + r2() * 52;
      circ(c, fx, fy, 5.5, cols[i % cols.length]); circ(c, fx, fy, 2, '#fff3c4');
    }
  }
  // hedge + trees
  for (let x = 8; x < 600; x += 44) circ(c, x, 366, 30, x % 88 ? '#5da653' : '#6db862');
  tree(c, 66, 420, 1.25, '#4a9e57', '#67bb74');
  tree(c, 536, 420, 1.25, '#4a9e57', '#67bb74');
  tree(c, 140, 396, 0.85, '#57a866', '#74c47f');
  tree(c, 462, 396, 0.85, '#57a866', '#74c47f');
  // string lights between trees
  for (const [x1, x2] of [[66, 300], [300, 536]]) {
    c.strokeStyle = 'rgba(80,60,40,0.7)'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(x1, 322); c.quadraticCurveTo((x1 + x2) / 2, 372, x2, 322); c.stroke();
    for (let i = 1; i < 8; i++) {
      const tt = i / 8;
      const px = (1 - tt) * (1 - tt) * x1 + 2 * (1 - tt) * tt * ((x1 + x2) / 2) + tt * tt * x2;
      const py = (1 - tt) * (1 - tt) * 322 + 2 * (1 - tt) * tt * 372 + tt * tt * 322;
      circ(c, px, py + 8, 6, i % 2 ? '#ffd873' : '#ffb37a');
    }
  }
  // fountain center-left
  ell(c, 300, 452, 58, 16, '#9fb4c0');
  ell(c, 300, 448, 50, 13, '#7fc4d8');
  rect(c, 294, 404, 12, 44, '#9fb4c0');
  ell(c, 300, 404, 26, 8, '#9fb4c0');
  c.strokeStyle = 'rgba(160,220,240,0.9)'; c.lineWidth = 3.5; c.lineCap = 'round';
  for (const s of [-1, 0, 1]) {
    c.beginPath(); c.moveTo(300, 398);
    c.quadraticCurveTo(300 + s * 26, 372 + Math.sin(t * 3 + s) * 2, 300 + s * 40, 446); c.stroke();
  }
  person(c, 196, 520, 1.0, '#e87a9b', '#fdf6e3', '#f2d492');
  person(c, 416, 524, 1.0, '#4a7d8a', '#33414f', null);
  gull(c, 430, 140, 0.8, '#5d7d8c');
}

const garden = {
  name: 'Garden Café', sub: 'Level 3 · sharp eyes', par: 150,
  base: gardenBase,
  diffs: [
    { x: 300, y: 190, r: 40, label: 'café sign',
      a(c) { cupCake(c, 300, 196, '#a34a5e'); },
      b(c) { starShape(c, 300, 190, 17, '#e8a13a'); } },
    { x: 128, y: 478, r: 62, label: 'umbrella color',
      a(c) { cafeTable(c, 128, 500, '#d9534a'); },
      b(c) { cafeTable(c, 128, 500, '#4a7d8a'); } },
    { x: 474, y: 478, r: 62, label: 'umbrella color',
      a(c) { cafeTable(c, 474, 500, '#e8a13a'); },
      b(c) { cafeTable(c, 474, 500, '#7a4a8a'); } },
    { x: 104, y: 476, r: 26, label: 'cup on table',
      a(c) { cupCake(c, 104, 478, '#2e9b8a'); }, b() {} },
    { x: 204, y: 224, r: 34, label: 'window light',
      a(c) { houseWindow(c, 182, 196, 44, 56, true); },
      b(c) { houseWindow(c, 182, 196, 44, 56, false); } },
    { x: 66, y: 322, r: 40, label: 'apples in tree',
      a(c) { for (const [dx, dy] of [[-26, -96], [18, -112], [34, -70], [-8, -66], [-40, -58]]) circ(c, 66 + dx, 420 + dy, 8, '#d9534a'); },
      b() {} },
    { x: 536, y: 322, r: 40, label: 'bird in tree',
      a(c) {
        ell(c, 536, 330, 17, 12, '#4a7d8a'); circ(c, 550, 320, 9, '#4a7d8a');
        tri(c, 558, 320, 570, 324, 558, 328, '#e8a13a');
        circ(c, 552, 318, 2.4, '#20303c');
        tri(c, 522, 332, 504, 344, 524, 342, '#33414f');
      }, b() {} },
    { x: 300, y: 452, r: 40, label: 'fountain duck',
      a(c) {
        ell(c, 282, 444, 16, 10, '#ffd873'); circ(c, 295, 436, 8, '#ffd873');
        tri(c, 302, 436, 313, 439, 302, 442, '#e8913a'); circ(c, 297, 434, 2, '#20303c');
      }, b() {} },
    { x: 452, y: 462, r: 34, label: 'waiter tray',
      a(c) {
        line(c, 428, 472, 458, 458, '#4a7d8a', 7);
        ell(c, 464, 456, 22, 5, '#c9d8ea'); cupCake(c, 464, 452, '#d9534a');
      },
      b(c) { line(c, 428, 472, 436, 492, '#4a7d8a', 7); } },
  ],
};

// ---- Level 4: Lantern Festival Night ---------------------------------------

function lantern(c, x, y, s, col, glow) {
  if (glow) {
    const g = c.createRadialGradient(x, y, 2, x, y, 46 * s);
    g.addColorStop(0, 'rgba(255,190,90,0.55)'); g.addColorStop(1, 'rgba(255,190,90,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, 46 * s, 0, 6.29); c.fill();
  }
  ell(c, x, y, 17 * s, 21 * s, col);
  c.strokeStyle = 'rgba(120,50,30,0.55)'; c.lineWidth = 2 * s;
  for (const k of [-0.55, 0, 0.55]) {
    c.beginPath(); c.ellipse(x, y, Math.abs(k) * 17 * s + 3 * s, 21 * s, 0, 0, 6.29); c.stroke();
  }
  rect(c, x - 8 * s, y - 25 * s, 16 * s, 6 * s, '#8a3a2e');
  rect(c, x - 8 * s, y + 19 * s, 16 * s, 6 * s, '#8a3a2e');
  line(c, x, y + 25 * s, x, y + 40 * s, '#e8a13a', 3 * s);
  circ(c, x, y, 6 * s, 'rgba(255,240,190,0.9)');
}

function pagoda(c, x, y, s) {
  const tiers = [[150, 0], [122, -64], [96, -124], [70, -178]];
  rect(c, x - 34 * s, y - 236 * s, 68 * s, 236 * s, '#3a3350');
  for (const [w, dy] of tiers) {
    c.fillStyle = '#5d3a5e'; c.beginPath();
    c.moveTo(x - w / 2 * s - 16 * s, y + dy * s);
    c.quadraticCurveTo(x, y + (dy - 34) * s, x + w / 2 * s + 16 * s, y + dy * s);
    c.quadraticCurveTo(x, y + (dy - 12) * s, x - w / 2 * s - 16 * s, y + dy * s);
    c.fill();
    for (const wx of [-18, 0, 18]) houseWindow(c, x + wx * s - 8 * s, y + (dy + 14) * s, 16 * s, 22 * s, true, '#8a6b4a');
  }
  line(c, x, y - 236 * s, x, y - 276 * s, '#e8a13a', 4 * s);
  circ(c, x, y - 282 * s, 7 * s, '#ffd873');
}

function festivalBase(c, t) {
  rect(c, 0, 0, PW, 600, grad(c, 0, 600, [[0, '#1d2340'], [0.5, '#33355e'], [1, '#4a3a5e']]));
  const rnd = mulberry32(99);
  for (let i = 0; i < 130; i++) {
    const sx = rnd() * 600, sy = rnd() * 300, sr = rnd() * 1.9 + 0.6;
    circ(c, sx, sy, sr, `rgba(255,244,200,${0.35 + rnd() * 0.6})`);
  }
  circ(c, 516, 78, 36, '#fdf3d0'); circ(c, 500, 66, 32, '#232a4a');
  cloud(c, 150 + Math.sin(t * 0.08) * 6, 84, 0.8, 'rgba(70,76,120,0.8)');
  cloud(c, 380, 130, 0.6, 'rgba(70,76,120,0.7)');
  pagoda(c, 118, 428, 1.05);
  // distant rooftops
  for (const [x, w, h] of [[196, 92, 92], [292, 80, 70], [376, 96, 104], [476, 124, 82]]) {
    rect(c, x, 428 - h, w, h, '#2c2c48');
    tri(c, x - 8, 428 - h + 2, x + w + 8, 428 - h + 2, x + w / 2, 428 - h - 34, '#453a5e');
    for (let i = 0; i < 4; i++)
      houseWindow(c, x + 12 + (i % 2) * (w - 44), 428 - h + 16 + Math.floor(i / 2) * 38, 20, 26, i % 3 !== 1, '#6b5a7a');
  }
  // festival ground + stalls
  rect(c, 0, 428, PW, 74, '#3d3358');
  stall(c, 216, 492, 150, '#a34a5e', '#e8dcc4');
  stall(c, 420, 492, 150, '#2e6b7a', '#e8dcc4');
  fruitPile(c, 258, 484, '#e87a9b', '#d9534a');
  fruitPile(c, 330, 484, '#ffd873', '#e8a13a');
  fruitPile(c, 462, 484, '#b88ad8', '#7a4a8a');
  fruitPile(c, 532, 484, '#a8c256', '#7a9e4a');
  // lantern strings
  for (const [x1, y1, x2, y2] of [[30, 300, 300, 268], [300, 268, 580, 306]]) {
    c.strokeStyle = 'rgba(20,16,36,0.9)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 56, x2, y2); c.stroke();
    const cols = ['#e8574a', '#e8a13a', '#e87a9b', '#ffd873'];
    for (let i = 1; i < 7; i++) {
      const tt = i / 7;
      const px = (1 - tt) * (1 - tt) * x1 + 2 * (1 - tt) * tt * ((x1 + x2) / 2) + tt * tt * x2;
      const py = (1 - tt) * (1 - tt) * y1 + 2 * (1 - tt) * tt * (Math.max(y1, y2) + 56) + tt * tt * y2;
      lantern(c, px, py + 26, 0.72, cols[i % 4], true);
    }
  }
  // river with floating lanterns
  rect(c, 0, 502, PW, 98, grad(c, 502, 600, [[0, '#2c3a66'], [1, '#1d2a4e']]));
  const r2 = mulberry32(55);
  c.strokeStyle = 'rgba(170,200,255,0.35)'; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < 34; i++) {
    const x = r2() * 570 + 8, y = 514 + r2() * 78;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 16 + r2() * 26, y); c.stroke();
  }
  ell(c, 516, 540, 40, 8, 'rgba(253,243,208,0.35)');
  lantern(c, 84, 548, 0.8, '#e8a13a', true);
  lantern(c, 300, 566, 0.9, '#e8574a', true);
  lantern(c, 470, 542, 0.75, '#e87a9b', true);
  // bridge left
  c.strokeStyle = '#6b4a3a'; c.lineWidth = 13;
  c.beginPath(); c.arc(70, 560, 86, 3.5, 5.9); c.stroke();
  for (let i = 0; i < 6; i++) {
    const a = 3.65 + i * 0.42;
    line(c, 70 + Math.cos(a) * 86, 560 + Math.sin(a) * 86, 70 + Math.cos(a) * 86, 560 + Math.sin(a) * 86 - 26, '#8a5c44', 6);
  }
  person(c, 168, 502, 1.0, '#e8574a', '#2c2c48', null);
  person(c, 392, 504, 0.95, '#ffd873', '#3a3350', '#a34a5e');
  person(c, 556, 500, 1.0, '#2e9b8a', '#2c2c48', null);
}

function firework(c, x, y, col, col2) {
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * 6.29;
    line(c, x + Math.cos(a) * 12, y + Math.sin(a) * 12, x + Math.cos(a) * 44, y + Math.sin(a) * 44, i % 2 ? col : col2, 4);
    circ(c, x + Math.cos(a) * 50, y + Math.sin(a) * 50, 4, i % 2 ? col2 : col);
  }
  circ(c, x, y, 7, '#fff3c4');
}

const festival = {
  name: 'Lantern Festival', sub: 'Level 4 · finale', par: 210,
  base: festivalBase,
  diffs: [
    { x: 330, y: 96, r: 58, label: 'firework',
      a(c) { firework(c, 330, 96, '#e87a9b', '#ffd873'); }, b() {} },
    { x: 516, y: 78, r: 44, label: 'moon phase',
      a(c) { circ(c, 516, 78, 36, '#fdf3d0'); circ(c, 500, 66, 32, '#232a4a'); },
      b(c) { circ(c, 516, 78, 36, '#fdf3d0'); circ(c, 492, 78, 30, '#232a4a'); } },
    { x: 118, y: 140, r: 36, label: 'pagoda finial',
      a(c) { circ(c, 118, 132, 9, '#ffd873'); starShape(c, 118, 132, 15, 'rgba(255,216,115,0.55)'); },
      b(c) { circ(c, 118, 132, 9, '#e8574a'); } },
    { x: 291, y: 404, r: 52, label: 'stall awning',
      a(c) { awning(c, 208, 400, 166, '#a34a5e', '#e8dcc4'); },
      b(c) { awning(c, 208, 400, 166, '#2e6b7a', '#e8dcc4'); } },
    { x: 495, y: 404, r: 52, label: 'stall awning',
      a(c) { awning(c, 412, 400, 166, '#2e6b7a', '#e8dcc4'); },
      b(c) { awning(c, 412, 400, 166, '#e8a13a', '#e8dcc4'); } },
    { x: 184, y: 343, r: 34, label: 'string lantern',
      a(c) { lantern(c, 184, 343, 0.72, '#e8574a', true); },
      b(c) { lantern(c, 184, 343, 0.72, '#2e9b8a', true); } },
    { x: 420, y: 347, r: 34, label: 'string lantern',
      a(c) { lantern(c, 420, 347, 0.72, '#ffd873', true); },
      b(c) { lantern(c, 420, 347, 0.72, '#e87a9b', true); } },
    { x: 84, y: 548, r: 34, label: 'river lantern',
      a(c) { lantern(c, 84, 548, 0.8, '#e8a13a', true); }, b() {} },
    { x: 470, y: 542, r: 34, label: 'river lantern',
      a(c) { lantern(c, 470, 542, 0.75, '#e87a9b', true); },
      b(c) { lantern(c, 470, 542, 0.75, '#ffd873', true); } },
    { x: 218, y: 365, r: 28, label: 'roof window',
      a(c) { houseWindow(c, 208, 352, 20, 26, true, '#6b5a7a'); },
      b(c) { houseWindow(c, 208, 352, 20, 26, false, '#6b5a7a'); } },
    { x: 205, y: 460, r: 36, label: 'hand lantern',
      a(c) {
        line(c, 180, 452, 206, 446, '#e8574a', 7);
        lantern(c, 214, 466, 0.62, '#ffd873', true);
      },
      b(c) { line(c, 180, 452, 196, 478, '#e8574a', 7); } },
    { x: 392, y: 426, r: 26, label: 'festival hat',
      a(c) { ell(c, 392, 432, 17, 5, '#a34a5e'); rr(c, 381, 419, 22, 13, 5); fill(c, '#a34a5e'); },
      b(c) { ell(c, 392, 432, 17, 5, '#2e9b8a'); rr(c, 381, 419, 22, 13, 5); fill(c, '#2e9b8a'); } },
  ],
};

export const LEVELS = [harbor, market, garden, festival];

// Draw one panel: base scene, then this side's variant of every difference.
export function drawPanel(c, level, side, t) {
  c.save();
  c.beginPath(); c.rect(0, 0, PW, PH); c.clip();
  level.base(c, t);
  for (const d of level.diffs) (side === 0 ? d.a : d.b)(c);
  c.restore();
}
