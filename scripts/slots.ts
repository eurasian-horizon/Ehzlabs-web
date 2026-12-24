// Lists every fact still written in [square brackets] and exits with an error
// while there are any, so a launch script can stop on it. Pages leave most gaps
// out, so this reads the source as well as the built pages.
import { globSync, readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { en } from '../src/i18n/en.ts';
import { slotsIn, slotsWithin } from '../src/lib/slots.ts';
import { retention, site } from '../src/site.ts';

let total = 0;
const report = (place: string, found: string[]) => {
  const items = [...new Set(found)];
  if (items.length === 0) return;
  total += items.length;
  console.log(`  ${place}: ${items.join(' ')}`);
};

console.log('Missing in the source');
report('src/site.ts', slotsWithin({ ...site, retention }));
report('src/i18n/en.pages.ts', slotsWithin(en));
for (const file of globSync('src/content/**/*.yaml').sort()) {
  const entry = parse(readFileSync(file, 'utf8')) as Record<string, unknown>;
  const funding = ['funder', 'fundingNote', 'noOutsideFunding'].some((key) => entry[key]);
  report(file, [...slotsWithin(entry), ...(file.includes('/projects/') && !funding ? ['[Funding]'] : [])]);
}

console.log('Visible on built pages');
for (const file of globSync('dist/client/**/*.html').sort()) {
  const path = `/${file.slice('dist/client/'.length).replace(/\/?index\.html$|\.html$/, '')}`;
  report(path, slotsIn(readFileSync(file, 'utf8').replace(/<script[\s\S]*?<\/script>|<[^>]+>/g, '\n')));
}

if (total > 0) {
  console.log(`\nNot ready to launch: ${total} gaps to fill.`);
  process.exitCode = 1;
}
