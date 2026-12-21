import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../lib/api";
import ProfileView from "../components/ProfileView";
import ProgressBar from "../components/ProgressBar";
import ReportButton from "../components/ReportButton";

export default function PublicProfile() {
  const { username } = useParams();
  const [p, setP] = useState(null);
  const [posts, setPosts] = useState([]);
  const [trackers, setTrackers] = useState([]);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    setP(null);
    setMissing(false);
    setPosts([]);
    setTrackers([]);
    api(`/profiles/${username}`)
      .then(setP)
      .catch(() => setMissing(true));
    api(`/profiles/${username}/blog`)
      .then(setPosts)
      .catch(() => {});
    api(`/profiles/${username}/trackers`)
      .then(setTrackers)
      .catch(() => {});
  }, [username]);

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <Link to="/" className="font-display font-bold text-teal">
        independent<span className="text-coral">.</span>innovators
      </Link>
      <div className="mt-6">
        {missing && <p className="font-bold">No one here by that name yet.</p>}
        {p && (
          <>
            <ProfileView p={p} />

            {trackers.length > 0 && (
              <section className="mt-8">
                <h2 className="font-display text-xl font-bold text-teal">
                  Goals in progress
                </h2>
                <div className="mt-3 space-y-4">
                  {trackers.map((t) => (
                    <article
                      key={t.id}
                      className="rounded-2xl border-2 border-ink bg-white p-5"
                    >
                      <h3 className="font-display font-bold">{t.title}</h3>
                      <div className="mt-2">
                        <ProgressBar done={t.done} total={t.total} />
                      </div>
                      <ul className="mt-3 space-y-1 text-sm">
                        {t.items.map((i) => (
                          <li
                            key={i.id}
                            className={i.done ? "line-through opacity-60" : ""}
                          >
                            {i.done ? "✓ " : "○ "}
                            {i.text}
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {posts.length > 0 && (
              <section className="mt-8">
                <h2 className="font-display text-xl font-bold text-teal">
                  Blog
                </h2>
                <ul className="mt-3 space-y-3">
                  {posts.map((b) => (
                    <li
                      key={b.slug}
                      className="rounded-2xl border-2 border-ink bg-white p-4"
                    >
                      <Link
                        to={`/u/${p.username}/blog/${b.slug}`}
                        className="font-display text-lg font-bold hover:underline"
                      >
                        {b.title}
                      </Link>
                      <p className="text-sm">
                        {new Date(b.created_at).toLocaleDateString()}
                      </p>
                      <p className="mt-1">{b.excerpt}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <div className="mt-6">
              <ReportButton contentType="profile" target={p.username} />
            </div>
          </>
        )}
      </div>
    </main>
  );
}
