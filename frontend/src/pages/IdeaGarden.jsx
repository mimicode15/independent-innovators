import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { CATEGORIES, inputClass } from "../lib/options";
import SiteNav from "../components/SiteNav";
import IdeaCard from "../components/IdeaCard";
import FieldError from "../components/FieldError";
import { fieldBorder } from "../lib/validation";

const PAGE = 12;

const EXAMPLE_IDEAS = [
  {
    title: "Peer-reviewed study notes exchange",
    stage: "Seed",
    body: "A simple library where students swap hand-drawn cheat sheets for math and science exams, voted on for clarity.",
    tags: ["Writing", "Other"],
  },
  {
    title: "Low-waste school art supply swap",
    stage: "Sprout",
    body: "A corkboard for trading half-used sketchbooks, markers, and yarn between local art clubs instead of buying new.",
    tags: ["Art and design", "Nonprofit"],
  },
  {
    title: "Chiptune loop sampler in the browser",
    stage: "Seed",
    body: "An 8-step retro beat maker for teens scoring indie games or short films with zero downloads.",
    tags: ["Coding", "Video and music"],
  },
];


function validatePlant(title, body) {
  const errs = {};
  const t = title.trim();
  const b = body.trim();
  if (t.length < 5) {
    errs.title = "Title must be at least 5 characters.";
  } else if (t.length > 100) {
    errs.title = "Title must be 100 characters or fewer.";
  }
  if (b.length < 20) {
    errs.body = "Description must be at least 20 characters.";
  } else if (b.length > 2000) {
    errs.body = "Description must be 2,000 characters or fewer.";
  }
  return errs;
}

function PlantModal({ onClose, onPlanted }) {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tags, setTags] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const toggle = (t) =>
    setTags((prev) =>
      prev.includes(t)
        ? prev.filter((x) => x !== t)
        : prev.length < 3
          ? [...prev, t]
          : prev,
    );

  function onBlur(k) {
    const errs = validatePlant(title, body);
    setFieldErrors((prev) => ({ ...prev, [k]: errs[k] || "" }));
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    const errs = validatePlant(title, body);
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      const id = errs.title ? "modal-idea-title" : errs.body ? "modal-idea-body" : null;
      if (id) document.getElementById(id)?.focus();
      return;
    }

    setBusy(true);
    try {
      const created = await api("/ideas", {
        method: "POST",
        body: { title: title.trim(), body: body.trim(), tags },
      });
      onPlanted(created);
    } catch (err) {
      if (err.message === "Not signed in" || err.message.includes("HTTP 401")) {
        navigate("/login");
        return;
      }
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="plant-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4"
    >
      <form
        noValidate
        onSubmit={submit}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border-2 border-ink bg-cream p-6 shadow-[8px_8px_0_#117a7a] sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-block -rotate-2 rounded-md border-2 border-ink bg-sun px-2.5 py-0.5 font-display text-xs font-bold">
              Index card
            </span>
            <h2
              id="plant-modal-title"
              className="mt-2 font-display text-2xl font-bold text-teal"
            >
              Plant an idea
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="ii-btn inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-ink bg-white font-display font-bold shadow-[2px_2px_0_#1f2d2d]"
          >
            ✕
          </button>
        </div>

        <div className="mt-4">
          <div className="flex items-baseline justify-between gap-2">
            <label className="font-bold" htmlFor="modal-idea-title">
              Title <span className="text-coral">*</span>
            </label>
            <span className="text-xs font-bold text-ink/70">
              {title.trim().length}/100 (min 5)
            </span>
          </div>
          <input
            id="modal-idea-title"
            className={`${inputClass} mt-1 ${fieldBorder(fieldErrors.title)}`}
            maxLength={100}
            placeholder="What is the idea?"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setError("");
              if (fieldErrors.title) setFieldErrors((p) => ({ ...p, title: "" }));
            }}
            onBlur={() => onBlur("title")}
            aria-invalid={Boolean(fieldErrors.title)}
          />
          <FieldError message={fieldErrors.title} />
        </div>

        <div className="mt-4">
          <div className="flex items-baseline justify-between gap-2">
            <label className="font-bold" htmlFor="modal-idea-body">
              Describe it <span className="text-coral">*</span>
            </label>
            <span className="text-xs font-bold text-ink/70">
              {body.trim().length}/2,000 (min 20)
            </span>
          </div>
          <textarea
            id="modal-idea-body"
            className={`${inputClass} mt-1 ${fieldBorder(fieldErrors.body)}`}
            rows={4}
            maxLength={2000}
            placeholder="Who is it for, how would it work, and what feedback do you want?"
            value={body}
            onChange={(e) => {
              setBody(e.target.value);
              setError("");
              if (fieldErrors.body) setFieldErrors((p) => ({ ...p, body: "" }));
            }}
            onBlur={() => onBlur("body")}
            aria-invalid={Boolean(fieldErrors.body)}
          />
          <FieldError message={fieldErrors.body} />
        </div>

        <div className="mt-4">
          <p className="text-sm font-bold">Tags (up to 3)</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {CATEGORIES.map((c) => {
              const on = tags.includes(c);
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggle(c)}
                  aria-pressed={on}
                  className={`rounded-full border-2 border-ink px-3 py-1 font-display text-xs font-bold ${on ? "bg-mint" : "bg-white"}`}
                >
                  {c}
                </button>
              );
            })}
          </div>
        </div>

        <p className="mt-3 text-xs text-ink/70">
          Note colour is assigned automatically on the corkboard. All posts pass
          through automated safety moderation.
        </p>

        {error && (
          <p role="alert" className="mt-3 text-sm font-bold text-red-700">
            {error}
          </p>
        )}

        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="ii-btn rounded-full border-2 border-ink bg-white px-5 py-2 font-display text-sm font-bold shadow-[3px_3px_0_#1f2d2d]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            onMouseDown={(e) => e.preventDefault()}
            className="ii-btn rounded-full border-2 border-ink bg-coral px-6 py-2 font-display text-sm font-bold shadow-[3px_3px_0_#1f2d2d]"
          >
            {busy ? "Planting..." : "Plant idea"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function IdeaGarden() {
  const navigate = useNavigate();
  const [sort, setSort] = useState("new");
  const [tag, setTag] = useState("");
  const [page, setPage] = useState(0);
  const [data, setData] = useState({ items: [], total: 0 });
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const fn = (e) => setReduced(e.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams({
      sort,
      limit: PAGE,
      offset: page * PAGE,
    });
    if (tag) params.set("tag", tag);
    api(`/ideas?${params}`)
      .then((d) => {
        setData(d);
        setError("");
        setLoaded(true);
      })
      .catch((e) => setError(e.message));
  }, [sort, tag, page]);

  async function vote(idea) {
    setError("");
    try {
      const r = await api(`/ideas/${idea.id}/vote`, {
        method: idea.voted ? "DELETE" : "POST",
      });
      setData((d) => ({
        ...d,
        items: d.items.map((i) =>
          i.id === idea.id ? { ...i, voted: r.voted, votes: r.votes } : i,
        ),
      }));
    } catch (err) {
      if (err.message === "Not signed in" || err.message.includes("HTTP 401"))
        navigate("/login");
      else setError(err.message);
    }
  }

  const pages = Math.max(1, Math.ceil(data.total / PAGE));

  return (
    <div>
      <SiteNav />
      <main
        onPointerMove={
          reduced
            ? undefined
            : (e) => {
                if (e.pointerType === "touch") return;
                const nx = e.clientX / window.innerWidth - 0.5;
                const ny = e.clientY / window.innerHeight - 0.5;
                setMouse({ x: nx, y: ny });
              }
        }
        className="mx-auto max-w-6xl px-6 pb-24"
      >
        <div className="text-center">
          <h1 className="font-display text-3xl font-bold text-teal sm:text-4xl">
            Idea Garden
          </h1>
          <p className="mt-2">
            Pin an early idea to the corkboard, water your favourites, and
            collect honest feedback.
          </p>
          <p className="mt-1 text-xs font-bold text-ink/70">
            0–4 votes: Seed · 5–14 votes: Sprout · 15+ votes: Flower
          </p>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setSort("new");
              setPage(0);
            }}
            aria-pressed={sort === "new"}
            className={`ii-btn rounded-full border-2 border-ink px-5 py-1.5 font-display text-sm font-bold shadow-[3px_3px_0_#1f2d2d] ${sort === "new" ? "bg-coral" : "bg-white"}`}
          >
            Newest
          </button>
          <button
            type="button"
            onClick={() => {
              setSort("top");
              setPage(0);
            }}
            aria-pressed={sort === "top"}
            className={`ii-btn rounded-full border-2 border-ink px-5 py-1.5 font-display text-sm font-bold shadow-[3px_3px_0_#1f2d2d] ${sort === "top" ? "bg-coral" : "bg-white"}`}
          >
            Most watered
          </button>
          <select
            className={`${inputClass} w-auto min-h-[44px]`}
            value={tag}
            onChange={(e) => {
              setTag(e.target.value);
              setPage(0);
            }}
            aria-label="Filter by tag"
          >
            <option value="">All tags</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <p role="alert" className="mt-6 text-center font-bold text-red-700">
            {error}
          </p>
        )}

        {!loaded && !error && (
          <div
            aria-busy="true"
            className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-48 animate-pulse rounded-2xl border-2 border-ink/25 bg-white/80 p-5 shadow-[5px_5px_0_#117a7a]/30"
              />
            ))}
          </div>
        )}

        {loaded && data.items.length === 0 && !error && (
          <div className="mt-8">
            <div className="rounded-2xl border-2 border-dashed border-ink bg-white/80 p-8 text-center">
              {tag ? (
                <>
                  <p className="font-display text-lg font-bold text-teal">
                    No ideas with that tag yet
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setTag("");
                        setPage(0);
                      }}
                      className="ii-btn rounded-full border-2 border-ink bg-white px-5 py-2 font-display text-sm font-bold shadow-[3px_3px_0_#1f2d2d]"
                    >
                      Show all tags
                    </button>
                    <button
                      type="button"
                      onClick={() => setModalOpen(true)}
                      className="ii-btn rounded-full border-2 border-ink bg-coral px-5 py-2 font-display text-sm font-bold shadow-[3px_3px_0_#1f2d2d]"
                    >
                      + Plant an idea
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className="font-display text-xl font-bold text-teal">
                    The corkboard is ready for its first seed
                  </p>
                  <p className="mx-auto mt-1 max-w-md text-sm">
                    Even a half-baked idea is welcome — pin it up and see what
                    other builders think.
                  </p>
                  <button
                    type="button"
                    onClick={() => setModalOpen(true)}
                    className="ii-btn mt-4 rounded-full border-2 border-ink bg-coral px-6 py-2.5 font-display text-sm font-bold shadow-[4px_4px_0_#1f2d2d]"
                  >
                    + Plant the first idea
                  </button>
                </>
              )}
            </div>

            {!tag && (
              <div className="mt-8">
                <p className="mb-3 text-center font-display text-xs font-bold uppercase tracking-wide text-ink/70">
                  Examples — these disappear once the first real idea is planted
                </p>
                <div
                  aria-label="Example ideas"
                  className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
                >
                  {EXAMPLE_IDEAS.map((ex) => (
                    <article
                      key={ex.title}
                      aria-disabled="true"
                      className="pointer-events-none select-none rounded-2xl border-2 border-dashed border-ink/60 bg-white/85 p-5 opacity-90 shadow-[4px_4px_0_#117a7a]/40"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-md border-2 border-ink bg-sun px-2.5 py-0.5 font-display text-[11px] font-bold">
                          Example
                        </span>
                        <span className="rounded-full border border-ink/40 bg-mint/40 px-2.5 py-0.5 font-display text-[11px] font-bold">
                          {ex.stage}
                        </span>
                      </div>
                      <h3 className="mt-3 font-display text-lg font-bold text-ink">
                        {ex.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-ink/80">
                        {ex.body}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {ex.tags.map((t) => (
                          <span
                            key={t}
                            className="rounded-full border border-ink/30 bg-cream px-2.5 py-0.5 text-xs font-bold"
                          >
                            {t}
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

        {/* Corkboard grid with light depth shift */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((idea, idx) => {
            const depth = ((idx % 3) - 1) * 7;
            const style = reduced
              ? undefined
              : {
                  transform: `translate3d(${(mouse.x * depth).toFixed(1)}px, ${(mouse.y * depth).toFixed(1)}px, 0)`,
                };
            return (
              <IdeaCard key={idea.id} idea={idea} onVote={vote} style={style} />
            );
          })}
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

      {/* Floating + Plant an idea button */}
      <button
        type="button"
        onClick={() => setModalOpen(true)}
        className="ii-btn fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 rounded-full border-2 border-ink bg-coral px-6 py-3 font-display text-sm font-bold shadow-[5px_5px_0_#1f2d2d]"
      >
        + Plant an idea
      </button>

      {modalOpen && (
        <PlantModal
          onClose={() => setModalOpen(false)}
          onPlanted={(created) => {
            setModalOpen(false);
            navigate(`/ideas/${created.id}`);
          }}
        />
      )}
    </div>
  );
}
