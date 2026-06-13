/** Shared pure helpers — single source of truth for math & string ops. */

/** Arithmetic mean, unrounded. 0 for an empty list. */
export const rawMean = (xs: number[]): number =>
  xs.length ? xs.reduce((sum, v) => sum + v, 0) / xs.length : 0;

/** Round to one decimal place. */
export const round1 = (n: number): number => Math.round(n * 10) / 10;

/** Clamp `n` into [lo, hi]. */
export const clamp = (n: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, n));

/** Capitalize the first character. */
export const capitalize = (s: string): string => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
