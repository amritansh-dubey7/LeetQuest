import { motion } from 'framer-motion';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BOSSES } from '../bosses/registry';
import { titleName } from '../shared/achievements';
import { applyImport } from '../shared/importer';
import { loadProgress } from '../shared/storage';
import { rankFor } from '../shared/ranks';
import type { HeroClass, ImportReply, ImportSummary, Message, SolveInput } from '../shared/types';
import { Avatar } from '../ui/Avatar';
import { BadgeIcon } from '../ui/Badge';
import { fetchHistory } from './history';

type Step =
  | { name: 'reading'; count: number }
  | { name: 'preview'; solves: SolveInput[]; summary: ImportSummary; warnings: string[] }
  | { name: 'saving' }
  | { name: 'done'; summary: ImportSummary }
  | { name: 'error'; text: string };

const button = 'flex-1 rounded-xl py-2 text-sm font-semibold';

function Numbers({ summary }: { summary: ImportSummary }) {
  const rows: [string, string][] = [
    ['Problems recovered', String(summary.added)],
    ['XP gained', `+${summary.xp.toLocaleString()}`],
    ['Level', `${summary.levelBefore} → ${summary.levelAfter}`],
    ['Rank', summary.rankAfter],
    ['Bosses defeated', String(summary.defeated.length)],
    ['Titles unlocked', String(summary.unlocked.length)],
  ];
  return (
    <dl className="w-full divide-y divide-edge rounded-xl border border-edge bg-panel px-3 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between py-1.5">
          <dt className="text-slate-400">{label}</dt>
          <dd className="font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Reads your LeetCode history, shows what it is worth, then applies it. */
export function ImportPanel({ heroClass, onClose }: { heroClass: HeroClass; onClose: () => void }) {
  const [step, setStep] = useState<Step>({ name: 'reading', count: 0 });
  const started = useRef(false);

  const fail = (e: unknown) => {
    console.warn('[LeetQuest]', e);
    setStep({ name: 'error', text: (e as Error).message });
  };

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    (async () => {
      const history = await fetchHistory((count) => setStep({ name: 'reading', count }));
      const { summary } = applyImport(await loadProgress(), history.solves);
      const warnings: string[] = [];
      if (history.expected !== null && history.solves.length < history.expected) {
        warnings.push(`Your profile shows ${history.expected} solved, but only ${history.solves.length} could be read.`);
      }
      if (!history.hasTopics) warnings.push('Some problems came without topics, so topic titles will not count them yet.');
      setStep({ name: 'preview', solves: history.solves, summary, warnings });
    })().catch(fail);
  }, []);

  const apply = async (solves: SolveInput[]) => {
    setStep({ name: 'saving' });
    try {
      const reply = await chrome.runtime.sendMessage<Message, ImportReply>({ type: 'IMPORT_SOLVES', solves });
      if (!reply?.ok) throw new Error(reply?.error ?? 'LeetQuest did not answer. Reload the page and try again.');
      await chrome.storage.local.set({ importState: 'done' });
      setStep({ name: 'done', summary: reply.summary });
    } catch (e) {
      fail(e);
    }
  };

  const close = (label: string): ReactNode => (
    <button type="button" onClick={onClose} className={`${button} border border-edge text-slate-300`}>
      {label}
    </button>
  );

  return (
    <div className="fixed inset-0 z-[2147483647] grid place-items-center bg-black/60 p-4 font-sans">
      <motion.div
        role="dialog"
        aria-label="Import LeetCode history"
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="flex max-h-full w-80 flex-col items-center gap-3 overflow-y-auto rounded-3xl border-2 border-gold bg-ink p-5 text-center text-slate-100 shadow-[0_0_50px_#8b5cf6]"
      >
        {step.name === 'reading' && (
          <>
            <p className="font-semibold">Reading your LeetCode history…</p>
            <p className="text-sm text-slate-400">{step.count} solved problems found</p>
            <div className="flex w-full">{close('Cancel')}</div>
          </>
        )}

        {step.name === 'preview' && (
          <>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-gold">Your past battles</p>
            {step.summary.added ? (
              <>
                <Numbers summary={step.summary} />
                <p className="text-xs text-slate-400">
                  Streaks and daily quests start from today.
                </p>
              </>
            ) : (
              <p className="text-sm text-slate-300">
                {step.solves.length
                  ? `Nothing new to import: all ${step.solves.length} solved problems are already counted.`
                  : 'LeetCode shows no solved problems yet.'}
              </p>
            )}
            {step.warnings.map((w) => (
              <p key={w} className="text-xs text-medium">{w}</p>
            ))}
            <div className="flex w-full gap-2">
              {step.summary.added > 0 && (
                <button type="button" onClick={() => void apply(step.solves)} className={`${button} bg-arcane text-white`}>
                  Import
                </button>
              )}
              {close(step.summary.added ? 'Cancel' : 'Close')}
            </div>
          </>
        )}

        {step.name === 'saving' && <p className="font-semibold">Forging your legend…</p>}

        {step.name === 'done' && (
          <>
            <p className="text-sm font-black uppercase tracking-[0.3em] text-gold">Veteran's Return</p>
            <Avatar tier={rankFor(step.summary.levelAfter).tier} heroClass={heroClass} size={120} />
            <p className="text-3xl font-black">Level {step.summary.levelAfter}</p>
            <Numbers summary={step.summary} />
            {step.summary.defeated.length > 0 && (
              <p className="max-h-24 w-full shrink-0 overflow-y-auto text-xs text-slate-300">
                <span className="text-slate-400">Fallen: </span>
                {BOSSES.filter((b) => step.summary.defeated.includes(b.id)).map((b) => b.name).join(', ')}
              </p>
            )}
            {step.summary.unlocked.length > 0 && (
              <ul aria-label="Titles unlocked" className="flex flex-wrap justify-center gap-2 text-gold">
                {step.summary.unlocked.map((id) => (
                  <li key={id} title={titleName(id)}>
                    <BadgeIcon id={id} size={20} />
                  </li>
                ))}
              </ul>
            )}
            <div className="flex w-full">{close('Continue')}</div>
          </>
        )}

        {step.name === 'error' && (
          <>
            <p className="text-sm text-hard">{step.text}</p>
            <div className="flex w-full">{close('Close')}</div>
          </>
        )}
      </motion.div>
    </div>
  );
}
