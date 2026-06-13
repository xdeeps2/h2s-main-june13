import type { HealthDay } from "./types";

/** Nights below this many hours count as "low sleep". */
export const LOW_SLEEP_HOURS = 6;

/** Most recent `n` health days (newest first). */
export function recentHealth(days: HealthDay[], n: number): HealthDay[] {
  return [...days].sort((a, b) => b.date.localeCompare(a.date)).slice(0, n);
}

/** Mean of a numeric series, rounded to 1 dp. 0 when empty. */
export function mean(values: number[]): number {
  if (values.length === 0) return 0;
  return Math.round((values.reduce((s, v) => s + v, 0) / values.length) * 10) / 10;
}

/** Direction of a series (first vs last), with a small dead-zone. */
export function trend(values: number[]): "up" | "down" | "flat" {
  if (values.length < 2) return "flat";
  const delta = values[values.length - 1] - values[0];
  const threshold = Math.abs(values[0]) * 0.05;
  if (delta > threshold) return "up";
  if (delta < -threshold) return "down";
  return "flat";
}

// Maps Auto Health Export metric names → our HealthDay fields.
const METRIC_FIELD: Record<string, keyof Omit<HealthDay, "date">> = {
  sleep_analysis: "sleepHours",
  asleep: "sleepHours",
  heart_rate_variability: "hrv",
  hrv_sdnn: "hrv",
  resting_heart_rate: "restingHR",
  step_count: "steps",
  steps: "steps",
  mindful_minutes: "mindfulMinutes",
  mindfulness: "mindfulMinutes",
};

interface RawMetric {
  name: string;
  units?: string;
  data?: Array<{ date?: string; qty?: number; asleep?: number; Avg?: number }>;
}
interface RawExport {
  data?: { metrics?: RawMetric[] };
}

/**
 * Parses an Auto Health Export-style payload
 * (`{ data: { metrics: [{ name, units, data: [{ date, qty }] }] } }`) into
 * `HealthDay[]`. Demonstrates the Apple Health ingest design; the demo itself
 * uses seeded data.
 */
export function parseAutoHealthExport(payload: RawExport): HealthDay[] {
  const byDate = new Map<string, HealthDay>();
  const metrics = payload?.data?.metrics ?? [];

  for (const metric of metrics) {
    const field = METRIC_FIELD[metric.name?.toLowerCase?.() ?? ""];
    if (!field) continue;
    for (const point of metric.data ?? []) {
      const date = (point.date ?? "").slice(0, 10);
      if (!date) continue;
      const value = point.qty ?? point.asleep ?? point.Avg;
      if (typeof value !== "number") continue;
      const day =
        byDate.get(date) ??
        { date, sleepHours: 0, hrv: 0, restingHR: 0, steps: 0, mindfulMinutes: 0 };
      day[field] = value;
      byDate.set(date, day);
    }
  }

  return Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
}
