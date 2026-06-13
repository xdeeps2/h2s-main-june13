import type { Mood } from "./mood";
import { MOOD_SCORE } from "./mood";
import type { JournalRecord } from "./types";

export interface MoodPoint {
  date: string;
  score: number;
  mood: Mood;
}

/** Chronological mood scores for plotting a trend line. */
export function moodTrend(records: JournalRecord[]): MoodPoint[] {
  return [...records]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((r) => ({ date: r.date, score: MOOD_SCORE[r.mood], mood: r.mood }));
}

export interface TriggerCount {
  trigger: string;
  count: number;
}

/**
 * Frequency of recurring stress triggers across all entries — the "pattern a
 * standard tracker misses". Case-insensitive merge, most-frequent first.
 */
export function triggerFrequency(records: JournalRecord[]): TriggerCount[] {
  const counts = new Map<string, { label: string; count: number }>();
  for (const r of records) {
    for (const raw of r.analysis?.stressTriggers ?? []) {
      const label = raw.trim();
      if (!label) continue;
      const key = label.toLowerCase();
      const existing = counts.get(key);
      if (existing) existing.count += 1;
      else counts.set(key, { label, count: 1 });
    }
  }
  return Array.from(counts.values())
    .map((e) => ({ trigger: e.label, count: e.count }))
    .sort((a, b) => b.count - a.count || a.trigger.localeCompare(b.trigger));
}

/** Mean mood score (1–5) across entries, rounded to 2 dp. 0 when empty. */
export function averageMood(records: JournalRecord[]): number {
  if (records.length === 0) return 0;
  const sum = records.reduce((s, r) => s + MOOD_SCORE[r.mood], 0);
  return Math.round((sum / records.length) * 100) / 100;
}

/** Consecutive-day journaling streak ending at the most recent entry. */
export function journalingStreak(records: JournalRecord[]): number {
  if (records.length === 0) return 0;
  const days = Array.from(new Set(records.map((r) => r.date))).sort().reverse();
  let streak = 1;
  for (let i = 1; i < days.length; i++) {
    const prev = Date.parse(`${days[i - 1]}T00:00:00Z`);
    const cur = Date.parse(`${days[i]}T00:00:00Z`);
    if (Math.round((prev - cur) / 86_400_000) === 1) streak += 1;
    else break;
  }
  return streak;
}
