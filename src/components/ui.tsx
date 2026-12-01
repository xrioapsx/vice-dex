import type { ReactNode } from 'react';

export function Badge({ children, tone = 'zinc' }: { children: ReactNode; tone?: 'zinc' | 'pink' | 'cyan' | 'yellow' | 'orange' }) {
  const tones = {
    zinc: 'bg-white/5 text-zinc-300 ring-white/10',
    pink: 'bg-neon-pink/15 text-neon-pink ring-neon-pink/30',
    cyan: 'bg-neon-cyan/10 text-neon-cyan ring-neon-cyan/30',
    yellow: 'bg-neon-yellow/10 text-neon-yellow ring-neon-yellow/30',
    orange: 'bg-neon-orange/10 text-neon-orange ring-neon-orange/30',
  };
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function ProgressBar({ done, total, className = '' }: { done: number; total: number; className?: string }) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <div className={`h-1.5 w-full overflow-hidden rounded-full bg-white/10 ${className}`} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full bg-gradient-to-r from-neon-pink to-neon-orange transition-all" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Check({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border transition ${
        checked ? 'border-neon-pink bg-neon-pink text-night-950' : 'border-white/25 hover:border-neon-pink/70'
      }`}
    >
      {checked && (
        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor" aria-hidden>
          <path d="M7.6 13.2 4.4 10l-1.2 1.2 4.4 4.4 9.2-9.2-1.2-1.2z" />
        </svg>
      )}
    </button>
  );
}
