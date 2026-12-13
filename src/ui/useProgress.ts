import { useEffect, useState } from 'react';
import { loadProgress, watchProgress } from '../shared/storage';
import type { Progress } from '../shared/types';

/** Current progress, kept live. null while loading. */
export function useProgress() {
  const [progress, setProgress] = useState<Progress | null>(null);
  // "Today" and the streak depend on the clock, so re-render now and then.
  const [, tick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => tick((n) => n + 1), 30_000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    const stop = watchProgress(setProgress);
    loadProgress().then(setProgress);
    return stop;
  }, []);
  return progress;
}
