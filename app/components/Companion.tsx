"use client";

import { useMemo, useState } from "react";
import { mockAnalyze } from "@/lib/analyzer";
import { assessRisk, needsEscalation, type RiskLevel } from "@/lib/safety";
import { buildCompanionInstructions } from "@/lib/voiceContext";
import type { AppData } from "@/lib/types";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "/bolyaar";

type Msg = { role: "user" | "ai"; text: string };
const QUICK = ["I'm anxious", "I bombed a mock", "I can't sleep", "Help me focus"];

const CRISIS_REPLY =
  "That sounds really heavy, and I'm glad you told me. Please reach out to someone who can support you properly — KIRAN helpline is 1800-599-0019, any time. I'm right here too.";

/** Keyless fallback reply when the model isn't reachable — still warm + on-persona. */
function localReply(text: string): string {
  const a = mockAnalyze(text);
  return `${a.reflection} Try this — ${a.copingStrategy.title.toLowerCase()}: ${a.copingStrategy.steps[0].toLowerCase()}. ${a.encouragement}`;
}

/**
 * Conversational text companion: model-backed + context-primed via /api/chat,
 * with a keyless local fallback and a built-in crisis safety screen.
 */
export function Companion({ data, onRisk }: { data: AppData; onRisk?: (level: RiskLevel) => void }) {
  const firstName = data.profile.name.split(" ")[0];
  const [msgs, setMsgs] = useState<Msg[]>([
    { role: "ai", text: `Hey ${firstName}, I'm here. What's on your mind right now?` },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const system = useMemo(() => buildCompanionInstructions(data), [data]);

  async function send(textArg?: string) {
    const text = (textArg ?? input).trim();
    if (!text || busy) return;

    const risk = assessRisk(text);
    const history: Msg[] = [...msgs, { role: "user", text }];
    setMsgs(history);
    setInput("");
    if (needsEscalation(risk.level)) onRisk?.(risk.level);

    // Crisis: respond safely without round-tripping a model.
    if (risk.level === "crisis") {
      setMsgs((m) => [...m, { role: "ai", text: CRISIS_REPLY }]);
      return;
    }

    setBusy(true);
    try {
      const res = await fetch(`${BASE}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system,
          messages: history.map((m) => ({ role: m.role === "ai" ? "assistant" : "user", content: m.text })),
        }),
      });
      if (!res.ok) throw new Error("chat_unavailable");
      const json = (await res.json()) as { reply?: string };
      setMsgs((m) => [...m, { role: "ai", text: json.reply ?? localReply(text) }]);
    } catch {
      setMsgs((m) => [...m, { role: "ai", text: localReply(text) }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="chat" aria-live="polite">
        {msgs.map((m, i) => (
          <div key={`${m.role}-${i}`} className={`bubble bubble--${m.role}`}>
            {m.text}
          </div>
        ))}
        {busy ? (
          <div className="bubble bubble--ai" aria-label="Bol Yaar is typing">
            …
          </div>
        ) : null}
      </div>
      <div className="quick-replies">
        {QUICK.map((q) => (
          <button key={q} className="quick" onClick={() => send(q)} disabled={busy}>
            {q}
          </button>
        ))}
      </div>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <label htmlFor="companion-input" className="sr-only">
          Message Bol Yaar
        </label>
        <input
          id="companion-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type what's on your mind…"
          autoComplete="off"
          disabled={busy}
        />
        <button className="btn btn--primary" type="submit" disabled={busy}>
          Send
        </button>
      </form>
    </div>
  );
}
