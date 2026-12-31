import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { inputClass } from "../lib/options";
import SiteNav from "../components/SiteNav";
import PageSkeleton from "../components/PageSkeleton";
import FieldError from "../components/FieldError";
import { fieldBorder } from "../lib/validation";

function validateClub(f) {
  const errs = {};
  const name = f.name.trim();
  const desc = f.description.trim();
  if (name.length < 3) {
    errs.name = "Club name must be at least 3 characters.";
  } else if (name.length > 60) {
    errs.name = "Club name must be 60 characters or fewer.";
  }
  if (desc.length < 10) {
    errs.description = "Description must be at least 10 characters.";
  } else if (desc.length > 300) {
    errs.description = "Description must be 300 characters or fewer.";
  }
  if (f.visibility !== "public" && f.visibility !== "invite") {
    errs.visibility = "Choose who can join this club.";
  }
  return errs;
}

export default function ClubForm() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [f, setF] = useState({ name: "", description: "", visibility: "public" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api("/auth/me")
      .then(() => setReady(true))
      .catch(() => navigate("/login"));
  }, [navigate]);

  const set = (k) => (e) => {
    const val = e.target.value;
    setF((prev) => ({ ...prev, [k]: val }));
    setError("");
    setFieldErrors((prev) => (prev[k] ? { ...prev, [k]: "" } : prev));
  };

  function onBlur(k) {
    const errs = validateClub(f);
    setFieldErrors((prev) => ({ ...prev, [k]: errs[k] || "" }));
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    const errs = validateClub(f);
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      const id = errs.name ? "club-name" : errs.description ? "club-desc" : null;
      if (id) document.getElementById(id)?.focus();
      return;
    }

    setBusy(true);
    try {
      const res = await api("/clubs", {
        method: "POST",
        body: {
          name: f.name.trim(),
          description: f.description.trim(),
          visibility: f.visibility,
        },
      });
      navigate(`/clubs/${res.slug}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  if (!ready) {
    return <PageSkeleton variant="form" label="Loading club form..." />;
  }

  return (
    <div>
      <SiteNav />
      <main className="mx-auto max-w-2xl px-6 pb-16">
        <Link to="/clubs" className="font-display font-bold text-teal">
          &larr; Clubs
        </Link>
        <form
          noValidate
          onSubmit={submit}
          className="mt-4 space-y-5 rounded-2xl border-2 border-ink bg-cream p-6 shadow-[6px_6px_0_#117a7a] sm:p-8"
        >
          <h1 className="font-display text-2xl font-bold text-teal">
            Start a club
          </h1>

          <div>
            <div className="flex items-baseline justify-between gap-2">
              <label className="font-bold" htmlFor="club-name">
                Club name <span className="text-coral">*</span>
              </label>
              <span className="text-xs font-bold text-ink/70">
                {f.name.trim().length}/60 (min 3)
              </span>
            </div>
            <input
              id="club-name"
              className={`${inputClass} mt-1 ${fieldBorder(fieldErrors.name)}`}
              maxLength={60}
              value={f.name}
              onChange={set("name")}
              onBlur={() => onBlur("name")}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? "club-name-err" : undefined}
              placeholder="e.g. Weekend Zine Makers"
            />
            <FieldError id="club-name-err" message={fieldErrors.name} />
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-2">
              <label className="font-bold" htmlFor="club-desc">
                What is it about? <span className="text-coral">*</span>
              </label>
              <span className="text-xs font-bold text-ink/70">
                {f.description.trim().length}/300 (min 10)
              </span>
            </div>
            <textarea
              id="club-desc"
              rows={3}
              className={`${inputClass} mt-1 ${fieldBorder(fieldErrors.description)}`}
              maxLength={300}
              value={f.description}
              onChange={set("description")}
              onBlur={() => onBlur("description")}
              aria-invalid={Boolean(fieldErrors.description)}
              aria-describedby={fieldErrors.description ? "club-desc-err" : undefined}
              placeholder="Share what your club builds, learns, or works on together."
            />
            <FieldError id="club-desc-err" message={fieldErrors.description} />
          </div>

          <fieldset>
            <legend className="font-bold">
              Who can join? <span className="text-coral">*</span>
            </legend>
            <label className="mt-2 flex gap-2">
              <input
                type="radio"
                name="vis"
                checked={f.visibility === "public"}
                onChange={() => {
                  setF({ ...f, visibility: "public" });
                  setError("");
                }}
              />{" "}
              Public: anyone can find and join it
            </label>
            <label className="mt-2 flex gap-2">
              <input
                type="radio"
                name="vis"
                checked={f.visibility === "invite"}
                onChange={() => {
                  setF({ ...f, visibility: "invite" });
                  setError("");
                }}
              />{" "}
              Invite-only: hidden, joined with a link, same age group as you
            </label>
            <FieldError id="club-vis-err" message={fieldErrors.visibility} />
          </fieldset>

          <p className="text-sm">
            Posting opens when your club has 3 members. There are no private
            messages, so everything is visible to the whole club.
          </p>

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
            {busy ? "Creating..." : "Create club"}
          </button>
        </form>
      </main>
    </div>
  );
}
