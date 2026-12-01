import type { Tip } from '../types';

// Every JSON file in ./tips is one tip. Add a file to add a tip.
const modules = import.meta.glob<Tip>('./tips/*.json', { eager: true, import: 'default' });

export const TIPS: Tip[] = Object.values(modules).sort(
  (a, b) => b.dateAdded.localeCompare(a.dateAdded) || a.title.localeCompare(b.title),
);

export const tipById = (id: string) => TIPS.find((t) => t.id === id);
