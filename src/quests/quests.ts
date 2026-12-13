import { PROBLEMS } from '../bosses/problems';
import { dayNumber } from '../shared/streak';
import type { Progress, Solve } from '../shared/types';

const TOPICS = ['array', 'string', 'hash-table', 'linked-list', 'two-pointers'];
const LISTED = new Set(Object.values(PROBLEMS).flat().map((x) => x.slug));

/** Three quests picked from the date and past solves, so they stay the same all day. */
export function dailyQuests(p: Progress, now = Date.now()) {
  const day = dayNumber(now);
  const solves = Object.values(p.solves);
  const today = solves.filter((s) => !s.imported && dayNumber(s.solvedAt) === day);
  const past = solves.filter((s) => s.imported || dayNumber(s.solvedAt) < day);
  const seen = (t: string) => past.filter((s) => s.topics.includes(t)).length;
  const weak = TOPICS.map((t, i) => ({ t, n: seen(t), tie: (i + day) % TOPICS.length }))
    .sort((a, b) => a.n - b.n || a.tie - b.tie)[0].t;
  const count = (ok: (s: Solve) => boolean) => today.filter(ok).length;

  const pool = [
    { id: 'easy', title: 'Solve 2 Easy problems', goal: 2, reward: 50, have: count((s) => s.difficulty === 'Easy') },
    { id: 'medium', title: 'Solve 1 Medium problem', goal: 1, reward: 60, have: count((s) => s.difficulty === 'Medium') },
    { id: 'three', title: 'Solve 3 new problems', goal: 3, reward: 100, have: today.length },
    { id: 'weak', title: `Train a weak topic: ${weak.replace('-', ' ')}`, goal: 1, reward: 50, have: count((s) => s.topics.includes(weak)) },
  ];
  const before = new Set(past.map((s) => s.slug));
  if ([...LISTED].some((slug) => !before.has(slug))) {
    pool.push({ id: 'boss', title: 'Damage a boss', goal: 1, reward: 50, have: count((s) => LISTED.has(s.slug)) });
  }
  return [0, 1, 2].map((i) => {
    const q = pool[(day + i) % pool.length];
    const key = `${day}:${q.id}`;
    const claimed = p.quests?.[key] !== undefined;
    return { ...q, key, claimed, have: claimed ? q.goal : Math.min(q.have, q.goal) };
  });
}

/** Pays each finished quest once and remembers it. */
export function settleQuests(p: Progress, now = Date.now()): Progress {
  const won = dailyQuests(p, now).filter((q) => !q.claimed && q.have >= q.goal);
  if (!won.length) return p;
  return { ...p, quests: { ...p.quests, ...Object.fromEntries(won.map((q) => [q.key, q.reward])) } };
}

export const questBonus = (p: Progress) => Object.values(p.quests ?? {}).reduce((a, b) => a + b, 0);
