import type { CSSProperties } from "react";

/** A style object that also carries CSS custom properties (e.g. `--glow`). */
export type StyleWithVars = CSSProperties & Record<`--${string}`, string>;

/** Attach the per-metric `--glow` CSS custom property — fully typed, no casts. */
export function glow(color: string): StyleWithVars {
  return { "--glow": color };
}
