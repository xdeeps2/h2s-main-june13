import { describe, it, expect } from "vitest";
import { parseAutoHealthExport, mean, trend, recentHealth } from "../lib/health";
import type { HealthDay } from "../lib/types";

describe("parseAutoHealthExport", () => {
  it("maps Auto Health Export metrics into HealthDay rows", () => {
    const payload = {
      data: {
        metrics: [
          { name: "sleep_analysis", units: "hr", data: [{ date: "2026-06-13 00:00:00 +0000", qty: 5.6 }] },
          { name: "heart_rate_variability", units: "ms", data: [{ date: "2026-06-13 00:00:00 +0000", qty: 41 }] },
          { name: "step_count", units: "count", data: [{ date: "2026-06-13 00:00:00 +0000", qty: 3900 }] },
        ],
      },
    };
    const days = parseAutoHealthExport(payload);
    expect(days).toHaveLength(1);
    expect(days[0]).toMatchObject({ date: "2026-06-13", sleepHours: 5.6, hrv: 41, steps: 3900 });
  });

  it("handles an empty / malformed payload", () => {
    expect(parseAutoHealthExport({})).toHaveLength(0);
    expect(parseAutoHealthExport({ data: { metrics: [] } })).toHaveLength(0);
  });
});

describe("mean / trend / recentHealth", () => {
  it("mean rounds to 1 dp", () => {
    expect(mean([5.6, 5.1, 5.4])).toBe(5.4);
    expect(mean([])).toBe(0);
  });

  it("trend detects direction", () => {
    expect(trend([7, 6, 5])).toBe("down");
    expect(trend([5, 6, 7])).toBe("up");
    expect(trend([5, 5, 5])).toBe("flat");
  });

  it("recentHealth returns newest first", () => {
    const days: HealthDay[] = [
      { date: "2026-06-01", sleepHours: 7, hrv: 0, restingHR: 0, steps: 0, mindfulMinutes: 0 },
      { date: "2026-06-03", sleepHours: 6, hrv: 0, restingHR: 0, steps: 0, mindfulMinutes: 0 },
    ];
    expect(recentHealth(days, 1)[0].date).toBe("2026-06-03");
  });
});

describe("parseAutoHealthExport — aliases, merge, skips", () => {
  it("maps alias names and value fallbacks (asleep, Avg, mindfulness)", () => {
    const days = parseAutoHealthExport({
      data: {
        metrics: [
          { name: "asleep", data: [{ date: "2026-06-13", asleep: 6.2 }] },
          { name: "resting_heart_rate", data: [{ date: "2026-06-13", Avg: 66 }] },
          { name: "mindfulness", data: [{ date: "2026-06-13", qty: 10 }] },
        ],
      },
    });
    expect(days).toHaveLength(1);
    expect(days[0]).toMatchObject({ sleepHours: 6.2, restingHR: 66, mindfulMinutes: 10 });
  });

  it("merges multiple metrics for the same date into one row", () => {
    const days = parseAutoHealthExport({
      data: {
        metrics: [
          { name: "step_count", data: [{ date: "2026-06-13", qty: 5000 }] },
          { name: "hrv_sdnn", data: [{ date: "2026-06-13", qty: 44 }] },
        ],
      },
    });
    expect(days).toHaveLength(1);
    expect(days[0].steps).toBe(5000);
    expect(days[0].hrv).toBe(44);
  });

  it("ignores unknown metrics and skips points with no date or non-numeric value", () => {
    const days = parseAutoHealthExport({
      data: {
        metrics: [
          { name: "totally_unknown_metric", data: [{ date: "2026-06-13", qty: 1 }] },
          { name: "step_count", data: [{ date: "", qty: 5 }, { date: "2026-06-13" }] },
        ],
      },
    });
    expect(days).toHaveLength(0);
  });
});

describe("trend / mean edge branches", () => {
  it("trend is flat for <2 points and within the 5% dead-zone", () => {
    expect(trend([5])).toBe("flat");
    expect(trend([100, 103])).toBe("flat");
  });
  it("mean rounds half-up to one decimal", () => {
    expect(mean([5.6, 5.7])).toBe(5.7);
  });
});
