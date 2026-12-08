// Checks every tip file: valid JSON, required fields, allowed values, and that every
// source / video comes from a video we actually collected in research/raw (no made-up sources).
// Usage: node scripts/validate-tips.mjs
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const tipsDir = path.join(root, 'src/data/tips');
const rawDir = path.join(root, 'research/raw');

const CATEGORIES = ['story', 'side', 'collectibles', 'missables', 'weapons', 'vehicles', 'watches', 'money', 'activities', 'beginner', 'cheats'];
const REGIONS = ['Vice City', 'Leonida Keys', 'Grassrivers', 'Port Gellhorn', 'Ambrosia', 'Mount Kalaga', 'All regions'];
const REQUIRED = ['id', 'title', 'category', 'summary', 'description', 'steps', 'detail', 'sources', 'dateAdded'];
const TIME = /^(\d+:)?\d{1,2}:\d{2}$/;

const known = new Map(); // video id -> video
for (const f of fs.readdirSync(rawDir).filter((f) => f.endsWith('.json'))) {
  try {
    for (const v of JSON.parse(fs.readFileSync(path.join(rawDir, f), 'utf8')).videos || []) known.set(v.id, v);
  } catch (e) {
    console.warn(`warn: research/raw/${f} unreadable: ${e.message}`);
  }
}
const ytId = (url) => url.match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/)?.[1];

let errors = 0;
const ids = new Set();
const counts = {};
const links = []; // [file, tipId] checked after all ids are known
for (const f of fs.readdirSync(tipsDir).filter((f) => f.endsWith('.json')).sort()) {
  const err = (m) => {
    errors++;
    console.log(`✗ ${f}: ${m}`);
  };
  let t;
  try {
    t = JSON.parse(fs.readFileSync(path.join(tipsDir, f), 'utf8'));
  } catch (e) {
    err(`invalid JSON (${e.message})`);
    continue;
  }
  for (const k of REQUIRED) if (t[k] === undefined || t[k] === '') err(`missing ${k}`);
  if (t.id && `${t.id}.json` !== f) err(`id "${t.id}" does not match filename`);
  if (ids.has(t.id)) err(`duplicate id ${t.id}`);
  ids.add(t.id);
  if (t.missable && !(Array.isArray(t.miss?.what) && t.miss.what.length && t.miss.tip)) err('missable tip needs miss.what[] and miss.tip');
  if (!CATEGORIES.includes(t.category)) err(`bad category "${t.category}"`);
  if (t.region && !REGIONS.includes(t.region)) err(`bad region "${t.region}"`);
  if (!['full', 'video'].includes(t.detail)) err(`bad detail "${t.detail}"`);
  if (t.chapter !== undefined && !Number.isInteger(t.chapter)) err(`chapter must be a number`);
  if (t.order !== undefined && !Number.isInteger(t.order)) err(`order must be a number`);
  if (!Array.isArray(t.steps) || t.steps.length === 0) err('steps must be a non-empty array');
  if (!Array.isArray(t.sources) || t.sources.length === 0) err('needs at least one source');
  for (const s of t.sources || []) {
    if (!s.url || !s.creator || !s.title) err(`source missing url/creator/title`);
    const id = s.platform === 'youtube' ? ytId(s.url || '') : null;
    if (s.platform === 'youtube' && !known.has(id)) err(`source ${s.url} is not in research/raw`);
  }
  if (t.video) {
    if (!known.has(t.video.id)) err(`video ${t.video.id} is not in research/raw`);
    if (t.video.start && !TIME.test(t.video.start)) err(`bad video.start "${t.video.start}"`);
    if (!(t.sources || []).some((s) => ytId(s.url || '') === t.video.id)) err(`video ${t.video.id} is not credited in sources`);
  }
  (t.items || []).forEach((it, i) => {
    if (!it.name) err(`item ${i} has no name`);
    if (it.time && !TIME.test(it.time)) err(`item ${i} bad time "${it.time}"`);
    if (it.time && !t.video) err(`item ${i} has a time but the tip has no video`);
    if (it.tipId) links.push([f, it.tipId.split('#')[0]]);
    for (const img of it.images || []) if (!fs.existsSync(path.join(root, 'public', img))) err(`item ${i} image missing: ${img}`);
  });
  for (const r of t.related || []) links.push([f, r]);
  counts[t.category] = (counts[t.category] || 0) + 1;
}
for (const [f, id] of links) if (!ids.has(id)) {
  errors++;
  console.log(`✗ ${f}: links to missing tip "${id}"`);
}
console.log(`\n${ids.size} tips · ${errors} problem(s)`);
console.log(Object.entries(counts).map(([k, v]) => `${k}: ${v}`).join(' · '));
process.exit(errors ? 1 : 0);
