import { BOSSES } from '../bosses/registry';
import { dayNumber } from './streak';
import type { Progress, Solve } from './types';

interface Tally {
  solved: number;
  easy: number;
  medium: number;
  hard: number;
  array: number;
  dp: number;
  string: number;
  tree: number;
  graph: number;
  hash: number;
  binarySearch: number;
  stack: number;
  /** Longest run of consecutive solving days so far. */
  streak: number;
  /** Solves between midnight and 4 am, and between 4 and 7 am. */
  night: number;
  early: number;
  /** Most solves in a single Saturday plus Sunday. */
  weekend: number;
  bosses: number;
  /** Regions with every boss defeated. */
  regions: number;
}

export type Group = 'Total solved' | 'Difficulty' | 'Streaks' | 'Topics' | 'Bosses' | 'Habits';

export interface Achievement {
  id: string;
  name: string;
  description: string;
  reward: number;
  metric: keyof Tally;
  goal: number;
  group: Group;
}

type Row = [id: string, name: string, description: string, metric: keyof Tally, goal: number, reward: number];

const group = (name: Group, rows: Row[]): Achievement[] =>
  rows.map(([id, title, description, metric, goal, reward]) => ({ id, name: title, description, metric, goal, reward, group: name }));

export const ACHIEVEMENTS: Achievement[] = [
  ...group('Total solved', [
    ['first-blood', 'First Blood', 'Get your first accepted problem', 'solved', 1, 25],
    ['getting-started', 'Getting Started', 'Solve 10 problems', 'solved', 10, 100],
    ['half-century', 'Half Century', 'Solve 50 problems', 'solved', 50, 300],
    ['centurion', 'Centurion', 'Solve 100 problems', 'solved', 100, 600],
    ['problem-hunter', 'Problem Hunter', 'Solve 250 problems', 'solved', 250, 800],
    ['veteran', 'Veteran', 'Solve 500 problems', 'solved', 500, 1200],
    ['warlord', 'Warlord', 'Solve 1000 problems', 'solved', 1000, 2000],
    ['living-legend', 'Living Legend', 'Solve 2000 problems', 'solved', 2000, 4000],
  ]),
  ...group('Difficulty', [
    ['warm-up-king', 'Warm-Up King', 'Solve 100 Easy problems', 'easy', 100, 300],
    ['medium-rare', 'Medium Rare', 'Solve 100 Medium problems', 'medium', 100, 500],
    ['fearless', 'Fearless', 'Solve your first Hard problem', 'hard', 1, 50],
    ['hardcore', 'Hardcore', 'Solve 25 Hard problems', 'hard', 25, 500],
    ['nightmare-walker', 'Nightmare Walker', 'Solve 100 Hard problems', 'hard', 100, 1500],
  ]),
  ...group('Streaks', [
    ['spark', 'Spark', 'Reach a 3-day streak', 'streak', 3, 50],
    ['consistent-warrior', 'Consistent Warrior', 'Reach a 7-day streak', 'streak', 7, 150],
    ['unstoppable', 'Unstoppable', 'Reach a 30-day streak', 'streak', 30, 750],
    ['iron-will', 'Iron Will', 'Reach a 60-day streak', 'streak', 60, 1200],
    ['century-flame', 'Century Flame', 'Reach a 100-day streak', 'streak', 100, 2500],
    ['eternal', 'Eternal', 'Reach a 365-day streak', 'streak', 365, 8000],
  ]),
  ...group('Topics', [
    ['array-master', 'Array Master', 'Solve 50 array problems', 'array', 50, 300],
    ['dp-legend', 'DP Legend', 'Solve 20 dynamic programming problems', 'dp', 20, 400],
    ['string-weaver', 'String Weaver', 'Solve 50 string problems', 'string', 50, 300],
    ['tree-whisperer', 'Tree Whisperer', 'Solve 50 tree problems', 'tree', 50, 300],
    ['graph-cartographer', 'Graph Cartographer', 'Solve 50 graph problems', 'graph', 50, 300],
    ['hash-sorcerer', 'Hash Sorcerer', 'Solve 50 hash table problems', 'hash', 50, 300],
    ['binary-blade', 'Binary Blade', 'Solve 50 binary search problems', 'binarySearch', 50, 300],
    ['stack-keeper', 'Stack Keeper', 'Solve 50 stack problems', 'stack', 50, 300],
  ]),
  ...group('Bosses', [
    ['giant-slayer', 'Giant Slayer', 'Defeat your first boss', 'bosses', 1, 100],
    ['region-conqueror', 'Region Conqueror', 'Defeat every boss in one region', 'regions', 1, 300],
    ['boss-hunter', 'Boss Hunter', 'Defeat 25 bosses', 'bosses', 25, 1000],
    ['godslayer', 'Godslayer', `Defeat all ${BOSSES.length} bosses`, 'bosses', BOSSES.length, 5000],
  ]),
  ...group('Habits', [
    ['night-owl', 'Night Owl', 'Solve a problem between midnight and 4 am', 'night', 1, 50],
    ['early-bird', 'Early Bird', 'Solve a problem between 4 and 7 am', 'early', 1, 50],
    ['weekend-raider', 'Weekend Raider', 'Solve 5 problems in one weekend', 'weekend', 5, 150],
  ]),
];

/** The worn title's name, or nothing for an unknown id. */
export const titleName = (id?: string) => ACHIEVEMENTS.find((x) => x.id === id)?.name;

const TOPIC_METRICS: [keyof Tally, string[]][] = [
  ['array', ['array']],
  ['dp', ['dynamic-programming']],
  ['string', ['string']],
  ['tree', ['tree', 'binary-tree', 'binary-search-tree']],
  ['graph', ['graph', 'graph-theory']],
  ['hash', ['hash-table']],
  ['binarySearch', ['binary-search']],
  ['stack', ['stack']],
];

/** Day number of this weekend's Saturday, or null on a weekday. (Day 0 was a Thursday.) */
function weekendOf(day: number) {
  const weekday = (day + 4) % 7;
  return weekday === 6 ? day : weekday === 0 ? day - 1 : null;
}

/**
 * Replays the solve history in order. Unlocks are never stored separately, so
 * they always agree with the history and include solves made before an update.
 * Imported solves have no real date, so they skip streaks and habits.
 */
export function evaluate(p: Progress) {
  const tally: Tally = {
    solved: 0, easy: 0, medium: 0, hard: 0, array: 0, dp: 0, string: 0, tree: 0, graph: 0,
    hash: 0, binarySearch: 0, stack: 0, streak: 0, night: 0, early: 0, weekend: 0, bosses: 0, regions: 0,
  };
  const unlocked: Record<string, number> = {};
  let bonus = 0;
  const check = (at: number) => {
    for (const item of ACHIEVEMENTS) {
      if (!(item.id in unlocked) && tally[item.metric] >= item.goal) {
        unlocked[item.id] = at;
        bonus += item.reward;
      }
    }
  };

  let run = 0;
  let lastDay = -Infinity;
  const weekends = new Map<number, number>();
  const ordered: Solve[] = Object.values(p.solves).sort((x, y) => x.solvedAt - y.solvedAt);
  for (const s of ordered) {
    tally.solved++;
    tally[s.difficulty === 'Easy' ? 'easy' : s.difficulty === 'Medium' ? 'medium' : 'hard']++;
    for (const [metric, topics] of TOPIC_METRICS) {
      if (topics.some((t) => s.topics.includes(t))) tally[metric]++;
    }
    if (!s.imported) {
      const day = dayNumber(s.solvedAt);
      if (day !== lastDay) run = day === lastDay + 1 ? run + 1 : 1;
      lastDay = day;
      tally.streak = Math.max(tally.streak, run);
      const hour = new Date(s.solvedAt).getHours();
      if (hour < 4) tally.night++;
      else if (hour < 7) tally.early++;
      const weekend = weekendOf(day);
      if (weekend !== null) {
        const count = (weekends.get(weekend) ?? 0) + 1;
        weekends.set(weekend, count);
        tally.weekend = Math.max(tally.weekend, count);
      }
    }
    check(s.solvedAt);
  }

  // Boss badges come from the saved victories, replayed the same way.
  const left = new Map<number, number>();
  for (const b of BOSSES) left.set(b.region, (left.get(b.region) ?? 0) + 1);
  const wins = BOSSES.filter((b) => p.defeated?.[b.id]).sort((x, y) => p.defeated![x.id] - p.defeated![y.id]);
  for (const b of wins) {
    tally.bosses++;
    left.set(b.region, left.get(b.region)! - 1);
    if (!left.get(b.region)) tally.regions++;
    check(p.defeated![b.id]);
  }

  return { unlocked, bonus, tally };
}
