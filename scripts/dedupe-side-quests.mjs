// One-off clean-up of overlap between the early YouTube-based side-quest tips and the
// PowerPyx mission walkthroughs. Safe to re-run.
// Usage: node scripts/dedupe-side-quests.mjs
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dir = path.join(root, 'src/data/tips');
const file = (id) => path.join(dir, `${id}.json`);
const read = (id) => JSON.parse(fs.readFileSync(file(id), 'utf8'));
const write = (t) => fs.writeFileSync(file(t.id), JSON.stringify(t, null, 2) + '\n');
const exists = (id) => fs.existsSync(file(id));
const relate = (a, b) => {
  for (const [x, y] of [[a, b], [b, a]]) {
    const t = read(x);
    t.related = [...new Set([...(t.related || []), y])];
    write(t);
  }
};

// 1. Questline overview tips: link each part to its full walkthrough.
const hubs = {
  'kirk-skunk-ape-questline': {
    'Search for the Skunk Ape': 'mission-search-for-the-skunk-ape',
    'Search for Tree Effigies': 'mission-search-for-tree-effigies-locations',
    'Help Kirk Find Mr. Mangrove': 'mission-help-kirk-find-mr-mangrove',
  },
  'kyle-mckittrick-red-hulk': {
    'Check Out McKittrick Farm': 'mission-check-out-mckittrick-farm',
    'Collect Chemicals for Kyle': 'mission-collect-chemicals-for-kyle',
    'Buddy?': 'mission-buddy-check-on-kyle',
  },
  'yago-street-race-questline': {
    'Join a Street Race': 'mission-join-a-street-race',
    'Bumper to Bumper': 'mission-bumper-to-bumper-mentor-yago',
    'Race Against Yago': 'mission-race-against-yago',
    'Brother to Brother': 'mission-brother-to-brother-back-up-yago',
  },
};
let hubLinks = 0;
for (const [hubId, parts] of Object.entries(hubs)) {
  const hub = read(hubId);
  for (const it of hub.items || []) {
    const hit = Object.entries(parts).find(([name]) => it.name.includes(name));
    if (hit) {
      it.tipId = hit[1];
      hubLinks++;
    }
  }
  write(hub);
  for (const id of Object.values(parts)) relate(hubId, id);
}

// 2. Single-quest pairs that cover different or complementary info: cross-link only.
relate('shirley-secret-questline', 'mission-get-shirleys-rum');
relate('freddie-bunker-hurricanes', 'mission-retest-freddies-defenses');
relate('every-permanent-stat-boost', 'mission-the-final-flush-meet-at-franks-waffles');

// 3. True duplicate: fold the older Final Flush tip into the walkthrough, then remove it.
const oldId = 'final-flush-dr-merle';
const keepId = 'mission-the-final-flush-meet-at-franks-waffles';
if (exists(oldId)) {
  const old = read(oldId);
  const keep = read(keepId);
  const urls = new Set(keep.sources.map((s) => s.url));
  keep.sources.push(...old.sources.filter((s) => !urls.has(s.url)));
  keep.tags = [...new Set([...(keep.tags || []), ...(old.tags || [])])];
  write(keep);
  fs.unlinkSync(file(oldId));
}

// 4. Any checklist row whose name matches a mission walkthrough title gets a Guide link.
const norm = (s) => s.toLowerCase().replace(/[’']/g, '').replace(/\(.*?\)/g, '').replace(/^optional\s*[–-]\s*/, '').replace(/[^a-z0-9]+/g, ' ').trim();
const all = fs.readdirSync(dir).map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
const byTitle = new Map(all.filter((t) => t.id.startsWith('mission-')).map((t) => [norm(t.title), t.id]));
let rowLinks = 0;
for (const t of all) {
  if (t.id.startsWith('mission-') || !t.items) continue;
  let changed = false;
  for (const it of t.items) {
    const id = byTitle.get(norm(it.name));
    if (id && !it.tipId) {
      it.tipId = id;
      changed = true;
      rowLinks++;
    }
  }
  if (changed) write(t);
}
console.log(`hub rows linked: ${hubLinks} · other checklist rows linked: ${rowLinks} · Final Flush merged: ${!exists(oldId)}`);
