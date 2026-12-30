import { useRef } from "react";
import { PALETTES } from "../lib/options";
import { BadgeGrid, StickerArt } from "./badges";

const BADGE_BG = ["bg-sun", "bg-mint", "bg-coral/30", "bg-white"];

function Section({ title, children }) {
  return (
    <section className="mt-7">
      <h2 className="font-display text-lg font-bold text-teal">{title}</h2>
      {children}
    </section>
  );
}

function AccomplishmentPill({ text, index }) {
  const bg = BADGE_BG[index % BADGE_BG.length];
  return (
    <li>
      <span
        className={`inline-flex max-w-xs items-start gap-2 rounded-2xl border-2 border-ink px-4 py-2 text-left font-display text-xs font-bold leading-snug shadow-[3px_3px_0_#1f2d2d] ${bg}`}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          className="mt-0.5 shrink-0"
          aria-hidden="true"
        >
          <path
            d="M8 1.5L9.8 5.6L14.2 6.2L11 9.2L11.8 13.6L8 11.4L4.2 13.6L5 9.2L1.8 6.2L6.2 5.6Z"
            fill="#fff6e8"
            stroke="#1f2d2d"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
        <span className="break-words">{text}</span>
      </span>
    </li>
  );
}

export default function ProfileView({
  publicBadgesOnly = true,
  p,
  badges = null,
  editableStickers = false,
  onChangeStickers = null,
}) {
  const pal = PALETTES[p.accent] || PALETTES.coral;
  const name = p.display_name || p.username || "?";
  const bannerRef = useRef(null);
  const stickers = Array.isArray(p.stickers) ? p.stickers : [];

  function startDragSticker(e, idx) {
    if (!editableStickers || !onChangeStickers || !bannerRef.current) return;
    e.preventDefault();
    const rect = bannerRef.current.getBoundingClientRect();
    function onMove(ev) {
      const cx = ev.clientX ?? ev.touches?.[0]?.clientX;
      const cy = ev.clientY ?? ev.touches?.[0]?.clientY;
      if (cx == null || cy == null) return;
      const nx = Math.max(6, Math.min(94, ((cx - rect.left) / rect.width) * 100));
      const ny = Math.max(12, Math.min(88, ((cy - rect.top) / rect.height) * 100));
      onChangeStickers(
        stickers.map((s, i) =>
          i === idx
            ? { ...s, x: Math.round(nx * 10) / 10, y: Math.round(ny * 10) / 10 }
            : s,
        ),
      );
    }
    function onUp() {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    }
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }

  function nudgeSticker(e, idx) {
    if (!editableStickers || !onChangeStickers) return;
    const step = 4;
    let dx = 0;
    let dy = 0;
    if (e.key === "ArrowLeft") dx = -step;
    else if (e.key === "ArrowRight") dx = step;
    else if (e.key === "ArrowUp") dy = -step;
    else if (e.key === "ArrowDown") dy = step;
    else if (e.key === "Backspace" || e.key === "Delete") {
      e.preventDefault();
      onChangeStickers(stickers.filter((_, i) => i !== idx));
      return;
    } else return;
    e.preventDefault();
    onChangeStickers(
      stickers.map((s, i) =>
        i === idx
          ? {
              ...s,
              x: Math.max(6, Math.min(94, s.x + dx)),
              y: Math.max(12, Math.min(88, s.y + dy)),
            }
          : s,
      ),
    );
  }

  return (
    <article className="overflow-hidden rounded-2xl border-2 border-ink bg-cream shadow-[6px_6px_0_#117a7a]">
      {/* Locker top banner */}
      <div
        ref={bannerRef}
        className="relative z-0 h-44 overflow-hidden border-b-2 border-ink bg-cover bg-center sm:h-52"
        style={{
          backgroundColor: pal.main,
          backgroundImage: p.banner_url ? `url(${p.banner_url})` : undefined,
        }}
      >
        <span className="pointer-events-none absolute right-4 top-3 z-10 rounded-md border-2 border-ink bg-cream/95 px-2.5 py-0.5 font-display text-[11px] font-bold">
          Maker Locker
        </span>

        {/* Placed stickers on banner */}
        {stickers.map((st, idx) => (
          <div
            key={`${st.id}-${idx}`}
            tabIndex={editableStickers ? 0 : undefined}
            role={editableStickers ? "button" : undefined}
            aria-label={
              editableStickers
                ? `${st.id} sticker. Use arrow keys to move or Backspace to remove.`
                : undefined
            }
            onPointerDown={(e) => startDragSticker(e, idx)}
            onKeyDown={(e) => nudgeSticker(e, idx)}
            style={{
              left: `${st.x}%`,
              top: `${st.y}%`,
              transform: `translate(-50%, -50%) rotate(${st.rot || 0}deg)`,
            }}
            className={`group absolute z-10 select-none ${
              editableStickers ? "cursor-grab touch-none active:cursor-grabbing" : "pointer-events-none"
            }`}
          >
            <StickerArt id={st.id} size={58} />
            {editableStickers && onChangeStickers && (
              <button
                type="button"
                aria-label={`Remove ${st.id} sticker`}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onChangeStickers(stickers.filter((_, i) => i !== idx));
                }}
                className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-ink bg-coral font-display text-xs font-bold text-ink opacity-90 shadow-[2px_2px_0_#1f2d2d] hover:opacity-100"
              >
                ×
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Body with avatar cleanly overlapping banner in front (relative z-10) */}
      <div className="relative z-10 px-5 pb-8 sm:px-6">
        <div
          className="relative z-20 -mt-12 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-cream ring-2 ring-ink font-display text-3xl font-bold shadow-[4px_4px_0_#1f2d2d]"
          style={{ backgroundColor: pal.main, color: pal.onMain }}
        >
          {p.logo_url ? (
            <img
              src={p.logo_url}
              alt={`${name}'s logo`}
              className="h-full w-full object-cover"
            />
          ) : (
            name[0].toUpperCase()
          )}
        </div>

        <h1 className="mt-4 font-display text-2xl font-bold sm:text-3xl">
          {name}
        </h1>
        {p.username && (
          <p className="font-display text-sm font-bold text-ink/70">
            @{p.username}
          </p>
        )}

        {p.bio && (
          <p className="mt-4 max-w-2xl whitespace-pre-line leading-relaxed">
            {p.bio}
          </p>
        )}

        {p.categories?.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2">
            {p.categories.map((c) => (
              <li
                key={c}
                className="rounded-full border-2 border-ink px-3.5 py-1 font-display text-xs font-bold"
                style={{ backgroundColor: pal.main, color: pal.onMain }}
              >
                {c}
              </li>
            ))}
          </ul>
        )}

        {p.links?.length > 0 && (
          <Section title="Find me here">
            <ul className="mt-2.5 flex flex-wrap gap-3">
              {p.links.map((l, i) => (
                <li key={i}>
                  <a
                    href={l.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="ii-btn inline-flex items-center rounded-full border-2 border-ink bg-white px-4 py-2 font-display text-sm font-bold shadow-[3px_3px_0_#1f2d2d]"
                  >
                    {l.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {badges && (!publicBadgesOnly || badges.length > 0) && (
          <Section title="Maker badges">
            <div className="mt-3">
              <BadgeGrid badges={badges} size={116} publicOnly={publicBadgesOnly} />
            </div>
          </Section>
        )}

        {p.accomplishments?.length > 0 && (
          <Section title="Accomplishments">
            <ul className="mt-3 flex flex-wrap gap-3">
              {p.accomplishments.map((a, i) => (
                <AccomplishmentPill key={i} text={a} index={i} />
              ))}
            </ul>
          </Section>
        )}

        {p.certs?.length > 0 && (
          <Section title="Certifications">
            <ul className="mt-2.5 space-y-1.5 text-sm">
              {p.certs.map((c, i) => (
                <li
                  key={i}
                  className="inline-block max-w-full break-words rounded-lg border-2 border-ink/25 bg-white/80 px-3 py-1.5 font-bold"
                >
                  {c}
                </li>
              ))}
            </ul>
          </Section>
        )}
      </div>
    </article>
  );
}
