import { motion } from "motion/react";
import BadgeShell from "./BadgeShell";

export default function ShipItBadge({ earned = true, how, size = 132 }) {
  return (
    <BadgeShell
      earned={earned}
      label="First Build Shipped"
      how={how || "Publish your first project in the directory."}
      size={size}
    >
      {({ hovered, reduced, uid }) => (
        <svg viewBox="0 0 140 140" className="h-full w-full" aria-hidden="true">
          <defs>
            <path id={`ship-top-${uid}`} d="M 22,68 A 48,48 0 0,1 118,68" />
            <path id={`ship-bot-${uid}`} d="M 22,74 A 48,48 0 0,0 118,74" />
          </defs>

          {/* Outer round badge medallion */}
          <circle cx="70" cy="70" r="64" fill="#ffc857" stroke="#1f2d2d" strokeWidth="2.5" />
          <path d="M 22,42 A 54,54 0 0,1 116,38" fill="none" stroke="#fff6e8" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
          <circle cx="70" cy="70" r="56" fill="none" stroke="#1f2d2d" strokeWidth="1.8" strokeDasharray="4 4" opacity="0.45" />

          {/* Arched top & bottom typography */}
          <text fontFamily="Comfortaa, sans-serif" fontWeight="700" fontSize="11.5" fill="#1f2d2d" letterSpacing="1.2">
            <textPath href={`#ship-top-${uid}`} startOffset="50%" textAnchor="middle">
              FIRST BUILD
            </textPath>
          </text>
          <text fontFamily="Comfortaa, sans-serif" fontWeight="700" fontSize="12" fill="#117a7a" letterSpacing="1.4">
            <textPath href={`#ship-bot-${uid}`} startOffset="50%" textAnchor="middle">
              SHIPPED!
            </textPath>
          </text>

          {/* Twinkling 4-point sparkles */}
          <motion.g
            style={{ transformOrigin: "26px 46px" }}
            animate={!reduced && hovered ? { scale: [1, 1.35, 1], rotate: [0, 35, 0] } : { scale: 1, rotate: 0 }}
            transition={{ duration: 0.55 }}
          >
            <path d="M26 38 L28 44 L34 46 L28 48 L26 54 L24 48 L18 46 L24 44 Z" fill="#fff6e8" stroke="#1f2d2d" strokeWidth="2" strokeLinejoin="round" />
          </motion.g>
          <motion.g
            style={{ transformOrigin: "114px 92px" }}
            animate={!reduced && hovered ? { scale: [1, 1.3, 1], rotate: [0, -35, 0] } : { scale: 1, rotate: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
          >
            <path d="M114 85 L116 90 L121 92 L116 94 L114 99 L112 94 L107 92 L112 90 Z" fill="#ff6b5b" stroke="#1f2d2d" strokeWidth="2" strokeLinejoin="round" />
          </motion.g>

          {/* Mascot: cheerful floppy disk with eyes + little pencil */}
          <motion.g
            style={{ transformOrigin: "70px 72px" }}
            animate={!reduced && hovered ? { y: [-1, -6, 0], rotate: [0, -4, 3, 0] } : { y: 0, rotate: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 14 }}
          >
            {/* Floppy body */}
            <path
              d="M44 45 H90 L98 53 V96 C98 99 96 101 93 101 H47 C44 101 42 99 42 96 V48 C42 46 43 45 44 45 Z"
              fill="#117a7a"
              stroke="#1f2d2d"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Cel highlight */}
            <path d="M46 49 H52 V96 H46 Z" fill="#bfe6e1" opacity="0.45" />
            {/* Metal shutter */}
            <rect x="54" y="45" width="30" height="18" rx="2" fill="#bfe6e1" stroke="#1f2d2d" strokeWidth="2.5" />
            <rect x="73" y="49" width="6" height="10" rx="1" fill="#1f2d2d" />
            {/* Label card with cute face */}
            <rect x="50" y="69" width="40" height="27" rx="4" fill="#fff6e8" stroke="#1f2d2d" strokeWidth="2.5" />
            <circle cx="62" cy="80" r="3" fill="#1f2d2d" />
            <circle cx="61" cy="79" r="1" fill="#fff6e8" />
            <circle cx="78" cy="80" r="3" fill="#1f2d2d" />
            <circle cx="77" cy="79" r="1" fill="#fff6e8" />
            <path d="M66 86 Q70 91 74 86" fill="none" stroke="#1f2d2d" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="56" cy="84" r="2.2" fill="#ff6b5b" opacity="0.7" />
            <circle cx="84" cy="84" r="2.2" fill="#ff6b5b" opacity="0.7" />

            {/* Little pencil tucked at angle */}
            <g transform="translate(88 46) rotate(28)">
              <rect x="0" y="0" width="9" height="28" rx="2" fill="#ff6b5b" stroke="#1f2d2d" strokeWidth="2.3" />
              <rect x="0" y="0" width="9" height="6" rx="1.5" fill="#bfe6e1" stroke="#1f2d2d" strokeWidth="2.3" />
              <polygon points="0,28 9,28 4.5,36" fill="#fff6e8" stroke="#1f2d2d" strokeWidth="2.3" strokeLinejoin="round" />
              <polygon points="3,33 6,33 4.5,36" fill="#1f2d2d" />
            </g>
          </motion.g>
        </svg>
      )}
    </BadgeShell>
  );
}
