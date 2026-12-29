import { useState } from "react";
import { Link } from "react-router-dom";

const NOTE_COLORS = ["bg-mint", "bg-sun/60", "bg-coral/30", "bg-white"];

function SproutIcon({ votes }) {
  if (votes >= 15) {
    // Flower (15+)
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 20V11" stroke="#117a7a" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="12" cy="8" r="2.6" fill="#ffc857" stroke="#1f2d2d" strokeWidth="1.6" />
        <circle cx="12" cy="4.2" r="2.1" fill="#ff6b5b" stroke="#1f2d2d" strokeWidth="1.4" />
        <circle cx="15.8" cy="8" r="2.1" fill="#ff6b5b" stroke="#1f2d2d" strokeWidth="1.4" />
        <circle cx="8.2" cy="8" r="2.1" fill="#ff6b5b" stroke="#1f2d2d" strokeWidth="1.4" />
        <circle cx="12" cy="11.6" r="2.1" fill="#ff6b5b" stroke="#1f2d2d" strokeWidth="1.4" />
        <path d="M12 16C9.5 16 8 14.5 8 13C10 13 11.5 14 12 16Z" fill="#117a7a" />
      </svg>
    );
  }
  if (votes >= 5) {
    // Sprout (5-14)
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 20V10" stroke="#117a7a" strokeWidth="2.4" strokeLinecap="round" />
        <path
          d="M12 12C12 8.5 15 6 18 6C18 9.5 15.5 12 12 12Z"
          fill="#bfe6e1"
          stroke="#1f2d2d"
          strokeWidth="1.6"
        />
        <path
          d="M12 14C12 10.5 9 8 6 8C6 11.5 8.5 14 12 14Z"
          fill="#117a7a"
          stroke="#1f2d2d"
          strokeWidth="1.6"
        />
      </svg>
    );
  }
  // Seed (0-4)
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 6C15.5 8.5 16.5 13 15 16.5C13.8 18.8 10.2 18.8 9 16.5C7.5 13 8.5 8.5 12 6Z"
        fill="#ffc857"
        stroke="#1f2d2d"
        strokeWidth="1.8"
      />
      <path d="M12 9V16" stroke="#1f2d2d" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function stageLabel(votes) {
  if (votes >= 15) return "Flower";
  if (votes >= 5) return "Sprout";
  return "Seed";
}

export default function IdeaCard({ idea, onVote, style }) {
  const [bouncing, setBouncing] = useState(false);
  const idx = Math.abs(Number(idea.id) || 0);
  const bg = NOTE_COLORS[idx % NOTE_COLORS.length];
  const isTape = idx % 2 === 1;

  function handleVote() {
    setBouncing(true);
    setTimeout(() => setBouncing(false), 340);
    onVote(idea);
  }

  return (
    <article
      style={style}
      className={`ii-card relative flex flex-col gap-3 p-5 pt-6 ${bg}`}
    >
      {/* Pushpin or masking tape */}
      {isTape ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 -rotate-2 rounded-sm border-2 border-ink bg-cream/90"
        />
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-3 left-1/2 flex -translate-x-1/2 flex-col items-center"
        >
          <span className="h-4 w-4 rounded-full border-2 border-ink bg-coral shadow-[1px_2px_0_#1f2d2d]" />
        </div>
      )}

      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={handleVote}
          aria-pressed={idea.voted}
          aria-label={
            idea.voted
              ? `Remove your vote (${idea.votes} votes, ${stageLabel(idea.votes)})`
              : `Water this idea (${idea.votes} votes, ${stageLabel(idea.votes)})`
          }
          className={`ii-btn flex min-h-[64px] w-16 shrink-0 flex-col items-center justify-center rounded-xl border-2 border-ink font-display text-xs font-bold shadow-[3px_3px_0_#1f2d2d] ${idea.voted ? "bg-coral" : "bg-cream"} ${bouncing ? "ii-sprout-bounce" : ""}`}
        >
          <SproutIcon votes={idea.votes} />
          <span className="mt-0.5 text-sm">{idea.votes}</span>
        </button>

        <div className="min-w-0 flex-1">
          <Link
            to={`/ideas/${idea.id}`}
            className="font-display text-lg font-bold leading-snug hover:text-teal hover:underline"
          >
            {idea.title}
          </Link>
          <p className="mt-1.5 line-clamp-4 whitespace-pre-line text-sm leading-relaxed">
            {idea.body}
          </p>
        </div>
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-2 border-t-2 border-dashed border-ink/20 pt-3 text-xs">
        {idea.tags.map((t) => (
          <span
            key={t}
            className="rounded-full border-2 border-ink bg-white px-2.5 py-0.5 font-bold"
          >
            {t}
          </span>
        ))}
        <span className="ml-auto">
          by{" "}
          <Link to={`/u/${idea.author}`} className="font-bold underline">
            @{idea.author}
          </Link>
        </span>
        <Link to={`/ideas/${idea.id}`} className="font-bold text-teal underline">
          {idea.comments} {idea.comments === 1 ? "comment" : "comments"}
        </Link>
      </div>
    </article>
  );
}
