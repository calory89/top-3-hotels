// T36.25: which cities appear in which data guide (EN pages of the local server on :8787) -> src/generated/guides36.json
// Run after a build, then build again so city pages link to their guides.
import fs from 'fs';
const idx = await (await fetch('http://localhost:8787/data-guides')).text();
const links = [...new Set([...idx.matchAll(/href="\/data-guides\/([a-z0-9-]+)"/g)].map((m) => m[1]))];
const out = {};
for (const s of links) {
  const h = await (await fetch('http://localhost:8787/data-guides/' + s)).text();
  const tb = h.split('<div class="prose">')[1]?.split('id="sources"')[0] ?? '';
  for (const m of tb.matchAll(/<td data-v="[^"]*"><a href="\/([a-z0-9-]+)">/g)) (out[m[1]] ??= []).includes(s) || out[m[1]].push(s);
  for (const m of tb.matchAll(/<li><a href="\/([a-z0-9-]+)">/g)) (out[m[1]] ??= []).includes(s) || out[m[1]].push(s);
}
fs.writeFileSync(new URL('../../src/generated/guides36.json', import.meta.url), JSON.stringify(out));
console.log('guides', links.length, 'cities', Object.keys(out).length);
