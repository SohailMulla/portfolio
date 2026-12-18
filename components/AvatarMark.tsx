/**
 * Generated avatar: an SM monogram inside the same gold wireframe geometry
 * the three.js hero uses. Pure inline SVG, so it stays crisp at any size.
 */
export default function AvatarMark() {
  return (
    <svg
      className="about__mark"
      viewBox="0 0 800 1000"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="SM monogram for Sohail Mulla"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="mark-bg" x1="0" y1="0" x2="0.7" y2="1">
          <stop offset="0" stopColor="#101319" />
          <stop offset="1" stopColor="#07080a" />
        </linearGradient>
        <linearGradient id="mark-gold" x1="0" y1="0" x2="0.85" y2="1">
          <stop offset="0" stopColor="#ffe7b0" />
          <stop offset="0.45" stopColor="#f0b34a" />
          <stop offset="1" stopColor="#a97a20" />
        </linearGradient>
        <radialGradient id="mark-glow" cx="0.5" cy="0.44" r="0.5">
          <stop offset="0" stopColor="#f0b34a" stopOpacity="0.22" />
          <stop offset="1" stopColor="#f0b34a" stopOpacity="0" />
        </radialGradient>
        <pattern id="mark-grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="#f3efe6" strokeOpacity="0.055" strokeWidth="1" />
        </pattern>
      </defs>

      <rect width="800" height="1000" fill="url(#mark-bg)" />
      <rect width="800" height="1000" fill="url(#mark-grid)" />
      <rect width="800" height="1000" fill="url(#mark-glow)" />

      <g fill="none" stroke="url(#mark-gold)">
        <circle cx="400" cy="470" r="250" strokeWidth="2" strokeOpacity="0.55" />
        <circle cx="400" cy="470" r="206" strokeWidth="1" strokeOpacity="0.32" strokeDasharray="3 11" />
        <ellipse
          cx="400"
          cy="470"
          rx="300"
          ry="112"
          strokeWidth="1.3"
          strokeOpacity="0.3"
          transform="rotate(-16 400 470)"
        />
        <ellipse
          cx="400"
          cy="470"
          rx="300"
          ry="112"
          strokeWidth="1.3"
          strokeOpacity="0.18"
          transform="rotate(42 400 470)"
        />
        <path
          d="M400 220 616 345v250L400 720 184 595V345z"
          strokeWidth="1.4"
          strokeOpacity="0.38"
        />
      </g>

      <text
        className="about__markText"
        x="400"
        y="478"
        textAnchor="middle"
        dominantBaseline="central"
        fill="url(#mark-gold)"
      >
        SM
      </text>

      <g stroke="#f0b34a" strokeOpacity="0.45" strokeWidth="2" fill="none">
        <path d="M44 44h36M44 44v36" />
        <path d="M756 44h-36M756 44v36" />
        <path d="M44 956h36M44 956v-36" />
        <path d="M756 956h-36M756 956v-36" />
      </g>
    </svg>
  );
}
