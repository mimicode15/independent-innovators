import { Link } from "react-router-dom";

export default function IdeaCard({ idea, onVote }) {
  return (
    <article className="flex gap-4 rounded-2xl border-2 border-ink bg-white p-5 shadow-[5px_5px_0_#117a7a]">
      <button
        onClick={() => onVote(idea)}
        aria-pressed={idea.voted}
        aria-label={idea.voted ? "Remove your upvote" : "Upvote this idea"}
        className={`flex h-16 w-14 shrink-0 flex-col items-center justify-center rounded-xl border-2 border-ink font-display font-bold ${idea.voted ? "bg-coral" : "bg-cream"}`}
      >
        <span aria-hidden="true">▲</span>
        <span>{idea.votes}</span>
      </button>
      <div className="min-w-0">
        <Link
          to={`/ideas/${idea.id}`}
          className="font-display text-lg font-bold hover:underline"
        >
          {idea.title}
        </Link>
        <p className="mt-1 line-clamp-3 whitespace-pre-line">{idea.body}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          {idea.tags.map((t) => (
            <span
              key={t}
              className="rounded-full border-2 border-ink bg-mint px-3 py-0.5 font-bold"
            >
              {t}
            </span>
          ))}
          <span>
            by{" "}
            <Link to={`/u/${idea.author}`} className="font-bold underline">
              @{idea.author}
            </Link>
          </span>
          <Link to={`/ideas/${idea.id}`} className="font-bold text-teal">
            {idea.comments} {idea.comments === 1 ? "comment" : "comments"}
          </Link>
        </div>
      </div>
    </article>
  );
}
