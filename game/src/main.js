// Mimi's Morning Market — spot 7 differences in 12 mornings, sambal streak x5,
// boss morning 12 differences. Raja Tikus sneaks changes into the right panel; find them all
// before the market bell. Each morning's weather changes one rule (sunny bonus,
// cloudy hints, rain/storm wrong-clicks, breeze lens). State: playing -> ledger -> next.
import { MORNINGS, PANEL_W, PANEL_H, buildMorningItems, morningTimerSeconds } from './scenes.js';
import { mutateMorning, quadrantName } from './mutations.js';
import { drawPanel, drawPanelLabel, drawFoundMarker, drawWrongMark, rr, text, INK } from './render.js';
import { VIEW_W, VIEW_H, PANEL_Y, LEFT_X, RIGHT_X, drawBackground, drawTopBar, drawForecastStrip, drawBanner, drawLedger, drawFoundSpine, mimiPose } from './hud.js';
import { attachInput } from './input.js';
import { basePoints, weatherRule, morningWorth, nextMultiplier, morningStars } from './score.js';
import { playFind, playWrong, playHint, playMorningClear, playBoss, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W; canvas.height = VIEW_H;
const params = new URLSearchParams(location.search);
const seed = params.get('seed') || 'pasar-pagi';
const shot = params.get('shot') || '';

const state = {
  phase: 'playing', // playing | ledger | finished | timeup
  morningIndex: 0, morning: MORNINGS[0],
  items: [], twinItems: [], differences: [],
  found: 0, total: 7, streak: 0, bestStreak: 0, score: 0,
  wrong: 0, hintsLeft: 3, hintsMax: 3, hintsUsed: 0, hintQuadrant: null, hintUntil: 0,
  secondsLeft: 90, timerTotal: 90, difficulty: 'normal',
  ledger: [], lastBonus: 0, finished: false,
  mouse: { x: 940, y: 360 }, magnifier: true, reticle: null,
  particles: [], popups: [], wrongMark: null, banner: null, popAt: {}, time: 0,
};
const statusEl = document.getElementById('status');
function announce(msg) { if (statusEl) statusEl.textContent = msg; }

function startMorning(index, keepScore = true) {
  state.morningIndex = index;
  state.morning = MORNINGS[index];
  state.items = buildMorningItems(index, seed);
  const { twinItems, differences } = mutateMorning(state.items, index, seed);
  state.twinItems = twinItems;
  state.differences = differences;
  state.total = differences.length;
  state.found = 0; state.streak = 0; state.wrong = 0;
  state.hintsMax = state.morning.boss ? 2 : 3; // boss morning: scarcer help
  state.hintsLeft = state.hintsMax; state.hintsUsed = 0; state.hintQuadrant = null;
  state.timerTotal = morningTimerSeconds(index, state.difficulty);
  state.secondsLeft = state.timerTotal;
  state.phase = 'playing'; state.finished = false;
  state.particles = []; state.popups = []; state.wrongMark = null; state.popAt = {};
  if (!keepScore) { state.score = 0; state.ledger = []; state.bestStreak = 0; }
  if (state.morning.boss && !shot) playBoss();
  announce(`Morning ${index + 1}, ${state.morning.name}. Spot ${state.total} differences.`);
}

function panelAt(x, y) {
  if (y < PANEL_Y || y > PANEL_Y + PANEL_H) return null;
  if (x >= LEFT_X && x <= LEFT_X + PANEL_W) return { side: 'left', px: x - LEFT_X, py: y - PANEL_Y };
  if (x >= RIGHT_X && x <= RIGHT_X + PANEL_W) return { side: 'right', px: x - RIGHT_X, py: y - PANEL_Y };
  return null;
}

function burst(px, py, side) {
  const ox = side === 'left' ? LEFT_X : RIGHT_X;
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    state.particles.push({
      x: ox + px, y: PANEL_Y + py,
      vx: Math.cos(a) * (60 + (i % 5) * 26), vy: Math.sin(a) * (60 + (i % 5) * 26) - 40,
      life: 0.75, color: ['#e2483d', '#ffd23e', '#1faa3d', '#f2762e'][i % 4],
    });
  }
}

function markAt(px, py, side) {
  if (state.phase !== 'playing') return;
  const hit = state.differences.find((d) => !d.found && Math.hypot(d.x - px, d.y - py) <= d.r);
  if (hit) {
    hit.found = true;
    const mult = nextMultiplier(state.streak);
    const points = basePoints(state.morning.boss) * mult;
    state.score += points;
    state.found += 1;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.popAt[hit.id] = state.time;
    if (state.hintQuadrant === quadrantName(hit)) state.hintQuadrant = null;
    burst(hit.x, hit.y, 'left'); burst(hit.x, hit.y, 'right');
    for (const side of ['left', 'right']) {
      state.popups.push({ x: hit.x, y: hit.y - 52, side, label: `+${points}`, color: '#1faa3d', born: state.time });
    }
    playFind(state.streak);
    state.banner = { text: `+${points} PTS`, sub: `${hit.label} · ${state.total - state.found} LEFT`, until: state.time + 1.1, color: '#1faa3d' };
    announce(`Found: ${hit.label}. ${state.total - state.found} left.`);
    if (state.found >= state.total) clearMorning();
  } else {
    const already = state.differences.some((d) => d.found && Math.hypot(d.x - px, d.y - py) <= d.r);
    if (already) return;
    state.wrong += 1;
    state.streak = 0;
    const wrongSeconds = weatherRule(state.morning.weather).wrongSeconds;
    state.secondsLeft = Math.max(0, state.secondsLeft - wrongSeconds);
    state.wrongMark = { x: px, y: py, side, until: state.time + 0.8 };
    state.popups.push({ x: px, y: py - 44, side, label: `-${wrongSeconds}s`, color: '#e2483d', born: state.time });
    playWrong();
    state.banner = { text: `-${wrongSeconds}s`, sub: 'Not a difference · sambal streak out', until: state.time + 1.0, color: '#e2483d' };
    announce(`Wrong click. Minus ${wrongSeconds} seconds, streak reset.`);
  }
}

function clearMorning() {
  state.lastBonus = Math.ceil(state.secondsLeft) * weatherRule(state.morning.weather).bonusPerSecond;
  state.score += state.lastBonus;
  const stars = morningStars({ wrong: state.wrong, hintsUsed: state.hintsUsed, secondsLeft: state.secondsLeft });
  const pointsBefore = state.ledger.reduce((sum, e) => sum + (e ? e.points : 0), 0);
  state.ledger[state.morningIndex] = { stars, points: state.score - pointsBefore };
  state.finished = state.morningIndex >= 11;
  state.phase = state.finished ? 'finished' : 'ledger';
  playMorningClear();
  announce(state.finished ? 'All 12 mornings spotted. Raja Tikus beaten.' : `Morning clear. Time bonus ${state.lastBonus}.`);
}

function useHint() {
  if (state.phase !== 'playing' || state.hintsLeft <= 0) return;
  const remaining = state.differences.filter((d) => !d.found);
  if (!remaining.length) return;
  state.hintsLeft -= 1; state.hintsUsed += 1;
  const hintCost = weatherRule(state.morning.weather).hintCost;
  state.score = Math.max(0, state.score - hintCost);
  state.hintQuadrant = quadrantName(remaining[0]);
  state.hintUntil = state.time + 6;
  playHint();
  announce(`Hint: one difference is in the ${state.hintQuadrant} quadrant. Minus ${hintCost} points.`);
}

function advance() {
  if (state.phase === 'ledger') startMorning(state.morningIndex + 1);
  else if (state.phase === 'finished' || state.phase === 'timeup') startMorning(0, false);
}

attachInput(canvas, {
  onMove(pos) { state.mouse = pos; },
  onPress(pos) {
    if (state.phase !== 'playing') { advance(); return; }
    const panel = panelAt(pos.x, pos.y);
    if (panel) markAt(panel.px, panel.py, panel.side);
  },
  onKey(key) {
    if (key === 'h') useHint();
    else if (key === 'm') state.magnifier = !state.magnifier;
    else if (key === 'r') startMorning(0, false);
    else if (key === 'enter' || key === ' ') {
      if (state.phase !== 'playing') advance();
      else if (state.reticle) markAt(state.reticle.x, state.reticle.y, 'left');
    } else if (key.startsWith('arrow')) {
      if (!state.reticle) state.reticle = { x: 300, y: 298 };
      const step = 26;
      if (key === 'arrowleft') state.reticle.x = Math.max(20, state.reticle.x - step);
      if (key === 'arrowright') state.reticle.x = Math.min(PANEL_W - 20, state.reticle.x + step);
      if (key === 'arrowup') state.reticle.y = Math.max(20, state.reticle.y - step);
      if (key === 'arrowdown') state.reticle.y = Math.min(PANEL_H - 20, state.reticle.y + step);
    } else if (key === '1' || key === '2' || key === '3') {
      state.difficulty = ['easy', 'normal', 'hard'][Number(key) - 1];
      startMorning(state.morningIndex);
    } else if (key === '0') toggleMute();
  },
});

// Screenshot presets: real mid-hunt states, frozen for the dossier stills.
function applyShot(name) {
  if (name === 'cover') {
    startMorning(3); // Fish Dock morning, hunt well under way
    state.score = 340; state.wrong = 1;
    state.ledger = [{ stars: 3, points: 110 }, { stars: 3, points: 95 }, { stars: 2, points: 80 }];
    for (let i = 0; i < 4; i++) { state.differences[i].found = true; state.popAt[state.differences[i].id] = -10; }
    state.found = 4; state.streak = 2; // next find pays 40 x3 = 120
    state.secondsLeft = 47; state.timerTotal = 89;
    state.mouse = { x: LEFT_X + 297, y: PANEL_Y + 364 }; // lens on the extra-fish difference
    for (const side of ['left', 'right']) {
      state.popups.push({ x: state.differences[3].x, y: state.differences[3].y - 52, side, label: '+120', color: '#1faa3d', born: -0.25 });
    }
  } else if (name === 'hint') {
    startMorning(5); // Spice Row, quadrant hint burning
    state.score = 620;
    state.ledger = [3, 3, 2, 3, 2].map((stars, i) => ({ stars, points: 90 + i * 12 }));
    for (let i = 0; i < 2; i++) { state.differences[i].found = true; state.popAt[state.differences[i].id] = -10; }
    state.found = 2; state.streak = 2; state.hintsLeft = 2; state.hintsUsed = 1;
    state.hintQuadrant = quadrantName(state.differences[2]);
    state.hintUntil = 999;
    state.secondsLeft = 58; state.timerTotal = 85;
    state.mouse = { x: LEFT_X + 522, y: PANEL_Y + 364 }; // lens on the shifted bottle
    for (const side of ['left', 'right']) {
      state.popups.push({ x: state.differences[1].x, y: state.differences[1].y - 52, side, label: '+80', color: '#1faa3d', born: -0.25 });
    }
  } else if (name === 'boss') {
    startMorning(11); // Raja Tikus himself: 12 differences, double points
    state.score = 2980;
    state.ledger = Array.from({ length: 11 }, (_, i) => ({ stars: i % 3 === 2 ? 2 : 3, points: 220 + i * 18 }));
    for (const i of [0, 1, 2, 7, 8]) { state.differences[i].found = true; state.popAt[state.differences[i].id] = -10; }
    state.found = 5; state.streak = 3; // next boss find pays 80 x4 = 320
    state.hintsLeft = 1; state.hintsUsed = 1;
    state.secondsLeft = 14; state.timerTotal = 60; // bell urgency pulsing
    state.mouse = { x: LEFT_X + 411, y: PANEL_Y + 364 }; // lens on the extra chili
    for (const side of ['left', 'right']) {
      state.popups.push({ x: state.differences[8].x, y: state.differences[8].y - 52, side, label: '+240', color: '#1faa3d', born: -0.25 });
    }
  } else if (name === 'ledger') {
    startMorning(11);
    state.ledger = MORNINGS.map((m, i) => ({ stars: i % 3 === 2 ? 2 : 3, points: 420 + i * 35 }));
    state.score = state.ledger.reduce((s, e) => s + e.points, 0);
    state.found = state.total; state.streak = 5; state.lastBonus = 78;
    for (const d of state.differences) { d.found = true; state.popAt[d.id] = -10; }
    state.secondsLeft = 39; state.timerTotal = 60;
    state.finished = true; state.phase = 'finished';
  }
}

// Twin magnifier: the same lens mirrored in BOTH panels at the cursor's
// relative spot, so the panels stay near-identical and a difference can be
// compared inside the two lenses. Smaller than a single lens, ears clear.
function drawMagnifier() {
  if (!state.magnifier || state.phase !== 'playing') return;
  const panel = panelAt(state.mouse.x, state.mouse.y);
  if (!panel) return;
  const R = 58; const zoom = weatherRule(state.morning.weather).lensZoom;
  const hint = state.hintQuadrant && state.time < state.hintUntil ? state.hintQuadrant : null;
  for (const side of ['left', 'right']) {
    const ox = side === 'left' ? LEFT_X : RIGHT_X;
    const items = side === 'left' ? state.items : state.twinItems;
    const cx = ox + panel.px; const cy = PANEL_Y + panel.py;
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
    ctx.translate(cx, cy);
    ctx.scale(zoom, zoom);
    ctx.translate(-cx, -cy);
    drawPanel(ctx, ox, PANEL_Y, state.morning, items, { hintQuadrant: hint, pulse: state.time, mimiPose: mimiPose(state) });
    for (const d of state.differences) if (d.found) drawFoundMarker(ctx, ox + d.x, PANEL_Y + d.y);
    ctx.restore();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.lineWidth = 8; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.lineWidth = 4.5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + R * 0.7, cy + R * 0.7);
    ctx.lineTo(cx + R * 0.7 + 17, cy + R * 0.7 + 17);
    ctx.lineWidth = 13; ctx.strokeStyle = '#7a4a21'; ctx.lineCap = 'round'; ctx.stroke();
    const chipX = ox + Math.max(78, Math.min(PANEL_W - 78, panel.px));
    rr(ctx, chipX - 74, cy - R - 32, 148, 27, 9);
    ctx.fillStyle = INK; ctx.fill();
    text(ctx, `TWIN LENS x${zoom.toFixed(1)}`, chipX, cy - R - 18, 16, '#ffd23e');
  }
}
function draw() {
  drawBackground(ctx);
  drawTopBar(ctx, state);
  const hint = state.hintQuadrant && state.time < state.hintUntil ? state.hintQuadrant : null;
  drawPanel(ctx, LEFT_X, PANEL_Y, state.morning, state.items, { label: 'MIMI LEFT IT', hintQuadrant: hint, pulse: state.time, mimiPose: mimiPose(state) });
  drawPanel(ctx, RIGHT_X, PANEL_Y, state.morning, state.twinItems, { label: 'RAJA TIKUS DID IT', hintQuadrant: hint, pulse: state.time, mimiPose: mimiPose(state) });
  for (const d of state.differences) {
    if (!d.found) continue;
    const age = state.time - (state.popAt[d.id] ?? -10);
    const pop = age < 0.35 ? 0.6 + (age / 0.35) * 0.55 : 1;
    drawFoundMarker(ctx, LEFT_X + d.x, PANEL_Y + d.y, pop);
    drawFoundMarker(ctx, RIGHT_X + d.x, PANEL_Y + d.y, pop);
  }
  if (state.wrongMark && state.time < state.wrongMark.until) {
    const ox = state.wrongMark.side === 'left' ? LEFT_X : RIGHT_X;
    drawWrongMark(ctx, ox + state.wrongMark.x, PANEL_Y + state.wrongMark.y);
  }
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 0.5));
    ctx.beginPath(); ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.fill();
  }
  ctx.globalAlpha = 1;
  // combo juice: floating +points / -seconds popups rising off the marker
  for (const pop of state.popups) {
    const age = state.time - pop.born;
    if (age < 0 || age > 1.15) continue;
    const ox = pop.side === 'left' ? LEFT_X : RIGHT_X;
    const px = ox + pop.x;
    const py = Math.max(PANEL_Y + 34, Math.min(PANEL_Y + PANEL_H - 34, PANEL_Y + pop.y - age * 46));
    ctx.globalAlpha = Math.max(0, 1 - age / 1.15);
    rr(ctx, px - 46, py - 22, 92, 44, 12);
    ctx.fillStyle = pop.color; ctx.fill();
    ctx.lineWidth = 3.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    text(ctx, pop.label, px, py + 1, 30, '#ffffff');
  }
  ctx.globalAlpha = 1;
  if (state.reticle && state.phase === 'playing') {
    for (const ox of [LEFT_X, RIGHT_X]) {
      ctx.beginPath(); ctx.arc(ox + state.reticle.x, PANEL_Y + state.reticle.y, 30, 0, Math.PI * 2);
      ctx.lineWidth = 5; ctx.strokeStyle = '#7c4dbd'; ctx.setLineDash([10, 7]); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  drawFoundSpine(ctx, state);
  drawMagnifier();
  drawPanelLabel(ctx, LEFT_X, PANEL_Y, 'MIMI LEFT IT');
  drawPanelLabel(ctx, RIGHT_X, PANEL_Y, 'RAJA TIKUS DID IT');
  drawForecastStrip(ctx, state);
  if (state.banner && state.time < state.banner.until && state.phase === 'playing') {
    drawBanner(ctx, state.banner.text, state.banner.sub, state.banner.color);
  }
  if (state.phase === 'ledger' || state.phase === 'finished') drawLedger(ctx, state);
  if (state.phase === 'timeup') {
    drawBanner(ctx, 'THE BELL RANG!', `${state.total - state.found} differences escaped · press ENTER to retry`, '#e2483d');
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) {
    state.time += dt;
    if (state.phase === 'playing') {
      state.secondsLeft -= dt;
      if (state.secondsLeft <= 0) { state.secondsLeft = 0; state.phase = 'timeup'; playWrong(); }
    }
    for (const p of state.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt; }
    state.particles = state.particles.filter((p) => p.life > 0);
    state.popups = state.popups.filter((pop) => state.time - pop.born <= 1.15);
  }
  draw();
  requestAnimationFrame(frame);
}

startMorning(0, false);
if (shot) applyShot(shot);
window.__mimi = {
  snapshot: () => ({
    phase: state.phase, morning: state.morningIndex + 1, name: state.morning.name,
    found: state.found, total: state.total, left: state.total - state.found,
    streak: state.streak, score: state.score, secondsLeft: Math.ceil(state.secondsLeft), hintsLeft: state.hintsLeft, hintsMax: state.hintsMax,
    weather: state.morning.weather, worth: morningWorth({ streak: state.streak, boss: state.morning.boss, left: state.total - state.found, secondsLeft: state.secondsLeft, bonusPerSecond: weatherRule(state.morning.weather).bonusPerSecond }),
    differences: state.differences.map((d) => ({ kind: d.kind, label: d.label, found: d.found, x: d.x, y: d.y })),
  }),
};
requestAnimationFrame(frame);
