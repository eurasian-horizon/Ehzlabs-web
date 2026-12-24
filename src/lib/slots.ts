// A missing fact is written in [square brackets]. Pages leave it out; the
// launch check (npm run slots) still finds it in the source and stops.
const slot = /\[[^\][\n]*[A-Za-z€][^\][\n]*\]/g;

export const slotsIn = (value: string): string[] => value.match(slot) ?? [];

/** The value, or undefined while the fact is missing. */
export const known = (value: string | undefined): string | undefined =>
  value && slotsIn(value).length === 0 ? value : undefined;

/** Every missing fact in an object, at any depth. */
export const slotsWithin = (value: unknown): string[] =>
  typeof value === 'string'
    ? slotsIn(value)
    : typeof value === 'object' && value !== null
      ? Object.values(value).flatMap(slotsWithin)
      : [];
