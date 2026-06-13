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

export function calmIndex(data: AppData): CalmIndex {
  const recentJournal = [...data.journal].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  const recentHealth = [...data.health].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);

  if (recentJournal.length === 0 && recentHealth.length === 0) {
    return { score: 0, status: "Needs care", tone: "attention" };
  }

  const mood = rawMean(recentJournal.map((j) => MOOD_SCORE[j.mood]));
  const sleep = rawMean(recentHealth.map((h) => h.sleepHours));
  const hrv = rawMean(recentHealth.map((h) => h.hrv));

  const moodComponent = mood ? ((mood - 1) / 4) * 100 : 50;
  const sleepComponent = clamp((sleep / 8) * 100, 0, 100);
  const hrvComponent = clamp(((hrv - 20) / 50) * 100, 0, 100);

  const score = Math.round(0.5 * moodComponent + 0.3 * sleepComponent + 0.2 * hrvComponent);

  if (score >= 70) return { score, status: "Calm", tone: "positive" };
  if (score >= 55) return { score, status: "Steady", tone: "info" };
  if (score >= 40) return { score, status: "Strained", tone: "attention" };
  return { score, status: "Needs care", tone: "attention" };
}
