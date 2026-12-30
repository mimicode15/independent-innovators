import { motion } from "motion/react";
import BadgeShell from "./BadgeShell";

export default function ClubUnlockedBadge({ earned = true, how, size = 132 }) {
  return (
    <BadgeShell
      earned={earned}
      label="Club Unlocked"
      how={how || "Unlock an invite-only club with 3+ members."}
      size={size}
    >
      {({ hovered, reduced, uid }) => (
        <svg viewBox="0 0 140 140" className="h-full w-full" aria-hidden="true">
          <defs>
            <path id={`club-bot-${uid}`} d="M 18,74 A 52,52 0 0,0 122,74" />
          </defs>

          <circle cx="70" cy="70" r="64" fill="#bfe6e1" stroke="#1f2d2d" strokeWidth="2.5" />
          <circle cx="70" cy="70" r="56" fill="#fff6e8" stroke="#1f2d2d" strokeWidth="2" />

          {/* Arched bottom text */}
          <text fontFamily="Comfortaa, sans-serif" fontWeight="700" fontSize="10.8" fill="#117a7a" letterSpacing="1">
            <textPath href={`#club-bot-${uid}`} startOffset="50%" textAnchor="middle">
              CLUB UNLOCKED
            </textPath>
          </text>

          {/* Popping blueprints, gear & stars */}
          <motion.g
            style={{ transformOrigin: "70px 64px" }}
            animate={!reduced && hovered ? { y: [0, -7, 0] } : { y: 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 14 }}
          >
            {/* Blueprint roll */}
            <rect x="48" y="34" width="24" height="32" rx="4" transform="rotate(-12 60 50)" fill="#117a7a" stroke="#1f2d2d" strokeWidth="2.3" />
            <line x1="53" y1="44" x2="66" y2="41" stroke="#bfe6e1" strokeWidth="2" />
            <line x1="55" y1="50" x2="68" y2="47" stroke="#bfe6e1" strokeWidth="2" />

            {/* Golden gear */}
            <g transform="translate(86 46)">
              <circle cx="0" cy="0" r="11" fill="#ffc857" stroke="#1f2d2d" strokeWidth="2.3" />
              <circle cx="0" cy="0" r="4" fill="#fff6e8" stroke="#1f2d2d" strokeWidth="2" />
            </g>

            {/* Spark star */}
            <path d="M70 22 L72 28 L78 30 L72 32 L70 38 L68 32 L62 30 L68 28 Z" fill="#ff6b5b" stroke="#1f2d2d" strokeWidth="2" strokeLinejoin="round" />
          </motion.g>

          {/* Open toolbox lid */}
          <motion.path
            d="M36 62 L104 62 L98 48 L42 48 Z"
            fill="#ff6b5b"
            stroke="#1f2d2d"
            strokeWidth="2.5"
            strokeLinejoin="round"
            style={{ transformOrigin: "36px 62px" }}
            animate={!reduced && hovered ? { rotate: [0, -14, 0] } : { rotate: 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 16 }}
          />

          {/* Toolbox base */}
          <rect x="34" y="62" width="72" height="34" rx="6" fill="#117a7a" stroke="#1f2d2d" strokeWidth="2.5" />
          <rect x="34" y="62" width="72" height="10" rx="3" fill="#bfe6e1" stroke="#1f2d2d" strokeWidth="2.5" />
          {/* Gold clasp */}
          <rect x="64" y="67" width="12" height="11" rx="2.5" fill="#ffc857" stroke="#1f2d2d" strokeWidth="2.3" />
        </svg>
      )}
    </BadgeShell>
  );
}
