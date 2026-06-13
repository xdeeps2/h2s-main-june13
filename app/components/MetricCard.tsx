import { glow as glowStyle } from "@/lib/style";
import { StatusPill, type PillTone } from "./StatusPill";

export interface MetricCardProps {
  label: string;
  value: string | number;
  unit?: string;
  sub?: string;
  glow?: string;
  statusLabel?: string;
  statusTone?: PillTone;
}

/** A single Ultrahuman-style metric tile: glow, big thin numeral, micro-label. */
export function MetricCard({ label, value, unit, sub, glow, statusLabel, statusTone }: MetricCardProps) {
  return (
    <div className="card metric">
      <span className="card-glow" style={glow ? glowStyle(glow) : undefined} />
      <div className="metric-top">
        <span className="eyebrow">{label}</span>
        {statusLabel ? (
          <StatusPill tone={statusTone ?? "info"} label={statusLabel} />
        ) : (
          <span className="info-dot" aria-hidden="true">i</span>
        )}
      </div>
      <div>
        <span className="metric-num">{value}</span>
        {unit ? <span className="metric-unit">{unit}</span> : null}
        {sub ? <div className="metric-sub">{sub}</div> : null}
      </div>
    </div>
  );
}
