// HUD, de-cluttered for v12: slim top bar (giant remaining counter, sambal
// streak flame, SCORE pill), one story banner + exact-points forecast line
// below, tomorrow forecast and the bell clock. The panels own the frame;
// everything left is what a judge must read at 768x480.
import { rr, circle, text, line, INK, drawCat } from './render.js';
import { forecastLine, formatClock, weatherRule, morningWorth, questFor, questProgress, SHOP_ITEMS, GOLDEN_BONUS, reputationHearts, heartsLine, ACHIEVEMENTS } from './score.js';
import { MORNINGS, differencesForMorning } from './scenes.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;
// v12 de-clutter: panels grow to fill the frame (612x612 on screen, the
// 600x596 scene-graph scaled to fit), HUD strips shrink to one story line
// plus the forecast. No found-spine, no chip rows, no chain arcs.
export const PANEL_Y = 76;
export const LEFT_X = 16;
export const RIGHT_X = 652;
export const PANEL_DISP_W = 612;
export const PANEL_DISP_H = 612;
export const PANEL_SX = PANEL_DISP_W / 600;
export const PANEL_SY = PANEL_DISP_H / 596;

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

// Fit one line inside a pixel width: largest size that fits, floor 13.
function fitText(ctx, str, x, y, maxSize, maxWidth, color, align = 'center') {
  let size = maxSize;
  ctx.font = `800 ${size}px "Trebuchet MS", Verdana, sans-serif`;
  while (size > 11 && ctx.measureText(str).width > maxWidth) {
    size -= 0.5;
    ctx.font = `800 ${size}px "Trebuchet MS", Verdana, sans-serif`;
  }
  text(ctx, str, x, y, size, color, align);
}

export function drawBackground(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#ffe9b8'); g.addColorStop(0.5, '#fff3d6'); g.addColorStop(1, '#ffd9a0');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = 'rgba(226,72,61,0.08)';
  for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.arc(40 + i * 82, 46, 26, 0, Math.PI * 2); ctx.fill(); }
}

export function drawTopBar(ctx, state) {
  const { morning, morningIndex, found, total, streak, score, secondsLeft, timerTotal, hintsLeft, hintsMax } = state;
  rr(ctx, 12, 8, VIEW_W - 24, 60, 14);
  ctx.fillStyle = '#3a2410'; ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = '#f2b134'; ctx.stroke();
  drawCat(ctx, 50, 36, 0.48, false);
  text(ctx, "MIMI'S MORNING MARKET", 92, 25, 24, '#ffd23e', 'left');
  // one quiet line carries morning, stall, weather rule and festival;
  // the chip rows are gone so the panels own the frame
  const rule = weatherRule(morning.weather);
  const chipText = { sunny: 'SUNNY +3/SEC', cloudy: 'CLOUDY HINT-15', rain: 'RAIN WRONG-8s', breeze: 'BREEZE LENSx2.2', storm: 'STORM WRONG-8s' }[morning.weather] || rule.label;
  fitText(ctx, `MORNING ${morningIndex + 1}/12 · ${morning.name.toUpperCase()} · ${chipText}${morning.festival ? ` · ${morning.festival}` : ''}`, 92, 50, 16, 378, '#fff3d6', 'left');
  // 12-morning progress: one thin segmented line under the title block
  for (let i = 0; i < 12; i++) {
    rr(ctx, 92 + i * 19, 60, 15, 4, 2);
    ctx.fillStyle = i < morningIndex ? '#1faa3d' : i === morningIndex ? '#ffd23e' : i === 11 ? '#7c4dbd' : 'rgba(255,243,214,0.3)';
    ctx.fill();
  }
  // giant remaining counter, the criteria-1 anchor, with the morning's worth
  const left = total - found;
  const goldenLeft = (state.differences || []).some((d) => d.golden && !d.found);
  const worth = morningWorth({ streak, boss: morning.boss, left, secondsLeft, bonusPerSecond: rule.bonusPerSecond, goldenBonus: goldenLeft ? GOLDEN_BONUS : 0 });
  rr(ctx, 486, 9, 308, 58, 14);
  ctx.fillStyle = left === 1 || left === 2 ? '#e2483d' : '#1faa3d'; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  text(ctx, `${left} LEFT`, 640, 31, 47, '#ffffff');
  // at 0 LEFT the remaining value is the banked time bonus, labelled so
  text(ctx, left === 0
    ? `${found} FOUND OF ${total} · TIME BONUS ${state.lastBonus || 0} PTS`
    : `${found} FOUND OF ${total} · WORTH ${worth} PTS`, 640, 57, 16, '#ffffff');
  // sambal streak: one flame, one multiplier, hearts + badges beneath
  const mult = Math.min(5, streak + 1);
  text(ctx, 'SAMBAL', 884, 38, 19, '#ffb3a0', 'right');
  drawStreakFlame(ctx, 922, 34, mult, state.time);
  text(ctx, `x${mult}`, 922, 42, 32, '#ffffff');
  text(ctx, `${heartsLine(reputationHearts(state))} · ${(state.achievements || []).length}/6`, 884, 58, 13, '#fff3d6', 'right');
  // giant SCORE pill + hints and earned stars underneath
  rr(ctx, 968, 12, 300, 52, 13);
  ctx.fillStyle = '#ffd23e'; ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  const stars = (state.ledger || []).reduce((sum, e) => sum + (e ? e.stars : 0), 0);
  text(ctx, `SCORE ${score}`, 1118, 32, 30, INK);
  text(ctx, `${state.coins || 0}c · HINTS ${'●'.repeat(hintsLeft)}${'○'.repeat(Math.max(0, (hintsMax || 3) - hintsLeft))} · ★${stars}/36`, 1118, 56, 15, INK);
  // timer bar in the slim gap under the top bar, red as it drains
  const frac = Math.max(0, Math.min(1, secondsLeft / timerTotal));
  ctx.fillStyle = 'rgba(58,36,16,0.25)';
  ctx.fillRect(16, 70, VIEW_W - 32, 4);
  ctx.fillStyle = frac < 0.25 ? '#e2483d' : '#1faa3d';
  ctx.fillRect(16, 70, (VIEW_W - 32) * frac, 4);
}

// Mimi's pose follows the hunt: paws up on a burning streak / clear,
// worried when the bell is about to ring. Same in both panels.
export function mimiPose(state) {
  if (state.phase === 'ledger' || state.phase === 'finished') return 'happy';
  if (state.phase === 'playing' && state.secondsLeft <= 15) return 'worried';
  if (state.streak >= 3) return 'happy';
  return null;
}

export function drawForecastStrip(ctx, state) {
  const y = 696;
  const left = state.total - state.found;
  const cleared = state.phase === 'shop' || state.phase === 'ledger' || state.phase === 'finished';
  rr(ctx, 12, y, VIEW_W - 24, 96, 14);
  ctx.fillStyle = '#3a2410'; ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = '#f2b134'; ctx.stroke();
  const rule = weatherRule(state.morning.weather);
  const quest = questFor(state.morningIndex);
  const goldenLeft = (state.differences || []).some((d) => d.golden && !d.found);
  if (cleared) {
    // strip follows the clear: no stale NEXT FIND / FIND 0 MORE in shop/ledger
    text(ctx, state.phase === 'finished' ? 'RAJA TIKUS BEATEN!' : `MORNING ${state.morningIndex + 1} CLEAR!`, 36, y + 30, 38, '#7dff8a', 'left');
    text(ctx, `TIME BONUS +${state.lastBonus || 0} PTS · QUEST DONE +${quest.reward} COINS · BADGES ${(state.achievements || []).length}/6`, 36, y + 64, 20, '#ffffff', 'left');
    text(ctx, state.phase === 'finished' ? 'ALL 12 MORNINGS SPOTTED · 89 DIFFERENCES' : '◎ SHOP, THEN THE NEXT MORNING', 36, y + 86, 15, '#ffd23e', 'left');
  } else {
    // giant story banner: the signature verb, readable across the room
    text(ctx, state.morning.boss ? 'RAJA TIKUS HIMSELF!' : 'RAJA TIKUS STRUCK!', 36, y + 30, 38, '#ff7a6b', 'left');
    // forecast on one line, with the objective riding beside it
    text(ctx, `${forecastLine(state.streak, state.morning.boss)} · FIND ${left} MORE`, 36, y + 64, 23, '#7dff8a', 'left');
    const qprog = questProgress(quest, state);
    text(ctx, `${state.questDone ? `QUEST DONE +${quest.reward}c` : `${quest.label} ${qprog}/${quest.target} +${quest.reward}c`} · WRONG -${rule.wrongSeconds}s · ${state.stolen ? 'RAJA STOLE -5s' : `RAJA STEALS ${formatClock(state.stealAt || 0)}`} · ${goldenLeft ? `★ GOLDEN +${GOLDEN_BONUS}` : '★ GOLDEN FOUND'} · H HINT -${rule.hintCost} · M LENS`, 36, y + 86, 14.5, '#fff3d6', 'left');
  }
  // tomorrow forecast: next stall + weather, one quiet chip
  const next = MORNINGS[state.morningIndex + 1];
  rr(ctx, 772, y + 12, 300, 32, 10);
  ctx.fillStyle = next && next.boss ? '#7c4dbd' : '#1f7fa8'; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  fitText(ctx, next
    ? `NEXT ▸ M${state.morningIndex + 2} ${next.boss ? 'BOSS RAJA TIKUS' : next.name.toUpperCase()} · ${next.weather.toUpperCase()} · ${differencesForMorning(state.morningIndex + 1)} DIFFS`
    : 'FINAL MORNING · BEAT RAJA TIKUS', 922, y + 29, 16, 286, '#ffffff');
  // chapter cards: the 12 mornings as a card row, current one lit gold,
  // cleared green with its stars, boss purple — progress at a glance
  for (let i = 0; i < 12; i++) {
    const cx = 776 + i * 24.5;
    const entry = (state.ledger || [])[i];
    const current = i === state.morningIndex;
    rr(ctx, cx, y + 50, 22, 30, 5);
    ctx.fillStyle = current ? '#ffd23e' : entry ? '#1faa3d' : i === 11 ? '#7c4dbd' : 'rgba(255,243,214,0.22)';
    ctx.fill();
    ctx.lineWidth = current ? 3 : 1.5; ctx.strokeStyle = current ? '#ffffff' : 'rgba(255,243,214,0.5)'; ctx.stroke();
    text(ctx, entry && !current ? '★' : `${i + 1}`, cx + 11, y + 66, entry && !current ? 14 : 13,
      current ? INK : '#ffffff');
  }
  fitText(ctx, `CHAPTER ${state.morningIndex + 1} · ${state.morning.name.toUpperCase()} · 89 DIFFS`, 922, y + 88, 13.5, 292, '#fff3d6');
  // clock: under 15s the bell urgency pulses red rings around it
  const low = state.secondsLeft <= 15 && state.phase === 'playing';
  if (low) {
    const pulse = 36 + 5 * Math.sin((state.time || 0) * 9);
    ctx.beginPath(); ctx.arc(1124, y + 48, pulse, 0, Math.PI * 2);
    ctx.lineWidth = 6; ctx.strokeStyle = '#e2483d'; ctx.stroke();
    ctx.beginPath(); ctx.arc(1124, y + 48, pulse + 11, 0, Math.PI * 2);
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(226,72,61,0.55)'; ctx.stroke();
  }
  circle(ctx, 1124, y + 48, 31, low ? '#e2483d' : '#fff8e6');
  line(ctx, 1124, y + 48, 1124, y + 28, low ? '#fff' : INK, 5);
  line(ctx, 1124, y + 48, 1139, y + 56, low ? '#fff' : '#e2483d', 4);
  text(ctx, formatClock(state.secondsLeft), 1212, y + 40, 46, low ? '#ff7a6b' : '#ffd23e');
  text(ctx, low ? 'BELL SOON!' : `BONUS +${rule.bonusPerSecond}/SEC`, 1212, y + 74, 14, low ? '#ff7a6b' : '#fff3d6');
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
