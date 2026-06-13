# Testing

```bash
npm run test:run        # all tests
npm run test:coverage   # with coverage report
```

**44 unit tests** (vitest) cover the deterministic core — the part that must always be correct. We test the *logic*, not the LLM: model output is non-deterministic, but the safety, correlation and analysis decisions made from it must be exact.

## Coverage by module

| Suite | What it verifies |
| --- | --- |
| `tests/safety.test.ts` | Crisis vs distress vs none; `maxRisk`; mood-based escalation (`assessRisk`); `needsEscalation`. Includes inflected self-harm phrasing ("hurting myself"). |
| `tests/correlations.test.ts` | The showcase patterns on the seed: low-sleep mood drop (1.8 vs 3.4 → **1.6**), pre-mock dip (**1.3**), physics anxiety in **5 of 6** high-stress entries, **early-warning** active; empty-data guards. |
| `tests/insights.test.ts` | Mood trend ordering; trigger frequency merge/rank/ties; average mood; journaling streak incl. gaps & empty. |
| `tests/analyzer.test.ts` | Keyword→trigger mapping; burnout pattern; **every output is zod-schema-valid** (drop-in compatible with the real model); crisis flagging. |
| `tests/metrics.test.ts` | Calm Index range/tone on the seed; empty-data safety. |
| `tests/dates.test.ts` | `daysBetween`/`daysUntil` from the fixed demo date; weekday/short-date formatting. |
| `tests/weekly.test.ts` | Deterministic weekly summary (avg mood **2.6**, top trigger surfaced). |
| `tests/health.test.ts` | Auto-Health-Export JSON parsing; mean/trend/recent helpers; malformed-payload guard. |

## Manual / runtime checks (verified)
- `/bolyaar` loads cleanly with **no console errors**; seed hydrates into localStorage.
- Dashboard shows the gauge, mood timeline, trigger breakdown, health cards, weekly summary, early-warning, and 3–5 insight cards with the expected numbers.
- Journal entry → analysis → live dashboard update.
- Crisis phrase ("I can't go on like this") → calm CrisisCard with helplines + de-escalating reply.
- Voice overlay opens and, without a key, falls back to "Type instead" — never crashes.
- `npm run build` passes (lint enforced, types valid).
