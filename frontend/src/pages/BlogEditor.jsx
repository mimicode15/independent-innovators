import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../lib/api";
import { inputClass } from "../lib/options";
import SiteNav from "../components/SiteNav";
import Markdown from "../components/Markdown";

export default function BlogEditor() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [preview, setPreview] = useState(false);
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

  async function save(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api(editing ? `/blog/${id}` : "/blog", {
        method: editing ? "PUT" : "POST",
        body: { title, body, is_public: isPublic },
      });
      navigate("/dashboard/blog");
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  if (!ready) return null;
  return (
    <div>
      <SiteNav />
      <main className="mx-auto max-w-3xl px-6 pb-16">
        <Link to="/dashboard/blog" className="font-display font-bold text-teal">
          &larr; My blog
        </Link>
        <form
          onSubmit={save}
          className="mt-4 space-y-4 rounded-2xl border-2 border-ink bg-cream p-8 shadow-[6px_6px_0_#117a7a]"
        >
          <h1 className="font-display text-2xl font-bold text-teal">
            {editing ? "Edit post" : "Write a post"}
          </h1>
          <div>
            <label className="font-bold" htmlFor="t">
              Title
            </label>
            <input
              id="t"
              className={`${inputClass} mt-1`}
              maxLength={120}
              minLength={3}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <label className="font-bold" htmlFor="b">
                Your post ({body.length}/10000)
              </label>
              <button
                type="button"
                onClick={() => setPreview(!preview)}
                className="text-sm font-bold underline"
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
                id="b"
                rows={14}
                className={`${inputClass} mt-1 font-mono text-sm`}
                maxLength={10000}
                minLength={10}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                required
                placeholder={
                  "Write in Markdown:\n# Big heading\n**bold**, *italic*, [a link](https://example.com)\n- a list"
                }
              />
            )}
            <p className="mt-1 text-sm">
              Images and embedded HTML are not supported. Please do not share
              phone numbers, emails, or personal details.
            </p>
          </div>
          <label className="flex gap-2 font-bold">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
            />
            Publish on my public page (unchecked saves it as a draft)
          </label>
          {error && (
            <p role="alert" className="font-bold text-red-700">
              {error}
            </p>
          )}
          <button
            disabled={busy}
            className="rounded-full border-2 border-ink bg-coral px-8 py-3 font-display font-bold shadow-[3px_3px_0_#1f2d2d] disabled:opacity-60"
          >
            {busy ? "Saving..." : "Save"}
          </button>
        </form>
      </main>
    </div>
  );
}
