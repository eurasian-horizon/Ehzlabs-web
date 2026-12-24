// Pure rules about what may be shown. Kept free of Astro imports so the unit
// tests can load them directly.
import type { Offer, OfferType, Proof, Rule } from '../content/schemas.ts';

export type Tone = 'night' | 'dusk' | 'far';

/** Colour of the readiness marker: darkest is ready, palest is research. */
export const toneOf: Record<OfferType, Tone> = {
  product: 'night',
  service: 'dusk',
  research: 'far',
};

/** Products and services have a page each. A research topic is a part of the research page. */
export const offerPath = ({ type, slug }: Pick<Offer, 'type' | 'slug'>): string =>
  type === 'research' ? `/research#${slug}` : `/${type}s/${slug}`;

/** The only offers a visitor can buy today. Research never qualifies. */
export const canBuy = (offer: Pick<Offer, 'type' | 'readiness'>): boolean =>
  offer.type === 'product' && offer.readiness === 'available';

/** Proof renders only with the customer's written permission. */
export const mayPublish = (proof: Pick<Proof, 'permissionToPublish'>): boolean =>
  proof.permissionToPublish === true;

/** A plan is not a deadline, even when it names a day. */
export const confirmedDeadline = (rule: Rule) =>
  rule.published && !rule.planned && /^\d{4}-\d{2}-\d{2}$/.test(rule.date) ? rule : undefined;
