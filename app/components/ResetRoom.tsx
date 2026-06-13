import { BreathingExercise } from "./BreathingExercise";

const GROUNDING = [
  "5 things you can see",
  "4 things you can touch",
  "3 things you can hear",
  "2 things you can smell",
  "1 thing you can taste",
];

/** Calm section: a breathing guide + a 5-4-3-2-1 grounding exercise. */
export function ResetRoom() {
  return (
    <div className="reset-grid">
      <BreathingExercise />
      <div className="card">
        <span className="eyebrow">5-4-3-2-1 grounding · 3 min</span>
        <p className="muted" style={{ fontSize: "0.84rem", margin: "8px 0 6px" }}>
          When your mind races, name:
        </p>
        <ol style={{ margin: 0, paddingLeft: 18 }}>
          {GROUNDING.map((g) => (
            <li key={g} style={{ margin: "5px 0", color: "var(--ink)" }}>
              {g}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
