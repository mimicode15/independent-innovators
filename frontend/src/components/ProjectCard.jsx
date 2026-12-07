import { Link } from "react-router-dom";

export default function ProjectCard({ p }) {
  return (
    <Link
      to={`/projects/${p.slug}`}
      className="block rounded-2xl border-2 border-ink bg-white p-5 shadow-[5px_5px_0_#117a7a] transition hover:-translate-y-1"
    >
      <div className="flex items-center gap-3">
        <img
          src={p.logo_url}
          alt=""
          className="h-14 w-14 rounded-xl border-2 border-ink object-cover"
        />
        <div className="min-w-0">
          <h3 className="truncate font-display text-lg font-bold">{p.name}</h3>
          <p className="text-sm text-ink/70">by @{p.owner}</p>
        </div>
      </div>
      <p className="mt-3 line-clamp-3">{p.short_description}</p>
      <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
        <span className="rounded-full border-2 border-ink bg-mint px-3 py-1">
          {p.category}
        </span>
        {p.looking_for.slice(0, 2).map((x) => (
          <span
            key={x}
            className="rounded-full border-2 border-ink bg-sun/60 px-3 py-1"
          >
            Wants: {x}
          </span>
        ))}
      </div>
      {p.interest_count > 0 && (
        <p className="mt-3 text-sm font-bold text-teal">
          {p.interest_count} interested
        </p>
      )}
    </Link>
  );
}
