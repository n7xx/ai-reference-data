// Normalises every entry to schema v2. It never invents a value: where the data does not
// state something, the entry carries an explicit state so the page can say so.
import fs from 'node:fs';
import path from 'node:path';

const DIR = path.join(process.cwd(), 'categories');
const report = { schema: 2, entries: 0, installByOsAdded: 0, platformsNotStated: 0, pricingNotStated: 0, markedNotVerified: 0, keptVerified: 0 };

for (const f of fs.readdirSync(DIR)) {
  if (!f.endsWith('.json')) continue;
  const file = path.join(DIR, f);
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const e of data.entries || []) {
    report.entries++;
    e.schema = 2;

    if (!e.install || typeof e.install !== 'object') {
      e.install = { byOs: Array.isArray(e.install) ? [] : [] };
    }
    if (!Array.isArray(e.install.byOs)) e.install.byOs = [];

    if (!Array.isArray(e.platforms) || e.platforms.length === 0) {
      e.platforms = Array.isArray(e.platforms) ? e.platforms : [];
      e.platformsState = 'not-stated';
      report.platformsNotStated++;
    } else if (e.platformsState) {
      delete e.platformsState;
    }

    if (!e.pricing || !e.pricing.model || e.pricing.model === '') {
      e.pricing = { ...(e.pricing || {}) };
      e.pricingState = 'not-stated';
      report.pricingNotStated++;
    } else if (e.pricing.pricingState) {
      delete e.pricing.pricingState;
    }

    const hasSources = Array.isArray(e.sources) && e.sources.length > 0;
    const hasDate = typeof e.verifiedAt === 'string' && /^\d{4}-\d{2}-\d{2}/.test(e.verifiedAt);
    if (!hasSources || !hasDate) {
      e.notVerified = true;
      if (!hasDate) e.verifiedAt = null;
      report.markedNotVerified++;
    } else {
      delete e.notVerified;
      report.keptVerified++;
    }
  }
  fs.writeFileSync(file, JSON.stringify(data, null, 1) + '\n');
}

const idxPath = path.join(process.cwd(), 'index.json');
const idx = JSON.parse(fs.readFileSync(idxPath, 'utf8'));
idx.version = 2;
idx.updatedAt = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
fs.writeFileSync(idxPath, JSON.stringify(idx, null, 1) + '\n');
fs.writeFileSync(path.join(process.cwd(), 'migration-report.json'), JSON.stringify({ ...report, at: idx.updatedAt }, null, 1) + '\n');
console.log(JSON.stringify(report, null, 1));
