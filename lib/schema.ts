import { z } from "zod";
import { MOODS } from "./mood";

export const RISK_LEVELS = ["none", "low", "elevated", "crisis"] as const;

const moodEnum = z.enum(MOODS);
const riskEnum = z.enum(RISK_LEVELS);

/**
 * The analysis contract. Both the deterministic mock analyzer and the optional
 * real model must satisfy this exact schema — so they're drop-in compatible and
 * any model output is validated before we trust it.
 */
export const analysisSchema = z.object({
  mood: moodEnum,
  sentiment: z.number().min(-1).max(1),
  stressTriggers: z.array(z.string()),
  emotionalPatterns: z.array(z.string()),
  reflection: z.string().min(1),
  copingStrategy: z.object({
    title: z.string().min(1),
    steps: z.array(z.string().min(1)).min(1),
  }),
  mindfulness: z.object({
    title: z.string().min(1),
    durationMinutes: z.number().nonnegative(),
    steps: z.array(z.string().min(1)).min(1),
  }),
  encouragement: z.string().min(1),
  riskLevel: riskEnum,
});

export type AnalysisParsed = z.infer<typeof analysisSchema>;

/** Validated request body for the journal-analysis endpoint. */
export const analyzeInputSchema = z.object({
  text: z.string().trim().min(1, "Write a little first").max(2000),
  mood: moodEnum.optional(),
});

export type AnalyzeInput = z.infer<typeof analyzeInputSchema>;
