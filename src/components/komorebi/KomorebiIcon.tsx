import React from "react";

export type KomorebiThemeMode = "forest" | "pixel" | "daylight";

/**
 * Official Komorebi app icon from aislingheart/komorebi/docs/assets/icon.svg
 * Deep forest squircle with golden sun, dappled light rays ("komorebi"), and twin canopies.
 */
export function KomorebiIcon({
  size = 48,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  const uid = React.useId().replace(/:/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 108 108"
      width={size}
      height={size}
      role="img"
      aria-label="Komorebi"
      className={className}
    >
      <defs>
        <clipPath id={`squircle-${uid}`}>
          <rect x="2" y="2" width="104" height="104" rx="24" ry="24" />
        </clipPath>
        <radialGradient id={`bg-glow-${uid}`} cx="50%" cy="36%" r="68%">
          <stop offset="0%" stopColor="#17382A" />
          <stop offset="100%" stopColor="#0E2119" />
        </radialGradient>
        <linearGradient id={`sun-grad-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FBD672" />
          <stop offset="100%" stopColor="#F2B93B" />
        </linearGradient>
      </defs>

      <g clipPath={`url(#squircle-${uid})`}>
        <rect x="2" y="2" width="104" height="104" fill={`url(#bg-glow-${uid})`} />
        <circle cx="54" cy="40" r="16" fill={`url(#sun-grad-${uid})`} />
        <path fill="#F6C453" fillOpacity="0.92" d="M42,62 h24 l-2.4,7 h-19.2 Z" />
        <path fill="#F6C453" fillOpacity="0.6" d="M44.5,73 h19 l-2,6 h-15 Z" />
        <path fill="#1E4B38" d="M25,48 h7 v40 h-7 Z" />
        <path fill="#1E4B38" d="M76,48 h7 v40 h-7 Z" />
        <path
          fill="#2E7D5B"
          d="M28.5,51 C17.5,51 15.5,34 26,28 C36,22 48.5,29.5 48.5,40.5 C48.5,47.5 39,51 28.5,51 Z"
        />
        <path
          fill="#2E7D5B"
          d="M79.5,51 C90.5,51 92.5,34 82,28 C72,22 59.5,29.5 59.5,40.5 C59.5,47.5 69,51 79.5,51 Z"
        />
      </g>

      <rect
        x="2.75"
        y="2.75"
        width="102.5"
        height="102.5"
        rx="23.25"
        ry="23.25"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.16"
        strokeWidth="1.5"
      />
    </svg>
  );
}
