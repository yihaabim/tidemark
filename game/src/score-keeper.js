// Points and stars: a find is worth more inside a streak, every dry rung left at the end pays a bonus,
// and the stars count only what the tide took.
import { FIND_POINTS, STREAK_POINTS, DRY_RUNG_POINTS, TIDE } from './config.js';

export function pointsForFind(streak) {
  return FIND_POINTS + STREAK_POINTS * Math.max(0, streak - 1);
}

export function dryRungBonus(rung) {
  return Math.max(0, TIDE.rungs - rung) * DRY_RUNG_POINTS;
}

export function starsFor(lost) {
  if (lost === 0) return 3;
  return lost <= 2 ? 2 : 1;
}
