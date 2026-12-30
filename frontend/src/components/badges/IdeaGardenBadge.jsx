import { motion } from "motion/react";
import BadgeShell from "./BadgeShell";

export default function IdeaGardenBadge({ earned = true, how, size = 132 }) {
  return (
    <BadgeShell
      earned={earned}
      label="Idea Garden"
      how={how || "Grow an idea in the Idea Garden to 10+ upvotes."}
      size={size}
    >
      {({ hovered, reduced, uid }) => (
        <svg viewBox="0 0 140 140" className="h-full w-full" aria-hidden="true">
          <defs>
            <path id={`idea-top-${uid}`} d="M 22,66 A 48,48 0 0,1 118,66" />
            <path id={`idea-bot-${uid}`} d="M 22,76 A 48,48 0 0,0 118,76" />
          </defs>

          {/* Rounded stamp border */}
          <rect x="10" y="10" width="120" height="120" rx="28" fill="#bfe6e1" stroke="#1f2d2d" strokeWidth="2.5" />
          <rect x="17" y="17" width="106" height="106" rx="22" fill="#fff6e8" stroke="#1f2d2d" strokeWidth="2" strokeDasharray="5 4" />

          {/* Arched text */}
          <text fontFamily="Comfortaa, sans-serif" fontWeight="700" fontSize="11" fill="#117a7a" letterSpacing="1.1">
            <textPath href={`#idea-top-${uid}`} startOffset="50%" textAnchor="middle">
              IDEA GARDEN
            </textPath>
          </text>
          <text fontFamily="Comfortaa, sans-serif" fontWeight="700" fontSize="11" fill="#1f2d2d" letterSpacing="1.1">
            <textPath href={`#idea-bot-${uid}`} startOffset="50%" textAnchor="middle">
              10+ VOTES
            </textPath>
          </text>

          {/* Sparkles */}
          <motion.path
            d="M28 48 L30 53 L35 55 L30 57 L28 62 L26 57 L21 55 L26 53 Z"
            fill="#ffc857"
            stroke="#1f2d2d"
            strokeWidth="1.8"
            strokeLinejoin="round"
            style={{ transformOrigin: "28px 55px" }}
            animate={!reduced && hovered ? { scale: [1, 1.35, 1], rotate: [0, 45, 0] } : { scale: 1, rotate: 0 }}
            transition={{ duration: 0.5 }}
          />
          <motion.path
            d="M112 46 L114 50 L118 52 L114 54 L112 58 L110 54 L106 52 L110 50 Z"
            fill="#ff6b5b"
            stroke="#1f2d2d"
            strokeWidth="1.8"
            strokeLinejoin="round"
            style={{ transformOrigin: "112px 52px" }}
            animate={!reduced && hovered ? { scale: [1, 1.35, 1], rotate: [0, -45, 0] } : { scale: 1, rotate: 0 }}
            transition={{ duration: 0.5, delay: 0.08 }}
          />

          {/* Potted glowing lightbulb + smiling mint leaf */}
          <motion.g
            style={{ transformOrigin: "70px 82px" }}
            animate={!reduced && hovered ? { y: [0, -5, 0], scale: [1, 1.05, 1] } : { y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 360, damping: 14 }}
          >
            {/* Glowing bulb */}
            <circle cx="70" cy="64" r="20" fill="#ffc857" stroke="#1f2d2d" strokeWidth="2.5" />
            <path d="M58 55 A 14,14 0 0,1 72 48" fill="none" stroke="#fff6e8" strokeWidth="3.5" strokeLinecap="round" />
            {/* Bulb smile & eyes */}
            <circle cx="64" cy="64" r="2.6" fill="#1f2d2d" />
            <circle cx="76" cy="64" r="2.6" fill="#1f2d2d" />
            <path d="M66 70 Q70 74 74 70" fill="none" stroke="#1f2d2d" strokeWidth="2.2" strokeLinecap="round" />

            {/* Sprouting mint leaf */}
            <path d="M70 44 C70 34 80 28 88 32 C88 42 79 46 70 44 Z" fill="#bfe6e1" stroke="#1f2d2d" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M70 44 C68 36 60 32 54 36 C56 44 63 46 70 44 Z" fill="#117a7a" stroke="#1f2d2d" strokeWidth="2.4" strokeLinejoin="round" />

            {/* Terracotta / coral pot */}
            <rect x="54" y="81" width="32" height="7" rx="3" fill="#ff6b5b" stroke="#1f2d2d" strokeWidth="2.5" />
            <path d="M57 88 H83 L79 104 H61 Z" fill="#ff6b5b" stroke="#1f2d2d" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M61 91 H66 L64 101 H61 Z" fill="#fff6e8" opacity="0.35" />
          </motion.g>
        </svg>
      )}
    </BadgeShell>
  );
}
