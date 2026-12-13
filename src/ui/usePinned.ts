import { useEffect, useState } from 'react';

const KEY = 'pinnedBoss';

/** The boss picked with "Set as active battle". A preference, not progress. */
export function usePinned() {
  const [pinned, setPinned] = useState<string>();
  useEffect(() => {
    void chrome.storage.local.get(KEY).then((d) => setPinned(d[KEY] as string | undefined));
    const listen = (c: Record<string, chrome.storage.StorageChange>) => {
      if (c[KEY]) setPinned(c[KEY].newValue as string);
    };
    chrome.storage.onChanged.addListener(listen);
    return () => chrome.storage.onChanged.removeListener(listen);
  }, []);
  const pin = (id: string) => {
    setPinned(id);
    void chrome.storage.local.set({ [KEY]: id });
  };
  return [pinned, pin] as const;
}
