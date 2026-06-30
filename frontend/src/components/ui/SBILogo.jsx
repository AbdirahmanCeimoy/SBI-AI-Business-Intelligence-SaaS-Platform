/**
 * SBI brand mark — inline SVG so gradients render correctly in all browsers.
 * The icon contains the gradient background rect, bar chart, trend line, and AI node.
 */
export default function SBILogo({ size = 48, className = '' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 256"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label="SBI logo"
    >
      <defs>
        <linearGradient id="sbiGradLogin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0"  stopColor="#6E69DD" />
          <stop offset="1"  stopColor="#5FCBD6" />
        </linearGradient>
        <radialGradient id="sbiGlowLogin" cx="0.3" cy="0.25" r="0.9">
          <stop offset="0"   stopColor="#ffffff" stopOpacity="0.35" />
          <stop offset="0.6" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Gradient background */}
      <rect width="256" height="256" rx="56" fill="url(#sbiGradLogin)" />
      <rect width="256" height="256" rx="56" fill="url(#sbiGlowLogin)" />

      {/* Ghost bar-chart columns */}
      <g fill="#ffffff" fillOpacity="0.32">
        <rect x="72"  y="150" width="26" height="44" rx="6" />
        <rect x="112" y="126" width="26" height="68" rx="6" />
        <rect x="152" y="100" width="26" height="94" rx="6" />
      </g>

      {/* Rising trend line */}
      <polyline
        points="85,158 125,134 165,108 196,80"
        fill="none"
        stroke="#ffffff"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Data nodes */}
      <g fill="#ffffff">
        <circle cx="85"  cy="158" r="8" />
        <circle cx="125" cy="134" r="8" />
        <circle cx="165" cy="108" r="8" />
      </g>

      {/* AI highlight node */}
      <circle cx="196" cy="80" r="16" fill="#ffffff" />
      <circle cx="196" cy="80" r="7.5" fill="#4A45A8" />
    </svg>
  );
}
