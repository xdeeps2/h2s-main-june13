import { NextResponse } from "next/server";
import { isSameOrigin } from "@/lib/serverOrigin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Mints a short-lived ephemeral client secret for the browser's Realtime
 * connection. The real OPENAI_API_KEY stays server-side and never leaves here.
 * Returns 503 when no key is configured → the client falls back to text.
 */
export async function POST(request: Request) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    return NextResponse.json({ error: "voice_unavailable" }, { status: 503 });
  }
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const model = process.env.OPENAI_REALTIME_MODEL || "gpt-realtime";
  let instructions = "";
  try {
    const body = await request.json();
    if (typeof body?.instructions === "string") instructions = body.instructions.slice(0, 6000);
  } catch {
    /* no body — fine */
  }

  try {
    const res = await fetch("https://api.openai.com/v1/realtime/client_secrets", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        session: {
          type: "realtime",
          model,
          instructions,
          audio: { output: { voice: "marin" } },
        },
      }),
    });

    if (!res.ok) {
      const detail = await res.text();
      console.error("realtime token error:", detail);
      return NextResponse.json({ error: "token_failed" }, { status: 502 });
    }

    const data = await res.json();
    const token =
      data?.value ?? data?.client_secret?.value ?? data?.client_secret?.token ?? data?.client_secret ?? null;

    if (!token) return NextResponse.json({ error: "no_token" }, { status: 502 });
    return NextResponse.json({ token, model });
  } catch (err) {
    console.error("realtime token exception:", err);
    return NextResponse.json({ error: "token_failed" }, { status: 502 });
  }
}
