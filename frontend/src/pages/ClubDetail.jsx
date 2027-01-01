import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../lib/api";
import { inputClass } from "../lib/options";
import SiteNav from "../components/SiteNav";
import ReportButton from "../components/ReportButton";
import FieldError from "../components/FieldError";
import { fieldBorder } from "../lib/validation";

const small = "text-sm font-bold underline";

function PostForm({ onSend, placeholder, button }) {
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const cleaned = text.trim();
    if (cleaned.length < 2) {
      setErr("Post must be at least 2 characters.");
      return;
    }
    if (cleaned.length > 1500) {
      setErr("Post must be 1,500 characters or fewer.");
      return;
    }
    setErr("");
    setBusy(true);
    try {
      await onSend(cleaned);
      setText("");
    } catch (x) {
      setErr(x.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form noValidate onSubmit={submit} className="mt-3">
      <textarea
        className={`${inputClass} ${fieldBorder(err)}`}
        rows={3}
        maxLength={1500}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          if (err) setErr("");
        }}
        placeholder={placeholder}
        aria-label={placeholder}
        aria-invalid={Boolean(err)}
      />
      <div className="mt-1 flex items-center justify-between gap-2">
        <FieldError message={err} />
        <span className="ml-auto text-xs font-bold text-ink/70">
          {text.trim().length}/1,500
        </span>
      </div>
      <button
        type="submit"
        disabled={busy}
        onMouseDown={(e) => e.preventDefault()}
        className="ii-btn mt-2 rounded-full border-2 border-ink bg-coral px-6 py-2 font-display font-bold shadow-[3px_3px_0_#1f2d2d] disabled:opacity-60"
      >
        {busy ? "Posting..." : button}
      </button>
    </form>
  );
}

export default function ClubDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [club, setClub] = useState(null);
  const [posts, setPosts] = useState([]);
  const [missing, setMissing] = useState(false);
  const [error, setError] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const [copied, setCopied] = useState(false);

  const loadPosts = useCallback(
    () =>
      api(`/clubs/${slug}/posts`)
        .then(setPosts)
        .catch(() => {}),
    [slug],
  );
  const loadClub = useCallback(
    () =>
      api(`/clubs/${slug}`)
        .then((c) => {
          setClub(c);
          return loadPosts();
        })
        .catch(() => setMissing(true)),
    [slug, loadPosts],
  );
  useEffect(() => {
    setClub(null);
    setMissing(false);
    loadClub();
  }, [loadClub]);

  async function act(path, method, after) {
    setError("");
    try {
      await api(path, { method });
      if (after) after();
      else await loadClub();
    } catch (e) {
      if (e.message === "Not signed in") navigate("/login");
      else setError(e.message);
    }
  }

  async function removePost(id) {
    if (window.confirm("Delete this post?"))
      act(`/club-posts/${id}`, "DELETE", loadPosts);
  }

  async function copyLink() {
    await navigator.clipboard.writeText(
      `${window.location.origin}/clubs/join/${club.invite_code}`,
    );
    setCopied(true);
  }

  function Actions({ p }) {
    return (
      <div className="mt-2 flex flex-wrap gap-4">
        {p.can_delete && (
          <button className={small} onClick={() => removePost(p.id)}>
            Delete
          </button>
        )}
        {club.signed_in && !p.mine && (
          <ReportButton contentType="post" target={String(p.id)} />
        )}
      </div>
    );
  }

  return (
    <div>
      <SiteNav />
      <main className="mx-auto max-w-3xl px-6 pb-16">
        <Link to="/clubs" className="font-display font-bold text-teal">
          &larr; Clubs
        </Link>
        {missing && (
          <p className="mt-4 font-bold">We could not find that club.</p>
        )}
        {club && (
          <>
            <section className="mt-4 rounded-2xl border-2 border-ink bg-cream p-8 shadow-[6px_6px_0_#117a7a]">
              <h1 className="font-display text-3xl font-bold">{club.name}</h1>
              <p className="mt-1 text-sm">
                {club.visibility === "invite" ? "Invite-only" : "Public"} ·{" "}
                {club.member_count}{" "}
                {club.member_count === 1 ? "member" : "members"} · started by{" "}
                <Link to={`/u/${club.owner}`} className="font-bold underline">
                  @{club.owner}
                </Link>
              </p>
              <p className="mt-4 whitespace-pre-line text-lg">
                {club.description}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3 font-display font-bold">
                {club.is_owner ? (
                  <button
                    className="rounded-full border-2 border-ink bg-white px-5 py-2"
                    onClick={() =>
                      window.confirm("Delete this club and all its posts?") &&
                      act(`/clubs/${slug}`, "DELETE", () => navigate("/clubs"))
                    }
                  >
                    Delete club
                  </button>
                ) : club.is_member ? (
                  <button
                    className="rounded-full border-2 border-ink bg-white px-5 py-2"
                    onClick={() =>
                      act(`/clubs/${slug}/leave`, "POST", () =>
                        navigate("/clubs"),
                      )
                    }
                  >
                    Leave club
                  </button>
                ) : club.signed_in ? (
                  <button
                    className="rounded-full border-2 border-ink bg-coral px-6 py-2 shadow-[3px_3px_0_#1f2d2d]"
                    onClick={() => act(`/clubs/${slug}/join`, "POST")}
                  >
                    Join club
                  </button>
                ) : (
                  <Link
                    to="/join"
                    className="rounded-full border-2 border-ink bg-coral px-6 py-2 shadow-[3px_3px_0_#1f2d2d]"
                  >
                    Join to take part
                  </Link>
                )}
                {club.signed_in && !club.is_owner && (
                  <ReportButton contentType="club" target={club.slug} />
                )}
              </div>
              {error && (
                <p role="alert" className="mt-3 font-bold text-red-700">
                  {error}
                </p>
              )}

              {club.invite_code && (
                <div className="mt-6 rounded-xl border-2 border-ink bg-white p-4">
                  <p className="font-bold">Invite link</p>
                  <p className="mt-1 break-all text-sm">{`${window.location.origin}/clubs/join/${club.invite_code}`}</p>
                  <button
                    onClick={copyLink}
                    className="mt-2 rounded-full border-2 border-ink bg-mint px-4 py-1 text-sm font-bold"
                  >
                    {copied ? "Copied!" : "Copy link"}
                  </button>
                  <p className="mt-2 text-sm">
                    Only share this with people you know. Members must be in the
                    same age group as you.
                  </p>
                </div>
              )}
            </section>

            <section className="mt-8">
              <h2 className="font-display text-xl font-bold text-teal">
                Discussion
              </h2>
              {club.can_post ? (
                <PostForm
                  placeholder="Start a conversation..."
                  button="Post"
                  onSend={(body) =>
                    api(`/clubs/${slug}/posts`, {
                      method: "POST",
                      body: { body },
                    }).then(loadPosts)
                  }
                />
              ) : club.is_member ? (
                <p className="mt-3 rounded-xl border-2 border-dashed border-ink p-4">
                  Posting opens when this club has {club.min_members} members (
                  {Math.max(0, club.min_members - club.member_count)} more to
                  go).
                  {club.is_owner && " Share your club to get started!"}
                </p>
              ) : (
                <p className="mt-3">Join this club to post.</p>
              )}

              <ul className="mt-5 space-y-4">
                {posts.length === 0 && <li>No posts yet.</li>}
                {posts.map((p) => (
                  <li
                    key={p.id}
                    className="rounded-2xl border-2 border-ink bg-white p-4"
                  >
                    <p className="text-sm">
                      <Link
                        to={`/u/${p.author}`}
                        className="font-bold underline"
                      >
                        @{p.author}
                      </Link>{" "}
                      · {new Date(p.created_at).toLocaleDateString()}
                    </p>
                    <p className="mt-1 whitespace-pre-line">{p.body}</p>
                    <div className="mt-2 flex flex-wrap gap-4">
                      {club.can_post && (
                        <button
                          className={small}
                          onClick={() =>
                            setReplyTo(replyTo === p.id ? null : p.id)
                          }
                        >
                          Reply
                        </button>
                      )}
                    </div>
                    <Actions p={p} />
                    {p.replies.length > 0 && (
                      <ul className="mt-3 space-y-3 border-l-4 border-mint pl-4">
                        {p.replies.map((r) => (
                          <li key={r.id}>
                            <p className="text-sm">
                              <Link
                                to={`/u/${r.author}`}
                                className="font-bold underline"
                              >
                                @{r.author}
                              </Link>{" "}
                              · {new Date(r.created_at).toLocaleDateString()}
                            </p>
                            <p className="whitespace-pre-line">{r.body}</p>
                            <Actions p={r} />
                          </li>
                        ))}
                      </ul>
                    )}
                    {replyTo === p.id && (
                      <PostForm
                        placeholder="Write a reply..."
                        button="Reply"
                        onSend={(body) =>
                          api(`/clubs/${slug}/posts`, {
                            method: "POST",
                            body: { body, parent_id: p.id },
                          }).then(() => {
                            setReplyTo(null);
                            return loadPosts();
                          })
                        }
                      />
                    )}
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
