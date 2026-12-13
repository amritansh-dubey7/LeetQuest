export const RANKS = [
  { name: 'Beginner', level: 1, color: '#94a3b8' },
  { name: 'Apprentice', level: 3, color: '#34d399' },
  { name: 'Warrior', level: 6, color: '#38bdf8' },
  { name: 'Elite Warrior', level: 10, color: '#818cf8' },
  { name: 'Master', level: 15, color: '#c084fc' },
  { name: 'Grandmaster', level: 22, color: '#fb7185' },
  { name: 'Legendary Coder', level: 30, color: '#fbbf24' },
  { name: 'Mythic', level: 40, color: '#22d3ee' },
  { name: 'Titan Slayer', level: 55, color: '#f97316' },
  { name: 'Immortal', level: 70, color: '#a3e635' },
  { name: 'Demigod', level: 85, color: '#f472b6' },
  { name: 'Code Deity', level: 100, color: '#f8fafc' },
] as const;

/** `tier` is the index into RANKS (0-11). */
export function rankFor(level: number) {
  let tier = 0;
  while (tier + 1 < RANKS.length && level >= RANKS[tier + 1].level) tier++;
  return { ...RANKS[tier], tier, next: RANKS[tier + 1] ?? null };
}
