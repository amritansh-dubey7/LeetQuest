import { getProblem, getVerdict, slugFrom, submissionIdFrom } from './leetcode';
import type { Message, Reply, RecordResult, SolveInput } from '../shared/types';

export type Notice =
  | { kind: 'result'; title: string; result: RecordResult }
  | { kind: 'error'; text: string };

async function retry<T>(fn: () => Promise<T>, times = 3): Promise<T> {
  for (let i = 1; ; i++) {
    try {
      return await fn();
    } catch (e) {
      if (i >= times) throw e;
      await new Promise((r) => setTimeout(r, 1000 * i));
    }
  }
}

/**
 * LeetCode itself requests `/submissions/detail/<id>/check/` after you press
 * Submit. The browser lists every request in its performance timeline, so we
 * notice the id there without patching the page's code or scraping its text.
 */
export function startDetector(notify: (n: Notice) => void) {
  const seen = new Set<string>();

  async function handle(id: string, slug: string) {
    try {
      const verdict = await getVerdict(id);
      if (!verdict) throw new Error('no verdict');
      if (!verdict.accepted) return;
      const { questionId, ...solve } = await retry(() => getProblem(slug));
      // Guards against the page having moved to another problem meanwhile.
      if (verdict.questionId && verdict.questionId !== questionId) throw new Error('problem mismatch');
      const reply = await retry(() => send({ type: 'RECORD_SOLVE', solve: solve as SolveInput }));
      if (!reply.ok) throw new Error(reply.error);
      notify({ kind: 'result', title: solve.title, result: reply.result });
    } catch (e) {
      console.warn('[LeetQuest]', e);
      notify({ kind: 'error', text: 'Could not record that submission. Reload the page and submit again.' });
    }
  }

  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      const id = submissionIdFrom(entry.name);
      // Our own re-checks show up here too; `seen` ignores them.
      if (!id || seen.has(id)) continue;
      const slug = slugFrom(location.pathname);
      if (!slug) continue;
      seen.add(id);
      void handle(id, slug);
    }
  }).observe({ type: 'resource' });
}

const send = (msg: Message) => chrome.runtime.sendMessage<Message, Reply>(msg);
