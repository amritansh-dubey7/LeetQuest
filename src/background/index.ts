import { settleQuests } from '../quests/quests';
import { settle } from '../bosses/engine';
import { applySolve, isSolveInput } from '../shared/game';
import { applyImport } from '../shared/importer';
import { loadProgress, saveProgress } from '../shared/storage';
import type { ImportReply, ImportSummary, Message, RecordResult, Reply, SolveInput } from '../shared/types';

// Writes run one at a time, so two tabs cannot overwrite each other
// or award the same problem twice.
let queue: Promise<unknown> = Promise.resolve();

function exclusive<T>(work: () => Promise<T>): Promise<T> {
  const job = queue.then(work);
  queue = job.catch(() => undefined);
  return job;
}

const record = (solve: SolveInput): Promise<RecordResult> =>
  exclusive(async () => {
    const { progress, result } = applySolve(await loadProgress(), solve);
    if (result.awarded) await saveProgress(progress);
    return result;
  });

const importHistory = (solves: SolveInput[]): Promise<ImportSummary> =>
  exclusive(async () => {
    const before = await loadProgress();
    // Keep only the expected fields: the list comes from a web page.
    const clean = solves.map(({ slug, title, difficulty, topics }) => ({
      slug,
      title: title.slice(0, 300),
      difficulty,
      topics: topics.slice(0, 40),
    }));
    const { progress, summary } = applyImport(before, clean);
    if (progress !== before) await saveProgress(progress);
    return summary;
  });

// Credit bosses already beaten by solves made before this update.
chrome.runtime.onInstalled.addListener(() => {
  void exclusive(async () => {
    const before = await loadProgress();
    const after = settleQuests(settle(before));
    if (after !== before) await saveProgress(after);
  });
});

chrome.runtime.onMessage.addListener((msg: Message, sender, sendResponse) => {
  if (sender.id !== chrome.runtime.id) return false;

  if (!sender.url?.startsWith('https://leetcode.com/')) return false;

  if (msg?.type === 'IMPORT_SOLVES') {
    const { solves } = msg;
    if (!Array.isArray(solves) || solves.length > 10_000 || !solves.every(isSolveInput)) return false;
    importHistory(solves).then(
      (summary) => sendResponse({ ok: true, summary } satisfies ImportReply),
      (e) => sendResponse({ ok: false, error: String(e) } satisfies ImportReply),
    );
    return true;
  }

  if (msg?.type !== 'RECORD_SOLVE' || !isSolveInput(msg.solve)) return false;
  record(msg.solve).then(
    (result) => sendResponse({ ok: true, result } satisfies Reply),
    (e) => sendResponse({ ok: false, error: String(e) } satisfies Reply),
  );
  return true; // keeps the reply channel open for the async answer
});
