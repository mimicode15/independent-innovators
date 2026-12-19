import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { CATEGORIES, inputClass } from "../lib/options";
import SiteNav from "../components/SiteNav";

export default function IdeaForm() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tags, setTags] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api("/auth/me")
      .then(() => setReady(true))
      .catch(() => navigate("/login"));
  }, [navigate]);

  const toggle = (t) =>
    setTags(
      tags.includes(t)
        ? tags.filter((x) => x !== t)
        : tags.length < 3
          ? [...tags, t]
          : tags,
    );

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const r = await api("/ideas", {
        method: "POST",
        body: { title, body, tags },
      });
      navigate(`/ideas/${r.id}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  if (!ready) return null;
  return (
    <div>
      <SiteNav />
      <main className="mx-auto max-w-2xl px-6 pb-16">
        <Link to="/ideas" className="font-display font-bold text-teal">
          &larr; Idea Garden
        </Link>
        <form
          onSubmit={submit}
          className="mt-4 space-y-5 rounded-2xl border-2 border-ink bg-cream p-8 shadow-[6px_6px_0_#117a7a]"
        >
          <h1 className="font-display text-2xl font-bold text-teal">
            Plant an idea
          </h1>

          <div>
            <label className="font-bold" htmlFor="title">
              Title ({title.length}/100)
            </label>
            <input
              id="title"
              className={`${inputClass} mt-1`}
              maxLength={100}
              minLength={5}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="A monthly swap for teen zine makers"
            />
          </div>

          <div>
            <label className="font-bold" htmlFor="body">
              Describe it ({body.length}/2000)
            </label>
            <textarea
              id="body"
              rows={7}
              className={`${inputClass} mt-1`}
              maxLength={2000}
              minLength={20}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
              placeholder="What problem does it solve? Who is it for? What would a first version look like?"
            />
          </div>

          <div>
            <p className="font-bold">Topics (up to 3)</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {CATEGORIES.map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={tags.includes(t)}
                  onClick={() => toggle(t)}
                  className={`rounded-full border-2 border-ink px-4 py-1 text-sm font-bold ${tags.includes(t) ? "bg-coral" : "bg-white"}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <p className="text-sm">
            Ideas are always public. Please do not include phone numbers,
            emails, or personal details.
          </p>
          {error && (
            <p role="alert" className="font-bold text-red-700">
              {error}
            </p>
          )}
          <button
            disabled={busy}
            className="rounded-full border-2 border-ink bg-coral px-8 py-3 font-display font-bold shadow-[3px_3px_0_#1f2d2d] disabled:opacity-60"
          >
            {busy ? "Planting..." : "Plant it"}
          </button>
        </form>
      </main>
    </div>
  );
}
