import { PALETTES } from "../lib/options";

function Section({ title, children }) {
  return (
    <section className="mt-6">
      <h2 className="font-display text-lg font-bold text-teal">{title}</h2>
      {children}
    </section>
  );
}

export default function ProfileView({ p }) {
  const pal = PALETTES[p.accent] || PALETTES.coral;
  const name = p.display_name || p.username || "?";
  return (
    <article className="overflow-hidden rounded-2xl border-2 border-ink bg-cream shadow-[6px_6px_0_#117a7a]">
      <div
        className="h-36 bg-cover bg-center sm:h-48"
        style={{
          backgroundColor: pal.main,
          backgroundImage: p.banner_url ? `url(${p.banner_url})` : undefined,
        }}
      />
      <div className="px-6 pb-8">
        <div
          className="-mt-12 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-cream font-display text-3xl font-bold"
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
        <h1 className="mt-3 font-display text-2xl font-bold">{name}</h1>
        <p className="text-sm text-ink/70">@{p.username}</p>
        {p.bio && <p className="mt-3 whitespace-pre-line">{p.bio}</p>}

        {p.categories?.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {p.categories.map((c) => (
              <li
                key={c}
                className="rounded-full border-2 border-ink px-3 py-1 text-sm"
                style={{ backgroundColor: pal.main, color: pal.onMain }}
              >
                {c}
              </li>
            ))}
          </ul>
        )}

        {p.links?.length > 0 && (
          <Section title="Find me here">
            <ul className="mt-2 flex flex-wrap gap-2">
              {p.links.map((l, i) => (
                <li key={i}>
                  <a
                    href={l.url}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="inline-block rounded-full border-2 border-ink bg-white px-4 py-1 font-bold shadow-[2px_2px_0_#1f2d2d]"
                  >
                    {l.label || l.url}
                  </a>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {p.accomplishments?.length > 0 && (
          <Section title="Accomplishments">
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {p.accomplishments.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </Section>
        )}

        {p.certs?.length > 0 && (
          <Section title="Certifications">
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {p.certs.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </Section>
        )}
      </div>
    </article>
  );
}
