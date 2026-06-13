import { describe, it, expect } from "vitest";
import { SEED } from "../lib/seed";
import { calmIndex } from "../lib/metrics";
import type { Mood } from "../lib/mood";
import type { AppData } from "../lib/types";

describe("calmIndex (Aivek seed)", () => {
  it("reads as strained/needs-care given the rough week", () => {
    const c = calmIndex(SEED);
    expect(c.score).toBeGreaterThanOrEqual(30);
    expect(c.score).toBeLessThanOrEqual(45);
    expect(c.tone).toBe("attention");
  });

  it("handles empty data safely", () => {
    const empty: AppData = { profile: SEED.profile, journal: [], health: [] };
    expect(calmIndex(empty).score).toBe(0);
  });
});

function ds(mood: Mood | null, sleep: number, hrv: number): AppData {
  const dates = ["2026-06-11", "2026-06-12", "2026-06-13"];
  return {
    profile: SEED.profile,
    journal: mood ? dates.map((d) => ({ id: d, date: d, mood, text: "" })) : [],
    health: dates.map((d) => ({ date: d, sleepHours: sleep, hrv, restingHR: 60, steps: 5000, mindfulMinutes: 5 })),
  };
}

describe("calmIndex bands", () => {
  it("Calm for great mood + good sleep & HRV", () => {
    const c = calmIndex(ds("great", 8, 70));
    expect(c.status).toBe("Calm");
    expect(c.tone).toBe("positive");
  });
  it("Steady for mid-range", () => {
    expect(calmIndex(ds("neutral", 6.5, 45)).status).toBe("Steady");
  });
  it("Strained for low-ish", () => {
    expect(calmIndex(ds("low", 6, 40)).status).toBe("Strained");
  });
  it("uses the mood fallback (50) with health data but no journal", () => {
    expect(calmIndex(ds(null, 8, 60)).score).toBeGreaterThan(0);
  });
});
