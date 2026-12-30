import { motion } from "motion/react";
import BadgeShell from "./BadgeShell";

export default function IdeaGardenBadge({ earned = true, how, size = 136 }) {
  return (
    <BadgeShell
      earned={earned}
      label="Idea Garden"
      how={how || "Grow an idea in the Idea Garden to 10+ upvotes."}
      size={size}
    >
      {({ hovered, reduced }) => (
        <svg viewBox="0 0 160 160" className="h-full w-full" aria-hidden="true">
          {/* Rounded mint stamp frame & cream canvas */}
          <rect x="8" y="8" width="144" height="144" rx="30" fill="#bfe6e1" stroke="#1f2d2d" strokeWidth="2.8" />
          <rect x="16" y="16" width="128" height="128" rx="22" fill="#fff6e8" stroke="#1f2d2d" strokeWidth="2" strokeDasharray="5 4" />

          {/* Top ribbon pill: IDEA GARDEN */}
          <rect x="20" y="14" width="120" height="24" rx="12" fill="#117a7a" stroke="#1f2d2d" strokeWidth="2.4" />
          <text
            x="80"
            y="30.5"
            textAnchor="middle"
            fontFamily="Comfortaa, sans-serif"
            fontWeight="700"
            fontSize="12"
            fill="#fff6e8"
            letterSpacing="0.9"
          >
            IDEA GARDEN
          </text>

          {/* Bottom ribbon pill: 10+ VOTES */}
          <rect x="28" y="122" width="104" height="24" rx="12" fill="#ffc857" stroke="#1f2d2d" strokeWidth="2.4" />
          <text
            x="80"
            y="138.5"
            textAnchor="middle"
            fontFamily="Comfortaa, sans-serif"
            fontWeight="700"
            fontSize="12"
            fill="#1f2d2d"
            letterSpacing="1"
          >
            10+ VOTES
          </text>

          {/* Side sparkles cleanly clear of ribbons */}
          <motion.path
            d="M32 66 L34 71 L39 73 L34 75 L32 80 L30 75 L25 73 L30 71 Z"
            fill="#ffc857"
            stroke="#1f2d2d"
            strokeWidth="1.8"
            strokeLinejoin="round"
            style={{ transformOrigin: "32px 73px" }}
            animate={!reduced && hovered ? { scale: [1, 1.35, 1], rotate: [0, 45, 0] } : { scale: 1, rotate: 0 }}
            transition={{ duration: 0.5 }}
          />
          <motion.path
            d="M128 66 L130 71 L135 73 L130 75 L128 80 L126 75 L121 73 L126 71 Z"
            fill="#ff6b5b"
            stroke="#1f2d2d"
            strokeWidth="1.8"
            strokeLinejoin="round"
            style={{ transformOrigin: "128px 73px" }}
            animate={!reduced && hovered ? { scale: [1, 1.4, 1], rotate: [0, -45, 0] } : { scale: 1, rotate: 0 }}
            transition={{ duration: 0.5, delay: 0.08 }}
          />

          {/* Potted glowing lightbulb sprouting a bright mint leaf */}
          <motion.g
            style={{ transformOrigin: "80px 92px" }}
            animate={!reduced && hovered ? { y: [0, -4, 0], scale: [1, 1.05, 1] } : { y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 360, damping: 14 }}
          >
            {/* Mint sprout leaf */}
            <path
              d="M80 57 C79 47 88 41 97 44 C95 53 88 58 80 57 Z"
              fill="#bfe6e1"
              stroke="#1f2d2d"
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            <path
              d="M80 57 C79 49 71 45 64 48 C67 55 73 58 80 57 Z"
              fill="#117a7a"
              stroke="#1f2d2d"
              strokeWidth="2.3"
              strokeLinejoin="round"
            />

            {/* Glowing lightbulb */}
            <circle cx="80" cy="75" r="19" fill="#ffc857" stroke="#1f2d2d" strokeWidth="2.6" />
            <path d="M69 66 A 13,13 0 0,1 83 61" fill="none" stroke="#fff6e8" strokeWidth="3" strokeLinecap="round" />

            {/* Smiling face */}
            <circle cx="74" cy="74" r="2.5" fill="#1f2d2d" />
            <circle cx="86" cy="74" r="2.5" fill="#1f2d2d" />
            <path d="M76 80 Q80 84 84 80" fill="none" stroke="#1f2d2d" strokeWidth="2.2" strokeLinecap="round" />

            {/* Terracotta pot */}
            <rect x="65" y="92" width="30" height="6" rx="2.5" fill="#ff6b5b" stroke="#1f2d2d" strokeWidth="2.3" />
            <path
              d="M68 98 H92 L89 115 H71 Z"
              fill="#ff6b5b"
              stroke="#1f2d2d"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          </motion.g>
        </svg>
      )}
    </BadgeShell>
  );
}
