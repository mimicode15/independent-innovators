import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

const TOP_TICKS = Array.from({ length: 36 }, (_, i) => i);
const LEFT_TICKS = Array.from({ length: 28 }, (_, i) => i);

export default function DraftingRulers() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const markerY = useTransform(scrollYProgress, [0, 1], ["6vh", "90vh"]);
  const markerX = useTransform(scrollYProgress, [0, 1], ["6vw", "92vw"]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 hidden select-none lg:block"
    >
      {/* Top ruler edge */}
      <div className="absolute left-0 right-0 top-0 flex h-3 items-start justify-between border-b border-teal/25 bg-cream/65 px-6">
        {TOP_TICKS.map((i) => (
          <span
            key={i}
            className={`block w-px bg-teal/40 ${i % 4 === 0 ? "h-2.5" : "h-1.5"}`}
          />
        ))}
        {!reduced && (
          <motion.span
            style={{ left: markerX }}
            className="absolute top-0 h-3 w-2 -translate-x-1/2 rounded-b-sm border border-ink bg-coral"
          />
        )}
      </div>

      {/* Left ruler edge */}
      <div className="absolute bottom-0 left-0 top-3 flex w-3 flex-col items-start justify-between border-r border-teal/25 bg-cream/65 py-6">
        {LEFT_TICKS.map((i) => (
          <span
            key={i}
            className={`block h-px bg-teal/40 ${i % 4 === 0 ? "w-2.5" : "w-1.5"}`}
          />
        ))}
        {!reduced && (
          <motion.span
            style={{ top: markerY }}
            className="absolute left-0 h-2 w-3 -translate-y-1/2 rounded-r-sm border border-ink bg-sun"
          />
        )}
      </div>
    </div>
  );
}
