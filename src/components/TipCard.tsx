import { Link } from 'react-router-dom';
import type { Tip } from '../types';
import { categoryById } from '../data/categories';
import { tipProgress, useProgress } from '../lib/progress';
import { Badge, ProgressBar } from './ui';

export function TipBadges({ tip }: { tip: Tip }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {tip.missable && <Badge tone="pink">⏳ Missable{tip.missableBefore ? ` · ${tip.missableBefore}` : ''}</Badge>}
      {tip.chapter !== undefined && <Badge tone="orange">{tip.chapter === 0 ? "Prologue" : `Chapter ${tip.chapter}`}</Badge>}
      {tip.region && <Badge tone="cyan">{tip.region}</Badge>}
      {tip.items && <Badge>{tip.items.length} items</Badge>}
      {tip.detail === 'video' && <Badge tone="yellow">▶ Exact spot in video</Badge>}
    </div>
  );
}

export function TipCard({ tip }: { tip: Tip }) {
  const { isDone } = useProgress();
  const cat = categoryById(tip.category);
  const p = tipProgress(tip, isDone);
  const complete = p.done === p.total;
  return (
    <Link
      to={`/tip/${tip.id}`}
      className={`group flex min-w-0 flex-col gap-3 break-words rounded-2xl border border-white/10 bg-night-900/70 p-4 transition hover:-translate-y-0.5 hover:border-neon-pink/50 hover:bg-night-800/80 ${
        complete ? 'opacity-60' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wider text-zinc-400">
            {cat?.icon} {cat?.name}
          </p>
          <h3 className="mt-1 font-semibold leading-snug text-white group-hover:text-neon-pink">{tip.title}</h3>
        </div>
        {complete && <span className="text-lg text-neon-pink" aria-label="Done">✓</span>}
      </div>
      <p className="line-clamp-2 text-sm text-zinc-400">{tip.summary}</p>
      {tip.missable && tip.miss && (
        <p className="line-clamp-2 text-xs text-neon-pink/90">
          <span className="font-semibold">Can miss:</span> {tip.miss.what.join(' · ')}
        </p>
      )}
      <TipBadges tip={tip} />
      {tip.items && (
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <ProgressBar done={p.done} total={p.total} />
          <span className="tabular-nums">
            {p.done}/{p.total}
          </span>
        </div>
      )}
    </Link>
  );
}
