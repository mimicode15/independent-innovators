import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import SiteNav from "../components/SiteNav";
import PageSkeleton from "../components/PageSkeleton";

export default function BlogManage() {
  const navigate = useNavigate();
  const [posts, setPosts] = useState(null);
  const [me, setMe] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/auth/me")
      .then(setMe)
      .catch(() => navigate("/login"));
    api("/blog/mine")
      .then(setPosts)
      .catch(() => {});
  }, [navigate]);

  async function remove(id) {
    if (!window.confirm("Delete this post? This cannot be undone.")) return;
    try {
      await api(`/blog/${id}`, { method: "DELETE" });
      setPosts(posts.filter((p) => p.id !== id));
    } catch (e) {
      setError(e.message);
    }
  }

  if (!posts || !me) return <PageSkeleton variant="list" label="Loading your blog..." />;
  return (
    <div>
      <SiteNav />
      <main className="mx-auto max-w-3xl px-6 pb-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="font-display text-3xl font-bold text-teal">My blog</h1>
          <Link
            to="/dashboard/blog/new"
            className="rounded-full border-2 border-ink bg-coral px-6 py-2 font-display font-bold shadow-[3px_3px_0_#1f2d2d]"
          >
            + Write a post
          </Link>
        </div>
        {error && (
          <p role="alert" className="mt-4 font-bold text-red-700">
            {error}
          </p>
        )}
        {posts.length === 0 && (
          <p className="mt-6 rounded-2xl border-2 border-dashed border-ink p-8 text-center">
            No posts yet. Write your first one!
          </p>
        )}
        <ul className="mt-6 space-y-3">
          {posts.map((p) => (
            <li
              key={p.id}
              className="rounded-2xl border-2 border-ink bg-white p-4"
            >
              <p className="font-display text-lg font-bold">{p.title}</p>
              <p className="text-sm">
                {p.removed
                  ? "Removed by our team"
                  : p.is_public
                    ? "Published"
                    : "Draft"}{" "}
                · {new Date(p.created_at).toLocaleDateString()}
              </p>
              <div className="mt-2 flex flex-wrap gap-4 text-sm font-bold underline">
                {!p.removed && (
                  <Link to={`/dashboard/blog/${p.id}/edit`}>Edit</Link>
                )}
                {!p.removed && p.is_public && (
                  <Link to={`/u/${me.username}/blog/${p.slug}`}>View</Link>
                )}
                <button onClick={() => remove(p.id)} className="underline">
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
        <Link
          to="/dashboard"
          className="mt-8 inline-block font-display font-bold text-teal"
        >
          &larr; Dashboard
        </Link>
      </main>
    </div>
  );
}
