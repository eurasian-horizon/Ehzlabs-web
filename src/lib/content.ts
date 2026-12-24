import { getCollection } from 'astro:content';
import type { Offer, OfferType, Project, Proof, Rule } from '../content/schemas.ts';
import { confirmedDeadline, mayPublish } from './rules.ts';
import { checkArticle } from './article-html.ts';
import { known } from './slots.ts';

const nearToFar: OfferType[] = ['product', 'service', 'research'];
const byOrder = (a: { order: number }, b: { order: number }) => a.order - b.order;
const byReadiness = (a: Offer, b: Offer) =>
  nearToFar.indexOf(a.type) - nearToFar.indexOf(b.type) || byOrder(a, b);

/** Leaves out optional facts and list items that are still [missing]. */
function withoutGaps<T extends object>(entry: T, optional: (keyof T)[], lists: (keyof T)[] = []): T {
  const clean = { ...entry };
  for (const key of optional) if (typeof clean[key] === 'string' && !known(clean[key])) delete clean[key];
  for (const key of lists) {
    const items: unknown = clean[key];
    if (Array.isArray(items)) Object.assign(clean, { [key]: items.filter((item) => typeof item !== 'string' || known(item)) });
  }
  return clean;
}
const publishedOffer = (offer: Offer): Offer => ({
  ...withoutGaps<Offer & Record<string, unknown>>(
    offer,
    ['version', 'hosting', 'priceFrom', 'interfaces', 'length', 'team'],
    ['does', 'doesNot'],
  ),
  name: known(offer.name) ?? offer.shortName ?? offer.name,
});
const publishedProject = (project: Project): Project => ({
  ...withoutGaps(project, ['funder', 'grantNumber', 'fundingNote'], ['didNotWork']),
  partners: project.partners.filter(({ name }) => known(name)).map((partner) => withoutGaps(partner, ['country', 'role'])),
  outputs: project.outputs.filter(({ title }) => known(title)).map((output) => withoutGaps(output, ['date'])),
});

/** Sorted by how close each offer is to use. */
export async function getOffers(type?: OfferType): Promise<Offer[]> {
  const offers = (await getCollection('offers')).map((entry) => publishedOffer(entry.data));
  return offers.filter((offer) => !type || offer.type === type).sort(byReadiness);
}

/** What menus list. A planned product stays out, because a menu has no room to say so. */
export async function getMenuOffers(type: 'product' | 'service'): Promise<Offer[]> {
  return (await getOffers(type)).filter((offer) => offer.readiness !== 'planned');
}

/** The offers of one type, with that type's own fields. */
export async function getOffersOf<T extends OfferType>(type: T) {
  return (await getOffers(type)) as Extract<Offer, { type: T }>[];
}

/** Fails the build when a page links to an offer that does not exist. */
export async function getOffer(slug: string): Promise<Offer> {
  const offer = (await getOffers()).find((candidate) => candidate.slug === slug);
  if (!offer) throw new Error(`No offer has the slug "${slug}". Check src/content/offers.`);
  return offer;
}

export async function getProjects(): Promise<Project[]> {
  const projects = (await getCollection('projects')).map((entry) => publishedProject(entry.data)).sort(byOrder);
  for (const project of projects) {
    const offer = await getOffer(project.offer);
    if (offer.type !== 'research')
      throw new Error(`Project "${project.slug}" points to "${offer.slug}", which is not research.`);
  }
  return projects;
}

/** The only way pages should read proof: entries without permission never leave this function. */
export async function getProofs(offerSlug: string): Promise<Proof[]> {
  const proofs = (await getCollection('proofs')).map((entry) => entry.data);
  return proofs.filter((proof) => proof.offer === offerSlug && mayPublish(proof));
}

/** Dated rules, earliest first. Unverified rules (published: false) never leave this function. */
export async function getRules(offerSlug?: string): Promise<(Rule & { id: string })[]> {
  const rules = (await getCollection('rules')).map(({ id, data }) => ({ id, ...data }));
  return rules
    .filter((rule) => rule.published && (!offerSlug || rule.offers.includes(offerSlug)))
    .sort((a, b) => sortKey(a.date).localeCompare(sortKey(b.date)));
}
const sortKey = (date: string) => {
  const quarter = /Q([1-4])/.exec(date)?.[1];
  return date.length === 10 ? date : `${date.slice(-4)}-${quarter ? `0${Number(quarter) * 3 - 2}`.slice(-2) : '99'}`;
};

/** The next fixed deadlines, counted from the day the site is built. Plans are not deadlines. */
export async function getDeadlines(count: number, today = new Date().toISOString().slice(0, 10)) {
  return (await getRules()).filter((rule) => confirmedDeadline(rule) && rule.date >= today).slice(0, count);
}

export async function getRule(id: string): Promise<Rule | undefined> {
  const entry = (await getCollection('rules')).find((candidate) => candidate.id === id);
  if (!entry) throw new Error(`No rule has the id "${id}". Check src/data/rules.yaml.`);
  return confirmedDeadline(entry.data);
}

/** Newest first. Stops the build when an article contains code or loads something from outside. */
export async function getInsights() {
  const insights = await getCollection('insights');
  for (const { id, rendered } of insights) checkArticle(rendered?.html ?? '', id);
  return insights.sort(
    (a, b) => b.data.publishedOn.getTime() - a.data.publishedOn.getTime(),
  );
}
