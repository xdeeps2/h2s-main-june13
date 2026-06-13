import type { Analysis } from "./types";
import type { Mood } from "./mood";
import { MOOD_SCORE } from "./mood";
import { analysisSchema } from "./schema";
import { assessRisk } from "./safety";

/**
 * Deterministic, keyless analyzer. Maps free-text journal vents to the SAME
 * structured `Analysis` shape the real model would return (validated by zod),
 * so the app is fully demoable without an API key. Swap to the real model by
 * setting `USE_MOCK_AI=false`.
 */

interface Rule {
  test: RegExp;
  trigger?: string;
  pattern?: string;
}

const RULES: Rule[] = [
  { test: /physics/i, trigger: "physics anxiety" },
  { test: /chemistr/i, trigger: "chemistry anxiety" },
  { test: /\bmaths?\b|calculus|algebra/i, trigger: "maths anxiety" },
  { test: /mock|test tomorrow|exam tomorrow|paper tomorrow/i, trigger: "mock test pressure" },
  { test: /(couldn'?t|can'?t|didn'?t|barely|hardly|no)\s+sleep|insomnia|sleepless|poor sleep/i, trigger: "poor sleep" },
  { test: /parent|\bmom\b|\bmum\b|\bdad\b|family|father|mother|relatives/i, trigger: "family pressure" },
  { test: /rank|marks|\bscore\b|cutoff|percentile|topper|selection|behind|compar/i, trigger: "performance pressure" },
  { test: /everyone|others are|\bpeers?\b|classmates/i, trigger: "peer comparison" },
  { test: /burnt?\s?out|burn ?out|exhaust|drained|fried|can'?t focus|no motivation|no energy/i, pattern: "burnout risk" },
];

const POSITIVE = /\b(good|great|calm|better|relieved|confident|enjoyed|happy|proud|steady|productive|myself again)\b/gi;
const NEGATIVE = /\b(bad|terrible|awful|worst|hate|cry|crying|stress(ed)?|anxious|tired|sad|fail(ed)?|hopeless|behind|underprepared|overwhelmed|useless|falling)\b/gi;

function countMatches(text: string, re: RegExp): number {
  return (text.match(re) ?? []).length;
}

function inferMood(text: string): Mood {
  const score = countMatches(text, POSITIVE) - countMatches(text, NEGATIVE);
  if (score <= -2) return "very_low";
  if (score === -1) return "low";
  if (score === 0) return "neutral";
  if (score === 1) return "good";
  return "great";
}

const COPING: Record<string, { title: string; steps: string[] }> = {
  "poor sleep": {
    title: "Protect tonight's sleep",
    steps: ["Stop studying 45 min before bed", "Phone out of the room, lights low", "4-7-8 breathing as you lie down"],
  },
  "physics anxiety": {
    title: "Shrink the physics mountain",
    steps: ["Pick one topic you half-know, not the scariest", "One 25-min focused block, then a real break", "Write down the 3 formulas you actually used"],
  },
  "mock test pressure": {
    title: "Reframe the mock",
    steps: ["A mock is data, not a verdict", "Note 2 things to fix, not 10", "Plan one small win for tomorrow"],
  },
  "performance pressure": {
    title: "Step off the comparison treadmill",
    steps: ["Mute the rank chatter for today", "Compare to your own last week, not others", "List 3 things that went right"],
  },
  "family pressure": {
    title: "Set a gentle boundary",
    steps: ["Tell them one honest sentence about today", "Ask for 30 minutes of quiet", "Their worry isn't your worth"],
  },
};

const DEFAULT_COPING = {
  title: "One small reset",
  steps: ["Name the feeling in a single word", "Water, and unclench your jaw", "Do the next 10-minute thing, not the whole syllabus"],
};

const BOX_BREATHING = {
  title: "Box breathing",
  durationMinutes: 2,
  steps: ["Inhale for 4", "Hold for 4", "Exhale for 4", "Hold for 4 — repeat 6 times"],
};
const GROUNDING = {
  title: "5-4-3-2-1 grounding",
  durationMinutes: 3,
  steps: ["5 things you can see", "4 you can touch", "3 you can hear", "2 you can smell", "1 you can taste"],
};

const TOPIC_PHRASE: Record<string, string> = {
  "physics anxiety": "physics",
  "mock test pressure": "the next mock",
  "poor sleep": "running on no sleep",
  "family pressure": "pressure from home",
  "performance pressure": "ranks and comparisons",
  "peer comparison": "comparing yourself to everyone else",
  "chemistry anxiety": "chemistry",
  "maths anxiety": "maths",
};

function dedupe(values: string[]): string[] {
  return Array.from(new Set(values));
}

/** Analyze one journal entry into a validated `Analysis`. */
export function mockAnalyze(text: string, mood?: Mood): Analysis {
  const triggers: string[] = [];
  const patterns: string[] = [];
  for (const rule of RULES) {
    if (!rule.test.test(text)) continue;
    if (rule.trigger) triggers.push(rule.trigger);
    if (rule.pattern) patterns.push(rule.pattern);
  }
  const stressTriggers = dedupe(triggers);
  const emotionalPatterns = dedupe(patterns);

  const finalMood = mood ?? inferMood(text);
  const sentiment = Math.round(((MOOD_SCORE[finalMood] - 3) / 2) * 100) / 100;

  const top = stressTriggers[0] ?? emotionalPatterns[0];
  const reflection = top
    ? `It sounds like ${TOPIC_PHRASE[top] ?? "a lot"} is weighing on you right now — that makes complete sense with everything you're carrying.`
    : "Thanks for checking in with yourself today — noticing how you feel is real work.";

  const copingStrategy = (top && COPING[top]) || DEFAULT_COPING;
  const mindfulness =
    stressTriggers.includes("poor sleep") || emotionalPatterns.includes("burnout risk") ? BOX_BREATHING : GROUNDING;

  const encouragement =
    MOOD_SCORE[finalMood] <= 2
      ? "One hard day isn't the story of your prep. You showed up here — that counts."
      : "Nice — protect this steadier energy. Small consistent days win this.";

  const riskLevel = assessRisk(text, finalMood).level;

  const analysis: Analysis = {
    mood: finalMood,
    sentiment,
    stressTriggers,
    emotionalPatterns,
    reflection,
    copingStrategy: { title: copingStrategy.title, steps: [...copingStrategy.steps] },
    mindfulness: { ...mindfulness, steps: [...mindfulness.steps] },
    encouragement,
    riskLevel,
  };

  // Guarantee the same contract as the real model.
  return analysisSchema.parse(analysis);
}
