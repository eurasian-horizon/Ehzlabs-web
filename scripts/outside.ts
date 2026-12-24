// Checks what can go wrong without any change to the site: links to other websites
// that stop working, and regulation dates nobody has checked for 90 days.
import { globSync, readFileSync } from 'node:fs';
import { ruleAges } from '../src/content/regulations.ts';

const links = new Map<string, string>();
for (const file of globSync('dist/client/**/*.html').sort()) {
  const html = readFileSync(file, 'utf8');
  for (const [, url] of html.matchAll(/<a [^>]*href="(https?:[^"]+)"/g)) links.set(url!.replaceAll('&amp;', '&'), file);
}
if (globSync('dist/client/index.html').length === 0) throw new Error('Run `npm run build` first.');

let problems = 0;
await Promise.all(
  [...links].map(async ([url, file]) => {
    const result = await fetch(url, { signal: AbortSignal.timeout(20_000), headers: { 'User-Agent': 'link-check' } }).then(
      (response) => (response.ok ? 'ok' : `status ${response.status}`),
      (error: Error) => error.message,
    );
    // Some photo sites refuse every automated visit. That says nothing about the page, so a person has to look.
    const refused = result === 'status 403' && !new URL(url).hostname.endsWith('.europa.eu');
    if (result !== 'ok' && !refused) problems += 1;
    console.log(`${refused ? 'check by hand (refuses automated visits)' : result}: ${url} (first seen in ${file})`);
  }),
);

const rules = readFileSync('src/data/rules.yaml', 'utf8');
for (const { rule, age, stale } of ruleAges(rules)) {
  if (stale) problems += 1;
  console.log(`${stale ? 'CHECK AGAIN' : 'ok'}: date checked ${age} days ago: ${rule}`);
}
if (problems > 0) process.exitCode = 1;
