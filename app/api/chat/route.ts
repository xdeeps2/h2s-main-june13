import { NextResponse } from "next/server";
import { z } from "zod";
import { isSameOrigin } from "@/lib/serverOrigin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Conversational text companion. Calls the OpenAI model with a context-primed
 * system prompt (built client-side from the student's local data) + the full
 * conversation history, so replies are genuinely multi-turn and personalized.
 * Returns 503 when no key is set → the client uses its keyless fallback.
 */
const bodySchema = z.object({
  system: z.string().min(1).max(8000),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(2000),
      }),
    )
    .min(1)
    .max(24),
});

export async function POST(request: Request) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    return NextResponse.json({ error: "chat_unavailable" }, { status: 503 });
  }
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  try {
    const { default: OpenAI } = await import("openai");
    const client = new OpenAI();
    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      max_tokens: 220,
      temperature: 0.8,
      messages: [{ role: "system", content: parsed.data.system }, ...parsed.data.messages],
    });
    const reply = completion.choices[0]?.message?.content?.trim() || "I'm right here with you.";
    return NextResponse.json({ reply });
  } catch (err) {
    console.error("chat failed:", err);
    return NextResponse.json({ error: "chat_failed" }, { status: 502 });
  }
}
