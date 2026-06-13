import type { Insight } from "@/lib/correlations";

const ICON: Record<string, string> = {
  "early-warning": "⚠️",
  "low-sleep": "😴",
  "pre-mock": "📉",
  "top-trigger": "🔁",
};

/** The "What's been messing with you" insight feed. */
export function InsightCards({ insights }: { insights: Insight[] }) {
  if (insights.length === 0) {
    return <p className="muted">Keep checking in — patterns appear once there are a few entries.</p>;
  }
  return (
    <div>
      {insights.map((it) => (
        <div key={it.id} className={`insight insight--${it.tone}`}>
          <div className="row" style={{ alignItems: "flex-start", gap: 10 }}>
            <span aria-hidden="true" style={{ fontSize: "1.05rem", lineHeight: 1.2 }}>
              {ICON[it.id] ?? "✨"}
            </span>
            <div>
              <div className="insight-title">{it.title}</div>
              <div className="insight-detail">{it.detail}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
