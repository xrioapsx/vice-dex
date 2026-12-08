// Builds src/data/map.json from research/raw/tracker-all.json (every pin on tracker.gg's GTA VI map).
// Pin spots, names and plain facts (codes, payouts, card sets) come from tracker.gg and are credited
// on the map page. Their written notes and photos are not copied.
// Pins that match a checklist row share that row's tick (same key as the Checklist uses).
import fs from 'fs';

// Same picture maths as the map page: the 4096px source image spans ±40,700 game units,
// and public/img/map/*.webp are cropped from it at (1100, 720).
const SPAN = 81400, HALF = 40700, SIZE = 4096, CROP_X = 1100, CROP_Y = 720;

const { cats, places, out } = JSON.parse(fs.readFileSync('research/raw/tracker-all.json', 'utf8'));
const tip = (id) => JSON.parse(fs.readFileSync(`src/data/tips/${id}.json`, 'utf8'));
const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const pretty = (a) =>
  a.replace(/^(neighborhood|city-town|county|rural)-/, '').replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()).replace(/\bVcia\b/, 'VCIA');

// Checklist lists a pin type can tick off. Rows are matched by words, each row used once.
const LISTS = {
  'luxury-watch': ['luxury-watches-34'],
  sculpture: ['waink-all-108'],
  landmark: ['waink-all-108'],
  curiosity: ['waink-all-108'],
  mural: ['waink-all-108'],
  'collectible-card': ['liberty-city-wrath-cards-24', 'jack-of-hearts-dancers-cards-36', 'hamlet-collectible-cards-15'],
};
const words = (s) =>
  s.toLowerCase().replace(/[’']s\b/g, '').replace(/[’']/g, '').replace(/centre/g, 'center').replace(/\bdracy\b/g, 'dravy').replace(/statue/g, 'status').replace(/^b&g /, '')
    .split(/[^a-z0-9$]+/).filter(Boolean);
const rowsFor = {};
for (const ids of Object.values(LISTS)) for (const id of ids) {
  if (rowsFor[id]) continue;
  const t = tip(id);
  rowsFor[id] = t.items.map((it, i) => {
    // A row that points at "tip#n" shares that tick, like rowKey() in src/lib/progress.ts
    const key = it.tipId?.includes('#') ? it.tipId : `${id}#${i}`;
    // Card rows like "Liberty City Wrath #8 - Christian Yee (Red)": drop the set name and number
    const name = it.name.replace(/\(([^)]*)\)/g, ' $1 ').replace(/^.*#-?\d+\s*-?\s*/, '');
    return { id, key, w: words(name), used: false };
  });
}
function link(cat, name, set, gx, gz) {
  const pw = words(name + (set ? '' : ''));
  for (const id of LISTS[cat] ?? []) {
    if (cat === 'collectible-card' && id !== 'hamlet-collectible-cards-15') {
      const t = tip(id);
      if (!t.title.toLowerCase().includes(set.toLowerCase().split(' ').slice(-1)[0])) continue;
    }
    // Hamlet list mixes sets: its rows keep their set name, so check it
    let best = null, extra = Infinity;
    for (const r of rowsFor[id]) {
      if (r.used) continue;
      if (id === 'hamlet-collectible-cards-15') {
        // Every card on this list is found in Hamlet (about 2,800, -9,900 in game units)
        if (Math.hypot(gx - 2800, gz + 9900) > 2500) continue;
        const row = tip(id).items[rowsFor[id].indexOf(r)].name.toLowerCase();
        // Same set? Compare the first two words of the set name ("The" ignored), e.g. "Right Wing"
        const sw = words(set).filter((x) => x !== 'the').slice(0, 2);
        const rw = words(row).filter((x) => x !== 'the');
        if (!sw.every((x, k) => rw[k] === x)) continue;
      }
      const [a, b] = r.w.length <= pw.length ? [r.w, pw] : [pw, r.w];
      // One-word names (e.g. "Nicole") only match inside an already-checked card set
      if (!a.every((x) => b.includes(x)) || (a.length < Math.min(2, b.length) && cat !== 'collectible-card')) continue;
      if (b.length - a.length < extra) { best = r; extra = b.length - a.length; }
    }
    if (best) { best.used = true; return best; }
  }
  return null;
}

const FACTS = ['set', 'code', 'codes', 'noCode', 'takeValue', 'potentialTake', 'safes', 'security', 'buyIn', 'laps', 'maxPayout', 'raceNumber', 'racers', 'raceType', 'rental', 'parTime', 'timeToBeat', 'medalBronze', 'medalSilver', 'medalGold', 'reward', 'availability'];
// Not kept: 'challenge' (their written how-to), 'safes'/'item' (internal ids).
const markers = [];
const keys = new Set();
let linked = 0;
for (const [ci, rawName, x, z, pi, facts = {}] of out) {
  let c = cats[ci];
  if (c === 'collectible-card') c = `card:${slug(facts.set || 'other')}`;
  const name = rawName.trim();
  const m = { c, n: name, x: +((x + HALF) / SPAN * SIZE - CROP_X).toFixed(1), y: +((HALF - z) / SPAN * SIZE - CROP_Y).toFixed(1) };
  if (pi >= 0) m.a = pretty(places[pi]);
  const f = {};
  for (const k of FACTS) if (facts[k] != null && k !== 'set') f[k] = facts[k];
  if (typeof f.codes === 'string') try { f.codes = JSON.parse(f.codes).join(' / '); } catch { /* keep as text */ }
  if (Object.keys(f).length) m.f = f;
  const row = name && link(cats[ci], name, facts.set || '', x, z);
  if (row) { m.k = row.key; m.t = row.id; linked++; }
  else {
    // Keyed by name and game position, so a tick stays on its spot even when pins are added later
    const base = `map:${c}:${slug(name) || 'spot'}@${x},${z}`;
    let k = base;
    for (let n = 2; keys.has(k); n++) k = `${base}-${n}`;
    m.k = k;
  }
  keys.add(m.k);
  markers.push(m);
}
if (markers.length !== out.length) throw new Error('lost pins');
const dupKeys = markers.length - new Set(markers.map((m) => m.k)).size;
markers.sort((a, b) => a.c.localeCompare(b.c) || a.n.localeCompare(b.n));
fs.writeFileSync('src/data/map.json', JSON.stringify(markers));
// Report rows nobody matched, so gaps are visible
for (const [id, rows] of Object.entries(rowsFor)) {
  const miss = rows.filter((r) => !r.used).length;
  if (miss) console.log(`  ${id}: ${miss} of ${rows.length} rows have no pin`);
}
console.log(`${markers.length} pins · ${new Set(markers.map((m) => m.c)).size} types · ${linked} tick with the Checklist · shared keys: ${dupKeys}`);
