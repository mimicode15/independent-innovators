import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useClerk } from "@clerk/react";
import { api } from "../lib/api";
import SiteNav from "../components/SiteNav";
import ProjectCard from "../components/ProjectCard";

const PROMPTS = [
  "Ready to ship something cool today?",
  "Plant an idea or check on your goals.",
  "Your maker's desk is open.",
  "Build in public. Find your crew.",
];

const CONFETTI = [
  { tx: "-48px", ty: "-34px", rot: "-120deg", bg: "bg-coral" },
  { tx: "-22px", ty: "-52px", rot: "85deg", bg: "bg-sun" },
  { tx: "18px", ty: "-50px", rot: "-95deg", bg: "bg-mint" },
  { tx: "46px", ty: "-36px", rot: "140deg", bg: "bg-teal" },
  { tx: "-36px", ty: "22px", rot: "60deg", bg: "bg-sun" },
  { tx: "38px", ty: "26px", rot: "-110deg", bg: "bg-coral" },
];

function TypedSubtitle() {
  const [idx, setIdx] = useState(0);
  const [chars, setChars] = useState(PROMPTS[0].length);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const fn = (e) => setReduced(e.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);

  useEffect(() => {
    if (reduced) return;
    const phrase = PROMPTS[idx];
    if (chars < phrase.length) {
      const t = setTimeout(() => setChars((c) => c + 1), 38);
      return () => clearTimeout(t);
    }
    const pause = setTimeout(() => {
      setIdx((i) => (i + 1) % PROMPTS.length);
      setChars(0);
    }, 2600);
    return () => clearTimeout(pause);
  }, [idx, chars, reduced]);

  const shown = reduced ? PROMPTS[0] : PROMPTS[idx].slice(0, chars);

  return (
    <p className="mt-1 font-display text-sm font-bold text-ink/80 sm:text-base">
      <span>{shown}</span>
      {!reduced && (
        <span aria-hidden="true" className="ii-blink ml-0.5 text-teal">
          _
        </span>
      )}
    </p>
  );
}

export default function Dashboard() {
  const [profile, setProfile] = useState(null);
  const [projects, setProjects] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [burst, setBurst] = useState(false);
  const navigate = useNavigate();
  const { signOut } = useClerk();

  useEffect(() => {
    api("/profile/me")
      .then((p) => {
        if (!p.onboarded) return navigate("/welcome");
        setProfile(p);
        api("/auth/me")
          .then((u) => setIsAdmin(u.role === "admin"))
          .catch(() => {});
        api("/projects/mine")
          .then(setProjects)
          .catch(() => {});
      })
      .catch(() => navigate("/login"));
  }, [navigate]);

  const checklist = profile
    ? [
        ["Write a bio", !!profile.bio, "/dashboard/profile"],
        ["Add a logo", !!profile.logo_url, "/dashboard/profile"],
        ["Add a banner", !!profile.banner_url, "/dashboard/profile"],
        ["Add a link to your work", profile.links.length > 0, "/dashboard/profile"],
        [
          "List an accomplishment",
          profile.accomplishments.length > 0,
          "/dashboard/profile",
        ],
        ["Add your first project", projects.length > 0, "/projects/new"],
      ]
    : [];
  const done = checklist.filter(([, ok]) => ok).length;

  useEffect(() => {
    if (done === 6 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setBurst(true);
      const t = setTimeout(() => setBurst(false), 450);
      return () => clearTimeout(t);
    }
  }, [done]);

  const logout = () => signOut({ redirectUrl: "/" });

  if (!profile) return null;

  const navItems = [
    { to: `/u/${profile.username}`, icon: "🪪", label: "My page", primary: true },
    { to: "/dashboard/profile", icon: "✏️", label: "Edit" },
    { to: "/dashboard/blog", icon: "📝", label: "Blog" },
    { to: "/dashboard/trackers", icon: "🎯", label: "Trackers" },
    { to: "/projects", icon: "📁", label: "Projects" },
    { to: "/ideas", icon: "🌱", label: "Idea Garden" },
    { to: "/clubs", icon: "🎟️", label: "Clubs" },
    { to: "/dashboard/account", icon: "⚙️", label: "My account" },
    ...(isAdmin ? [{ to: "/admin", icon: "🛡", label: "Admin" }] : []),
  ];

  return (
    <div>
      <SiteNav />
      <main className="mx-auto max-w-5xl px-6 pb-16 pt-4">
        <div className="text-center">
          <h1 className="font-display text-3xl font-bold text-teal sm:text-4xl">
            Hi, {profile.display_name}!
          </h1>
          <TypedSubtitle />
        </div>

        {/* Single tactile control bar */}
        <nav
          aria-label="Workspace navigation"
          className="mt-7 rounded-2xl border-2 border-ink bg-white p-3 shadow-[5px_5px_0_#117a7a]"
        >
          <div className="flex flex-wrap items-center justify-center gap-2 font-display text-xs font-bold sm:text-sm">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`ii-btn inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-4 py-2 shadow-[3px_3px_0_#1f2d2d] ${item.primary ? "bg-coral" : "bg-cream hover:bg-mint"}`}
              >
                <span aria-hidden="true">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ))}
            <button
              type="button"
              onClick={logout}
              className="ii-btn inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-white px-4 py-2 shadow-[3px_3px_0_#1f2d2d]"
            >
              <span aria-hidden="true">🚪</span>
              <span>Log out</span>
            </button>
          </div>
        </nav>

        {/* Finish your setup — 6-segment progress bar */}
        <section className="relative mt-10 rounded-2xl border-2 border-ink bg-white p-6 shadow-[6px_6px_0_#117a7a]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold">
              Finish your setup ({done} of {checklist.length})
            </h2>
            {done === checklist.length && (
              <span className="rounded-full border-2 border-ink bg-sun px-3 py-0.5 font-display text-xs font-bold">
                Desk ready!
              </span>
            )}
          </div>

          {burst && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-10 top-6"
            >
              {CONFETTI.map((c, i) => (
                <span
                  key={i}
                  style={{ "--tx": c.tx, "--ty": c.ty, "--rot": c.rot }}
                  className={`ii-confetti-piece absolute h-2.5 w-2.5 rounded-sm border border-ink ${c.bg}`}
                />
              ))}
            </div>
          )}

          {/* 6-part segmented bar */}
          <div
            role="progressbar"
            aria-valuenow={done}
            aria-valuemin={0}
            aria-valuemax={checklist.length}
            aria-label="Setup completion"
            className="mt-4 grid grid-cols-6 gap-2"
          >
            {checklist.map(([label, ok], i) => (
              <div
                key={label}
                className={`h-3.5 rounded-full border-2 border-ink transition-colors duration-300 ${ok ? (i % 2 === 0 ? "bg-teal" : "bg-sun") : "bg-cream"}`}
              />
            ))}
          </div>

          <ul className="mt-5 grid gap-2 sm:grid-cols-2">
            {checklist.map(([label, ok, href]) => (
              <li
                key={label}
                className="flex items-center justify-between gap-2 rounded-xl border-2 border-ink/20 bg-cream/60 px-3.5 py-2 text-sm"
              >
                <span className={ok ? "font-bold text-teal line-through" : ""}>
                  {ok ? "✓ " : "○ "}
                  {label}
                </span>
                {!ok && (
                  <Link
                    to={href}
                    className="font-display text-xs font-bold text-teal underline"
                  >
                    Do it &rarr;
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </section>

        {/* My projects */}
        <section className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-teal">
              My projects
            </h2>
            <Link
              to="/projects/new"
              className="ii-btn inline-flex items-center rounded-full border-2 border-ink bg-coral px-5 py-2 font-display text-sm font-bold shadow-[4px_4px_0_#1f2d2d]"
            >
              + Add project
            </Link>
          </div>
          {projects.length === 0 ? (
            <p className="mt-4 rounded-2xl border-2 border-dashed border-ink bg-white/70 p-6 text-center">
              You have not added a project yet.
            </p>
          ) : (
            <div className="mt-5 grid gap-6 sm:grid-cols-2">
              {projects.map((p) => (
                <ProjectCard key={p.slug} p={p} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
