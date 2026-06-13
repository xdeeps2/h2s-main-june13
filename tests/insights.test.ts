import { describe, it, expect } from "vitest";
import { moodTrend, triggerFrequency, averageMood, journalingStreak } from "../lib/insights";
import { mockAnalyze } from "../lib/analyzer";
import type { Mood } from "../lib/mood";
import type { JournalRecord } from "../lib/types";

function rec(date: string, mood: Mood, triggers: string[] = []): JournalRecord {
  const analysis = { ...mockAnalyze("placeholder", mood), stressTriggers: triggers };
  return { id: date, date, mood, text: "placeholder", analysis };
}

describe("moodTrend", () => {
  it("returns chronological mood scores", () => {
    const t = moodTrend([rec("2026-06-12", "low"), rec("2026-06-11", "good")]);
    expect(t.map((p) => p.date)).toEqual(["2026-06-11", "2026-06-12"]);
    expect(t.map((p) => p.score)).toEqual([4, 2]);
  });
});

describe("triggerFrequency", () => {
  it("merges and ranks triggers, most frequent first", () => {
    const freq = triggerFrequency([
      rec("2026-06-11", "low", ["physics anxiety", "poor sleep"]),
      rec("2026-06-12", "low", ["physics anxiety"]),
      rec("2026-06-13", "low", ["poor sleep"]),
    ]);
    expect(freq[0]).toEqual({ trigger: "physics anxiety", count: 2 });
    expect(freq.find((f) => f.trigger === "poor sleep")?.count).toBe(2);
  });
  it("is empty when no analysis present", () => {
    expect(triggerFrequency([{ id: "x", date: "2026-06-13", mood: "good", text: "" }])).toHaveLength(0);
  });
});

describe("averageMood", () => {
  it("averages mood scores", () => {
    expect(averageMood([rec("2026-06-12", "good"), rec("2026-06-13", "neutral")])).toBe(3.5);
  });
  it("is 0 for no entries", () => {
    expect(averageMood([])).toBe(0);
  });
});

describe("journalingStreak", () => {
  it("counts consecutive days back from the latest", () => {
    expect(journalingStreak([rec("2026-06-11", "good"), rec("2026-06-12", "good"), rec("2026-06-13", "good")])).toBe(3);
  });
  it("breaks on a gap", () => {
    expect(journalingStreak([rec("2026-06-10", "good"), rec("2026-06-13", "good")])).toBe(1);
  });
  it("is 0 for no entries", () => {
    expect(journalingStreak([])).toBe(0);
  });
});
