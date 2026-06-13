/**
 * Demo-stable date helpers. The app's notion of "today" is fixed to
 * `DEMO_TODAY` so countdowns and the "today" entry stay correct whenever the
 * demo is opened — unless `NEXT_PUBLIC_USE_REAL_DATE=true`.
 */

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const envToday = process.env.NEXT_PUBLIC_DEMO_TODAY;
export const DEMO_TODAY: string =
  envToday && ISO_DATE.test(envToday) ? envToday : "2026-06-13";

export const USE_REAL_DATE: boolean =
  process.env.NEXT_PUBLIC_USE_REAL_DATE === "true";

const MS_PER_DAY = 86_400_000;

function midnightUTC(iso: string): number {
  return Date.parse(`${iso}T00:00:00Z`);
}

/** The app's "today" as an ISO date string. */
export function todayISO(): string {
  if (USE_REAL_DATE) return new Date().toISOString().slice(0, 10);
  return DEMO_TODAY;
}

/** Whole days from `fromISO` to `toISO` (negative if `toISO` is earlier). */
export function daysBetween(fromISO: string, toISO: string): number {
  return Math.round((midnightUTC(toISO) - midnightUTC(fromISO)) / MS_PER_DAY);
}

/** Days from `fromISO` (default: today) until `targetISO`. */
export function daysUntil(targetISO: string, fromISO: string = todayISO()): number {
  return daysBetween(fromISO, targetISO);
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

/** "Mon", "Tue", … for an ISO date. */
export function weekdayShort(iso: string): string {
  return WEEKDAYS[new Date(`${iso}T00:00:00Z`).getUTCDay()];
}

/** "Jun 13" for an ISO date. */
export function shortDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
}
