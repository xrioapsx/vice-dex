import { Link } from 'react-router-dom';
import { CATEGORIES } from '../data/categories';
import { TIPS } from '../data/tips';
import { TipCard } from '../components/TipCard';

export function Home() {
  const counts = Object.fromEntries(
    CATEGORIES.map((c) => [c.id, TIPS.filter((t) => t.category === c.id || (c.id === 'missables' && t.missable)).length]),
  );
  const missables = TIPS.filter((t) => t.missable).slice(0, 6);
  const recent = TIPS.slice(0, 6);

  return (
    <div className="space-y-10">
      <section className="rounded-3xl border border-white/10 bg-gradient-to-br from-night-800 via-night-900 to-night-950 p-6 sm:p-10">
        <p className="text-sm font-medium uppercase tracking-widest text-neon-orange">GTA VI · Tips & Tricks</p>
        <h1 className="mt-2 font-display text-5xl leading-none tracking-wide sm:text-7xl">
          Everything worth <span className="neon-text">finding</span> in Leonida
        </h1>
        <p className="mt-4 max-w-2xl text-zinc-300">
          Missables, collectibles, weapons, cars, watches and money — gathered from gaming creators, written up step by step, with a
          checklist to track your run.
        </p>
        <p className="mt-4 text-sm text-zinc-400">{TIPS.length} tips so far</p>
      </section>

      <section>
        <h2 className="mb-4 font-display text-3xl tracking-wide">Browse</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {CATEGORIES.map((c) => (
            <Link
              key={c.id}
              to={`/c/${c.id}`}
              className="rounded-2xl border border-white/10 bg-night-900/70 p-4 transition hover:border-neon-pink/50 hover:bg-night-800"
            >
              <div className="text-2xl" aria-hidden>
                {c.icon}
              </div>
              <div className="mt-2 font-semibold">{c.name}</div>
              <div className="mt-0.5 text-xs text-zinc-400">{c.blurb}</div>
              <div className="mt-2 text-xs text-zinc-500">{counts[c.id] ? `${counts[c.id]} tips` : 'Coming soon'}</div>
            </Link>
          ))}
        </div>
      </section>

      {missables.length > 0 && (
        <section>
          <div className="mb-4 flex items-end justify-between">
            <h2 className="font-display text-3xl tracking-wide">
              <span className="text-neon-pink">⏳</span> Get these before you miss them
            </h2>
            <Link to="/c/missables" className="text-sm text-neon-pink hover:underline">
              All missables →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {missables.map((t) => (
              <TipCard key={t.id} tip={t} />
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-4 font-display text-3xl tracking-wide">Recently added</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {recent.map((t) => (
            <TipCard key={t.id} tip={t} />
          ))}
        </div>
      </section>
    </div>
  );
}
