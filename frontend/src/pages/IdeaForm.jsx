import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { CATEGORIES, inputClass } from "../lib/options";
import SiteNav from "../components/SiteNav";
import PageSkeleton from "../components/PageSkeleton";
import FieldError from "../components/FieldError";
import { fieldBorder } from "../lib/validation";

function validateIdea(f) {
  const errs = {};
  const t = f.title.trim();
  const b = f.body.trim();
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

export default function IdeaForm() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [f, setF] = useState({ title: "", body: "", tags: [] });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api("/auth/me")
      .then(() => setReady(true))
      .catch(() => navigate("/login"));
  }, [navigate]);

  function toggle(tag) {
    const has = f.tags.includes(tag);
    if (!has && f.tags.length >= 3) return;
    setF({
      ...f,
      tags: has ? f.tags.filter((t) => t !== tag) : [...f.tags, tag],
    });
    setError("");
  }

  function onBlur(k) {
    const errs = validateIdea(f);
    setFieldErrors((prev) => ({ ...prev, [k]: errs[k] || "" }));
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    const errs = validateIdea(f);
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      const id = errs.title ? "idea-title" : errs.body ? "idea-body" : null;
      if (id) document.getElementById(id)?.focus();
      return;
    }

    setBusy(true);
    try {
      const res = await api("/ideas", {
        method: "POST",
        body: { title: f.title.trim(), body: f.body.trim(), tags: f.tags },
      });
      navigate(`/ideas/${res.id}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  if (!ready) {
    return <PageSkeleton variant="form" label="Loading idea form..." />;
  }

  return (
    <div>
      <SiteNav />
      <main className="mx-auto max-w-2xl px-6 pb-16">
        <Link to="/ideas" className="font-display font-bold text-teal">
          &larr; Idea Garden
        </Link>
        <form
          noValidate
          onSubmit={submit}
          className="mt-4 space-y-5 rounded-2xl border-2 border-ink bg-cream p-6 shadow-[6px_6px_0_#117a7a] sm:p-8"
        >
          <h1 className="font-display text-2xl font-bold text-teal">
            Plant an idea
          </h1>

          <div>
            <div className="flex items-baseline justify-between gap-2">
              <label className="font-bold" htmlFor="idea-title">
                Title <span className="text-coral">*</span>
              </label>
              <span className="text-xs font-bold text-ink/70">
                {f.title.trim().length}/100 (min 5)
              </span>
            </div>
            <input
              id="idea-title"
              className={`${inputClass} mt-1 ${fieldBorder(fieldErrors.title)}`}
              maxLength={100}
              value={f.title}
              onChange={(e) => {
                setF({ ...f, title: e.target.value });
                setError("");
                if (fieldErrors.title) {
                  setFieldErrors((p) => ({ ...p, title: "" }));
                }
              }}
              onBlur={() => onBlur("title")}
              aria-invalid={Boolean(fieldErrors.title)}
              aria-describedby={fieldErrors.title ? "idea-title-err" : undefined}
              placeholder="e.g. A zine written by students across three cities"
            />
            <FieldError id="idea-title-err" message={fieldErrors.title} />
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-2">
              <label className="font-bold" htmlFor="idea-body">
                Tell people about it <span className="text-coral">*</span>
              </label>
              <span className="text-xs font-bold text-ink/70">
                {f.body.trim().length}/2,000 (min 20)
              </span>
            </div>
            <textarea
              id="idea-body"
              rows={6}
              className={`${inputClass} mt-1 ${fieldBorder(fieldErrors.body)}`}
              maxLength={2000}
              value={f.body}
              onChange={(e) => {
                setF({ ...f, body: e.target.value });
                setError("");
                if (fieldErrors.body) {
                  setFieldErrors((p) => ({ ...p, body: "" }));
                }
              }}
              onBlur={() => onBlur("body")}
              aria-invalid={Boolean(fieldErrors.body)}
              aria-describedby={fieldErrors.body ? "idea-body-err" : undefined}
              placeholder="What would you build, who is it for, and what feedback do you want?"
            />
            <FieldError id="idea-body-err" message={fieldErrors.body} />
          </div>

          <div>
            <p className="font-bold">Tags (optional, up to 3)</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={f.tags.includes(c)}
                  onClick={() => toggle(c)}
                  className={`rounded-full border-2 border-ink px-4 py-1 text-sm font-bold ${f.tags.includes(c) ? "bg-coral" : "bg-white"}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border-2 border-red-700 bg-red-50 px-4 py-2.5 text-sm font-bold text-red-800"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            onMouseDown={(e) => e.preventDefault()}
            className="ii-btn rounded-full border-2 border-ink bg-coral px-8 py-3 font-display font-bold shadow-[3px_3px_0_#1f2d2d] disabled:opacity-60"
          >
            {busy ? "Posting..." : "Post idea"}
          </button>
        </form>
      </main>
    </div>
  );
}
