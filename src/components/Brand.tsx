import React from "react";

/**
 * PixVox brand lockup.
 *
 * The mark is an isometric voxel cube in the PetRockStudios palette. It is drawn as
 * inline SVG (not an <img>) so it inherits crispness at any size and can be reused for
 * the splash, the empty state and the export dialogs without a network request.
 *
 * Palette: orange #ff7a18, orange-dark #d9530a, cream #fff3d6, ink #1d0b33.
 */

interface MarkProps {
  size?: number;
  className?: string;
  /** Drop the voxel subdivision when the mark is used below ~16px. */
  simple?: boolean;
}

export const PixVoxMark: React.FC<MarkProps> = ({ size = 20, className, simple = false }) => (
  <svg
    viewBox="0 0 48 48"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    focusable="false"
  >
    <path
      d="M24 6 L44 17 L24 28 L4 17 Z"
      fill="#ff7a18"
      stroke="#1d0b33"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M4 17 L24 28 L24 44 L4 33 Z"
      fill="#d9530a"
      stroke="#1d0b33"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M44 17 L24 28 L24 44 L44 33 Z"
      fill="#fff3d6"
      stroke="#1d0b33"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {!simple && (
      <g stroke="#1d0b33" strokeWidth="1" opacity="0.5" strokeLinecap="round">
        <path d="M14 11.5 L34 22.5" />
        <path d="M34 11.5 L14 22.5" />
        <path d="M4 25 L24 36" />
        <path d="M14 22.5 L14 38.5" />
        <path d="M44 25 L24 36" />
        <path d="M34 22.5 L34 38.5" />
      </g>
    )}
    <path
      d="M24 11 L34 16.5 L24 22 L14 16.5 Z"
      fill="#ffce00"
      stroke="#1d0b33"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
);

interface WordmarkProps {
  size?: "sm" | "md" | "lg";
  /** Show "by PetRockStudios" beside the name. */
  showStudio?: boolean;
  className?: string;
}

const SIZES = {
  sm: { mark: 16, text: "12px", gap: "6px" },
  md: { mark: 20, text: "15px", gap: "8px" },
  lg: { mark: 34, text: "28px", gap: "12px" },
} as const;

export const PixVoxWordmark: React.FC<WordmarkProps> = ({
  size = "md",
  showStudio = false,
  className = "",
}) => {
  const s = SIZES[size];
  return (
    <div className={`flex items-center ${className}`} style={{ gap: s.gap }}>
      <PixVoxMark size={s.mark} simple={size === "sm"} />
      <span
        style={{
          fontFamily: "var(--font-display)",
          fontSize: s.text,
          color: "var(--prs-accent)",
          letterSpacing: "0.02em",
          lineHeight: 1,
          // The site sets a hard ink shadow under its display type. Same here, one notch
          // tighter so it survives at 12px.
          textShadow: size === "sm" ? "1px 1px 0 var(--prs-ink)" : "2px 2px 0 var(--prs-ink)",
        }}
      >
        PIXVOX
      </span>
      {showStudio && (
        <span
          style={{
            fontFamily: "var(--font-retro)",
            fontSize: "11px",
            fontWeight: 600,
            color: "var(--prs-text-dim)",
            letterSpacing: "0.04em",
            textTransform: "uppercase",
          }}
        >
          PetRockStudios
        </span>
      )}
    </div>
  );
};

export default PixVoxWordmark;
