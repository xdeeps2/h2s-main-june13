import type { AppData } from "./types";
import { averageMood, triggerFrequency } from "./insights";
import { lowSleepMoodDrop, earlyWarning } from "./correlations";

export interface WeeklySummary {
  avgMood: number;
  headline: string;
  body: string;
}

/**
 * Deterministic weekly summary built from the data (no live AI) — reliable, and
 * it shows the engineering logic rather than hiding it behind a model call.
 */
export function weeklySummary(data: AppData): WeeklySummary {
  const avgMood = averageMood(data.journal);
  const sm = lowSleepMoodDrop(data);
  const top = triggerFrequency(data.journal)[0];
  const ew = earlyWarning(data);

  const parts: string[] = [`This week your mood averaged ${avgMood}/5.`];
  if (sm && sm.delta > 0) {
    parts.push(`Your lowest days followed nights under 6 hours of sleep — about a ${sm.delta}-point hit.`);
  }
  if (top) {
    parts.push(`"${top.trigger}" was your most frequent pressure signal (${top.count} mentions).`);
  }
  if (ew.active) {
    parts.push(
      `With ${data.profile.exam} ${ew.examIn} days out and sleep trending down, you're showing early burnout signs — protect your rest.`,
    );
  }

  const headline =
    avgMood <= 2.5
      ? "A heavy week — let's lighten the load"
      : avgMood >= 3.5
        ? "A steadier week — keep the rhythm"
        : "A mixed week — small resets add up";

  return { avgMood, headline, body: parts.join(" ") };
}
