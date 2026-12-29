import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@clerk/react";
import { api } from "../lib/api";

const HERO_WORDS = ["Build", "it.", "Share", "it.", "Find", "your"];

const TOPIC_PILLS = [
  { label: "Coding", bg: "bg-mint", rot: "-2deg", factor: 0.018 },
  { label: "Art and design", bg: "bg-sun", rot: "2deg", factor: -0.015 },
  { label: "Blog or magazine", bg: "bg-coral/30", rot: "-1.5deg", factor: 0.014 },
  { label: "Online business", bg: "bg-white", rot: "1.5deg", factor: -0.019 },
];

const FEATURES = [
  {
    t: "Your own page",
    d: "A portfolio site with your banner, logo, colors, projects, and blog.",
    c: "bg-mint",
    r: "-rotate-1",
    preview: "profile",
  },
  {
    t: "Project directory",
    d: "List what you are building and let people find, support, and join it.",
    c: "bg-sun/60",
    r: "rotate-1",
    preview: "directory",
  },
  {
    t: "Clubs",
    d: "Public or invite-only spaces for your crew, watched over by AI moderation.",
    c: "bg-white",
    r: "-rotate-1",
    preview: "clubs",
  },
  {
    t: "Idea Garden",
    d: "Plant an idea, collect upvotes, and get honest feedback.",
    c: "bg-coral/30",
    r: "rotate-1",
    preview: "ideas",
  },
  {
    t: "Blog",
    d: "Write weekly or whenever inspiration hits, right on your page.",
    c: "bg-white",
    r: "rotate-1",
    preview: "blog",
  },
  {
    t: "Private trackers",
    d: "Goals and milestones for your projects. Show progress or keep it private.",
    c: "bg-mint",
    r: "-rotate-1",
    preview: "trackers",
  },
];

const PEEK_CARDS = [
  {
    kind: "Project",
    title: "Solar Zine Collective",
    meta: "Blog or magazine · Wants: Collaborators",
    body: "A monthly student-run print & web zine on climate inventions and DIY solar builds.",
    bg: "bg-mint",
  },
  {
    kind: "Idea",
    title: "Swap-a-Skill Study Board",
    meta: "Idea Garden · 12 votes",
    body: "Trade 30 minutes of Python debugging for 30 minutes of illustration feedback.",
    bg: "bg-sun/70",
  },
  {
    kind: "Club",
    title: "Teen Hardware Workbench",
    meta: "Public & moderated · Open group",
    body: "Weekly show-and-tell for robotics, 3D printing, and recycled electronics.",
    bg: "bg-white",
  },
  {
    kind: "Tracker",
    title: "Ship v1 before finals",
    meta: "Goal tracker · 4 of 6 done",
    body: "Sketch wireframes, build prototype, run 5 beta tests, publish launch post.",
    bg: "bg-coral/30",
  },
  {
    kind: "Blog",
    title: "How I printed 40 stickers at home",
    meta: "Maker log · 3 min read",
    body: "Paper weights, cutting tricks, and what I would do differently next run.",
    bg: "bg-cream",
  },
];

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const fn = (e) => setReduced(e.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);
  return reduced;
}

function MiniPreview({ kind }) {
  if (kind === "profile") {
    return (
      <div className="mb-4 rounded-xl border-2 border-ink bg-cream p-2.5">
        <div className="h-6 rounded-md border border-ink bg-coral" />
        <div className="-mt-3 ml-2 flex items-end gap-2">
          <div className="h-7 w-7 rounded-full border-2 border-ink bg-sun" />
          <div className="h-2.5 w-20 rounded bg-ink/80" />
        </div>
        <div className="mt-2 flex gap-1.5">
          <span className="h-2 w-10 rounded-full bg-teal/40" />
          <span className="h-2 w-12 rounded-full bg-ink/20" />
        </div>
      </div>
    );
  }
  if (kind === "directory") {
    return (
      <div className="mb-4 rounded-xl border-2 border-ink bg-cream p-2.5">
        <div className="flex items-center justify-between">
          <span className="rounded-t-md border-2 border-b-0 border-ink bg-mint px-2 py-0.5 text-[10px] font-bold">
            Coding
          </span>
          <span className="rounded-full border border-ink bg-coral px-2 py-0.5 text-[10px] font-bold">
            I&apos;m interested
          </span>
        </div>
        <div className="rounded-b-lg rounded-tr-lg border-2 border-ink bg-white p-2">
          <div className="h-2.5 w-24 rounded bg-ink/80" />
          <div className="mt-1.5 h-2 w-32 rounded bg-ink/25" />
        </div>
      </div>
    );
  }
  if (kind === "clubs") {
    return (
      <div className="mb-4 flex items-center justify-between rounded-xl border-2 border-ink bg-cream p-2.5">
        <div>
          <div className="h-2.5 w-20 rounded bg-ink/80" />
          <span className="mt-1.5 inline-block rounded-full border border-ink bg-teal px-2 py-0.5 text-[10px] font-bold text-cream">
            Public &amp; moderated
          </span>
        </div>
        <div className="flex -space-x-1.5">
          <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-ink bg-sun text-[10px] font-bold">
            A
          </span>
          <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-ink bg-mint text-[10px] font-bold">
            B
          </span>
          <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-ink bg-coral text-[10px] font-bold">
            C
          </span>
        </div>
      </div>
    );
  }
  if (kind === "ideas") {
    return (
      <div className="mb-4 flex items-center gap-2 rounded-xl border-2 border-ink bg-cream p-2.5">
        <div className="flex h-10 w-10 flex-col items-center justify-center rounded-lg border-2 border-ink bg-sun text-[10px] font-bold">
          <span>🌱</span>
          <span>12</span>
        </div>
        <div className="flex-1">
          <div className="h-2.5 w-24 rounded bg-ink/80" />
          <div className="mt-1.5 h-2 w-28 rounded bg-ink/25" />
        </div>
      </div>
    );
  }
  if (kind === "blog") {
    return (
      <div className="mb-4 rounded-xl border-2 border-ink bg-cream p-2.5">
        <div className="h-2.5 w-28 rounded bg-teal" />
        <div className="mt-2 space-y-1">
          <div className="h-1.5 w-full rounded bg-ink/25" />
          <div className="h-1.5 w-5/6 rounded bg-ink/25" />
          <div className="h-1.5 w-2/3 rounded bg-ink/25" />
        </div>
      </div>
    );
  }
  return (
    <div className="mb-4 rounded-xl border-2 border-ink bg-cream p-2.5">
      <div className="grid grid-cols-6 gap-1">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div
            key={n}
            className={`h-2.5 rounded-sm border border-ink ${n <= 4 ? "bg-teal" : "bg-white"}`}
          />
        ))}
      </div>
      <div className="mt-2 h-2 w-24 rounded bg-ink/40" />
    </div>
  );
}

function FeatureCard({ f, reduced }) {
  const [spot, setSpot] = useState({ x: 50, y: 50, on: false });

  return (
    <div
      onPointerMove={
        reduced
          ? undefined
          : (e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setSpot({
                x: e.clientX - r.left,
                y: e.clientY - r.top,
                on: true,
              });
            }
      }
      onPointerLeave={() => setSpot((s) => ({ ...s, on: false }))}
      className={`ii-card relative overflow-hidden p-6 ${f.c} ${f.r}`}
    >
      {!reduced && spot.on && (
        <div
          aria-hidden="true"
          className="ii-halftone pointer-events-none absolute h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-20"
          style={{ left: spot.x, top: spot.y }}
        />
      )}
      <div className="relative z-10">
        <MiniPreview kind={f.preview} />
        <h3 className="font-display text-xl font-bold">{f.t}</h3>
        <p className="mt-2">{f.d}</p>
      </div>
    </div>
  );
}

function DraggableSticker({ reduced }) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const dragRef = useRef(null);

  function onPointerDown(e) {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX - pos.x,
      startY: e.clientY - pos.y,
    };
  }
  function onPointerMove(e) {
    if (!dragRef.current) return;
    const nx = Math.max(-140, Math.min(140, e.clientX - dragRef.current.startX));
    const ny = Math.max(-90, Math.min(90, e.clientY - dragRef.current.startY));
    setPos({ x: nx, y: ny });
  }
  function onPointerUp() {
    dragRef.current = null;
  }
  function onKeyDown(e) {
    const step = 14;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setPos((p) => ({ ...p, x: Math.max(-140, p.x - step) }));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setPos((p) => ({ ...p, x: Math.min(140, p.x + step) }));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setPos((p) => ({ ...p, y: Math.max(-90, p.y - step) }));
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setPos((p) => ({ ...p, y: Math.min(90, p.y + step) }));
    } else if (e.key === "0" || e.key === "Escape") {
      setPos({ x: 0, y: 0 });
    }
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="100% Indie floppy sticker. Drag or use arrow keys to move, press 0 to reset."
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={onKeyDown}
      style={{
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0) rotate(-6deg)`,
        touchAction: "none",
      }}
      className={`inline-flex select-none flex-col items-center rounded-2xl border-2 border-ink bg-sun px-4 py-3 text-center shadow-[4px_4px_0_#1f2d2d] ${reduced ? "" : "transition-shadow hover:shadow-[7px_7px_0_#1f2d2d]"}`}
    >
      <svg width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <rect x="3" y="3" width="30" height="30" rx="4" fill="#fff6e8" stroke="#1f2d2d" strokeWidth="2.5" />
        <rect x="9" y="3" width="16" height="11" fill="#bfe6e1" stroke="#1f2d2d" strokeWidth="2" />
        <rect x="19" y="5" width="3.5" height="6" fill="#1f2d2d" />
        <rect x="8" y="19" width="20" height="11" rx="1.5" fill="#ff6b5b" stroke="#1f2d2d" strokeWidth="2" />
      </svg>
      <span className="mt-1 font-display text-xs font-bold uppercase tracking-wide">
        100% Indie
      </span>
      <span className="text-[10px] opacity-75">drag or arrows</span>
    </div>
  );
}

function CurvedMarquee({ reduced }) {
  const [offset, setOffset] = useState(0);
  const dragRef = useRef(null);

  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    let last = performance.now();
    function tick(now) {
      const dt = now - last;
      last = now;
      if (!dragRef.current) {
        setOffset((o) => (o - dt * 0.028) % 600);
      }
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  function onPointerDown(e) {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { startX: e.clientX, startOffset: offset };
  }
  function onPointerMove(e) {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    setOffset((dragRef.current.startOffset + dx * 0.8) % 600);
  }
  function onPointerUp() {
    dragRef.current = null;
  }

  const phrase =
    "BUILD IT ✦ SHARE IT ✦ FIND YOUR CREW ✦ NO ALGORITHMS ✦ JUST MAKERS ✦ ";
  const repeated = phrase.repeat(4);

  return (
    <section
      aria-label="Maker motto ribbon"
      className="relative my-8 select-none overflow-hidden py-2"
    >
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        style={{ touchAction: "pan-y" }}
        className="w-full cursor-grab active:cursor-grabbing"
      >
        <svg
          viewBox="0 0 1200 115"
          className="h-24 w-full sm:h-28"
          role="img"
          aria-label="Build it, share it, find your crew, no algorithms, just makers"
        >
          <defs>
            <path
              id="ii-curve-path"
              d="M -200,72 Q 300,14 600,66 T 1400,66"
              fill="none"
            />
          </defs>
          <path
            d="M -200,72 Q 300,14 600,66 T 1400,66"
            fill="none"
            stroke="#117a7a"
            strokeWidth="44"
            strokeLinecap="round"
          />
          <path
            d="M -200,72 Q 300,14 600,66 T 1400,66"
            fill="none"
            stroke="#1f2d2d"
            strokeWidth="48"
            strokeLinecap="round"
            opacity="0.16"
            transform="translate(0,4)"
          />
          <text
            fill="#fff6e8"
            fontFamily="Comfortaa, Trebuchet MS, sans-serif"
            fontWeight="700"
            fontSize="18"
            letterSpacing="2"
            dy="6"
          >
            <textPath
              href="#ii-curve-path"
              startOffset={`${((offset % 600) + 600) % 600 - 400}px`}
            >
              {repeated}
            </textPath>
          </text>
        </svg>
      </div>
      <div className="mx-auto flex max-w-6xl justify-center gap-2 px-6">
        <button
          type="button"
          onClick={() => setOffset((o) => o + 70)}
          aria-label="Shift ribbon left"
          className="ii-btn rounded-full border-2 border-ink bg-white px-3 py-1 font-display text-xs font-bold shadow-[2px_2px_0_#1f2d2d]"
        >
          &larr; Slide
        </button>
        <button
          type="button"
          onClick={() => setOffset((o) => o - 70)}
          aria-label="Shift ribbon right"
          className="ii-btn rounded-full border-2 border-ink bg-white px-3 py-1 font-display text-xs font-bold shadow-[2px_2px_0_#1f2d2d]"
        >
          Slide &rarr;
        </button>
      </div>
    </section>
  );
}

export default function Landing() {
  const { isLoaded, isSignedIn } = useAuth();
  const reduced = useReducedMotion();
  const [latestProject, setLatestProject] = useState(null);
  const [clubCount, setClubCount] = useState(null);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [activePeek, setActivePeek] = useState(2);

  useEffect(() => {
    api("/projects?limit=1")
      .then((d) => {
        if (d?.items?.[0]) setLatestProject(d.items[0]);
      })
      .catch(() => {});
    api("/clubs?limit=50")
      .then((list) => {
        if (Array.isArray(list)) setClubCount(list.length);
      })
      .catch(() => {});
  }, []);

  function onHeroMove(e) {
    if (reduced) return;
    const r = e.currentTarget.getBoundingClientRect();
    setPointer({
      x: e.clientX - (r.left + r.width / 2),
      y: e.clientY - (r.top + r.height / 2),
    });
  }

  return (
    <div className="min-h-screen">
      {/* Centered 2-row header */}
      <header className="mx-auto max-w-6xl px-6 pb-4 pt-6 text-center">
        <Link
          to={isLoaded && isSignedIn ? "/dashboard" : "/"}
          className="inline-block font-display text-2xl font-bold text-teal sm:text-3xl"
        >
          independent<span className="text-coral">.</span>innovators
        </Link>
        <nav
          aria-label="Primary"
          className="mt-4 flex flex-wrap items-center justify-center gap-2 font-display text-sm font-bold sm:gap-3"
        >
          <Link
            to="/projects"
            className="inline-flex min-h-[44px] items-center px-3 hover:text-teal"
          >
            Projects
          </Link>
          <Link
            to="/ideas"
            className="inline-flex min-h-[44px] items-center px-3 hover:text-teal"
          >
            Idea Garden
          </Link>
          <Link
            to="/clubs"
            className="inline-flex min-h-[44px] items-center px-3 hover:text-teal"
          >
            Clubs
          </Link>
          <a
            href="#safety"
            className="inline-flex min-h-[44px] items-center px-3 hover:text-teal"
          >
            Safety
          </a>
          {isLoaded && isSignedIn ? (
            <Link
              to="/dashboard"
              className="ii-btn inline-flex items-center rounded-full border-2 border-ink bg-coral px-5 py-2 shadow-[4px_4px_0_#1f2d2d]"
            >
              Dashboard
            </Link>
          ) : isLoaded ? (
            <>
              <Link
                to="/login"
                className="inline-flex min-h-[44px] items-center px-3 hover:text-teal"
              >
                Log in
              </Link>
              <Link
                to="/join"
                className="ii-btn inline-flex items-center rounded-full border-2 border-ink bg-coral px-5 py-2 shadow-[4px_4px_0_#1f2d2d]"
              >
                Join free
              </Link>
            </>
          ) : null}
        </nav>
      </header>

      <main>
        {/* Centered Maker's Desk Hero */}
        <section
          onPointerMove={onHeroMove}
          className="relative mx-auto max-w-6xl px-6 pb-10 pt-8 text-center sm:pt-12"
        >
          {/* Left margin desk items (>= 1100px) */}
          <div className="hidden min-[1100px]:flex min-[1100px]:flex-col min-[1100px]:items-start min-[1100px]:gap-5 min-[1100px]:absolute min-[1100px]:left-4 min-[1100px]:top-8 min-[1100px]:w-56">
            <DraggableSticker reduced={reduced} />

            {/* Latest real project card or Example */}
            {latestProject ? (
              <Link
                to={`/projects/${latestProject.slug}`}
                className="ii-card block w-full -rotate-1 bg-white p-4 text-left"
              >
                <span className="inline-block rounded-md border border-ink bg-mint px-2 py-0.5 font-display text-[11px] font-bold">
                  Newest project
                </span>
                <p className="mt-2 truncate font-display text-sm font-bold">
                  {latestProject.name}
                </p>
                <p className="text-xs text-ink/70">by @{latestProject.owner}</p>
                <p className="mt-1 line-clamp-2 text-xs">
                  {latestProject.short_description}
                </p>
              </Link>
            ) : (
              <div className="ii-card w-full -rotate-1 bg-white p-4 text-left">
                <span className="inline-block rounded-md border border-ink bg-sun px-2 py-0.5 font-display text-[11px] font-bold">
                  Example
                </span>
                <p className="mt-2 font-display text-sm font-bold">
                  Pocket Weather Station
                </p>
                <p className="mt-1 text-xs text-ink/75">
                  List your first build in the directory and it appears right
                  here.
                </p>
              </div>
            )}
          </div>

          {/* Right margin desk items (>= 1100px) */}
          <div className="hidden min-[1100px]:flex min-[1100px]:flex-col min-[1100px]:items-end min-[1100px]:gap-5 min-[1100px]:absolute min-[1100px]:right-4 min-[1100px]:top-10 min-[1100px]:w-56">
            {clubCount !== null && (
              <Link
                to="/clubs"
                className="ii-card block w-48 rotate-2 bg-sun p-4 text-left"
              >
                <p className="font-display text-xs font-bold uppercase tracking-wide">
                  Open clubs
                </p>
                <p className="mt-1 font-display text-2xl font-bold">
                  {clubCount} {clubCount === 1 ? "club" : "clubs"}
                </p>
                <p className="mt-1 text-xs">Public &amp; moderated spaces</p>
              </Link>
            )}

            <div className="flex flex-wrap justify-end gap-2 pt-2">
              {TOPIC_PILLS.map((pill) => (
                <Link
                  key={pill.label}
                  to={`/projects?category=${encodeURIComponent(pill.label)}`}
                  style={{
                    transform: reduced
                      ? `rotate(${pill.rot})`
                      : `translate3d(${(pointer.x * pill.factor).toFixed(1)}px, ${(pointer.y * pill.factor).toFixed(1)}px, 0) rotate(${pill.rot})`,
                  }}
                  className={`rounded-full border-2 border-ink px-3 py-1.5 font-display text-xs font-bold shadow-[3px_3px_0_#1f2d2d] transition-transform duration-150 ${pill.bg}`}
                >
                  {pill.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Center Hero Column */}
          <div className="mx-auto max-w-2xl">
            <span className="inline-block -rotate-2 rounded-lg border-2 border-ink bg-sun px-4 py-1.5 font-display text-sm font-bold shadow-[3px_3px_0_#1f2d2d]">
              For young makers, ages 16–25
            </span>

            <h1 className="mt-6 font-display text-[40px] font-bold leading-[1.08] text-teal sm:text-[58px] lg:text-[72px]">
              {HERO_WORDS.map((w, i) => (
                <span
                  key={`${w}-${i}`}
                  className="ii-word-reveal mr-3"
                  style={{ animationDelay: reduced ? "0ms" : `${i * 45}ms` }}
                >
                  {w}
                </span>
              ))}
              <span
                className="ii-word-reveal relative inline-block"
                style={{ animationDelay: reduced ? "0ms" : "270ms" }}
              >
                crew.
                <svg
                  aria-hidden="true"
                  viewBox="0 0 210 20"
                  className="pointer-events-none absolute -bottom-2 left-0 w-full"
                  fill="none"
                >
                  <path
                    d="M4 13 C 52 4, 146 18, 206 8"
                    stroke="#ff6b5b"
                    strokeWidth="6"
                    strokeLinecap="round"
                    className="ii-draw-underline"
                  />
                </svg>
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-[17px] leading-relaxed sm:text-lg">
              Build your own page, share your projects, plant ideas in the Idea
              Garden, and form moderated clubs — without algorithms, ads, or
              private DMs.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 font-display font-bold">
              {isLoaded && isSignedIn ? (
                <Link
                  to="/dashboard"
                  className="ii-btn inline-flex items-center rounded-full border-2 border-ink bg-coral px-8 py-3 shadow-[4px_4px_0_#1f2d2d]"
                >
                  Open my dashboard
                </Link>
              ) : (
                <Link
                  to="/join"
                  className="ii-btn inline-flex items-center rounded-full border-2 border-ink bg-coral px-8 py-3 shadow-[4px_4px_0_#1f2d2d]"
                >
                  Join free
                </Link>
              )}
              <Link
                to="/projects"
                className="ii-btn inline-flex items-center rounded-full border-2 border-ink bg-white px-8 py-3 shadow-[4px_4px_0_#117a7a]"
              >
                Browse projects
              </Link>
            </div>
          </div>

          {/* Stacked desk items below 1100px */}
          <div className="mx-auto mt-10 grid max-w-2xl gap-4 sm:grid-cols-2 min-[1100px]:hidden">
            <div className="flex items-center justify-center">
              <DraggableSticker reduced={reduced} />
            </div>
            {latestProject ? (
              <Link
                to={`/projects/${latestProject.slug}`}
                className="ii-card block bg-white p-4 text-left"
              >
                <span className="inline-block rounded-md border border-ink bg-mint px-2 py-0.5 font-display text-xs font-bold">
                  Newest project
                </span>
                <p className="mt-2 truncate font-display font-bold">
                  {latestProject.name}
                </p>
                <p className="text-xs text-ink/70">by @{latestProject.owner}</p>
              </Link>
            ) : (
              <div className="ii-card bg-white p-4 text-left">
                <span className="inline-block rounded-md border border-ink bg-sun px-2 py-0.5 font-display text-xs font-bold">
                  Example
                </span>
                <p className="mt-2 font-display font-bold">
                  Pocket Weather Station
                </p>
                <p className="text-xs text-ink/75">
                  Add the first project to show it here.
                </p>
              </div>
            )}
            {clubCount !== null && (
              <Link
                to="/clubs"
                className="ii-card block bg-sun p-4 text-left"
              >
                <p className="font-display text-xs font-bold uppercase">
                  Open clubs
                </p>
                <p className="mt-1 font-display text-xl font-bold">
                  {clubCount} {clubCount === 1 ? "club" : "clubs"}
                </p>
              </Link>
            )}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {TOPIC_PILLS.map((pill) => (
                <Link
                  key={pill.label}
                  to={`/projects?category=${encodeURIComponent(pill.label)}`}
                  className={`rounded-full border-2 border-ink px-3 py-1.5 font-display text-xs font-bold shadow-[3px_3px_0_#1f2d2d] ${pill.bg}`}
                >
                  {pill.label}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Curved draggable marquee */}
        <CurvedMarquee reduced={reduced} />

        {/* Six feature cards */}
        <section id="features" className="mx-auto max-w-6xl px-6 py-12">
          <h2 className="text-center font-display text-3xl font-bold text-teal">
            Everything on your maker&apos;s desk
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-center">
            Simple, honest tools to publish your work and find collaborators.
          </p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <FeatureCard key={f.t} f={f} reduced={reduced} />
            ))}
          </div>
        </section>

        {/* Peek inside the community (5 fanned Example cards) */}
        <section className="mx-auto max-w-6xl px-6 py-12">
          <div className="text-center">
            <span className="inline-block rounded-md border-2 border-ink bg-sun px-3 py-1 font-display text-xs font-bold">
              Examples
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold text-teal">
              Peek inside the community
            </h2>
            <p className="mt-1 text-sm text-ink/75">
              Sample cards showing what makers share here. Click any card to
              bring it forward.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-4 lg:flex-nowrap lg:items-center lg:gap-0 lg:py-8">
            {PEEK_CARDS.map((card, i) => {
              const active = i === activePeek;
              const spreadRot = (i - 2) * 4;
              const spreadY = Math.abs(i - 2) * 8;
              return (
                <button
                  key={card.title}
                  type="button"
                  onClick={() => setActivePeek(i)}
                  aria-pressed={active}
                  style={{
                    transform: reduced
                      ? undefined
                      : active
                        ? "translateY(-14px) rotate(0deg) scale(1.04)"
                        : `translateY(${spreadY}px) rotate(${spreadRot}deg)`,
                    zIndex: active ? 30 : 10 + i,
                  }}
                  className={`w-full max-w-[260px] rounded-2xl border-2 border-ink p-5 text-left transition-all duration-300 lg:-mx-5 ${card.bg} ${active ? "shadow-[7px_7px_0_#117a7a]" : "shadow-[4px_4px_0_#1f2d2d]"}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-ink bg-white px-2.5 py-0.5 font-display text-[11px] font-bold">
                      {card.kind}
                    </span>
                    <span className="rounded-md border border-ink bg-cream px-2 py-0.5 font-display text-[10px] font-bold uppercase">
                      Example
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-base font-bold">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-xs font-bold text-teal">
                    {card.meta}
                  </p>
                  <p className="mt-2 text-sm leading-snug">{card.body}</p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Teal Safe by Design band */}
        <section id="safety" className="mx-auto max-w-6xl px-6 py-10">
          <div className="rounded-2xl border-2 border-ink bg-teal p-8 text-cream shadow-[6px_6px_0_#1f2d2d] sm:p-10">
            <h2 className="text-center font-display text-3xl font-bold">
              Safe by design
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-3">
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

      <footer className="mx-auto max-w-6xl px-6 pb-12 pt-4 text-center text-sm">
        <div className="flex flex-wrap items-center justify-center gap-6 font-display font-bold">
          <Link to="/safety" className="hover:text-teal hover:underline">
            Safety
          </Link>
          <Link to="/privacy" className="hover:text-teal hover:underline">
            Privacy
          </Link>
          <Link to="/terms" className="hover:text-teal hover:underline">
            Terms
          </Link>
        </div>
        <p className="mt-3 text-xs text-ink/70">
          Independent Innovators — built for young makers ages 16–25.
        </p>
      </footer>
    </div>
  );
}
