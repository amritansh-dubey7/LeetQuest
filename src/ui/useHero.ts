import { useEffect, useState } from 'react';
import type { Hero } from '../shared/types';

const DEFAULT: Hero = { name: 'Hero', heroClass: 'knight' };

/** The chosen character. Cosmetic only, so pages may write it directly. */
export function useHero(): [Hero, (h: Hero) => void] {
  const [hero, setHero] = useState<Hero>(DEFAULT);
  useEffect(() => {
    const listener = (c: Record<string, chrome.storage.StorageChange>, area: string) => {
      if (area === 'local' && c.hero) setHero({ ...DEFAULT, ...(c.hero.newValue as Hero) });
    };
    chrome.storage.onChanged.addListener(listener);
    chrome.storage.local.get('hero').then((d) => d.hero && setHero({ ...DEFAULT, ...(d.hero as Hero) }));
    return () => chrome.storage.onChanged.removeListener(listener);
  }, []);
  const save = (h: Hero) => {
    setHero(h);
    void chrome.storage.local.set({ hero: h });
  };
  return [hero, save];
}
