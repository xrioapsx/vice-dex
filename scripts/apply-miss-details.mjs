// Copies scripts/data/miss-details.json into each missable tip as `miss`, and cross-links
// short missable tips to the mission walkthrough that contains them. Safe to re-run.
// Usage: node scripts/apply-miss-details.mjs
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dir = path.join(root, 'src/data/tips');
const file = (id) => path.join(dir, `${id}.json`);
const read = (id) => JSON.parse(fs.readFileSync(file(id), 'utf8'));
const write = (t) => fs.writeFileSync(file(t.id), JSON.stringify(t, null, 2) + '\n');

const details = JSON.parse(fs.readFileSync(path.join(root, 'scripts/data/miss-details.json'), 'utf8'));
for (const [id, miss] of Object.entries(details)) {
  const t = read(id);
  t.miss = miss;
  write(t);
}

const relate = (a, b) => {
  for (const [x, y] of [[a, b], [b, a]]) {
    const t = read(x);
    t.related = [...new Set([...(t.related || []), y])];
    write(t);
  }
};
relate('donnie-hl-revolver', 'mission-don-gone-head-to-donnies-trailer');
relate('monty-1992-gold-pistol', 'mission-the-missing-link-meet-andrea');
relate('pay-your-rent-lucia-necklace', 'mission-behind-on-payments');
console.log(`miss details applied to ${Object.keys(details).length} tips`);
