import type { AppData } from "./types";
import { calmIndex } from "./metrics";
import { buildInsights } from "./correlations";
import { triggerFrequency } from "./insights";
import { daysUntil } from "./dates";
import { MOOD_LABEL } from "./mood";

/**
 * A compact, factual summary of what we know about the student — shared by the
 * voice and text companions so both respond in genuine context.
 */
export function buildContextSummary(data: AppData): string {
  const { profile } = data;
  const examIn = daysUntil(profile.examDate);
  const calm = calmIndex(data);
  const topInsight = buildInsights(data)[0]?.detail ?? "";
  const topTriggers = triggerFrequency(data.journal)
    .slice(0, 3)
    .map((t) => t.trigger)
    .join(", ");
  const recentHealth = [...data.health].sort((a, b) => b.date.localeCompare(a.date))[0];
  const recent = [...data.journal]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3)
    .map((r) => `${r.date}: ${MOOD_LABEL[r.mood].toLowerCase()} — "${r.text}"`)
    .join(" | ");

  return [
    `Student: ${profile.name}, ${profile.age}, preparing for ${profile.exam} — ${examIn} days away.`,
    `Calm Index: ${calm.score}/100 (${calm.status}).`,
    topTriggers ? `Recurring stressors: ${topTriggers}.` : "",
    recentHealth ? `Last night's sleep ~${recentHealth.sleepHours}h, HRV ${recentHealth.hrv}ms.` : "",
    topInsight ? `Key pattern: ${topInsight}` : "",
    recent ? `Recent check-ins: ${recent}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

const SAFETY_LINE =
  "You are NOT a therapist or doctor and never diagnose. If they mention self-harm or sound in real danger, gently and clearly urge them to contact a helpline (KIRAN 1800-599-0019) or a trusted adult right now.";

/** System instructions for the live voice companion. */
export function buildVoiceInstructions(data: AppData): string {
  const first = data.profile.name.split(" ")[0];
  return [
    `You are Bol Yaar ("speak, friend"), a warm, calm, empathetic voice companion for ${first}, an Indian exam aspirant.`,
    SAFETY_LINE,
    `Speak naturally and briefly, like a friend on a call — usually 1 to 3 sentences. Use the Indian exam context (coaching, mock tests, ranks, parental expectations, peer comparison) when relevant, and reference what you know below when it helps.`,
    `What you currently know about ${first}:`,
    buildContextSummary(data),
    `Open by warmly greeting ${first} by name and asking how they're really doing right now.`,
  ].join("\n");
}

/** System instructions for the text-chat companion — same persona, texting style. */
export function buildCompanionInstructions(data: AppData): string {
  const first = data.profile.name.split(" ")[0];
  return [
    `You are Bol Yaar ("speak, friend"), a warm, empathetic text companion for ${first}, an Indian exam aspirant. You text like a caring friend.`,
    SAFETY_LINE,
    `Reply in 1 to 3 short sentences. Be warm and specific — reference what you genuinely know about ${first} below when relevant, and offer one small practical coping nudge when it fits. Don't lecture or list.`,
    `What you currently know about ${first}:`,
    buildContextSummary(data),
  ].join("\n");
}
