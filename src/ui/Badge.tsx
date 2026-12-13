import { formatDate } from '../shared/date';
import {
  Anchor, Anvil, Binary, CalendarDays, Coffee, Coins, Crosshair, Crown, Flame, Footprints, Gem, Ghost, Hash, Hourglass,
  Infinity as Forever, Layers, Lock, Map, Medal, Moon, Mountain, Scale, Share2, Shield, Skull, Sparkles, Star, Sunrise,
  Sword, Swords, Target, TreePine, Trophy, Type, Zap,
} from 'lucide-react';
import type { Achievement } from '../shared/achievements';

const ICONS: Record<string, typeof Trophy> = {
  'first-blood': Sword,
  'getting-started': Medal,
  'half-century': Trophy,
  centurion: Crown,
  'problem-hunter': Crosshair,
  veteran: Shield,
  warlord: Swords,
  'living-legend': Star,
  'warm-up-king': Coffee,
  'medium-rare': Scale,
  fearless: Footprints,
  hardcore: Skull,
  'nightmare-walker': Ghost,
  spark: Sparkles,
  'consistent-warrior': Flame,
  unstoppable: Zap,
  'iron-will': Anvil,
  'century-flame': Hourglass,
  eternal: Forever,
  'array-master': Layers,
  'dp-legend': Gem,
  'string-weaver': Type,
  'tree-whisperer': TreePine,
  'graph-cartographer': Share2,
  'hash-sorcerer': Hash,
  'binary-blade': Binary,
  'stack-keeper': Coins,
  'giant-slayer': Target,
  'region-conqueror': Map,
  'boss-hunter': Anchor,
  godslayer: Mountain,
  'night-owl': Moon,
  'early-bird': Sunrise,
  'weekend-raider': CalendarDays,
};

export function BadgeIcon({ id, locked, size = 24 }: { id: string; locked?: boolean; size?: number }) {
  const Icon = locked ? Lock : (ICONS[id] ?? Trophy);
  return <Icon size={size} aria-hidden />;
}

interface CardProps {
  item: Achievement;
  value: number;
  unlockedAt?: number;
  /** Whether this is the worn title, and how to wear or remove it. */
  worn?: boolean;
  onWear?: () => void;
}

export function AchievementCard({ item, value, unlockedAt, worn, onWear }: CardProps) {
  const done = unlockedAt !== undefined;
  const shown = done ? item.goal : Math.min(value, item.goal);
  return (
    <li
      className={`rounded-2xl border p-3 ${done ? 'border-gold/60 bg-panel shadow-[0_0_18px_#fbbf2426]' : 'border-edge bg-panel/60'}`}
    >
      <div className="flex items-center gap-3">
        <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-ink ${done ? 'text-gold' : 'text-slate-600'}`}>
          <BadgeIcon id={item.id} locked={!done} />
        </div>
        <div className="min-w-0">
          <p className="font-semibold">{item.name}</p>
          <p className="text-xs text-slate-400">{item.description}</p>
        </div>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-edge">
        <div className={`h-full ${done ? 'bg-gold' : 'bg-arcane'}`} style={{ width: `${(shown / item.goal) * 100}%` }} />
      </div>
      <p className="mt-1 flex justify-between text-[11px] text-slate-500">
        <span>{done ? `Unlocked ${formatDate(unlockedAt)}` : `${shown} / ${item.goal}`}</span>
        <span className="text-gold">+{item.reward} XP</span>
      </p>
      {done && onWear && (
        <button
          type="button"
          aria-pressed={worn}
          onClick={onWear}
          className={`mt-2 w-full rounded-lg border py-1 text-xs ${worn ? 'border-gold text-gold' : 'border-edge text-slate-300'}`}
        >
          {worn ? 'Wearing this title' : 'Wear as title'}
        </button>
      )}
    </li>
  );
}
