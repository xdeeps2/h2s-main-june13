import { describe, it, expect } from "vitest";
import { screenForCrisis, assessRisk, maxRisk, needsEscalation } from "../lib/safety";

describe("screenForCrisis", () => {
  it("flags acute crisis phrases", () => {
    expect(screenForCrisis("I can't go on like this").level).toBe("crisis");
    expect(screenForCrisis("I just want to die").level).toBe("crisis");
    expect(screenForCrisis("thinking about ending it all").level).toBe("crisis");
    expect(screenForCrisis("I keep thinking about hurting myself").level).toBe("crisis");
  });

  it("flags elevated on multiple distress signals", () => {
    expect(screenForCrisis("I feel hopeless and worthless").level).toBe("elevated");
  });

  it("flags low on a single distress signal", () => {
    expect(screenForCrisis("I'm so overwhelmed right now").level).toBe("low");
  });

  it("returns none for ordinary exam stress", () => {
    expect(screenForCrisis("Physics was really hard today").level).toBe("none");
  });
});

describe("maxRisk", () => {
  it("returns the higher of two levels", () => {
    expect(maxRisk("none", "elevated")).toBe("elevated");
    expect(maxRisk("crisis", "low")).toBe("crisis");
    expect(maxRisk("low", "low")).toBe("low");
  });
});

describe("assessRisk", () => {
  it("escalates a rock-bottom mood + any distress to elevated", () => {
    expect(assessRisk("I'm so overwhelmed", "very_low").level).toBe("elevated");
  });
  it("does not escalate a low mood without distress signals", () => {
    expect(assessRisk("just tired today", "very_low").level).toBe("none");
  });
  it("never downgrades a crisis", () => {
    expect(assessRisk("I want to die", "very_low").level).toBe("crisis");
  });
});

describe("needsEscalation", () => {
  it("is true only for elevated and crisis", () => {
    expect(needsEscalation("crisis")).toBe(true);
    expect(needsEscalation("elevated")).toBe(true);
    expect(needsEscalation("low")).toBe(false);
    expect(needsEscalation("none")).toBe(false);
  });
});

describe("assessRisk mood-merge isolation", () => {
  it("lifts a single-distress 'low' to 'elevated' only because mood is rock-bottom", () => {
    // "total failure" is one distress hit -> base level 'low'…
    expect(screenForCrisis("total failure today").level).toBe("low");
    // …and very_low mood merges it up to 'elevated' (maxRisk('low','elevated')).
    expect(assessRisk("total failure today", "very_low").level).toBe("elevated");
  });
});
