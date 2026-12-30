import { motion } from "motion/react";
import BadgeShell from "./BadgeShell";

export default function BuildStreakBadge({
  earned = true,
  days = 3,
  how,
  size = 132,
}) {
  const pillText = earned ? `${days} DAY STREAK` : "3-DAY STREAK";
  return (
    <BadgeShell
      earned={earned}
      label={earned ? `${days} Day Streak` : "Build Streak"}
      how={how || "Post or update a project, blog, idea, or tracker 3 days in a row."}
      size={size}
    >
      {({ hovered, reduced }) => (
        <svg viewBox="0 0 140 140" className="h-full w-full" aria-hidden="true">
          {/* Hex/shield background */}
          <rect x="10" y="10" width="120" height="120" rx="26" fill="#117a7a" stroke="#1f2d2d" strokeWidth="2.5" />
          <path d="M24 22 H116" stroke="#bfe6e1" strokeWidth="4" strokeLinecap="round" opacity="0.45" />

          {/* Flickering geometric flame */}
          <motion.g
            style={{ transformOrigin: "70px 88px" }}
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
              d="M70 20 C84 36 100 50 98 72 C97 88 86 98 70 98 C54 98 43 88 42 72 C40 52 56 42 58 32 C62 38 66 30 70 20 Z"
              fill="#ff6b5b"
              stroke="#1f2d2d"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M70 40 C79 51 87 60 86 74 C85 84 79 90 70 90 C61 90 55 84 54 74 C53 62 63 52 70 40 Z"
              fill="#ffc857"
              stroke="#1f2d2d"
              strokeWidth="2.3"
              strokeLinejoin="round"
            />

            {/* Tiny safety goggles */}
            <rect x="49" y="61" width="42" height="5" rx="2" fill="#1f2d2d" />
            <rect x="52" y="55" width="16" height="14" rx="5" fill="#bfe6e1" stroke="#1f2d2d" strokeWidth="2.4" />
            <rect x="72" y="55" width="16" height="14" rx="5" fill="#bfe6e1" stroke="#1f2d2d" strokeWidth="2.4" />
            <line x1="68" y1="62" x2="72" y2="62" stroke="#1f2d2d" strokeWidth="2.5" />
            {/* Goggle shine */}
            <line x1="56" y1="59" x2="60" y2="59" stroke="#fff6e8" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="76" y1="59" x2="80" y2="59" stroke="#fff6e8" strokeWidth="2.2" strokeLinecap="round" />
            {/* Cute smile */}
            <path d="M64 76 Q70 81 76 76" fill="none" stroke="#1f2d2d" strokeWidth="2.3" strokeLinecap="round" />
          </motion.g>

          {/* Customizable number pill */}
          <rect x="18" y="98" width="104" height="24" rx="12" fill="#fff6e8" stroke="#1f2d2d" strokeWidth="2.5" />
          <text
            x="70"
            y="114"
            textAnchor="middle"
            fontFamily="Comfortaa, sans-serif"
            fontWeight="700"
            fontSize="10.5"
            fill="#1f2d2d"
            letterSpacing="0.7"
          >
            {pillText}
          </text>
        </svg>
      )}
    </BadgeShell>
  );
}
