/**
 * Saturn mark with forest body depth and accent-green rings.
 * Colors come from the backdrop so the Experience band can switch to cream.
 */
export default function SaturnLogo({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 240 160"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="planet-body-fill" cx="36%" cy="30%" r="72%">
          <stop offset="0%" stopColor="var(--planet-lit)" />
          <stop offset="48%" stopColor="var(--planet-body)" />
          <stop offset="100%" stopColor="var(--planet-shade)" />
        </radialGradient>
        <linearGradient id="planet-ring-fill" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--planet-ring)" />
          <stop offset="55%" stopColor="var(--planet-ring-deep)" />
          <stop offset="100%" stopColor="var(--planet-ring)" />
        </linearGradient>
      </defs>
      <g transform="translate(120 82) rotate(-20)">
        <ellipse cx="0" cy="0" rx="108" ry="34" fill="var(--planet-ring)" opacity="0.16" />
        <ellipse
          cx="0"
          cy="0"
          rx="100"
          ry="30"
          fill="none"
          stroke="url(#planet-ring-fill)"
          strokeWidth="16"
          opacity="0.92"
        />
        <ellipse
          cx="0"
          cy="0"
          rx="112"
          ry="36"
          fill="none"
          stroke="var(--planet-ring)"
          strokeWidth="3"
          opacity="0.7"
        />
        <ellipse
          cx="0"
          cy="0"
          rx="88"
          ry="24"
          fill="none"
          stroke="var(--planet-highlight)"
          strokeWidth="2.5"
          opacity="0.8"
        />
      </g>
      <circle cx="120" cy="78" r="46" fill="url(#planet-body-fill)" />
      <circle cx="120" cy="78" r="46" fill="none" stroke="var(--planet-shade)" strokeWidth="1.5" opacity="0.35" />
      <circle cx="106" cy="64" r="14" fill="var(--planet-highlight)" opacity="0.55" />
      <circle cx="108" cy="62" r="6" fill="#c8e86a" opacity="0.45" />
    </svg>
  );
}
