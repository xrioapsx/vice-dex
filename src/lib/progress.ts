import { useCallback, useSyncExternalStore } from 'react';
import type { Tip } from '../types';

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

/** done/total for a tip: its checklist items, or the tip itself if it has none */
export function tipProgress(tip: Tip, isDone: (k: string) => boolean) {
  if (tip.items?.length) {
    const done = tip.items.filter((_, i) => isDone(itemKey(tip.id, i))).length;
    return { done, total: tip.items.length };
  }
  return { done: isDone(tip.id) ? 1 : 0, total: 1 };
}
