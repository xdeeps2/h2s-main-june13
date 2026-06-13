/** Circular Calm-Index gauge (0–100) with the brand gradient. */
export function WellnessGauge({ score }: { score: number }) {
  const r = 58;
  const circumference = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, score)) / 100;
  const dash = circumference * pct;

  return (
    <div className="gauge" aria-hidden="true">
      <svg viewBox="0 0 132 132">
        <defs>
          <linearGradient id="gauge-grad" x1="0" y1="0" x2="132" y2="132" gradientUnits="userSpaceOnUse">
            <stop stopColor="#7C5CFF" />
            <stop offset="1" stopColor="#C45CFF" />
          </linearGradient>
        </defs>
        <circle cx="66" cy="66" r={r} fill="none" stroke="var(--elevated)" strokeWidth="9" />
        <circle
          cx="66"
          cy="66"
          r={r}
          fill="none"
          stroke="url(#gauge-grad)"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
          transform="rotate(-90 66 66)"
        />
      </svg>
      <div className="hero-score">
        <span className="hero-num">{score}</span>
        <span className="hero-of">/ 100</span>
      </div>
    </div>
  );
}
