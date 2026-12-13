import { motion } from 'framer-motion';
import { BOSSES } from '../bosses/registry';
import { Sigil } from '../ui/Sigil';

/** The boss sigil shatters away and the reward rises. */
export function Victory({ ids, onClose }: { ids: string[]; onClose: () => void }) {
  const won = BOSSES.filter((b) => ids.includes(b.id));
  return (
    <motion.div className="pointer-events-none fixed inset-0 z-[2147483647] grid place-items-center font-sans" exit={{ opacity: 0 }}>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close victory"
        className="pointer-events-auto flex w-72 flex-col items-center gap-2 rounded-t-[9rem] rounded-b-3xl border-2 border-gold bg-ink p-6 pt-10 text-center text-slate-100 shadow-[0_0_60px_#fbbf24]"
      >
        <motion.span initial={{ scale: 1, rotate: 0, opacity: 1 }} animate={{ scale: [1, 1.3, 1], rotate: [0, -12, 12, 0] }} transition={{ duration: 1 }}>
          <Sigil boss={won[0]} color="#fbbf24" size={120} />
        </motion.span>
        <motion.span initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="flex flex-col">
          <span className="text-sm font-bold text-gold">Boss defeated</span>
          {won.map((b) => (
            <span key={b.id} className="text-xl font-black">{b.name} +{b.reward} XP</span>
          ))}
        </motion.span>
      </button>
    </motion.div>
  );
}
