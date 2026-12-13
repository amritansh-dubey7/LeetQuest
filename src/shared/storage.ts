import { emptyProgress } from './game';
import type { Progress } from './types';

const KEY = 'progress';

export async function loadProgress(): Promise<Progress> {
  const data = await chrome.storage.local.get(KEY);
  return (data[KEY] as Progress | undefined) ?? emptyProgress();
}

export const saveProgress = (p: Progress) => chrome.storage.local.set({ [KEY]: p });

export function watchProgress(onChange: (p: Progress) => void) {
  const listener = (changes: Record<string, chrome.storage.StorageChange>, area: string) => {
    if (area === 'local' && changes[KEY]) {
      onChange((changes[KEY].newValue as Progress | undefined) ?? emptyProgress());
    }
  };
  chrome.storage.onChanged.addListener(listener);
  return () => chrome.storage.onChanged.removeListener(listener);
}
