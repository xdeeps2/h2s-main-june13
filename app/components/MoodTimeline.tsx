import type { MoodPoint } from "@/lib/insights";
import { weekdayShort } from "@/lib/dates";

const W = 320;
const H = 96;
const PAD_X = 10;
const PAD_Y = 14;

/** Minimal single-accent mood sparkline with a dotted baseline + end marker. */
export function MoodTimeline({ points }: { points: MoodPoint[] }) {
  if (points.length === 0) {
    return <p className="muted">No mood entries yet.</p>;
  }

  const innerW = W - PAD_X * 2;
  const innerH = H - PAD_Y * 2;
  const n = points.length;
  const x = (i: number) => PAD_X + (n === 1 ? innerW / 2 : (i * innerW) / (n - 1));
  const y = (score: number) => PAD_Y + (1 - (score - 1) / 4) * innerH;

  const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(p.score).toFixed(1)}`).join(" ");
  const area = `${line} L${x(n - 1).toFixed(1)},${H - PAD_Y} L${x(0).toFixed(1)},${H - PAD_Y} Z`;
  const mean = points.reduce((s, p) => s + p.score, 0) / n;
  const last = points[n - 1];
  const chartLabel = `Mood over the last ${n} days: ${points
    .map((p) => `${weekdayShort(p.date)} ${p.score} out of 5`)
    .join(", ")}.`;

  return (
    <div className="timeline">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={chartLabel}>
        <defs>
          <linearGradient id="mood-line" x1="0" y1="0" x2={W} y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#7C5CFF" />
            <stop offset="1" stopColor="#C45CFF" />
          </linearGradient>
          <linearGradient id="mood-fill" x1="0" y1="0" x2="0" y2={H} gradientUnits="userSpaceOnUse">
            <stop stopColor="#7C5CFF" stopOpacity="0.35" />
            <stop offset="1" stopColor="#7C5CFF" stopOpacity="0" />
          </linearGradient>
        </defs>
        <line
          x1={PAD_X}
          x2={W - PAD_X}
          y1={y(mean).toFixed(1)}
          y2={y(mean).toFixed(1)}
          stroke="var(--ink-3)"
          strokeWidth="1"
          strokeDasharray="3 4"
        />
        <path d={area} fill="url(#mood-fill)" />
        <path d={line} fill="none" stroke="url(#mood-line)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={x(n - 1)} cy={y(last.score)} r="6" fill="none" stroke="#C45CFF" strokeWidth="2" />
        <circle cx={x(n - 1)} cy={y(last.score)} r="2.6" fill="#fff" />
      </svg>
      <div className="timeline-labels">
        {points.map((p) => (
          <span key={p.date}>{weekdayShort(p.date)}</span>
        ))}
      </div>
    </div>
  );
}
