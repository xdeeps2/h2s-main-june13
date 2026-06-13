import type { Contributor } from "@/lib/correlations";

/** "What's driving your stress" — a Score-Contribution-style ranked breakdown. */
export function ContributorBreakdown({ contributors }: { contributors: Contributor[] }) {
  const top = contributors.slice(0, 5);
  if (top.length === 0) return <p className="muted">No stress signals logged yet.</p>;
  const maxWeight = Math.max(...top.map((c) => c.weight), 1);

  return (
    <div className="bars">
      {top.map((c) => (
        <div className="bar-row" key={c.label}>
          <span className="bar-label">{c.label}</span>
          <span className="bar-val">
            {c.weight}% · {c.count}×
          </span>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${Math.round((c.weight / maxWeight) * 100)}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}
