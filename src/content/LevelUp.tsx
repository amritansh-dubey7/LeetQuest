import { motion } from 'framer-motion';
import { rankFor } from '../shared/ranks';
import type { HeroClass, RecordResult } from '../shared/types';
import { Avatar } from '../ui/Avatar';

/** Celebration layer. Only the card takes clicks, so LeetCode stays usable. */
export function LevelUp({ result, heroClass, onClose }: { result: RecordResult; heroClass: HeroClass; onClose: () => void }) {
  const rank = rankFor(result.level);
  return (
    <motion.div
      className="pointer-events-none fixed inset-0 z-[2147483647] grid place-items-center font-sans"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.button
        type="button"
        onClick={onClose}
        aria-label="Close level up"
        className="pointer-events-auto relative w-72 overflow-hidden rounded-3xl border-2 border-gold bg-ink p-6 text-center text-slate-100 shadow-[0_0_60px_#8b5cf6]"
        initial={{ scale: 0.4, y: 40 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', bounce: 0.5 }}
      >
        <motion.span
          aria-hidden
          className="absolute -inset-24 bg-[repeating-conic-gradient(#fbbf2422_0_10deg,transparent_10deg_20deg)]"
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
        />
        <span className="relative flex flex-col items-center">
          <span className="text-xs font-bold uppercase tracking-[0.4em] text-gold">Level up</span>
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3, type: 'spring' }}>
            <Avatar tier={rank.tier} heroClass={heroClass} size={140} />
          </motion.span>
          <span className="text-4xl font-black">Level {result.level}</span>
          <span className="mt-1 font-semibold" style={{ color: rank.color }}>
            {result.newRank ? `New rank: ${result.newRank}` : rank.name}
          </span>
        </span>
      </motion.button>
    </motion.div>
  );
}
