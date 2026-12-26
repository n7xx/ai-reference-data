#!/usr/bin/env node
// Does the package an install command names actually exist in its registry?
// Nothing is ever executed: this only asks npm, PyPI, Homebrew or crates.io whether
// the name resolves. Commands that are not package installs (curl | sh, apt, docker)
// are recorded as not checkable rather than guessed at.
//
//   node scripts/check-installs.mjs [--limit 20]
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const TIMEOUT_MS = 12000;
const CONCURRENCY = Number(process.env.CHECKS_CONCURRENCY || 6);
const UA = '4Agents-registry-check/1 (+https://web-book-site.vercel.app/about/)';
const argv = process.argv.slice(2);
const limitArg = argv.indexOf('--limit');
const limit = limitArg === -1 ? null : Number(argv[limitArg + 1]);

const PATTERNS = [
  { registry: 'npm', re: /\bnpm\s+(?:i|install)\s+(?:-g|--global)\s+(@?[\w./-]+)/ },
  { registry: 'npm', re: /\bnpx\s+(?:-y\s+)?(@?[\w./-]+)/ },
  { registry: 'pypi', re: /\bpip3?\s+install\s+(?:--user\s+|-U\s+)?([\w.-]+)/ },
  { registry: 'pypi', re: /\bpipx\s+install\s+([\w.-]+)/ },
  { registry: 'pypi', re: /\buv\s+tool\s+install\s+([\w.-]+)/ },
  { registry: 'brew', re: /\bbrew\s+install\s+(?:--cask\s+)?([\w./-]+)/ },
  { registry: 'cargo', re: /\bcargo\s+install\s+([\w.-]+)/ },
  { registry: 'go', re: /\bgo\s+install\s+([\w./-]+?)(?:@[\w.]+)?$/ },
];

function parse(cmd) {
  for (const p of PATTERNS) {
    const m = cmd.match(p.re);
    if (m) {
      let name = m[1].replace(/[.,;]$/, '');
      if (p.registry === 'brew') name = name.split('/').pop();
      return { registry: p.registry, package: name };
    }
  }
  return null;
}

function urlFor({ registry, package: name }) {
  switch (registry) {
    case 'npm': return `https://registry.npmjs.org/${encodeURIComponent(name).replace('%40', '@')}`;
    case 'pypi': return `https://pypi.org/pypi/${encodeURIComponent(name)}/json`;
    case 'brew': return `https://formulae.brew.sh/api/cask/${encodeURIComponent(name)}.json`;
    case 'cargo': return `https://crates.io/api/v1/crates/${encodeURIComponent(name)}`;
    case 'go': return `https://proxy.golang.org/${name.replace(/^[^/]+\//, (m) => m)}/@v/list`;
    default: return null;
  }
}

async function existsAt(spec) {
  // Homebrew: casks and formulae live at different endpoints, and a tapped name
  // (owner/tap/thing) resolves by its last segment. Try both before saying missing.
  if (spec.registry === 'brew') {
    const tries = [
      `https://formulae.brew.sh/api/cask/${encodeURIComponent(spec.package)}.json`,
      `https://formulae.brew.sh/api/formula/${encodeURIComponent(spec.package)}.json`,
    ];
    for (const url of tries) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
      try {
        const res = await fetch(url, { signal: ctrl.signal, headers: { 'user-agent': UA } });
        if (res.status === 200) return { exists: true, url };
      } catch {} finally { clearTimeout(timer); }
    }
    return { exists: false, note: 'not found as cask or formula' };
  }
  const url = urlFor(spec);
  if (!url) return { exists: null, note: 'no registry url' };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { 'user-agent': UA } });
    if (res.status === 200) return { exists: true, url };
    if (res.status === 404) return { exists: false, url };
    return { exists: null, url, note: `registry answered ${res.status}` };
  } catch (err) {
    return { exists: null, url, note: String(err.name === 'AbortError' ? 'timeout' : err.message).slice(0, 80) };
  } finally {
    clearTimeout(timer);
  }
}

async function pool(items, worker, size) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, async () => {
    while (true) {
      const i = next++;
      if (i >= items.length) return;
      out[i] = await worker(items[i]);
    }
  }));
  return out;
}

const dir = path.join(root, 'categories');
const files = (await readdir(dir)).filter((f) => f.endsWith('.json')).sort();
const commands = [];
for (const f of files) {
  const data = JSON.parse(await readFile(path.join(dir, f), 'utf8'));
  for (const e of data.entries || []) {
    for (const os of e.install?.byOs || []) {
      for (const c of os.commands || []) {
        if (c && typeof c.command === 'string') commands.push({ id: e.id, os: os.os, command: c.command });
      }
    }
  }
}
let picked = commands;
if (limit) picked = picked.slice(0, limit);
const today = new Date().toISOString().slice(0, 10);

const results = await pool(picked, async (c) => {
  const spec = parse(c.command);
  if (!spec) return { ...c, registry: null, package: null, exists: null, note: 'not a package install', checkedAt: today };
  // A third-party tap lives in its own repo, not in the public catalogue, so a miss
  // there says nothing. Record it as unchecked rather than missing.
  if (spec.registry === 'brew' && /\/tap\//.test(c.command)) {
    return { ...c, registry: spec.registry, package: spec.package, exists: null, note: 'third-party tap, not checked', checkedAt: today };
  }
  const r = await existsAt(spec);
  return { ...c, registry: spec.registry, package: spec.package, checkedAt: today, ...r };
}, CONCURRENCY);

const byEntry = {};
for (const r of results) {
  byEntry[r.id] = byEntry[r.id] || [];
  byEntry[r.id].push(r);
}
const totals = { commands: results.length, exists: 0, missing: 0, unchecked: 0 };
for (const r of results) {
  if (r.exists === true) totals.exists += 1;
  else if (r.exists === false) totals.missing += 1;
  else totals.unchecked += 1;
}

await writeFile(path.join(root, 'installs.json'), JSON.stringify({
  schema: 1,
  note: 'Registry existence only. No command was executed. missing means the name did not resolve, not that the install is wrong.',
  generated: new Date().toISOString(),
  totals,
  entries: byEntry,
}, null, 1) + '\n');
console.log('checked', totals);
