import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@clerk/react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { api } from "../lib/api";
import SiteNav from "../components/SiteNav";
import {
  ShipItBadge,
  IdeaGardenBadge,
  CrewFoundBadge,
  BuildStreakBadge,
  ClubUnlockedBadge,
} from "../components/badges";

const FEATURES = [
  {
    title: "Your own page",
    body: "A portfolio site with your banner, logo, colors, projects, and blog.",
    bg: "bg-mint",
    tilt: "-rotate-1",
    art: "profile",
  },
  {
    title: "Project directory",
    body: "List what you are building and let people find, support, and join it.",
    bg: "bg-sun",
    tilt: "rotate-1",
    art: "directory",
  },
  {
    title: "Clubs",
    body: "Public or invite-only spaces for your crew, watched over by AI moderation.",
    bg: "bg-white",
    tilt: "-rotate-1",
    art: "clubs",
  },
  {
    title: "Idea Garden",
    body: "Plant an idea, collect upvotes, and get honest feedback.",
    bg: "bg-coral/30",
    tilt: "rotate-1",
    art: "ideas",
  },
  {
    title: "Blog",
    body: "Write weekly or whenever inspiration hits, right on your page.",
    bg: "bg-white",
    tilt: "rotate-1",
    art: "blog",
  },
  {
    title: "Private trackers",
    body: "Goals and milestones for your projects. Show progress or keep it private.",
    bg: "bg-mint",
    tilt: "-rotate-1",
    art: "trackers",
  },
];

const EXAMPLE_CARDS = [
  {
    id: "ex-project",
    tag: "Project",
    title: "Solar Zine Collective",
    meta: "Blog or magazine · Wants: Collaborators",
    body: "A monthly student-run print & web zine on climate inventions and DIY solar builds.",
    bg: "bg-mint",
    rot: -5,
    to: "/projects",
  },
  {
    id: "ex-idea",
    tag: "Idea",
    title: "Swap-a-Skill Study Board",
    meta: "Idea Garden · 12 votes",
    body: "Trade 30 minutes of Python debugging for 30 minutes of illustration feedback.",
    bg: "bg-sun",
    rot: -2,
    to: "/ideas",
  },
  {
    id: "ex-club",
    tag: "Club",
    title: "Hardware Workbench",
    meta: "Public & moderated · Open group",
    body: "Weekly show-and-tell for robotics, 3D printing, and recycled electronics.",
    bg: "bg-white",
    rot: 1,
    to: "/clubs",
  },
  {
    id: "ex-tracker",
    tag: "Tracker",
    title: "Ship v1 before finals",
    meta: "Goal tracker · 4 of 6 done",
    body: "Sketch wireframes, build prototype, run 5 beta tests, publish launch post.",
    bg: "bg-coral/30",
    rot: 3,
    to: "/join",
  },
  {
    id: "ex-blog",
    tag: "Blog",
    title: "How I printed 40 stickers at home",
    meta: "Maker log · 3 min read",
    body: "Paper weights, cutting tricks, and what I would do differently next run.",
    bg: "bg-cream",
    rot: 5,
    to: "/projects",
  },
];

const HERO_PILLS = [
  { label: "Coding", bg: "bg-mint", initX: 0, initY: 0, rot: -2 },
  { label: "Art and design", bg: "bg-sun", initX: 0, initY: 0, rot: 2 },
  { label: "Blog or magazine", bg: "bg-coral/30", initX: 0, initY: 0, rot: -1 },
  { label: "Online business", bg: "bg-white", initX: 0, initY: 0, rot: 1 },
];

function FeatureArt({ kind }) {
  if (kind === "profile") {
    return (
      <div className="mb-4 rounded-xl border-2 border-ink bg-cream p-3">
        <div className="h-5 rounded-md border-2 border-ink bg-coral" />
        <div className="mt-2 flex items-center gap-2">
          <div className="-mt-4 h-7 w-7 rounded-full border-2 border-ink bg-sun" />
          <div className="h-2.5 w-20 rounded-full bg-ink/70" />
        </div>
        <div className="mt-2 h-2 w-2/3 rounded-full bg-ink/25" />
      </div>
    );
  }
  if (kind === "directory") {
    return (
      <div className="mb-4">
        <div className="ml-2 inline-block rounded-t-lg border-2 border-b-0 border-ink bg-mint px-2.5 py-0.5 font-display text-[10px] font-bold">
          Coding
        </div>
        <div className="rounded-xl border-2 border-ink bg-cream p-3">
          <div className="flex items-center justify-between">
            <div className="h-2.5 w-24 rounded-full bg-ink/70" />
            <span className="rounded-full border border-ink bg-coral px-2 py-0.5 text-[9px] font-bold">
              I&apos;m interested
            </span>
          </div>
          <div className="mt-2 h-2 w-3/4 rounded-full bg-ink/25" />
        </div>
      </div>
    );
  }
  if (kind === "clubs") {
    return (
      <div className="mb-4 rounded-xl border-2 border-ink bg-cream p-3">
        <div className="flex items-center justify-between">
          <span className="rounded-full border border-ink bg-teal px-2 py-0.5 text-[9px] font-bold text-cream">
            Public &amp; moderated
          </span>
          <div className="flex -space-x-1.5">
            <span className="flex h-5 w-5 items-center justify-center rounded-full border border-ink bg-sun text-[9px] font-bold">
              A
            </span>
            <span className="flex h-5 w-5 items-center justify-center rounded-full border border-ink bg-mint text-[9px] font-bold">
              B
            </span>
            <span className="flex h-5 w-5 items-center justify-center rounded-full border border-ink bg-coral text-[9px] font-bold">
              C
            </span>
          </div>
        </div>
      </div>
    );
  }
  if (kind === "ideas") {
    return (
      <div className="mb-4 flex items-center gap-3 rounded-xl border-2 border-ink bg-cream p-3">
        <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg border-2 border-ink bg-sun font-display text-[10px] font-bold leading-none">
          <span>12</span>
          <span className="text-[8px]">votes</span>
        </div>
        <div className="flex-1 space-y-1.5">
          <div className="h-2.5 w-3/4 rounded-full bg-ink/70" />
          <div className="h-2 w-1/2 rounded-full bg-ink/25" />
        </div>
      </div>
    );
  }
  if (kind === "blog") {
    return (
      <div className="mb-4 space-y-2 rounded-xl border-2 border-ink bg-cream p-3">
        <div className="h-2.5 w-1/2 rounded-full bg-teal" />
        <div className="h-2 w-full rounded-full bg-ink/25" />
        <div className="h-2 w-4/5 rounded-full bg-ink/25" />
      </div>
    );
  }
  return (
    <div className="mb-4 rounded-xl border-2 border-ink bg-cream p-3">
      <div className="grid grid-cols-6 gap-1">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className={`h-2.5 rounded-full border border-ink ${i < 4 ? "bg-teal" : "bg-white"}`}
          />
        ))}
      </div>
    </div>
  );
}

/** Cursor-tracking 3D tilt feature card (max ~6deg) */
function TiltFeatureCard({ feature }) {
  const reduced = useReducedMotion();
  const [rot, setRot] = useState({ rx: 0, ry: 0 });

  function onMove(e) {
    if (reduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setRot({ rx: -py * 11, ry: px * 11 });
  }

  return (
    <motion.div
      onPointerMove={onMove}
      onPointerLeave={() => setRot({ rx: 0, ry: 0 })}
      animate={
        reduced
          ? undefined
          : {
              rotateX: rot.rx,
              rotateY: rot.ry,
            }
      }
      whileHover={reduced ? undefined : { y: -5 }}
      transition={{ type: "spring", stiffness: 320, damping: 22 }}
      style={{ transformPerspective: 900 }}
      className={`relative overflow-hidden rounded-2xl border-2 border-ink p-6 shadow-[5px_5px_0_#117a7a] hover:shadow-[8px_8px_0_#117a7a] ${feature.bg} ${feature.tilt}`}
    >
      <div
        aria-hidden="true"
        className="ii-halftone pointer-events-none absolute -right-4 -top-4 h-20 w-20 rounded-full opacity-15"
      />
      <FeatureArt kind={feature.art} />
      <h3 className="font-display text-xl font-bold">{feature.title}</h3>
      <p className="mt-2 leading-relaxed">{feature.body}</p>
    </motion.div>
  );
}

/** Draggable physics desk item with velocity tilt and arrow-key nudging */
function DeskItem({
  constraintsRef,
  ariaLabel,
  className = "",
  initialRotate = 0,
  children,
}) {
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const vx = useVelocity(x);
  const rawTilt = useTransform(vx, [-600, 0, 600], [-10, initialRotate, 10]);
  const rotate = useSpring(rawTilt, { stiffness: 260, damping: 20 });

  function onKeyDown(e) {
    const step = 16;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      x.set(x.get() - step);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      x.set(x.get() + step);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      y.set(y.get() - step);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      y.set(y.get() + step);
    }
  }

  return (
    <motion.div
      drag={!reduced}
      dragConstraints={constraintsRef}
      dragElastic={0.18}
      dragMomentum={!reduced}
      style={reduced ? { rotate: initialRotate } : { x, y, rotate }}
      whileHover={reduced ? undefined : { scale: 1.04, y: -3 }}
      whileDrag={reduced ? undefined : { scale: 1.07, zIndex: 30 }}
      tabIndex={0}
      role="group"
      aria-label={ariaLabel}
      onKeyDown={onKeyDown}
      className={`cursor-grab touch-none select-none active:cursor-grabbing ${className}`}
    >
      {children}
    </motion.div>
  );
}

/** Velocity-reactive curved SVG marquee — NO slide buttons */
function CurvedMarquee() {
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const [offset, setOffset] = useState(0);
  const [bendY, setBendY] = useState(0);
  const dragRef = useRef({ active: false, lastX: 0 });
  const velRef = useRef(0);

  useEffect(() => {
    return scrollVelocity.on("change", (v) => {
      velRef.current = Math.max(-1800, Math.min(1800, v));
    });
  }, [scrollVelocity]);

  useEffect(() => {
    if (reduced) return;
    let frame;
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!dragRef.current.active) {
        // Base drift + scroll-velocity acceleration & direction reversal
        const speed = 1.6 + velRef.current * 0.008;
        velRef.current *= 0.92;
        setOffset((prev) => {
          let next = prev - speed * dt;
          if (next < -50) next += 50;
          if (next > 0) next -= 50;
          return next;
        });
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [reduced]);

  function onPointerDown(e) {
    dragRef.current = { active: true, lastX: e.clientX };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  }
  function onPointerMove(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const py = ((e.clientY - rect.top) / rect.height - 0.5) * 26;
    if (!reduced) setBendY(py);
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    dragRef.current.lastX = e.clientX;
    setOffset((prev) => {
      let next = prev + dx * 0.08;
      if (next < -50) next += 50;
      if (next > 0) next -= 50;
      return next;
    });
  }
  function onPointerUp() {
    dragRef.current.active = false;
  }

  const phrase =
    "BUILD IT ✦ SHARE IT ✦ FIND YOUR CREW ✦ NO ALGORITHMS ✦ JUST MAKERS ✦ ";
  const repeated = phrase.repeat(5);

  const q1 = Math.round(14 + bendY * 0.65);
  const pathD = `M -80,50 Q 320,${q1} 720,50 T 1520,50`;

  return (
    <section
      aria-label="Community values ribbon"
      className="relative my-6 overflow-hidden py-3"
    >
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={() => {
          dragRef.current.active = false;
          setBendY(0);
        }}
        className="cursor-grab touch-pan-y select-none active:cursor-grabbing"
      >
        <svg
          viewBox="0 0 1440 100"
          className="h-20 w-full sm:h-24"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <path id="ii-wave-path" d={pathD} />
          </defs>
          <path
            d={pathD}
            fill="none"
            stroke="#117a7a"
            strokeWidth="36"
            strokeLinecap="round"
          />
          <text
            fill="#fff6e8"
            fontFamily="Comfortaa, sans-serif"
            fontWeight="700"
            fontSize="16"
            letterSpacing="2"
            dy="6"
          >
            <textPath href="#ii-wave-path" startOffset={`${offset}%`}>
              {repeated}
            </textPath>
          </text>
        </svg>
      </div>
      <p className="sr-only">
        Build it, share it, find your crew. No algorithms, just makers.
      </p>
    </section>
  );
}

/** Self-drawing hand-drawn SVG blueprint connector between sections */
function BlueprintConnector({ flip = false }) {
  const reduced = useReducedMotion();
  return (
    <div aria-hidden="true" className="mx-auto my-2 flex justify-center">
      <svg
        width="140"
        height="54"
        viewBox="0 0 140 54"
        fill="none"
        className={flip ? "-scale-x-100" : ""}
      >
        <motion.path
          d="M 18 6 C 48 6, 36 42, 74 34 C 102 28, 106 16, 122 44"
          stroke="#117a7a"
          strokeWidth="2.5"
          strokeDasharray="6 6"
          strokeLinecap="round"
          initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
        <motion.path
          d="M 114 40 L 123 46 L 126 35"
          stroke="#ff6b5b"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.35, delay: 0.6 }}
        />
      </svg>
    </div>
  );
}

/** Interactive fanned card deck — fans neighbors apart on hover/focus so zero text overlaps; swipeable on touch */
function CommunityPeekDeck() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(2);
  const [hovered, setHovered] = useState(null);
  const focusedIdx = hovered !== null ? hovered : active;

  function step(delta) {
    setActive((i) => (i + delta + EXAMPLE_CARDS.length) % EXAMPLE_CARDS.length);
  }

  return (
    <section
      aria-label="Peek inside the community"
      className="mx-auto max-w-6xl px-4 py-14 sm:px-6"
    >
      <div className="text-center">
        <span className="inline-block rounded-md border-2 border-ink bg-sun px-3 py-0.5 font-display text-xs font-bold">
          Examples
        </span>
        <h2 className="mt-3 font-display text-2xl font-bold text-teal sm:text-3xl">
          Peek inside the community
        </h2>
        <p className="sr-only">
          Interactive sample cards. Hover, focus, click, or swipe to browse.
        </p>
      </div>

      {/* Mobile (< md): clean swipeable horizontal snap deck with zero overlap */}
      <div className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 md:hidden">
        {EXAMPLE_CARDS.map((card) => (
          <article
            key={card.id}
            className={`w-[82vw] max-w-[300px] shrink-0 snap-center rounded-2xl border-2 border-ink p-5 shadow-[5px_5px_0_#1f2d2d] ${card.bg}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full border-2 border-ink bg-white px-2.5 py-0.5 font-display text-[11px] font-bold">
                {card.tag}
              </span>
              <span className="rounded-md border border-ink bg-cream px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-wide">
                Example
              </span>
            </div>
            <h3 className="mt-3 font-display text-lg font-bold">{card.title}</h3>
            <p className="mt-1 text-xs font-bold text-teal">{card.meta}</p>
            <p className="mt-2.5 text-sm leading-relaxed">{card.body}</p>
          </article>
        ))}
      </div>

      {/* Desktop (md+): fanned deck that parts neighbors smoothly on hover/focus/click + drag to browse */}
      <motion.div
        drag={reduced ? false : "x"}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.2}
        onDragEnd={(_, info) => {
          if (info.offset.x < -50) step(1);
          else if (info.offset.x > 50) step(-1);
        }}
        className="relative mt-10 hidden min-h-[290px] items-center justify-center md:flex"
      >
        {EXAMPLE_CARDS.map((card, i) => {
          const dist = i - focusedIdx;
          const isFocus = i === focusedIdx;
          // Spread cards cleanly so hovered/active card is 100% unobstructed
          const baseSpread = 178;
          const push = dist === 0 ? 0 : dist > 0 ? 52 : -52;
          const tx = dist * baseSpread + push;
          const ty = isFocus ? -12 : Math.abs(dist) * 8;
          const rot = isFocus ? 0 : card.rot;
          const z = isFocus ? 30 : 20 - Math.abs(dist) * 4;

          return (
            <motion.button
              key={card.id}
              type="button"
              onClick={() => setActive(i)}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setActive(i)}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") step(1);
                if (e.key === "ArrowLeft") step(-1);
              }}
              aria-pressed={i === active}
              aria-label={`Example ${card.tag}: ${card.title}`}
              animate={
                reduced
                  ? { x: tx, y: 0, rotate: 0, scale: isFocus ? 1.03 : 0.96 }
                  : { x: tx, y: ty, rotate: rot, scale: isFocus ? 1.06 : 0.95 }
              }
              transition={{ type: "spring", stiffness: 320, damping: 24 }}
              style={{ zIndex: z }}
              className={`absolute w-64 cursor-pointer rounded-2xl border-2 border-ink p-5 text-left shadow-[5px_5px_0_#1f2d2d] ${card.bg}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full border-2 border-ink bg-white px-2.5 py-0.5 font-display text-[11px] font-bold">
                  {card.tag}
                </span>
                <span className="rounded-md border border-ink bg-cream px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-wide">
                  Example
                </span>
              </div>
              <h3 className="mt-3 font-display text-lg font-bold leading-snug">
                {card.title}
              </h3>
              <p className="mt-1 text-xs font-bold text-teal">{card.meta}</p>
              <p className="mt-2.5 text-sm leading-relaxed">{card.body}</p>
            </motion.button>
          );
        })}
      </motion.div>
    </section>
  );
}

export default function Landing() {
  const { isLoaded, isSignedIn } = useAuth();
  const reduced = useReducedMotion();
  const heroRef = useRef(null);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, show: false });
  const [stats, setStats] = useState({
    firstProject: null,
    clubCount: null,
  });

  useEffect(() => {
    Promise.all([
      api("/projects").catch(() => []),
      api("/clubs").catch(() => []),
    ]).then(([projects, clubs]) => {
      const projList = Array.isArray(projects) ? projects : projects?.items || [];
      const clubList = Array.isArray(clubs) ? clubs : clubs?.items || [];
      setStats({
        firstProject: projList[0] || null,
        clubCount: typeof clubs?.total === "number" ? clubs.total : clubList.length,
      });
    });
  }, []);

  function onHeroPointerMove(e) {
    if (reduced || e.pointerType !== "mouse" || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    setSpotlight({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      show: true,
    });
  }

  return (
    <div className="relative">
      <SiteNav />

      <main>
        {/* Physics-Enabled Hero Workbench */}
        <section
          ref={heroRef}
          onPointerMove={onHeroPointerMove}
          onPointerLeave={() => setSpotlight((s) => ({ ...s, show: false }))}
          className="relative mx-auto max-w-6xl overflow-hidden px-4 pb-12 pt-6 sm:px-6 sm:pt-10"
        >
          {/* Soft ink-teal radial grid spotlight (desktop fine pointer only) */}
          {spotlight.show && !reduced && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 hidden lg:block"
              style={{
                background: `radial-gradient(280px circle at ${spotlight.x}% ${spotlight.y}%, rgba(17, 122, 122, 0.14), transparent 72%)`,
              }}
            />
          )}

          {/* Desktop left draggable items */}
          <div className="hidden lg:block">
            <DeskItem
              constraintsRef={heroRef}
              ariaLabel="100% Indie floppy disk sticker"
              initialRotate={-6}
              className="absolute left-12 top-6 z-20"
            >
              <div className="flex flex-col items-center rounded-2xl border-2 border-ink bg-sun px-4 py-3 shadow-[4px_4px_0_#1f2d2d]">
                <svg
                  width="34"
                  height="34"
                  viewBox="0 0 36 36"
                  aria-hidden="true"
                >
                  <rect
                    x="4"
                    y="4"
                    width="28"
                    height="28"
                    rx="4"
                    fill="#117a7a"
                    stroke="#1f2d2d"
                    strokeWidth="2.5"
                  />
                  <rect
                    x="10"
                    y="4"
                    width="14"
                    height="10"
                    fill="#bfe6e1"
                    stroke="#1f2d2d"
                    strokeWidth="2.2"
                  />
                  <rect
                    x="9"
                    y="19"
                    width="18"
                    height="10"
                    rx="2"
                    fill="#fff6e8"
                    stroke="#1f2d2d"
                    strokeWidth="2.2"
                  />
                  <circle cx="15" cy="23.5" r="1.4" fill="#1f2d2d" />
                  <circle cx="21" cy="23.5" r="1.4" fill="#1f2d2d" />
                </svg>
                <span className="mt-1.5 font-display text-[11px] font-bold tracking-wide">
                  100% INDIE
                </span>
              </div>
            </DeskItem>

            <DeskItem
              constraintsRef={heroRef}
              ariaLabel="Sample project index card"
              initialRotate={-2}
              className="absolute left-6 top-44 z-20 w-52"
            >
              <div className="rounded-2xl border-2 border-ink bg-white p-4 shadow-[4px_4px_0_#117a7a]">
                <span className="inline-block rounded-md border border-ink bg-sun px-2 py-0.5 font-display text-[10px] font-bold">
                  {stats.firstProject ? "Latest build" : "Example"}
                </span>
                <p className="mt-2 font-display text-sm font-bold leading-snug">
                  {stats.firstProject
                    ? stats.firstProject.name
                    : "Pocket Weather Station"}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink/80">
                  {stats.firstProject
                    ? stats.firstProject.short_description
                    : "List your first build in the directory and it appears right here."}
                </p>
              </div>
            </DeskItem>
          </div>

          {/* Desktop right draggable items */}
          <div className="hidden lg:block">
            <DeskItem
              constraintsRef={heroRef}
              ariaLabel="Open clubs counter note"
              initialRotate={3}
              className="absolute right-8 top-8 z-20 w-44"
            >
              <div className="rounded-2xl border-2 border-ink bg-sun p-3.5 shadow-[4px_4px_0_#1f2d2d]">
                <p className="font-display text-[10px] font-bold uppercase tracking-wider">
                  Open clubs
                </p>
                <p className="mt-1 font-display text-2xl font-bold">
                  {stats.clubCount !== null
                    ? `${stats.clubCount} ${stats.clubCount === 1 ? "club" : "clubs"}`
                    : "Open groups"}
                </p>
                <p className="mt-0.5 text-xs text-ink/80">
                  Public &amp; moderated spaces
                </p>
              </div>
            </DeskItem>

            <div className="absolute right-6 top-44 z-20 flex w-56 flex-wrap justify-end gap-2">
              {HERO_PILLS.map((pill) => (
                <DeskItem
                  key={pill.label}
                  constraintsRef={heroRef}
                  ariaLabel={`Category pill: ${pill.label}`}
                  initialRotate={pill.rot}
                >
                  <span
                    className={`inline-block rounded-full border-2 border-ink px-3.5 py-1 font-display text-xs font-bold shadow-[3px_3px_0_#1f2d2d] ${pill.bg}`}
                  >
                    {pill.label}
                  </span>
                </DeskItem>
              ))}
            </div>
          </div>

          {/* Center headline */}
          <div className="relative z-10 mx-auto max-w-xl py-4 text-center lg:py-10">
            <span className="inline-block -rotate-1 rounded-lg border-2 border-ink bg-sun px-4 py-1 font-display text-xs font-bold shadow-[3px_3px_0_#1f2d2d] sm:text-sm">
              For young adult builders
            </span>

            <h1 className="mt-6 font-display text-4xl font-bold leading-tight text-teal sm:text-5xl md:text-6xl">
              <span className="ii-word-reveal">Build it.</span>{" "}
              <span
                className="ii-word-reveal"
                style={{ animationDelay: "70ms" }}
              >
                Share it.
              </span>
              <br />
              <span
                className="ii-word-reveal"
                style={{ animationDelay: "140ms" }}
              >
                Find your{" "}
                <span className="relative inline-block">
                  crew.
                  <svg
                    viewBox="0 0 180 18"
                    className="pointer-events-none absolute -bottom-2 left-0 w-full"
                    aria-hidden="true"
                  >
                    <motion.path
                      d="M4 12 C 48 4, 132 4, 176 11"
                      fill="none"
                      stroke="#ff6b5b"
                      strokeWidth="5"
                      strokeLinecap="round"
                      initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.55, delay: 0.2, ease: "easeOut" }}
                    />
                  </svg>
                </span>
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-lg text-base leading-relaxed sm:text-lg">
              Build your own page, share your projects, plant ideas in the Idea
              Garden, and form moderated clubs — without algorithms, ads, or
              private DMs.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              {isLoaded && isSignedIn ? (
                <Link
                  to="/dashboard"
                  className="ii-btn inline-flex items-center rounded-full border-2 border-ink bg-coral px-7 py-3 font-display text-base font-bold shadow-[4px_4px_0_#1f2d2d]"
                >
                  Open my dashboard
                </Link>
              ) : (
                <Link
                  to="/join"
                  className="ii-btn inline-flex items-center rounded-full border-2 border-ink bg-coral px-7 py-3 font-display text-base font-bold shadow-[4px_4px_0_#1f2d2d]"
                >
                  Start your page
                </Link>
              )}
              <Link
                to="/projects"
                className="ii-btn inline-flex items-center rounded-full border-2 border-ink bg-white px-7 py-3 font-display text-base font-bold shadow-[4px_4px_0_#117a7a]"
              >
                Browse projects
              </Link>
            </div>
          </div>

          {/* Mobile & tablet stacked hero desk items (< lg) */}
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:hidden">
            <div className="rounded-2xl border-2 border-ink bg-white p-4 shadow-[4px_4px_0_#117a7a]">
              <span className="inline-block rounded-md border border-ink bg-sun px-2 py-0.5 font-display text-[10px] font-bold">
                {stats.firstProject ? "Latest build" : "Example"}
              </span>
              <p className="mt-2 font-display text-sm font-bold">
                {stats.firstProject
                  ? stats.firstProject.name
                  : "Pocket Weather Station"}
              </p>
              <p className="mt-1 text-xs text-ink/80">
                {stats.firstProject
                  ? stats.firstProject.short_description
                  : "List your first build in the directory and it appears right here."}
              </p>
            </div>
            <div className="flex flex-col justify-between rounded-2xl border-2 border-ink bg-sun p-4 shadow-[4px_4px_0_#1f2d2d]">
              <div>
                <p className="font-display text-[10px] font-bold uppercase tracking-wider">
                  Open clubs
                </p>
                <p className="mt-1 font-display text-xl font-bold">
                  {stats.clubCount !== null
                    ? `${stats.clubCount} ${stats.clubCount === 1 ? "club" : "clubs"}`
                    : "Open groups"}
                </p>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {HERO_PILLS.map((pill) => (
                  <span
                    key={pill.label}
                    className={`rounded-full border border-ink px-2.5 py-0.5 font-display text-[11px] font-bold ${pill.bg}`}
                  >
                    {pill.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Velocity-Reactive Curved SVG Marquee (no slide buttons) */}
        <CurvedMarquee />

        {/* Everything on your maker's desk — 3D tilt cards */}
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="text-center">
            <h2 className="font-display text-2xl font-bold text-teal sm:text-3xl">
              Everything on your maker&apos;s desk
            </h2>
            <p className="mt-2 text-base text-ink/80">
              Simple, honest tools to publish your work and find collaborators.
            </p>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <TiltFeatureCard key={f.title} feature={f} />
            ))}
          </div>
        </section>

        <BlueprintConnector />

        {/* Interactive Maker Badges Showcase */}
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="rounded-2xl border-2 border-ink bg-white p-4 shadow-[6px_6px_0_#117a7a] sm:p-8">
            <div className="text-center">
              <span className="inline-block rounded-md border-2 border-ink bg-mint px-3 py-0.5 font-display text-xs font-bold">
                Maker Badges
              </span>
              <h2 className="mt-3 font-display text-2xl font-bold text-teal sm:text-3xl">
                Earn real badges as you ship
              </h2>
              <p className="mt-1.5 text-sm text-ink/80 sm:text-base">
                Public badges are earned from real builds, upvotes, and public
                clubs — and peel into banner stickers. Your Build Streak and
                Club Unlocked badges stay private on your dashboard.
              </p>
            </div>
            <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5">
              <ShipItBadge earned={true} size={136} />
              <IdeaGardenBadge earned={true} size={136} />
              <CrewFoundBadge earned={true} size={136} />
              <BuildStreakBadge earned={true} days={7} size={136} />
              <ClubUnlockedBadge earned={true} size={136} />
            </div>
          </div>
        </section>

        <BlueprintConnector flip={true} />

        {/* Interactive Fanned Card Deck */}
        <CommunityPeekDeck />

        {/* Safe by design */}
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6">
          <div className="rounded-2xl border-2 border-ink bg-teal p-7 text-cream shadow-[6px_6px_0_#1f2d2d] sm:p-10">
            <h2 className="text-center font-display text-2xl font-bold sm:text-3xl">
              Safe by design
            </h2>
            <div className="mt-7 grid gap-6 md:grid-cols-3">
              <div>
                <h3 className="font-display text-lg font-bold text-sun">
                  No private DMs
                </h3>
                <p className="mt-1 text-sm leading-relaxed">
                  Every conversation happens in public or in a group club of at
                  least three members.
                </p>
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-sun">
                  Age-grouped invite clubs
                </h3>
                <p className="mt-1 text-sm leading-relaxed">
                  Private clubs stay within the same age band (16–17 or 18+) and
                  unlock only after 3+ members join.
                </p>
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-sun">
                  Moderated text, zero romance
                </h3>
                <p className="mt-1 text-sm leading-relaxed">
                  Automated safety filters check every post for contact-sharing,
                  bullying, and dating content.
                </p>
              </div>
            </div>
            <div className="mt-8 text-center">
              <Link
                to="/safety"
                className="ii-btn inline-flex items-center rounded-full border-2 border-ink bg-sun px-6 py-2 font-display text-sm font-bold text-ink shadow-[4px_4px_0_#1f2d2d]"
              >
                Read all safety rules
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
