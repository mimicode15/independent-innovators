import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@clerk/react";
import { api } from "../lib/api";
import { inputClass } from "../lib/options";
import SiteNav from "../components/SiteNav";

const EXAMPLE_CLUBS = [
  {
    name: "Weekend Zine Makers",
    description:
      "Swap page layouts, risograph tips, and monthly themes with other student zine editors.",
    visibility: "Public",
  },
  {
    name: "Hardware Bench",
    description:
      "Arduino, micro:bit, and soldering beginners troubleshooting circuits and sharing schematics.",
    visibility: "Public",
  },
  {
    name: "Indie Story Lab",
    description:
      "Short fiction, worldbuilding sprints, and constructive beta-reading every Sunday.",
    visibility: "Public",
  },
];


const AVATAR_COLORS = ["bg-mint", "bg-sun", "bg-coral/40"];

function clubInitials(name = "") {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return [words[0][0].toUpperCase(), words[1][0].toUpperCase()];
  }
  const ch = (words[0] || "C")[0].toUpperCase();
  return [ch, "✦"];
}

function ClubPass({ c, onPreview }) {
  const isInvite = c.visibility === "invite";
  const chips = clubInitials(c.name);
  const countChips = Math.min(3, Math.max(1, c.member_count || 1));

  return (
    <article className="ii-card ii-pass-notch flex flex-col justify-between bg-white p-5">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-ink bg-sun font-display text-lg font-bold shadow-[2px_2px_0_#1f2d2d]"
            >
              {chips[0]}
            </span>
            <div className="min-w-0">
              <p className="font-display text-[10px] font-bold uppercase tracking-widest text-ink/60">
                Club Pass
              </p>
              <Link
                to={`/clubs/${c.slug}`}
                className="font-display text-lg font-bold leading-snug hover:text-teal hover:underline"
              >
                {c.name}
              </Link>
            </div>
          </div>
        </div>

        <p className="mt-3 line-clamp-3 text-sm leading-relaxed">
          {c.description}
        </p>
      </div>

      <div className="mt-4 border-t-2 border-dashed border-ink/25 pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Shield badge */}
          {isInvite ? (
            <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-sun px-3 py-1 font-display text-xs font-bold">
              <span aria-hidden="true">🔒</span> Invite only
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-teal px-3 py-1 font-display text-xs font-bold text-cream">
              <span aria-hidden="true">🛡</span> Public &amp; moderated
            </span>
          )}

          {/* Real member count + fanning badges */}
          <div className="group flex items-center gap-2">
            <div
              aria-hidden="true"
              className="flex -space-x-2 transition-all duration-200 group-hover:space-x-0.5"
            >
              {Array.from({ length: countChips }).map((_, i) => (
                <span
                  key={i}
                  className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-ink font-display text-[11px] font-bold ${AVATAR_COLORS[i % AVATAR_COLORS.length]}`}
                >
                  {i === 0 ? chips[0] : i === 1 ? chips[1] : "+"}
                </span>
              ))}
            </div>
            <span className="text-xs font-bold text-teal">
              {c.member_count} {c.member_count === 1 ? "member" : "members"}
            </span>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onPreview(c)}
            className="ii-btn rounded-full border-2 border-ink bg-cream px-4 py-1.5 font-display text-xs font-bold shadow-[2px_2px_0_#1f2d2d]"
          >
            Peek threads
          </button>
          <Link
            to={`/clubs/${c.slug}`}
            className="ii-btn inline-flex items-center rounded-full border-2 border-ink bg-coral px-4 py-1.5 font-display text-xs font-bold shadow-[2px_2px_0_#1f2d2d]"
          >
            Open club &rarr;
          </Link>
        </div>
      </div>
    </article>
  );
}

function ClubDrawer({ club, onClose }) {
  const [posts, setPosts] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setPosts(null);
    setError("");
    api(`/clubs/${club.slug}/posts`)
      .then((list) => {
        if (!cancelled) setPosts(Array.isArray(list) ? list : []);
      })
      .catch((e) => {
        if (!cancelled) setError(e.message);
      });

    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      cancelled = true;
      window.removeEventListener("keydown", onKey);
    };
  }, [club.slug, onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-club-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex justify-end bg-ink/45"
    >
      <div className="flex h-full w-full max-w-md flex-col border-l-2 border-ink bg-cream p-6 shadow-[-6px_0_0_#117a7a]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border-2 border-ink bg-teal px-2.5 py-0.5 font-display text-[11px] font-bold text-cream">
                {club.visibility === "invite"
                  ? "Invite only"
                  : "Public & moderated"}
              </span>
              <span className="rounded-full border-2 border-ink bg-sun px-2.5 py-0.5 font-display text-[11px] font-bold">
                {club.member_count}{" "}
                {club.member_count === 1 ? "member" : "members"}
              </span>
            </div>
            <h2
              id="drawer-club-title"
              className="mt-2 font-display text-2xl font-bold text-teal"
            >
              {club.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="ii-btn inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-white font-display font-bold shadow-[2px_2px_0_#1f2d2d]"
          >
            ✕
          </button>
        </div>

        <p className="mt-2 text-sm">{club.description}</p>

        <div className="mt-4 flex-1 overflow-y-auto border-t-2 border-dashed border-ink/25 pt-4">
          <p className="font-display text-xs font-bold uppercase tracking-wide text-teal">
            Recent club threads
          </p>
          {error && (
            <p role="alert" className="mt-3 text-sm font-bold text-red-700">
              {error}
            </p>
          )}
          {posts === null && !error && (
            <p className="mt-3 text-sm opacity-70">Loading threads...</p>
          )}
          {posts !== null && posts.length === 0 && (
            <p className="mt-3 rounded-xl border-2 border-dashed border-ink/40 bg-white/70 p-4 text-sm">
              No threads yet. Open the club to start the first conversation.
            </p>
          )}
          <ul className="mt-3 space-y-3">
            {(posts || []).slice(0, 8).map((post) => (
              <li
                key={post.id}
                className="rounded-xl border-2 border-ink bg-white p-3.5 shadow-[3px_3px_0_#117a7a]"
              >
                <p className="text-xs font-bold text-teal">@{post.author}</p>
                <p className="mt-1 whitespace-pre-line text-sm">{post.body}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4 pt-2">
          <Link
            to={`/clubs/${club.slug}`}
            className="ii-btn flex w-full items-center justify-center rounded-full border-2 border-ink bg-coral py-2.5 font-display text-sm font-bold shadow-[4px_4px_0_#1f2d2d]"
          >
            Open full club room &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function Clubs() {
  const { isLoaded, isSignedIn } = useAuth();
  const [q, setQ] = useState("");
  const [clubs, setClubs] = useState([]);
  const [mine, setMine] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [previewClub, setPreviewClub] = useState(null);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      setMine([]);
      return;
    }
    let cancelled = false;
    api("/clubs/mine")
      .then((d) => {
        if (!cancelled) setMine(d);
      })
      .catch(() => {
        if (!cancelled) setMine([]);
      });
    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn]);

  useEffect(() => {
    const t = setTimeout(() => {
      api(`/clubs?q=${encodeURIComponent(q.trim())}`)
        .then((d) => {
          setClubs(d);
          setError("");
          setLoaded(true);
        })
        .catch((e) => setError(e.message));
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <div>
      <SiteNav />
      <main className="mx-auto max-w-6xl px-6 pb-16">
        <div className="text-center">
          <h1 className="font-display text-3xl font-bold text-teal sm:text-4xl">
            Clubs
          </h1>
          <p className="mx-auto mt-2 max-w-xl">
            Group spaces for your project, your crew, or your craft. Public
            clubs are open and moderated; invite-only clubs are age-grouped and
            unlock at 3+ members.
          </p>
          <div className="mt-5">
            <Link
              to="/clubs/new"
              className="ii-btn inline-flex items-center rounded-full border-2 border-ink bg-coral px-6 py-2.5 font-display font-bold shadow-[4px_4px_0_#1f2d2d]"
            >
              + Start a club
            </Link>
          </div>
        </div>

        {mine.length > 0 && (
          <section className="mt-10">
            <h2 className="font-display text-xl font-bold text-teal">
              My club passes
            </h2>
            <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {mine.map((c) => (
                <ClubPass key={c.slug} c={c} onPreview={setPreviewClub} />
              ))}
            </div>
          </section>
        )}

        <section className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-teal">
              Public clubs
            </h2>
            <input
              className={`${inputClass} max-w-xs`}
              type="search"
              placeholder="Search clubs..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Search clubs"
            />
          </div>

          {error && (
            <p role="alert" className="mt-4 font-bold text-red-700">
              {error}
            </p>
          )}
          {!loaded && !error && (
            <div
              aria-busy="true"
              className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-44 animate-pulse rounded-2xl border-2 border-ink/25 bg-white/80 p-5 shadow-[5px_5px_0_#117a7a]/30"
                />
              ))}
            </div>
          )}

          {loaded && clubs.length === 0 && !error && (
            <div className="mt-6">
              <div className="rounded-2xl border-2 border-dashed border-ink bg-white/80 p-8 text-center">
                {q.trim() ? (
                  <>
                    <p className="font-display text-lg font-bold text-teal">
                      No public clubs match &ldquo;{q.trim()}&rdquo;
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => setQ("")}
                        className="ii-btn rounded-full border-2 border-ink bg-white px-5 py-2 font-display text-sm font-bold shadow-[3px_3px_0_#1f2d2d]"
                      >
                        Clear search
                      </button>
                      <Link
                        to="/clubs/new"
                        className="ii-btn rounded-full border-2 border-ink bg-coral px-5 py-2 font-display text-sm font-bold shadow-[3px_3px_0_#1f2d2d]"
                      >
                        + Start a club
                      </Link>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="font-display text-xl font-bold text-teal">
                      Start the first builder club
                    </p>
                    <p className="mx-auto mt-1 max-w-md text-sm">
                      Gather around a shared craft — coding, zines, art, or
                      podcasts. Posting opens once 3 members join.
                    </p>
                    <Link
                      to="/clubs/new"
                      className="ii-btn mt-4 inline-flex items-center rounded-full border-2 border-ink bg-coral px-6 py-2.5 font-display text-sm font-bold shadow-[4px_4px_0_#1f2d2d]"
                    >
                      + Start the first club
                    </Link>
                  </>
                )}
              </div>

              {!q.trim() && (
                <div className="mt-8">
                  <p className="mb-3 text-center font-display text-xs font-bold uppercase tracking-wide text-ink/70">
                    Examples — these disappear once the first real public club is created
                  </p>
                  <div
                    aria-label="Example clubs"
                    className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
                  >
                    {EXAMPLE_CLUBS.map((ex) => (
                      <article
                        key={ex.name}
                        aria-disabled="true"
                        className="pointer-events-none select-none rounded-2xl border-2 border-dashed border-ink/60 bg-white/85 p-5 opacity-90 shadow-[4px_4px_0_#117a7a]/40"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-md border-2 border-ink bg-sun px-2.5 py-0.5 font-display text-[11px] font-bold">
                            Example
                          </span>
                          <span className="rounded-full border border-ink/40 bg-cream px-2.5 py-0.5 font-display text-[11px] font-bold">
                            {ex.visibility}
                          </span>
                        </div>
                        <h3 className="mt-3 font-display text-lg font-bold text-ink">
                          {ex.name}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-ink/80">
                          {ex.description}
                        </p>
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {clubs.map((c) => (
              <ClubPass key={c.slug} c={c} onPreview={setPreviewClub} />
            ))}
          </div>
        </section>
      </main>

      {previewClub && (
        <ClubDrawer club={previewClub} onClose={() => setPreviewClub(null)} />
      )}
    </div>
  );
}
