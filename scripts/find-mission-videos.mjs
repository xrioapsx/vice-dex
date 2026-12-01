// For each mission in research/web/powerpyx/index.json, finds a single-mission YouTube walkthrough
// (prefers GTA Series Videos) and saves results to research/raw/mission-videos.json.
// Usage: node scripts/find-mission-videos.mjs [maxChapter]   (e.g. 1 = Prologue + Chapter 1 only)
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const missions = JSON.parse(fs.readFileSync(path.join(root, 'research/web/powerpyx/index.json'), 'utf8'));
const outFile = path.join(root, 'research/raw/mission-videos.json');
const prev = fs.existsSync(outFile) ? JSON.parse(fs.readFileSync(outFile, 'utf8')) : { videos: [] };
const done = new Map(prev.videos.map((v) => [v.missionSlug, v]));
const UA = { 'User-Agent': 'Mozilla/5.0', 'Accept-Language': 'en' };
const maxChapter = process.argv[2] === undefined ? Infinity : Number(process.argv[2]);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// YouTube drops some connections when hit repeatedly, so retry with a growing pause.
async function getText(url) {
  for (let i = 0; i < 4; i++) {
    try {
      const res = await fetch(url, { headers: UA });
      if (res.ok) return await res.text();
    } catch {}
    await sleep(2000 * (i + 1));
  }
  throw new Error('fetch failed after retries');
}

const save = () =>
  fs.writeFileSync(outFile, JSON.stringify({ query: 'per-mission walkthrough videos', collectedAt: new Date().toISOString(), videos: [...done.values()] }, null, 2));

const norm = (s) => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const baseName = (label) => label.replace(/^Optional\s*[–-]\s*/i, '').replace(/\s*\(.*\)\s*$/, '').trim();

function parseResults(html) {
  const m = html.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/);
  if (!m) return [];
  const out = [];
  const walk = (o) => {
    if (!o || typeof o !== 'object') return;
    if (o.videoRenderer) {
      const v = o.videoRenderer;
      out.push({
        id: v.videoId,
        title: v.title?.runs?.map((r) => r.text).join('') ?? '',
        channel: v.ownerText?.runs?.[0]?.text ?? '',
        published: v.publishedTimeText?.simpleText ?? '',
      });
      return;
    }
    for (const k in o) walk(o[k]);
  };
  walk(JSON.parse(m[1]));
  return out;
}

for (const ms of missions) {
  if (done.has(ms.slug) || ms.chapter > maxChapter) continue;
  const name = baseName(ms.label);
  const q = `GTA 6 mission "${name}" walkthrough`;
  try {
    const html = await getText(`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}&hl=en`);
    const results = parseResults(html).filter((r) => norm(r.title).includes(norm(name)) && /gta ?(6|vi)/i.test(r.title));
    const pick = results.find((r) => r.channel === 'GTA Series Videos') || results.find((r) => !/#shorts/i.test(r.title)) || null;
    if (pick) {
      done.set(ms.slug, {
        missionSlug: ms.slug,
        id: pick.id,
        url: `https://www.youtube.com/watch?v=${pick.id}`,
        title: pick.title,
        channel: pick.channel,
        publishDate: null,
        description: null,
        chapters: [],
      });
      console.log(`✓ ${name} → ${pick.channel}`);
      save();
    } else console.log(`· ${name}: no match`);
  } catch (e) {
    console.log(`✗ ${name}: ${e.message}`);
  }
  await sleep(1500);
}

// Fill in publish dates from each video page (needed for source credit).
for (const v of done.values()) {
  if (v.publishDate) continue;
  try {
    const html = await getText(v.url);
    v.publishDate = html.match(/"publishDate":"([^"]+)"/)?.[1] ?? null;
  } catch {}
  await sleep(800);
}
save();
console.log(`${done.size}/${missions.length} missions have a video`);
