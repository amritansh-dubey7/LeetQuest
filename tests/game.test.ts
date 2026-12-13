import { describe, expect, it } from 'vitest';
import { applySolve, emptyProgress, isSolveInput, levelInfo, stats, totalXp as allXp } from '../src/shared/game';
import { questBonus } from '../src/quests/quests';
import { slugFrom, submissionIdFrom } from '../src/content/leetcode';
import type { Difficulty, SolveInput } from '../src/shared/types';

const solve = (slug: string, difficulty: Difficulty = 'Easy'): SolveInput => ({
  slug, title: slug, difficulty, topics: [],
});

// Quest rewards depend on the date; they are covered in quests.test.ts.
const totalXp = (p: Parameters<typeof allXp>[0]) => allXp(p) - questBonus(p);

describe('XP', () => {
  it('awards 50 / 100 / 200', () => {
    let p = emptyProgress();
    for (const [s, d] of [['a', 'Easy'], ['b', 'Medium'], ['c', 'Hard']] as const) {
      p = applySolve(p, solve(s, d)).progress;
    }
    expect(totalXp(p)).toBe(425); // 350 + First Blood + Fearless
    expect(stats(p).count).toEqual({ Easy: 1, Medium: 1, Hard: 1 });
  });

  it('never rewards the same problem twice', () => {
    const first = applySolve(emptyProgress(), solve('two-sum'));
    const again = applySolve(first.progress, solve('two-sum', 'Hard'));
    expect(again.result).toMatchObject({ awarded: false, xp: 0 });
    expect(totalXp(again.progress)).toBe(75);
  });

  it('treats a slug such as "constructor" as new', () => {
    expect(applySolve(emptyProgress(), solve('constructor')).result.awarded).toBe(true);
  });

  it('levels at the right thresholds', () => {
    expect(levelInfo(0)).toEqual({ level: 1, into: 0, needed: 100 });
    expect(levelInfo(99).level).toBe(1);
    expect(levelInfo(100)).toEqual({ level: 2, into: 0, needed: 150 });
    expect(levelInfo(250).level).toBe(3);
  });

  it('flags a level-up', () => {
    const a = applySolve(emptyProgress(), solve('a'));
    expect(a.result.leveledUp).toBe(false);
    expect(applySolve(a.progress, solve('b')).result.leveledUp).toBe(true); // 125 XP
  });
});

describe('input checks', () => {
  it('rejects bad data', () => {
    expect(isSolveInput(solve('ok'))).toBe(true);
    expect(isSolveInput({ ...solve('ok'), difficulty: 'Insane' })).toBe(false);
    expect(isSolveInput(solve('../x'))).toBe(false);
    expect(isSolveInput(null)).toBe(false);
  });

  it('reads only real submission ids', () => {
    expect(submissionIdFrom('https://leetcode.com/submissions/detail/123/check/')).toBe('123');
    expect(submissionIdFrom('https://leetcode.com/submissions/detail/123/v2/check/')).toBe('123');
    expect(submissionIdFrom('https://leetcode.com/submissions/detail/runcode_17.5_ab/check/')).toBeNull();
    expect(slugFrom('/problems/two-sum/description/')).toBe('two-sum');
    expect(slugFrom('/problemset/')).toBeNull();
  });
});
