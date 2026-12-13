import { createRoot } from 'react-dom/client';
import { ExternalLink } from 'lucide-react';
import { ACHIEVEMENTS, evaluate } from '../shared/achievements';
import { stats } from '../shared/game';
import { BadgeIcon } from '../ui/Badge';
import { useHero } from '../ui/useHero';
import { LevelCard } from '../ui/parts';
import { useProgress } from '../ui/useProgress';
import '../ui/styles.css';
import { ActiveBoss, QuestList } from '../ui/Game';

function Popup() {
  const progress = useProgress();
  const [hero] = useHero();
  if (!progress) return <main className="w-[360px] bg-ink p-4" />;
  const s = stats(progress);
  const { unlocked } = evaluate(progress);
  // One row only: the newest badges, padded with the next ones to earn.
  const badges = [...ACHIEVEMENTS]
    .sort((a, b) => (unlocked[b.id] ?? -1) - (unlocked[a.id] ?? -1))
    .slice(0, 9);
  const tiles = [
    ['Solved', s.solved, 'text-volt'],
    ['Today', s.today, 'text-arcane'],
    ['Easy', s.count.Easy, 'text-easy'],
    ['Med', s.count.Medium, 'text-medium'],
    ['Hard', s.count.Hard, 'text-hard'],
  ] as const;
  return (
    <main className="w-[360px] space-y-2 bg-ink p-3 text-slate-100">
      <h1 className="text-sm font-bold uppercase tracking-[0.3em] text-arcane">LeetQuest</h1>
      <LevelCard xp={s.xp} hero={hero} streak={s.streak} />
      <dl className="grid grid-cols-5 rounded-xl border border-edge bg-panel py-1.5 text-center">
        {tiles.map(([label, value, color]) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="text-[10px] uppercase tracking-wider text-slate-400">{label}</dt>
            <dd className={`text-lg font-bold ${color}`}>{value}</dd>
          </div>
        ))}
      </dl>
      <ActiveBoss progress={progress} />
      <QuestList progress={progress} />
      <section aria-label="Achievements" className="rounded-xl border border-edge bg-panel p-2.5">
        <p className="mb-2 text-[11px] uppercase tracking-wider text-slate-400">
          Badges {Object.keys(unlocked).length} / {ACHIEVEMENTS.length}
        </p>
        <div className="flex justify-between">
          {badges.map((a) => (
            <span key={a.id} title={`${a.name}: ${a.description}`} className={a.id in unlocked ? 'text-gold' : 'text-slate-700'}>
              <BadgeIcon id={a.id} size={20} />
            </span>
          ))}
        </div>
      </section>
      <button
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-arcane py-2.5 text-sm font-semibold text-white hover:brightness-110"
        onClick={() => chrome.tabs.create({ url: chrome.runtime.getURL('dashboard.html') })}
      >
        Open Game Center <ExternalLink size={16} aria-hidden />
      </button>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<Popup />);
