import { motion } from "motion/react";
import BadgeShell from "./BadgeShell";

export default function CrewFoundBadge({ earned = true, how, size = 136 }) {
  return (
    <BadgeShell
      earned={earned}
      label="Crew Found"
      how={how || "Join or start at least one public club."}
      size={size}
    >
      {({ hovered, reduced, uid }) => (
        <svg viewBox="0 0 160 160" className="h-full w-full" aria-hidden="true">
          <defs>
            <path id={`crew-top-${uid}`} d="M 25,80 A 55,55 0 0,1 135,80" />
          </defs>

          {/* Outer coral medallion & inner cream disk */}
          <circle cx="80" cy="80" r="74" fill="#ff6b5b" stroke="#1f2d2d" strokeWidth="2.8" />
          <circle cx="80" cy="80" r="46" fill="#fff6e8" stroke="#1f2d2d" strokeWidth="2.5" />

          {/* Bold arched CREW FOUND centered inside the coral collar */}
          <text
            fontFamily="Comfortaa, sans-serif"
            fontWeight="700"
            fontSize="13.5"
            fill="#fff6e8"
            letterSpacing="1.3"
          >
            <textPath href={`#crew-top-${uid}`} startOffset="50%" textAnchor="middle">
              CREW FOUND
            </textPath>
          </text>

          {/* Decorative bottom collar stars */}
          <circle cx="62" cy="138" r="3" fill="#ffc857" stroke="#1f2d2d" strokeWidth="1.6" />
          <circle cx="80" cy="141" r="4" fill="#fff6e8" stroke="#1f2d2d" strokeWidth="1.8" />
          <circle cx="98" cy="138" r="3" fill="#ffc857" stroke="#1f2d2d" strokeWidth="1.6" />

          {/* Kinetic comic motion lines cleanly inside r=46 */}
          <motion.g
            style={{ transformOrigin: "80px 58px" }}
            animate={!reduced && hovered ? { scale: [1, 1.25, 1] } : { scale: 1 }}
            transition={{ duration: 0.45 }}
            stroke="#1f2d2d"
            strokeWidth="2.3"
            strokeLinecap="round"
          >
            <line x1="80" y1="45" x2="80" y2="53" />
            <line x1="67" y1="49" x2="72" y2="55" />
            <line x1="93" y1="49" x2="88" y2="55" />
          </motion.g>

          {/* Left hand holding wrench */}
          <motion.g
            style={{ transformOrigin: "64px 96px" }}
            animate={!reduced && hovered ? { x: [0, 3, 0], rotate: [0, 6, 0] } : { x: 0, rotate: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 14 }}
          >
            <path d="M47 104 L62 85 L68 90 L53 109 Z" fill="#bfe6e1" stroke="#1f2d2d" strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="49" cy="107" r="5.5" fill="#bfe6e1" stroke="#1f2d2d" strokeWidth="2.2" />
            <path
              d="M54 91 C54 78 63 67 73 67 C77 67 78 73 76 78 L74 95 L57 99 Z"
              fill="#ffc857"
              stroke="#1f2d2d"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          </motion.g>

          {/* Right hand holding stylus */}
          <motion.g
            style={{ transformOrigin: "96px 96px" }}
            animate={!reduced && hovered ? { x: [0, -3, 0], rotate: [0, -6, 0] } : { x: 0, rotate: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 14 }}
          >
            <path d="M113 104 L98 85 L92 90 L107 109 Z" fill="#117a7a" stroke="#1f2d2d" strokeWidth="2.2" strokeLinejoin="round" />
            <polygon points="113,104 107,109 116,112" fill="#ffc857" stroke="#1f2d2d" strokeWidth="2" strokeLinejoin="round" />
            <path
              d="M106 91 C106 78 97 67 87 67 C83 67 82 73 84 78 L86 95 L103 99 Z"
              fill="#bfe6e1"
              stroke="#1f2d2d"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          </motion.g>

          {/* Center high-five spark */}
          <motion.path
            d="M80 57 L82.5 63 L88.5 65.5 L82.5 68 L80 74 L77.5 68 L71.5 65.5 L77.5 63 Z"
            fill="#ffc857"
            stroke="#1f2d2d"
            strokeWidth="2"
            strokeLinejoin="round"
            style={{ transformOrigin: "80px 65px" }}
            animate={!reduced && hovered ? { scale: [1, 1.4, 1], rotate: [0, 30, 0] } : { scale: 1, rotate: 0 }}
            transition={{ duration: 0.45 }}
          />
        </svg>
      )}
    </BadgeShell>
  );
}
