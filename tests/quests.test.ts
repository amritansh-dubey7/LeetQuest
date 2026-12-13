import { describe, expect, it } from 'vitest';
import { dailyQuests, questBonus, settleQuests } from '../src/quests/quests';
import { applySolve, emptyProgress } from '../src/shared/game';

const day = (d: number) => new Date(2026, 11, d, 12).getTime();

describe('daily quests', () => {
  it('gives three quests, pays each once and refreshes next day', () => {
    let p = emptyProgress();
    const titles: string[] = [];
    ['Easy', 'Easy', 'Medium'].forEach((difficulty, i) => {
      const slug = ['two-sum', 'move-zeroes', 'rotate-array'][i];
      const r = applySolve(p, { slug, title: slug, difficulty: difficulty as 'Easy', topics: ['array', 'string', 'hash-table', 'linked-list', 'two-pointers'] }, day(12));
      p = r.progress;
      titles.push(...r.result.quests);
    });
    expect(dailyQuests(p, day(12)).every((q) => q.claimed)).toBe(true);
    expect(new Set(titles).size).toBe(3);
    expect(settleQuests(p, day(12))).toBe(p);
    expect(questBonus(p)).toBeGreaterThan(0);
    expect(dailyQuests(p, day(13)).some((q) => q.claimed)).toBe(false);
  });
});
