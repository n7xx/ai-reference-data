#!/usr/bin/env node
// Weekly link check. It only ever produces candidates for a human to open:
// nothing here changes an entry's status, verdict or dates.
//
//   node scripts/check-links.mjs                 full run over every entry
//   node scripts/check-links.mjs --limit 15      first 15 entries (smoke test)
//   node scripts/check-links.mjs --ids claude,codex
//
// Output: checks.json next to index.json.
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const UA = '4Agents-link-check/1 (+https://web-book-site.vercel.app/about/)';
const TIMEOUT_MS = 15000;
const CONCURRENCY = Number(process.env.CHECKS_CONCURRENCY || 6);

const argv = process.argv.slice(2);
const arg = (name) => {
  const i = argv.indexOf(`--${name}`);
  return i === -1 ? null : argv[i + 1];
};

const limit = arg('limit') ? Number(arg('limit')) : null;
const ids = arg('ids') ? arg('ids').split(',').map((s) => s.trim()).filter(Boolean) : null;

async function loadEntries() {
  const dir = path.join(root, 'categories');
  const files = (await readdir(dir)).filter((f) => f.endsWith('.json')).sort();
  const out = [];
  for (const f of files) {
    const data = JSON.parse(await readFile(path.join(dir, f), 'utf8'));
    for (const e of data.entries || []) out.push(e);
  }
  return out;
}

function urlsOf(entry) {
  const l = entry.links || {};
  return [
    ['site', l.site],
    ['docs', l.docs],
    ['github', l.github],
  ].filter(([, u]) => typeof u === 'string' && /^https?:\/\//.test(u));
}

// The verdict is a routing label for a reviewer, never a conclusion about the tool.
function verdictOf(status, finalUrl, askedUrl) {
  if (status === null) return 'error';           // network failure, DNS, timeout
  if (status >= 200 && status < 300) {
    try {
      const a = new URL(askedUrl);
      const b = new URL(finalUrl);
      const strip = (h) => h.replace(/^www\./, '');
      if (strip(a.hostname) !== strip(b.hostname)) return 'moved';
    } catch {}
    return 'ok';
  }
  if (status === 404 || status === 410) return 'gone';
  if (status === 401 || status === 403 || status === 429) return 'blocked';
  if (status >= 300 && status < 400) return 'moved';
  if (status >= 500) return 'error';
  return 'other';
}

async function checkOne(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: ctrl.signal,
      headers: { 'user-agent': UA, accept: 'text/html,application/xhtml+xml,*/*;q=0.8' },
    });
    const finalUrl = res.url || url;
    return { status: res.status, finalUrl, verdict: verdictOf(res.status, finalUrl, url) };
  } catch (err) {
    return { status: null, finalUrl: null, verdict: 'error', note: String(err && err.name === 'AbortError' ? 'timeout' : err.message || err).slice(0, 120) };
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
      out[i] = await worker(items[i], i);
    }
  }));
  return out;
}

const all = await loadEntries();
let picked = all;
if (ids) picked = all.filter((e) => ids.includes(e.id));
if (limit) picked = picked.slice(0, limit);

const today = new Date().toISOString().slice(0, 10);
const startedAt = new Date().toISOString();

const jobs = [];
for (const entry of picked) {
  for (const [kind, url] of urlsOf(entry)) jobs.push({ entry, kind, url });
}

console.log(`checking ${jobs.length} urls across ${picked.length} entries`);

const results = await pool(jobs, async ({ entry, kind, url }) => {
  const r = await checkOne(url);
  return { id: entry.id, category: entry.category, kind, url, checkedAt: today, ...r };
}, CONCURRENCY);

const entries = {};
const totals = { urls: 0, ok: 0, moved: 0, gone: 0, blocked: 0, error: 0, other: 0 };
for (const r of results) {
  totals.urls += 1;
  totals[r.verdict] = (totals[r.verdict] || 0) + 1;
  entries[r.id] = entries[r.id] || { category: r.category, links: {} };
  entries[r.id].links[r.kind] = {
    url: r.url,
    status: r.status,
    finalUrl: r.finalUrl,
    verdict: r.verdict,
    checkedAt: r.checkedAt,
    ...(r.note ? { note: r.note } : {}),
  };
}

const out = {
  schema: 1,
  note: 'A link check routes attention. gone and moved are candidates to open by hand, not verdicts about the tool.',
  startedAt,
  generated: new Date().toISOString(),
  scope: { entries: picked.length, allEntries: all.length },
  totals,
  entries,
};

const target = path.join(root, 'checks.json');
await writeFile(target, JSON.stringify(out, null, 1) + '\n');
console.log(`wrote ${target}`, totals);
