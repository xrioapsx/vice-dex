// Saves PowerPyx's GTA 6 mission walkthrough pages as plain-text research notes.
// Usage: node scripts/fetch-powerpyx.mjs
// Output: research/web/powerpyx/index.json (chapter + order of each mission) and <slug>.txt per mission.
// Notes are for writing our own summaries; never publish them as-is.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = path.join(root, 'research/web/powerpyx');
fs.mkdirSync(out, { recursive: true });
const UA = { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36' };
const INDEX = 'https://www.powerpyx.com/gta-6-full-walkthrough-all-missions/';

const decode = (s) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ');
const strip = (s) => decode(s.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();

function articleText(html) {
  const body = (html.match(/<div class="entry-content[^"]*">([\s\S]*?)<\/article>/) || [, html])[1]
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>/g, '');
  const lines = [];
  for (const m of body.matchAll(/<(h[1-4]|p|li)[^>]*>([\s\S]*?)<\/\1>/g)) {
    const t = strip(m[2]);
    if (!t || /^(Advertisement|Share this|Related)/i.test(t)) continue;
    lines.push(m[1].startsWith('h') ? `\n## ${t}` : m[1] === 'li' ? `- ${t}` : t);
  }
  return lines.join('\n').trim();
}

const indexHtml = await (await fetch(INDEX, { headers: UA })).text();
const missions = [];
let chapter = null;
let section = null;
let order = 0;
for (const m of indexHtml.matchAll(/<h[2-4][^>]*>([\s\S]*?)<\/h[2-4]>|<a [^>]*href="(https:\/\/www\.powerpyx\.com\/(gta-6-[a-z0-9-]*walkthrough)\/)"[^>]*>([\s\S]*?)<\/a>/g)) {
  if (m[1]) {
    const h = strip(m[1]);
    const c = h.match(/^Chapter (\d+)/i);
    if (c) [chapter, section] = [Number(c[1]), 'story'];
    else if (/^Prologue/i.test(h)) [chapter, section] = [0, 'story'];
    // Side quests are listed after Chapter 5; they are not Chapter 5 missions.
    else if (/Strangers/i.test(h)) [chapter, section] = [null, 'strangers-and-freaks'];
    else section = null; // footer / sidebar headings: stop collecting
    continue;
  }
  if (!section || missions.some((x) => x.slug === m[3])) continue;
  const label = strip(m[4]);
  missions.push(
    section === 'story'
      ? { slug: m[3], url: m[2], label, chapter, order: ++order, optional: /^Optional/i.test(label) }
      : { slug: m[3], url: m[2], label, chapter: null, section },
  );
}
fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify(missions, null, 2));
console.log(`${missions.length} missions in index`);

let saved = 0;
for (const ms of missions) {
  const file = path.join(out, `${ms.slug}.txt`);
  if (fs.existsSync(file)) continue;
  try {
    const res = await fetch(ms.url, { headers: UA });
    if (!res.ok) throw new Error(String(res.status));
    const html = await res.text();
    const title = strip((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [, ms.label])[1]);
    fs.writeFileSync(file, `URL: ${ms.url}\nTITLE: ${title}\nCHAPTER: ${ms.chapter}\nORDER: ${ms.order}\n\n${articleText(html)}\n`);
    saved++;
  } catch (e) {
    console.error(`skip ${ms.slug}: ${e.message}`);
  }
  await new Promise((r) => setTimeout(r, 700));
}
console.log(`saved ${saved} new pages`);
