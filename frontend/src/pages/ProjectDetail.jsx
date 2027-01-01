import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../lib/api";
import SiteNav from "../components/SiteNav";
import ReportButton from "../components/ReportButton";

function LinkButton({ href, children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer nofollow"
      className="inline-block rounded-full border-2 border-ink bg-white px-5 py-2 font-display font-bold shadow-[3px_3px_0_#117a7a]"
    >
      {children}
    </a>
  );
}

export default function ProjectDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [p, setP] = useState(null);
  const [people, setPeople] = useState([]);
  const [missing, setMissing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setP(null);
    setMissing(false);
    api(`/projects/${slug}`)
      .then((d) => {
        setP(d);
        if (d.is_owner)
          api(`/projects/${slug}/interested`)
            .then(setPeople)
            .catch(() => {});
      })
      .catch(() => setMissing(true));
  }, [slug]);

  async function toggleInterest() {
    setError("");
    try {
      const r = await api(`/projects/${slug}/interest`, {
        method: p.interested ? "DELETE" : "POST",
      });
      setP({ ...p, interested: r.interested, interest_count: r.count });
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove() {
    if (!window.confirm("Delete this project? This cannot be undone.")) return;
    setError("");
    try {
      await api(`/projects/${slug}`, { method: "DELETE" });
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <SiteNav />
      <main className="mx-auto max-w-3xl px-6 pb-16">
        {missing && (
          <p className="font-bold">We could not find that project.</p>
        )}
        {p && (
          <article className="rounded-2xl border-2 border-ink bg-cream p-8 shadow-[6px_6px_0_#117a7a]">
            <div className="flex items-center gap-4">
              {p.logo_url ? (
                <img
                  src={p.logo_url}
                  alt=""
                  className="h-20 w-20 rounded-2xl border-2 border-ink object-cover"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-ink bg-mint font-display text-2xl font-bold text-teal"
                >
                  {(p.name || "?").slice(0, 1).toUpperCase()}
                </div>
              )}
              <div>
                <h1 className="font-display text-3xl font-bold">{p.name}</h1>
                <p>
                  by{" "}
                  <Link to={`/u/${p.owner}`} className="font-bold underline">
                    @{p.owner}
                  </Link>
                </p>
              </div>
            </div>

            <p className="mt-5 whitespace-pre-line text-lg">
              {p.short_description}
            </p>

            <div className="mt-4 flex flex-wrap gap-2 text-sm font-bold">
              <span className="rounded-full border-2 border-ink bg-mint px-3 py-1">
                {p.category}
              </span>
              {p.looking_for.map((x) => (
                <span
                  key={x}
                  className="rounded-full border-2 border-ink bg-sun/60 px-3 py-1"
                >
                  Wants: {x}
                </span>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              {p.website_url && (
                <LinkButton href={p.website_url}>Website</LinkButton>
              )}
              {p.instagram_url && (
                <LinkButton href={p.instagram_url}>Instagram</LinkButton>
              )}
              {p.signup_url && (
                <LinkButton href={p.signup_url}>Sign-up form</LinkButton>
              )}
              {p.other_links.map((l, i) => (
                <LinkButton key={i} href={l.url}>
                  {l.label || l.url}
                </LinkButton>
              ))}
            </div>
            <p className="mt-2 text-sm text-ink/70">
              These links open sites outside Independent Innovators.
            </p>

            <div className="mt-8 border-t-2 border-ink/20 pt-6">
              {p.is_owner ? (
                <div className="flex flex-wrap gap-3 font-display font-bold">
                  <Link
                    to={`/projects/${p.slug}/edit`}
                    className="rounded-full border-2 border-ink bg-coral px-6 py-2 shadow-[3px_3px_0_#1f2d2d]"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={remove}
                    className="rounded-full border-2 border-ink bg-white px-6 py-2"
                  >
                    Delete
                  </button>
                </div>
              ) : p.signed_in ? (
                <button
                  onClick={toggleInterest}
                  className={`rounded-full border-2 border-ink px-7 py-3 font-display font-bold shadow-[3px_3px_0_#1f2d2d] ${p.interested ? "bg-mint" : "bg-coral"}`}
                >
                  {p.interested
                    ? "You are interested (tap to undo)"
                    : "I'm interested"}
                </button>
              ) : (
                <Link
                  to="/join"
                  className="inline-block rounded-full border-2 border-ink bg-coral px-7 py-3 font-display font-bold shadow-[3px_3px_0_#1f2d2d]"
                >
                  Join to show interest
                </Link>
              )}
              <p className="mt-3 font-bold text-teal">
                {p.interest_count} interested
              </p>
              {error && (
                <p role="alert" className="mt-2 font-bold text-red-700">
                  {error}
                </p>
              )}
            </div>

            {!p.is_owner && (
              <div className="mt-4">
                <ReportButton contentType="project" target={p.slug} />
              </div>
            )}

            {p.is_owner && (
              <section className="mt-6">
                <h2 className="font-display text-lg font-bold">
                  People interested
                </h2>
                {people.length === 0 ? (
                  <p className="mt-1">
                    No one yet. Share your project page to get the word out.
                  </p>
                ) : (
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {people.map((u) => (
                      <li key={u.username}>
                        <Link
                          to={`/u/${u.username}`}
                          className="inline-block rounded-full border-2 border-ink bg-white px-4 py-1 font-bold"
                        >
                          @{u.username}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}
          </article>
        )}
      </main>
    </div>
  );
}
