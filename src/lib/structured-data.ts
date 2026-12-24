import { slotsWithin } from './slots.ts';

// Structured data repeats what a page shows. Items that still contain a
// [missing fact] are left out rather than published to search engines.
export type JsonLd = { '@type': string } & Record<string, unknown>;

/** Escapes "<" so that no content can close the script element. */
export const toScript = (items: JsonLd[]): string =>
  JSON.stringify(items.filter((item) => slotsWithin(item).length === 0).map((item) => ({ '@context': 'https://schema.org', ...item })))
    .replaceAll('<', '\\u003c');

export const breadcrumbs = (site: URL, items: { name: string; path: string }[]): JsonLd => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(({ name, path }, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: new URL(path, site).href,
  })),
});
