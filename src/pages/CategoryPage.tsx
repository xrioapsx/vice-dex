import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { categoryById } from '../data/categories';
import { TIPS } from '../data/tips';
import { TipCard } from '../components/TipCard';
import { tipProgress, useProgress } from '../lib/progress';
import { REGIONS, type Tip } from '../types';

/** Story: one section per chapter, overview tips (no `order`) first, then missions in story order. */
function groupByChapter(tips: Tip[], enabled: boolean) {
  if (!enabled) return [{ label: '', tips }];
  const byCh = new Map<number, Tip[]>();
  for (const t of tips) {
    const c = t.chapter ?? 99;
    byCh.set(c, [...(byCh.get(c) ?? []), t]);
  }
  return [...byCh.entries()]
    .sort(([a], [b]) => a - b)
    .map(([c, list]) => ({
      label: c === 99 ? 'Any chapter' : c === 0 ? 'Prologue' : `Chapter ${c}`,
      tips: list.sort((a, b) => (a.order ?? -1) - (b.order ?? -1) || a.title.localeCompare(b.title)),
    }));
}

const select ='rounded-lg border border-white/10 bg-night-900 px-3 py-1.5 text-sm focus:border-neon-pink/60 focus:outline-none';

export function CategoryPage() {
  const { id = '' } = useParams();
  const cat = categoryById(id);
  const { isDone } = useProgress();
  const [chapter, setChapter] = useState('');
  const [region, setRegion] = useState('');
  const [missableOnly, setMissableOnly] = useState(id === 'missables');
  const [hideDone, setHideDone] = useState(false);

  // Missables page also pulls in missable tips filed under other categories.
  const base = useMemo(() => TIPS.filter((t) => t.category === id || (id === 'missables' && t.missable)), [id]);
  const chapters = [...new Set(base.map((t) => t.chapter).filter(Boolean))].sort() as number[];

  const tips = base.filter((t) => {
    if (chapter && String(t.chapter) !== chapter) return false;
    if (region && t.region !== region) return false;
    if (missableOnly && !t.missable) return false;
    if (hideDone) {
      const p = tipProgress(t, isDone);
      if (p.done === p.total) return false;
    }
    return true;
  });

  if (!cat) return <p>Category not found. <Link to="/" className="text-neon-pink">Go home</Link></p>;

  return (
    <div className="space-y-6">
      <div>
        <Link to="/" className="text-sm text-zinc-400 hover:text-white">← All categories</Link>
        <h1 className="mt-2 font-display text-5xl tracking-wide">
          {cat.icon} {cat.name}
        </h1>
        <p className="text-zinc-400">{cat.blurb}</p>
      </div>

      {base.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {chapters.length > 0 && (
            <select value={chapter} onChange={(e) => setChapter(e.target.value)} className={select} aria-label="Filter by chapter">
              <option value="">All chapters</option>
              {chapters.map((c) => (
                <option key={c} value={c}>Chapter {c}</option>
              ))}
            </select>
          )}
          <select value={region} onChange={(e) => setRegion(e.target.value)} className={select} aria-label="Filter by region">
            <option value="">All regions</option>
            {REGIONS.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-sm text-zinc-300">
            <input type="checkbox" checked={missableOnly} onChange={(e) => setMissableOnly(e.target.checked)} className="accent-pink-500" />
            Missable only
          </label>
          <label className="flex items-center gap-2 text-sm text-zinc-300">
            <input type="checkbox" checked={hideDone} onChange={(e) => setHideDone(e.target.checked)} className="accent-pink-500" />
            Hide completed
          </label>
        </div>
      )}

      {tips.length ? (
        <div className="space-y-8">
          {groupByChapter(tips, id === 'story' || id === 'side').map((g) => (
            <section key={g.label}>
              {g.label && <h2 className="mb-3 font-display text-3xl tracking-wide text-neon-orange">{g.label}</h2>}
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {g.tips.map((t) => (
                  <TipCard key={t.id} tip={t} />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-white/15 p-10 text-center text-zinc-400">
          {base.length ? 'No tips match these filters.' : 'No tips here yet — this category gets filled in the next content batch.'}
        </div>
      )}
    </div>
  );
}
