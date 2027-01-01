import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "@clerk/react";
import { api } from "../lib/api";
import SiteNav from "../components/SiteNav";
import ProfileView from "../components/ProfileView";
import ProjectCard from "../components/ProjectCard";
import ProgressBar from "../components/ProgressBar";
import ReportButton from "../components/ReportButton";

export default function PublicProfile() {
  const { isLoaded, isSignedIn } = useAuth();
  const { username } = useParams();
  const [p, setP] = useState(null);
  const [badges, setBadges] = useState([]);
  const [projects, setProjects] = useState([]);
  const [posts, setPosts] = useState([]);
  const [trackers, setTrackers] = useState([]);
  const [me, setMe] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setError("");
    setP(null);
    setBadges([]);
    setProjects([]);
    setPosts([]);
    setTrackers([]);
    api(`/profiles/${encodeURIComponent(username)}`)
      .then((profile) => {
        if (cancelled) return;
        setP(profile);
        api(`/profiles/${encodeURIComponent(username)}/badges`)
          .then((b) => !cancelled && setBadges(b.badges || []))
          .catch(() => {});
        api(`/profiles/${encodeURIComponent(username)}/projects`)
          .then((d) => !cancelled && setProjects(d))
          .catch(() => {});
        api(`/profiles/${encodeURIComponent(username)}/blog`)
          .then((d) => !cancelled && setPosts(d))
          .catch(() => {});
        api(`/profiles/${encodeURIComponent(username)}/trackers`)
          .then((d) => !cancelled && setTrackers(d))
          .catch(() => {});
      })
      .catch((e) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [username]);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      setMe(null);
      return;
    }
    let cancelled = false;
    api("/auth/me")
      .then((d) => !cancelled && setMe(d))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn]);

  const isOwnProfile = !!(me && p && me.username === p.username);

  return (
    <div>
      <SiteNav />
      <main className="mx-auto max-w-4xl px-4 pb-16 pt-2 sm:px-6">
        {error && (
          <div className="rounded-2xl border-2 border-ink bg-white p-8 text-center shadow-[6px_6px_0_#117a7a]">
            <h1 className="font-display text-2xl font-bold text-teal">
              {error}
            </h1>
            <Link
              to="/projects"
              className="ii-btn mt-4 inline-flex items-center rounded-full border-2 border-ink bg-coral px-5 py-2 font-display text-sm font-bold shadow-[3px_3px_0_#1f2d2d]"
            >
              Browse projects
            </Link>
          </div>
        )}

        {p && (
          <>
            <ProfileView p={p} badges={badges} publicBadgesOnly />

            {projects.length > 0 && (
              <section className="mt-10">
                <h2 className="font-display text-xl font-bold text-teal">
                  Projects
                </h2>
                <div className="mt-4 grid gap-6 sm:grid-cols-2">
                  {projects.map((pr) => (
                    <ProjectCard key={pr.slug} p={pr} />
                  ))}
                </div>
              </section>
            )}

            {trackers.length > 0 && (
              <section className="mt-10">
                <h2 className="font-display text-xl font-bold text-teal">
                  Goals &amp; trackers
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {trackers.map((t) => (
                    <article key={t.id} className="ii-card bg-white p-4">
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
              <section className="mt-10">
                <h2 className="font-display text-xl font-bold text-teal">
                  Blog
                </h2>
                <ul className="mt-4 space-y-3">
                  {posts.map((b) => (
                    <li key={b.slug} className="ii-card bg-white p-4">
                      <Link
                        to={`/u/${p.username}/blog/${b.slug}`}
                        className="font-display text-lg font-bold hover:text-teal hover:underline"
                      >
                        {b.title}
                      </Link>
                      <p className="text-sm text-ink/70">
                        {new Date(b.created_at).toLocaleDateString()}
                      </p>
                      <p className="mt-1">{b.excerpt}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {!isOwnProfile && (
              <div className="mt-8">
                <ReportButton contentType="profile" target={p.username} />
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
