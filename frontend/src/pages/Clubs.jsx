import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { inputClass } from "../lib/options";
import SiteNav from "../components/SiteNav";

function ClubCard({ c }) {
  return (
    <Link
      to={`/clubs/${c.slug}`}
      className="block rounded-2xl border-2 border-ink bg-white p-5 shadow-[5px_5px_0_#117a7a] transition hover:-translate-y-1"
    >
      <h3 className="font-display text-lg font-bold">{c.name}</h3>
      <p className="mt-2 line-clamp-3">{c.description}</p>
      <p className="mt-3 text-sm font-bold text-teal">
        {c.member_count} {c.member_count === 1 ? "member" : "members"}
        {c.visibility === "invite" && " · invite-only"}
      </p>
    </Link>
  );
}

export default function Clubs() {
  const [q, setQ] = useState("");
  const [clubs, setClubs] = useState([]);
  const [mine, setMine] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/clubs/mine")
      .then(setMine)
      .catch(() => setMine([]));
  }, []);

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
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold text-teal">Clubs</h1>
            <p className="mt-1">
              Group spaces for your project, your crew, or your craft.
              Everything happens in the open.
            </p>
          </div>
          <Link
            to="/clubs/new"
            className="rounded-full border-2 border-ink bg-coral px-6 py-2 font-display font-bold shadow-[3px_3px_0_#1f2d2d]"
          >
            + Start a club
          </Link>
        </div>

        {mine.length > 0 && (
          <section className="mt-8">
            <h2 className="font-display text-xl font-bold">My clubs</h2>
            <div className="mt-3 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {mine.map((c) => (
                <ClubCard key={c.slug} c={c} />
              ))}
            </div>
          </section>
        )}

        <h2 className="mt-10 font-display text-xl font-bold">Public clubs</h2>
        <input
          className={`${inputClass} mt-3 max-w-md`}
          type="search"
          placeholder="Search clubs..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Search clubs"
        />
        {error && (
          <p role="alert" className="mt-4 font-bold text-red-700">
            {error}
          </p>
        )}
        {loaded && clubs.length === 0 && !error && (
          <p className="mt-6 rounded-2xl border-2 border-dashed border-ink p-8 text-center">
            No clubs yet.{" "}
            <Link to="/clubs/new" className="font-bold underline">
              Start the first one.
            </Link>
          </p>
        )}
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {clubs.map((c) => (
            <ClubCard key={c.slug} c={c} />
          ))}
        </div>
      </main>
    </div>
  );
}
