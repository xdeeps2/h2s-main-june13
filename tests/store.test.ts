import { describe, it, expect } from "vitest";
import { upsertJournal, resetData } from "../lib/store";
import { SEED } from "../lib/seed";
import type { JournalRecord } from "../lib/types";

// In the node test env there is no `window`, so the store reads from SEED and
// computes the merge purely (saveData is a no-op) — perfect for testing the logic.
const entry = (date: string, text: string): JournalRecord => ({ id: `t-${date}`, date, mood: "low", text });

describe("store.upsertJournal", () => {
  it("appends a new date and keeps the journal chronologically sorted", () => {
    const out = upsertJournal(entry("2026-06-20", "a new day"));
    expect(out.journal.length).toBe(SEED.journal.length + 1);
    const dates = out.journal.map((j) => j.date);
    expect(dates).toEqual([...dates].sort());
    expect(out.journal[out.journal.length - 1].date).toBe("2026-06-20");
  });

  it("replaces the entry for an existing date instead of duplicating it", () => {
    const out = upsertJournal(entry("2026-06-13", "rewritten today"));
    expect(out.journal.length).toBe(SEED.journal.length);
    const today = out.journal.filter((j) => j.date === "2026-06-13");
    expect(today).toHaveLength(1);
    expect(today[0].text).toBe("rewritten today");
  });
});

describe("store.resetData", () => {
  it("returns the seed data", () => {
    expect(resetData()).toEqual(SEED);
  });
});
