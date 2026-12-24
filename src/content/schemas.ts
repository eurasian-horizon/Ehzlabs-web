import { z } from 'astro/zod';
import { photoNames } from '../data/photos.ts';
import { checkClaims } from '../lib/claims.ts';

/** A missing fact, written in visible square brackets: "[Price from]". */
const slot = z.string().regex(/^\[[^\]]+\]$/, 'Write a missing fact in square brackets');
const text = z.string().trim().min(1);
/** A link visitors can follow. Refuses "javascript:" and unencrypted addresses. */
const webAddress = z.url({ protocol: /^https$/, hostname: z.regexes.domain, error: 'Use a full https:// address' });
/** YAML turns an unquoted 2026-12-24 into a Date. Accept both and keep the text form. */
const fromYamlDate = (value: unknown) =>
  value instanceof Date ? value.toISOString().slice(0, 10) : value;
const isoDate = z.preprocess(fromYamlDate, z.iso.date());
const dateOrSlot = z.preprocess(fromYamlDate, z.union([z.iso.date(), slot]));
const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use lowercase words joined by hyphens');

export const capabilities = ['dpp', 'digital-twin', 'blockchain', 'ai', 'security', 'privacy'] as const;

const offerBase = {
  slug,
  name: text,
  /** Shorter wording for menus. Also stands in while the name is a [missing fact]. */
  shortName: text.optional(),
  capabilities: z.array(z.enum(capabilities)).min(1),
  summary: text.max(140, 'Keep the summary to 140 characters'),
  doesNot: z.array(text).min(1, 'Say at least one thing the offer does not do'),
  /** A photograph from src/data/photos.ts. */
  photo: z.enum(photoNames).optional(),
  /** Link to a certificate or report. Needed before the words "certified" or "compliant with". */
  evidence: webAddress.optional(),
  /** Position in lists of its type, lowest first. */
  order: z.number().int().default(100),
  reviewedOn: dateOrSlot,
  reviewedBy: text,
};

// readiness follows from type, so an editor moves an offer by changing `type`.
// Writing a readiness that contradicts the type fails the build. Objects are
// strict: a price or version on a research entry fails too.
const step = z.strictObject({ text, deliverable: text });

const product = z.strictObject({
  ...offerBase,
  type: z.literal('product'),
  readiness: z.enum(['available', 'planned']).default('available'),
  does: z.array(text).min(1, 'Say at least one thing the product does'),
  interfaces: text.optional(),
  /** The working example shown on the product page. */
  demo: z.enum(['passport', 'twin']).optional(),
  priceFrom: text.optional(),
  hosting: text.optional(),
  version: text.optional(),
});
const service = z.strictObject({
  ...offerBase,
  type: z.literal('service'),
  readiness: z.literal('built-with-you').default('built-with-you'),
  length: text.optional(),
  team: text.optional(),
  steps: z.strictObject({ frame: step, prove: step, build: step, handOver: step }),
  priceFrom: text.optional(),
  hosting: text.optional(),
});
const research = z.strictObject({
  ...offerBase,
  type: z.literal('research'),
  readiness: z.literal('in-research').default('in-research'),
});

export const offerSchema = z
  .discriminatedUnion('type', [product, service, research])
  .superRefine(checkClaims);

export const projectSchema = z
  .strictObject({
    slug,
    /** Slug of the research offer this project belongs to. */
    offer: slug,
    question: text,
    /** The problem, the method and what would count as a useful answer. */
    method: text,
    dates: z.strictObject({ start: dateOrSlot, end: dateOrSlot }),
    partners: z.array(z.strictObject({ name: text, country: text.optional(), role: text.optional() })),
    noOutsideFunding: z.literal(true).optional(),
    funder: text.optional(),
    grantNumber: text.optional(),
    /** Wording another funder requires. */
    fundingNote: text.optional(),
    /** Only for projects the EU funds. Shows the EU emblem, so never set it otherwise. */
    euFunding: z
      .strictObject({
        /** "funded" for 100% EU funding, "co-funded" for anything less. */
        statement: z.enum(['funded', 'co-funded']),
        /** Copy this from the grant agreement. */
        disclaimer: text,
      })
      .optional(),
    didNotWork: z.array(text),
    outputs: z.array(
      z.strictObject({
        title: text,
        date: dateOrSlot.optional(),
        access: z.enum(['open', 'partners-only']).optional(),
        url: webAddress.optional(),
      }),
    ),
    order: z.number().int().default(100),
  })
  .superRefine(checkClaims)
  .refine((project) => !project.noOutsideFunding ||
    !(project.funder || project.grantNumber || project.fundingNote || project.euFunding), {
    path: ['noOutsideFunding'],
    error: 'Do not combine noOutsideFunding with funding details',
  })
  .refine((project) => !project.grantNumber || project.funder, {
    path: ['funder'],
    error: 'Name the funder for this grant number',
  })
  .refine((project) => !project.euFunding || project.grantNumber, {
    path: ['grantNumber'],
    error: 'An EU-funded project must show its grant number',
  });

const period = z.string().regex(/^(Q[1-4]( to Q[1-4])? )?\d{4}$/);

/**
 * One dated rule. A date that is not final is written as a period, such as
 * "Q3 to Q4 2027", and must be marked planned.
 */
export const ruleSchema = z
  .strictObject({
    rule: text,
    date: z.union([isoDate, period]),
    planned: z.boolean().default(false),
    sourceUrl: z.url({ protocol: /^https$/, hostname: /(^|\.)europa\.eu$/, error: 'Use the official EU source' }),
    sourceName: text,
    checkedOn: isoDate,
    /** False keeps a rule that could not be verified off the site. */
    published: z.boolean(),
    /** Slugs of the offers this rule matters to. */
    offers: z.array(slug),
  })
  .superRefine(checkClaims)
  .refine((rule) => rule.planned || isoDate.safeParse(rule.date).success, {
    path: ['planned'],
    error: 'A rule without an exact date must be marked planned',
  });

export const proofSchema = z.strictObject({
  /** Slug of the offer this result belongs to. */
  offer: slug,
  customer: text,
  result: text,
  method: text,
  date: isoDate,
  permissionToPublish: z.boolean(),
}).superRefine(checkClaims);

// The body is the Markdown text of the file.
export const insightSchema = z.strictObject({
  title: text,
  author: text,
  publishedOn: z.coerce.date(),
  updatedOn: z.coerce.date(),
}).superRefine(checkClaims);

export type Offer = z.infer<typeof offerSchema>;
export type OfferType = Offer['type'];
export type Readiness = Offer['readiness'];
export type Project = z.infer<typeof projectSchema>;
export type Proof = z.infer<typeof proofSchema>;
export type Rule = z.infer<typeof ruleSchema>;
export type Insight = z.infer<typeof insightSchema>;
export type Capability = (typeof capabilities)[number];
