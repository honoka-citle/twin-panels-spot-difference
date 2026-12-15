// Twin Panels — game engine: state, input, HUD, markers and overlays.
// The two panels are painted by scenes.js; this file owns everything the
// player does: clicking differences, the keyboard crosshair, timer, score,
// mistakes, hints, level flow and the win celebration.

import { LEVELS, PW, PH, drawPanel } from './scenes.js';
import { soundFind, soundWrong, soundHint, soundClick, soundWin, toggleMute, isMuted } from './audio.js';

const PANEL_Y = 12;
const PANEL_X = [12, 636];
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot'); // start | play | end — frozen states for screenshots

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const el = (id) => document.getElementById(id);

const game = {
  screen: 'title', // title | play | win
  levelIdx: 0,
  found: new Set(),
  foundAt: new Map(),
  mistakes: 0,
  hintsLeft: 3,
  score: 0,
  streak: 0,
  elapsed: 0,
  lastTick: null,
  hintSpot: null,
  hintUntil: 0,
  wrongMarks: [],
  cross: { side: 0, x: 300, y: 300, active: false },
  confetti: [],
  stars: [0, 0, 0, 0],
  winInfo: null,
  message: '',
  messageUntil: 0,
};

function level() { return LEVELS[game.levelIdx]; }
function remaining() { return level().diffs.length - game.found.size; }
function now() { return SHOT ? 2.0 : performance.now() / 1000; }

function fmtTime(sec) {
  const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
  return m + ':' + String(s).padStart(2, '0');
}

// ---- level flow -------------------------------------------------------------

function startLevel(idx) {
  game.levelIdx = idx;
  game.screen = 'play';
  game.found = new Set();
  game.foundAt = new Map();
  game.mistakes = 0;
  game.hintsLeft = 3;
  game.score = 0;
  game.streak = 0;
  game.elapsed = 0;
  game.lastTick = null;
  game.hintSpot = null;
  game.wrongMarks = [];
  game.confetti = [];
  game.winInfo = null;
  showMessage(level().name + ' — find ' + level().diffs.length + ' differences!', 2.6);
  syncHud();
  el('titleOverlay').style.display = 'none';
  el('winOverlay').style.display = 'none';
}

function showTitle() {
  game.screen = 'title';
  el('winOverlay').style.display = 'none';
  el('titleOverlay').style.display = 'flex';
  renderLevelCards();
  syncHud();
}

function winLevel() {
  game.screen = 'win';
  const par = level().par;
  const bonus = Math.max(0, Math.round((par - game.elapsed) * 5));
  game.score += bonus;
  let stars = 1;
  if (game.elapsed <= par * 1.8 && game.mistakes <= 5) stars = 2;
  if (game.elapsed <= par && game.mistakes <= 2) stars = 3;
  game.stars[game.levelIdx] = Math.max(game.stars[game.levelIdx], stars);
  game.winInfo = { stars, bonus, time: game.elapsed, score: game.score, mistakes: game.mistakes };
  soundWin();
  spawnConfetti();
  el('winTitle').textContent = level().name + ' complete!';
  el('winStars').textContent = '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars);
  el('winStats').innerHTML =
    'Time <b>' + fmtTime(game.elapsed) + '</b> · Mistakes <b>' + game.mistakes + '</b><br>' +
    'Time bonus <b>+' + bonus + '</b> · Score <b>' + game.score + '</b>';
  el('nextBtn').textContent = game.levelIdx < LEVELS.length - 1 ? 'Next level ▸' : 'Play again ▸';
  el('winOverlay').style.display = 'flex';
  syncHud();
}

function showMessage(text, secs) {
  game.message = text;
  game.messageUntil = now() + secs;
}

// ---- actions ----------------------------------------------------------------

function markAt(side, x, y) {
  if (game.screen !== 'play') return;
  const diffs = level().diffs;
  let best = -1, bestDist = 1e9;
  diffs.forEach((d, i) => {
    if (game.found.has(i)) return;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist < d.r + 16 && dist < bestDist) { best = i; bestDist = dist; }
  });
  if (best >= 0) {
    game.found.add(best);
    game.foundAt.set(best, now());
    game.streak += 1;
    const gained = 100 + (game.streak - 1) * 10;
    game.score += gained;
    if (game.hintSpot === best) game.hintSpot = null;
    soundFind(game.streak);
    showMessage('Found it! +' + gained + (game.streak > 2 ? '  ·  streak x' + game.streak : ''), 1.4);
    if (remaining() === 0) { syncHud(); setTimeout(winLevel, SHOT ? 0 : 650); }
  } else {
    game.mistakes += 1;
    game.streak = 0;
    game.score = Math.max(0, game.score - 25);
    game.wrongMarks.push({ side, x, y, at: now() });
    soundWrong();
    showMessage('Not there… −25', 1.2);
  }
  syncHud();
}

function useHint() {
  if (game.screen !== 'play' || game.hintsLeft <= 0) return;
  const open = level().diffs.map((d, i) => i).filter((i) => !game.found.has(i));
  if (!open.length) return;
  game.hintsLeft -= 1;
  game.score = Math.max(0, game.score - 50);
  game.hintSpot = open[Math.floor(Math.random() * open.length)];
  game.hintUntil = now() + 2.4;
  soundHint();
  showMessage('Hint: look inside the pulsing ring (−50)', 1.8);
  syncHud();
}

// ---- HUD --------------------------------------------------------------------

function syncHud() {
  el('levelName').textContent = level().name;
  el('levelSub').textContent = level().sub;
  el('remainNum').textContent = remaining();
  el('remainTotal').textContent = '/ ' + level().diffs.length + ' left';
  el('timer').textContent = fmtTime(game.elapsed);
  el('score').textContent = game.score;
  el('mistakes').textContent = game.mistakes;
  el('hintBtn').textContent = '💡 Hint (' + game.hintsLeft + ')';
  el('hintBtn').disabled = game.hintsLeft <= 0 || game.screen !== 'play';
  const pips = el('pips');
  pips.innerHTML = '';
  level().diffs.forEach((d, i) => {
    const s = document.createElement('span');
    s.className = 'pip' + (game.found.has(i) ? ' on' : '');
    pips.appendChild(s);
  });
}

function renderLevelCards() {
  const wrap = el('levelCards');
  wrap.innerHTML = '';
  LEVELS.forEach((lv, i) => {
    const b = document.createElement('button');
    b.className = 'card';
    b.innerHTML =
      '<div class="cardNum">' + (i + 1) + '</div>' +
      '<div class="cardName">' + lv.name + '</div>' +
      '<div class="cardSub">' + lv.diffs.length + ' differences · par ' + fmtTime(lv.par) + '</div>' +
      '<div class="cardStars">' + '★★★'.slice(0, game.stars[i]) + '☆☆☆'.slice(0, 3 - game.stars[i]) + '</div>';
    b.addEventListener('click', () => { soundClick(); startLevel(i); });
    wrap.appendChild(b);
  });
}

// ---- drawing ----------------------------------------------------------------

function roundRectPath(c, x, y, w, h, r) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
}

function drawRing(c, x, y, r, scale, col) {
  c.save();
  c.strokeStyle = col;
  c.lineWidth = 6;
  c.shadowColor = 'rgba(0,0,0,0.35)';
  c.shadowBlur = 6;
  c.beginPath(); c.arc(x, y, r * scale, 0, 6.29); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.9)';
  c.lineWidth = 2.5;
  c.beginPath(); c.arc(x, y, r * scale - 4, 0, 6.29); c.stroke();
  c.restore();
}

function drawBoard(t) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let side = 0; side < 2; side++) {
    const ox = PANEL_X[side];
    ctx.save();
    roundRectPath(ctx, ox, PANEL_Y, PW, PH, 18);
    ctx.clip();
    ctx.translate(ox, PANEL_Y);
    drawPanel(ctx, level(), side, t);
    ctx.restore();
    // frame
    roundRectPath(ctx, ox, PANEL_Y, PW, PH, 18);
    ctx.strokeStyle = '#20303c';
    ctx.lineWidth = 5;
    ctx.stroke();
    roundRectPath(ctx, ox + 4, PANEL_Y + 4, PW - 8, PH - 8, 14);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
    // side label
    ctx.fillStyle = 'rgba(32,48,60,0.82)';
    roundRectPath(ctx, ox + 14, PANEL_Y + 14, 44, 34, 9); ctx.fill();
    ctx.fillStyle = '#fdf6e3';
    ctx.font = 'bold 21px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(side === 0 ? 'A' : 'B', ox + 36, PANEL_Y + 32);
  }
  // found rings on both panels
  for (const i of game.found) {
    const d = level().diffs[i];
    const age = t - (game.foundAt.get(i) || 0);
    const pop = SHOT ? 1 : Math.min(1, age * 4);
    const scale = 1 + (1 - pop) * 0.9 * Math.sin(pop * Math.PI);
    for (let side = 0; side < 2; side++)
      drawRing(ctx, PANEL_X[side] + d.x, PANEL_Y + d.y, d.r + 12, scale, '#2ecc71');
  }
  // hint pulse
  if (game.hintSpot !== null && t < game.hintUntil) {
    const d = level().diffs[game.hintSpot];
    const pulse = 1 + Math.sin(t * 7) * 0.13;
    for (let side = 0; side < 2; side++)
      drawRing(ctx, PANEL_X[side] + d.x, PANEL_Y + d.y, d.r + 26, pulse, '#f39c12');
  }
  // wrong marks
  game.wrongMarks = game.wrongMarks.filter((m) => t - m.at < 0.8);
  for (const m of game.wrongMarks) {
    const x = PANEL_X[m.side] + m.x, y = PANEL_Y + m.y;
    ctx.strokeStyle = '#e74c3c'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 15, y - 15); ctx.lineTo(x + 15, y + 15);
    ctx.moveTo(x + 15, y - 15); ctx.lineTo(x - 15, y + 15);
    ctx.stroke();
  }
  // keyboard crosshair
  if (game.cross.active && game.screen === 'play') {
    const x = PANEL_X[game.cross.side] + game.cross.x;
    const y = PANEL_Y + game.cross.y;
    ctx.strokeStyle = '#20303c'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(x, y, 24, 0, 6.29); ctx.stroke();
    ctx.strokeStyle = '#fdf6e3'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(x, y, 24, 0, 6.29); ctx.stroke();
    ctx.strokeStyle = '#e74c3c'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 34, y); ctx.lineTo(x - 12, y);
    ctx.moveTo(x + 12, y); ctx.lineTo(x + 34, y);
    ctx.moveTo(x, y - 34); ctx.lineTo(x, y - 12);
    ctx.moveTo(x, y + 12); ctx.lineTo(x, y + 34);
    ctx.stroke();
    circ2(x, y, 3.5, '#e74c3c');
  }
  drawConfetti(t);
  // center message pill
  if (game.message && t < game.messageUntil && game.screen === 'play') {
    ctx.font = 'bold 25px system-ui, sans-serif';
    const w = ctx.measureText(game.message).width + 44;
    ctx.fillStyle = 'rgba(32,48,60,0.88)';
    roundRectPath(ctx, (canvas.width - w) / 2, 26, w, 46, 23); ctx.fill();
    ctx.fillStyle = '#fdf6e3';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(game.message, canvas.width / 2, 50);
  }
}

function circ2(x, y, r, col) {
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 6.29); ctx.fill();
}

function spawnConfetti() {
  const cols = ['#e8574a', '#e8a13a', '#2e9b8a', '#4a7d8a', '#e87a9b', '#ffd873'];
  game.confetti = [];
  for (let i = 0; i < 170; i++) {
    game.confetti.push({
      x: Math.random() * canvas.width,
      y: -30 - Math.random() * 260,
      vx: (Math.random() - 0.5) * 60,
      vy: 130 + Math.random() * 170,
      rot: Math.random() * 6.29,
      vr: (Math.random() - 0.5) * 9,
      w: 7 + Math.random() * 7,
      col: cols[i % cols.length],
      born: now(),
    });
  }
}

function drawConfetti(t) {
  if (!game.confetti.length) return;
  for (const p of game.confetti) {
    const age = SHOT ? 1.1 : t - p.born;
    const x = p.x + p.vx * age + Math.sin(age * 3 + p.rot) * 16;
    const y = p.y + p.vy * age;
    if (y > canvas.height + 30) continue;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(p.rot + p.vr * age);
    ctx.fillStyle = p.col;
    ctx.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2);
    ctx.restore();
  }
}

// ---- input ------------------------------------------------------------------

function canvasPoint(ev) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - r.left) * (canvas.width / r.width),
    y: (ev.clientY - r.top) * (canvas.height / r.height),
  };
}

canvas.addEventListener('pointerdown', (ev) => {
  const p = canvasPoint(ev);
  for (let side = 0; side < 2; side++) {
    const lx = p.x - PANEL_X[side], ly = p.y - PANEL_Y;
    if (lx >= 0 && lx <= PW && ly >= 0 && ly <= PH) {
      game.cross = { side, x: lx, y: ly, active: game.cross.active };
      markAt(side, lx, ly);
      return;
    }
  }
});

window.addEventListener('keydown', (ev) => {
  const k = ev.key;
  if (k >= '1' && k <= '4') { soundClick(); startLevel(Number(k) - 1); return; }
  if (k === 'h' || k === 'H') { useHint(); return; }
  if (k === 'r' || k === 'R') { if (game.screen !== 'title') { soundClick(); startLevel(game.levelIdx); } return; }
  if (k === 'm' || k === 'M') { el('muteBtn').textContent = toggleMute() ? '🔇' : '🔊'; return; }
  if (game.screen !== 'play') return;
  const step = ev.shiftKey ? 42 : 15;
  const c = game.cross;
  if (k.startsWith('Arrow')) {
    ev.preventDefault();
    c.active = true;
    if (k === 'ArrowLeft') c.x -= step;
    if (k === 'ArrowRight') c.x += step;
    if (k === 'ArrowUp') c.y -= step;
    if (k === 'ArrowDown') c.y += step;
    if (c.x < 0 && c.side === 1) { c.side = 0; c.x += PW; }
    if (c.x > PW && c.side === 0) { c.side = 1; c.x -= PW; }
    c.x = Math.max(0, Math.min(PW, c.x));
    c.y = Math.max(0, Math.min(PH, c.y));
  } else if (k === 'Enter' || k === ' ') {
    ev.preventDefault();
    c.active = true;
    markAt(c.side, c.x, c.y);
  } else if (k === 'Tab') {
    ev.preventDefault();
    c.active = true;
    c.side = 1 - c.side;
  }
});

el('hintBtn').addEventListener('click', useHint);
el('restartBtn').addEventListener('click', () => { soundClick(); startLevel(game.levelIdx); });
el('menuBtn').addEventListener('click', () => { soundClick(); showTitle(); });
el('muteBtn').addEventListener('click', () => { el('muteBtn').textContent = toggleMute() ? '🔇' : '🔊'; });
el('nextBtn').addEventListener('click', () => {
  soundClick();
  startLevel(game.levelIdx < LEVELS.length - 1 ? game.levelIdx + 1 : 0);
});
el('againBtn').addEventListener('click', () => { soundClick(); startLevel(game.levelIdx); });
el('winMenuBtn').addEventListener('click', () => { soundClick(); showTitle(); });

// ---- main loop + screenshot states ------------------------------------------

function frame() {
  const t = now();
  if (game.screen === 'play' && !SHOT) {
    if (game.lastTick !== null) game.elapsed += t - game.lastTick;
    game.lastTick = t;
    el('timer').textContent = fmtTime(game.elapsed);
    const urgent = game.elapsed > level().par;
    el('timer').classList.toggle('urgent', urgent);
  }
  drawBoard(t);
  requestAnimationFrame(frame);
}

function setupShot() {
  if (SHOT === 'start') {
    game.levelIdx = 2;
    game.stars = [3, 2, 0, 0];
    showTitle();
  } else if (SHOT === 'play') {
    const lv = Math.min(3, Math.max(0, Number(params.get('level') || 2)));
    startLevel(lv);
    const pre = lv === 2 ? [0, 1, 4, 6] : [0, 2];
    for (const i of pre) { game.found.add(i); game.foundAt.set(i, 0); }
    game.elapsed = 83;
    game.score = 1250;
    game.mistakes = 1;
    game.hintsLeft = 2;
    game.streak = 3;
    game.cross = { side: 1, x: 300, y: 452, active: true };
    showMessage('Found it! +120  ·  streak x3', 99);
    syncHud();
  } else if (SHOT === 'end') {
    startLevel(2);
    level().diffs.forEach((d, i) => { game.found.add(i); game.foundAt.set(i, 0); });
    game.elapsed = 124;
    game.score = 1640;
    game.mistakes = 1;
    game.stars = [3, 2, 3, 0];
    winLevel();
    game.score = 1640; // keep the staged score after the bonus math
    el('winStats').innerHTML =
      'Time <b>2:04</b> · Mistakes <b>1</b><br>Time bonus <b>+130</b> · Score <b>1640</b>';
    syncHud();
  }
}

if (SHOT) setupShot();
else showTitle();
syncHud();
requestAnimationFrame(frame);
