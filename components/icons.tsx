const line = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

export const MicIcon = () => (
  <svg className="icon" {...line}>
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6" />
  </svg>
);

export const StopIcon = () => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden>
    <rect x="6" y="6" width="12" height="12" rx="1.5" fill="currentColor" />
  </svg>
);

export const PlayIcon = () => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden>
    <path d="M7 4v16l13-8z" fill="currentColor" />
  </svg>
);

export const CameraIcon = () => (
  <svg className="icon" {...line}>
    <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
    <circle cx="12" cy="13" r="3.5" />
  </svg>
);

/** Four screws: this is what makes a box look like a switchboard or a sign. */
export const Screws = () => (
  <>
    {["tl", "tr", "bl", "br"].map((corner) => (
      <svg key={corner} className={`screw ${corner}`} viewBox="0 0 12 12" aria-hidden>
        <circle cx="6" cy="6" r="5.5" fill="#cfc9b8" />
        <path d="M3 8.5 9 3.5" stroke="#7b7565" strokeWidth="1.5" />
      </svg>
    ))}
  </>
);
