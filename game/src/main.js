// Mimi's Morning Market — spot 7 differences in 12 mornings, sambal streak x5,
// boss morning 12 differences. Raja Tikus sneaks changes into the right panel; find them all
// before the market bell. Each morning's weather changes one rule (sunny bonus,
// cloudy hints, rain/storm wrong-clicks, breeze lens). State: playing -> ledger -> next.
import { MORNINGS, PANEL_W, PANEL_H, buildMorningItems, morningTimerSeconds } from './scenes.js';
import { mutateMorning, quadrantName } from './mutations.js';
import { drawPanel, drawPanelLabel, drawFoundMarker, drawWrongMark, drawGoldenChili, rr, text, INK } from './render.js';
import { VIEW_W, VIEW_H, PANEL_Y, LEFT_X, RIGHT_X, drawBackground, drawTopBar, drawForecastStrip, drawBanner, drawLedger, drawFoundSpine, drawShop, mimiPose } from './hud.js';
import { attachInput } from './input.js';
import { basePoints, weatherRule, morningWorth, nextMultiplier, morningStars, questFor, questProgress, SHOP_ITEMS, GOLDEN_BONUS, FESTIVAL_COIN_BONUS, STEAL_SECONDS, reputationHearts } from './score.js';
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
  coins: 0, extraHints: 0, extraTime: 0, lensBonus: 0, muted: false,
  cleanFinds: 0, bestClean: 0, questDone: false, foundOrder: [],
  achievements: [], stealAt: 40, stolen: false,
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
  state.hintsMax = (state.morning.boss ? 2 : 3) + state.extraHints; // boss: scarcer help; shop adds
  state.extraHints = 0;
  state.hintsLeft = state.hintsMax; state.hintsUsed = 0; state.hintQuadrant = null;
  state.cleanFinds = 0; state.bestClean = 0; state.questDone = false; state.foundOrder = [];
  state.timerTotal = morningTimerSeconds(index, state.difficulty) + state.extraTime;
  state.extraTime = 0;
  state.secondsLeft = state.timerTotal;
  state.stealAt = Math.round(state.timerTotal * 0.45); // Raja steals 5s at this clock mark
  state.stolen = false;
  state.phase = 'playing'; state.finished = false;
  state.particles = []; state.popups = []; state.wrongMark = null; state.popAt = {};
  if (!keepScore) { state.score = 0; state.ledger = []; state.bestStreak = 0; state.coins = 0; state.lensBonus = 0; state.achievements = []; }
  if (state.morning.boss && !shot) playBoss();
  announce(`Morning ${index + 1}, ${state.morning.name}. Spot ${state.total} differences.`);
}

function unlock(id) {
  if (!state.achievements.includes(id)) state.achievements.push(id);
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
    const points = basePoints(state.morning.boss) * mult + (hit.golden ? GOLDEN_BONUS : 0);
    state.score += points;
    state.found += 1;
    state.foundOrder.push(hit.id);
    state.coins += (state.morning.boss ? 20 : 10) + (state.morning.festival ? FESTIVAL_COIN_BONUS : 0);
    unlock('first');
    if (hit.golden) unlock('golden');
    if (state.morning.festival) unlock('festival');
    if (state.morning.boss) unlock('boss');
    state.cleanFinds += 1; state.bestClean = Math.max(state.bestClean, state.cleanFinds);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    if (state.bestStreak >= 5) unlock('streak5');
    state.popAt[hit.id] = state.time;
    if (state.hintQuadrant === quadrantName(hit)) state.hintQuadrant = null;
    burst(hit.x, hit.y, 'left'); burst(hit.x, hit.y, 'right');
    for (const side of ['left', 'right']) {
      state.popups.push({ x: hit.x, y: hit.y - 52, side, label: `+${points}`, color: '#1faa3d', born: state.time });
    }
    const quest = questFor(state.morningIndex);
    if (!state.questDone && questProgress(quest, state) >= quest.target) {
      state.questDone = true; state.coins += quest.reward; unlock('quest');
    }
    playFind(state.streak);
    state.banner = { text: `+${points} PTS`, sub: `${hit.label} · ${state.total - state.found} LEFT`, until: state.time + 1.1, color: '#1faa3d' };
    announce(`Found: ${hit.label}. ${state.total - state.found} left.`);
    if (state.found >= state.total) clearMorning();
  } else {
    const already = state.differences.some((d) => d.found && Math.hypot(d.x - px, d.y - py) <= d.r);
    if (already) return;
    state.wrong += 1;
    state.cleanFinds = 0;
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
  state.ledger[state.morningIndex] = { stars, points: state.score - pointsBefore, hearts: reputationHearts(state) };
  state.coins += 25 + stars * 10;
  state.finished = state.morningIndex >= 11;
  state.phase = state.finished ? 'finished' : 'shop';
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

function buy(itemId) {
  const item = SHOP_ITEMS.find((i) => i.id === itemId);
  if (!item || state.coins < item.price) return;
  state.coins -= item.price;
  if (itemId === 'hint') state.extraHints += 1;
  else if (itemId === 'time') state.extraTime += 15;
  else state.lensBonus = Math.round((state.lensBonus + 0.2) * 10) / 10;
  playHint();
  announce(`Bought ${item.name}. ${state.coins} coins left.`);
}
function advance() {
  if (state.phase === 'shop' || state.phase === 'ledger') startMorning(state.morningIndex + 1);
  else if (state.phase === 'finished' || state.phase === 'timeup') startMorning(0, false);
}

attachInput(canvas, {
  onMove(pos) { state.mouse = pos; },
  onPress(pos) {
    if (state.phase === 'shop') {
      const card = SHOP_ITEMS.findIndex((item, i) => pos.x >= 250 + i * 275 && pos.x <= 505 + i * 275 && pos.y >= 272 && pos.y <= 462);
      if (card >= 0) { buy(SHOP_ITEMS[card].id); return; }
      const diff = [0, 1, 2].find((i) => pos.x >= 390 + i * 175 && pos.x <= 550 + i * 175 && pos.y >= 544 && pos.y <= 584);
      if (diff !== undefined) { state.difficulty = ['easy', 'normal', 'hard'][diff]; return; }
      if (pos.x >= 540 && pos.x <= 740 && pos.y >= 626 && pos.y <= 670) advance();
      return;
    }
    if (state.phase !== 'playing') { advance(); return; }
    const panel = panelAt(pos.x, pos.y);
    if (panel) markAt(panel.px, panel.py, panel.side);
  },
  onKey(key) {
    if (state.phase === 'shop' && (key === 'b' || key === 'n' || key === 't')) buy({ b: 'hint', n: 'lens', t: 'time' }[key]);
    else if (key === 'h') useHint();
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
      if (state.phase === 'playing') startMorning(state.morningIndex); // in shop: applies next morning
    } else if (key === '0') state.muted = toggleMute();
  },
});

// Screenshot presets: real mid-hunt states, frozen for the dossier stills.
function applyShot(name) {
  if (name === 'cover') {
    startMorning(3); // Fish Dock morning, hunt well under way
    state.score = 340; state.wrong = 1;
    state.achievements = ['first', 'quest', 'festival'];
    state.ledger = [{ stars: 3, points: 110, hearts: 5 }, { stars: 3, points: 95, hearts: 4 }, { stars: 2, points: 80, hearts: 4 }];
    for (let i = 0; i < 4; i++) { state.differences[i].found = true; state.popAt[state.differences[i].id] = -10; }
    state.found = 4; state.streak = 2; state.bestStreak = 3; state.coins = 120; state.cleanFinds = 2; state.bestClean = 2; state.foundOrder = [0, 1, 2, 3]; // next find pays 40 x3 = 120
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
    state.found = 2; state.streak = 2; state.bestStreak = 2; state.coins = 95; state.foundOrder = [0, 1]; state.hintsLeft = 2; state.hintsUsed = 1;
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
    state.ledger = Array.from({ length: 11 }, (_, i) => ({ stars: i % 3 === 2 ? 2 : 3, points: 220 + i * 18, hearts: i % 3 === 2 ? 4 : 5 }));
    for (const i of [0, 1, 2, 7, 8]) { state.differences[i].found = true; state.popAt[state.differences[i].id] = -10; }
    state.found = 5; state.streak = 3; state.bestStreak = 5; state.coins = 260; state.questDone = true; state.foundOrder = [0, 1, 2, 7, 8]; // next boss find pays 80 x4 = 320
    state.stolen = true; state.wrong = 1;
    state.achievements = ['first', 'streak5', 'golden', 'quest', 'festival', 'boss'];
    state.hintsLeft = 1; state.hintsUsed = 1;
    state.secondsLeft = 14; state.timerTotal = 60; // bell urgency pulsing
    state.mouse = { x: LEFT_X + 411, y: PANEL_Y + 364 }; // lens on the extra chili
    for (const side of ['left', 'right']) {
      state.popups.push({ x: state.differences[8].x, y: state.differences[8].y - 52, side, label: '+240', color: '#1faa3d', born: -0.25 });
    }
  } else if (name === 'shop') {
    startMorning(3); // Fish Dock cleared: spend coins before Bread & Cake
    state.score = 720; state.coins = 145; state.lastBonus = 94; state.wrong = 1; state.questDone = true;
    state.achievements = ['first', 'golden', 'quest', 'festival'];
    state.ledger = [{ stars: 3, points: 180, hearts: 5 }, { stars: 3, points: 165, hearts: 4 }, { stars: 2, points: 150, hearts: 4 }, { stars: 3, points: 225, hearts: 4 }];
    for (const d of state.differences) { d.found = true; state.popAt[d.id] = -10; }
    state.found = state.total; state.foundOrder = state.differences.map((d) => d.id);
    state.secondsLeft = 47; state.timerTotal = 89; // 47s x +2/sec = the +94 time bonus
    state.phase = 'shop';
  } else if (name === 'ledger') {
    startMorning(11);
    state.ledger = MORNINGS.map((m, i) => ({ stars: i % 3 === 2 ? 2 : 3, points: 420 + i * 35, hearts: i % 3 === 2 ? 4 : 5 }));
    state.achievements = ['first', 'streak5', 'golden', 'quest', 'festival', 'boss'];
    state.questDone = true; state.stolen = true;
    state.score = state.ledger.reduce((s, e) => s + e.points, 0);
    state.found = state.total; state.streak = 5; state.coins = 310; state.foundOrder = state.differences.map((d) => d.id); state.lastBonus = 78;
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
  const R = 58; const zoom = weatherRule(state.morning.weather).lensZoom + state.lensBonus;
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
    ctx.lineWidth = 11; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.lineWidth = 5.5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + R * 0.7, cy + R * 0.7);
    ctx.lineTo(cx + R * 0.7 + 17, cy + R * 0.7 + 17);
    ctx.lineWidth = 13; ctx.strokeStyle = '#7a4a21'; ctx.lineCap = 'round'; ctx.stroke();
    const chipX = ox + Math.max(78, Math.min(PANEL_W - 78, panel.px));
    rr(ctx, chipX - 82, cy - R - 34, 164, 30, 9);
    ctx.fillStyle = INK; ctx.fill();
    text(ctx, `TWIN LENS x${zoom.toFixed(1)}`, chipX, cy - R - 19, 17.5, '#ffd23e');
  }
}
function draw() {
  drawBackground(ctx);
  drawTopBar(ctx, state);
  const hint = state.hintQuadrant && state.time < state.hintUntil ? state.hintQuadrant : null;
  drawPanel(ctx, LEFT_X, PANEL_Y, state.morning, state.items, { label: 'MIMI LEFT IT', hintQuadrant: hint, pulse: state.time, mimiPose: mimiPose(state) });
  drawPanel(ctx, RIGHT_X, PANEL_Y, state.morning, state.twinItems, { label: 'RAJA TIKUS DID IT', hintQuadrant: hint, pulse: state.time, mimiPose: mimiPose(state) });
  // combo chain arcs linking found markers in find order, both panels
  for (const ox of [LEFT_X, RIGHT_X]) {
    const pts = state.foundOrder.map((id) => state.differences.find((d) => d.id === id)).filter(Boolean);
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1]; const b = pts[i];
      const mx = ox + (a.x + b.x) / 2; const my = PANEL_Y + Math.min(a.y, b.y) - 56;
      ctx.beginPath(); ctx.moveTo(ox + a.x, PANEL_Y + a.y);
      ctx.quadraticCurveTo(mx, my, ox + b.x, PANEL_Y + b.y);
      ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.stroke();
      ctx.lineWidth = 5; ctx.strokeStyle = '#f2762e'; ctx.setLineDash([12, 8]); ctx.stroke(); ctx.setLineDash([]);
    }
  }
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
  // golden chili redrawn over the lens so the +100 target always reads
  const goldenDiff = state.differences.find((d) => d.golden && !d.found);
  if (goldenDiff && state.phase === 'playing') drawGoldenChili(ctx, RIGHT_X + goldenDiff.x + 44, PANEL_Y + goldenDiff.y - 44);
  drawPanelLabel(ctx, LEFT_X, PANEL_Y, 'MIMI LEFT IT');
  drawPanelLabel(ctx, RIGHT_X, PANEL_Y, 'RAJA TIKUS DID IT');
  drawForecastStrip(ctx, state);
  if (state.banner && state.time < state.banner.until && state.phase === 'playing') {
    drawBanner(ctx, state.banner.text, state.banner.sub, state.banner.color);
  }
  if (state.phase === 'ledger' || state.phase === 'finished') drawLedger(ctx, state);
  if (state.phase === 'shop') drawShop(ctx, state);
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
      // rival event: once per morning Raja Tikus steals 5 seconds at the
      // clock mark shown on the strip, if differences still hide
      if (!state.stolen && state.found < state.total && state.secondsLeft <= state.stealAt) {
        state.stolen = true;
        state.secondsLeft = Math.max(0, state.secondsLeft - STEAL_SECONDS);
        state.banner = { text: 'RAJA STOLE 5s!', sub: 'The rat king grabbed the clock · keep spotting', until: state.time + 1.4, color: '#7c4dbd' };
        playWrong();
        announce('Raja Tikus stole 5 seconds.');
      }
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
    weather: state.morning.weather, festival: state.morning.festival || null, coins: state.coins, difficulty: state.difficulty, muted: state.muted, quest: questFor(state.morningIndex).label, questDone: state.questDone, lensBonus: state.lensBonus, extraHints: state.extraHints, extraTime: state.extraTime, hearts: reputationHearts(state), achievements: [...state.achievements], stealAt: state.stealAt, stolen: state.stolen, worth: morningWorth({ streak: state.streak, boss: state.morning.boss, left: state.total - state.found, secondsLeft: state.secondsLeft, bonusPerSecond: weatherRule(state.morning.weather).bonusPerSecond, goldenBonus: state.differences.some((d) => d.golden && !d.found) ? GOLDEN_BONUS : 0 }),
    differences: state.differences.map((d) => ({ kind: d.kind, label: d.label, found: d.found, golden: !!d.golden, x: d.x, y: d.y })),
  }),
};
requestAnimationFrame(frame);
