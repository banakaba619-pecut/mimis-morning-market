// Exact points math, shown live in the forecast strip. No hidden numbers.
export const BASE_POINTS = 40;
export const HINT_COST = 30;
export const WRONG_SECONDS = 5;
export const TIME_BONUS_PER_SECOND = 2;
export const MAX_STREAK_MULTIPLIER = 5;

export function nextMultiplier(streak) {
  return Math.min(MAX_STREAK_MULTIPLIER, streak + 1);
}
export function nextFindPoints(streak) {
  return BASE_POINTS * nextMultiplier(streak);
}
export function forecastLine(streak) {
  const mult = nextMultiplier(streak);
  return `NEXT FIND ${BASE_POINTS * mult} PTS = ${BASE_POINTS} BASE x${mult} STREAK`;
}
export function morningStars({ wrong, hintsUsed, secondsLeft }) {
  if (wrong === 0 && hintsUsed === 0 && secondsLeft >= 20) return 3;
  if (wrong <= 2 && hintsUsed <= 1) return 2;
  return 1;
}
export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
