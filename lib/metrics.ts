import type { AppData } from "./types";
import { MOOD_SCORE } from "./mood";
import { rawMean, clamp } from "./util";

/** A single 0–100 "Calm Index" — the hero gauge — from recent mood, sleep & HRV. */

export type CalmTone = "positive" | "info" | "attention";

export interface CalmIndex {
  score: number;
  status: "Calm" | "Steady" | "Strained" | "Needs care";
  tone: CalmTone;
}

// Calm Index = a weighted blend of recent mood, sleep adequacy and HRV.
const WEIGHTS = { mood: 0.5, sleep: 0.3, hrv: 0.2 } as const;
const SLEEP_TARGET_H = 8; // hours of sleep that map to 100
const HRV_FLOOR_MS = 20; // HRV (ms) mapped to 0
const HRV_RANGE_MS = 50; // HRV span (ms) spread across 0–100
const NEUTRAL_FALLBACK = 50; // mood component when there are no journal entries yet
const BANDS = { calm: 70, steady: 55, strained: 40 } as const; // score thresholds

export function calmIndex(data: AppData): CalmIndex {
  const recentJournal = [...data.journal].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  const recentHealth = [...data.health].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);

  if (recentJournal.length === 0 && recentHealth.length === 0) {
    return { score: 0, status: "Needs care", tone: "attention" };
  }

  const mood = rawMean(recentJournal.map((j) => MOOD_SCORE[j.mood]));
  const sleep = rawMean(recentHealth.map((h) => h.sleepHours));
  const hrv = rawMean(recentHealth.map((h) => h.hrv));

  const moodComponent = mood ? ((mood - 1) / 4) * 100 : NEUTRAL_FALLBACK;
  const sleepComponent = clamp((sleep / SLEEP_TARGET_H) * 100, 0, 100);
  const hrvComponent = clamp(((hrv - HRV_FLOOR_MS) / HRV_RANGE_MS) * 100, 0, 100);

  const score = Math.round(
    WEIGHTS.mood * moodComponent + WEIGHTS.sleep * sleepComponent + WEIGHTS.hrv * hrvComponent,
  );

  if (score >= BANDS.calm) return { score, status: "Calm", tone: "positive" };
  if (score >= BANDS.steady) return { score, status: "Steady", tone: "info" };
  if (score >= BANDS.strained) return { score, status: "Strained", tone: "attention" };
  return { score, status: "Needs care", tone: "attention" };
}
