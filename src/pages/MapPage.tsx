import { useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { tipById } from '../data/tips';
import RAW from '../data/map.json';
import { FACT_LABEL, PIN_GROUPS, PIN_TIP, PIN_TYPE, countsOnChecklist, factText } from '../data/mapCategories';
import { useProgress } from '../lib/progress';

// Pin data is built by scripts/build-map-data.mjs: x/y are pixels on the map picture, k is the tick key
// (the Checklist's own key when the pin matches a checklist row, so both stay in step).
interface Pin { c: string; n: string; x: number; y: number; a?: string; f?: Record<string, unknown>; k: string; t?: string }
const PINS = RAW as Pin[];
const MAP_W = 2060;
const MAP_H = 2620;
const STYLES = {
  neon: { label: 'Neon', src: `${import.meta.env.BASE_URL}img/map/leonida.webp`, bg: '#080510' },
  classic: { label: 'Classic', src: `${import.meta.env.BASE_URL}img/map/leonida-classic.webp`, bg: '#2b90b0' },
} as const;
type StyleId = keyof typeof STYLES;

const ALL_TYPES = PIN_GROUPS.flatMap((g) => g.types.map((t) => t.id));
const COUNT: Record<string, number> = {};
PINS.forEach((p) => (COUNT[p.c] = (COUNT[p.c] ?? 0) + 1));

function saved<T>(key: string, fallback: T): T {
  try {
    const v = JSON.parse(localStorage.getItem(key) || 'null');
    return v ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key: string, v: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* storage unavailable */
  }
}

export function MapPage() {
  const { isDone, toggle } = useProgress();
  // "/map?show=meteorite" (from the Checklist) opens the map with just that pin type.
  const [params] = useSearchParams();
  const show = params.get('show');
  const [on, setOn] = useState<string[]>(() =>
    show && PIN_TYPE[show] ? [show] : saved('vicedex-map-filters-v2', ['luxury-watch', 'meteorite', 'landmark', 'curiosity', 'sculpture', 'mural']),
  );
  const [style, setStyle] = useState<StyleId>(() => saved<StyleId>('vicedex-map-style', 'neon'));
  const [q, setQ] = useState('');
  const [hideFound, setHideFound] = useState(false);
  const [sel, setSel] = useState<Pin | null>(null);
  const [allFilters, setAllFilters] = useState(false);

  useEffect(() => save('vicedex-map-filters-v2', on), [on]);
  useEffect(() => save('vicedex-map-style', style), [style]);

  const onSet = useMemo(() => new Set(on), [on]);
  const query = q.trim().toLowerCase();
  const visible = useMemo(
    () =>
      PINS.filter((p) =>
        query
          ? `${p.n} ${p.a ?? ''} ${PIN_TYPE[p.c]?.label ?? ''}`.toLowerCase().includes(query)
          : onSet.has(p.c) && !(hideFound && isDone(p.k)),
      ),
    [onSet, query, hideFound, isDone],
  );

  const done = useMemo(() => {
    const r: Record<string, number> = {};
    PINS.forEach((p) => isDone(p.k) && (r[p.c] = (r[p.c] ?? 0) + 1));
    return r;
  }, [isDone]);

  const flip = (id: string) => setOn((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]));
  const flipGroup = (ids: string[]) =>
    setOn((v) => (ids.every((id) => v.includes(id)) ? v.filter((x) => !ids.includes(x)) : [...new Set([...v, ...ids])]));

  return (
    <div className="space-y-3">
      <h1 className="font-display text-4xl tracking-wide">
        <span className="neon-text">Leonida</span> map
      </h1>

      {/* Quick filters: one tap shows or hides a whole group; all visible, no sideways scrolling */}
      <div className="flex flex-wrap gap-1.5">
        {/* Collectibles get one chip per type; other groups one chip each */}
        {PIN_GROUPS.flatMap((g) =>
          g.id === 'collectibles' ? g.types.map((t) => ({ key: t.id, icon: t.icon, label: t.label, color: g.color, ids: [t.id] })) : [{ key: g.id, icon: g.icon, label: g.label, color: g.color, ids: g.types.map((t) => t.id) }],
        ).map((g) => {
          const ids = g.ids;
          const n = ids.filter((id) => onSet.has(id)).length;
          const state = n === 0 ? 'off' : n === ids.length ? 'on' : 'some';
          return (
            <button
              key={g.key}
              onClick={() => flipGroup(ids)}
              aria-pressed={state === 'on'}
              className={`flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1.5 text-xs transition sm:gap-1.5 sm:px-3 sm:text-sm ${
                state === 'off' ? 'border-white/10 bg-night-900/70 text-zinc-500' : 'border-white/25 bg-white/10 text-white'
              }`}
              style={state === 'off' ? undefined : { boxShadow: `inset 0 -2px 0 ${g.color}` }}
            >
              <span>{g.icon}</span>
              {g.label}
              {state === 'some' && <span className="text-[10px] text-zinc-400">{n}/{ids.length}</span>}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          type="search"
          placeholder="Find a spot or area…"
          aria-label="Find a spot on the map"
          className="w-full rounded-xl border border-white/10 bg-night-900 px-3 py-2 text-sm placeholder:text-zinc-500 focus:border-neon-pink/60 focus:outline-none sm:w-auto sm:min-w-0 sm:max-w-xs sm:flex-1"
        />
        <button onClick={() => setAllFilters((v) => !v)} aria-expanded={allFilters} className="rounded-xl border border-white/10 bg-night-900 px-3 py-2 text-sm hover:border-neon-pink/60">
          {allFilters ? 'Hide list' : 'All filters'}
        </button>
        <div className="flex rounded-xl border border-white/10 bg-night-900 p-0.5 text-sm" role="group" aria-label="Map style">
          {(Object.keys(STYLES) as StyleId[]).map((s) => (
            <button key={s} onClick={() => setStyle(s)} aria-pressed={style === s} className={`rounded-lg px-3 py-1.5 ${style === s ? 'bg-white/15 text-white' : 'text-zinc-400'}`}>
              {STYLES[s].label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-400">
        <span className="tabular-nums">
          Showing {visible.length.toLocaleString()} of {PINS.length.toLocaleString()}
        </span>
        <button onClick={() => setOn(ALL_TYPES)} className="hover:text-white">Show all</button>
        <button onClick={() => setOn([])} className="hover:text-white">Hide all</button>
        <label className="flex items-center gap-1.5">
          <input type="checkbox" checked={hideFound} onChange={(e) => setHideFound(e.target.checked)} className="accent-pink-500" />
          Hide found
        </label>
      </div>

      {allFilters && (
        <div className="grid gap-4 rounded-2xl border border-white/10 bg-night-900/70 p-3 sm:grid-cols-2 lg:grid-cols-3">
          {PIN_GROUPS.map((g) => (
            <div key={g.id}>
              <button onClick={() => flipGroup(g.types.map((t) => t.id))} className="mb-1 flex w-full items-center gap-2 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: g.color }}>
                {g.icon} {g.label}
              </button>
              <div className="space-y-0.5">
                {g.types.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => flip(t.id)}
                    aria-pressed={onSet.has(t.id)}
                    className={`flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left text-sm ${onSet.has(t.id) ? 'bg-white/10 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                  >
                    <span className="w-5 text-center">{t.icon}</span>
                    <span className="flex-1 truncate">{t.label}</span>
                    <span className={`text-xs tabular-nums ${done[t.id] === COUNT[t.id] ? 'text-green-400' : 'text-zinc-500'}`}>
                      {done[t.id] ?? 0}/{COUNT[t.id] ?? 0}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="relative">
        <MapView pins={visible} sel={sel} onSelect={setSel} isDone={isDone} style={style} />
        {sel && <PinCard pin={sel} done={isDone(sel.k)} onToggle={() => toggle(sel.k)} onClose={() => setSel(null)} />}
      </div>

      <p className="text-xs text-zinc-500">
        Pin spots, names and facts from the community map at{' '}
        <a href="https://tracker.gg/gta6/map" target="_blank" rel="noreferrer" className="underline hover:text-white">
          tracker.gg
        </a>
        . The Neon style is redrawn in ViceDex colours.
      </p>
    </div>
  );
}

function PinCard({ pin, done, onToggle, onClose }: { pin: Pin; done: boolean; onToggle: () => void; onClose: () => void }) {
  const ty = PIN_TYPE[pin.c];
  const tip = pin.t ?? PIN_TIP[pin.c];
  const facts = Object.entries(pin.f ?? {}).filter(([k]) => FACT_LABEL[k]);
  return (
    <div className="absolute inset-x-2 bottom-2 z-10 max-h-[60%] overflow-y-auto rounded-2xl border border-white/15 bg-night-950/95 p-3 shadow-xl backdrop-blur sm:left-auto sm:w-80">
      <div className="flex items-start gap-2">
        <span className="text-xl">{ty?.icon ?? '📍'}</span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold leading-tight">{pin.n || ty?.label}</p>
          <p className="text-xs text-zinc-400">
            {ty?.label ?? pin.c}
            {pin.a && <> · {pin.a}</>}
          </p>
        </div>
        <button onClick={onClose} aria-label="Close" className="px-1 text-zinc-400 hover:text-white">✕</button>
      </div>
      {facts.length > 0 && (
        <dl className="mt-2 grid grid-cols-[auto,1fr] gap-x-3 gap-y-0.5 text-xs">
          {facts.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-zinc-500">{FACT_LABEL[k]}</dt>
              <dd className={k === 'code' || k === 'codes' ? 'font-mono text-neon-yellow' : 'text-zinc-200'}>{factText(k, v)}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <button onClick={onToggle} className={`rounded-lg px-3 py-1.5 text-sm font-medium ${done ? 'bg-green-500/20 text-green-300' : 'bg-neon-pink text-night-950'}`}>
          {done ? '✓ Found' : 'Mark found'}
        </button>
        {tip && (
          <Link to={`/tip/${tip}`} className="rounded-lg border border-white/15 px-3 py-1.5 text-sm hover:border-neon-pink/60">
            Open guide →
          </Link>
        )}
      </div>
      <p className="mt-2 text-xs text-zinc-500">
        {pin.t
          ? `✓ Same tick as “${tipById(pin.t)?.title ?? 'its list'}” on your Checklist.`
          : countsOnChecklist(pin.c)
            ? '✓ Counts on your Checklist under Map spots.'
            : 'Just a place: ticking it marks it on the map only.'}
      </p>
    </div>
  );
}

interface View { s: number; x: number; y: number }

function MapView({ pins, sel, onSelect, isDone, style }: { pins: Pin[]; sel: Pin | null; onSelect: (p: Pin | null) => void; isDone: (k: string) => boolean; style: StyleId }) {
  const box = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const fit = useRef(0.2);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const moved = useRef(0);

  const fitView = () => {
    const el = box.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const s = Math.min(r.width / MAP_W, r.height / MAP_H);
    fit.current = s;
    setSize({ w: r.width, h: r.height });
    setView({ s, x: (r.width - MAP_W * s) / 2, y: (r.height - MAP_H * s) / 2 });
  };
  useEffect(fitView, []);

  const zoomAt = (factor: number, cx: number, cy: number) =>
    setView((v) => {
      if (!v) return v;
      const s = Math.min(Math.max(v.s * factor, fit.current * 0.8), 4);
      const k = s / v.s;
      return { s, x: cx - (cx - v.x) * k, y: cy - (cy - v.y) * k };
    });

  // Wheel zoom (non-passive so the page does not scroll).
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const local = (e: RPointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const down = (e: RPointerEvent) => {
    pointers.current.set(e.pointerId, local(e));
    if (pointers.current.size === 1) moved.current = 0;
  };
  const move = (e: RPointerEvent) => {
    const ps = pointers.current;
    const prev = ps.get(e.pointerId);
    if (!prev) return;
    const cur = local(e);
    if (ps.size === 1) {
      moved.current += Math.abs(cur.x - prev.x) + Math.abs(cur.y - prev.y);
      if (moved.current > 6) (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
      setView((v) => v && { ...v, x: v.x + cur.x - prev.x, y: v.y + cur.y - prev.y });
    } else if (ps.size === 2) {
      const other = [...ps.entries()].find(([id]) => id !== e.pointerId)![1];
      const d0 = Math.hypot(prev.x - other.x, prev.y - other.y);
      const d1 = Math.hypot(cur.x - other.x, cur.y - other.y);
      moved.current += 10;
      if (d0 > 0) zoomAt(d1 / d0, (cur.x + other.x) / 2, (cur.y + other.y) / 2);
    }
    ps.set(e.pointerId, cur);
  };
  const up = (e: RPointerEvent) => {
    pointers.current.delete(e.pointerId);
  };
  const zoomBtn = (f: number) => zoomAt(f, size.w / 2, size.h / 2);

  // Only draw pins inside the visible area, so thousands of pins stay smooth on phones.
  const zoom = view ? view.s / fit.current : 1;
  const inView = useMemo(() => {
    if (!view) return [];
    const pad = 30 / view.s;
    const x0 = -view.x / view.s - pad, y0 = -view.y / view.s - pad;
    const x1 = x0 + size.w / view.s + 2 * pad, y1 = y0 + size.h / view.s + 2 * pad;
    return pins.filter((p) => p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1);
  }, [pins, view, size]);
  const pinPx = zoom < 1.4 ? 8 : zoom < 2.2 ? 12 : zoom < 3.5 ? 18 : 24;
  const showIcon = pinPx >= 18;

  return (
    <div
      ref={box}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onClick={() => moved.current < 6 && onSelect(null)}
      className="relative h-[70dvh] min-h-[360px] touch-none select-none overflow-hidden rounded-2xl border border-white/10"
      style={{ background: STYLES[style].bg }}
    >
      {view && (
        <>
          <img
            src={STYLES[style].src}
            width={MAP_W}
            height={MAP_H}
            alt={`Map of Leonida (${STYLES[style].label} style)`}
            draggable={false}
            className="pointer-events-none absolute left-0 top-0 max-w-none origin-top-left"
            style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})` }}
          />
          {inView.map((p) => {
            const ty = PIN_TYPE[p.c];
            const color = ty?.group.color ?? '#e5e7eb';
            const done = isDone(p.k);
            const active = sel?.k === p.k;
            const px = active ? pinPx + 8 : pinPx;
            return (
              <button
                key={p.k}
                onClick={(e) => {
                  e.stopPropagation();
                  if (moved.current < 6) onSelect(p);
                }}
                aria-label={`${p.n || ty?.label}${done ? ' (found)' : ''}`}
                title={p.n || ty?.label}
                className="absolute grid place-items-center rounded-full border-2 leading-none shadow-md"
                style={{
                  left: view.x + p.x * view.s - px / 2,
                  top: view.y + p.y * view.s - px / 2,
                  width: px,
                  height: px,
                  fontSize: px * 0.55,
                  background: done ? '#18181b' : color,
                  borderColor: active ? '#fff' : done ? color : '#0b0614',
                  color: done ? color : '#0b0614',
                  opacity: done && !active ? 0.65 : 1,
                  zIndex: active ? 2 : 1,
                }}
              >
                {done ? '✓' : showIcon ? ty?.icon : ''}
              </button>
            );
          })}
        </>
      )}
      <div className="absolute right-2 top-2 z-[3] flex flex-col gap-1">
        {(
          [
            ['+', () => zoomBtn(1.6), 'Zoom in'],
            ['−', () => zoomBtn(1 / 1.6), 'Zoom out'],
            ['⤢', fitView, 'Show whole map'],
          ] as const
        ).map(([t, f, l]) => (
          <button
            key={l}
            onClick={(e) => {
              e.stopPropagation();
              f();
            }}
            onPointerDown={(e) => e.stopPropagation()}
            aria-label={l}
            className="grid h-9 w-9 place-items-center rounded-lg border border-white/15 bg-night-950/85 text-lg text-white hover:border-neon-pink/60"
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  );
}
