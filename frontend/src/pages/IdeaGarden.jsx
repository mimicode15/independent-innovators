import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { CATEGORIES, inputClass } from "../lib/options";
import SiteNav from "../components/SiteNav";
import IdeaCard from "../components/IdeaCard";

const PAGE = 12;

function PlantModal({ onClose, onPlanted }) {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tags, setTags] = useState([]);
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

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const created = await api("/ideas", {
        method: "POST",
        body: { title, body, tags },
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
        onSubmit={submit}
        className="w-full max-w-lg rounded-2xl border-2 border-ink bg-cream p-6 shadow-[8px_8px_0_#117a7a] sm:p-7"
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

        <label className="mt-4 block font-bold">
          Title
          <input
            className={`${inputClass} mt-1`}
            minLength={5}
            maxLength={120}
            placeholder="What is the idea?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </label>

        <label className="mt-4 block font-bold">
          Describe it
          <textarea
            className={`${inputClass} mt-1`}
            rows={4}
            minLength={15}
            maxLength={2000}
            placeholder="Who is it for, how would it work, and what feedback do you want?"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            required
          />
        </label>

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

        {loaded && data.items.length === 0 && !error && (
          <div className="mt-8 rounded-2xl border-2 border-dashed border-ink bg-white/70 p-8 text-center">
            <p>No ideas planted here yet.</p>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="ii-btn mt-4 rounded-full border-2 border-ink bg-coral px-6 py-2 font-display text-sm font-bold shadow-[4px_4px_0_#1f2d2d]"
            >
              + Plant the first idea
            </button>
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
