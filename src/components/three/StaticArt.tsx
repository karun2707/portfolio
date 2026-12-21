/** Lightweight SVG stand-in for the 3D scenes: instant first paint + no-WebGL fallback. */
export default function StaticArt({ kind }: { kind: "hero" | "about" | "contact" }) {
  const offset = kind === "hero" ? "md:translate-x-[22%]" : "";
  return (
    <div className={`absolute inset-0 grid place-items-center ${offset}`}>
      <svg viewBox="-200 -200 400 400" className="h-[min(78vmin,620px)] w-[min(78vmin,620px)] opacity-70" fill="none">
        <defs>
          <radialGradient id={`g-${kind}`} cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#8b7cff" stopOpacity="0.22" />
            <stop offset="1" stopColor="#8b7cff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle r="190" fill={`url(#g-${kind})`} />
        <g stroke="#c9ccd4" strokeOpacity="0.28" strokeWidth="0.8">
          <circle r="150" />
          <ellipse rx="150" ry="52" transform="rotate(25)" />
          <ellipse rx="120" ry="34" transform="rotate(-40)" />
        </g>
        <g stroke="#8b7cff" strokeOpacity="0.6" strokeWidth="1">
          <polygon points="0,-78 68,-39 68,39 0,78 -68,39 -68,-39" />
          <path d="M0 -78 L0 78 M-68 -39 L68 39 M68 -39 L-68 39" />
        </g>
        <circle r="10" fill="#8b7cff" fillOpacity="0.85" />
      </svg>
    </div>
  );
}
