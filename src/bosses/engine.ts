import type { Progress } from '../shared/types';
import { PROBLEMS } from './problems';
import { BOSSES, type Boss } from './registry';

export function bossState(p: Progress, boss: Boss) {
  const list = PROBLEMS[boss.id] ?? [];
  const met = boss.requires.filter((id) => p.defeated?.[id]).length;
  // A boss without its own problems falls when the bosses it requires have fallen.
  const total = list.length || boss.requires.length;
  const done = list.length ? list.filter((x) => Object.hasOwn(p.solves, x.slug)).length : met;
  const defeated = !!p.defeated?.[boss.id];
  const share = defeated ? 1 : total ? done / total : 0;
  const locked = !total || (list.length > 0 && met < boss.requires.length);
  return {
    list,
    done,
    total,
    remaining: boss.hp - Math.round(boss.hp * share),
    percent: Math.round(share * 100),
    status: defeated ? ('defeated' as const) : locked ? ('locked' as const) : ('open' as const),
  };
}

/** Saves new victories. A saved victory is permanent, so its reward counts once. */
export function settle(p: Progress, now = Date.now()): Progress {
  let next = p;
  // Registry order puts each region's gatekeeper first, so one pass is enough.
  for (const boss of BOSSES) {
    const s = bossState(next, boss);
    if (s.status === 'open' && s.done === s.total) {
      next = { ...next, defeated: { ...next.defeated, [boss.id]: now } };
    }
  }
  return next;
}

export const bossBonus = (p: Progress) =>
  BOSSES.reduce((sum, b) => sum + (p.defeated?.[b.id] ? b.reward : 0), 0);

/** The boss you chose, else the open boss you hit most recently. */
export function activeBossId(p: Progress, pinned?: string) {
  const chosen = BOSSES.find((b) => b.id === pinned);
  if (chosen && bossState(p, chosen).status === 'open') return chosen.id;
  let best: string | undefined;
  let latest = 0;
  for (const boss of BOSSES) {
    const s = bossState(p, boss);
    if (s.status !== 'open') continue;
    for (const x of s.list) {
      const hit = p.solves[x.slug];
      // Imported hits rank below any live one: furthest-along boss wins.
      const at = hit ? (hit.imported ? s.done / (s.total + 1) : hit.solvedAt) : 0;
      if (at > latest) [best, latest] = [boss.id, at];
    }
  }
  return best;
}
