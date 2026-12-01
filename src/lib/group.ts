import type { Tip } from '../types';

/** One section per chapter (Prologue first, "Any chapter" last), tips in story order then by title. */
export function groupByChapter(tips: Tip[], enabled = true) {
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
