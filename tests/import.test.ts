import { describe, expect, it } from 'vitest';
import { PROBLEMS } from '../src/bosses/problems';
import { BOSSES } from '../src/bosses/registry';
import { dailyQuests } from '../src/quests/quests';
import { ACHIEVEMENTS, evaluate } from '../src/shared/achievements';
import { applySolve, emptyProgress, stats, totalXp } from '../src/shared/game';
import { applyImport } from '../src/shared/importer';
import { rankFor, RANKS } from '../src/shared/ranks';
import { streaks } from '../src/shared/streak';
import type { Difficulty, SolveInput } from '../src/shared/types';

// Wednesday 9 December 2026, noon local time.
const NOW = new Date(2026, 11, 9, 12).getTime();
const q = (slug: string, difficulty: Difficulty = 'Easy', topics: string[] = []): SolveInput =>
  ({ slug, title: slug, difficulty, topics });
const many = (n: number, difficulty: Difficulty = 'Medium', topics: string[] = []) =>
  Array.from({ length: n }, (_, i) => q(`p-${difficulty.toLowerCase()}-${i}`, difficulty, topics));

describe('importing past solves', () => {
  const history = many(10, 'Easy', ['array']);

  it('pays XP and solve achievements', () => {
    const { progress, summary } = applyImport(emptyProgress(), history, NOW);
    expect(summary.added).toBe(10);
    expect(summary.unlocked).toEqual(expect.arrayContaining(['first-blood', 'getting-started']));
    expect(summary.xp).toBe(totalXp(progress));
    expect(summary.xp).toBeGreaterThanOrEqual(10 * 50 + 125);
    expect(summary.levelAfter).toBeGreaterThan(summary.levelBefore);
  });

  it('never counts for streaks, today, quests or habits', () => {
    const night = new Date(2026, 11, 12, 1).getTime(); // Saturday, 1 am
    const { progress } = applyImport(emptyProgress(), many(30), night);
    expect(streaks(progress, night)).toMatchObject({ current: 0, longest: 0, doneToday: false });
    expect(stats(progress, night).today).toBe(0);
    expect(dailyQuests(progress, night).every((x) => x.have === 0)).toBe(true);
    expect(progress.quests).toBeUndefined();
    const ids = Object.keys(evaluate(progress).unlocked);
    for (const id of ['spark', 'night-owl', 'weekend-raider']) expect(ids).not.toContain(id);
  });

  it('adds each problem once and leaves live solves as they were', () => {
    const live = applySolve(emptyProgress(), history[0], NOW).progress;
    const first = applyImport(live, history, NOW + 1000);
    expect(first.summary.added).toBe(9);
    expect(first.progress.solves[history[0].slug].imported).toBeUndefined();
    const again = applyImport(first.progress, history, NOW + 2000);
    expect(again.summary).toMatchObject({ added: 0, xp: 0, unlocked: [], defeated: [] });
    expect(again.progress).toBe(first.progress);
    expect(applySolve(again.progress, history[3], NOW).result.awarded).toBe(false);
    expect(streaks(again.progress, NOW).current).toBe(1);
  });

  it('defeats bosses, including gated ones, and pays boss badges', () => {
    const all = Object.values(PROBLEMS).flat().map((x) => q(x.slug, 'Hard'));
    const { progress, summary } = applyImport(emptyProgress(), all, NOW);
    expect(summary.defeated).toHaveLength(BOSSES.length);
    expect(summary.unlocked).toEqual(expect.arrayContaining(['giant-slayer', 'region-conqueror', 'boss-hunter', 'godslayer']));
    expect(evaluate(progress).tally.regions).toBe(17);
  });

  it('fills in topics that an earlier import could not read', () => {
    const first = applyImport(emptyProgress(), [q('a')], NOW).progress;
    const second = applyImport(first, [q('a', 'Easy', ['array'])], NOW + 1).progress;
    expect(second.solves.a.topics).toEqual(['array']);
    expect(second.solves.a.solvedAt).toBe(NOW);
  });
});

describe('ranks and achievements', () => {
  it('has twelve ranks up to level 100, keeping the old thresholds', () => {
    expect(RANKS.map((r) => r.level)).toEqual([1, 3, 6, 10, 15, 22, 30, 40, 55, 70, 85, 100]);
    expect(rankFor(39).name).toBe('Legendary Coder');
    expect(rankFor(40).name).toBe('Mythic');
    expect(rankFor(250)).toMatchObject({ name: 'Code Deity', next: null });
  });

  it('has unique ids that fit the database title column', () => {
    const ids = ACHIEVEMENTS.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.every((id) => /^[a-z0-9-]{1,40}$/.test(id))).toBe(true);
  });

  it('unlocks habit titles from live solves', () => {
    let p = emptyProgress();
    // Saturday 12 December 2026 and the Sunday after it.
    const times = [[12, 1], [12, 5], [12, 14], [13, 14], [13, 15]];
    times.forEach(([day, hour], i) => (p = applySolve(p, q(`w${i}`), new Date(2026, 11, day, hour).getTime()).progress));
    expect(Object.keys(evaluate(p).unlocked)).toEqual(expect.arrayContaining(['night-owl', 'early-bird', 'weekend-raider']));
  });

  it('counts topic titles', () => {
    const { progress } = applyImport(emptyProgress(), many(50, 'Medium', ['graph-theory', 'binary-tree']), NOW);
    expect(Object.keys(evaluate(progress).unlocked)).toEqual(expect.arrayContaining(['graph-cartographer', 'tree-whisperer']));
  });
});
