import type { Insight } from "@/lib/correlations";

const ICON: Record<string, string> = {
  "early-warning": "⚠️",
  "low-sleep": "😴",
  "pre-mock": "📉",
  "top-trigger": "🔁",
};

/** "What's been messing with you" — Apple Health-style highlight cards. */
export function InsightCards({ insights }: { insights: Insight[] }) {
  if (insights.length === 0) {
    return <p className="muted">Keep checking in — patterns appear once there are a few entries.</p>;
  }
  return (
    <div className="insights">
      {insights.map((it) => (
        <div key={it.id} className="insight">
          <span className={`insight-icon insight-icon--${it.tone}`} aria-hidden="true">
            {ICON[it.id] ?? "✨"}
          </span>
          <div>
            <div className="insight-title">{it.title}</div>
            <div className="insight-detail">{it.detail}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
