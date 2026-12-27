// Recompute index.json's updatedAt from the data files themselves, so the catalogue's
// "data updated" stamp reflects the newest real change instead of the last migration.
// Run it after any data edit: node scripts/stamp.mjs
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const stamps = [];
const push = (v) => {
  if (!v) return;
  const t = Date.parse(String(v).length === 10 ? `${v}T00:00:00Z` : v);
  if (!Number.isNaN(t)) stamps.push(t);
};

const index = read('index.json');
push(index.updatedAt);
for (const f of ['jobs.json', 'paths.json', 'checks.json']) {
  if (!fs.existsSync(path.join(root, f))) continue;
  const d = read(f);
  push(d.updatedAt || d.generated);
}
for (const c of index.categories || []) {
  const f = path.join('categories', `${c.key}.json`);
  if (!fs.existsSync(path.join(root, f))) continue;
  for (const e of read(f).entries || []) push(e.verifiedAt);
}

if (!stamps.length) {
  console.error('[stamp] no timestamps found');
  process.exit(1);
}
index.updatedAt = new Date(Math.max(...stamps)).toISOString().replace(/\.\d+Z$/, 'Z');
fs.writeFileSync(path.join(root, 'index.json'), JSON.stringify(index, null, 1) + '\n');
console.log(`[stamp] index.json updatedAt = ${index.updatedAt}`);
