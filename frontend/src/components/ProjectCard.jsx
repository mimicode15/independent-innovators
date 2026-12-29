import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";

const TAB_COLORS = ["bg-mint", "bg-sun/80", "bg-coral/30"];

function tabColor(slug = "") {
  let sum = 0;
  for (let i = 0; i < slug.length; i += 1) sum += slug.charCodeAt(i);
  return TAB_COLORS[sum % TAB_COLORS.length];
}

export default function ProjectCard({ p }) {
  const navigate = useNavigate();
  const [interested, setInterested] = useState(Boolean(p.interested));
  const [count, setCount] = useState(p.interest_count ?? 0);
  const [stamping, setStamping] = useState(false);
  const [busy, setBusy] = useState(false);

  const openCollab = Array.isArray(p.looking_for)
    ? p.looking_for.includes("Collaborators")
    : false;

  async function toggleInterest() {
    if (busy) return;
    setBusy(true);
    try {
      const r = await api(`/projects/${p.slug}/interest`, {
        method: interested ? "DELETE" : "POST",
      });
      setInterested(Boolean(r.interested));
      setCount(r.count ?? count);
      setStamping(true);
      setTimeout(() => setStamping(false), 350);
    } catch (err) {
      if (err.message === "Not signed in" || err.message.includes("HTTP 401")) {
        navigate("/login");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="group flex flex-col">
      {/* Folder top tab */}
      <div className="flex items-end justify-between pr-2">
        <span
          className={`inline-block rounded-t-xl border-2 border-b-0 border-ink px-3.5 py-1 font-display text-xs font-bold ${tabColor(p.slug)}`}
        >
          {p.category}
        </span>
        {openCollab && (
          <span className="mb-1 rounded-md border-2 border-ink bg-sun px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-wide">
            Open collab
          </span>
        )}
      </div>

      {/* Folder body */}
      <div className="ii-card flex flex-1 flex-col justify-between rounded-tl-none bg-white p-5">
        <Link to={`/projects/${p.slug}`} className="block">
          <div className="flex items-center gap-3">
            {p.logo_url ? (
              <img
                src={p.logo_url}
                alt=""
                className="h-14 w-14 shrink-0 rounded-xl border-2 border-ink object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border-2 border-ink bg-mint font-display text-xl font-bold">
                {(p.name || "?")[0].toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <h3 className="truncate font-display text-lg font-bold group-hover:text-teal">
                {p.name}
              </h3>
              <p className="text-sm text-ink/70">by @{p.owner}</p>
            </div>
          </div>
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed">
            {p.short_description}
          </p>
          {p.looking_for?.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5 text-xs font-bold">
              {p.looking_for.slice(0, 3).map((x) => (
                <span
                  key={x}
                  className="rounded-full border-2 border-ink bg-cream px-2.5 py-0.5"
                >
                  Wants: {x}
                </span>
              ))}
            </div>
          )}
        </Link>

        <div className="mt-4 flex items-center justify-between gap-2 border-t-2 border-dashed border-ink/20 pt-3">
          <span className="text-xs font-bold text-teal">
            {count} {count === 1 ? "interested" : "interested"}
          </span>
          <button
            type="button"
            disabled={busy}
            aria-pressed={interested}
            onClick={toggleInterest}
            className={`ii-btn inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-4 py-1.5 font-display text-xs font-bold shadow-[3px_3px_0_#1f2d2d] ${interested ? "bg-coral" : "bg-cream"} ${stamping ? "ii-stamp" : ""}`}
          >
            {interested ? "✓ Interested!" : "I'm interested"}
          </button>
        </div>
      </div>
    </article>
  );
}
