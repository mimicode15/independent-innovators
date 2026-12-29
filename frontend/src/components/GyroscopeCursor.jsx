import { useEffect, useRef, useState } from "react";

const TEXT_SELECTOR =
  'input, textarea, select, [contenteditable="true"], [role="textbox"]';
const CLICK_SELECTOR = 'a, button, [role="button"], label, summary';

export default function GyroscopeCursor() {
  const [enabled, setEnabled] = useState(false);
  const elRef = useRef(null);

  useEffect(() => {
    const coarse = window.matchMedia("(pointer: coarse)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    function updateEnabled() {
      setEnabled(!coarse.matches && !reduced.matches);
    }
    updateEnabled();
    coarse.addEventListener("change", updateEnabled);
    reduced.addEventListener("change", updateEnabled);
    return () => {
      coarse.removeEventListener("change", updateEnabled);
      reduced.removeEventListener("change", updateEnabled);
    };
  }, []);

  useEffect(() => {
    if (!enabled) {
      document.body.classList.remove("ii-custom-cursor");
      return;
    }

    document.body.classList.add("ii-custom-cursor");
    let x = -100;
    let y = -100;
    let lastX = -100;
    let lastY = -100;
    let angle = 0;
    let targetAngle = 0;
    let scale = 1;
    let visible = false;
    let idleTimer = null;
    let raf = 0;

    function render() {
      angle += (targetAngle - angle) * 0.22;
      if (elRef.current) {
        elRef.current.style.opacity = visible ? "1" : "0";
        elRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${angle.toFixed(1)}deg) scale(${scale})`;
      }
      raf = requestAnimationFrame(render);
    }
    raf = requestAnimationFrame(render);

    function onMove(e) {
      const target = e.target;
      const inText =
        target instanceof Element && Boolean(target.closest(TEXT_SELECTOR));
      if (inText) {
        visible = false;
        return;
      }
      visible = true;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      x = e.clientX;
      y = e.clientY;
      if (Math.hypot(dx, dy) > 2) {
        // Turn gently toward direction of travel, clamped so the arrow stays readable
        const raw = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
        const wrapped = ((((raw + 180) % 360) + 360) % 360) - 180;
        targetAngle = Math.max(-42, Math.min(42, wrapped * 0.45));
      }
      lastX = x;
      lastY = y;

      const overClickable =
        target instanceof Element && Boolean(target.closest(CLICK_SELECTOR));
      scale = overClickable ? 1.18 : 1;

      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        targetAngle = 0;
      }, 140);
    }

    function onLeave() {
      visible = false;
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    return () => {
      document.body.classList.remove("ii-custom-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      clearTimeout(idleTimer);
      cancelAnimationFrame(raf);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={elRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[9999] opacity-0"
      style={{ transformOrigin: "3px 3px", willChange: "transform" }}
    >
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        style={{ filter: "drop-shadow(2px 2px 0px #1f2d2d)" }}
      >
        <path
          d="M4 3L23 12.5L14.5 15L11.5 23.5L4 3Z"
          fill="#ff6b5b"
          stroke="#1f2d2d"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
