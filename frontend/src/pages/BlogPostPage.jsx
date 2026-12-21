import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../lib/api";
import SiteNav from "../components/SiteNav";
import Markdown from "../components/Markdown";
import ReportButton from "../components/ReportButton";

export default function BlogPostPage() {
  const { username, slug } = useParams();
  const [post, setPost] = useState(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    setPost(null);
    setMissing(false);
    api(`/profiles/${username}/blog/${slug}`)
      .then(setPost)
      .catch(() => setMissing(true));
  }, [username, slug]);

  return (
    <div>
      <SiteNav />
      <main className="mx-auto max-w-3xl px-6 pb-16">
        <Link
          to={`/u/${username}`}
          className="font-display font-bold text-teal"
        >
          &larr; @{username}
        </Link>
        {missing && (
          <p className="mt-4 font-bold">We could not find that post.</p>
        )}
        {post && (
          <article className="mt-4 rounded-2xl border-2 border-ink bg-cream p-8 shadow-[6px_6px_0_#117a7a]">
            <h1 className="font-display text-3xl font-bold">{post.title}</h1>
            <p className="mt-1 text-sm">
              by{" "}
              <Link to={`/u/${post.author}`} className="font-bold underline">
                @{post.author}
              </Link>{" "}
              · {new Date(post.created_at).toLocaleDateString()}
            </p>
            <div className="mt-6 text-lg">
              <Markdown>{post.body}</Markdown>
            </div>
            {post.signed_in && !post.mine && (
              <div className="mt-8">
                <ReportButton contentType="blog" target={String(post.id)} />
              </div>
            )}
          </article>
        )}
      </main>
    </div>
  );
}
