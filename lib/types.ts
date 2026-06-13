import type { Mood } from "./mood";
import type { RiskLevel } from "./safety";

export type Exam = "NEET" | "JEE" | "CUET" | "CAT" | "GATE" | "UPSC";

/** The student being tracked (single-user, demo). */
export interface Profile {
  name: string;
  age: number;
  grade: string;
  exam: Exam;
  examDate: string; // ISO yyyy-mm-dd
  goal: string;
  coaching: boolean;
  mockTests: string[]; // ISO dates (past + upcoming)
}

/**
 * Structured analysis of one journal entry. This is the single shape returned
 * by BOTH the deterministic mock analyzer and the optional real model, so they
 * are interchangeable.
 */
export interface Analysis {
  mood: Mood;
  sentiment: number; // -1..1
  stressTriggers: string[];
  emotionalPatterns: string[];
  reflection: string;
  copingStrategy: { title: string; steps: string[] };
  mindfulness: { title: string; durationMinutes: number; steps: string[] };
  encouragement: string;
  riskLevel: RiskLevel;
}

/** A saved journal entry (persisted client-side in localStorage). */
export interface JournalRecord {
  id: string;
  date: string; // ISO date
  mood: Mood;
  text: string;
  analysis?: Analysis;
}

/** One day of wellness/biometric data (Apple Health-style; demo uses seed). */
export interface HealthDay {
  date: string;
  sleepHours: number;
  hrv: number; // ms
  restingHR: number; // bpm
  steps: number;
  mindfulMinutes: number;
}

/** The complete app state held in the browser. */
export interface AppData {
  profile: Profile;
  journal: JournalRecord[];
  health: HealthDay[];
}
