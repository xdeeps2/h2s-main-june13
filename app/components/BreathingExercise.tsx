"use client";

import { useEffect, useState } from "react";

const PHASES = ["Breathe in", "Hold", "Breathe out", "Hold"];
const PHASE_MS = 4000;

/** Animated box-breathing guide; respects reduced-motion. */
export function BreathingExercise() {
  const [phase, setPhase] = useState(0);
  const [animate, setAnimate] = useState(true);

  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setAnimate(false);
      return;
    }
    const id = setInterval(() => setPhase((p) => (p + 1) % PHASES.length), PHASE_MS);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="card">
      <span className="eyebrow">Box breathing · 2 min</span>
      <div className="breath" style={{ marginTop: 8 }}>
        <div className="breath-circle" style={animate ? undefined : { animation: "none", transform: "scale(0.95)" }}>
          {animate ? PHASES[phase] : "Breathe"}
        </div>
        <p className="muted" style={{ fontSize: "0.84rem", textAlign: "center" }}>
          {animate ? "Follow the circle — in for 4, hold, out for 4, hold." : "Breathe slowly and evenly: in for 4, hold for 4, out for 4."}
        </p>
      </div>
    </div>
  );
}
