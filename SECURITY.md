# Security & Privacy

Bol Yaar handles sensitive mental-health data, so safety and privacy are first-class.

## Secrets
- `OPENAI_API_KEY` is read **only server-side** (`app/api/realtime/token`, `app/api/analyze`). It is never shipped to the browser or bundled into client code.
- For the live voice call, the browser receives a **short-lived ephemeral token** minted server-side via `POST /v1/realtime/client_secrets` — never the real key. WebRTC media flows browser↔OpenAI directly (not through our server).
- `.env` / `.env.local` are git-ignored; `.env.example` documents variables with no real values.

## Privacy (data minimization)
- The student's journal and mood data live **only in the browser's `localStorage`** — they are **never persisted on a server**. (`lib/store.ts`)
- Health data is **seeded locally** for the demo; there is no real Apple Health sync and no upload.

## Input validation
- Every API request body is validated with a **zod schema** (`lib/schema.ts`) before use; invalid input returns `400` with field errors and never reaches a model.
- Model output (when the real analyzer is enabled) is **re-validated** against the same zod schema before it's trusted.

## Safety guardrails (crisis handling)
- A **deterministic crisis screen** (`lib/safety.ts`) runs over journal text and voice transcripts, independent of the LLM, so a missed model classification can't silence it. It detects self-harm/hopelessness language and escalates a rock-bottom mood + distress.
- On elevated/crisis risk, the app surfaces a **calm, non-alarmist support card** with Indian helplines (KIRAN, Tele-MANAS, iCall, AASRA) and a grounding exercise.
- The voice/text persona is instructed to **never diagnose**, to stay supportive, and to direct users to professional help and helplines when distress is high.
- Clear disclaimer throughout: Bol Yaar is a **supportive companion, not a medical, diagnostic, or emergency service.**

## Robustness
- The live voice feature degrades gracefully: a missing key, denied mic, or network failure falls back to the text companion — it can never crash the app.
- Transport is HTTPS (Let's Encrypt) behind nginx.
