import { motion } from 'framer-motion';
import { RANKS } from '../shared/ranks';
import type { HeroClass } from '../shared/types';

const INK = '#0e0e14';

/** Original character art. Each rank adds gear on top of the previous one. */
export function Avatar({ tier, heroClass, size }: { tier: number; heroClass: HeroClass; size: number }) {
  const c = RANKS[tier].color;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={`${RANKS[tier].name} ${heroClass}`}>
      {/* Mythic and above: aura, crossed blades, orbiting stars, rays. */}
      {tier >= 7 && <circle cx="50" cy="50" r="49" fill={c} opacity=".16" />}
      {tier >= 10 && <path d="M50 0l5 16-10 0zM100 50l-16 5v-10zM0 50l16-5v10zM85 15l-8 14-6-6zM15 15l14 8-6 6z" fill={c} opacity=".8" />}
      {tier >= 8 && <path d="M10 92 78 16l8-6-3 10-69 76zM90 92 22 16l-8-6 3 10 69 76z" fill={c} opacity=".5" />}
      {tier >= 4 && (
        <motion.circle
          cx="50" cy="50" r="46" fill="none" stroke={c} strokeWidth="2" strokeDasharray="6 8"
          animate={{ rotate: 360 }} transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
        />
      )}
      {tier >= 5 && <path d="M30 56 4 34l8 24-7 2 19 16zM70 56l26-22-8 24 7 2-19 16z" fill={c} opacity=".55" />}
      {tier >= 2 && <path d="M30 62 18 94h64L70 62z" fill={c} opacity=".45" />}
      <path d="M28 94c0-22 10-32 22-32s22 10 22 32z" fill="#3b3b52" stroke={c} strokeWidth="2" />
      {tier >= 1 && <path d="M38 66h24L50 82z" fill={c} />}
      {tier >= 3 && <path d="M22 76c2-12 10-15 18-11l-8 15zM78 76c-2-12-10-15-18-11l8 15z" fill={c} />}
      <circle cx="50" cy="42" r="17" fill="#e8c4a0" />
      {heroClass === 'knight' && (
        <>
          <path d="M31 46V37c0-12 8-19 19-19s19 7 19 19v9h-7V38H38v8z" fill="#7c8199" />
          <path d="M50 19c-1-9 7-14 16-11-8 2-10 6-10 12z" fill={c} />
        </>
      )}
      {heroClass === 'mage' && (
        <>
          <path d="M26 36c14-4 17-18 29-28 0 14 9 17 19 28z" fill="#4c3a8a" />
          <path d="M24 35h52v5H24z" fill={c} />
        </>
      )}
      {heroClass === 'rogue' && (
        <>
          <path d="M30 52c-4-22 6-34 20-34s24 12 20 34l-6-4c1-12-5-18-14-18s-15 6-14 18z" fill="#2f4f4a" />
          <path d="M37 47h26l-4 12H41z" fill={c} />
        </>
      )}
      <circle cx="43" cy="42" r="2.5" fill={INK} />
      <circle cx="57" cy="42" r="2.5" fill={INK} />
      {tier >= 6 && <path d="M34 14 32 1l10 7 8-8 8 8 10-7-2 13z" fill="#fbbf24" stroke={INK} />}
      {tier >= 9 && (
        <motion.g
          style={{ originX: '50px', originY: '50px' }}
          animate={{ rotate: 360 }}
          transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
        >
          {[[50, 5], [89, 72], [11, 72]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill={c} stroke={INK} />
          ))}
        </motion.g>
      )}
      {tier >= 11 && (
        <>
          <ellipse cx="50" cy="13" rx="26" ry="6" fill="none" stroke="#fbbf24" strokeWidth="2" />
          <path d="M50 3l4 5-4 5-4-5z" fill="#38bdf8" stroke={INK} />
        </>
      )}
    </svg>
  );
}
