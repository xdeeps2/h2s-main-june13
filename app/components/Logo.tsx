/**
 * Bol Yaar mark — a glowing speech bubble with a voice waveform inside.
 * Pure inline SVG (no raster, scales to favicon). Works on a black canvas.
 */

export function LogoIcon({ size = 28, title = "Bol Yaar" }: { size?: number; title?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      role="img"
      aria-label={title}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="by-grad" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7C5CFF" />
          <stop offset="1" stopColor="#C45CFF" />
        </linearGradient>
        <filter id="by-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {/* speech bubble */}
      <path
        d="M24 6C13.5 6 5 13 5 21.6c0 4.9 2.8 9.3 7.2 12.1-.5 2.6-1.9 5-3.9 6.9 3.6-.3 7-1.6 9.9-3.7 1.8.5 3.8.8 5.8.8 10.5 0 19-7 19-15.6S34.5 6 24 6Z"
        stroke="url(#by-grad)"
        strokeWidth="2.5"
        strokeLinejoin="round"
        filter="url(#by-glow)"
      />
      {/* voice waveform */}
      <g stroke="url(#by-grad)" strokeWidth="2.6" strokeLinecap="round" filter="url(#by-glow)">
        <line x1="16" y1="20" x2="16" y2="24" />
        <line x1="20.5" y1="16" x2="20.5" y2="28" />
        <line x1="25" y1="13" x2="25" y2="31" />
        <line x1="29.5" y1="17" x2="29.5" y2="27" />
        <line x1="34" y1="20.5" x2="34" y2="23.5" />
      </g>
    </svg>
  );
}

export function LogoMark() {
  return (
    <span className="logo">
      <LogoIcon size={30} />
      <span className="logo-word">
        Bol<span className="logo-word-accent"> Yaar</span>
      </span>
    </span>
  );
}
