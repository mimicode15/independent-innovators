import { motion } from "motion/react";
import BadgeShell from "./BadgeShell";

export default function ShipItBadge({ earned = true, how, size = 136 }) {
  return (
    <BadgeShell
      earned={earned}
      label="First Build Shipped"
      how={how || "Publish your first project in the directory."}
      size={size}
    >
      {({ hovered, reduced, uid }) => (
        <svg viewBox="0 0 160 160" className="h-full w-full" aria-hidden="true">
          <defs>
            {/* Spacious circular text paths centered inside the r=44..74 gold collar */}
            <path id={`ship-top-${uid}`} d="M 24,80 A 56,56 0 0,1 136,80" />
            <path id={`ship-bot-${uid}`} d="M 16,80 A 64,64 0 0,0 144,80" />
          </defs>

          {/* Outer gold medallion & inner cream disk */}
          <circle cx="80" cy="80" r="74" fill="#ffc857" stroke="#1f2d2d" strokeWidth="2.8" />
          <circle cx="80" cy="80" r="44" fill="#fff6e8" stroke="#1f2d2d" strokeWidth="2.5" />

          {/* Arched top & upright left-to-right bottom typography */}
          <text
            fontFamily="Comfortaa, sans-serif"
            fontWeight="700"
            fontSize="13"
            fill="#1f2d2d"
            letterSpacing="1.2"
          >
            <textPath href={`#ship-top-${uid}`} startOffset="50%" textAnchor="middle">
              FIRST BUILD
            </textPath>
          </text>
          <text
            fontFamily="Comfortaa, sans-serif"
            fontWeight="700"
            fontSize="13.5"
            fill="#117a7a"
            letterSpacing="1.4"
          >
            <textPath href={`#ship-bot-${uid}`} startOffset="50%" textAnchor="middle">
              SHIPPED!
            </textPath>
          </text>

          {/* Side 4-point sparkles tucked cleanly in the collar */}
          <motion.g
            style={{ transformOrigin: "21px 80px" }}
            animate={!reduced && hovered ? { scale: [1, 1.35, 1], rotate: [0, 35, 0] } : { scale: 1, rotate: 0 }}
            transition={{ duration: 0.55 }}
          >
            <path d="M21 72 L23 78 L29 80 L23 82 L21 88 L19 82 L13 80 L19 78 Z" fill="#fff6e8" stroke="#1f2d2d" strokeWidth="1.8" strokeLinejoin="round" />
          </motion.g>
          <motion.g
            style={{ transformOrigin: "139px 80px" }}
            animate={!reduced && hovered ? { scale: [1, 1.35, 1], rotate: [0, -35, 0] } : { scale: 1, rotate: 0 }}
            transition={{ duration: 0.55, delay: 0.06 }}
          >
            <path d="M139 72 L141 78 L147 80 L141 82 L139 88 L137 82 L131 80 L137 78 Z" fill="#ff6b5b" stroke="#1f2d2d" strokeWidth="1.8" strokeLinejoin="round" />
          </motion.g>

          {/* Cheerful retro floppy mascot + pencil centered inside r=44 */}
          <motion.g
            style={{ transformOrigin: "80px 80px" }}
            animate={!reduced && hovered ? { y: [0, -4, 0], rotate: [0, -4, 3, 0] } : { y: 0, rotate: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 14 }}
          >
            <path
              d="M57 57 H97 L105 65 V103 H57 Z"
              fill="#117a7a"
              stroke="#1f2d2d"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            {/* Metal shutter */}
            <rect x="66" y="57" width="24" height="14" rx="2" fill="#bfe6e1" stroke="#1f2d2d" strokeWidth="2.2" />
            <rect x="81" y="60" width="5" height="8" rx="1" fill="#1f2d2d" />
            {/* Cream label face */}
            <rect x="63" y="76" width="36" height="23" rx="3" fill="#fff6e8" stroke="#1f2d2d" strokeWidth="2.2" />
            {/* Eyes + blush + smile */}
            <circle cx="74" cy="85" r="2.6" fill="#1f2d2d" />
            <circle cx="88" cy="85" r="2.6" fill="#1f2d2d" />
            <circle cx="73" cy="84" r="0.9" fill="#ffffff" />
            <circle cx="87" cy="84" r="0.9" fill="#ffffff" />
            <ellipse cx="69" cy="89" rx="2.6" ry="1.5" fill="#ff6b5b" opacity="0.7" />
            <ellipse cx="93" cy="89" rx="2.6" ry="1.5" fill="#ff6b5b" opacity="0.7" />
            <path d="M77 90 Q81 94 85 90" fill="none" stroke="#1f2d2d" strokeWidth="2.2" strokeLinecap="round" />

            {/* Little coral pencil */}
            <g transform="translate(97 65) rotate(26)">
              <rect x="-4" y="-12" width="8" height="22" rx="1.5" fill="#ff6b5b" stroke="#1f2d2d" strokeWidth="2.1" />
              <rect x="-4" y="-16" width="8" height="5" rx="1.5" fill="#ffc857" stroke="#1f2d2d" strokeWidth="2" />
              <polygon points="-4,10 4,10 0,17" fill="#fff6e8" stroke="#1f2d2d" strokeWidth="2" strokeLinejoin="round" />
              <polygon points="-1.4,14 1.4,14 0,17" fill="#1f2d2d" />
            </g>
          </motion.g>
        </svg>
      )}
    </BadgeShell>
  );
}
