// Collects public YouTube metadata (title, channel, description, chapters) for research.
// Usage: node scripts/yt-collect.mjs "<search query>" [maxVideos=5] > research/raw/<name>.json
// Output is raw research notes only; tips are rewritten by hand from it.

const UA = { 'User-Agent': 'Mozilla/5.0', 'Accept-Language': 'en' };

async function get(url) {
  const res = await fetch(url, { headers: UA });
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  return res.text();
}

function jsonString(html, key) {
  const m = html.match(new RegExp(`"${key}":"((?:[^"\\\\]|\\\\.)*)"`));
  return m ? JSON.parse(`"${m[1]}"`) : null;
}

function chaptersFrom(description) {
  return (description || '')
    .split('\n')
    .map((l) => l.match(/^\s*((?:\d+:)?\d{1,2}:\d{2})\s*[-–]?\s*(.+)$/))
    .filter(Boolean)
    .map((m) => ({ time: m[1], title: m[2].trim() }));
}

async function video(id) {
  const html = await get(`https://www.youtube.com/watch?v=${id}`);
  const description = jsonString(html, 'shortDescription');
  return {
    id,
    url: `https://www.youtube.com/watch?v=${id}`,
    title: jsonString(html, 'title'),
    channel: jsonString(html, 'ownerChannelName'),
    publishDate: jsonString(html, 'publishDate'),
    description,
    chapters: chaptersFrom(description),
  };
}

const [query, max = '5'] = process.argv.slice(2);
if (!query) {
  console.error('Usage: node scripts/yt-collect.mjs "<query>" [maxVideos]');
  process.exit(1);
}
const search = await get(`https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&hl=en`);
const ids = [...new Set([...search.matchAll(/"videoId":"([\w-]{11})"/g)].map((m) => m[1]))].slice(0, Number(max));
const videos = [];
for (const id of ids) {
  try {
    videos.push(await video(id));
  } catch (e) {
    console.error(`skip ${id}: ${e.message}`);
  }
}
console.log(JSON.stringify({ query, collectedAt: new Date().toISOString(), videos }, null, 2));
