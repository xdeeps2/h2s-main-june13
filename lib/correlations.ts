import type { AppData } from "./types";
import { MOOD_SCORE } from "./mood";
import { LOW_SLEEP_HOURS } from "./health";
import { triggerFrequency } from "./insights";
import { daysBetween, daysUntil, todayISO } from "./dates";
import { rawMean, round1, capitalize } from "./util";

/**
 * The differentiator: deterministic correlation/pattern detection over the
 * student's own data — the "patterns a standard tracker misses". Pure & tested.
 */

export type InsightTone = "attention" | "info" | "positive";

export interface Insight {
  id: string;
  title: string;
  detail: string;
  tone: InsightTone;
}

function shiftDate(iso: string, days: number): string {
  return new Date(Date.parse(`${iso}T00:00:00Z`) + days * 86_400_000)
    .toISOString()
    .slice(0, 10);
}

function moodByDate(data: AppData): Map<string, number> {
  const m = new Map<string, number>();
  for (const j of [...data.journal].sort((a, b) => a.date.localeCompare(b.date))) {
    m.set(j.date, MOOD_SCORE[j.mood]);
  }
  return m;
}

export interface SleepMoodResult {
  delta: number;
  lowAvg: number;
  normAvg: number;
  lowCount: number;
  normCount: number;
}

/** How much lower mood runs on nights under `LOW_SLEEP_HOURS`. */
export function lowSleepMoodDrop(data: AppData): SleepMoodResult | null {
  const moods = moodByDate(data);
  const low: number[] = [];
  const norm: number[] = [];
  for (const h of data.health) {
    const mood = moods.get(h.date);
    if (mood === undefined) continue;
    (h.sleepHours < LOW_SLEEP_HOURS ? low : norm).push(mood);
  }
  if (low.length === 0 || norm.length === 0) return null;
  const lowAvg = rawMean(low);
  const normAvg = rawMean(norm);
  return {
    delta: round1(normAvg - lowAvg),
    lowAvg: round1(lowAvg),
    normAvg: round1(normAvg),
    lowCount: low.length,
    normCount: norm.length,
  };
}

export interface PreMockResult {
  dip: number;
  windowAvg: number;
  baselineAvg: number;
  mockCount: number;
}

/** Mood dip in the 1–2 days before past mock tests vs the baseline. */
export function preMockMoodDip(data: AppData): PreMockResult | null {
  const moods = moodByDate(data);
  const today = todayISO();
  const pastMocks = data.profile.mockTests.filter((d) => daysBetween(d, today) >= 0);
  if (pastMocks.length === 0) return null;

  const mockDates = new Set(pastMocks);
  const windowDates = new Set<string>();
  for (const mock of pastMocks) {
    windowDates.add(shiftDate(mock, -1));
    windowDates.add(shiftDate(mock, -2));
  }

  const windowMoods: number[] = [];
  const baselineMoods: number[] = [];
  for (const [date, mood] of moods) {
    if (mockDates.has(date)) continue;
    if (windowDates.has(date)) windowMoods.push(mood);
    else baselineMoods.push(mood);
  }
  if (windowMoods.length === 0 || baselineMoods.length === 0) return null;

  const windowAvg = rawMean(windowMoods);
  const baselineAvg = rawMean(baselineMoods);
  return {
    dip: round1(baselineAvg - windowAvg),
    windowAvg: round1(windowAvg),
    baselineAvg: round1(baselineAvg),
    mockCount: pastMocks.length,
  };
}

export interface TopTriggerResult {
  trigger: string;
  count: number;
  highStressTotal: number;
  inHighStress: number;
}

/** The most frequent stress trigger and how often it co-occurs with bad days. */
export function topTrigger(data: AppData): TopTriggerResult | null {
  const freq = triggerFrequency(data.journal);
  if (freq.length === 0) return null;
  const top = freq[0];
  const highStress = data.journal.filter((j) => MOOD_SCORE[j.mood] <= 2);
  const inHighStress = highStress.filter((j) =>
    (j.analysis?.stressTriggers ?? []).some((t) => t.toLowerCase() === top.trigger.toLowerCase()),
  ).length;
  return { trigger: top.trigger, count: top.count, highStressTotal: highStress.length, inHighStress };
}

export interface EarlyWarning {
  active: boolean;
  sleepAvg: number;
  moodAvg: number;
  examIn: number;
  nextMockIn: number | null;
}

/** Flags a high-risk window: exam near + sleep down + mood down. */
export function earlyWarning(data: AppData): EarlyWarning {
  const today = todayISO();
  const recentJournal = [...data.journal].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  const recentHealth = [...data.health].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);

  const moodAvg = round1(rawMean(recentJournal.map((j) => MOOD_SCORE[j.mood])));
  const sleepAvg = round1(rawMean(recentHealth.map((h) => h.sleepHours)));
  const examIn = daysUntil(data.profile.examDate, today);
  const futureMocks = data.profile.mockTests.map((d) => daysUntil(d, today)).filter((n) => n > 0).sort((a, b) => a - b);
  const nextMockIn = futureMocks.length ? futureMocks[0] : null;

  const active =
    recentJournal.length > 0 &&
    examIn >= 0 &&
    examIn <= 30 &&
    sleepAvg > 0 &&
    sleepAvg < LOW_SLEEP_HOURS &&
    moodAvg <= 2.5;

  return { active, sleepAvg, moodAvg, examIn, nextMockIn };
}

export interface Contributor {
  label: string;
  count: number;
  weight: number; // % of total trigger mentions
}

/** Ranked "what's driving your stress" breakdown (Score-Contribution style). */
export function stressContributors(data: AppData): Contributor[] {
  const freq = triggerFrequency(data.journal);
  const total = freq.reduce((s, f) => s + f.count, 0) || 1;
  return freq.map((f) => ({ label: f.trigger, count: f.count, weight: Math.round((f.count / total) * 100) }));
}

/** Assemble the 3–5 ranked, human-readable insight cards for the dashboard. */
export function buildInsights(data: AppData): Insight[] {
  const out: Insight[] = [];

  const ew = earlyWarning(data);
  if (ew.active) {
    const mockBit =
      ew.nextMockIn != null ? ` and a mock in ${ew.nextMockIn} day${ew.nextMockIn === 1 ? "" : "s"}` : "";
    out.push({
      id: "early-warning",
      tone: "attention",
      title: "Heads up — burnout-risk window",
      detail: `Your sleep (avg ${ew.sleepAvg}h) and mood are sliding with ${data.profile.exam} ${ew.examIn} days away${mockBit}. Bank some rest before pushing harder.`,
    });
  }

  const sm = lowSleepMoodDrop(data);
  if (sm && sm.delta > 0) {
    out.push({
      id: "low-sleep",
      tone: "attention",
      title: "Low sleep is dragging your mood",
      detail: `On nights under ${LOW_SLEEP_HOURS}h your mood averages ${sm.lowAvg}/5 versus ${sm.normAvg}/5 when you sleep more — about a ${sm.delta}-point drop.`,
    });
  }

  const pm = preMockMoodDip(data);
  if (pm && pm.dip > 0) {
    out.push({
      id: "pre-mock",
      tone: "info",
      title: "Mock tests cast a shadow",
      detail: `Your mood dips about ${pm.dip} points in the 1–2 days before a mock — the dread hits before the paper does.`,
    });
  }

  const tt = topTrigger(data);
  if (tt && tt.inHighStress >= 2) {
    out.push({
      id: "top-trigger",
      tone: "info",
      title: `${capitalize(tt.trigger)} keeps surfacing`,
      detail: `"${tt.trigger}" shows up in ${tt.inHighStress} of your ${tt.highStressTotal} toughest entries — your most frequent pressure signal.`,
    });
  }

  return out.slice(0, 5);
}
