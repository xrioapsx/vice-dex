import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PIN_GROUPS, countsOnChecklist } from '../data/mapCategories';
import { CATEGORIES } from '../data/categories';
import { TIPS } from '../data/tips';
import { keysProgress, resetAll, tipKeys, tipProgress, useProgress } from '../lib/progress';
import { Check, ProgressBar } from '../components/ui';
import { groupByChapter } from '../lib/group';
import { syncEnabled } from '../lib/sync';
import type { Tip } from '../types';

/** Smooth-scrolls to a section, leaving room for the sticky header. */
function jumpTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const header = document.querySelector('header')?.getBoundingClientRect().height ?? 0;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - header - 12, behavior: 'smooth' });
}

export function ChecklistPage() {
  const { isDone, toggle } = useProgress();
  // Roundup tips repeat things that have their own tips, so they are left out; shared rows count once.
  const LIST = TIPS.filter((t) => t.checklist !== false);
  const pins = useMapPins();
  // Overall counts every tick key once: tip rows plus map spots (a spot that matches a row shares its key).
  const allKeys = new Set([...LIST.flatMap(tipKeys), ...(pins ?? []).map((p) => p.k)]);
  let done = 0;
  allKeys.forEach((k) => isDone(k) && done++);
  const total = allKeys.size;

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

      <nav aria-label="Jump to section" className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => {
          const ctips = LIST.filter((t) => t.category === c.id);
          if (!ctips.length) return null;
          const { done: cd, total: ct } = keysProgress(ctips, isDone);
          return (
            <button
              key={c.id}
              onClick={() => jumpTo(`sec-${c.id}`)}
              className="flex items-center gap-1.5 rounded-full border border-white/10 bg-night-900/70 px-3 py-1.5 text-sm hover:border-neon-pink/60 hover:text-white"
            >
              <span>{c.icon}</span>
              <span className="font-medium">{c.name}</span>
              <span className={`tabular-nums text-xs ${cd === ct ? 'text-emerald-300' : 'text-zinc-500'}`}>
                {cd}/{ct}
              </span>
            </button>
          );
        })}
        {pins && (
          <button
            onClick={() => jumpTo('sec-map')}
            className="flex items-center gap-1.5 rounded-full border border-white/10 bg-night-900/70 px-3 py-1.5 text-sm hover:border-neon-pink/60 hover:text-white"
          >
            <span>🗺️</span>
            <span className="font-medium">Map spots</span>
            <MapCount pins={sectionPins(pins)} isDone={isDone} />
          </button>
        )}
      </nav>

      {CATEGORIES.map((c) => {
        const tips = LIST.filter((t) => t.category === c.id);
        if (!tips.length) return null;
        return (
          <section key={c.id} id={`sec-${c.id}`}>
            <h2 className="mb-2 flex items-center justify-between font-display text-2xl tracking-wide">
              <span>
                {c.icon} {c.name}
              </span>
              <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="font-sans text-xs font-normal tracking-normal text-zinc-500 hover:text-white">
                ↑ Top
              </button>
            </h2>
            <div className="space-y-4">
              {groupByChapter(tips, c.id === 'story' || c.id === 'side').map((g) => {
                const { done: gd, total: gt } = keysProgress(g.tips, isDone);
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
      {pins && <MapSection pins={pins} isDone={isDone} />}
    </div>
  );
}

interface MapPin { c: string; k: string; t?: string }

/** Map pins that count on the Checklist, loaded only when this page opens (the file is large). */
function useMapPins() {
  const [pins, setPins] = useState<MapPin[] | null>(null);
  useEffect(() => {
    let live = true;
    import('../data/map.json').then((m) => live && setPins((m.default as MapPin[]).filter((p) => countsOnChecklist(p.c))));
    return () => {
      live = false;
    };
  }, []);
  return pins;
}

/** Pins of the types the Map spots section lists (types already fully covered by a list above are left out) */
const sectionPins = (pins: MapPin[]) => {
  const full = new Set(PIN_GROUPS.flatMap((g) => g.types.map((t) => t.id)).filter((id) => {
    const ps = pins.filter((p) => p.c === id);
    return ps.length > 0 && ps.every((p) => p.t);
  }));
  return pins.filter((p) => !full.has(p.c));
};

function MapCount({ pins, isDone }: { pins: MapPin[]; isDone: (k: string) => boolean }) {
  const d = pins.filter((p) => isDone(p.k)).length;
  return <span className={`tabular-nums text-xs ${d === pins.length ? 'text-emerald-300' : 'text-zinc-500'}`}>{d}/{pins.length}</span>;
}

/** One row per map pin type. Types whose every pin is already a checklist row above are not repeated here. */
function MapSection({ pins, isDone }: { pins: MapPin[]; isDone: (k: string) => boolean }) {
  return (
    <section id="sec-map">
      <h2 className="mb-1 flex items-center justify-between font-display text-2xl tracking-wide">
        <span>🗺️ Map spots</span>
        <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="font-sans text-xs font-normal tracking-normal text-zinc-500 hover:text-white">
          ↑ Top
        </button>
      </h2>
      <p className="mb-3 text-sm text-zinc-400">Tick these off on the map. Spots that are already in a list above share the same tick.</p>
      <div className="space-y-4">
        {PIN_GROUPS.map((g) => {
          const rows = g.types
            .map((ty) => ({ ty, ps: pins.filter((p) => p.c === ty.id) }))
            .filter(({ ps }) => ps.length && !ps.every((p) => p.t));
          if (!rows.length) return null;
          return (
            <div key={g.id}>
              <h3 className="mb-1 mt-2 text-sm font-semibold uppercase tracking-wider" style={{ color: g.color }}>
                {g.label}
              </h3>
              <ul className="divide-y divide-white/5 rounded-2xl border border-white/10 bg-night-900/60">
                {rows.map(({ ty, ps }) => {
                  const d = ps.filter((p) => isDone(p.k)).length;
                  return (
                    <li key={ty.id} className="flex items-center gap-3 px-3 py-3">
                      <span className="grid h-6 w-6 shrink-0 place-items-center">{ty.icon}</span>
                      <Link to={`/map?show=${encodeURIComponent(ty.id)}`} className="min-w-0 flex-1 text-sm hover:text-neon-pink">
                        {ty.label}
                        {ps.some((p) => p.t) && <span className="ml-2 text-xs text-zinc-500">some also in a list above</span>}
                      </Link>
                      <div className="flex w-32 shrink-0 items-center gap-2 text-xs tabular-nums text-zinc-400">
                        <ProgressBar done={d} total={ps.length} />
                        {d}/{ps.length}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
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
