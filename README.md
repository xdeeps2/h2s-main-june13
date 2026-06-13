# 🎙️ Bol Yaar — your AI exam-stress buddy

> **Bombed a mock? Brain fried? Bol yaar.**
>
> Talk for two minutes. Bol Yaar turns your mood logs and journal vents into the **hidden stress patterns hiding behind your prep** — coping nudges, and burnout warnings — for students grinding through NEET, JEE, CUET, CAT, GATE and UPSC.

**Live:** https://h2s.insidestealth.com/bolyaar

## How Bol Yaar solves the challenge

The challenge asks for a Generative-AI tool that helps students monitor and improve their mental well-being during high-stakes exams — analyzing open-ended journaling and mood logs to surface hidden stress triggers and emotional patterns standard trackers miss, via a conversational, empathetic, always-available companion that delivers real-time coping strategies, adaptive mindfulness and motivational encouragement, safely. Bol Yaar delivers every part:

| The brief asks for… | Bol Yaar delivers |
| --- | --- |
| **Analyze open-ended journaling + mood logs** | A daily check-in (mood + free-text) is analyzed into structured signals — stress triggers, emotional patterns, sentiment, and a risk level. |
| **Uncover hidden stress triggers & emotional patterns "standard trackers miss"** | A deterministic **pattern-detection engine** correlates the student's own data to surface what a mood slider can't: low-sleep↔mood drop, mood dips in the 1–2 days *before* mock tests, recurring-trigger frequency, and an **early burnout-risk warning**. |
| **Conversational, hyper-personalized, always-available companion** | A **live voice companion** (OpenAI Realtime) you can call and talk to — primed with your own mood, sleep, triggers and exam countdown — plus a context-aware text companion. |
| **Real-time coping strategies · adaptive mindfulness · motivational encouragement** | Every entry returns a tailored coping plan, an **adaptive mindfulness exercise** (box-breathing vs grounding, chosen from the entry's signals), and warm encouragement; a **Reset Room** offers guided breathing + 5-4-3-2-1 grounding. |
| **Safely** | A deterministic **crisis-safety screen** (independent of the model, so it can't be silenced by a missed classification) detects self-harm/distress and surfaces a calm support card with Indian helplines (KIRAN, Tele-MANAS, iCall, AASRA). Never diagnoses; clearly directs to professional help. |

It also pulls lifestyle/biometric context (sleep, HRV, resting HR, steps, mindful minutes) — designed to ingest **Apple Health** data via the Auto Health Export format — and correlates it with mood, because exam burnout shows up in the body before the journal.

## Why it's different

Bol Yaar isn't a generic chatbot. It's an **exam-stress pattern detector with a voice companion**: the AI listens and reflects, while a **deterministic, fully unit-tested engine** does the pattern detection, risk assessment, and safe next-steps — so the insights are correct, reproducible, and trustworthy, not model guesswork.

## Architecture

```
lib/
  correlations.ts   # the pattern engine: sleep↔mood, pre-mock dip, triggers, early warning
  safety.ts         # deterministic crisis/distress screen + Indian helplines
  metrics.ts        # Calm Index (0–100) from recent mood/sleep/HRV
  analyzer.ts       # NLP analyzer → structured Analysis (zod-validated; optional live model)
  insights · weekly · health · dates · mood · util · seed · store · voiceContext · realtimeClient
app/
  api/analyze · api/chat · api/realtime/token   # server-side; the API key never reaches the browser
  components/        # Ultrahuman-style dashboard, live voice overlay, journal, reset room, crisis card
tests/               # 67 unit tests across the deterministic core
```

## Efficiency & performance

Engineered to be fast and lean:

- **Memoized derived state** — the dashboard recomputes the whole engine only when data changes (`useMemo`), never per render, from a single store source-of-truth.
- **Lazy-loaded voice** — the WebRTC/voice + analyzer code is `dynamic()`-imported into a separate chunk, fetched only when the call opens, keeping the initial dashboard bundle small.
- **One structured AI call per analysis** — the deterministic engine does the rest in O(n) over a handful of entries; the live voice is a single session. No redundant model round-trips.
- **Zero heavy dependencies** — no chart library, no UI kit, no state manager. Charts are inline SVG; styling is plain CSS.
- **On-device storage** — journals live in `localStorage`, so there are no database round-trips and no server persistence latency.

## Security & privacy

The `OPENAI_API_KEY` is read **only server-side**; the browser receives a short-lived **ephemeral token** for the voice call, never the key. Requests are zod-validated and origin-guarded. Journals stay **on the device** — never persisted to a server. See [`SECURITY.md`](./SECURITY.md).

## Accessibility

Semantic HTML, labelled inputs, `aria-live` regions, `role="alert"` crisis messaging, full keyboard support with a focus-trapped voice dialog, visible focus states, AA-contrast dark theme, and `prefers-reduced-motion` support throughout.

## Testing

67 Vitest unit tests cover the deterministic core — safety, correlation engine, analyzer schema-validity, Calm Index, weekly summary, dates, health parsing, and the store. See [`TESTING.md`](./TESTING.md).

```bash
npm install && npm run dev   # http://localhost:3000/bolyaar
npm run test:run             # unit tests
npm run build                # production build (lint enforced)
```

## Tech stack

Next.js 15 (App Router, strict TypeScript) · OpenAI Realtime + SDK · zod · plain CSS · Vitest.

> Runs fully without any keys (a deterministic NLP analyzer + a demo dataset power the experience); set `OPENAI_API_KEY` to enable the live voice and conversational AI. Designed to ingest Apple Health data; ships with a demo dataset for evaluation.
