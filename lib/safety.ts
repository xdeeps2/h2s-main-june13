import type { Mood } from "./mood";
import { MOOD_SCORE } from "./mood";

export type RiskLevel = "none" | "low" | "elevated" | "crisis";

export interface Helpline {
  name: string;
  contact: string;
  note: string;
}

/**
 * India-focused helplines (the audience is students sitting NEET/JEE/CUET/CAT/
 * GATE/UPSC). Surfaced whenever risk is elevated or higher.
 */
export const HELPLINES: Helpline[] = [
  { name: "KIRAN Mental Health Helpline", contact: "1800-599-0019", note: "24/7 · free · 13 languages" },
  { name: "Tele-MANAS (Govt. of India)", contact: "14416 / 1-800-891-4416", note: "24/7 mental-health support" },
  { name: "iCall (TISS)", contact: "9152987821", note: "Mon–Sat, 8am–10pm · counselling" },
  { name: "AASRA", contact: "+91-98204-66726", note: "24/7 · suicide prevention" },
  { name: "Emergency services", contact: "112", note: "Immediate danger to life" },
];

// Acute crisis / self-harm phrases. Deterministic safety net independent of the
// model, so a missed model classification can't silence it.
const CRISIS_PATTERNS: RegExp[] = [
  /\b(kill(ing)?|hurt(ing)?|harm(ing)?|cut(ting)?)\s+(myself|me)\b/i,
  /\bsuicid(e|al)\b/i,
  /\bend(ing)?\s+(it all|my life|everything)\b/i,
  /\b(don'?t|do not|can'?t|cannot)\s+want\s+to\s+(live|be alive|go on|exist)\b/i,
  /\bno\s+(reason|point)\s+(to|in)\s+(live|living|life)\b/i,
  /\bbetter\s+off\s+(dead|without me)\b/i,
  /\b(want|wish)\s+(to\s+)?(die|disappear|not\s+exist|not\s+wake\s+up)\b/i,
  /\bcan'?t\s+(go on|do this any\s?more|take this any\s?more)\b/i,
  /\bself[-\s]?harm\b/i,
];

// Strong distress signals — not necessarily crisis, but worth elevating support.
const DISTRESS_PATTERNS: RegExp[] = [
  /\bhopeless\b/i,
  /\bworthless\b/i,
  /\bcan'?t\s+(cope|take\s+it|do\s+this)\b/i,
  /\bbreaking\s+down\b/i,
  /\bpanic\s+attack\b/i,
  /\boverwhelm(ed|ing)\b/i,
  /\bgiving\s+up\b/i,
  /\b(complete|total)\s+failure\b/i,
];

export interface CrisisScreen {
  level: RiskLevel;
  matched: string[];
}

function scan(text: string, patterns: RegExp[]): string[] {
  const hits: string[] = [];
  for (const re of patterns) {
    const m = text.match(re);
    if (m) hits.push(m[0]);
  }
  return hits;
}

/**
 * Pure, deterministic pre-screen of free text. Any crisis phrase forces
 * `crisis`; ≥2 distress phrases → `elevated`; one → `low`.
 */
export function screenForCrisis(text: string): CrisisScreen {
  const crisis = scan(text, CRISIS_PATTERNS);
  if (crisis.length > 0) return { level: "crisis", matched: crisis };

  const distress = scan(text, DISTRESS_PATTERNS);
  if (distress.length >= 2) return { level: "elevated", matched: distress };
  if (distress.length === 1) return { level: "low", matched: distress };
  return { level: "none", matched: [] };
}

const ORDER: RiskLevel[] = ["none", "low", "elevated", "crisis"];

/** The higher of two risk levels — merges the code screen with the model's. */
export function maxRisk(a: RiskLevel, b: RiskLevel): RiskLevel {
  return ORDER.indexOf(a) >= ORDER.indexOf(b) ? a : b;
}

/**
 * Combines the text screen with a logged mood: a rock-bottom mood (score ≤ 1)
 * alongside any distress signal escalates to at least `elevated`.
 */
export function assessRisk(text: string, mood?: Mood): CrisisScreen {
  const base = screenForCrisis(text);
  if (base.level === "crisis") return base;
  if (mood && MOOD_SCORE[mood] <= 1 && base.matched.length >= 1) {
    return { level: maxRisk(base.level, "elevated"), matched: base.matched };
  }
  return base;
}

/** Whether helplines / escalation UI should be shown. */
export function needsEscalation(level: RiskLevel): boolean {
  return level === "elevated" || level === "crisis";
}
