import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { CATEGORIES, inputClass } from "../lib/options";
import SiteNav from "../components/SiteNav";
import ProjectCard from "../components/ProjectCard";

const PAGE = 12;

export default function Directory() {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(0);
  const [data, setData] = useState({ items: [], total: 0 });
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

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
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold text-teal">
              Project directory
            </h1>
            <p className="mt-1">
              Find something to join, support, or learn from.
            </p>
          </div>
          <Link
            to="/projects/new"
            className="rounded-full border-2 border-ink bg-coral px-6 py-2 font-display font-bold shadow-[3px_3px_0_#1f2d2d]"
          >
            + Add your project
          </Link>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-[2fr_1fr]">
          <input
            className={inputClass}
            type="search"
            placeholder="Search projects..."
            value={q}
            aria-label="Search projects"
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
          />
          <select
            className={inputClass}
            value={category}
            aria-label="Filter by category"
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(0);
            }}
          >
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>

        {error && (
          <p role="alert" className="mt-6 font-bold text-red-700">
            {error}
          </p>
        )}
        {loaded && data.items.length === 0 && !error && (
          <p className="mt-10 rounded-2xl border-2 border-dashed border-ink p-8 text-center">
            Nothing here yet.{" "}
            <Link to="/projects/new" className="font-bold underline">
              Be the first to add a project.
            </Link>
          </p>
        )}

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((p) => (
            <ProjectCard key={p.slug} p={p} />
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
