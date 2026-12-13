import { motion } from 'framer-motion';

export function XpBar({ into, needed }: { into: number; needed: number }) {
  return (
    <div
      role="progressbar"
      aria-label="XP to next level"
      aria-valuenow={into}
      aria-valuemin={0}
      aria-valuemax={needed}
      className="h-2.5 w-full overflow-hidden rounded-full bg-edge"
    >
      <motion.div
        className="h-full rounded-full bg-gradient-to-r from-arcane to-volt shadow-[0_0_12px_#8b5cf6]"
        initial={{ width: 0 }}
        animate={{ width: `${(into / needed) * 100}%` }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      />
    </div>
  );
}
