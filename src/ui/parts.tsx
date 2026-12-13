import { formatDate } from '../shared/date';
import { Flame, Swords } from 'lucide-react';
import { useState } from 'react';
import { titleName } from '../shared/achievements';
import { levelInfo, stats } from '../shared/game';
import { rankFor } from '../shared/ranks';
import type { Hero, Solve } from '../shared/types';
import { Avatar } from './Avatar';
import { XpBar } from './XpBar';

type Stats = ReturnType<typeof stats>;

export function LevelCard({ xp, hero, streak }: { xp: number; hero: Hero; streak: Stats['streak'] }) {
  const { level, into, needed } = levelInfo(xp);
  const rank = rankFor(level);
  return (
    <section className="rounded-2xl border border-edge bg-panel p-3">
      <div className="flex items-center gap-3">
        <Avatar tier={rank.tier} heroClass={hero.heroClass} size={72} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-slate-400">
            {hero.name}
            {titleName(hero.title) && <span className="ml-1.5 font-semibold text-gold">{titleName(hero.title)}</span>}
          </p>
          <p className="text-2xl font-bold tracking-wide">Level {level}</p>
          <p className="text-sm font-semibold" style={{ color: rank.color }}>{rank.name}</p>
          <p className="text-xs text-slate-400">{xp.toLocaleString()} lifetime XP</p>
        </div>
        <div className={`text-center ${streak.current ? 'text-gold' : 'text-slate-500'}`}>
          <Flame size={24} className="mx-auto" aria-hidden />
          <p className="text-sm font-bold">{streak.current}-day</p>
          <p className="text-[10px] text-slate-400">
            {streak.doneToday ? 'done today' : streak.current ? 'solve to keep' : 'streak'}
          </p>
        </div>
      </div>
      <div className="mt-3">
        <XpBar into={into} needed={needed} />
        <p className="mt-1.5 text-right text-xs text-slate-400">
          {into} / {needed} XP to level {level + 1}
        </p>
      </div>
    </section>
  );
}

const Tile = ({ label, value, color }: { label: string; value: number; color: string }) => (
  <div className="rounded-xl border border-edge bg-panel p-2.5 text-center">
    <p className={`text-xl font-bold ${color}`}>{value}</p>
    <p className="text-[11px] uppercase tracking-wider text-slate-400">{label}</p>
  </div>
);

export function StatTiles({ s }: { s: Stats }) {
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2">
        <Tile label="Solved" value={s.solved} color="text-volt" />
        <Tile label="Today" value={s.today} color="text-arcane" />
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Tile label="Easy" value={s.count.Easy} color="text-easy" />
        <Tile label="Medium" value={s.count.Medium} color="text-medium" />
        <Tile label="Hard" value={s.count.Hard} color="text-hard" />
      </div>
    </div>
  );
}

const color = { Easy: 'text-easy', Medium: 'text-medium', Hard: 'text-hard' } as const;

export function SolveList({ solves, dated }: { solves: Solve[]; dated?: boolean }) {
  // An import can add thousands of rows, so draw them in batches.
  const [limit, setLimit] = useState(100);
  if (!solves.length) {
    return (
      <p className="flex items-center gap-2 rounded-xl border border-dashed border-edge p-3 text-sm text-slate-400">
        <Swords size={18} aria-hidden /> Submit an accepted solution on LeetCode to earn your first XP.
      </p>
    );
  }
  return (
    <ul className="space-y-1.5">
      {solves.slice(0, limit).map((s) => (
        <li key={s.slug} className="flex items-center gap-2 rounded-xl border border-edge bg-panel px-3 py-2 text-sm">
          <a
            className="min-w-0 flex-1 truncate hover:text-volt"
            href={`https://leetcode.com/problems/${s.slug}/`}
            target="_blank"
            rel="noreferrer"
          >
            {s.title}
          </a>
          {dated && (
            <span className="text-xs text-slate-500">
              {s.imported ? 'Imported' : formatDate(s.solvedAt)}
            </span>
          )}
          <span className={`text-xs ${color[s.difficulty]}`}>{s.difficulty}</span>
          <span className="w-16 text-right text-xs font-semibold text-gold">+{s.xp} XP</span>
        </li>
      ))}
      {solves.length > limit && (
        <li>
          <button onClick={() => setLimit(limit + 500)} className="w-full rounded-xl border border-edge py-2 text-sm text-slate-300">
            Show more ({solves.length - limit} left)
          </button>
        </li>
      )}
    </ul>
  );
}
