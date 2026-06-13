import { glow } from "@/lib/style";
import type { WeeklySummary } from "@/lib/weekly";

/** Deterministic weekly insight report (no live AI). */
export function WeeklyCard({ summary }: { summary: WeeklySummary }) {
  return (
    <div className="card">
      <span className="card-glow" style={glow("#7C5CFF")} />
      <span className="eyebrow">Weekly summary</span>
      <h3 style={{ fontSize: "1.05rem", margin: "6px 0 2px" }}>{summary.headline}</h3>
      <p className="weekly-body">{summary.body}</p>
    </div>
  );
}
