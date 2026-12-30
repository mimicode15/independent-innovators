import { useId, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

const BURST_PARTICLES = [
  { x: -58, y: -42, rot: -120, color: "#ff6b5b", kind: "star" },
  { x: -26, y: -60, rot: 95, color: "#ffc857", kind: "gear" },
  { x: 20, y: -62, rot: -80, color: "#117a7a", kind: "star" },
  { x: 56, y: -44, rot: 135, color: "#bfe6e1", kind: "gear" },
  { x: 64, y: 2, rot: -110, color: "#ffc857", kind: "star" },
  { x: 50, y: 48, rot: 120, color: "#ff6b5b", kind: "gear" },
  { x: 14, y: 60, rot: -90, color: "#117a7a", kind: "star" },
  { x: -30, y: 56, rot: 105, color: "#bfe6e1", kind: "gear" },
  { x: -60, y: 26, rot: -135, color: "#ffc857", kind: "star" },
  { x: -64, y: -12, rot: 80, color: "#ff6b5b", kind: "gear" },
];

export default function BadgeShell({
  earned = true,
  isPrivate = false,
  label,
  how,
  size = 136,
  children,
}) {
  const reduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [showTip, setShowTip] = useState(false);
  const uid = useId().replace(/:/g, "");

  function handleClick() {
    if (!reduced) {
      setBurstKey((k) => k + 1);
    }
    if (!earned) {
      setShowTip((v) => !v);
    }
  }

  return (
    <div className="relative flex flex-col items-center text-center">
      <motion.button
        type="button"
        onClick={handleClick}
        onMouseEnter={() => {
          setHovered(true);
          if (!earned) setShowTip(true);
        }}
        onMouseLeave={() => {
          setHovered(false);
          setShowTip(false);
        }}
        onFocus={() => {
          setHovered(true);
          if (!earned) setShowTip(true);
        }}
        onBlur={() => {
          setHovered(false);
          setShowTip(false);
        }}
        aria-label={`${label}${earned ? " (earned)" : ` (locked — ${how})`}`}
        whileHover={reduced ? undefined : { y: -3, scale: 1.03 }}
        whileTap={reduced ? undefined : { x: 3, y: 3, scale: 0.97 }}
        transition={{ type: "spring", stiffness: 420, damping: 22 }}
        className={`relative inline-flex cursor-pointer items-center justify-center rounded-2xl border-2 border-ink p-2.5 ${
          earned
            ? "bg-cream shadow-[4px_4px_0_#1f2d2d]"
            : "bg-cream/60 opacity-75 grayscale shadow-[3px_3px_0_#1f2d2d]"
        }`}
        style={{ width: size + 20, height: size + 20 }}
      >
        <div
          className="relative overflow-hidden rounded-xl"
          style={{ width: `min(${size}px, 100%)`, aspectRatio: '1 / 1' }}
        >
          {children({ hovered, earned, reduced, uid })}
          {/* Diagonal glossy sheen sweep strictly on hover (hidden at rest) */}
          {!reduced && earned && (
            <motion.div
              aria-hidden="true"
              initial={{ x: "-180%", opacity: 0 }}
              animate={
                hovered
                  ? { x: ["-160%", "220%"], opacity: [0, 0.9, 0] }
                  : { x: "-180%", opacity: 0 }
              }
              transition={{ duration: 0.58, ease: "easeOut" }}
              className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/60 to-transparent"
            />
          )}
        </div>

        {/* Click particle burst (10 tiny stars & gears) */}
        {burstKey > 0 && !reduced && (
          <span
            key={burstKey}
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 z-20"
          >
            {BURST_PARTICLES.map((p, i) => (
              <motion.svg
                key={i}
                width="14"
                height="14"
                viewBox="0 0 14 14"
                initial={{ x: -7, y: -7, scale: 0.4, opacity: 1, rotate: 0 }}
                animate={{
                  x: p.x - 7,
                  y: p.y - 7,
                  scale: [0.4, 1.15, 0.7],
                  opacity: [1, 1, 0],
                  rotate: p.rot,
                }}
                transition={{ duration: 0.52, ease: "easeOut" }}
                className="absolute"
              >
                {p.kind === "star" ? (
                  <path
                    d="M7 1L8.6 5.4L13 7L8.6 8.6L7 13L5.4 8.6L1 7L5.4 5.4Z"
                    fill={p.color}
                    stroke="#1f2d2d"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                  />
                ) : (
                  <g fill={p.color} stroke="#1f2d2d" strokeWidth="1.4">
                    <circle cx="7" cy="7" r="4.2" />
                    <circle cx="7" cy="7" r="1.6" fill="#fff6e8" />
                  </g>
                )}
              </motion.svg>
            ))}
          </span>
        )}
      </motion.button>

      <span className="mt-2 font-display text-xs font-bold leading-snug text-ink">
        {label}
      </span>
      <div className="mt-1 flex flex-wrap justify-center gap-1">
        {!earned && (
          <span className="inline-block rounded-full border-2 border-ink bg-white px-2.5 py-0.5 font-display text-[10px] font-bold text-ink/80">
            Locked
          </span>
        )}
        {isPrivate && (
          <span className="inline-block rounded-full border border-ink/60 bg-mint/60 px-2 py-0.5 font-display text-[10px] font-bold text-teal">
            Private
          </span>
        )}
      </div>
      {!earned && showTip && how && (
        <div
          role="tooltip"
          className="mt-1.5 max-w-[190px] rounded-xl border-2 border-ink bg-white px-2.5 py-1.5 text-[11px] leading-snug text-ink shadow-[3px_3px_0_#117a7a]"
        >
          {how}
        </div>
      )}
    </div>
  );
}
