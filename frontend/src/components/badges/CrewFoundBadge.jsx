import { motion } from "motion/react";
import BadgeShell from "./BadgeShell";

export default function CrewFoundBadge({ earned = true, how, size = 132 }) {
  return (
    <BadgeShell
      earned={earned}
      label="Crew Found"
      how={how || "Join or start at least one club."}
      size={size}
    >
      {({ hovered, reduced, uid }) => (
        <svg viewBox="0 0 140 140" className="h-full w-full" aria-hidden="true">
          <defs>
            <path id={`crew-top-${uid}`} d="M 20,70 A 50,50 0 0,1 120,70" />
          </defs>

          <circle cx="70" cy="70" r="64" fill="#ff6b5b" stroke="#1f2d2d" strokeWidth="2.5" />
          <circle cx="70" cy="70" r="54" fill="#fff6e8" stroke="#1f2d2d" strokeWidth="2.5" />

          {/* Arched text */}
          <text fontFamily="Comfortaa, sans-serif" fontWeight="700" fontSize="12" fill="#1f2d2d" letterSpacing="1.3">
            <textPath href={`#crew-top-${uid}`} startOffset="50%" textAnchor="middle">
              CREW FOUND
            </textPath>
          </text>

          {/* Kinetic comic motion lines */}
          <motion.g
            style={{ transformOrigin: "70px 48px" }}
            animate={!reduced && hovered ? { scale: [1, 1.25, 1] } : { scale: 1 }}
            transition={{ duration: 0.45 }}
            stroke="#1f2d2d"
            strokeWidth="2.4"
            strokeLinecap="round"
          >
            <line x1="70" y1="36" x2="70" y2="45" />
            <line x1="56" y1="41" x2="61" y2="48" />
            <line x1="84" y1="41" x2="79" y2="48" />
          </motion.g>

          {/* Left hand holding wrench */}
          <motion.g
            style={{ transformOrigin: "54px 86px" }}
            animate={!reduced && hovered ? { x: [0, 4, 0], rotate: [0, 7, 0] } : { x: 0, rotate: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 14 }}
          >
            {/* Wrench */}
            <path d="M36 96 L52 76 L58 81 L42 101 Z" fill="#bfe6e1" stroke="#1f2d2d" strokeWidth="2.3" strokeLinejoin="round" />
            <circle cx="38" cy="99" r="6" fill="#bfe6e1" stroke="#1f2d2d" strokeWidth="2.3" />
            {/* Stylized left hand */}
            <path
              d="M44 82 C44 68 54 56 64 56 C68 56 69 62 67 68 L65 86 L47 90 Z"
              fill="#ffc857"
              stroke="#1f2d2d"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          </motion.g>

          {/* Right hand holding stylus */}
          <motion.g
            style={{ transformOrigin: "86px 86px" }}
            animate={!reduced && hovered ? { x: [0, -4, 0], rotate: [0, -7, 0] } : { x: 0, rotate: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 14 }}
          >
            {/* Stylus */}
            <path d="M104 96 L88 76 L82 81 L98 101 Z" fill="#117a7a" stroke="#1f2d2d" strokeWidth="2.3" strokeLinejoin="round" />
            <polygon points="104,96 98,101 107,104" fill="#ffc857" stroke="#1f2d2d" strokeWidth="2" strokeLinejoin="round" />
            {/* Stylized right hand */}
            <path
              d="M96 82 C96 68 86 56 76 56 C72 56 71 62 73 68 L75 86 L93 90 Z"
              fill="#bfe6e1"
              stroke="#1f2d2d"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          </motion.g>

          {/* Center high-five spark */}
          <motion.path
            d="M70 50 L72.5 56 L78.5 58.5 L72.5 61 L70 67 L67.5 61 L61.5 58.5 L67.5 56 Z"
            fill="#ffc857"
            stroke="#1f2d2d"
            strokeWidth="2"
            strokeLinejoin="round"
            style={{ transformOrigin: "70px 58px" }}
            animate={!reduced && hovered ? { scale: [1, 1.4, 1], rotate: [0, 30, 0] } : { scale: 1, rotate: 0 }}
            transition={{ duration: 0.45 }}
          />
        </svg>
      )}
    </BadgeShell>
  );
}
