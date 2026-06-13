import { describe, it, expect } from "vitest";
import { SEED } from "../lib/seed";
import { weeklySummary } from "../lib/weekly";
import type { Mood } from "../lib/mood";
import type { AppData } from "../lib/types";

describe("weeklySummary (Aivek seed)", () => {
  it("summarizes the seed week deterministically", () => {
    const w = weeklySummary(SEED);
    expect(w.avgMood).toBe(2.6);
    expect(w.body).toContain("2.6/5");
    expect(w.body.toLowerCase()).toContain("physics anxiety");
    expect(w.headline.length).toBeGreaterThan(0);
  });
});

function jo(moods: Mood[]): AppData {
  return {
    profile: SEED.profile,
    journal: moods.map((m, i) => ({ id: `${i}`, date: `2026-06-0${i + 1}`, mood: m, text: "" })),
    health: [],
  };
}

describe("weeklySummary headline branches", () => {
  it("heavy week for a low average", () => {
    expect(weeklySummary(jo(["low", "very_low"])).headline.toLowerCase()).toContain("heavy");
  });
  it("steadier week for a high average", () => {
    expect(weeklySummary(jo(["great", "good"])).headline.toLowerCase()).toContain("steadier");
  });
  it("empty data yields only the average sentence", () => {
    const w = weeklySummary({ profile: SEED.profile, journal: [], health: [] });
    expect(w.body).toContain("0/5");
    expect(w.body.toLowerCase()).not.toContain("sleep");
  });
});
