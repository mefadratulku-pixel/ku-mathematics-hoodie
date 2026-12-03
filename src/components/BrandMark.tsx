import React from "react";

interface BrandMarkProps {
  className?: string;
  accent?: string;
  ink?: string;
}

/**
 * Custom geometric Sigma brand mark inspired by the Khulna University
 * Mathematics Discipline hoodie.
 */
export function BrandMark({
  className = "h-7 w-auto",
  accent = "#f94137",
  ink = "#e8d9c8",
}: BrandMarkProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        viewBox="0 0 36 36"
        fill="none"
        className="h-7 w-7 shrink-0"
        aria-hidden="true"
      >
        <rect
          x="1"
          y="1"
          width="34"
          height="34"
          rx="8"
          stroke={ink}
          strokeOpacity="0.22"
          strokeWidth="1.2"
        />
        <path
          d="M24.5 10H11.5L18.5 18L11.5 26H24.5"
          stroke={ink}
          strokeWidth="2.6"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <circle cx="26" cy="10" r="2.2" fill={accent} />
      </svg>
      <div className="flex items-baseline gap-1.5 leading-none">
        <span
          className="text-[17px] font-bold tracking-[-0.06em] uppercase"
          style={{ color: ink }}
        >
          MATH
        </span>
        <span
          className="text-[17px] font-bold tracking-[-0.06em] uppercase"
          style={{ color: accent }}
        >
          KU
        </span>
      </div>
    </div>
  );
}
