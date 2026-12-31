import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../lib/api";
import { inputClass } from "../lib/options";
import SiteNav from "../components/SiteNav";
import PageSkeleton from "../components/PageSkeleton";
import Markdown from "../components/Markdown";
import FieldError from "../components/FieldError";
import { fieldBorder } from "../lib/validation";

function validateBlog(title, body) {
  const errs = {};
  const t = title.trim();
  const b = body.trim();
  if (t.length < 3) {
    errs.title = "Title must be at least 3 characters.";
  } else if (t.length > 120) {
    errs.title = "Title must be 120 characters or fewer.";
  }
  if (b.length < 10) {
    errs.body = "Post must be at least 10 characters.";
  } else if (b.length > 10000) {
    errs.body = "Post must be 10,000 characters or fewer.";
  }
  return errs;
}

export default function BlogEditor() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [preview, setPreview] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api("/auth/me")
      .then(() => {
        if (!editing) return setReady(true);
        return api(`/blog/mine/${id}`)
          .then((p) => {
            setTitle(p.title);
            setBody(p.body);
            setIsPublic(p.is_public);
            setReady(true);
          })
          .catch(() => navigate("/dashboard/blog"));
      })
      .catch(() => navigate("/login"));
  }, [editing, id, navigate]);

  function onBlur(k) {
    const errs = validateBlog(title, body);
    setFieldErrors((prev) => ({ ...prev, [k]: errs[k] || "" }));
  }

  async function save(e) {
    e.preventDefault();
    setError("");
    const errs = validateBlog(title, body);
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      const id = errs.title ? "blog-title" : errs.body ? "blog-body" : null;
      if (id) document.getElementById(id)?.focus();
      return;
    }

    setBusy(true);
    try {
      await api(editing ? `/blog/${id}` : "/blog", {
        method: editing ? "PUT" : "POST",
        body: { title: title.trim(), body: body.trim(), is_public: isPublic },
      });
      navigate("/dashboard/blog");
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  if (!ready) {
    return <PageSkeleton variant="form" label="Loading blog editor..." />;
  }

  return (
    <div>
      <SiteNav />
      <main className="mx-auto max-w-3xl px-6 pb-16">
        <Link to="/dashboard/blog" className="font-display font-bold text-teal">
          &larr; My blog
        </Link>
        <form
          noValidate
          onSubmit={save}
          className="mt-4 space-y-5 rounded-2xl border-2 border-ink bg-cream p-6 shadow-[6px_6px_0_#117a7a] sm:p-8"
        >
          <h1 className="font-display text-2xl font-bold text-teal">
            {editing ? "Edit post" : "Write a post"}
          </h1>

          <div>
            <div className="flex items-baseline justify-between gap-2">
              <label className="font-bold" htmlFor="blog-title">
                Title <span className="text-coral">*</span>
              </label>
              <span className="text-xs font-bold text-ink/70">
                {title.trim().length}/120 (min 3)
              </span>
            </div>
            <input
              id="blog-title"
              className={`${inputClass} mt-1 ${fieldBorder(fieldErrors.title)}`}
              maxLength={120}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError("");
                if (fieldErrors.title) {
                  setFieldErrors((p) => ({ ...p, title: "" }));
                }
              }}
              onBlur={() => onBlur("title")}
              aria-invalid={Boolean(fieldErrors.title)}
              aria-describedby={fieldErrors.title ? "blog-title-err" : undefined}
              placeholder="e.g. What I learned building my first prototype"
            />
            <FieldError id="blog-title-err" message={fieldErrors.title} />
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="font-bold" htmlFor="blog-body">
                Your post <span className="text-coral">*</span>{" "}
                <span className="text-xs font-bold text-ink/70">
                  ({body.trim().length}/10,000, min 10)
                </span>
              </label>
              <button
                type="button"
                onClick={() => setPreview(!preview)}
                className="text-sm font-bold text-teal underline"
              >
                {preview ? "Back to writing" : "Preview"}
              </button>
            </div>
            {preview ? (
              <div className="mt-1 min-h-40 rounded-xl border-2 border-ink bg-white p-4">
                <Markdown>{body}</Markdown>
              </div>
            ) : (
              <textarea
                id="blog-body"
                rows={14}
                className={`${inputClass} mt-1 font-mono text-sm ${fieldBorder(fieldErrors.body)}`}
                maxLength={10000}
                value={body}
                onChange={(e) => {
                  setBody(e.target.value);
                  setError("");
                  if (fieldErrors.body) {
                    setFieldErrors((p) => ({ ...p, body: "" }));
                  }
                }}
                onBlur={() => onBlur("body")}
                aria-invalid={Boolean(fieldErrors.body)}
                aria-describedby={fieldErrors.body ? "blog-body-err" : undefined}
                placeholder={
                  "Write in Markdown:\n# Big heading\n**bold**, *italic*, [a link](https://example.com)\n- a list"
                }
              />
            )}
            <FieldError id="blog-body-err" message={fieldErrors.body} />
            <p className="mt-1 text-sm text-ink/80">
              Images and embedded HTML are not supported. Please do not share
              phone numbers, emails, or personal details.
            </p>
          </div>

          <label className="flex items-center gap-2 font-bold">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => {
                setIsPublic(e.target.checked);
                setError("");
              }}
            />
            Publish on my public page (unchecked saves it as a draft)
          </label>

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
            {busy ? "Saving..." : "Save"}
          </button>
        </form>
      </main>
    </div>
  );
}
