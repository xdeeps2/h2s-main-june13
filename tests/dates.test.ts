import { describe, it, expect } from "vitest";
import { daysBetween, daysUntil, weekdayShort, shortDate, todayISO, DEMO_TODAY } from "../lib/dates";

describe("date helpers", () => {
  it("daysBetween counts whole days with sign", () => {
    expect(daysBetween("2026-06-13", "2026-07-01")).toBe(18);
    expect(daysBetween("2026-07-01", "2026-06-13")).toBe(-18);
    expect(daysBetween("2026-06-13", "2026-06-13")).toBe(0);
  });

  it("uses the demo date as 'today' by default", () => {
    expect(DEMO_TODAY).toBe("2026-06-13");
    expect(todayISO()).toBe("2026-06-13");
  });

  it("daysUntil measures from demo today", () => {
    expect(daysUntil("2026-07-01")).toBe(18);
    expect(daysUntil("2026-06-15")).toBe(2);
  });

  it("formats weekday and short date", () => {
    expect(weekdayShort("2026-06-13")).toBe("Sat");
    expect(shortDate("2026-07-01")).toBe("Jul 1");
  });
});
