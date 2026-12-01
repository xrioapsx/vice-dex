// After mission walkthrough tips exist:
// 1. attaches each mission's YouTube video (research/raw/mission-videos.json) and credits it
// 2. links rows in the chapter checklist tips (story-chapter-N-missions) to the matching walkthrough
// Usage: node scripts/link-missions.mjs
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dir = path.join(root, 'src/data/tips');
const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
const write = (t) => fs.writeFileSync(path.join(dir, `${t.id}.json`), JSON.stringify(t, null, 2) + '\n');
const norm = (s) => s.toLowerCase().replace(/[’']/g, '').replace(/\(.*?\)/g, '').replace(/^optional\s*[–-]\s*/, '').replace(/[^a-z0-9]+/g, ' ').trim();

const videosFile = path.join(root, 'research/raw/mission-videos.json');
const videos = fs.existsSync(videosFile) ? JSON.parse(fs.readFileSync(videosFile, 'utf8')).videos : [];
const bySlug = new Map(videos.map((v) => [v.missionSlug, v]));

const missions = fs.readdirSync(dir).filter((f) => f.startsWith('mission-')).map(read);
let withVideo = 0;
for (const t of missions) {
  const slug = `gta-6-${t.id.replace(/^mission-/, '')}-walkthrough`;
  const v = bySlug.get(slug);
  if (v) {
    t.video = { id: v.id };
    t.sources = t.sources.filter((s) => s.platform !== 'youtube');
    t.sources.push({ creator: v.channel, title: v.title, url: v.url, platform: 'youtube', ...(v.publishDate ? { published: v.publishDate.slice(0, 10) } : {}) });
    withVideo++;
  }
  write(t);
}

let linked = 0;
let rows = 0;
for (const f of fs.readdirSync(dir).filter((f) => /^story-chapter-\d+-missions\.json$/.test(f))) {
  const t = read(f);
  for (const it of t.items || []) {
    rows++;
    const m = missions.find((x) => (x.chapter === t.chapter || (t.chapter === 1 && x.chapter === 0)) && norm(x.title) === norm(it.name));
    if (m) {
      it.tipId = m.id;
      linked++;
    }
  }
  write(t);
}
console.log(`${missions.length} missions · ${withVideo} with video · ${linked}/${rows} checklist rows linked`);
