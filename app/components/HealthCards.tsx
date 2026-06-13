import type { HealthDay } from "@/lib/types";
import { mean, recentHealth } from "@/lib/health";
import { MetricCard } from "./MetricCard";
import type { PillTone } from "./StatusPill";

const GLOW = {
  sleep: "#5A4BFF",
  hrv: "#2FD4A7",
  rhr: "#F0567A",
  steps: "#46D27F",
  mindful: "#7C5CFF",
};

/** Qualitative status for a metric. `invert` for metrics where lower is better (resting HR). */
function status(
  value: number,
  goodBound: number,
  attentionBound: number,
  invert = false,
): { label: string; tone: PillTone } {
  const isGood = invert ? value <= goodBound : value >= goodBound;
  const isLow = invert ? value > attentionBound : value < attentionBound;
  if (isGood) return { label: "Good", tone: "ok" };
  if (isLow) return { label: invert ? "High" : "Low", tone: "attention" };
  return { label: "Fair", tone: "info" };
}

/** The "Apple Health"-sourced biometric tiles (demo data). */
export function HealthCards({ health }: { health: HealthDay[] }) {
  const week = recentHealth(health, 7);
  const latest = week[0];
  if (!latest) return null;

  const avgSleep = mean(week.map((d) => d.sleepHours));
  const avgHrv = mean(week.map((d) => d.hrv));
  const avgRhr = mean(week.map((d) => d.restingHR));
  const avgSteps = Math.round(mean(week.map((d) => d.steps)));

  const sleepStatus = status(latest.sleepHours, 7, 6);
  const hrvStatus = status(latest.hrv, 55, 45);
  const rhrStatus = status(latest.restingHR, 62, 68, true); // inverted: lower is better

  return (
    <>
      <div className="health-note" style={{ marginBottom: 12 }}>
        <span className="dot-ok" aria-hidden="true" />
        Health data connected · demo mode
      </div>
      <div className="grid grid-metrics">
        <MetricCard label="Sleep" value={latest.sleepHours} unit="h" sub={`7-day avg ${avgSleep}h`} glow={GLOW.sleep} statusLabel={sleepStatus.label} statusTone={sleepStatus.tone} />
        <MetricCard label="HRV" value={latest.hrv} unit="ms" sub={`7-day avg ${avgHrv}ms`} glow={GLOW.hrv} statusLabel={hrvStatus.label} statusTone={hrvStatus.tone} />
        <MetricCard label="Resting HR" value={latest.restingHR} unit="bpm" sub={`7-day avg ${avgRhr}`} glow={GLOW.rhr} statusLabel={rhrStatus.label} statusTone={rhrStatus.tone} />
        <MetricCard label="Steps" value={latest.steps.toLocaleString()} sub={`7-day avg ${avgSteps.toLocaleString()}`} glow={GLOW.steps} />
        <MetricCard label="Mindful" value={latest.mindfulMinutes} unit="min" sub="today" glow={GLOW.mindful} />
      </div>
    </>
  );
}
