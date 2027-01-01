import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../lib/api";
import { inputClass } from "../lib/options";
import SiteNav from "../components/SiteNav";
import ReportButton from "../components/ReportButton";
import FieldError from "../components/FieldError";
import { fieldBorder } from "../lib/validation";

export default function IdeaDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [idea, setIdea] = useState(null);
  const [missing, setMissing] = useState(false);
  const [text, setText] = useState("");
  const [commentError, setCommentError] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setIdea(null);
    setMissing(false);
    api(`/ideas/${id}`)
      .then(setIdea)
      .catch(() => setMissing(true));
  }, [id]);

  async function vote() {
    setError("");
    try {
      const r = await api(`/ideas/${id}/vote`, {
        method: idea.voted ? "DELETE" : "POST",
      });
      setIdea({ ...idea, voted: r.voted, votes: r.votes });
    } catch (err) {
      setError(err.message);
    }
  }

  async function send(e) {
    e.preventDefault();
    const cleaned = text.trim();
    if (cleaned.length < 2) {
      setCommentError("Feedback must be at least 2 characters.");
      return;
    }
    if (cleaned.length > 1000) {
      setCommentError("Feedback must be 1,000 characters or fewer.");
      return;
    }
    setCommentError("");
    setError("");
    setBusy(true);
    try {
      const c = await api(`/ideas/${id}/comments`, {
        method: "POST",
        body: { body: cleaned },
      });
      setIdea({
        ...idea,
        thread: [...idea.thread, c],
        comments: idea.comments + 1,
      });
      setText("");
    } catch (err) {
      setCommentError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function removeComment(cid) {
    if (!window.confirm("Delete this comment?")) return;
    try {
      await api(`/comments/${cid}`, { method: "DELETE" });
      setIdea({
        ...idea,
        thread: idea.thread.filter((c) => c.id !== cid),
        comments: idea.comments - 1,
      });
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeIdea() {
    if (
      !window.confirm(
        "Delete this idea and its comments? This cannot be undone.",
      )
    )
      return;
    setError("");
    try {
      await api(`/ideas/${id}`, { method: "DELETE" });
      navigate("/ideas");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <SiteNav />
      <main className="mx-auto max-w-3xl px-6 pb-16">
        <Link to="/ideas" className="font-display font-bold text-teal">
          &larr; Idea Garden
        </Link>
        {missing && (
          <p className="mt-4 font-bold">We could not find that idea.</p>
        )}
        {idea && (
          <>
            <article className="mt-4 rounded-2xl border-2 border-ink bg-cream p-8 shadow-[6px_6px_0_#117a7a]">
              <h1 className="font-display text-3xl font-bold">{idea.title}</h1>
              <p className="mt-1 text-sm">
                by{" "}
                <Link to={`/u/${idea.author}`} className="font-bold underline">
                  @{idea.author}
                </Link>
                {" · "}
                {new Date(idea.created_at).toLocaleDateString()}
              </p>
              <p className="mt-5 whitespace-pre-line text-lg">{idea.body}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {idea.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border-2 border-ink bg-mint px-3 py-0.5 text-sm font-bold"
                  >
                    {t}
                  </span>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-4 border-t-2 border-ink/20 pt-5">
                {idea.is_author ? (
                  <>
                    <span className="font-display font-bold">
                      ▲ {idea.votes} upvotes
                    </span>
                    <button
                      onClick={removeIdea}
                      className="rounded-full border-2 border-ink bg-white px-5 py-1 font-display font-bold"
                    >
                      Delete idea
                    </button>
                  </>
                ) : idea.signed_in ? (
                  <>
                    <button
                      onClick={vote}
                      aria-pressed={idea.voted}
                      className={`rounded-full border-2 border-ink px-6 py-2 font-display font-bold shadow-[3px_3px_0_#1f2d2d] ${idea.voted ? "bg-coral" : "bg-white"}`}
                    >
                      ▲ {idea.voted ? "Upvoted" : "Upvote"} · {idea.votes}
                    </button>
                    <ReportButton contentType="idea" target={String(idea.id)} />
                  </>
                ) : (
                  <>
                    <span className="font-display font-bold">
                      ▲ {idea.votes} upvotes
                    </span>
                    <Link to="/join" className="font-bold underline">
                      Join to upvote and comment
                    </Link>
                  </>
                )}
              </div>
              {error && (
                <p role="alert" className="mt-3 font-bold text-red-700">
                  {error}
                </p>
              )}
            </article>

            <section className="mt-8">
              <h2 className="font-display text-xl font-bold text-teal">
                Feedback ({idea.comments})
              </h2>

              {idea.signed_in ? (
                <form noValidate onSubmit={send} className="mt-3">
                  <textarea
                    className={`${inputClass} ${fieldBorder(commentError)}`}
                    rows={3}
                    maxLength={1000}
                    value={text}
                    onChange={(e) => {
                      setText(e.target.value);
                      if (commentError) setCommentError("");
                    }}
                    aria-label="Your feedback"
                    aria-invalid={Boolean(commentError)}
                    placeholder="What's working? What would you change? Would you use this?"
                  />
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <FieldError message={commentError} />
                    <span className="ml-auto text-xs font-bold text-ink/70">
                      {text.trim().length}/1,000
                    </span>
                  </div>
                  <button
                    type="submit"
                    disabled={busy}
                    onMouseDown={(e) => e.preventDefault()}
                    className="ii-btn mt-2 rounded-full border-2 border-ink bg-coral px-6 py-2 font-display font-bold shadow-[3px_3px_0_#1f2d2d] disabled:opacity-60"
                  >
                    {busy ? "Posting..." : "Post feedback"}
                  </button>
                </form>
              ) : (
                <p className="mt-3">
                  <Link to="/login" className="font-bold underline">
                    Log in
                  </Link>{" "}
                  to leave feedback.
                </p>
              )}

              <ul className="mt-5 space-y-3">
                {idea.thread.length === 0 && (
                  <li>No feedback yet. Be the first to help.</li>
                )}
                {idea.thread.map((c) => (
                  <li
                    key={c.id}
                    className="rounded-2xl border-2 border-ink bg-white p-4"
                  >
                    <p className="text-sm">
                      <Link
                        to={`/u/${c.author}`}
                        className="font-bold underline"
                      >
                        @{c.author}
                      </Link>
                      {" · "}
                      {new Date(c.created_at).toLocaleDateString()}
                    </p>
                    <p className="mt-1 whitespace-pre-line">{c.body}</p>
                    <div className="mt-2 flex gap-4">
                      {c.can_delete && (
                        <button
                          onClick={() => removeComment(c.id)}
                          className="text-sm font-bold underline"
                        >
                          Delete
                        </button>
                      )}
                      {idea.signed_in && !c.mine && (
                        <ReportButton
                          contentType="comment"
                          target={String(c.id)}
                        />
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
