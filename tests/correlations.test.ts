import { describe, it, expect } from "vitest";
import { SEED } from "../lib/seed";
import type { AppData } from "../lib/types";
import {
  lowSleepMoodDrop,
  preMockMoodDip,
  topTrigger,
  earlyWarning,
  buildInsights,
  stressContributors,
} from "../lib/correlations";

const EMPTY: AppData = { profile: SEED.profile, journal: [], health: [] };

describe("lowSleepMoodDrop (Aivek seed)", () => {
  it("computes the low-sleep mood drop", () => {
    const r = lowSleepMoodDrop(SEED);
    expect(r).not.toBeNull();
    expect(r!.lowAvg).toBe(1.8);
    expect(r!.normAvg).toBe(3.4);
    expect(r!.delta).toBe(1.6);
    expect(r!.lowCount).toBe(5);
    expect(r!.normCount).toBe(5);
  });
  it("returns null without data", () => {
    expect(lowSleepMoodDrop(EMPTY)).toBeNull();
  });
});

describe("preMockMoodDip (Aivek seed)", () => {
  it("detects the 1–2 day pre-mock dip", () => {
    const r = preMockMoodDip(SEED);
    expect(r).not.toBeNull();
    expect(r!.mockCount).toBe(2);
    expect(r!.dip).toBe(1.3);
  });
});

describe("topTrigger (Aivek seed)", () => {
  it("finds physics anxiety as the dominant trigger", () => {
    const r = topTrigger(SEED);
    expect(r).not.toBeNull();
    expect(r!.trigger).toBe("physics anxiety");
    expect(r!.count).toBe(5);
    expect(r!.highStressTotal).toBe(6);
    expect(r!.inHighStress).toBe(5);
  });
});

describe("earlyWarning (Aivek seed)", () => {
  it("fires for the seed week", () => {
    const r = earlyWarning(SEED);
    expect(r.active).toBe(true);
    expect(r.sleepAvg).toBe(5.4);
    expect(r.examIn).toBe(18);
    expect(r.nextMockIn).toBe(2);
  });
  it("is inactive without data", () => {
    expect(earlyWarning(EMPTY).active).toBe(false);
  });
});

describe("buildInsights", () => {
  it("produces the four showcase insights", () => {
    const ids = buildInsights(SEED).map((i) => i.id);
    expect(ids).toContain("early-warning");
    expect(ids).toContain("low-sleep");
    expect(ids).toContain("pre-mock");
    expect(ids).toContain("top-trigger");
    expect(ids.length).toBeLessThanOrEqual(5);
  });
  it("returns nothing for empty data", () => {
    expect(buildInsights(EMPTY)).toHaveLength(0);
  });
});

describe("stressContributors", () => {
  it("ranks physics anxiety first with a positive weight", () => {
    const c = stressContributors(SEED);
    expect(c[0].label).toBe("physics anxiety");
    expect(c[0].weight).toBeGreaterThan(0);
  });
});

describe("correlations edge cases", () => {
  it("preMockMoodDip returns null when there are no past mocks", () => {
    const future: AppData = { ...SEED, profile: { ...SEED.profile, mockTests: ["2099-01-01"] } };
    expect(preMockMoodDip(future)).toBeNull();
  });
  it("earlyWarning is inactive when the exam is far away", () => {
    const far: AppData = { ...SEED, profile: { ...SEED.profile, examDate: "2027-01-01" } };
    expect(earlyWarning(far).active).toBe(false);
  });
  it("stressContributors returns [] for empty data (no divide-by-zero)", () => {
    expect(stressContributors(EMPTY)).toEqual([]);
  });
});
