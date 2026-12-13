import { useState } from 'react';
import { activeBossId, bossState } from '../../bosses/engine';
import { BOSSES, REGIONS, type Boss } from '../../bosses/registry';
import type { Progress } from '../../shared/types';
import { Portrait } from '../../ui/Sigil';
import { usePinned } from '../../ui/usePinned';

const LOOK = {
  locked: { color: '#4b4b60', label: 'Sealed' },
  open: { color: '#8b5cf6', label: 'Open' },
  active: { color: '#38bdf8', label: 'Active battle' },
  defeated: { color: '#fbbf24', label: 'Defeated' },
};

// One tint per region, in registry order.
const TINTS = '8b9d3a 2f7f9f b0763a 6d3fb5 9f3a4a b59a4a 3f8f5a 7a5ad0 3a6fd0 a8862a 2f9f8f 8a8fb0 c0603a 5a8a3a 4a5ab0 8b5cf6 fbbf24'.split(' ');

function view(progress: Progress, boss: Boss, active?: string) {
  const s = bossState(progress, boss);
  const look = LOOK[boss.id === active ? 'active' : s.status];
  return { ...s, ...look };
}

const Health = ({ left, max, color }: { left: number; max: number; color: string }) => (
  <div className="h-2 w-full overflow-hidden rounded-full bg-edge" role="img" aria-label={`${left} of ${max} health left`}>
    <div className="h-full" style={{ width: `${(left / max) * 100}%`, background: color }} />
  </div>
);

const Stars = ({ n }: { n: number }) => (
  <span aria-label={`Difficulty ${n} of 3`}>{'◆'.repeat(n) + '◇'.repeat(3 - n)}</span>
);

export function Arena({ progress }: { progress: Progress }) {
  const [region, setRegion] = useState(0);
  const [picked, setPicked] = useState<Boss | null>(null);
  const [pinned, pin] = usePinned();
  const active = activeBossId(progress, pinned);

  if (picked) {
    const v = view(progress, picked, active);
    const waiting = BOSSES.filter((b) => picked.requires.includes(b.id) && !progress.defeated?.[b.id])
      .map((b) => b.name)
      .join(', ');
    return (
      <div className="grid gap-6 md:grid-cols-2">
        <section
          className="flex flex-col items-center gap-3 rounded-t-[10rem] rounded-b-2xl border px-6 pb-6 pt-14 text-center"
          style={{ borderColor: v.color, background: `linear-gradient(${v.color}40, transparent 70%)` }}
        >
          <Portrait boss={picked} color={v.color} size={220} />
          <h2 className="font-serif text-4xl">{picked.name}</h2>
          <p className="text-slate-400">{picked.topic} · <Stars n={picked.difficulty} /></p>
          <Health left={v.remaining} max={picked.hp} color="#fb7185" />
          <p>{v.remaining} / {picked.hp} HP, {v.percent}% complete</p>
          <p className="text-gold">Reward: {picked.reward} XP and the {picked.name} badge</p>
          <p className="text-sm text-slate-400">
            {v.status !== 'defeated' && waiting ? `Still to defeat: ${waiting}. Your solves here still count.` : v.label}
          </p>
          {v.status === 'open' && (
            <button className="rounded-xl bg-arcane px-6 py-2.5 font-semibold text-white disabled:opacity-50" disabled={picked.id === active} onClick={() => pin(picked.id)}>
              {picked.id === active ? 'Active battle' : 'Set as active battle'}
            </button>
          )}
        </section>
        <section className="space-y-2">
          <button className="text-sm text-volt" onClick={() => setPicked(null)}>Back to {REGIONS[picked.region]}</button>
          {!v.list.length && <p className="text-slate-400">This boss falls when every boss it requires has been defeated.</p>}
          {v.list.map((x) => (
            <a
              key={x.slug}
              href={`https://leetcode.com/problems/${x.slug}/`}
              target="_blank"
              rel="noreferrer"
              className="flex justify-between gap-3 rounded-xl border border-edge bg-panel px-4 py-3"
            >
              <span>
                {x.title}
                <span className={`block text-xs ${{ Easy: 'text-easy', Medium: 'text-medium', Hard: 'text-hard' }[x.difficulty]}`}>{x.difficulty}</span>
              </span>
              <span className={`text-sm ${progress.solves[x.slug] ? 'text-easy' : 'text-volt'}`}>
                {progress.solves[x.slug] ? 'Solved' : 'Open problem'}
              </span>
            </a>
          ))}
        </section>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-[15rem_1fr]">
      <nav className="space-y-1" aria-label="Regions">
        {REGIONS.map((name, i) => {
          const bosses = BOSSES.filter((b) => b.region === i);
          const won = bosses.filter((b) => progress.defeated?.[b.id]).length;
          return (
            <button
              key={name}
              onClick={() => setRegion(i)}
              className={`flex w-full justify-between rounded-lg border px-3 py-2 text-left text-sm ${i === region ? 'border-arcane bg-panel' : 'border-transparent text-slate-400'}`}
            >
              <span>{name}</span>
              <span>{won}/{bosses.length}</span>
            </button>
          );
        })}
      </nav>
      <section className="rounded-2xl p-4" style={{ background: `radial-gradient(ellipse at top, #${TINTS[region]}55, transparent 70%)` }}>
        <h2 className="mb-4 font-serif text-3xl">{REGIONS[region]}</h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          {BOSSES.filter((b) => b.region === region).map((boss) => {
            const v = view(progress, boss, active);
            return (
              <button
                key={boss.id}
                onClick={() => setPicked(boss)}
                className="flex flex-col items-center gap-2 rounded-t-[8rem] rounded-b-xl border px-4 pb-4 pt-10 text-center"
                style={{ borderColor: v.color, background: `linear-gradient(${v.color}30, transparent 70%)` }}
              >
                <Portrait boss={boss} color={v.color} size={104} />
                <span className="font-serif text-lg">{boss.name}</span>
                <span className="text-xs" style={{ color: v.color }}><Stars n={boss.difficulty} /></span>
                <Health left={v.remaining} max={boss.hp} color={v.color} />
                <span className="text-xs text-slate-400">{v.label}, {v.remaining} HP</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
