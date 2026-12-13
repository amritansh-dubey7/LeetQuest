import type { Progress } from './types';

/** Whole-day index of the *local* calendar date (unaffected by DST). */
export function dayNumber(time: number): number {
  const d = new Date(time);
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000;
}

/**
 * A day counts when you solve a problem you had not solved before.
 * The current streak stays alive until a whole day is missed.
 */
export function streaks(p: Progress, now = Date.now()) {
  const live = Object.values(p.solves).filter((s) => !s.imported);
  const days = [...new Set(live.map((s) => dayNumber(s.solvedAt)))].sort((a, b) => a - b);
  let run = 0;
  let longest = 0;
  days.forEach((day, i) => {
    run = i > 0 && day === days[i - 1] + 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
  });
  const today = dayNumber(now);
  const last = days[days.length - 1];
  return {
    current: last === today || last === today - 1 ? run : 0,
    longest,
    doneToday: last === today,
  };
}
