"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { loadData, subscribe } from "@/lib/store";
import { glow } from "@/lib/style";
import type { AppData } from "@/lib/types";
import { needsEscalation, type RiskLevel } from "@/lib/safety";
import { calmIndex } from "@/lib/metrics";
import { buildInsights, stressContributors } from "@/lib/correlations";
import { moodTrend } from "@/lib/insights";
import { weeklySummary } from "@/lib/weekly";
import { daysUntil } from "@/lib/dates";
import type { PillTone } from "./components/StatusPill";
import { LogoMark } from "./components/Logo";
import { WellnessGauge } from "./components/WellnessGauge";
import { StatusPill } from "./components/StatusPill";
import { InsightCards } from "./components/InsightCards";
import { MoodTimeline } from "./components/MoodTimeline";
import { HealthCards } from "./components/HealthCards";
import { ContributorBreakdown } from "./components/ContributorBreakdown";
import { WeeklyCard } from "./components/WeeklyCard";
import { JournalEntry } from "./components/JournalEntry";
import { ResetRoom } from "./components/ResetRoom";
import { CrisisCard } from "./components/CrisisCard";

// Lazy-loaded: keeps the voice/WebRTC + analyzer + zod out of the initial dashboard bundle.
const VoiceCall = dynamic(() => import("./components/VoiceCall").then((m) => m.VoiceCall), { ssr: false });

const TONE_TO_PILL: Record<"positive" | "info" | "attention", PillTone> = {
  positive: "ok",
  info: "info",
  attention: "attention",
};

export default function Home() {
  const [data, setData] = useState<AppData | null>(null);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [crisis, setCrisis] = useState(false);

  useEffect(() => {
    setData(loadData());
    return subscribe(() => setData(loadData()));
  }, []);

  const derived = useMemo(
    () =>
      data
        ? {
            calm: calmIndex(data),
            insights: buildInsights(data),
            trend: moodTrend(data.journal),
            contributors: stressContributors(data),
            weekly: weeklySummary(data),
            examIn: daysUntil(data.profile.examDate),
          }
        : null,
    [data],
  );

  function handleRisk(level: RiskLevel) {
    if (needsEscalation(level)) setCrisis(true);
  }

  if (!data || !derived) {
    return (
      <main className="app-shell">
        <p className="muted">Loading…</p>
      </main>
    );
  }

  const { profile } = data;
  const firstName = profile.name.split(" ")[0];

  return (
    <main className="app-shell">
      <header className="topbar">
        <LogoMark />
        <div className="countdown">
          <span className="eyebrow">{profile.exam} in</span>
          <br />
          <b>{derived.examIn} days</b>
        </div>
      </header>

      {crisis ? (
        <div style={{ marginBottom: 20 }}>
          <CrisisCard onClose={() => setCrisis(false)} />
        </div>
      ) : null}

      <section className="card hero">
        <span className="card-glow" style={glow("#7C5CFF")} />
        <WellnessGauge score={derived.calm.score} />
        <div className="hero-copy">
          <span className="eyebrow">Calm index · {firstName}</span>
          <h2>
            Bombed a mock? Brain fried? <span style={{ color: "var(--violet-2)" }}>Bol yaar.</span>
          </h2>
          <StatusPill tone={TONE_TO_PILL[derived.calm.tone]} label={derived.calm.status} />
          <p className="muted" style={{ marginTop: 8, fontSize: "0.88rem" }}>
            Talk for two minutes. Find the stress patterns hiding behind your prep.
          </p>
        </div>
      </section>

      <div className="talk-dock">
        <button className="btn btn--primary btn-cta" onClick={() => setVoiceOpen(true)}>
          🎙 Talk to Bol Yaar
        </button>
      </div>

      <section className="section">
        <h2 className="section-title">What&apos;s been messing with you</h2>
        <p className="section-sub">Patterns a mood slider would miss — pulled from your own words &amp; data.</p>
        <InsightCards insights={derived.insights} />
      </section>

      <section className="section two-col">
        <div className="card">
          <span className="eyebrow">Mood · last {derived.trend.length} days</span>
          <div style={{ marginTop: 10 }}>
            <MoodTimeline points={derived.trend} />
          </div>
        </div>
        <div className="card">
          <span className="eyebrow">What&apos;s driving your stress</span>
          <div style={{ marginTop: 12 }}>
            <ContributorBreakdown contributors={derived.contributors} />
          </div>
        </div>
      </section>

      <section className="section">
        <HealthCards health={data.health} />
      </section>

      <section className="section">
        <WeeklyCard summary={derived.weekly} />
      </section>

      <section className="section">
        <h2 className="section-title">Today&apos;s check-in</h2>
        <p className="section-sub">A line about your day — Bol Yaar reads it for hidden triggers.</p>
        <div className="card">
          <JournalEntry onRisk={handleRisk} />
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Reset Room</h2>
        <p className="section-sub">Two-minute resets for when it&apos;s all too much.</p>
        <ResetRoom />
      </section>

      <p className="disclaimer">
        Bol Yaar is a supportive companion for students — not a medical, diagnostic, or emergency service. Your
        journal stays on your device; health data is seeded for this demo.
      </p>

      {voiceOpen ? <VoiceCall data={data} onClose={() => setVoiceOpen(false)} onRisk={handleRisk} /> : null}
    </main>
  );
}
