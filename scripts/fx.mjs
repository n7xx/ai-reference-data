// Refresh fx.json from a public rate source. Run it by hand; the site never calls out at
// request time, and the page always prints the rate and the date it was taken.
import fs from 'node:fs';

const OUT = process.env.FX_OUT || 'fx.json';
const res = await fetch('https://open.er-api.com/v6/latest/USD', { cache: 'no-store' });
if (!res.ok) {
  console.error(`[fx] fetch failed: ${res.status}`);
  process.exit(1);
}
const data = await res.json();
const rate = data.rates?.EGP;
if (!rate) {
  console.error('[fx] no EGP rate in the response');
  process.exit(1);
}
const prev = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
const next = {
  ...prev,
  base: 'USD',
  quote: 'EGP',
  rate,
  rateAsOf: new Date((data.time_last_update_unix || 0) * 1000).toISOString().replace(/\.\d+Z$/, 'Z'),
  source: 'https://open.er-api.com/v6/latest/USD',
  provider: 'exchangerate-api.com',
  fetchedAt: new Date().toISOString().replace(/\.\d+Z$/, 'Z'),
};
fs.writeFileSync(OUT, JSON.stringify(next, null, 1) + '\n');
console.log(`[fx] 1 USD = ${rate} EGP, rate as of ${next.rateAsOf}`);
