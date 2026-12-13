import { BOSSES, type Boss } from '../bosses/registry';

/** A different geometric sigil for every boss, drawn from its position in the registry. */
export function Sigil({ boss, color, size }: { boss: Boss; color: string; size: number }) {
  const n = BOSSES.indexOf(boss);
  const sides = 3 + (n % 7);
  const step = 1 + (Math.floor(n / 7) % Math.max(1, Math.floor((sides - 1) / 2)));
  const points = Array.from({ length: sides * 2 }, (_, i) => {
    const a = (Math.PI * 2 * i * step) / sides - Math.PI / 2;
    const r = i < sides ? 28 : 12 + (n % 5) * 2;
    return `${32 + r * Math.cos(a)},${32 + r * Math.sin(a)}`;
  }).join(' ');
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 64 64" fill="none" stroke={color} strokeWidth="1.5">
      <polygon points={points} />
      <circle cx="32" cy="32" r="5" />
    </svg>
  );
}


/** Original artwork: a hooded warden in front of its sigil. Eyes show difficulty, crowns show tier. */
export function Portrait({ boss, color, size }: { boss: Boss; color: string; size: number }) {
  const n = BOSSES.indexOf(boss);
  const wide = 14 + (n % 4) * 3;
  const peak = 20 + (n % 3) * 4;
  return (
    <span aria-hidden="true" className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <span className="absolute inset-0 opacity-30"><Sigil boss={boss} color={color} size={size} /></span>
      <svg width={size} height={size} viewBox="0 0 64 64" className="relative" style={{ filter: `drop-shadow(0 0 4px ${color})` }}>
        <path d={`M32 ${peak}Q${32 + wide} ${peak + 4} ${34 + wide} 42L${40 + wide / 2} 60L36 54L32 62L28 54L${24 - wide / 2} 60L${30 - wide} 42Q${32 - wide} ${peak + 4} 32 ${peak}Z`} fill="#0e0e14" stroke={color} strokeWidth="1.5" />
        {Array.from({ length: boss.difficulty }, (_, i) => (
          <rect key={i} x={30.5 + (i - (boss.difficulty - 1) / 2) * 7} y={peak + 12} width="3" height="3" fill={color} transform={`rotate(45 ${32 + (i - (boss.difficulty - 1) / 2) * 7} ${peak + 13.5})`} />
        ))}
        {boss.tier !== 'regular' && <path d={`M22 ${peak - 3}L20 ${peak - 14}L27 ${peak - 8}L32 ${peak - 17}L37 ${peak - 8}L44 ${peak - 14}L42 ${peak - 3}`} fill="none" stroke={color} strokeWidth="1.5" />}
      </svg>
    </span>
  );
}
