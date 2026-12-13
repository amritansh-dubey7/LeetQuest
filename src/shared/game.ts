import { bossBonus, settle } from '../bosses/engine';
import { dailyQuests, questBonus, settleQuests } from '../quests/quests';
import { evaluate } from './achievements';
import { rankFor } from './ranks';
import { dayNumber, streaks } from './streak';
import type { Difficulty, Progress, RecordResult, SolveInput } from './types';

export const XP_BY_DIFFICULTY: Record<Difficulty, number> = { Easy: 50, Medium: 100, Hard: 200 };

export const emptyProgress = (): Progress => ({ version: 1, solves: {} });

/** XP needed to go from `level` to `level + 1`. */
export const xpForNextLevel = (level: number) => 100 + 50 * (level - 1);

export function levelInfo(totalXp: number) {
  let level = 1;
  let into = totalXp;
  while (into >= xpForNextLevel(level)) {
    into -= xpForNextLevel(level);
    level++;
  }
  return { level, into, needed: xpForNextLevel(level) };
}

/** XP from solves plus achievement rewards. Derived, so it cannot drift. */
export const totalXp = (p: Progress) =>
  Object.values(p.solves).reduce((sum, s) => sum + s.xp, 0) + evaluate(p).bonus + bossBonus(p) + questBonus(p);

export function stats(p: Progress, now = Date.now()) {
  // Live solves first, newest on top; imported history has no real dates.
  const solves = Object.values(p.solves).sort(
    (a, b) => Number(!!a.imported) - Number(!!b.imported) || b.solvedAt - a.solvedAt,
  );
  const today = dayNumber(now);
  const count: Record<Difficulty, number> = { Easy: 0, Medium: 0, Hard: 0 };
  for (const s of solves) count[s.difficulty]++;
  return {
    xp: totalXp(p),
    solved: solves.length,
    today: solves.filter((s) => !s.imported && dayNumber(s.solvedAt) === today).length,
    streak: streaks(p, now),
    count,
    recent: solves,
  };
}

export function applySolve(
  progress: Progress,
  input: SolveInput,
  now = Date.now(),
): { progress: Progress; result: RecordResult } {
  const oldXp = totalXp(progress);
  const before = levelInfo(oldXp).level;
  if (Object.hasOwn(progress.solves, input.slug)) {
    const streak = streaks(progress, now).current;
    return {
      progress,
      result: { awarded: false, xp: 0, level: before, leveledUp: false, unlocked: [], bonus: 0, newRank: null, streak, defeated: [], quests: [] },
    };
  }
  const xp = XP_BY_DIFFICULTY[input.difficulty];
  const next: Progress = settleQuests(settle({
    ...progress,
    solves: { ...progress.solves, [input.slug]: { ...input, xp, solvedAt: now } },
  }, now), now);
  const had = evaluate(progress).unlocked;
  const unlocked = Object.keys(evaluate(next).unlocked).filter((id) => !(id in had));
  const newXp = totalXp(next);
  const level = levelInfo(newXp).level;
  const rank = rankFor(level);
  return {
    progress: next,
    result: {
      awarded: true,
      xp,
      level,
      leveledUp: level > before,
      unlocked,
      bonus: newXp - oldXp - xp,
      newRank: rank.tier > rankFor(before).tier ? rank.name : null,
      streak: streaks(next, now).current,
      defeated: Object.keys(next.defeated ?? {}).filter((id) => !progress.defeated?.[id]),
      quests: dailyQuests(next, now).filter((q) => q.claimed && !progress.quests?.[q.key]).map((q) => q.title),
    },
  };
}

export function isSolveInput(v: unknown): v is SolveInput {
  const s = v as SolveInput;
  return (
    !!s &&
    typeof s.slug === 'string' &&
    /^[a-z0-9-]{1,200}$/.test(s.slug) &&
    typeof s.title === 'string' &&
    Object.hasOwn(XP_BY_DIFFICULTY, s.difficulty) &&
    Array.isArray(s.topics) &&
    s.topics.every((t) => typeof t === 'string')
  );
}
