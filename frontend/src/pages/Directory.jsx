import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../lib/api";
import { CATEGORIES, inputClass } from "../lib/options";
import SiteNav from "../components/SiteNav";
import ProjectCard from "../components/ProjectCard";

const PAGE = 12;

const EXAMPLE_PROJECTS = [
  {
    name: "Pocket Weather Station",
    category: "Coding",
    short_description:
      "A palm-sized micro:bit sensor that logs classroom temperature and humidity to a simple web chart.",
    looking_for: ["Feedback", "Testers"],
  },
  {
    name: "Paper Trail Zine",
    category: "Writing",
    short_description:
      "A monthly teen-run print and PDF zine featuring short fiction, comics, and essays from young writers.",
    looking_for: ["Writers", "Illustrators"],
  },
  {
    name: "SeedSwap Map",
    category: "Nonprofit",
    short_description:
      "A neighbourhood directory helping student garden clubs trade heirloom vegetable seeds every spring.",
    looking_for: ["Design help", "Co-builder"],
  },
];

const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

function ScramblePill({ label, active, onClick }) {
  const [text, setText] = useState(label);
  const timerRef = useRef(null);

  function stopAndReset() {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setText(label);
  }

  function triggerScramble() {
    if (active) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      stopAndReset();
      return;
    }
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    let step = 0;
    timerRef.current = setInterval(() => {
      step += 1;
      if (step >= label.length + 2) {
        stopAndReset();
        return;
      }
      setText(
        label
          .split("")
          .map((ch, idx) => {
            if (ch === " " || idx < step - 1) return ch;
            return SCRAMBLE_CHARS[
              Math.floor(Math.random() * SCRAMBLE_CHARS.length)
            ];
          })
          .join(""),
      );
    }, 28);
  }

  useEffect(() => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setText(label);
    return () => {
      if (timerRef.current !== null) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [label, active]);

  const shown = active ? label : text;

  return (
    <button
      type="button"
      onClick={() => {
        stopAndReset();
        onClick();
      }}
      onMouseEnter={triggerScramble}
      onMouseLeave={stopAndReset}
      onBlur={stopAndReset}
      aria-label={label}
      aria-pressed={active}
      className={`ii-btn rounded-full border-2 border-ink px-4 py-1.5 font-display text-xs font-bold shadow-[3px_3px_0_#1f2d2d] sm:text-sm ${active ? "bg-coral" : "bg-white"}`}
    >
      <span className="relative inline-block whitespace-nowrap">
        <span aria-hidden="true" className="invisible">
          {label}
        </span>
        <span className="absolute inset-0 flex items-center justify-center">
          {shown}
        </span>
      </span>
    </button>
  );
}

function FeaturedCarousel({ items }) {
  const [index, setIndex] = useState(0);
  const dragRef = useRef(null);

  const count = items.length;
  const prev = () => setIndex((i) => (i - 1 + count) % count);
  const next = () => setIndex((i) => (i + 1) % count);

  function onPointerDown(e) {
    dragRef.current = e.clientX;
  }
  function onPointerUp(e) {
    if (dragRef.current === null) return;
    const dx = e.clientX - dragRef.current;
    dragRef.current = null;
    if (dx > 40) prev();
    else if (dx < -40) next();
  }

  const slots = [-1, 0, 1].map((offset) => ({
    offset,
    item: items[(index + offset + count) % count],
  }));

  const fmt = (n) => String(n).padStart(2, "0");

  return (
    <section
      aria-label="Featured projects carousel"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") prev();
        if (e.key === "ArrowRight") next();
      }}
      className="mt-8 rounded-2xl border-2 border-ink bg-cream/90 p-6 shadow-[5px_5px_0_#117a7a]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-bold text-teal">
          Featured gallery
        </h2>
        <div className="flex items-center gap-2 font-display text-sm font-bold">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous featured project"
            className="ii-btn inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-ink bg-white shadow-[3px_3px_0_#1f2d2d]"
          >
            &lt;
          </button>
          <span className="min-w-[68px] text-center">
            {fmt(index + 1)} / {fmt(count)}
          </span>
          <button
            type="button"
            onClick={next}
            aria-label="Next featured project"
            className="ii-btn inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-ink bg-white shadow-[3px_3px_0_#1f2d2d]"
          >
            &gt;
          </button>
        </div>
      </div>

      <div
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        style={{ touchAction: "pan-y" }}
        className="mt-6 grid cursor-grab items-center gap-4 active:cursor-grabbing md:grid-cols-3"
      >
        {slots.map(({ offset, item }) => {
          const isCenter = offset === 0;
          const openCollab = item.looking_for?.includes("Collaborators");
          return (
            <Link
              key={`${item.slug}-${offset}`}
              to={`/projects/${item.slug}`}
              style={{
                transform: isCenter
                  ? "scale(1.03)"
                  : offset < 0
                    ? "perspective(800px) rotateY(8deg) scale(0.95)"
                    : "perspective(800px) rotateY(-8deg) scale(0.95)",
              }}
              className={`block rounded-2xl border-2 border-ink p-5 transition-all duration-300 ${isCenter ? "bg-white shadow-[6px_6px_0_#117a7a]" : "bg-mint/60 opacity-90 shadow-[3px_3px_0_#1f2d2d]"}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full border border-ink bg-cream px-2.5 py-0.5 font-display text-[11px] font-bold">
                  {item.category}
                </span>
                {openCollab && (
                  <span className="rounded-md border border-ink bg-sun px-2 py-0.5 font-display text-[10px] font-bold uppercase">
                    Open collab
                  </span>
                )}
              </div>
              <div className="mt-3 flex items-center gap-3">
                {item.logo_url && (
                  <img
                    src={item.logo_url}
                    alt=""
                    className="h-12 w-12 rounded-xl border-2 border-ink object-cover"
                  />
                )}
                <div className="min-w-0">
                  <h3 className="truncate font-display text-base font-bold">
                    {item.name}
                  </h3>
                  <p className="text-xs text-ink/70">by @{item.owner}</p>
                </div>
              </div>
              <p className="mt-3 line-clamp-2 text-sm">
                {item.short_description}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export default function Directory() {
  const [searchParams] = useSearchParams();
  const [q, setQ] = useState("");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [page, setPage] = useState(0);
  const [data, setData] = useState({ items: [], total: 0 });
  const [featured, setFeatured] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/projects?limit=8&offset=0")
      .then((d) => setFeatured(d.items || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      const params = new URLSearchParams({ limit: PAGE, offset: page * PAGE });
      if (q.trim()) params.set("q", q.trim());
      if (category) params.set("category", category);
      api(`/projects?${params}`)
        .then((d) => {
          setData(d);
          setError("");
          setLoaded(true);
        })
        .catch((e) => setError(e.message));
    }, 250);
    return () => clearTimeout(t);
  }, [q, category, page]);

  const pages = Math.max(1, Math.ceil(data.total / PAGE));

  return (
    <div>
      <SiteNav />
      <main className="mx-auto max-w-6xl px-6 pb-16">
        <div className="text-center">
          <h1 className="font-display text-3xl font-bold text-teal sm:text-4xl">
            Project directory
          </h1>
          <p className="mt-2">
            Find something to join, support, or learn from.
          </p>
          <div className="mt-5">
            <Link
              to="/projects/new"
              className="ii-btn inline-flex items-center rounded-full border-2 border-ink bg-coral px-6 py-2.5 font-display font-bold shadow-[4px_4px_0_#1f2d2d]"
            >
              + Add your project
            </Link>
          </div>
        </div>

        {/* Category pills with scramble on hover */}
        <div
          role="group"
          aria-label="Filter by category"
          className="mt-7 flex flex-wrap justify-center gap-2"
        >
          <ScramblePill
            label="All"
            active={category === ""}
            onClick={() => {
              setCategory("");
              setPage(0);
            }}
          />
          {CATEGORIES.map((c) => (
            <ScramblePill
              key={c}
              label={c}
              active={category === c}
              onClick={() => {
                setCategory(c);
                setPage(0);
              }}
            />
          ))}
        </div>

        {/* Search bar */}
        <div className="mx-auto mt-5 max-w-md">
          <input
            className={inputClass}
            type="search"
            placeholder="Search projects..."
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
            aria-label="Search projects"
          />
        </div>

        {/* Concave carousel — hidden until at least 6 real projects exist */}
        {featured.length >= 6 && <FeaturedCarousel items={featured} />}

        {error && (
          <p role="alert" className="mt-6 text-center font-bold text-red-700">
            {error}
          </p>
        )}

        {!loaded && !error && (
          <div
            aria-busy="true"
            className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-52 animate-pulse rounded-2xl border-2 border-ink/25 bg-white/80 p-5 shadow-[5px_5px_0_#117a7a]/30"
              />
            ))}
          </div>
        )}

        {loaded && data.items.length === 0 && !error && (
          <div className="mt-8">
            <div className="rounded-2xl border-2 border-dashed border-ink bg-white/80 p-8 text-center">
              {category || q.trim() ? (
                <>
                  <p className="font-display text-lg font-bold text-teal">
                    No projects match that filter yet
                  </p>
                  <p className="mt-1 text-sm">
                    Try clearing your search or category filter, or add the
                    first project here.
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setCategory("");
                        setQ("");
                        setPage(0);
                      }}
                      className="ii-btn rounded-full border-2 border-ink bg-white px-5 py-2 font-display text-sm font-bold shadow-[3px_3px_0_#1f2d2d]"
                    >
                      Clear filters
                    </button>
                    <Link
                      to="/projects/new"
                      className="ii-btn rounded-full border-2 border-ink bg-coral px-5 py-2 font-display text-sm font-bold shadow-[3px_3px_0_#1f2d2d]"
                    >
                      + Add your project
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  <p className="font-display text-xl font-bold text-teal">
                    Be the first builder on the shelf
                  </p>
                  <p className="mx-auto mt-1 max-w-md text-sm">
                    Share what you are making — a zine, a coding tool, art, or a
                    community project.
                  </p>
                  <Link
                    to="/projects/new"
                    className="ii-btn mt-4 inline-flex items-center rounded-full border-2 border-ink bg-coral px-6 py-2.5 font-display text-sm font-bold shadow-[4px_4px_0_#1f2d2d]"
                  >
                    + Add your project
                  </Link>
                </>
              )}
            </div>

            {!category && !q.trim() && (
              <div className="mt-8">
                <p className="mb-3 text-center font-display text-xs font-bold uppercase tracking-wide text-ink/70">
                  Examples — these disappear once the first real project is added
                </p>
                <div
                  aria-label="Example projects"
                  className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
                >
                  {EXAMPLE_PROJECTS.map((ex) => (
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
                          {ex.category}
                        </span>
                      </div>
                      <h3 className="mt-3 font-display text-lg font-bold text-ink">
                        {ex.name}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-ink/80">
                        {ex.short_description}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {ex.looking_for.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-ink/30 bg-mint/40 px-2.5 py-0.5 text-xs font-bold"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((p) => (
            <ProjectCard key={p.slug} p={p} />
          ))}
        </div>

        {pages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-3 font-display text-sm font-bold">
            <button
              type="button"
              disabled={page === 0}
              onClick={() => setPage((x) => x - 1)}
              className="ii-btn rounded-full border-2 border-ink bg-white px-5 py-2 shadow-[3px_3px_0_#1f2d2d] disabled:opacity-40"
            >
              Previous
            </button>
            <span>
              Page {page + 1} of {pages}
            </span>
            <button
              type="button"
              disabled={page + 1 >= pages}
              onClick={() => setPage((x) => x + 1)}
              className="ii-btn rounded-full border-2 border-ink bg-white px-5 py-2 shadow-[3px_3px_0_#1f2d2d] disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
