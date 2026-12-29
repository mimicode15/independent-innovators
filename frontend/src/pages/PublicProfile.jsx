import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "@clerk/react";
import { api } from "../lib/api";
import SiteNav from "../components/SiteNav";
import ProfileView from "../components/ProfileView";
import ProjectCard from "../components/ProjectCard";
import IdeaCard from "../components/IdeaCard";
import ProgressBar from "../components/ProgressBar";
import ReportButton from "../components/ReportButton";

export default function PublicProfile() {
  const { username } = useParams();
  const navigate = useNavigate();
  const { isSignedIn } = useAuth();
  const [p, setP] = useState(null);
  const [myUsername, setMyUsername] = useState(null);
  const [projects, setProjects] = useState([]);
  const [ideas, setIdeas] = useState([]);
  const [posts, setPosts] = useState([]);
  const [trackers, setTrackers] = useState([]);
  const [voteError, setVoteError] = useState("");
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    if (!isSignedIn) {
      setMyUsername(null);
      return;
    }
    api("/auth/me")
      .then((u) => setMyUsername(u.username))
      .catch(() => setMyUsername(null));
  }, [isSignedIn]);

  useEffect(() => {
    setP(null);
    setMissing(false);
    setProjects([]);
    setIdeas([]);
    setPosts([]);
    setTrackers([]);
    setVoteError("");
    api(`/profiles/${username}`)
      .then(setP)
      .catch(() => setMissing(true));
    api(`/profiles/${username}/projects`)
      .then(setProjects)
      .catch(() => {});
    api(`/profiles/${username}/ideas`)
      .then(setIdeas)
      .catch(() => {});
    api(`/profiles/${username}/blog`)
      .then(setPosts)
      .catch(() => {});
    api(`/profiles/${username}/trackers`)
      .then(setTrackers)
      .catch(() => {});
  }, [username]);

  async function voteIdea(idea) {
    setVoteError("");
    try {
      const r = await api(`/ideas/${idea.id}/vote`, {
        method: idea.voted ? "DELETE" : "POST",
      });
      setIdeas((list) =>
        list.map((i) =>
          i.id === idea.id ? { ...i, voted: r.voted, votes: r.votes } : i,
        ),
      );
    } catch (err) {
      if (err.message === "Not signed in") navigate("/login");
      else setVoteError(err.message);
    }
  }

  const isOwnProfile =
    myUsername && p && myUsername.toLowerCase() === p.username.toLowerCase();

  return (
    <div>
      <SiteNav />
      <main className="mx-auto max-w-3xl px-6 pb-16 pt-4">
        {missing && <p className="font-bold">No one here by that name yet.</p>}
        {p && (
          <>
            <ProfileView p={p} />

            {projects.length > 0 && (
              <section className="mt-8">
                <h2 className="font-display text-xl font-bold text-teal">
                  Projects
                </h2>
                <div className="mt-3 grid gap-5 sm:grid-cols-2">
                  {projects.map((proj) => (
                    <ProjectCard key={proj.slug} p={proj} />
                  ))}
                </div>
              </section>
            )}

            {ideas.length > 0 && (
              <section className="mt-8">
                <h2 className="font-display text-xl font-bold text-teal">
                  Ideas
                </h2>
                {voteError && (
                  <p role="alert" className="mt-2 font-bold text-red-700">
                    {voteError}
                  </p>
                )}
                <div className="mt-3 space-y-4">
                  {ideas.map((idea) => (
                    <IdeaCard key={idea.id} idea={idea} onVote={voteIdea} />
                  ))}
                </div>
              </section>
            )}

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

            {!isOwnProfile && (
              <div className="mt-6">
                <ReportButton contentType="profile" target={p.username} />
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
