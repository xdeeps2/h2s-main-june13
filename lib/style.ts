import type { CSSProperties } from "react";

/** Attach the per-metric `--glow` CSS custom property in one type-audited place. */
export function glow(color: string): CSSProperties {
  // CSS custom properties aren't in the CSSProperties type; cast once, here only.
  return { "--glow": color } as unknown as CSSProperties;
}
