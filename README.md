# 🎙️ Bol Yaar — your AI exam-stress buddy

> **Bombed a mock? Brain fried? Bol yaar.**
>
> Talk for two minutes. Bol Yaar turns mood logs and journal vents into **hidden stress patterns, coping nudges, and burnout warnings** — for students grinding through NEET / JEE / CUET / CAT / GATE / UPSC.

**Challenge (PromptWars · Build with AI · H2S):** *Mental Wellness Tracker* — a GenAI tool that helps students monitor & improve mental well-being during high-stakes exams, surfacing **hidden stress triggers and emotional patterns that standard trackers miss**, via an empathetic, always-available conversational companion — **safely**.

`"Bol yaar"` = *"speak, friend"* (Hindi/Punjabi).

## What it does — the brief, delivered

| Brief asks for | Bol Yaar |
| --- | --- |
| Analyze journaling + mood logs | Daily check-in (mood + free text) → structured analysis (triggers, patterns, reflection, coping) |
| **Hidden patterns "standard trackers miss"** | A **deterministic correlation engine** finds: low-sleep↔mood drop, mood dips before mock tests, recurring triggers, and an early **burnout-risk** warning |
| Conversational, always-available companion | A **live voice companion** (OpenAI Realtime) you can call and talk to — primed with your own data — plus a text companion |
| Coping strategies · mindfulness · encouragement | Tailored coping steps, a **Reset Room** (box breathing + 5-4-3-2-1 grounding), warm encouragement |
| Safely | A code-level **crisis screen** (independent of the model) → calm support card with Indian helplines (KIRAN, Tele-MANAS, iCall, AASRA) |

## Positioning

Bol Yaar isn't a generic chatbot. It's an **exam-stress pattern detector with a voice companion**: the AI listens and reflects; a **deterministic, unit-tested engine** identifies the patterns, risk windows, and safe next steps.

## Demo mode (honest by design)

The principle is **fake the integration layer, keep the logic layer real.** Everything that does the actual thinking is real and inspectable; only external data sources are simulated for a reliable demo.

| Real & inspectable | Simulated for the demo |
| --- | --- |
| Correlation/pattern engine (`lib/correlations.ts`) | Apple Health import → **seeded** Auto-Health-Export-shaped data |
| Crisis safety screen + helplines (`lib/safety.ts`) | Journal analysis → deterministic **mock analyzer** (`USE_MOCK_AI=true`, schema-identical to the real model) |
| zod validation, local persistence, 44 unit tests | Weekly summary → deterministic template (not a live model call) |
| **Live OpenAI Realtime voice companion** | — |

> ℹ️ Bol Yaar is **designed to ingest Apple Health** data (via the Auto Health Export format); this demo uses a **seeded week** of data for judging. It does **not** perform real Apple Health sync, clinical diagnosis, or emergency response.

## The pattern engine (the differentiator)

`lib/correlations.ts` is pure, deterministic, and unit-tested. From the student's own entries + health data it derives, e.g.:

- *"On nights under 6h your mood averages 1.8/5 vs 3.4/5 — about a 1.6-point drop."*
- *"Your mood dips ~1.3 points in the 1–2 days before a mock test."*
- *"Physics anxiety shows up in 5 of your 6 toughest entries."*
- *Early warning:* *"Sleep and mood are sliding with NEET 18 days away and a mock in 2 days."*

## Live voice companion

Tap **Talk to Bol Yaar** → a real WebRTC voice call (OpenAI Realtime), with live captions, **primed with your context** so it references your real data. No function tools — pure conversation. The real `OPENAI_API_KEY` stays server-side; the browser only receives a short-lived ephemeral token. **If the key/mic/network is unavailable, the overlay gracefully falls back to "Type instead"** — voice can never break the app.

## Architecture

```
lib/
  mood · safety · insights · correlations · metrics   # pure logic (unit-tested)
  analyzer (mock) · schema (zod) · weekly · dates · health
  seed (Aivek Dvani's week) · store (localStorage) · voiceContext · realtimeClient
app/
  api/analyze        # journal → Analysis (mock by default, real optional)
  api/realtime/token # mints the ephemeral Realtime token (key stays server-side)
  components/         # Ultrahuman-style dashboard, voice overlay, journal, reset room, crisis card
tests/               # 44 vitest tests across the pure logic
```

## Run locally

```bash
npm install
cp .env.example .env.local   # optional — app runs fully without keys
npm run dev                  # http://localhost:3000/bolyaar
```

```bash
npm run test:run       # 44 unit tests
npm run test:coverage  # coverage report
npm run lint           # eslint (enforced in the build too)
npm run build          # production build
```

Add `OPENAI_API_KEY` to `.env.local` to enable the **live voice** companion.

## Tech stack

Next.js 15 (App Router, TypeScript, strict) · OpenAI Realtime + SDK · zod · plain CSS (no UI kit, no chart library — inline SVG) · vitest. Lean by design — efficiency and a small, readable codebase.

## Security · Accessibility · Testing

See [`SECURITY.md`](./SECURITY.md), and the in-code accessibility work (semantic HTML, `aria-live`, `role="alert"`, focus states, `prefers-reduced-motion`), and [`TESTING.md`](./TESTING.md).

## Live demo

**https://h2s.insidestealth.com/bolyaar**
