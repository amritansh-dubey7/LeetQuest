import { settle } from '../bosses/engine';
import { evaluate } from './achievements';
import { levelInfo, totalXp, XP_BY_DIFFICULTY } from './game';
import { rankFor } from './ranks';
import type { ImportSummary, Progress, SolveInput } from './types';

/**
 * Credits problems solved before LeetQuest. Used twice: by the content script to
 * preview the result, and by the service worker to apply it.
 */
export function applyImport(
  progress: Progress,
  inputs: SolveInput[],
  now = Date.now(),
): { progress: Progress; summary: ImportSummary } {
  const solves = { ...progress.solves };
  let added = 0;
  let changed = false;
  for (const { slug, title, difficulty, topics } of inputs) {
    const old = Object.hasOwn(solves, slug) ? solves[slug] : undefined;
    if (!old) {
      solves[slug] = { slug, title, difficulty, topics, xp: XP_BY_DIFFICULTY[difficulty], solvedAt: now, imported: true };
      added++;
      changed = true;
    } else if (!old.topics.length && topics.length) {
      // An earlier import may not have been able to read topics.
      solves[slug] = { ...old, topics };
      changed = true;
    }
  }
  const next = changed ? settle({ ...progress, solves }, now) : progress;
  const oldXp = totalXp(progress);
  const newXp = totalXp(next);
  const levelBefore = levelInfo(oldXp).level;
  const levelAfter = levelInfo(newXp).level;
  const had = evaluate(progress).unlocked;
  return {
    progress: next,
    summary: {
      added,
      xp: newXp - oldXp,
      levelBefore,
      levelAfter,
      rankBefore: rankFor(levelBefore).name,
      rankAfter: rankFor(levelAfter).name,
      unlocked: Object.keys(evaluate(next).unlocked).filter((id) => !(id in had)),
      defeated: Object.keys(next.defeated ?? {}).filter((id) => !progress.defeated?.[id]),
    },
  };
}
