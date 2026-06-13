import { NextResponse } from "next/server";
import { analyzeInputSchema, analysisSchema } from "@/lib/schema";
import { mockAnalyze } from "@/lib/analyzer";
import { isSameOrigin } from "@/lib/serverOrigin";
import type { AnalyzeInput } from "@/lib/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Analyze a journal entry into structured `Analysis`. Deterministic mock by
 * default (keyless, reliable). When USE_MOCK_AI=false a real model is used, and
 * any failure falls back to the schema-identical mock so the app never breaks.
 */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const parsed = analyzeInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your inputs.", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const input = parsed.data;
  const useMock = process.env.USE_MOCK_AI !== "false" || !process.env.OPENAI_API_KEY;

  if (useMock) {
    return NextResponse.json(mockAnalyze(input.text, input.mood));
  }

  try {
    return NextResponse.json(await realAnalyze(input));
  } catch (err) {
    console.error("real analyze failed, using mock:", err);
    return NextResponse.json(mockAnalyze(input.text, input.mood));
  }
}

const SYSTEM = `You are an empathetic analyst for a student wellness app. Read the journal entry and return ONLY JSON matching exactly this TypeScript type:
{ "mood": "very_low"|"low"|"neutral"|"good"|"great", "sentiment": number (-1..1), "stressTriggers": string[], "emotionalPatterns": string[], "reflection": string, "copingStrategy": {"title": string, "steps": string[]}, "mindfulness": {"title": string, "durationMinutes": number, "steps": string[]}, "encouragement": string, "riskLevel": "none"|"low"|"elevated"|"crisis" }
Be warm and non-clinical. Never diagnose. If self-harm risk, set riskLevel to "crisis".`;

async function realAnalyze(input: AnalyzeInput) {
  const { default: OpenAI } = await import("openai");
  const client = new OpenAI();
  const completion = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: SYSTEM },
      { role: "user", content: `Mood hint: ${input.mood ?? "unspecified"}\nEntry: ${input.text}` },
    ],
  });
  const raw = JSON.parse(completion.choices[0]?.message?.content || "{}");
  return analysisSchema.parse(raw);
}
