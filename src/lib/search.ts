import Fuse from 'fuse.js';
import { TIPS } from '../data/tips';

const fuse = new Fuse(TIPS, {
  keys: [
    { name: 'title', weight: 3 },
    { name: 'summary', weight: 2 },
    { name: 'tags', weight: 2 },
    { name: 'items.name', weight: 1.5 },
    { name: 'description', weight: 1 },
    { name: 'location', weight: 1 },
    { name: 'steps', weight: 0.5 },
  ],
  threshold: 0.35,
  ignoreLocation: true,
});

export const searchTips = (q: string) => (q.trim() ? fuse.search(q.trim()).map((r) => r.item) : TIPS);
