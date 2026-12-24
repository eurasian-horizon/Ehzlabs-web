import type { z } from 'astro/zod';

const separators = /[\s\p{Dash_Punctuation}\u00ad]+/gu;
export const claimsEvidence = (value: string) => /\b(compliant with|certified)\b/i.test(value.replace(separators, ' '));
// doesNot is a denial. Links, identifiers and enums are not displayed copy.
const skip = new Set(['doesNot', 'slug', 'offer', 'offers', 'url', 'sourceUrl', 'demo', 'photo', 'evidence', 'readiness', 'capabilities']);
const readyWords = /\b(available|proven|customer ready)\b/i;
const platformWords = /\b(platform|solution)s?\b/i;

/** Visit text in lists and nested fields too. Keep the path for the editor. */
export function checkClaims(entry: object, ctx: z.RefinementCtx) {
  const type = 'type' in entry ? entry.type : undefined;
  const evidence = 'evidence' in entry && entry.evidence;
  const visit = (value: unknown, path: (string | number)[]) => {
    if (Array.isArray(value)) {
      value.forEach((item, index) => visit(item, [...path, index]));
    } else if (value && typeof value === 'object') {
      for (const [key, child] of Object.entries(value)) {
        if (!skip.has(key)) visit(child, [...path, key]);
      }
    } else if (typeof value === 'string') {
      const reject = (message: string) => ctx.addIssue({ code: 'custom', path, message });
      // Quoted legal wording in a sourced rule is not a claim about our work.
      const copy = path[0] === 'rule' ? value.replace(/“[^”]*”|"[^"]*"|‘[^’]*’|(?<!\w)'[^']*'(?!\w)/g, ' ') : value;
      if (!evidence && claimsEvidence(copy))
        reject('"certified" and "compliant with" need an evidence link on an offer');
      if (type === 'research' && readyWords.test(value.replace(separators, ' ')))
        reject('Research may not be called available, proven or customer-ready');
      if (type === 'service' && platformWords.test(value))
        reject('Custom work may not be called a platform or solution');
    }
  };
  visit(entry, []);
}
