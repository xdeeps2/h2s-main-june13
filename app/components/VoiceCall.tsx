"use client";

import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { connectRealtime, type RealtimeSession } from "@/lib/realtimeClient";
import { buildVoiceInstructions } from "@/lib/voiceContext";
import { assessRisk, needsEscalation, type RiskLevel } from "@/lib/safety";
import { Companion } from "./Companion";
import type { AppData } from "@/lib/types";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "/bolyaar";

type Status = "connecting" | "live" | "text";
type Caption = { role: "user" | "ai"; text: string };

interface Props {
  data: AppData;
  onClose: () => void;
  onRisk?: (level: RiskLevel) => void;
}

export function VoiceCall({ data, onClose, onRisk }: Props) {
  const [status, setStatus] = useState<Status>("connecting");
  const [captions, setCaptions] = useState<Caption[]>([]);
  const [speaking, setSpeaking] = useState(false);
  const [announce, setAnnounce] = useState("");
  const sessionRef = useRef<RealtimeSession | null>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const assistantBuf = useRef("");
  const turnStarted = useRef(false);

  // Connect to the live voice session (graceful fallback to text on any failure).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const session = await connectRealtime({
          tokenUrl: `${BASE}/api/realtime/token`,
          instructions: buildVoiceInstructions(data),
          handlers: {
            onUserTranscript: (t) => {
              setCaptions((c) => [...c, { role: "user", text: t }]);
              setAnnounce(`You said: ${t}`);
              const r = assessRisk(t);
              if (needsEscalation(r.level)) onRisk?.(r.level);
            },
            onAssistantDelta: (d) => {
              setSpeaking(true);
              if (!turnStarted.current) {
                turnStarted.current = true;
                assistantBuf.current = d;
                setCaptions((c) => [...c, { role: "ai", text: assistantBuf.current }]);
              } else {
                assistantBuf.current += d;
                setCaptions((c) => {
                  const last = c[c.length - 1];
                  if (last && last.role === "ai") return [...c.slice(0, -1), { role: "ai", text: assistantBuf.current }];
                  return [...c, { role: "ai", text: assistantBuf.current }];
                });
              }
            },
            onAssistantDone: () => {
              if (assistantBuf.current) setAnnounce(`Bol Yaar said: ${assistantBuf.current}`);
              turnStarted.current = false;
              assistantBuf.current = "";
              setSpeaking(false);
            },
            onError: () => {
              if (!cancelled) setStatus("text");
            },
          },
        });
        if (cancelled) {
          session.stop();
          return;
        }
        sessionRef.current = session;
        setStatus("live");
      } catch {
        if (!cancelled) setStatus("text");
      }
    })();
    return () => {
      cancelled = true;
      sessionRef.current?.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Modal a11y: move focus into the dialog on open, restore it on close.
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    overlayRef.current?.focus();
    return () => previouslyFocused?.focus?.();
  }, []);

  function end() {
    sessionRef.current?.stop();
    onClose();
  }

  // Escape closes; Tab is trapped within the dialog.
  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") {
      end();
      return;
    }
    if (e.key !== "Tab") return;
    const focusables = overlayRef.current?.querySelectorAll<HTMLElement>(
      'button, [href], input, textarea, [tabindex]:not([tabindex="-1"])',
    );
    if (!focusables || focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  return (
    <div
      className="overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Talk to Bol Yaar"
      ref={overlayRef}
      tabIndex={-1}
      onKeyDown={onKeyDown}
    >
      {/* Off-screen live region: announces only completed utterances, not every token. */}
      <div className="sr-only" aria-live="polite">
        {announce}
      </div>
      <div className="overlay-card">
        {status === "text" ? (
          <>
            <p className="muted">Voice needs a mic and a connected key. No stress — let&apos;s just type.</p>
            <div style={{ width: "100%" }}>
              <Companion data={data} onRisk={onRisk} />
            </div>
            <button className="btn btn--block" onClick={onClose}>
              Close
            </button>
          </>
        ) : (
          <>
            <div className={`orb ${speaking ? "orb--speaking" : "orb--listening"}`} aria-hidden="true">
              <span className="orb-ring" />
              <span className="orb-core" />
            </div>
            <div className="eyebrow orb-state">
              {status === "connecting" ? "Connecting…" : speaking ? "Bol Yaar is speaking" : "Listening…"}
            </div>
            <div className="captions">
              {captions.length === 0 ? (
                <p className="muted caption-line">Say hi — Bol Yaar already knows how your week&apos;s been going.</p>
              ) : (
                captions.map((c, i) => (
                  <div key={`${c.role}-${i}`} className={`caption-line caption-${c.role}`}>
                    <b>{c.role === "user" ? "You" : "Bol Yaar"}</b>
                    {c.text}
                  </div>
                ))
              )}
            </div>
            <div className="overlay-actions">
              <button className="btn" onClick={() => setStatus("text")}>
                Type instead
              </button>
              <button className="btn btn--primary" onClick={end}>
                End
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
