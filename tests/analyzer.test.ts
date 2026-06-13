import { describe, it, expect } from "vitest";
import { mockAnalyze } from "../lib/analyzer";
import { analysisSchema } from "../lib/schema";

describe("mockAnalyze", () => {
  it("maps keywords to the documented triggers", () => {
    const a = mockAnalyze("Physics mock tomorrow and I couldn't sleep", "low");
    expect(a.stressTriggers).toContain("physics anxiety");
    expect(a.stressTriggers).toContain("mock test pressure");
    expect(a.stressTriggers).toContain("poor sleep");
  });

  it("maps family + performance language", () => {
    const a = mockAnalyze("Dad keeps asking about my rank", "low");
    expect(a.stressTriggers).toContain("family pressure");
    expect(a.stressTriggers).toContain("performance pressure");
  });

  it("detects the burnout pattern", () => {
    const a = mockAnalyze("I'm completely burnt out and drained", "low");
    expect(a.emotionalPatterns).toContain("burnout risk");
  });

  it("always returns schema-valid output", () => {
    const samples = [
      "Physics was hard",
      "Dad keeps asking about rank",
      "great day, felt calm and productive",
      "couldn't sleep at all last night",
      "",
    ];
    for (const t of samples) {
      expect(analysisSchema.safeParse(mockAnalyze(t || "ok")).success).toBe(true);
    }
  });

  it("flags crisis language regardless of mood", () => {
    expect(mockAnalyze("I want to die", "very_low").riskLevel).toBe("crisis");
  });

  it("honours the provided mood", () => {
    expect(mockAnalyze("whatever", "great").mood).toBe("great");
  });
});
