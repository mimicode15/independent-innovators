import { motion } from "motion/react";
import BadgeShell from "./BadgeShell";

export default function BuildStreakBadge({
  earned = true,
  isPrivate = false,
  days = 3,
  how,
  size = 136,
}) {
  const pillText = earned ? `${days} DAY STREAK` : "3-DAY STREAK";
  return (
    <BadgeShell
      earned={earned}
      isPrivate={isPrivate}
      label={earned ? `${days} Day Streak` : "Build Streak"}
      how={how || "Post or update a project, blog, idea, or tracker 3 days in a row."}
      size={size}
    >
      {({ hovered, reduced }) => (
        <svg viewBox="0 0 160 160" className="h-full w-full" aria-hidden="true">
          {/* Rounded teal shield */}
          <rect x="8" y="8" width="144" height="144" rx="30" fill="#117a7a" stroke="#1f2d2d" strokeWidth="2.8" />
          <path d="M26 22 H134" stroke="#bfe6e1" strokeWidth="4" strokeLinecap="round" opacity="0.45" />

          {/* Flickering geometric flame with safety goggles */}
          <motion.g
            style={{ transformOrigin: "80px 104px" }}
            animate={
              !reduced
                ? hovered
                  ? { scaleY: [1, 1.09, 0.96, 1.06, 1], scaleX: [1, 0.96, 1.04, 1] }
                  : { scaleY: [1, 1.03, 1] }
                : { scaleY: 1 }
            }
            transition={{
              duration: hovered ? 0.6 : 1.8,
              repeat: hovered ? 1 : Infinity,
              ease: "easeInOut",
            }}
          >
            <path
              d="M80 22 C96 40 114 56 112 80 C111 98 98 110 80 110 C62 110 49 98 48 80 C46 58 64 46 66 35 C71 42 75 33 80 22 Z"
              fill="#ff6b5b"
              stroke="#1f2d2d"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path
              d="M80 44 C90 56 100 66 99 82 C98 93 90 100 80 100 C70 100 62 93 61 82 C60 68 71 57 80 44 Z"
              fill="#ffc857"
              stroke="#1f2d2d"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />

            {/* Safety goggles */}
            <rect x="56" y="68" width="48" height="6" rx="2.5" fill="#1f2d2d" />
            <rect x="59" y="61" width="19" height="16" rx="5.5" fill="#bfe6e1" stroke="#1f2d2d" strokeWidth="2.5" />
            <rect x="82" y="61" width="19" height="16" rx="5.5" fill="#bfe6e1" stroke="#1f2d2d" strokeWidth="2.5" />
            <line x1="78" y1="69" x2="82" y2="69" stroke="#1f2d2d" strokeWidth="2.6" />
            <line x1="63" y1="66" x2="68" y2="66" stroke="#fff6e8" strokeWidth="2.3" strokeLinecap="round" />
            <line x1="86" y1="66" x2="91" y2="66" stroke="#fff6e8" strokeWidth="2.3" strokeLinecap="round" />
            <path d="M73 85 Q80 91 87 85" fill="none" stroke="#1f2d2d" strokeWidth="2.5" strokeLinecap="round" />
          </motion.g>

          {/* Bold, spacious bottom pill */}
          <rect x="16" y="114" width="128" height="28" rx="14" fill="#fff6e8" stroke="#1f2d2d" strokeWidth="2.6" />
          <text
            x="80"
            y="132.5"
            textAnchor="middle"
            fontFamily="Comfortaa, sans-serif"
            fontWeight="700"
            fontSize="12"
            fill="#1f2d2d"
            letterSpacing="0.8"
          >
            {pillText}
          </text>
        </svg>
      )}
    </BadgeShell>
  );
}
