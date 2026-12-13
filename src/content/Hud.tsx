import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ChevronUp, Flame } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { ACHIEVEMENTS } from '../shared/achievements';
import { levelInfo, stats } from '../shared/game';
import { rankFor } from '../shared/ranks';
import type { RecordResult } from '../shared/types';
import { BadgeIcon } from '../ui/Badge';
import { useHero } from '../ui/useHero';
import { useProgress } from '../ui/useProgress';
import { XpBar } from '../ui/XpBar';
import type { Notice } from './detector';
import { LevelUp } from './LevelUp';
import { Victory } from './Victory';
import { ActiveBoss, QuestList } from '../ui/Game';
import { ImportPanel } from './ImportPanel';

interface Layout {
  x: number; // distance from the right edge
  y: number; // distance from the bottom edge
  collapsed: boolean;
}

const DEFAULT: Layout = { x: 16, y: 16, collapsed: false };

const clamp = (v: number, max: number) => Math.min(Math.max(0, v), Math.max(0, max));

export function Hud({ subscribe }: { subscribe: (fn: (n: Notice) => void) => void }) {
  const progress = useProgress();
  const [hero] = useHero();
  const [party, setParty] = useState<RecordResult | null>(null);
  const [layout, setLayout] = useState<Layout>(DEFAULT);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [importing, setImporting] = useState(false);
  // Offer the history import until it is done or declined.
  const [offer, setOffer] = useState(false);
  useEffect(() => {
    chrome.storage.local.get(['importState', 'importRequested']).then((d) => {
      setOffer(!d.importState);
      // Set by the Game Center button just before it opened this tab.
      if (Date.now() - Number(d.importRequested ?? 0) < 120_000) {
        void chrome.storage.local.remove('importRequested');
        setImporting(true);
      }
    });
    const listener = (c: Record<string, chrome.storage.StorageChange>, area: string) => {
      if (area === 'local' && c.importState) setOffer(!c.importState.newValue);
    };
    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }, []);
  const drag = useRef<{ px: number; py: number; x: number; y: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  // The real height, so the title bar can never be pushed off the top.
  const [height, setHeight] = useState(0);
  useLayoutEffect(() => setHeight(box.current?.offsetHeight ?? 0));

  useEffect(() => {
    chrome.storage.local.get('hud').then((d) => d.hud && setLayout({ ...DEFAULT, ...d.hud }));
    subscribe((n) => {
      setNotice(n);
      if (n.kind === 'result' && (n.result.leveledUp || n.result.defeated.length)) setParty(n.result);
    });
  }, [subscribe]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 8000);
    return () => clearTimeout(t);
  }, [notice]);

  useEffect(() => {
    if (!party) return;
    const t = setTimeout(() => setParty(party.defeated.length && party.leveledUp ? { ...party, defeated: [] } : null), 5000);
    return () => clearTimeout(t);
  }, [party]);

  // Keep the HUD on screen when the window shrinks.
  const [, setTick] = useState(0);
  useEffect(() => {
    const onResize = () => setTick((n) => n + 1);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  if (!progress) return null;
  const s = stats(progress);
  const { level, into, needed } = levelInfo(s.xp);
  const save = (next: Layout) => {
    setLayout(next);
    void chrome.storage.local.set({ hud: next });
  };

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as Element).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { px: e.clientX, py: e.clientY, x: layout.x, y: layout.y };
  };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d || !box.current) return;
    setLayout((l) => ({
      ...l,
      x: clamp(d.x - (e.clientX - d.px), window.innerWidth - box.current!.offsetWidth),
      y: clamp(d.y - (e.clientY - d.py), window.innerHeight - box.current!.offsetHeight),
    }));
  };
  const up = () => {
    if (drag.current) save(layout);
    drag.current = null;
  };

  return (
    <>
    {importing && <ImportPanel heroClass={hero.heroClass} onClose={() => setImporting(false)} />}
    <AnimatePresence>
      {party &&
        (party.defeated.length ? (
          <Victory key="win" ids={party.defeated} onClose={() => setParty(party.leveledUp ? { ...party, defeated: [] } : null)} />
        ) : (
          <LevelUp key="up" result={party} heroClass={hero.heroClass} onClose={() => setParty(null)} />
        ))}
    </AnimatePresence>
    <div
      ref={box}
      className="fixed z-[2147483647] w-60 font-sans text-slate-100"
      style={{
        right: clamp(layout.x, window.innerWidth - 240),
        bottom: clamp(layout.y, window.innerHeight - height),
      }}
    >
      <AnimatePresence>
        {notice && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            className="absolute bottom-full mb-2 w-full rounded-xl border border-gold/60 bg-panel p-3 text-sm shadow-[0_0_20px_#8b5cf680]"
          >
            {notice.kind === 'error' ? (
              <p className="text-hard">{notice.text}</p>
            ) : notice.result.awarded ? (
              <>
                <p className="font-semibold text-volt">+{notice.result.xp} XP</p>
                <p className="truncate text-slate-400">{notice.title}</p>
                {ACHIEVEMENTS.filter((a) => notice.result.unlocked.includes(a.id)).map((a) => (
                  <p key={a.id} className="mt-1.5 flex items-center gap-1.5 font-semibold text-gold">
                    <BadgeIcon id={a.id} size={16} /> {a.name} +{a.reward} XP
                  </p>
                ))}
                {notice.result.quests.map((q) => (
                  <p key={q} className="mt-1.5 font-semibold text-easy">Quest done: {q}</p>
                ))}
              </>
            ) : (
              <p className="text-slate-300">Accepted. XP for this problem was already claimed.</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <div className="rounded-2xl border border-arcane/60 bg-ink p-3 shadow-xl">
        <div
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          className="flex cursor-grab touch-none select-none items-center justify-between"
        >
          <span className="text-sm font-bold">
            Lv {level} <span className="ml-1 text-xs font-normal text-slate-400">{s.xp} XP</span>
          </span>
          <button
            aria-label={layout.collapsed ? 'Expand LeetQuest' : 'Collapse LeetQuest'}
            onClick={() => save({ ...layout, collapsed: !layout.collapsed })}
            className="rounded p-0.5 text-slate-400 hover:text-white"
          >
            {layout.collapsed ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
        {!layout.collapsed && (
          <div className="mt-2">
            <XpBar into={into} needed={needed} />
            <p className="mt-1.5 flex justify-between text-[11px] text-slate-400">
              <span style={{ color: rankFor(level).color }}>{rankFor(level).name}</span>
              <span className="flex items-center gap-0.5">
                <Flame size={11} aria-hidden /> {s.streak.current}
              </span>
              <span>{s.today} today</span>
              <span>
                {into}/{needed}
              </span>
            </p>
            <div className="mt-2 space-y-2">
              {offer && !Object.values(progress.solves).some((x) => x.imported) && (
                <section aria-label="Import offer" className="rounded-xl border border-gold/60 bg-panel p-2.5 text-xs">
                  <p className="text-slate-300">Solved problems before LeetQuest? Claim your XP and bosses.</p>
                  <div className="mt-2 flex gap-2">
                    <button
                      onClick={() => setImporting(true)}
                      className="flex-1 rounded-lg bg-arcane py-1.5 font-semibold text-white"
                    >
                      Import history
                    </button>
                    <button
                      onClick={() => void chrome.storage.local.set({ importState: 'dismissed' })}
                      className="rounded-lg border border-edge px-2 text-slate-400"
                    >
                      Not now
                    </button>
                  </div>
                </section>
              )}
              <ActiveBoss progress={progress} />
              <QuestList progress={progress} />
            </div>
          </div>
        )}
      </div>
    </div>
    </>
  );
}
