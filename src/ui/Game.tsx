import { formatDate } from '../shared/date';
import { useEffect, useState } from 'react';
import { activeBossId, bossState } from '../bosses/engine';
import { BOSSES } from '../bosses/registry';
import { dailyQuests } from '../quests/quests';
import type { Progress } from '../shared/types';
import { Sigil } from './Sigil';
import { usePinned } from './usePinned';

export function QuestList({ progress }: { progress: Progress }) {
  // Re-check the date each minute so quests refresh at midnight.
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);
  return (
    <section aria-label="Daily quests" className="space-y-1.5 rounded-xl border border-edge bg-panel p-2.5 text-xs">
      <p className="text-slate-400">Daily quests</p>
      {dailyQuests(progress, Math.max(now, Date.now())).map((q) => (
        <p key={q.key} className={`flex justify-between gap-2 ${q.claimed ? 'text-easy' : 'text-slate-200'}`}>
          <span>{q.title}</span>
          <span className="shrink-0">{q.claimed ? 'Done' : `${q.have}/${q.goal}`}, {q.reward} XP</span>
        </p>
      ))}
    </section>
  );
}

export function ActiveBoss({ progress }: { progress: Progress }) {
  const [pinned] = usePinned();
  const boss = BOSSES.find((b) => b.id === activeBossId(progress, pinned));
  if (!boss) return null;
  const { remaining } = bossState(progress, boss);
  return (
    <section aria-label="Active boss" className="rounded-xl border border-volt/50 bg-panel p-2.5 text-xs">
      <p className="flex justify-between">
        <span className="font-semibold">{boss.name}</span>
        <span className="text-slate-400">{remaining} HP</span>
      </p>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-edge">
        <div className="h-full bg-hard" style={{ width: `${(remaining / boss.hp) * 100}%` }} />
      </div>
    </section>
  );
}

export function BossBadges({ progress }: { progress: Progress }) {
  return (
    <ul aria-label="Boss badges" className="grid grid-cols-3 gap-2 sm:grid-cols-6">
      {BOSSES.map((b) => {
        const at = progress.defeated?.[b.id];
        return (
          <li key={b.id} className={`flex flex-col items-center rounded-xl border bg-panel p-2 text-center text-[11px] ${at ? 'border-gold text-gold' : 'border-edge text-slate-400'}`}>
            <Sigil boss={b} color={at ? '#fbbf24' : '#4b4b60'} size={40} />
            {b.name}
            <span>{at ? formatDate(at) : 'Locked'}</span>
          </li>
        );
      })}
    </ul>
  );
}
