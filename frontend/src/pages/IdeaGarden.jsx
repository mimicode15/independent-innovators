import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { CATEGORIES, inputClass } from "../lib/options";
import SiteNav from "../components/SiteNav";
import IdeaCard from "../components/IdeaCard";

const PAGE = 10;
const tab = (on) =>
  `rounded-full border-2 border-ink px-5 py-1 font-display font-bold ${on ? "bg-coral" : "bg-white"}`;

export default function IdeaGarden() {
  const navigate = useNavigate();
  const [sort, setSort] = useState("new");
  const [tag, setTag] = useState("");
  const [page, setPage] = useState(0);
  const [data, setData] = useState({ items: [], total: 0 });
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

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
      if (err.message === "Not signed in") navigate("/login");
      else setError(err.message);
    }
  }

  const pages = Math.max(1, Math.ceil(data.total / PAGE));

  return (
    <div>
      <SiteNav />
      <main className="mx-auto max-w-3xl px-6 pb-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold text-teal">
              Idea Garden
            </h1>
            <p className="mt-1">
              Plant an idea, get upvotes, and collect honest feedback.
            </p>
          </div>
          <Link
            to="/ideas/new"
            className="rounded-full border-2 border-ink bg-coral px-6 py-2 font-display font-bold shadow-[3px_3px_0_#1f2d2d]"
          >
            + Plant an idea
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            className={tab(sort === "new")}
            onClick={() => {
              setSort("new");
              setPage(0);
            }}
          >
            New
          </button>
          <button
            className={tab(sort === "top")}
            onClick={() => {
              setSort("top");
              setPage(0);
            }}
          >
            Top
          </button>
          <select
            className={`${inputClass} max-w-xs`}
            value={tag}
            aria-label="Filter by topic"
            onChange={(e) => {
              setTag(e.target.value);
              setPage(0);
            }}
          >
            <option value="">All topics</option>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>

        {error && (
          <p role="alert" className="mt-4 font-bold text-red-700">
            {error}
          </p>
        )}
        {loaded && data.items.length === 0 && !error && (
          <p className="mt-8 rounded-2xl border-2 border-dashed border-ink p-8 text-center">
            Nothing planted here yet.{" "}
            <Link to="/ideas/new" className="font-bold underline">
              Be the first to plant an idea.
            </Link>
          </p>
        )}

        <div className="mt-6 space-y-5">
          {data.items.map((i) => (
            <IdeaCard key={i.id} idea={i} onVote={vote} />
          ))}
        </div>

        {pages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-4 font-display font-bold">
            <button
              disabled={page === 0}
              onClick={() => setPage(page - 1)}
              className="rounded-full border-2 border-ink bg-white px-5 py-2 disabled:opacity-40"
            >
              Previous
            </button>
            <span>
              Page {page + 1} of {pages}
            </span>
            <button
              disabled={page + 1 >= pages}
              onClick={() => setPage(page + 1)}
              className="rounded-full border-2 border-ink bg-white px-5 py-2 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
