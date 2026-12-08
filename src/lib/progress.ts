import { useCallback, useSyncExternalStore } from 'react';
import type { Tip } from '../types';
import { tipById } from '../data/tips';

// Progress is kept in this browser, and synced to your account when signed in (see sync.ts). Keys: "<tipId>" for the tip itself, "<tipId>#<index>" for checklist items.
// Storage key keeps its pre-rename name so existing checklist progress is not lost.
const KEY = 'leonida-guide-progress-v1';
type Progress = Record<string, true>;

let state: Progress = load();
const listeners = new Set<() => void>();

function load(): Progress {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}');
  } catch {
    return {};
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable: progress lasts for this visit only */
  }
  listeners.forEach((l) => l());
}

export function toggle(key: string) {
  const next = { ...state };
  if (next[key]) delete next[key];
  else next[key] = true;
  state = next;
  save();
}

export function setMany(keys: string[], value: boolean) {
  const next = { ...state };
  keys.forEach((k) => (value ? (next[k] = true) : delete next[k]));
  state = next;
  save();
}

export function resetAll() {
  state = {};
  save();
}

/** Used by sync.ts */
export const getProgress = () => state;
export function replaceProgress(p: Progress) {
  state = { ...p };
  save();
}
export function subscribeLocal(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useProgress() {
  const snapshot = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
  );
  const isDone = useCallback((key: string) => !!snapshot[key], [snapshot]);
  return { isDone, toggle };
}

export const itemKey = (tipId: string, i: number) => `${tipId}#${i}`;

/** Tick key for a checklist row. A row linked to another tip (or to "tip#row") shares that tick, so one thing is never counted twice. */
export function rowKey(tip: Tip, i: number) {
  const link = tip.items?.[i]?.tipId;
  if (link) {
    if (link.includes('#')) return link;
    const target = tipById(link);
    if (target && !target.items?.length) return link;
  }
  return itemKey(tip.id, i);
}

/** Every tick key a tip covers: its rows, or the tip itself if it has none */
export const tipKeys = (tip: Tip) => (tip.items?.length ? tip.items.map((_, i) => rowKey(tip, i)) : [tip.id]);

/** done/total over several tips, counting each tick key once */
export function keysProgress(tips: Tip[], isDone: (k: string) => boolean) {
  const keys = new Set(tips.flatMap(tipKeys));
  let done = 0;
  keys.forEach((k) => isDone(k) && done++);
  return { done, total: keys.size };
}

/** done/total for a tip: its checklist items, or the tip itself if it has none */
export function tipProgress(tip: Tip, isDone: (k: string) => boolean) {
  return keysProgress([tip], isDone);
}
