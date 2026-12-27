// Record what the catalogue says about prices today, one point per run.
// Nothing is inferred: each point is the entry's own pricing fields at the time of the run,
// plus a hash of the note so a rewrite is visible even when the numbers look the same.
// Run weekly. The site draws a chart once there are three points.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const FILE = path.join(root, 'price-history.json');
const index = JSON.parse(fs.readFileSync(path.join(root, 'index.json'), 'utf8'));

function monthlyUsd(note = '') {
  const m = note.match(/\$\s?([\d,]+(?:\.\d+)?)\s*(?:\/|\s*per\s*)month/i);
  if (!m) return null;
  const n = Number(m[1].replace(/,/g, ''));
  return Number.isFinite(n) ? n : null;
}

const points = {};
for (const c of index.categories || []) {
  const file = path.join(root, 'categories', `${c.key}.json`);
  if (!fs.existsSync(file)) continue;
  for (const e of JSON.parse(fs.readFileSync(file, 'utf8')).entries || []) {
    const note = e.pricing?.note || '';
    points[e.id] = {
      model: e.pricing?.model || '',
      fromUsd: typeof e.pricing?.fromUsd === 'number' ? e.pricing.fromUsd : null,
      monthly: monthlyUsd(note),
      noteHash: crypto.createHash('sha1').update(note).digest('hex').slice(0, 12),
    };
  }
}

const history = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : { schema: 1, note: '', snapshots: [] };
// The site is read from Cairo, so a snapshot is dated in Cairo time, not UTC.
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date());
history.note =
  'نقطة لكل يوم بيتشغل فيه السكربت: السعر اللي الجرد بيقوله في اليوم ده. مش أسعار تاريخية من المزوّد، دي قراءات الجرد. الرسم بيظهر بعد ٣ نقاط.';
history.snapshots = (history.snapshots || []).filter((s) => s.date !== today);
history.snapshots.push({ date: today, points });
history.snapshots.sort((a, b) => a.date.localeCompare(b.date));
history.updatedAt = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
fs.writeFileSync(FILE, JSON.stringify(history, null, 1) + '\n');
console.log(`[price-history] ${history.snapshots.length} snapshots, latest ${today} with ${Object.keys(points).length} entries`);
