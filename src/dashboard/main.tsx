import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import { ACHIEVEMENTS, evaluate } from '../shared/achievements';
import { levelInfo, stats } from '../shared/game';
import { RANKS, rankFor } from '../shared/ranks';
import type { Hero, HeroClass } from '../shared/types';
import { Avatar } from '../ui/Avatar';
import { AchievementCard } from '../ui/Badge';
import { LevelCard, SolveList, StatTiles } from '../ui/parts';
import { useHero } from '../ui/useHero';
import { useProgress } from '../ui/useProgress';
import '../ui/styles.css';
import { BossBadges, QuestList } from '../ui/Game';
import { Arena } from './arena/Arena';

const TABS = ['Character', 'Arena', 'Quests', 'Achievements', 'Statistics'] as const;
const CLASSES: HeroClass[] = ['knight', 'mage', 'rogue'];
const heading = 'text-sm font-semibold uppercase tracking-widest text-slate-400';

/** The import has to run on leetcode.com, so leave a note and open it. */
async function requestImport() {
  await chrome.storage.local.set({ importRequested: Date.now() });
  await chrome.tabs.create({ url: 'https://leetcode.com/problemset/' });
}

interface CharacterProps {
  level: number;
  hero: Hero;
  setHero: (h: Hero) => void;
  unlocked: Record<string, number>;
}

function CharacterTab({ level, hero, setHero, unlocked }: CharacterProps) {
  const current = rankFor(level).tier;
  return (
    <>
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-edge bg-panel p-3 text-sm">
        <p className="text-slate-400">Solved problems before installing LeetQuest? Claim the XP and bosses.</p>
        <button onClick={() => void requestImport()} className="rounded-xl bg-arcane px-4 py-2 font-semibold text-white">
          Import from LeetCode
        </button>
      </section>
      <h2 className={heading}>Your hero</h2>
      <label className="block text-sm">
        Name
        <input
          className="ml-3 rounded-lg border border-edge bg-panel px-3 py-1.5"
          maxLength={20}
          value={hero.name}
          onChange={(e) => setHero({ ...hero, name: e.target.value })}
        />
      </label>
      <label className="block text-sm">
        Title
        <select
          className="ml-3 rounded-lg border border-edge bg-panel px-3 py-1.5"
          value={hero.title ?? ''}
          onChange={(e) => setHero({ ...hero, title: e.target.value || undefined })}
        >
          <option value="">No title</option>
          {ACHIEVEMENTS.filter((a) => a.id in unlocked).map((a) => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </select>
      </label>
      <div className="flex gap-3">
        {CLASSES.map((c) => (
          <button
            key={c}
            aria-pressed={hero.heroClass === c}
            onClick={() => setHero({ ...hero, heroClass: c })}
            className={`rounded-2xl border bg-panel p-3 capitalize ${hero.heroClass === c ? 'border-arcane' : 'border-edge'}`}
          >
            <Avatar tier={current} heroClass={c} size={72} />
            {c}
          </button>
        ))}
      </div>
      <h2 className={heading}>Evolution path</h2>
      <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {RANKS.map((r, tier) => (
          <li
            key={r.name}
            className={`rounded-2xl border bg-panel p-3 text-center ${tier === current ? 'border-gold' : 'border-edge'}`}
          >
            <div className={`flex justify-center ${tier > current ? 'opacity-30 grayscale' : ''}`}>
              <Avatar tier={tier} heroClass={hero.heroClass} size={88} />
            </div>
            <p className="font-semibold" style={{ color: r.color }}>{r.name}</p>
            <p className="text-xs text-slate-400">
              {tier === current ? 'Current rank' : tier < current ? 'Achieved' : `Level ${r.level}`}
            </p>
          </li>
        ))}
      </ol>
    </>
  );
}

function GameCenter() {
  const progress = useProgress();
  const [hero, setHero] = useHero();
  const [tab, setTab] = useState<(typeof TABS)[number]>(location.hash === '#arena' ? 'Arena' : 'Character');
  if (!progress) return null;
  const s = stats(progress);
  const { unlocked, tally } = evaluate(progress);
  return (
    <main className={`mx-auto space-y-5 p-4 sm:p-8 ${tab === 'Arena' ? 'max-w-6xl' : 'max-w-3xl'}`}>
      <h1 className="text-lg font-bold uppercase tracking-[0.3em] text-arcane">LeetQuest · Game Center</h1>
      <LevelCard xp={s.xp} hero={hero} streak={s.streak} />
      <nav className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t}
            aria-current={tab === t ? 'page' : undefined}
            onClick={() => setTab(t)}
            className={`rounded-full px-4 py-1.5 text-sm ${tab === t ? 'bg-arcane text-white' : 'bg-panel text-slate-400'}`}
          >
            {t}
          </button>
        ))}
      </nav>
      {tab === 'Character' && <CharacterTab level={levelInfo(s.xp).level} hero={hero} setHero={setHero} unlocked={unlocked} />}
      {tab === 'Arena' && <Arena progress={progress} />}
      {tab === 'Quests' && <QuestList progress={progress} />}
      {tab === 'Achievements' && <BossBadges progress={progress} />}
      {tab === 'Achievements' &&
        [...new Set(ACHIEVEMENTS.map((a) => a.group))].map((group) => (
          <section key={group} className="space-y-3">
            <h2 className={heading}>{group}</h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {ACHIEVEMENTS.filter((a) => a.group === group).map((a) => (
                <AchievementCard
                  key={a.id}
                  item={a}
                  value={tally[a.metric]}
                  unlockedAt={unlocked[a.id]}
                  worn={hero.title === a.id}
                  onWear={() => setHero({ ...hero, title: hero.title === a.id ? undefined : a.id })}
                />
              ))}
            </ul>
          </section>
        ))}
      {tab === 'Statistics' && (
        <>
          <StatTiles s={s} />
          <p className="text-sm text-slate-400">Longest streak: {s.streak.longest} days</p>
          <h2 className={heading}>Solve history</h2>
          <SolveList solves={s.recent} dated />
        </>
      )}
    </main>
  );
}

document.body.className = 'min-h-screen bg-ink text-slate-100';
createRoot(document.getElementById('root')!).render(
  <MotionConfig reducedMotion="user">
    <GameCenter />
  </MotionConfig>,
);
