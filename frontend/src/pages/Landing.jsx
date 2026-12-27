import { Link } from "react-router-dom";
import { useAuth } from "@clerk/react";

const features = [
  {
    t: "Your own page",
    d: "A portfolio site with your banner, logo, colors, projects, and blog.",
    c: "bg-mint",
    r: "-rotate-1",
  },
  {
    t: "Project directory",
    d: "List what you are building and let people find, follow, and join it.",
    c: "bg-sun/60",
    r: "rotate-1",
  },
  {
    t: "Clubs",
    d: "Public or invite-only spaces for your crew, watched over by AI moderation.",
    c: "bg-white",
    r: "-rotate-1",
  },
  {
    t: "Idea Garden",
    d: "Plant an idea, collect upvotes, and get honest feedback.",
    c: "bg-coral/30",
    r: "rotate-1",
  },
  {
    t: "Blog",
    d: "Write weekly or whenever inspiration hits, right on your page.",
    c: "bg-white",
    r: "rotate-1",
  },
  {
    t: "Private trackers",
    d: "Goals and milestones for your projects. Show progress or keep it private.",
    c: "bg-mint",
    r: "-rotate-1",
  },
];

function Nav({ isLoaded, isSignedIn }) {
  return (
    <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
      <Link
        to={isLoaded && isSignedIn ? "/dashboard" : "/"}
        className="font-display text-xl font-bold text-teal"
      >
        independent<span className="text-coral">.</span>innovators
      </Link>
      <div className="flex items-center gap-3 font-display text-sm font-bold">
        <Link to="/projects" className="hidden px-3 sm:block">
          Projects
        </Link>
        <a href="#features" className="hidden px-3 sm:block">
          Features
        </a>
        <a href="#safety" className="hidden px-3 sm:block">
          Safety
        </a>
        {isLoaded && isSignedIn ? (
          <Link
            to="/dashboard"
            className="rounded-full border-2 border-ink bg-coral px-5 py-2 shadow-[3px_3px_0_#1f2d2d]"
          >
            Dashboard
          </Link>
        ) : (
          <>
            <Link to="/login" className="px-3">
              Log in
            </Link>
            <Link
              to="/join"
              className="rounded-full border-2 border-ink bg-coral px-5 py-2 shadow-[3px_3px_0_#1f2d2d]"
            >
              Join
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default function Landing() {
  const { isLoaded, isSignedIn } = useAuth();

  return (
    <div>
      <Nav isLoaded={isLoaded} isSignedIn={isSignedIn} />

      <header className="mx-auto max-w-6xl px-6 pb-20 pt-14">
        <p className="inline-block -rotate-2 rounded-md border-2 border-ink bg-sun px-3 py-1 font-display text-sm font-bold">
          for young founders and independent learners
        </p>
        <h1 className="mt-6 max-w-3xl font-display text-4xl font-bold leading-tight text-teal sm:text-6xl">
          Build it. Share it. Find your{" "}
          <span className="relative whitespace-nowrap">
            crew.
            <svg
              className="absolute -bottom-3 left-0 w-full"
              viewBox="0 0 200 12"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2 8 C 30 1, 50 12, 80 6 S 140 2, 198 8"
                stroke="#ff6b5b"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </h1>
        <p className="mt-8 max-w-xl text-lg">
          A safe home for ages 16 to 25 who run blogs, magazines, code projects,
          and online businesses. Show your work, find collaborators, and grow
          your ideas with people who get it.
        </p>
        <div className="mt-8 flex flex-wrap gap-4 font-display font-bold">
          <Link
            to={isLoaded && isSignedIn ? "/dashboard" : "/join"}
            className="rounded-full border-2 border-ink bg-coral px-7 py-3 shadow-[4px_4px_0_#1f2d2d]"
          >
            {isLoaded && isSignedIn ? "Go to dashboard" : "Start your journey"}
          </Link>
          <a
            href="#features"
            className="rounded-full border-2 border-ink bg-white px-7 py-3 shadow-[4px_4px_0_#117a7a]"
          >
            See what is inside
          </a>
        </div>
      </header>

      <section id="features" className="mx-auto max-w-6xl px-6 pb-20">
        <h2 className="font-display text-3xl font-bold text-teal">
          Everything a young founder needs
        </h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <article
              key={f.t}
              className={`${f.c} ${f.r} rounded-2xl border-2 border-ink p-6 shadow-[6px_6px_0_#117a7a]`}
            >
              <h3 className="font-display text-lg font-bold">{f.t}</h3>
              <p className="mt-2">{f.d}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="safety" className="bg-teal py-16 text-cream">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="font-display text-3xl font-bold">Safe by design</h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-3">
            <li className="rounded-2xl border-2 border-cream/60 p-5">
              <strong>No private chats.</strong> Every conversation happens in
              public spaces or clubs.
            </li>
            <li className="rounded-2xl border-2 border-cream/60 p-5">
              <strong>No romance.</strong> This is a place to build and learn.
            </li>
            <li className="rounded-2xl border-2 border-cream/60 p-5">
              <strong>Watched over.</strong> AI-assisted moderation plus human
              review.
            </li>
          </ul>
        </div>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-10 text-sm">
        <span>
          Independent Innovators. Built by a young founder, for young founders.
        </span>
        <div className="flex flex-wrap gap-4 font-bold">
          <Link to="/safety" className="underline">
            Safety and rules
          </Link>
          <Link to="/privacy" className="underline">
            Privacy
          </Link>
          <Link to="/terms" className="underline">
            Terms
          </Link>
        </div>
      </footer>
    </div>
  );
}
