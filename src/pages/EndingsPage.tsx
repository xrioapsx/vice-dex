import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CHOICES, ENDING_PREP, MAIN_ENDING, SIDE_ENDINGS, type EndingGroup, type Outcome } from '../data/endings';
import { tipById } from '../data/tips';

const TAG: Record<NonNullable<Outcome['tag']>, { label: string; cls: string }> = {
  good: { label: 'Good ending', cls: 'bg-emerald-400/15 text-emerald-300' },
  bad: { label: 'Bad ending', cls: 'bg-red-400/15 text-red-300' },
  money: { label: 'Pays most', cls: 'bg-neon-yellow/15 text-neon-yellow' },
  neutral: { label: '', cls: '' },
};

export function EndingsPage() {
  const [showAll, setShowAll] = useState(false);
  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl tracking-wide">🎞️ Endings & choices</h1>
          <p className="max-w-2xl text-zinc-400">
            Every ending in the game and how to get it. The “how to get it” parts are spoiler-free. What actually happens is hidden: tap <span className="text-neon-pink">Reveal</span> to read it.
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm text-zinc-300">
          <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} className="accent-pink-500" />
          Show all spoilers
        </label>
      </div>

      <section className="space-y-4">
        <Group g={MAIN_ENDING} showAll={showAll} big />
        <div className="rounded-2xl border border-neon-orange/30 bg-neon-orange/5 p-4">
          <h3 className="font-display text-2xl tracking-wide text-neon-orange">Before you start the ending</h3>
          <ol className="mt-2 space-y-2">
            {ENDING_PREP.map((p, i) => (
              <li key={i} className="flex gap-3 text-sm">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-neon-orange/15 text-xs font-bold text-neon-orange">{i + 1}</span>
                <span className="pt-0.5 leading-relaxed text-zinc-200">
                  {p.text}
                  {p.tipId && tipById(p.tipId) && (
                    <Link to={`/tip/${p.tipId}`} className="ml-2 whitespace-nowrap text-xs text-neon-pink hover:underline">
                      Guide →
                    </Link>
                  )}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-3xl tracking-wide text-neon-orange">Side questline endings</h2>
        {SIDE_ENDINGS.map((g) => (
          <Group key={g.id} g={g} showAll={showAll} />
        ))}
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="font-display text-3xl tracking-wide text-neon-orange">Choices inside missions</h2>
          <p className="text-sm text-zinc-400">These aren’t game endings, but your choice here changes what you get or what you can play next.</p>
        </div>
        {CHOICES.map((g) => (
          <Group key={g.id} g={g} showAll={showAll} />
        ))}
      </section>

      <p className="text-xs text-zinc-500">
        Sources: PowerPyx mission walkthroughs and YouTube walkthroughs, rewritten in our own words. Every section links to the full mission guide, where the creators are credited.
      </p>
    </div>
  );
}

function Group({ g, showAll, big }: { g: EndingGroup; showAll: boolean; big?: boolean }) {
  return (
    <div className={`rounded-2xl border bg-night-900/70 p-4 ${big ? 'border-neon-pink/40' : 'border-white/10'}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className={`font-display tracking-wide ${big ? 'text-3xl text-neon-pink' : 'text-2xl text-white'}`}>{g.title}</h3>
          <p className="text-xs uppercase tracking-wider text-zinc-500">{g.when}</p>
        </div>
        {tipById(g.tipId) && (
          <Link to={`/tip/${g.tipId}`} className="shrink-0 rounded-md bg-white/5 px-2 py-1 text-xs text-neon-pink hover:bg-neon-pink/15">
            Mission guide →
          </Link>
        )}
      </div>
      <p className="mt-2 text-sm leading-relaxed text-zinc-300">{g.intro}</p>
      <div className={`mt-3 grid grid-cols-1 gap-3 ${g.outcomes.length > 2 ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
        {g.outcomes.map((o) => (
          <OutcomeCard key={o.name} o={o} showAll={showAll} />
        ))}
      </div>
      {g.notes && (
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-zinc-400">
          {g.notes.map((n, i) => (
            <li key={i}>{n}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

function OutcomeCard({ o, showAll }: { o: Outcome; showAll: boolean }) {
  const [open, setOpen] = useState(false);
  const shown = showAll || open;
  const tag = o.tag && TAG[o.tag];
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-white/10 bg-night-950/60 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-semibold text-white">{o.name}</span>
        {tag?.label && <span className={`rounded-full px-2 py-0.5 text-xs ${tag.cls}`}>{tag.label}</span>}
      </div>
      <p className="text-sm text-zinc-300">
        <span className="font-semibold text-neon-cyan">How: </span>
        {o.how}
      </p>
      {o.reward && (
        <p className="text-sm text-zinc-300">
          <span className="font-semibold text-neon-yellow">Reward: </span>
          {o.reward}
        </p>
      )}
      {shown ? (
        <p className="text-sm text-zinc-400">
          <span className="font-semibold text-zinc-300">What happens: </span>
          {o.result}
        </p>
      ) : (
        <button onClick={() => setOpen(true)} className="self-start rounded-md border border-neon-pink/40 px-2 py-1 text-xs text-neon-pink hover:bg-neon-pink/10">
          Reveal what happens (spoiler)
        </button>
      )}
    </div>
  );
}
