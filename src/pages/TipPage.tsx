import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { TIPS, tipById } from '../data/tips';
import { categoryById } from '../data/categories';
import { TipBadges } from '../components/TipCard';
import { Check, ProgressBar } from '../components/ui';
import { rowKey, setMany, tipProgress, useProgress } from '../lib/progress';
import { toSeconds } from '../lib/time';
import type { ChecklistItem } from '../types';

export function TipPage() {
  const { id = '' } = useParams();
  const tip = tipById(id);
  const { isDone, toggle } = useProgress();
  const [start, setStart] = useState<{ s: number; play: boolean }>({ s: toSeconds(tip?.video?.start), play: false });
  const [openPics, setOpenPics] = useState<Set<number>>(new Set());

  if (!tip) return <p>Tip not found. <Link to="/" className="text-neon-pink">Go home</Link></p>;
  const cat = categoryById(tip.category);
  const p = tipProgress(tip, isDone);

  const togglePics = (i: number) =>
    setOpenPics((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  // Pictures are frames from the tip's own video, so credit that video's creator.
  const picCredit = tip.sources.find((s) => tip.video && s.url.includes(tip.video.id))?.creator;

  const jump = (t?: string) => {
    if (!t) return;
    setStart({ s: toSeconds(t), play: true });
    document.getElementById('video')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  // Keep item order, but show group headings when items have groups.
  const groups: { name?: string; rows: { item: ChecklistItem; i: number }[] }[] = [];
  tip.items?.forEach((item, i) => {
    const last = groups[groups.length - 1];
    if (last && last.name === item.group) last.rows.push({ item, i });
    else groups.push({ name: item.group, rows: [{ item, i }] });
  });

  return (
    <article className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="min-w-0 space-y-6">
        <div>
          <Link to={`/c/${tip.category}`} className="text-sm text-zinc-400 hover:text-white">
            ← {cat?.icon} {cat?.name}
          </Link>
          <h1 className="mt-2 font-display text-4xl leading-tight tracking-wide sm:text-5xl">{tip.title}</h1>
          <p className="mt-2 text-lg text-zinc-300">{tip.summary}</p>
          <div className="mt-3">
            <TipBadges tip={tip} />
          </div>
        </div>

        {tip.missable && tip.miss && (
          <section className="rounded-2xl border border-neon-pink/40 bg-neon-pink/5 p-4">
            <h2 className="font-display text-2xl tracking-wide text-neon-pink">⏳ What you can miss</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-zinc-200">
              {tip.miss.what.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
            {tip.missableBefore && (
              <p className="mt-3 text-sm">
                <span className="font-semibold text-neon-pink">Gone after: </span>
                <span className="text-zinc-200">{tip.missableBefore}</span>
              </p>
            )}
            <p className="mt-1 text-sm">
              <span className="font-semibold text-neon-pink">Don’t miss it: </span>
              <span className="text-zinc-200">{tip.miss.tip}</span>
            </p>
          </section>
        )}

        {tip.video && (
          <div id="video" className="aspect-video overflow-hidden rounded-2xl border border-white/10 bg-black">
            <iframe
              key={`${start.s}-${start.play}`}
              className="h-full w-full"
              src={`https://www.youtube-nocookie.com/embed/${tip.video.id}?start=${start.s}${start.play ? '&autoplay=1' : ''}&rel=0`}
              title={tip.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        )}

        <section className="space-y-3">
          <h2 className="font-display text-2xl tracking-wide text-neon-orange">About</h2>
          {tip.description.split('\n\n').map((para, i) => (
            <p key={i} className="leading-relaxed text-zinc-300">{para}</p>
          ))}
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl tracking-wide text-neon-orange">Step by step</h2>
          <ol className="space-y-3">
            {tip.steps.map((s, i) => (
              <li key={i} className="flex gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-neon-pink/15 text-sm font-bold text-neon-pink">{i + 1}</span>
                <span className="pt-0.5 leading-relaxed text-zinc-200">{s}</span>
              </li>
            ))}
          </ol>
          {tip.detail === 'video' && (
            <p className="rounded-xl border border-neon-yellow/30 bg-neon-yellow/5 p-3 text-sm text-neon-yellow">
              ▶ The exact spot isn’t written down by the creator yet — use the video timestamps to see it. Fuller written steps will be added later.
            </p>
          )}
        </section>

        {tip.order !== undefined && <MissionNav order={tip.order} />}

        {tip.items && (
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl tracking-wide text-neon-orange">
                Checklist <span className="text-zinc-500">{p.done}/{p.total}</span>
              </h2>
              <div className="flex gap-2 text-xs">
                <button className="rounded-lg border border-white/10 px-2 py-1 hover:border-neon-pink/50" onClick={() => setMany(tip.items!.map((_, i) => rowKey(tip, i)), true)}>
                  Tick all
                </button>
                <button className="rounded-lg border border-white/10 px-2 py-1 hover:border-neon-pink/50" onClick={() => setMany(tip.items!.map((_, i) => rowKey(tip, i)), false)}>
                  Clear
                </button>
              </div>
            </div>
            <ProgressBar done={p.done} total={p.total} />
            <div className="space-y-4">
              {groups.map((g, gi) => (
                <div key={gi}>
                  {g.name && <h3 className="mb-1 mt-2 text-sm font-semibold uppercase tracking-wider text-zinc-400">{g.name}</h3>}
                  <ul className="divide-y divide-white/5 rounded-2xl border border-white/10 bg-night-900/60">
                    {g.rows.map(({ item, i }) => {
                      const k = rowKey(tip, i);
                      const done = isDone(k);
                      return (
                        <li key={k} className="px-3 py-2.5">
                          <div className="flex items-center gap-3">
                          <Check checked={done} onChange={() => toggle(k)} label={`Mark ${item.name} as found`} />
                          <div className={`min-w-0 flex-1 text-sm ${done ? 'text-zinc-500 line-through' : 'text-zinc-200'}`}>
                            {item.name}
                            {item.note && <div className="text-xs text-zinc-500 no-underline">{item.note}</div>}
                          </div>
                          {item.tipId && tipById(item.tipId.split('#')[0]) && (
                            <Link to={`/tip/${item.tipId.split('#')[0]}`} className="shrink-0 rounded-md bg-white/5 px-2 py-1 text-xs text-neon-pink hover:bg-neon-pink/15">
                              Guide →
                            </Link>
                          )}
                          {item.images?.length ? (
                            <button
                              onClick={() => togglePics(i)}
                              aria-expanded={openPics.has(i)}
                              className={`shrink-0 rounded-md px-2 py-1 text-xs hover:bg-neon-yellow/15 ${openPics.has(i) ? 'bg-neon-yellow/15 text-neon-yellow' : 'bg-white/5 text-neon-yellow'}`}
                            >
                              {item.images.some((src) => /-(car|gun|pic)\./.test(src)) ? '📷 Pics' : '🗺 Map'}
                            </button>
                          ) : null}
                          {item.time && tip.video && (
                            <button onClick={() => jump(item.time)} className="shrink-0 rounded-md bg-white/5 px-2 py-1 text-xs tabular-nums text-neon-cyan hover:bg-neon-cyan/15">
                              ▶ {item.time}
                            </button>
                          )}
                          </div>
                          {openPics.has(i) && item.images && (
                            <div className="mt-2 space-y-1 pl-10">
                              <div className="grid gap-2 sm:grid-cols-2">
                                {item.images.map((src) => (
                                  <a key={src} href={src} target="_blank" rel="noreferrer">
                                    <img src={src} alt={`${item.name}: ${src.includes('-car') ? 'the car' : src.includes('-gun') ? 'the weapon' : src.includes('-pic') ? 'the scene' : 'map'}`} loading="lazy" className="aspect-video w-full rounded-lg border border-white/10 object-cover" />
                                  </a>
                                ))}
                              </div>
                              {picCredit && <p className="text-[11px] text-zinc-500">Frames from {picCredit}’s video. Tap a picture to open it full size.</p>}
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        {!tip.items && (
          <button
            onClick={() => toggle(tip.id)}
            className={`w-full rounded-2xl px-4 py-3 font-semibold transition ${
              isDone(tip.id) ? 'bg-neon-pink text-night-950' : 'border border-neon-pink/50 text-neon-pink hover:bg-neon-pink/10'
            }`}
          >
            {isDone(tip.id) ? '✓ Done' : 'Mark as done'}
          </button>
        )}
        <dl className="space-y-3 rounded-2xl border border-white/10 bg-night-900/70 p-4 text-sm">
          {tip.reward && <Row label="Reward" value={tip.reward} />}
          {tip.location && <Row label="Location" value={tip.location} />}
          {tip.chapter !== undefined && <Row label="Chapter" value={tip.chapter === 0 ? "Prologue" : `Chapter ${tip.chapter}`} />}
          {tip.missable && <Row label="Missable" value={tip.missableBefore ? `Yes — ${tip.missableBefore}` : 'Yes'} />}
          {tip.character && <Row label="Character" value={tip.character} />}
          <Row label="Added" value={tip.dateAdded} />
        </dl>
        {!!tip.related?.length && (
          <div className="rounded-2xl border border-white/10 bg-night-900/70 p-4">
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wider text-zinc-400">Related guides</h2>
            <ul className="space-y-1">
              {tip.related.map(tipById).filter(Boolean).map((r) => (
                <li key={r!.id}>
                  <Link to={`/tip/${r!.id}`} className="block rounded-xl p-2 text-sm font-medium text-white transition hover:bg-white/5 hover:text-neon-pink">
                    {r!.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="rounded-2xl border border-white/10 bg-night-900/70 p-4">
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wider text-zinc-400">Sources & credit</h2>
          <ul className="space-y-2">
            {tip.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noreferrer" className="block rounded-xl p-2 transition hover:bg-white/5">
                  <div className="text-sm font-medium text-white">
                    {s.platform === 'youtube' ? '▶' : s.platform === 'instagram' ? '◎' : '🔗'} {s.creator}
                  </div>
                  <div className="text-xs text-zinc-400">{s.title}</div>
                  {s.published && <div className="text-xs text-zinc-500">{s.published}</div>}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </article>
  );
}

/** Previous / next mission in story order */
function MissionNav({ order }: { order: number }) {
  const missions = TIPS.filter((t) => t.order !== undefined).sort((a, b) => a.order! - b.order!);
  const i = missions.findIndex((t) => t.order === order);
  const prev = missions[i - 1];
  const next = missions[i + 1];
  const card = 'flex-1 rounded-2xl border border-white/10 bg-night-900/70 p-3 text-sm transition hover:border-neon-pink/50';
  return (
    <nav className="flex gap-3" aria-label="Mission navigation">
      {prev ? (
        <Link to={`/tip/${prev.id}`} className={card}>
          <div className="text-xs text-zinc-500">← Previous mission</div>
          <div className="font-medium">{prev.title}</div>
        </Link>
      ) : (
        <span className="flex-1" />
      )}
      {next ? (
        <Link to={`/tip/${next.id}`} className={`${card} text-right`}>
          <div className="text-xs text-zinc-500">Next mission →</div>
          <div className="font-medium">{next.title}</div>
        </Link>
      ) : (
        <span className="flex-1" />
      )}
    </nav>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wider text-zinc-500">{label}</dt>
      <dd className="text-zinc-200">{value}</dd>
    </div>
  );
}
