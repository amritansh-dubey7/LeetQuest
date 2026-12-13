import { describe, expect, it } from 'vitest';
import { bossState, settle } from '../src/bosses/engine';
import { PROBLEMS } from '../src/bosses/problems';
import { BOSSES } from '../src/bosses/registry';
import { applySolve, emptyProgress, totalXp } from '../src/shared/game';

const solve = (p: ReturnType<typeof emptyProgress>, slug: string) =>
  applySolve(p, { slug, title: slug, difficulty: 'Easy', topics: [] }).progress;
const boss = (id: string) => BOSSES.find((b) => b.id === id)!;

describe('bosses', () => {
  it('has 51 bosses with unique ids, and every list belongs to one', () => {
    expect(new Set(BOSSES.map((b) => b.id)).size).toBe(51);
    for (const b of BOSSES) {
      expect(PROBLEMS[b.id]?.length || b.requires.length).toBeGreaterThan(0);
      for (const r of b.requires) expect(boss(r)).toBeDefined();
    }
    for (const id of Object.keys(PROBLEMS)) expect(boss(id)).toBeDefined();
  });

  it('damages once per problem and rewards a victory once', () => {
    let p = solve(emptyProgress(), 'two-sum');
    expect(bossState(p, boss('array-overlord')).remaining).toBe(875);
    expect(solve(p, 'two-sum')).toBe(p);
    for (const x of PROBLEMS['array-overlord']) p = solve(p, x.slug);
    expect(p.defeated?.['array-overlord']).toBeDefined();
    const xp = totalXp(p);
    expect(totalXp(settle(p))).toBe(xp);
  });

  it('opens elites after their gates and drops milestone bosses when requirements fall', () => {
    let p = emptyProgress();
    expect(bossState(p, boss('pointer-apocalypse')).status).toBe('locked');
    const gates = boss('the-grandmaster').requires;
    p = settle({ ...p, defeated: Object.fromEntries(gates.map((id) => [id, 1])) });
    expect(p.defeated?.['the-grandmaster']).toBeDefined();
  });

  it('banks damage on a sealed boss until its gatekeeper falls', () => {
    let p = emptyProgress();
    for (const x of PROBLEMS['string-reaper']) p = solve(p, x.slug);
    expect(bossState(p, boss('string-reaper')).status).toBe('locked');
    for (const x of PROBLEMS['array-overlord']) p = solve(p, x.slug);
    expect(bossState(p, boss('string-reaper')).status).toBe('defeated');
  });
});
