"use client";

import { type FormEvent, useState } from "react";
import { MOODS, MOOD_EMOJI, MOOD_LABEL, type Mood } from "@/lib/mood";
import { todayISO } from "@/lib/dates";
import { upsertJournal } from "@/lib/store";
import { needsEscalation, type RiskLevel } from "@/lib/safety";
import type { Analysis, JournalRecord } from "@/lib/types";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "/bolyaar";

interface Props {
  onRisk?: (level: RiskLevel) => void;
}

export function JournalEntry({ onRisk }: Props) {
  const [text, setText] = useState("");
  const [mood, setMood] = useState<Mood | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!text.trim()) {
      setError("Write a line first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${BASE}/api/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, mood }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Couldn't read that just now.");
      const a = data as Analysis;
      const entry: JournalRecord = { id: `j-${todayISO()}`, date: todayISO(), mood: a.mood, text, analysis: a };
      // The store fires a change event → the dashboard re-renders (single source of truth).
      upsertJournal(entry);
      setAnalysis(a);
      if (needsEscalation(a.riskLevel)) onRisk?.(a.riskLevel);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <div className="field">
        <label htmlFor="journal">How&apos;s it going today, really?</label>
        <textarea
          id="journal"
          rows={3}
          maxLength={2000}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Bombed the physics mock, couldn't sleep…"
        />
      </div>

      <div className="mood-row" role="group" aria-label="Today's mood">
        {MOODS.map((m) => (
          <button
            type="button"
            key={m}
            className="mood-option"
            aria-pressed={mood === m}
            aria-label={MOOD_LABEL[m]}
            onClick={() => setMood(m)}
          >
            {MOOD_EMOJI[m]}
            <small>{MOOD_LABEL[m]}</small>
          </button>
        ))}
      </div>

      {error ? (
        <p className="muted" role="alert" style={{ color: "var(--bad)" }}>
          {error}
        </p>
      ) : null}

      <button className="btn btn--primary btn--block" type="submit" disabled={loading}>
        {loading ? "Reading…" : "Check in"}
      </button>

      {analysis ? (
        <div className="analysis-card fade-up" aria-live="polite">
          <p style={{ margin: "0 0 8px" }}>{analysis.reflection}</p>

          {analysis.stressTriggers.length > 0 ? (
            <div className="chips" style={{ marginBottom: 8 }}>
              {analysis.stressTriggers.map((t) => (
                <span className="chip" key={t}>
                  {t}
                </span>
              ))}
            </div>
          ) : null}

          {analysis.emotionalPatterns.length > 0 ? (
            <div className="chips" style={{ marginBottom: 10 }}>
              {analysis.emotionalPatterns.map((p) => (
                <span className="chip" key={p} style={{ borderColor: "var(--warn)", color: "var(--warn)" }}>
                  ⚠ {p}
                </span>
              ))}
            </div>
          ) : null}

          <div className="card" style={{ background: "var(--bg-2)" }}>
            <span className="eyebrow">{analysis.copingStrategy.title}</span>
            <ul>
              {analysis.copingStrategy.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>

          <div className="card" style={{ background: "var(--bg-2)", marginTop: 10 }}>
            <span className="eyebrow">
              {analysis.mindfulness.title} · {analysis.mindfulness.durationMinutes} min
            </span>
            <ul>
              {analysis.mindfulness.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>

          <p className="muted" style={{ marginTop: 10, fontSize: "0.86rem" }}>
            💜 {analysis.encouragement}
          </p>
        </div>
      ) : null}
    </form>
  );
}
