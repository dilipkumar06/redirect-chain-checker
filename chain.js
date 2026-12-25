#!/usr/bin/env node
'use strict';

async function trace(url, max = 10) {
  const hops = [];
  const seen = new Set();
  let current = url;
  while (hops.length <= max) {
    const res = await fetch(current, { redirect: 'manual', signal: AbortSignal.timeout(15000) });
    await res.body?.cancel();
    hops.push({ url: current, status: res.status });
    const next = res.headers.get('location');
    if (res.status < 300 || res.status >= 400 || !next) return { hops, problem: null };
    seen.add(current);
    current = new URL(next, current).href;
    if (seen.has(current)) return { hops, problem: 'loop' };
  }
  return { hops, problem: 'too many redirects' };
}

module.exports = { trace };
if (require.main === module) {
  const urls = process.argv.slice(2);
  if (!urls.length) { console.error('Usage: node chain.js <url> [...]'); process.exit(1); }
  (async () => {
    for (const url of urls) {
      try {
        const { hops, problem } = await trace(url);
        hops.forEach((h) => console.log(`${h.status}  ${h.url}`));
        const redirects = hops.length - 1;
        console.log(problem ?? (redirects > 1 ? `chain of ${redirects} redirects` : 'ok'), '\n');
      } catch (e) {
        console.log(`${url}: ${e.message}\n`);
        process.exitCode = 1;
      }
    }
  })();
}
