import type { AppData, HealthDay, JournalRecord, Profile } from "./types";
import type { Mood } from "./mood";
import { mockAnalyze } from "./analyzer";

/**
 * Demo student "Aivek Dvani" — a NEET aspirant 18 days from his exam. The data
 * is engineered so the deterministic engine surfaces the showcase insights on
 * load. Crisis phrases are intentionally NOT present (the crisis card is
 * triggered live during the demo).
 */

const profile: Profile = {
  name: "Aivek Dvani",
  age: 17,
  grade: "Class 12",
  exam: "NEET",
  examDate: "2026-07-01",
  goal: "MBBS (govt. seat)",
  coaching: true,
  mockTests: ["2026-06-07", "2026-06-12", "2026-06-15"],
};

/** Build a seeded entry: real analyzer prose, with the curated triggers/patterns. */
function entry(
  date: string,
  mood: Mood,
  text: string,
  triggers: string[],
  patterns: string[] = [],
): JournalRecord {
  const base = mockAnalyze(text, mood);
  return {
    id: `seed-${date}`,
    date,
    mood,
    text,
    analysis: {
      ...base,
      stressTriggers: triggers,
      emotionalPatterns: patterns.length ? patterns : base.emotionalPatterns,
    },
  };
}

const journal: JournalRecord[] = [
  entry("2026-06-04", "good", "Good day. Biology revision flew by and I actually enjoyed it. Feeling steady.", []),
  entry("2026-06-05", "low", "Physics is piling up again. Mock in two days and I haven't touched mechanics. Bit anxious.", ["physics anxiety", "mock test pressure"]),
  entry("2026-06-06", "low", "Barely slept, kept running physics formulas in my head. Feel underprepared.", ["physics anxiety", "poor sleep"]),
  entry("2026-06-07", "low", "Physics mock went badly — way below cutoff. Dad asked about my rank the second I got home. I feel useless at this subject.", ["physics anxiety", "performance pressure", "family pressure"]),
  entry("2026-06-08", "good", "Calmer today. Went through my mock mistakes. Still stings but it's progress.", []),
  entry("2026-06-09", "good", "Decent day. Chemistry mock felt good. Felt like myself again.", []),
  entry("2026-06-10", "neutral", "Sunday scroll was a mistake. Everyone posting their ranks. Why am I so behind?", ["performance pressure", "peer comparison"]),
  entry("2026-06-11", "low", "Couldn't sleep again. Still can't crack physics and there's a full mock tomorrow. Brain feels fried.", ["physics anxiety", "poor sleep"], ["burnout risk"]),
  entry("2026-06-12", "very_low", "Full NEET mock. Physics dragged me down again. I feel like I'm falling behind everyone and running out of time.", ["physics anxiety", "mock test pressure", "poor sleep"], ["burnout risk"]),
  entry("2026-06-13", "low", "Woke up tired again. 18 days to NEET, another mock Monday. Just trying to keep my head above water.", ["poor sleep", "performance pressure"], ["burnout risk"]),
];

const health: HealthDay[] = [
  { date: "2026-06-04", sleepHours: 7.3, hrv: 60, restingHR: 61, steps: 6800, mindfulMinutes: 12 },
  { date: "2026-06-05", sleepHours: 6.6, hrv: 50, restingHR: 64, steps: 5200, mindfulMinutes: 5 },
  { date: "2026-06-06", sleepHours: 5.6, hrv: 43, restingHR: 68, steps: 4200, mindfulMinutes: 0 },
  { date: "2026-06-07", sleepHours: 5.2, hrv: 40, restingHR: 70, steps: 3900, mindfulMinutes: 0 },
  { date: "2026-06-08", sleepHours: 7.0, hrv: 56, restingHR: 62, steps: 6400, mindfulMinutes: 10 },
  { date: "2026-06-09", sleepHours: 7.4, hrv: 58, restingHR: 61, steps: 7200, mindfulMinutes: 15 },
  { date: "2026-06-10", sleepHours: 6.5, hrv: 51, restingHR: 64, steps: 5600, mindfulMinutes: 6 },
  { date: "2026-06-11", sleepHours: 5.4, hrv: 42, restingHR: 69, steps: 4100, mindfulMinutes: 0 },
  { date: "2026-06-12", sleepHours: 5.1, hrv: 38, restingHR: 72, steps: 3600, mindfulMinutes: 0 },
  { date: "2026-06-13", sleepHours: 5.6, hrv: 41, restingHR: 70, steps: 3900, mindfulMinutes: 0 },
];

export const SEED: AppData = { profile, journal, health };
