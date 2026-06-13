export type PillTone = "ok" | "info" | "attention" | "strained";

/** Qualitative status pill (text + dot, never colour-only — for accessibility). */
export function StatusPill({ tone, label }: { tone: PillTone; label: string }) {
  return (
    <span className={`pill pill--${tone}`}>
      <span className="pill-dot" aria-hidden="true" />
      {label}
    </span>
  );
}
