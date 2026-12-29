import { useState } from "react";
import { PALETTES } from "../lib/options";

const BADGE_BG = ["bg-sun", "bg-mint", "bg-coral/30", "bg-white"];

function Section({ title, children }) {
  return (
    <section className="mt-7">
      <h2 className="font-display text-lg font-bold text-teal">{title}</h2>
      {children}
    </section>
  );
}

function MeritBadge({ text, index }) {
  const [open, setOpen] = useState(false);
  const bg = BADGE_BG[index % BADGE_BG.length];
  const short = text.length > 26 ? `${text.slice(0, 26)}…` : text;

  return (
    <li className="relative">
      <button
        type="button"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        aria-label={`Accomplishment: ${text}`}
        className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border-2 border-ink px-4 py-1.5 font-display text-xs font-bold shadow-[3px_3px_0_#1f2d2d] transition hover:-translate-y-0.5 ${bg}`}
      >
        <span aria-hidden="true">🏅</span>
        <span>{short}</span>
      </button>
      {open && (
        <div
          role="tooltip"
          className="absolute bottom-full left-1/2 z-30 mb-2 w-60 -translate-x-1/2 rounded-xl border-2 border-ink bg-white p-3 text-xs font-sans shadow-[4px_4px_0_#117a7a]"
        >
          {text}
        </div>
      )}
    </li>
  );
}

export default function ProfileView({ p }) {
  const pal = PALETTES[p.accent] || PALETTES.coral;
  const name = p.display_name || p.username || "?";

  return (
    <article className="overflow-hidden rounded-2xl border-2 border-ink bg-cream shadow-[6px_6px_0_#117a7a]">
      {/* Locker top banner */}
      <div
        className="relative h-40 border-b-2 border-ink bg-cover bg-center sm:h-52"
        style={{
          backgroundColor: pal.main,
          backgroundImage: p.banner_url ? `url(${p.banner_url})` : undefined,
        }}
      >
        <span className="absolute right-4 top-3 rounded-md border-2 border-ink bg-cream/95 px-2.5 py-0.5 font-display text-[11px] font-bold">
          Maker Locker
        </span>
      </div>

      <div className="px-6 pb-8">
        <div
          className="-mt-12 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-cream font-display text-3xl font-bold shadow-[3px_3px_0_#1f2d2d]"
          style={{ backgroundColor: pal.main, color: pal.onMain }}
        >
          {p.logo_url ? (
            <img
              src={p.logo_url}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            name[0].toUpperCase()
          )}
        </div>

        <h1 className="mt-3 font-display text-2xl font-bold sm:text-3xl">
          {name}
        </h1>
        <p className="text-sm font-bold text-ink/70">@{p.username}</p>
        {p.bio && (
          <p className="mt-3 whitespace-pre-line leading-relaxed">{p.bio}</p>
        )}

        {p.categories?.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {p.categories.map((c) => (
              <li
                key={c}
                className="rounded-full border-2 border-ink px-3 py-1 font-display text-xs font-bold"
                style={{ backgroundColor: pal.main, color: pal.onMain }}
              >
                {c}
              </li>
            ))}
          </ul>
        )}

        {p.links?.length > 0 && (
          <Section title="Find me here">
            <ul className="mt-2.5 flex flex-wrap gap-2.5">
              {p.links.map((l, i) => (
                <li key={i}>
                  <a
                    href={l.url}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="ii-btn inline-flex items-center rounded-full border-2 border-ink bg-white px-4 py-1.5 font-display text-sm font-bold shadow-[3px_3px_0_#1f2d2d]"
                  >
                    {l.label || l.url} ↗
                  </a>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {p.accomplishments?.length > 0 && (
          <Section title="Merit badges & accomplishments">
            <ul className="mt-3 flex flex-wrap gap-2.5">
              {p.accomplishments.map((a, i) => (
                <MeritBadge key={i} text={a} index={i} />
              ))}
            </ul>
          </Section>
        )}

        {p.certs?.length > 0 && (
          <Section title="Certifications">
            <ul className="mt-2.5 flex flex-wrap gap-2">
              {p.certs.map((c, i) => (
                <li
                  key={i}
                  className="rounded-xl border-2 border-ink bg-white px-3.5 py-1.5 text-sm font-bold shadow-[2px_2px_0_#117a7a]"
                >
                  ✓ {c}
                </li>
              ))}
            </ul>
          </Section>
        )}
      </div>
    </article>
  );
}
