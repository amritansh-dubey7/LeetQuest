import { describe, expect, it } from 'vitest';
import { evaluate } from '../src/shared/achievements';
import { applySolve, emptyProgress, totalXp as allXp } from '../src/shared/game';
import { questBonus } from '../src/quests/quests';
import { rankFor } from '../src/shared/ranks';
import { streaks } from '../src/shared/streak';
import type { Difficulty, Progress } from '../src/shared/types';

const at = (day: number, hour = 12) => new Date(2026, 0, day, hour).getTime();

function history(days: number[], difficulty: Difficulty = 'Easy', topics: string[] = []): Progress {
  return days.reduce(
    (p, day, i) => applySolve(p, { slug: `p${i}`, title: 'x', difficulty, topics }, at(day)).progress,
    emptyProgress(),
  );
}

// Quest rewards depend on the date; they are covered in quests.test.ts.
const totalXp = (p: Parameters<typeof allXp>[0]) => allXp(p) - questBonus(p);

describe('streaks', () => {
  it('counts consecutive days once each', () => {
    expect(streaks(history([1, 2, 2, 3]), at(3))).toEqual({ current: 3, longest: 3, doneToday: true });
  });
  it('stays alive the next day and breaks after a missed one', () => {
    const p = history([1, 2, 3]);
    expect(streaks(p, at(4, 23))).toMatchObject({ current: 3, doneToday: false });
    expect(streaks(p, at(5, 0))).toMatchObject({ current: 0, longest: 3 });
  });
  it('crosses a month boundary', () => {
    expect(streaks(history([31, 32, 33]), at(33)).current).toBe(3);
  });
});

describe('achievements', () => {
  it('unlocks at the goal, once', () => {
    expect(evaluate(history([1, 2, 3, 4, 5, 6])).unlocked['consistent-warrior']).toBeUndefined();
    const seven = evaluate(history([1, 2, 3, 4, 5, 6, 7, 8]));
    expect(seven.unlocked['consistent-warrior']).toBe(at(7));
    expect(seven.bonus).toBe(25 + 50 + 150); // First Blood, Spark, Consistent Warrior
  });
  it('counts topics and difficulty', () => {
    const p = history(Array(50).fill(1), 'Hard', ['array', 'dynamic-programming']);
    const ids = Object.keys(evaluate(p).unlocked);
    expect(ids).toEqual(expect.arrayContaining(['array-master', 'dp-legend', 'hardcore', 'half-century']));
  });
  it('reports only what the newest solve unlocked', () => {
    const { result } = applySolve(history(Array(9).fill(1)), { slug: 'ten', title: 't', difficulty: 'Easy', topics: [] }, at(1));
    expect(result.unlocked).toEqual(['getting-started']);
    expect(result).toMatchObject({ xp: 50 });
    expect(totalXp(history(Array(10).fill(1)))).toBe(625);
  });
});

describe('ranks', () => {
  it('evolves at set levels', () => {
    expect([1, 2, 3, 6, 10, 15, 22, 30, 99].map((l) => rankFor(l).tier)).toEqual([0, 0, 1, 2, 3, 4, 5, 6, 10]);
  });
});
