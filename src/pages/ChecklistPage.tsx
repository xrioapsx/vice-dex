import { Link } from 'react-router-dom';
import { CATEGORIES } from '../data/categories';
import { TIPS } from '../data/tips';
import { resetAll, tipProgress, useProgress } from '../lib/progress';
import { Check, ProgressBar } from '../components/ui';
import { groupByChapter } from '../lib/group';
import { syncEnabled } from '../lib/sync';
import type { Tip } from '../types';

export function ChecklistPage() {
  const { isDone, toggle } = useProgress();
  const all = TIPS.map((t) => tipProgress(t, isDone));
  const done = all.reduce((a, p) => a + p.done, 0);
  const total = all.reduce((a, p) => a + p.total, 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl tracking-wide">Your checklist</h1>
          <p className="text-zinc-400">{syncEnabled ? 'Saved in this browser. Sign in to sync it across your devices.' : 'Saved in this browser only.'}</p>
        </div>
        <button
          onClick={() => confirm('Clear all your ticks? This cannot be undone.') && resetAll()}
          className="rounded-lg border border-white/10 px-3 py-1.5 text-sm text-zinc-400 hover:border-red-400/60 hover:text-red-300"
        >
          Reset all
        </button>
      </div>

      <div className="rounded-2xl border border-white/10 bg-night-900/70 p-5">
        <div className="flex items-baseline justify-between">
          <span className="font-semibold">Overall</span>
          <span className="tabular-nums text-zinc-400">
            {done}/{total} · {total ? Math.round((done / total) * 100) : 0}%
          </span>
        </div>
        <ProgressBar done={done} total={total} className="mt-2 h-2.5" />
      </div>

      {CATEGORIES.map((c) => {
        const tips = TIPS.filter((t) => t.category === c.id);
        if (!tips.length) return null;
        return (
          <section key={c.id}>
            <h2 className="mb-2 font-display text-2xl tracking-wide">
              {c.icon} {c.name}
            </h2>
            <div className="space-y-4">
              {groupByChapter(tips, c.id === 'story' || c.id === 'side').map((g) => {
                const gp = g.tips.map((t) => tipProgress(t, isDone));
                const gd = gp.reduce((a, p) => a + p.done, 0);
                const gt = gp.reduce((a, p) => a + p.total, 0);
                return (
                  <div key={g.label}>
                    {g.label && (
                      <h3 className="mb-1 mt-2 flex items-center justify-between text-sm font-semibold uppercase tracking-wider text-neon-orange">
                        {g.label}
                        <span className="font-normal normal-case tabular-nums text-zinc-500">{gd}/{gt}</span>
                      </h3>
                    )}
                    <TipRows tips={g.tips} isDone={isDone} toggle={toggle} />
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function TipRows({ tips, isDone, toggle }: { tips: Tip[]; isDone: (k: string) => boolean; toggle: (k: string) => void }) {
  return (
    <ul className="divide-y divide-white/5 rounded-2xl border border-white/10 bg-night-900/60">
      {tips.map((t) => {
        const p = tipProgress(t, isDone);
        return (
          <li key={t.id} className="flex items-center gap-3 px-3 py-3">
            {t.items ? (
              <span className="grid h-6 w-6 shrink-0 place-items-center text-xs text-zinc-500">{p.done === p.total ? '✓' : '•'}</span>
            ) : (
              <Check checked={p.done === 1} onChange={() => toggle(t.id)} label={`Mark ${t.title} as done`} />
            )}
            <Link to={`/tip/${t.id}`} className="min-w-0 flex-1 text-sm hover:text-neon-pink">
              {t.title}
              {t.missable && <span className="ml-2 text-xs text-neon-pink">⏳ missable</span>}
            </Link>
            {t.items && (
              <div className="flex w-32 shrink-0 items-center gap-2 text-xs tabular-nums text-zinc-400">
                <ProgressBar done={p.done} total={p.total} />
                {p.done}/{p.total}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
