// Exact points math, shown live in the forecast strip. No hidden numbers.
export const BASE_POINTS = 40;
export const BOSS_BASE_POINTS = 80; // boss finds pay double, shown in the forecast

export function basePoints(boss) {
  return boss ? BOSS_BASE_POINTS : BASE_POINTS;
}
export const HINT_COST = 30;
export const WRONG_SECONDS = 5;
export const TIME_BONUS_PER_SECOND = 2;
export const MAX_STREAK_MULTIPLIER = 5;

export function nextMultiplier(streak) {
  return Math.min(MAX_STREAK_MULTIPLIER, streak + 1);
}
export function nextFindPoints(streak, boss = false) {
  return basePoints(boss) * nextMultiplier(streak);
}
export function forecastLine(streak, boss = false) {
  const mult = nextMultiplier(streak);
  const base = basePoints(boss);
  return `NEXT FIND ${base * mult} = ${base} ${boss ? 'BOSS BASE' : 'BASE'} x${mult} STREAK`;
}
export function morningStars({ wrong, hintsUsed, secondsLeft }) {
  if (wrong === 0 && hintsUsed === 0 && secondsLeft >= 20) return 3;
  if (wrong <= 2 && hintsUsed <= 1) return 2;
  return 1;
}
// Morning weather changes one honest rule, shown on the weather chip:
// sunny pays a fatter time bonus, rain/storm punish wrong clicks harder,
// cloudy hints are cheaper, a breeze sharpens the twin lens.
export const WEATHER = {
  sunny: { label: 'SUNNY', rule: 'BONUS +3/SEC', bonusPerSecond: 3 },
  cloudy: { label: 'CLOUDY', rule: 'HINT -15', hintCost: 15 },
  rain: { label: 'RAIN', rule: 'WRONG -8s', wrongSeconds: 8 },
  breeze: { label: 'BREEZE', rule: 'LENS x2.2', lensZoom: 2.2 },
  storm: { label: 'STORM', rule: 'WRONG -8s', wrongSeconds: 8 },
};
export function weatherRule(weather) {
  const w = WEATHER[weather] || WEATHER.sunny;
  return {
    ...w,
    wrongSeconds: w.wrongSeconds ?? WRONG_SECONDS,
    hintCost: w.hintCost ?? HINT_COST,
    bonusPerSecond: w.bonusPerSecond ?? TIME_BONUS_PER_SECOND,
    lensZoom: w.lensZoom ?? 1.8,
  };
}
// What this morning is still worth if the streak never breaks: every
// remaining find at its rising multiplier plus the time bonus on the clock.
export function morningWorth({ streak, boss, left, secondsLeft, bonusPerSecond }) {
  let worth = Math.ceil(Math.max(0, secondsLeft)) * bonusPerSecond;
  for (let i = 0; i < left; i++) worth += basePoints(boss) * Math.min(MAX_STREAK_MULTIPLIER, streak + 1 + i);
  return worth;
}
// Daily quest: one rotating goal per morning, paid in shop coins.
export function questFor(morningIndex) {
  const quests = [
    { type: 'streak', target: 4, label: 'QUEST STREAK x4', reward: 40 },
    { type: 'finds', target: 5, label: 'QUEST FIND 5', reward: 30 },
    { type: 'clean', target: 3, label: 'QUEST 3 CLEAN FINDS', reward: 40 },
  ];
  return quests[morningIndex % quests.length];
}
export function questProgress(quest, state) {
  if (quest.type === 'streak') return Math.min(quest.target, state.bestStreak);
  if (quest.type === 'clean') return Math.min(quest.target, state.bestClean);
  return Math.min(quest.target, state.found);
}
// Between-morning shop: coins from finds/quests buy real next-morning help.
export const SHOP_ITEMS = [
  { id: 'hint', key: 'B', name: 'HINT +1', detail: 'extra hint next morning', price: 30 },
  { id: 'lens', key: 'N', name: 'LENS +0.2x', detail: 'sharper twin lens forever', price: 50 },
  { id: 'time', key: 'T', name: 'TIME +15s', detail: 'later bell next morning', price: 40 },
];
export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
