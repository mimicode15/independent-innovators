import { motion } from "motion/react";
import BadgeShell from "./BadgeShell";

export default function ClubUnlockedBadge({
  earned = true,
  isPrivate = false,
  how,
  size = 136,
}) {
  return (
    <BadgeShell
      earned={earned}
      isPrivate={isPrivate}
      label="Club Unlocked"
      how={how || "Unlock an invite-only club with 3+ members."}
      size={size}
    >
      {({ hovered, reduced }) => (
        <svg viewBox="0 0 160 160" className="h-full w-full" aria-hidden="true">
          {/* Outer mint medallion & inner cream disk */}
          <circle cx="80" cy="76" r="68" fill="#bfe6e1" stroke="#1f2d2d" strokeWidth="2.8" />
          <circle cx="80" cy="76" r="56" fill="#fff6e8" stroke="#1f2d2d" strokeWidth="2.2" />

          {/* Popping blueprints, golden gear & star */}
          <motion.g
            style={{ transformOrigin: "80px 66px" }}
            animate={!reduced && hovered ? { y: [0, -7, 0] } : { y: 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 14 }}
          >
            <rect
              x="54"
              y="34"
              width="25"
              height="34"
              rx="4"
              transform="rotate(-12 66 51)"
              fill="#117a7a"
              stroke="#1f2d2d"
              strokeWidth="2.4"
            />
            <line x1="59" y1="45" x2="73" y2="42" stroke="#bfe6e1" strokeWidth="2.2" />
            <line x1="61" y1="52" x2="75" y2="49" stroke="#bfe6e1" strokeWidth="2.2" />

            <g transform="translate(97 48)">
              <circle cx="0" cy="0" r="12" fill="#ffc857" stroke="#1f2d2d" strokeWidth="2.4" />
              <circle cx="0" cy="0" r="4.5" fill="#fff6e8" stroke="#1f2d2d" strokeWidth="2.2" />
            </g>

            <path
              d="M80 20 L82.5 27 L89.5 29.5 L82.5 32 L80 39 L77.5 32 L70.5 29.5 L77.5 27 Z"
              fill="#ff6b5b"
              stroke="#1f2d2d"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
          </motion.g>

          {/* Open toolbox lid */}
          <motion.path
            d="M42 66 L118 66 L111 50 L49 50 Z"
            fill="#ff6b5b"
            stroke="#1f2d2d"
            strokeWidth="2.6"
            strokeLinejoin="round"
            style={{ transformOrigin: "42px 66px" }}
            animate={!reduced && hovered ? { rotate: [0, -14, 0] } : { rotate: 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 16 }}
          />

          {/* Toolbox base */}
          <rect x="40" y="66" width="80" height="36" rx="6" fill="#117a7a" stroke="#1f2d2d" strokeWidth="2.6" />
          <rect x="40" y="66" width="80" height="11" rx="3" fill="#bfe6e1" stroke="#1f2d2d" strokeWidth="2.5" />
          <rect x="73" y="71" width="14" height="12" rx="2.5" fill="#ffc857" stroke="#1f2d2d" strokeWidth="2.3" />

          {/* Bold bottom banner pill: CLUB UNLOCKED (upright, high-contrast, zero collision) */}
          <rect x="12" y="118" width="136" height="28" rx="14" fill="#117a7a" stroke="#1f2d2d" strokeWidth="2.6" />
          <text
            x="80"
            y="136.5"
            textAnchor="middle"
            fontFamily="Comfortaa, sans-serif"
            fontWeight="700"
            fontSize="11.5"
            fill="#fff6e8"
            letterSpacing="0.9"
          >
            CLUB UNLOCKED
          </text>
        </svg>
      )}
    </BadgeShell>
  );
}
