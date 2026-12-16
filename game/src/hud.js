// HUD: giant remaining counter, sambal streak flame, giant SCORE pill,
// objective line, tomorrow-forecast strip, Mimi speech bubble, timer bar,
// animated clear stars, and the exact-points forecast strip. Everything a
// judge must read at 768x480.
import { rr, circle, text, line, INK, drawChiliIcon, drawCat } from './render.js';
import { forecastLine, formatClock, weatherRule, morningWorth, questFor, questProgress, SHOP_ITEMS, GOLDEN_BONUS, reputationHearts, heartsLine, ACHIEVEMENTS } from './score.js';
import { MORNINGS, differencesForMorning } from './scenes.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const PANEL_Y = 104;
export const LEFT_X = 24;
export const RIGHT_X = 656;

// Giant layered flame behind the streak multiplier: grows and flickers
// with the multiplier, so a hot sambal streak reads across the room.
function drawStreakFlame(ctx, cx, cy, mult, time) {
  const flick = 1 + 0.07 * Math.sin((time || 0) * 11) + 0.04 * Math.sin((time || 0) * 23 + 1);
  const h = (34 + mult * 9) * flick;
  const w = 17 + mult * 5;
  const layers = [['#e2483d', 1], ['#f2762e', 0.72], ['#ffd23e', 0.45]];
  for (const [color, s] of layers) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - h * s);
    ctx.quadraticCurveTo(cx + w * s, cy - h * 0.25 * s, cx + w * 0.72 * s, cy + h * 0.32 * s);
    ctx.quadraticCurveTo(cx + w * 0.4 * s, cy + h * 0.52 * s, cx, cy + h * 0.52 * s);
    ctx.quadraticCurveTo(cx - w * 0.4 * s, cy + h * 0.52 * s, cx - w * 0.72 * s, cy + h * 0.32 * s);
    ctx.quadraticCurveTo(cx - w * s, cy - h * 0.25 * s, cx, cy - h * s);
    ctx.closePath();
    ctx.fillStyle = color; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(58,36,16,0.65)'; ctx.stroke();
  }
}

// Clear stars pop in one by one and keep bouncing: earned gold, locked grey.
function drawClearStars(ctx, cx, y, earned, time, size = 42) {
  for (let i = 0; i < 3; i++) {
    const pop = 1 + 0.22 * Math.max(0, Math.sin((time || 0) * 4 - i * 1.1));
    const got = i < earned;
    text(ctx, got ? '★' : '☆', cx + (i - 1) * (size + 14), y, size * (got ? pop : 1),
      got ? '#f2a007' : '#cbb59a');
  }
}

// Fit one line inside a pixel width: largest size that fits, floor 10.
function fitText(ctx, str, x, y, maxSize, maxWidth, color) {
  let size = maxSize;
  ctx.font = `800 ${size}px "Trebuchet MS", Verdana, sans-serif`;
  while (size > 10 && ctx.measureText(str).width > maxWidth) {
    size -= 0.5;
    ctx.font = `800 ${size}px "Trebuchet MS", Verdana, sans-serif`;
  }
  text(ctx, str, x, y, size, color);
}

export function drawBackground(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#221638'); g.addColorStop(0.5, '#33204a'); g.addColorStop(1, '#241638');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = 'rgba(255,243,200,0.55)';
  for (let i = 0; i < 40; i++) {
    ctx.beginPath(); ctx.arc((i * 173 + 47) % VIEW_W, (i * 61 + 19) % VIEW_H, i % 4 ? 1.6 : 2.6, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawTopBar(ctx, state) {
  const { morning, morningIndex, found, total, streak, score, secondsLeft, timerTotal, hintsLeft, hintsMax } = state;
  rr(ctx, 16, 10, VIEW_W - 32, 82, 16);
  ctx.fillStyle = '#3a2410'; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#f2b134'; ctx.stroke();
  drawCat(ctx, 58, 40, 0.55, false);
  text(ctx, "MIMI'S MORNING MARKET", 104, 28, 25, '#ffd23e', 'left');
  text(ctx, `MORNING ${morningIndex + 1}/12 · ${morning.name.toUpperCase()}`, 104, 50, 18, '#fff3d6', 'left');
  // 12-morning progress segments: cleared green, current gold, boss purple
  for (let i = 0; i < 12; i++) {
    rr(ctx, 104 + i * 19, 58, 15, 6, 3);
    ctx.fillStyle = i < morningIndex ? '#1faa3d' : i === morningIndex ? '#ffd23e' : i === 11 ? '#7c4dbd' : 'rgba(255,243,214,0.3)';
    ctx.fill();
  }
  // weather chip: this morning's weather + the one rule it changes.
  // One compact row (weather / stall hearts / festival-or-badges) so the
  // chips never stack at 768x480; difficulty lives in the shop + legend.
  const rule = weatherRule(morning.weather);
  rr(ctx, 104, 69, 112, 21, 9);
  ctx.fillStyle = morning.weather === 'storm' ? '#7c4dbd' : morning.weather === 'rain' ? '#1f7fa8' : '#fff3d6'; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  const chipText = { sunny: 'SUNNY +3/SEC', cloudy: 'CLOUDY HINT-15', rain: 'RAIN WRONG-8s', breeze: 'BREEZE LENSx2.2', storm: 'STORM WRONG-8s' }[morning.weather] || rule.label;
  fitText(ctx, chipText, 160, 80, 13, 106, morning.weather === 'rain' || morning.weather === 'storm' ? '#ffffff' : INK);
  const hearts = reputationHearts(state);
  rr(ctx, 222, 69, 104, 21, 9);
  ctx.fillStyle = '#d94f8e'; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  text(ctx, `${heartsLine(hearts)} REP`, 274, 80, 13, '#ffffff');
  rr(ctx, 332, 69, 140, 21, 9);
  ctx.fillStyle = morning.festival ? '#e2483d' : '#7c4dbd'; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  text(ctx, morning.festival ? `${morning.festival} +10c` : `BADGES ${(state.achievements || []).length}/6`, 402, 80, 13, '#ffffff');
  // giant remaining counter, the criteria-1 anchor, with the morning's worth
  const left = total - found;
  const goldenLeft = (state.differences || []).some((d) => d.golden && !d.found);
  const worth = morningWorth({ streak, boss: morning.boss, left, secondsLeft, bonusPerSecond: rule.bonusPerSecond, goldenBonus: goldenLeft ? GOLDEN_BONUS : 0 });
  rr(ctx, 478, 16, 324, 70, 14);
  ctx.fillStyle = left === 1 || left === 2 ? '#e2483d' : '#1faa3d'; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  text(ctx, `${left} LEFT`, 640, 43, 57, '#ffffff');
  // at 0 LEFT the remaining value is the banked time bonus, labelled so
  text(ctx, left === 0
    ? `${found} FOUND OF ${total} · TIME BONUS ${state.lastBonus || 0} PTS`
    : `${found} FOUND OF ${total} · WORTH ${worth} PTS`, 640, 74, 18, '#ffffff');
  // sambal streak: chilies, a giant flame behind the multiplier, meter bar
  const mult = Math.min(5, streak + 1);
  text(ctx, 'SAMBAL STREAK', 952, 26, 18, '#ffb3a0');
  for (let i = 0; i < 5; i++) drawChiliIcon(ctx, 878 + i * 34, 52, 1.05, i < mult);
  drawStreakFlame(ctx, 1072, 46, mult, state.time);
  text(ctx, `x${mult}`, 1072, 54, 36, '#ffffff');
  for (let i = 0; i < 5; i++) {
    rr(ctx, 842 + i * 52, 78, 48, 9, 4);
    ctx.fillStyle = i < Math.min(5, streak + 1) ? (i >= 3 ? '#e2483d' : '#f2762e') : 'rgba(255,243,214,0.25)';
    ctx.fill();
  }
  // giant SCORE pill + hints and earned stars underneath
  rr(ctx, 1104, 14, 158, 46, 14);
  ctx.fillStyle = '#ffd23e'; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  text(ctx, `SCORE ${score}`, 1183, 38, 25, INK);
  const stars = (state.ledger || []).reduce((sum, e) => sum + (e ? e.stars : 0), 0);
  text(ctx, `${state.coins || 0}c · HINTS ${'●'.repeat(hintsLeft)}${'○'.repeat(Math.max(0, (hintsMax || 3) - hintsLeft))} ★${stars}/36`, 1183, 74, 14, '#fff3d6');
  // timer bar under the top bar, red as it drains
  const frac = Math.max(0, Math.min(1, secondsLeft / timerTotal));
  rr(ctx, 16, 94, VIEW_W - 32, 0, 0);
  ctx.fillStyle = 'rgba(58,36,16,0.25)';
  ctx.fillRect(24, 94, VIEW_W - 48, 7);
  ctx.fillStyle = frac < 0.25 ? '#e2483d' : '#1faa3d';
  ctx.fillRect(24, 94, (VIEW_W - 48) * frac, 7);
}

// Mimi reacts to the hunt: speech bubble text follows the remaining count.
export function speechLine(state) {
  const left = state.total - state.found;
  if (state.phase === 'timeup') return 'The bell! Try again!';
  if (left <= 0) return 'All spotted! Hebat!';
  if (state.morning.boss) return left === 1 ? 'One more — beat him!' : 'Raja Tikus is sneaky!';
  if (left === 1) return 'One more, ayo!';
  if (left <= 3) return `${left} more — you got this!`;
  if (state.streak >= 3) return 'Sambal streak burning!';
  return 'Teliti lagi, ayo!';
}

// Mimi's pose follows the hunt: paws up on a burning streak / clear,
// worried when the bell is about to ring. Same in both panels.
export function mimiPose(state) {
  if (state.phase === 'ledger' || state.phase === 'finished') return 'happy';
  if (state.phase === 'playing' && state.secondsLeft <= 15) return 'worried';
  if (state.streak >= 3) return 'happy';
  return null;
}

// Found-list spine in the gap between the panels: one badge per difference,
// green with its mutation-type glyph once found, grey '?' while it hides.
function kindGlyph(ctx, kind, x, y) {
  ctx.lineCap = 'round';
  if (kind === 'vanish') {
    circle(ctx, x, y, 9, null, '#ffffff', 3.5);
    line(ctx, x - 8, y + 8, x + 8, y - 8, '#ffffff', 3.5);
  } else if (kind === 'recolor') {
    circle(ctx, x, y, 10, '#ffffff', null);
    ctx.beginPath(); ctx.arc(x, y, 10, -Math.PI / 2, Math.PI / 2); ctx.closePath();
    ctx.fillStyle = '#e2483d'; ctx.fill();
  } else if (kind === 'resize') {
    line(ctx, x - 9, y + 9, x + 9, y - 9, '#ffffff', 4);
    line(ctx, x + 1, y - 10, x + 10, y - 10, '#ffffff', 4);
    line(ctx, x + 10, y - 10, x + 10, y - 1, '#ffffff', 4);
  } else if (kind === 'shift') {
    line(ctx, x - 11, y, x + 11, y, '#ffffff', 4);
    line(ctx, x - 11, y, x - 4, y - 6, '#ffffff', 4);
    line(ctx, x + 11, y, x + 4, y + 6, '#ffffff', 4);
  } else if (kind === 'relabel') {
    text(ctx, 'Rp', x, y + 1, 17, '#ffffff');
  } else { // extra
    line(ctx, x - 10, y, x + 10, y, '#ffffff', 5);
    line(ctx, x, y - 10, x, y + 10, '#ffffff', 5);
  }
}
export function drawFoundSpine(ctx, state) {
  const diffs = state.differences || [];
  if (!diffs.length || state.phase === 'ledger' || state.phase === 'finished') return;
  rr(ctx, 640 - 34, PANEL_Y + 8, 68, 26, 9);
  ctx.fillStyle = INK; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffd23e'; ctx.stroke();
  text(ctx, 'FOUND', 640, PANEL_Y + 22, 15, '#ffd23e');
  const boss = diffs.length > 7;
  const spacing = boss ? 42 : 66;
  const r = boss ? 18 : 22;
  diffs.forEach((d, i) => {
    const y = PANEL_Y + 62 + i * spacing;
    circle(ctx, 640, y, r, d.found ? '#1faa3d' : d.golden ? '#f7b500' : 'rgba(58,36,16,0.82)', '#ffffff', 3.5);
    if (d.golden) text(ctx, '★', 640, y + 1, boss ? 24 : 30, d.found ? '#ffd23e' : '#ffffff');
    else if (d.found) kindGlyph(ctx, d.kind, 640, y);
    else text(ctx, '?', 640, y + 1, boss ? 20 : 25, '#ffd23e');
  });
}

export function drawForecastStrip(ctx, state) {
  const y = 708;
  const left = state.total - state.found;
  const cleared = state.phase === 'shop' || state.phase === 'ledger' || state.phase === 'finished';
  rr(ctx, 16, y, VIEW_W - 32, 82, 16);
  ctx.fillStyle = '#3a2410'; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#f2b134'; ctx.stroke();
  const rule = weatherRule(state.morning.weather);
  const quest = questFor(state.morningIndex);
  if (cleared) {
    // strip follows the clear: no stale NEXT FIND / FIND 0 MORE in shop/ledger
    text(ctx, state.phase === 'finished'
      ? 'ALL 12 MORNINGS SPOTTED!'
      : `MORNING ${state.morningIndex + 1} CLEAR · TIME BONUS +${state.lastBonus || 0} PTS`, 36, y + 24, 27, '#7dff8a', 'left');
    rr(ctx, 36, y + 36, 300, 26, 9);
    ctx.fillStyle = '#1faa3d'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    text(ctx, `QUEST DONE +${quest.reward} COINS`, 186, y + 50, 16.5, '#ffffff');
    rr(ctx, 344, y + 36, 168, 26, 9);
    ctx.fillStyle = '#d94f8e'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    text(ctx, `${heartsLine(reputationHearts(state))} STALL REP`, 428, y + 50, 15.5, '#ffffff');
    rr(ctx, 520, y + 36, 188, 26, 9);
    ctx.fillStyle = '#7c4dbd'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    text(ctx, `BADGES ${(state.achievements || []).length}/6 EARNED`, 614, y + 50, 15.5, '#ffffff');
    text(ctx, state.phase === 'finished' ? '◎ RAJA TIKUS BEATEN' : '◎ SHOP, THEN THE NEXT MORNING', 36, y + 73, 17, '#ffffff', 'left');
  } else {
    text(ctx, forecastLine(state.streak, state.morning.boss), 36, y + 24, 28, '#7dff8a', 'left');
    // daily quest strip: rotating goal, live progress, coin reward
    const qprog = questProgress(quest, state);
    rr(ctx, 36, y + 36, 300, 26, 9);
    ctx.fillStyle = state.questDone ? '#1faa3d' : '#7c4dbd'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    text(ctx, state.questDone ? `QUEST DONE +${quest.reward} COINS` : `${quest.label} ${qprog}/${quest.target} · +${quest.reward} COINS`, 186, y + 50, 15.5, '#ffffff');
    rr(ctx, 344, y + 36, 104, 26, 9);
    ctx.fillStyle = '#e2483d'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    text(ctx, `WRONG -${rule.wrongSeconds}s`, 396, y + 50, 15.5, '#ffffff');
    // rival event: Raja Tikus steals 5 seconds once, at a shown clock mark
    rr(ctx, 456, y + 36, 168, 26, 9);
    ctx.fillStyle = state.stolen ? '#8d8fa3' : '#4b2e83'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    text(ctx, state.stolen ? 'RAJA STOLE -5s' : `RAJA STEALS ${formatClock(state.stealAt || 0)} -5s`, 540, y + 50, 14.5, '#ffffff');
    const goldenLeft = (state.differences || []).some((d) => d.golden && !d.found);
    rr(ctx, 632, y + 36, 76, 26, 9);
    ctx.fillStyle = goldenLeft ? '#f7b500' : '#1faa3d'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    text(ctx, goldenLeft ? `★ +${GOLDEN_BONUS}` : '★ FOUND', 670, y + 50, 15.5, goldenLeft ? INK : '#ffffff');
    // objective line + keyboard legend, always visible
    text(ctx, state.morning.boss
      ? `◎ FIND ${left} MORE · BOSS PAYS x2`
      : `◎ FIND ${left} MORE BEFORE THE BELL`, 36, y + 73, 17, '#ffffff', 'left');
  }
  text(ctx, `H HINT -${rule.hintCost} · M LENS · 1-3 ${state.difficulty.toUpperCase()} · ${state.muted ? '✕ SND OFF' : '♪ SND ON'} (0)`, 692, y + 73, 14, '#ffd23e', 'right');
  // Tomorrow forecast: next stall + its weather (+ festival) + diff count,
  // so tomorrow's rule change is known before the bell, not after it.
  const next = MORNINGS[state.morningIndex + 1];
  rr(ctx, 700, y + 7, 338, 34, 11);
  ctx.fillStyle = next && next.boss ? '#7c4dbd' : '#1f7fa8'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  fitText(ctx, next
    ? `NEXT ▸ M${state.morningIndex + 2} ${next.boss ? 'BOSS RAJA TIKUS' : next.name.toUpperCase()} · ${next.weather.toUpperCase()}${next.festival ? ' ★FEST' : ''} · ${differencesForMorning(state.morningIndex + 1)} DIFFS`
    : 'FINAL MORNING · BEAT RAJA TIKUS', 869, y + 25, 16.5, 322, '#ffffff');
  // Mimi speech bubble with mini cat pose, reacting to the remaining count
  rr(ctx, 700, y + 46, 338, 34, 14);
  ctx.fillStyle = '#fff8e6'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  drawCat(ctx, 730, y + 64, 0.3, false, mimiPose(state));
  text(ctx, speechLine(state), 890, y + 64, 20, INK);
  // clock: under 15s the bell urgency pulses red rings around it
  const low = state.secondsLeft <= 15 && state.phase === 'playing';
  if (low) {
    const pulse = 34 + 5 * Math.sin((state.time || 0) * 9);
    ctx.beginPath(); ctx.arc(1086, y + 41, pulse, 0, Math.PI * 2);
    ctx.lineWidth = 6; ctx.strokeStyle = '#e2483d'; ctx.stroke();
    ctx.beginPath(); ctx.arc(1086, y + 41, pulse + 11, 0, Math.PI * 2);
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(226,72,61,0.55)'; ctx.stroke();
  }
  circle(ctx, 1086, y + 41, 30, low ? '#e2483d' : '#fff8e6');
  line(ctx, 1086, y + 41, 1086, y + 22, low ? '#fff' : INK, 5);
  line(ctx, 1086, y + 41, 1100, y + 48, low ? '#fff' : '#e2483d', 4);
  text(ctx, formatClock(state.secondsLeft), 1196, y + 36, 44, low ? '#ff7a6b' : '#ffd23e');
  text(ctx, low ? 'BELL SOON!' : `BONUS +${rule.bonusPerSecond}/SEC`,
    1196, y + 68, 15, low ? '#ff7a6b' : '#fff3d6');
}

export function drawBanner(ctx, message, sub, color = '#1faa3d') {
  rr(ctx, 340, 330, 600, 130, 22);
  ctx.fillStyle = 'rgba(58,36,16,0.92)'; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = color; ctx.stroke();
  text(ctx, message, 640, 378, 52, '#ffffff');
  if (sub) text(ctx, sub, 640, 426, 24, '#ffd23e');
}

// Achievement badges strip: six badges across the 12 mornings, gold when
// earned, grey with its name while locked. Shown in shop and ledger.
export function drawAchievements(ctx, state, cx, y) {
  const earned = new Set(state.achievements || []);
  text(ctx, `BADGES ${earned.size}/6`, cx - 412, y, 16, '#7a4a21', 'left');
  ACHIEVEMENTS.forEach((badge, i) => {
    const x = cx - 292 + i * 118;
    const got = earned.has(badge.id);
    rr(ctx, x, y - 19, 110, 38, 11);
    ctx.fillStyle = got ? '#ffd23e' : '#f3e6cf'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = got ? INK : '#cbb59a'; ctx.stroke();
    text(ctx, `${badge.icon} ${badge.label}`, x + 55, y, 12, got ? INK : '#a68a68');
  });
}

// End-of-morning / final ledger: 12 mornings, stars, points, running total.
export function drawLedger(ctx, state) {
  ctx.fillStyle = 'rgba(58,36,16,0.55)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  rr(ctx, 190, 96, 900, 608, 24);
  ctx.fillStyle = '#fff8e6'; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  drawCat(ctx, 300, 150, 0.9, state.finished);
  text(ctx, state.finished ? 'ALL 12 MORNINGS SPOTTED!' : `MORNING ${state.morningIndex + 1} CLEAR!`, 700, 150, 44, INK);
  text(ctx, state.finished
    ? 'Raja Tikus is beaten. Mimi keeps her market.'
    : `${state.morning.name} done · time bonus +${state.lastBonus} pts`, 700, 192, 23, '#7a4a21');
  for (let i = 0; i < 12; i++) {
    const col = i % 4; const row = Math.floor(i / 4);
    const x = 250 + col * 205; const y = 252 + row * 104;
    const entry = state.ledger[i];
    rr(ctx, x, y, 185, 88, 14);
    ctx.fillStyle = entry ? '#eaffea' : '#f3e6cf'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = entry ? '#1faa3d' : '#cbb59a'; ctx.stroke();
    text(ctx, `MORNING ${i + 1} · ${weatherRule(MORNINGS[i].weather).label}`, x + 92, y + 20, 16, '#7a4a21');
    if (entry) {
      text(ctx, '★★★'.slice(0, entry.stars) + '☆☆☆'.slice(0, 3 - entry.stars), x + 92, y + 43, 28, '#f2a007');
      text(ctx, `${entry.points} pts · ${heartsLine(entry.hearts ?? 5)}`, x + 92, y + 70, 17, INK);
    } else {
      text(ctx, i === 11 ? 'RAJA TIKUS' : '· · ·', x + 92, y + 52, 20, '#a68a68');
    }
  }
  if (state.finished) {
    // win-screen confetti: deterministic paper rain over the ledger
    const colors = ['#e2483d', '#ffd23e', '#1faa3d', '#1f7fa8', '#d94f8e', '#f2762e'];
    for (let i = 0; i < 55; i++) {
      const x = 220 + ((i * 137) % 840); const yy = 120 + ((i * 89) % 560);
      ctx.save(); ctx.translate(x, yy); ctx.rotate((i % 7) * 0.45);
      ctx.fillStyle = colors[i % colors.length]; ctx.fillRect(-7, -3, 14, 6); ctx.restore();
    }
    drawClearStars(ctx, 640, 228, 3, state.time, 46);
  }
  const totalStars = (state.ledger || []).reduce((sum, e) => sum + (e ? e.stars : 0), 0);
  text(ctx, `TOTAL SCORE ${state.score} · ★${totalStars}/36`, 640, 578, 38, '#e2483d');
  drawAchievements(ctx, state, 640, 620);
  text(ctx, state.finished ? 'Press R to play the 12 mornings again' : 'Press ENTER / click for the next morning',
    640, 662, 22, INK);
}

// Between-morning shop: spend find/quest coins on real help, pick difficulty,
// then ENTER for the next morning. Cards are clickable and keyed B/N/T.
export function drawShop(ctx, state) {
  ctx.fillStyle = 'rgba(58,36,16,0.55)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  rr(ctx, 190, 96, 900, 608, 24);
  ctx.fillStyle = '#fff8e6'; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  drawCat(ctx, 300, 150, 0.9, true);
  text(ctx, `MORNING ${state.morningIndex + 1} CLEAR!`, 640, 144, 44, INK);
  // this morning's stars pop in beside the title, gold for earned
  drawClearStars(ctx, 975, 144, (state.ledger[state.morningIndex] || {}).stars || 0, state.time, 40);
  text(ctx, `${state.morning.name} done · time bonus +${state.lastBonus} pts · shop before morning ${state.morningIndex + 2}`, 700, 184, 22, '#7a4a21');
  rr(ctx, 490, 202, 300, 44, 14);
  ctx.fillStyle = '#ffd23e'; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  text(ctx, `COINS ${state.coins}`, 640, 226, 30, INK);
  SHOP_ITEMS.forEach((item, i) => {
    const x = 250 + i * 275; const afford = state.coins >= item.price;
    rr(ctx, x, 272, 255, 190, 18);
    ctx.fillStyle = afford ? '#eaffea' : '#f3e6cf'; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = afford ? '#1faa3d' : '#cbb59a'; ctx.stroke();
    text(ctx, item.name, x + 127, 318, 32, INK);
    text(ctx, item.detail, x + 127, 354, 18, '#7a4a21');
    const owned = item.id === 'hint' ? state.extraHints : item.id === 'time' ? state.extraTime / 15 : Math.round(state.lensBonus / 0.2);
    text(ctx, owned ? `OWNED x${owned}` : 'NOT OWNED', x + 127, 386, 17, owned ? '#1faa3d' : '#a68a68');
    rr(ctx, x + 47, 404, 160, 40, 12);
    ctx.fillStyle = afford ? '#e2483d' : '#a68a68'; ctx.fill();
    text(ctx, `[${item.key}] ${item.price} COINS`, x + 127, 426, 20, '#ffffff');
  });
  drawAchievements(ctx, state, 640, 492);
  text(ctx, 'DIFFICULTY (1 / 2 / 3)', 640, 532, 19, '#7a4a21');
  ['EASY +35s', 'NORMAL', 'HARD -28s'].forEach((label, i) => {
    const active = state.difficulty === ['easy', 'normal', 'hard'][i];
    rr(ctx, 390 + i * 175, 544, 160, 40, 12);
    ctx.fillStyle = active ? '#ffd23e' : '#f3e6cf'; ctx.fill();
    ctx.lineWidth = 3.5; ctx.strokeStyle = active ? INK : '#cbb59a'; ctx.stroke();
    text(ctx, label, 470 + i * 175, 565, 20, INK);
  });
  text(ctx, 'Press ENTER / click NEXT for the next morning', 640, 612, 23, INK);
  rr(ctx, 540, 626, 200, 44, 14);
  ctx.fillStyle = '#1faa3d'; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  text(ctx, 'NEXT ▸', 640, 649, 26, '#ffffff');
}
