import { describe, it, expect } from "vitest";
import { buildVoiceInstructions, buildCompanionInstructions, buildContextSummary } from "../lib/voiceContext";
import { SEED } from "../lib/seed";
import type { AppData } from "../lib/types";

const EMPTY: AppData = { profile: SEED.profile, journal: [], health: [] };

describe("buildVoiceInstructions", () => {
  it("primes the agent with the student's real context", () => {
    const s = buildVoiceInstructions(SEED);
    expect(s).toContain("Aivek");
    expect(s).toContain("NEET");
    expect(s).toContain("1800-599-0019"); // KIRAN helpline always present
    expect(s).toContain("physics anxiety");
    expect(s).toMatch(/Calm Index: \d+\/100/);
  });

  it("omits optional context lines when there's no data", () => {
    const s = buildVoiceInstructions(EMPTY);
    expect(s).not.toContain("Recurring stressors");
    expect(s).not.toContain("Last night's sleep");
    expect(s).not.toContain("Recent check-ins");
    expect(s).toContain("1800-599-0019"); // safety line still present
  });
});

describe("buildCompanionInstructions", () => {
  it("uses the texting persona with context + safety", () => {
    const s = buildCompanionInstructions(SEED);
    expect(s).toContain("text companion");
    expect(s).toContain("Aivek");
    expect(s).toContain("1800-599-0019");
  });
});

describe("buildContextSummary", () => {
  it("includes the exam countdown and calm index", () => {
    const s = buildContextSummary(SEED);
    expect(s).toMatch(/NEET — \d+ days away/);
    expect(s).toContain("Calm Index");
  });
});
