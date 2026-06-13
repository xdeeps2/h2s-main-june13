import type { AppData, JournalRecord } from "./types";
import { SEED } from "./seed";

/**
 * Privacy-first persistence: all data lives in the browser's localStorage and
 * never touches a server. On first load we hydrate from the seed.
 */

const KEY = "bolyaar:data:v1";
const EVENT = "bolyaar:update";

function persist(data: AppData): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(data));
  window.dispatchEvent(new Event(EVENT));
}

/** Load app data, hydrating from the seed on first run. SSR-safe. */
export function loadData(): AppData {
  if (typeof window === "undefined") return SEED;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) {
      persist(SEED);
      return SEED;
    }
    return JSON.parse(raw) as AppData;
  } catch {
    return SEED;
  }
}

export function saveData(data: AppData): void {
  try {
    persist(data);
  } catch {
    /* storage unavailable — ignore */
  }
}

/** Insert or replace the entry for its date (one journal entry per day). */
export function upsertJournal(entry: JournalRecord): AppData {
  const data = loadData();
  const journal = [...data.journal.filter((j) => j.date !== entry.date), entry].sort((a, b) =>
    a.date.localeCompare(b.date),
  );
  const next: AppData = { ...data, journal };
  saveData(next);
  return next;
}

/** Reset to the seeded demo data. */
export function resetData(): AppData {
  saveData(SEED);
  return SEED;
}

/** Subscribe to data changes (same-tab custom event + cross-tab storage event). */
export function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}
