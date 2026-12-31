import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { CATEGORIES, inputClass } from "../lib/options";
import SiteNav from "../components/SiteNav";
import PageSkeleton from "../components/PageSkeleton";
import PalettePicker from "../components/PalettePicker";
import ImageUpload from "../components/ImageUpload";
import ProfileView from "../components/ProfileView";
import { StickerArt, STICKER_CATALOG } from "../components/badges";

function formatLink(label, url) {
  let u = url.trim();
  if (!u) return null;
  if (!/^https?:\/\//i.test(u)) u = `https://${u}`;
  const cleanLabel = (label.trim() || u.replace(/^https?:\/\//i, "")).slice(
    0,
    40,
  );
  return { label: cleanLabel, url: u };
}

function StringList({
  label,
  items,
  setItems,
  max,
  placeholder,
  draft,
  setDraft,
}) {
  function add() {
    const t = draft.trim();
    if (!t || items.length >= max) return;
    setItems([...items, t]);
    setDraft("");
  }
  return (
    <div className="mt-6">
      <h3 className="font-display font-bold">{label}</h3>
      <ul className="mt-2 space-y-1.5">
        {items.map((it, i) => (
          <li
            key={i}
            className="flex items-center justify-between gap-2 rounded-lg border border-ink/30 bg-white px-3 py-1.5"
          >
            <span className="break-words">{it}</span>
            <button
              type="button"
              className="min-h-[44px] shrink-0 px-2 text-sm font-bold underline"
              onClick={() => setItems(items.filter((_, j) => j !== i))}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <input
          className={inputClass}
          maxLength={200}
          value={draft}
          placeholder={placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          aria-label={label}
        />
        <button
          type="button"
          onClick={add}
          className="ii-btn min-h-[44px] shrink-0 rounded-full border-2 border-ink bg-white px-5 font-display text-sm font-bold shadow-[3px_3px_0_#1f2d2d]"
        >
          Add
        </button>
      </div>
    </div>
  );
}

function LinkList({
  links,
  setLinks,
  draftLabel,
  setDraftLabel,
  draftUrl,
  setDraftUrl,
}) {
  function add() {
    if (links.length >= 10) return;
    const item = formatLink(draftLabel, draftUrl);
    if (!item) return;
    setLinks([...links, item]);
    setDraftLabel("");
    setDraftUrl("");
  }
  return (
    <div className="mt-6">
      <h3 className="font-display font-bold">
        Links (website, Instagram, shop...)
      </h3>
      <ul className="mt-2 space-y-1.5">
        {links.map((l, i) => (
          <li
            key={i}
            className="flex items-center justify-between gap-2 rounded-lg border border-ink/30 bg-white px-3 py-1.5"
          >
            <span className="min-w-0 truncate">
              {l.label}{" "}
              <span className="text-sm text-ink/60">{l.url}</span>
            </span>
            <button
              type="button"
              className="min-h-[44px] shrink-0 px-2 text-sm font-bold underline"
              onClick={() => setLinks(links.filter((_, j) => j !== i))}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <input
          className={`${inputClass} sm:w-36`}
          maxLength={40}
          value={draftLabel}
          placeholder="Label"
          onChange={(e) => setDraftLabel(e.target.value)}
          aria-label="Link label"
        />
        <input
          className={inputClass}
          maxLength={300}
          value={draftUrl}
          placeholder="https://..."
          onChange={(e) => setDraftUrl(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          aria-label="Link address"
        />
        <button
          type="button"
          onClick={add}
          className="ii-btn min-h-[44px] shrink-0 rounded-full border-2 border-ink bg-white px-5 font-display text-sm font-bold shadow-[3px_3px_0_#1f2d2d]"
        >
          Add
        </button>
      </div>
    </div>
  );
}

export default function EditProfile() {
  const [p, setP] = useState(null);
  const [badges, setBadges] = useState([]);
  const [msg, setMsg] = useState("");
  const [draftLinkLabel, setDraftLinkLabel] = useState("");
  const [draftLinkUrl, setDraftLinkUrl] = useState("");
  const [draftAcc, setDraftAcc] = useState("");
  const [draftCert, setDraftCert] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      api("/profile/me"),
      api("/profile/me/badges").catch(() => ({ badges: [] })),
    ])
      .then(([prof, b]) => {
        setP({ ...prof, stickers: prof.stickers || [] });
        setBadges(b.badges || []);
      })
      .catch(() => navigate("/login"));
  }, [navigate]);

  if (!p) return <PageSkeleton variant="form" label="Loading your profile editor..." />;

  const earnedSet = new Set(badges.filter((b) => b.earned).map((b) => b.id));
  const badgeHow = Object.fromEntries(badges.map((b) => [b.id, b.how]));
  const stickers = p.stickers || [];

  const set = (key) => (val) => setP((prev) => ({ ...prev, [key]: val }));

  function toggle(cat) {
    const has = p.categories.includes(cat);
    if (!has && p.categories.length >= 6) return;
    set("categories")(
      has ? p.categories.filter((c) => c !== cat) : [...p.categories, cat],
    );
  }

  function addSticker(id) {
    if (stickers.length >= 8) {
      setMsg("You can place up to 8 stickers on your banner.");
      return;
    }
    const idx = stickers.length;
    const x = 18 + ((idx * 17) % 66);
    const y = 30 + ((idx * 23) % 44);
    const rot = [-8, 6, -5, 9, -7, 4, -9, 7][idx % 8];
    set("stickers")([...stickers, { id, x, y, rot }]);
    setMsg("");
  }

  async function save() {
    setMsg("Saving...");
    let nextLinks = p.links;
    if (draftLinkUrl.trim() && nextLinks.length < 10) {
      const added = formatLink(draftLinkLabel, draftLinkUrl);
      if (added) {
        nextLinks = [...nextLinks, added];
        setDraftLinkLabel("");
        setDraftLinkUrl("");
      }
    }
    let nextAcc = p.accomplishments;
    if (draftAcc.trim() && nextAcc.length < 20) {
      nextAcc = [...nextAcc, draftAcc.trim()];
      setDraftAcc("");
    }
    let nextCert = p.certs;
    if (draftCert.trim() && nextCert.length < 20) {
      nextCert = [...nextCert, draftCert.trim()];
      setDraftCert("");
    }
    try {
      const saved = await api("/profile/me", {
        method: "PUT",
        body: {
          display_name: p.display_name,
          bio: p.bio,
          accent: p.accent,
          categories: p.categories,
          links: nextLinks,
          accomplishments: nextAcc,
          certs: nextCert,
          stickers,
        },
      });
      setP({ ...saved, stickers: saved.stickers || [] });
      setMsg("Saved!");
    } catch (e) {
      setMsg(e.message);
    }
  }

  return (
    <div>
      <SiteNav />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-2xl font-bold text-teal sm:text-3xl">
            Edit your page
          </h1>
          <div className="flex flex-wrap gap-3 font-display text-sm font-bold">
            <Link
              to="/dashboard"
              className="inline-flex min-h-[44px] items-center px-2 underline"
            >
              Dashboard
            </Link>
            <Link
              to={`/u/${p.username}`}
              className="ii-btn inline-flex min-h-[44px] items-center rounded-full border-2 border-ink bg-white px-4 py-1.5 shadow-[3px_3px_0_#1f2d2d]"
            >
              View public page &rarr;
            </Link>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border-2 border-ink bg-cream p-5 shadow-[6px_6px_0_#117a7a] sm:p-6">
            <label className="block font-display font-bold">
              <span className="flex items-baseline justify-between">
                <span>Display name</span>
                <span className="text-xs font-bold text-ink/70">{(p.display_name || "").length}/50</span>
              </span>
              <input
                className={`${inputClass} mt-1`}
                maxLength={50}
                value={p.display_name}
                onChange={(e) => set("display_name")(e.target.value)}
              />
            </label>

            <label className="mt-4 block font-display font-bold">
              <span className="flex items-baseline justify-between">
                <span>Bio</span>
                <span className="text-xs font-bold text-ink/70">{(p.bio || "").length}/500</span>
              </span>
              <textarea
                className={`${inputClass} mt-1`}
                rows={4}
                maxLength={500}
                value={p.bio}
                onChange={(e) => set("bio")(e.target.value)}
              />
            </label>

            <div className="mt-5">
              <p className="mb-2 font-display font-bold">Color</p>
              <PalettePicker value={p.accent} onChange={set("accent")} />
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <ImageUpload
                kind="banner"
                label="Upload banner"
                onDone={(u) => setP({ ...u, stickers: p.stickers || [] })}
              />
              <ImageUpload
                kind="logo"
                label="Upload logo"
                onDone={(u) => setP({ ...u, stickers: p.stickers || [] })}
              />
            </div>
            <p className="mt-2 text-xs text-ink/70">
              PNG, JPG, or WebP, up to 2 MB.
            </p>

            {/* Interactive Maker Desk Sticker Tray */}
            <div className="mt-6 rounded-2xl border-2 border-ink bg-white/85 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-sm font-bold text-teal">
                  Maker Desk Sticker Tray ({stickers.length}/8)
                </h2>
                {stickers.length > 0 && (
                  <button
                    type="button"
                    onClick={() => set("stickers")([])}
                    className="min-h-[36px] text-xs font-bold underline"
                  >
                    Clear banner
                  </button>
                )}
              </div>
              <div className="mt-3 grid grid-cols-4 gap-2.5 sm:grid-cols-4">
                {STICKER_CATALOG.map((item) => {
                  const unlocked = item.always || earnedSet.has(item.badge);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => addSticker(item.id)}
                      title={
                        unlocked
                          ? `Stick ${item.label} onto your banner`
                          : badgeHow[item.badge] || "Earn this badge to unlock"
                      }
                      className={`flex min-h-[76px] flex-col items-center justify-center rounded-xl border-2 border-ink p-2 text-center ${
                        unlocked
                          ? "ii-sticker-peel cursor-pointer bg-cream shadow-[3px_3px_0_#1f2d2d]"
                          : "cursor-not-allowed bg-cream/40 opacity-50 grayscale"
                      }`}
                    >
                      <StickerArt id={item.id} size={42} />
                      <span className="mt-1 font-display text-[10px] font-bold leading-tight">
                        {unlocked ? item.label : "Locked"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="mt-6 font-display font-bold">What you build</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={p.categories.includes(c)}
                  onClick={() => toggle(c)}
                  className={`min-h-[44px] rounded-full border-2 border-ink px-3.5 py-1.5 text-sm font-bold ${
                    p.categories.includes(c) ? "bg-coral" : "bg-white"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <LinkList
              links={p.links}
              setLinks={set("links")}
              draftLabel={draftLinkLabel}
              setDraftLabel={setDraftLinkLabel}
              draftUrl={draftLinkUrl}
              setDraftUrl={setDraftLinkUrl}
            />
            <StringList
              label="Accomplishments"
              items={p.accomplishments}
              setItems={set("accomplishments")}
              max={20}
              placeholder="Published 10 issues of my zine"
              draft={draftAcc}
              setDraft={setDraftAcc}
            />
            <StringList
              label="Certifications"
              items={p.certs}
              setItems={set("certs")}
              max={20}
              placeholder="Python for Everybody, Coursera"
              draft={draftCert}
              setDraft={setDraftCert}
            />

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                onClick={save}
                className="ii-btn min-h-[44px] rounded-full border-2 border-ink bg-coral px-8 py-3 font-display font-bold shadow-[3px_3px_0_#1f2d2d]"
              >
                Save
              </button>
              {msg && (
                <p role="status" className="font-bold">
                  {msg}
                </p>
              )}
            </div>
          </div>

          <div>
            <p className="mb-2 font-display font-bold">Live preview</p>
            <ProfileView
              p={p}
              badges={badges}
              editableStickers={true}
              onChangeStickers={set("stickers")}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
