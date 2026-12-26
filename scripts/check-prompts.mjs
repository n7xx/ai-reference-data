// Fails when a full-depth entry has no ready prompt in either language, or the two
// languages disagree on the number of prompts. Prompts are written content, not a fact
// about the vendor, so this only checks presence and pairing.
import fs from 'node:fs';
import path from 'node:path';

const DIR = path.join(process.cwd(), 'categories');
const problems = [];
let full = 0, withPrompt = 0;

for (const f of fs.readdirSync(DIR)) {
  if (!f.endsWith('.json')) continue;
  for (const e of JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')).entries || []) {
    if (e.depth !== 'full') continue;
    full++;
    const ar = e.ar?.prompts || [];
    const en = e.en?.prompts || [];
    if (!ar.length && !en.length) { problems.push(`${e.id}: no prompt`); continue; }
    if (ar.length !== en.length) { problems.push(`${e.id}: ar ${ar.length} vs en ${en.length}`); continue; }
    const bad = [...ar, ...en].filter((p) => !p?.title?.trim() || !p?.text?.trim());
    if (bad.length) { problems.push(`${e.id}: empty title or text`); continue; }
    withPrompt++;
  }
}

console.log(`[prompts] ${withPrompt}/${full} full-depth entries have a paired prompt`);
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
