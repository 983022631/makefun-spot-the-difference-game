// game.js — Lantern Market: state, input, HUD, markers and overlays.
// Two near-identical festival pictures; click every difference before
// the lanterns burn down. Mouse, touch and keyboard all play.

import { LEVELS, PANEL_W, PANEL_H, levelDiffs } from './levels.js';
import { drawScene } from './scene.js';
import * as sfx from './audio.js';

const W = 1280, H = 720;
const PANEL_Y = 92;
const LEFT_X = 36, RIGHT_X = 664;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = {
  screen: 'title',          // title | playing | paused | won | lost
  levelIndex: 0,
  found: new Set(),
  secondsLeft: 0,
  hintsLeft: 0,
  score: 0,
  combo: 0,
  misses: 0,
  cursor: { x: PANEL_W / 2, y: PANEL_H / 2 },
  cursorSeen: false,
  hintKey: null,
  hintUntil: 0,
  shakeUntil: 0,
  missesFx: [],
  particles: [],
  floaters: [],
  message: '',
  messageUntil: 0,
  t: 0,
  frozen: false,
};

const level = () => LEVELS[state.levelIndex];
const diffs = () => levelDiffs(level());
const remaining = () => diffs().length - state.found.size;

function startLevel(index, keepScore = false) {
  state.levelIndex = index;
  state.found = new Set();
  state.secondsLeft = level().seconds;
  state.hintsLeft = level().hints;
  state.combo = 0;
  state.misses = 0;
  state.hintKey = null;
  state.missesFx = [];
  state.particles = [];
  state.floaters = [];
  if (!keepScore) state.score = 0;
  state.screen = 'playing';
  say(`${level().name} — find ${diffs().length} differences!`);
}

function say(text, seconds = 2.6) {
  state.message = text;
  state.messageUntil = state.t + seconds;
}

// ---------- core judgement ----------
export function judgeClick(x, y) {
  let best = null, bestDist = Infinity;
  for (const d of diffs()) {
    if (state.found.has(d.key)) continue;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist < d.r * level().clickRadius && dist < bestDist) {
      best = d; bestDist = dist;
    }
  }
  return best;
}

function attempt(x, y) {
  if (state.screen !== 'playing') return;
  const hit = judgeClick(x, y);
  if (hit) {
    state.found.add(hit.key);
    state.combo += 1;
    const gain = 100 + (state.combo - 1) * 20;
    state.score += gain;
    if (state.hintKey === hit.key) state.hintKey = null;
    burst(hit.x, hit.y);
    state.floaters.push({ x: hit.x, y: hit.y - 30, text: `+${gain}`, born: state.t });
    sfx.playFind(state.combo);
    say(`Found it — ${hit.label}. ${remaining()} to go.`);
    if (remaining() === 0) winLevel();
  } else {
    state.combo = 0;
    state.misses += 1;
    state.secondsLeft = Math.max(0, state.secondsLeft - 5);
    state.score = Math.max(0, state.score - 25);
    state.shakeUntil = state.t + 0.32;
    state.missesFx.push({ x, y, born: state.t });
    state.floaters.push({ x, y: y - 24, text: '-5s', born: state.t, bad: true });
    sfx.playMiss();
    say('Not there — five seconds melt away.');
    if (state.secondsLeft <= 0) loseLevel();
  }
}

function useHint() {
  if (state.screen !== 'playing' || state.hintsLeft <= 0) return;
  const open = diffs().filter((d) => !state.found.has(d.key));
  if (!open.length) return;
  const pick = open[Math.floor(Math.random() * open.length)];
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 50);
  state.hintKey = pick.key;
  state.hintUntil = state.t + 3.2;
  sfx.playHint();
  say('A lantern glows near one difference…');
}

function winLevel() {
  state.screen = 'won';
  const bonus = Math.round(state.secondsLeft) * 5;
  state.score += bonus;
  sfx.playWin();
  for (let i = 0; i < 5; i++) {
    burst(80 + i * 105, 120 + (i % 2) * 60, 26);
  }
}

function loseLevel() {
  state.screen = 'lost';
  sfx.playLose();
}

function stars() {
  if (state.misses === 0 && state.secondsLeft > level().seconds * 0.35) return 3;
  if (state.misses <= 3) return 2;
  return 1;
}

function burst(x, y, n = 18) {
  const cols = ['#ffd166', '#ff8fa3', '#8be0d4', '#ffb84d', '#fff3c4'];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 40 + Math.random() * 130;
    state.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 50,
      born: state.t, life: 0.7 + Math.random() * 0.5,
      col: cols[i % cols.length], r: 2 + Math.random() * 3,
    });
  }
}

// ---------- input ----------
const buttons = [];
function addButton(x, y, w, h, label, action, opts = {}) {
  buttons.push({ x, y, w, h, label, action, ...opts });
}

function canvasPos(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - rect.left) * (W / rect.width),
    y: (ev.clientY - rect.top) * (H / rect.height),
  };
}

canvas.addEventListener('pointerdown', (ev) => {
  canvas.focus();
  const p = canvasPos(ev);
  for (const b of buttons) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      sfx.playClick();
      b.action();
      return;
    }
  }
  if (state.screen === 'title') { startLevel(state.levelIndex); return; }
  const local = toPanel(p.x, p.y);
  if (local) {
    state.cursor = { x: local.x, y: local.y };
    attempt(local.x, local.y);
  }
});

canvas.addEventListener('pointermove', (ev) => {
  const p = canvasPos(ev);
  const local = toPanel(p.x, p.y);
  if (local) {
    state.cursor = { x: local.x, y: local.y };
    state.cursorSeen = true;
  }
});

function toPanel(px, py) {
  if (py < PANEL_Y || py > PANEL_Y + PANEL_H) return null;
  if (px >= LEFT_X && px <= LEFT_X + PANEL_W) return { x: px - LEFT_X, y: py - PANEL_Y };
  if (px >= RIGHT_X && px <= RIGHT_X + PANEL_W) return { x: px - RIGHT_X, y: py - PANEL_Y };
  return null;
}

window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  const step = ev.shiftKey ? 26 : 12;
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) ev.preventDefault();
  if (k === 'arrowleft' || k === 'a') moveCursor(-step, 0);
  else if (k === 'arrowright' || k === 'd') moveCursor(step, 0);
  else if (k === 'arrowup' || k === 'w') moveCursor(0, -step);
  else if (k === 'arrowdown' || k === 's') moveCursor(0, step);
  else if (k === ' ' || k === 'enter') {
    if (state.screen === 'title' || state.screen === 'won' || state.screen === 'lost') primaryAction();
    else attempt(state.cursor.x, state.cursor.y);
  }
  else if (k === 'h') useHint();
  else if (k === 'r') startLevel(state.levelIndex);
  else if (k === 'm') sfx.setMuted(!sfx.isMuted());
  else if (k === 'p' || k === 'escape') {
    if (state.screen === 'playing') state.screen = 'paused';
    else if (state.screen === 'paused') state.screen = 'playing';
  }
  else if (k >= '1' && k <= '3') startLevel(Number(k) - 1);
});

function moveCursor(dx, dy) {
  state.cursorSeen = true;
  state.cursor.x = Math.max(0, Math.min(PANEL_W, state.cursor.x + dx));
  state.cursor.y = Math.max(0, Math.min(PANEL_H, state.cursor.y + dy));
}

function primaryAction() {
  if (state.screen === 'won' && state.levelIndex < LEVELS.length - 1) {
    startLevel(state.levelIndex + 1, true);
  } else if (state.screen === 'won') {
    startLevel(0);
  } else {
    startLevel(state.levelIndex);
  }
}

// ---------- drawing ----------
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function text(str, x, y, size, colour, align = 'left', weight = 'bold') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function draw() {
  buttons.length = 0;
  const shake = state.t < state.shakeUntil
    ? Math.sin(state.t * 90) * 5 * (state.shakeUntil - state.t) : 0;

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#171e42');
  bg.addColorStop(1, '#0b1026');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  drawHeader();
  ctx.save();
  ctx.translate(shake, 0);
  drawPanel(LEFT_X, new Set());
  drawPanel(RIGHT_X, new Set(level().diffs));
  ctx.restore();
  drawDivider();
  drawFooter();

  if (state.screen === 'title') drawTitle();
  if (state.screen === 'paused') drawOverlay('Paused', 'The lanterns wait. Press P to keep hunting.', 'Resume', () => { state.screen = 'playing'; });
  if (state.screen === 'won') drawWin();
  if (state.screen === 'lost') drawOverlay('The lanterns burned down',
    `${remaining()} difference${remaining() === 1 ? '' : 's'} stayed hidden in ${level().name}.`,
    'Try this night again', () => startLevel(state.levelIndex));
}

function drawHeader() {
  drawMiniLantern(52, 38);
  text('Lantern Market', 78, 30, 30, '#ffe9b8');
  text(`Night ${level().id} · ${level().name} — spot the difference`, 79, 58, 15.5, '#aab4e8', 'left', 'normal');

  // the remaining counter, big and unmissable in the middle
  const label = state.screen === 'won' ? 'ALL FOUND!' : `${remaining()} LEFT TO FIND`;
  ctx.save();
  ctx.shadowColor = 'rgba(255,150,60,.55)';
  ctx.shadowBlur = 16;
  ctx.fillStyle = '#7a1f1f';
  rr(W / 2 - 158, 12, 316, 56, 28);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#ffb84d';
  ctx.lineWidth = 2.5;
  rr(W / 2 - 158, 12, 316, 56, 28);
  ctx.stroke();
  text(label, W / 2, 41, 29, '#fff3c4', 'center');
  // found pips under the counter
  const total = diffs().length;
  for (let i = 0; i < total; i++) {
    const x = W / 2 + (i - (total - 1) / 2) * 24;
    ctx.beginPath();
    ctx.arc(x, 80, 7, 0, Math.PI * 2);
    if (i < state.found.size) {
      ctx.fillStyle = '#ffd166';
      ctx.shadowColor = 'rgba(255,200,80,.9)';
      ctx.shadowBlur = 9;
      ctx.fill();
      ctx.shadowBlur = 0;
      text('✓', x, 80.5, 10, '#7a1f1f', 'center');
    } else {
      ctx.strokeStyle = '#5a66a8';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  // timer + score, right side
  const secs = Math.max(0, Math.ceil(state.secondsLeft));
  const mm = Math.floor(secs / 60), ss = String(secs % 60).padStart(2, '0');
  const urgent = state.screen === 'playing' && secs <= 30;
  text(`${mm}:${ss}`, W - 196, 32, 32, urgent ? '#ff7a6b' : '#ffe9b8', 'right');
  text('lantern time', W - 196, 58, 13.5, '#aab4e8', 'right', 'normal');
  const frac = Math.max(0, state.secondsLeft / level().seconds);
  ctx.fillStyle = '#232a5e';
  rr(W - 186, 22, 150, 12, 6); ctx.fill();
  ctx.fillStyle = urgent ? '#e8492f' : '#ffb84d';
  if (frac > 0) { rr(W - 186, 22, Math.max(12, 150 * frac), 12, 6); ctx.fill(); }
  text(`score ${state.score}`, W - 111, 56, 17, '#ffd166', 'center');
}

function drawMiniLantern(x, y) {
  ctx.save();
  ctx.shadowColor = 'rgba(255,150,60,.8)';
  ctx.shadowBlur = 14;
  const g = ctx.createRadialGradient(x, y, 2, x, y, 20);
  g.addColorStop(0, '#ffe3ae');
  g.addColorStop(1, '#e8492f');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, 15, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#8a5a1e';
  ctx.fillRect(x - 7, y - 23, 14, 5);
  ctx.fillRect(x - 7, y + 18, 14, 5);
}

function drawPanel(px, variants) {
  ctx.save();
  rr(px - 4, PANEL_Y - 4, PANEL_W + 8, PANEL_H + 8, 14);
  ctx.fillStyle = '#2a2140';
  ctx.fill();
  ctx.strokeStyle = '#ffb84d';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(px, PANEL_Y, PANEL_W, PANEL_H, 10);
  ctx.clip();
  ctx.translate(px, PANEL_Y);
  drawScene(ctx, level(), variants, state.t);
  drawMarkers();
  ctx.restore();
}

function drawMarkers() {
  // found: glowing ring + check badge on BOTH pictures
  for (const d of diffs()) {
    if (!state.found.has(d.key)) continue;
    const pulse = 1 + Math.sin(state.t * 3) * 0.04;
    ctx.save();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 4;
    ctx.shadowColor = 'rgba(255,190,60,.95)';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r * 0.82 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,243,196,.85)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r * 0.82 * pulse + 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    const bx = d.x + d.r * 0.62, by = d.y - d.r * 0.62;
    ctx.fillStyle = '#2e9e5b';
    ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#eaffea'; ctx.lineWidth = 2; ctx.stroke();
    text('✓', bx, by + 1, 16, '#ffffff', 'center');
    ctx.restore();
  }
  // hint: breathing ring on one unfound difference
  if (state.hintKey && state.t < state.hintUntil) {
    const d = diffs().find((v) => v.key === state.hintKey);
    if (d && !state.found.has(d.key)) {
      const r = d.r * (1.25 + Math.sin(state.t * 5) * 0.22);
      ctx.save();
      ctx.strokeStyle = '#57e6ff';
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]);
      ctx.lineDashOffset = -state.t * 40;
      ctx.shadowColor = 'rgba(87,230,255,.9)';
      ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }
  // miss flashes
  for (const m of state.missesFx) {
    const age = state.t - m.born;
    if (age > 0.7) continue;
    ctx.save();
    ctx.globalAlpha = 1 - age / 0.7;
    ctx.strokeStyle = '#ff5a4d';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const s = 15;
    ctx.beginPath();
    ctx.moveTo(m.x - s, m.y - s); ctx.lineTo(m.x + s, m.y + s);
    ctx.moveTo(m.x + s, m.y - s); ctx.lineTo(m.x - s, m.y + s);
    ctx.stroke();
    ctx.restore();
  }
  // particles + floaters (drawn on both panels, mirrored like the rings)
  for (const p of state.particles) {
    const age = state.t - p.born;
    if (age > p.life) continue;
    ctx.save();
    ctx.globalAlpha = 1 - age / p.life;
    ctx.fillStyle = p.col;
    ctx.beginPath();
    ctx.arc(p.x + p.vx * age, p.y + p.vy * age + 130 * age * age, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  for (const f of state.floaters) {
    const age = state.t - f.born;
    if (age > 1.15) continue;
    ctx.save();
    ctx.globalAlpha = 1 - age / 1.15;
    text(f.text, f.x, f.y - age * 42, 24, f.bad ? '#ff8a7a' : '#ffe9b8', 'center');
    ctx.restore();
  }
  // keyboard / mouse crosshair, mirrored on both pictures
  if (state.cursorSeen && state.screen === 'playing') {
    const { x, y } = state.cursor;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,243,196,.95)';
    ctx.lineWidth = 2.2;
    ctx.shadowColor = 'rgba(0,0,0,.7)';
    ctx.shadowBlur = 5;
    ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 25, y); ctx.lineTo(x - 9, y);
    ctx.moveTo(x + 9, y); ctx.lineTo(x + 25, y);
    ctx.moveTo(x, y - 25); ctx.lineTo(x, y - 9);
    ctx.moveTo(x, y + 9); ctx.lineTo(x, y + 25);
    ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

function drawDivider() {
  ctx.fillStyle = '#7a1f1f';
  ctx.beginPath(); ctx.arc(W / 2, PANEL_Y + PANEL_H / 2, 27, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffb84d'; ctx.lineWidth = 2.5; ctx.stroke();
  text('vs', W / 2, PANEL_Y + PANEL_H / 2 + 1, 21, '#fff3c4', 'center');
}

function drawButton(x, y, w, h, label, action, active = false) {
  ctx.fillStyle = active ? '#7a1f1f' : '#232a5e';
  rr(x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = active ? '#ffb84d' : '#46539e';
  ctx.lineWidth = 2;
  rr(x, y, w, h, 10); ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, 16.5, active ? '#ffe9b8' : '#c9d2ff', 'center');
  addButton(x, y, w, h, label, action);
}

function drawFooter() {
  const y = 666, h = 40;
  drawButton(36, y, 168, h, `Hint  ✦ ${state.hintsLeft}  [H]`, useHint, state.hintsLeft > 0);
  drawButton(216, y, 150, h, 'Restart  [R]', () => startLevel(state.levelIndex));
  drawButton(378, y, 150, h, sfx.isMuted() ? 'Sound off [M]' : 'Sound on [M]',
    () => sfx.setMuted(!sfx.isMuted()));
  LEVELS.forEach((lv, i) => {
    drawButton(552 + i * 62, y, 54, h, `${i + 1}`, () => startLevel(i), i === state.levelIndex);
  });
  if (state.message && state.t < state.messageUntil) {
    text(state.message, 760, y + 20, 17, '#ffe9b8', 'left', 'normal');
  } else {
    text('Click either picture · arrows + Space work too · wrong clicks cost 5s',
      760, y + 20, 15.5, '#8b96cc', 'left', 'normal');
  }
}

function drawOverlay(title, body, buttonLabel, action) {
  ctx.fillStyle = 'rgba(8,10,28,.62)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#1b224e';
  rr(W / 2 - 300, 218, 600, 264, 20); ctx.fill();
  ctx.strokeStyle = '#ffb84d'; ctx.lineWidth = 2.5;
  rr(W / 2 - 300, 218, 600, 264, 20); ctx.stroke();
  drawMiniLantern(W / 2, 282);
  text(title, W / 2, 336, 36, '#ffe9b8', 'center');
  text(body, W / 2, 378, 18, '#c9d2ff', 'center', 'normal');
  drawButton(W / 2 - 140, 410, 280, 48, buttonLabel, action, true);
}

function drawTitle() {
  ctx.fillStyle = 'rgba(8,10,28,.45)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(27,34,78,.96)';
  rr(W / 2 - 340, 150, 680, 400, 22); ctx.fill();
  ctx.strokeStyle = '#ffb84d'; ctx.lineWidth = 2.5;
  rr(W / 2 - 340, 150, 680, 400, 22); ctx.stroke();
  drawMiniLantern(W / 2, 216);
  text('Lantern Market', W / 2, 272, 52, '#ffe9b8', 'center');
  text('S P O T   T H E   D I F F E R E N C E', W / 2, 312, 19, '#ffb84d', 'center');
  text('Two festival pictures, side by side — almost the same.', W / 2, 352, 19, '#e6eaff', 'center', 'normal');
  text('Click every difference on either picture before the lanterns burn down.', W / 2, 382, 17, '#c9d2ff', 'center', 'normal');
  text('Three nights · 8, 9 then 10 differences · hints glow · wrong clicks cost 5 seconds', W / 2, 412, 15.5, '#8b96cc', 'center', 'normal');
  drawButton(W / 2 - 150, 444, 300, 54, '▶  Start night one', () => startLevel(0), true);
}

function drawWin() {
  const last = state.levelIndex === LEVELS.length - 1;
  ctx.fillStyle = 'rgba(8,10,28,.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#1b224e';
  rr(W / 2 - 320, 196, 640, 316, 20); ctx.fill();
  ctx.strokeStyle = '#ffb84d'; ctx.lineWidth = 2.5;
  rr(W / 2 - 320, 196, 640, 316, 20); ctx.stroke();
  text(last ? 'The whole fair is yours!' : `${level().name} — cleared!`, W / 2, 252, 38, '#ffe9b8', 'center');
  const s = stars();
  for (let i = 0; i < 3; i++) {
    text(i < s ? '★' : '☆', W / 2 + (i - 1) * 64, 306, 52, i < s ? '#ffd166' : '#46539e', 'center');
  }
  const secs = Math.max(0, Math.ceil(state.secondsLeft));
  text(`All ${diffs().length} differences found · ${secs}s of lantern light to spare`,
    W / 2, 352, 18.5, '#e6eaff', 'center', 'normal');
  text(`Misses ${state.misses} · score ${state.score}`, W / 2, 382, 17, '#c9d2ff', 'center', 'normal');
  drawButton(W / 2 - 280, 420, 260, 50, last ? 'Play the fair again' : 'Next night  ▶',
    primaryAction, true);
  drawButton(W / 2 + 20, 420, 260, 50, 'Replay this night',
    () => startLevel(state.levelIndex, true));
}

// ---------- main loop ----------
let lastTs = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTs) / 1000);
  lastTs = now;
  if (!state.frozen) {
    state.t += dt;
    if (state.screen === 'playing') {
      state.secondsLeft -= dt;
      if (state.secondsLeft <= 0) {
        state.secondsLeft = 0;
        loseLevel();
      }
    }
    state.particles = state.particles.filter((p) => state.t - p.born < p.life);
    state.floaters = state.floaters.filter((f) => state.t - f.born < 1.15);
    state.missesFx = state.missesFx.filter((m) => state.t - m.born < 0.7);
  }
  draw();
  requestAnimationFrame(frame);
}

// ---------- screenshot staging (?shot=…) ----------
// Deterministic real-game states for the entry screenshots: the same code
// paths a player reaches, posed mid-hunt with markers and counter showing.
function stageShot(name) {
  state.frozen = true;
  state.t = 4.2;
  if (name === 'play') {
    startLevel(0);
    state.found = new Set(['moonShape', 'bigLantern', 'fishCount']);
    state.secondsLeft = 132;
    state.score = 340;
    state.cursor = { x: 356, y: 152 };
    state.cursorSeen = true;
    say('Found it — the dried fish. 5 to go.', 99);
  } else if (name === 'hint') {
    startLevel(1);
    state.found = new Set(['awningStripe', 'windowDark', 'balloonExtra', 'bigLantern']);
    state.secondsLeft = 98;
    state.score = 720;
    state.hintsLeft = 2;
    state.hintKey = 'lanternGone';
    state.hintUntil = state.t + 99;
    state.cursor = { x: 452, y: 178 };
    state.cursorSeen = true;
    say('A lantern glows near one difference…', 99);
  } else if (name === 'level3') {
    startLevel(2);
    state.found = new Set(['brightStar', 'catOnRoof', 'signGlyph', 'steamSwirl', 'bulbColour']);
    state.secondsLeft = 74;
    state.score = 1180;
    state.hintsLeft = 1;
    state.cursor = { x: 492, y: 74 };
    state.cursorSeen = true;
    say('First snow — 5 differences still hiding.', 99);
  } else if (name === 'win') {
    startLevel(0);
    state.found = new Set(level().diffs);
    state.secondsLeft = 87;
    state.misses = 1;
    state.score = 1245;
    state.screen = 'won';
    say('Every difference found — the market glows on.', 99);
  }
  state.messageUntil = state.t + 99;
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);
else startLevel(0), state.screen = 'title';

function fitCanvas() {
  // Screenshot staging renders at the canvas's native 1280×720 so the
  // entry pictures are pixel-true; normal play scales to fit the window.
  if (shot) {
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    canvas.style.position = 'fixed';
    canvas.style.left = '0';
    canvas.style.top = '0';
    canvas.style.borderRadius = '0';
    return;
  }
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();
canvas.focus();
requestAnimationFrame(frame);
