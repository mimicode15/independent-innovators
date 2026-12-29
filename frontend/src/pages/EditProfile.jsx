import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { CATEGORIES, inputClass } from "../lib/options";
import PalettePicker from "../components/PalettePicker";
import ImageUpload from "../components/ImageUpload";
import ProfileView from "../components/ProfileView";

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
      <ul className="mt-2 space-y-1">
        {items.map((it, i) => (
          <li
            key={i}
            className="flex items-center justify-between gap-2 rounded-lg border border-ink/30 bg-white px-3 py-1"
          >
            <span>{it}</span>
            <button
              type="button"
              className="text-sm font-bold underline"
              onClick={() => setItems(items.filter((_, j) => j !== i))}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex gap-2">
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
          className="rounded-full border-2 border-ink bg-white px-4 font-bold"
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
      <ul className="mt-2 space-y-1">
        {links.map((l, i) => (
          <li
            key={i}
            className="flex items-center justify-between gap-2 rounded-lg border border-ink/30 bg-white px-3 py-1"
          >
            <span className="truncate">
              {l.label} <span className="text-sm text-ink/60">{l.url}</span>
            </span>
            <button
              type="button"
              className="text-sm font-bold underline"
              onClick={() => setLinks(links.filter((_, j) => j !== i))}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_2fr_auto]">
        <input
          className={inputClass}
          maxLength={40}
          placeholder="Label"
          value={draftLabel}
          onChange={(e) => setDraftLabel(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          aria-label="Link label"
        />
        <input
          className={inputClass}
          maxLength={300}
          placeholder="https://..."
          value={draftUrl}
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
          className="rounded-full border-2 border-ink bg-white px-4 font-bold"
        >
          Add
        </button>
      </div>
    </div>
  );
}

export default function EditProfile() {
  const navigate = useNavigate();
  const [p, setP] = useState(null);
  const [msg, setMsg] = useState("");
  const [draftLinkLabel, setDraftLinkLabel] = useState("");
  const [draftLinkUrl, setDraftLinkUrl] = useState("");
  const [draftAcc, setDraftAcc] = useState("");
  const [draftCert, setDraftCert] = useState("");

  useEffect(() => {
    api("/profile/me")
      .then(setP)
      .catch(() => navigate("/login"));
  }, [navigate]);

  if (!p) return null;
  const set = (k) => (v) => setP({ ...p, [k]: v });
  const toggle = (c) =>
    set("categories")(
      p.categories.includes(c)
        ? p.categories.filter((x) => x !== c)
        : p.categories.length < 6
          ? [...p.categories, c]
          : p.categories,
    );
  const images = (fresh) =>
    setP({ ...p, banner_url: fresh.banner_url, logo_url: fresh.logo_url });

  async function save() {
    setMsg("");
    try {
      const pendingLink =
        p.links.length < 10 ? formatLink(draftLinkLabel, draftLinkUrl) : null;
      const nextLinks = pendingLink ? [...p.links, pendingLink] : p.links;
      const nextAcc =
        draftAcc.trim() && p.accomplishments.length < 20
          ? [...p.accomplishments, draftAcc.trim()]
          : p.accomplishments;
      const nextCerts =
        draftCert.trim() && p.certs.length < 20
          ? [...p.certs, draftCert.trim()]
          : p.certs;

      const saved = await api("/profile/me", {
        method: "PUT",
        body: {
          display_name: p.display_name,
          bio: p.bio,
          accent: p.accent,
          categories: p.categories,
          links: nextLinks,
          accomplishments: nextAcc,
          certs: nextCerts,
        },
      });
      setP(saved);
      if (pendingLink) {
        setDraftLinkLabel("");
        setDraftLinkUrl("");
      }
      if (draftAcc.trim()) setDraftAcc("");
      if (draftCert.trim()) setDraftCert("");
      setMsg("Saved!");
    } catch (err) {
      setMsg(err.message);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <Link to="/dashboard" className="font-display font-bold text-teal">
        &larr; Dashboard
      </Link>
      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <div className="rounded-2xl border-2 border-ink bg-cream p-6 shadow-[6px_6px_0_#117a7a]">
          <h1 className="font-display text-2xl font-bold text-teal">
            Edit your page
          </h1>

          <label className="mt-4 block font-bold" htmlFor="dn">
            Display name
          </label>
          <input
            id="dn"
            className={`${inputClass} mt-1`}
            maxLength={50}
            value={p.display_name}
            onChange={(e) => set("display_name")(e.target.value)}
          />

          <label className="mt-4 block font-bold" htmlFor="bio">
            Bio
          </label>
          <textarea
            id="bio"
            rows={4}
            className={`${inputClass} mt-1`}
            maxLength={500}
            value={p.bio}
            onChange={(e) => set("bio")(e.target.value)}
          />

          <p className="mt-4 font-bold">Color</p>
          <div className="mt-2">
            <PalettePicker value={p.accent} onChange={set("accent")} />
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <ImageUpload kind="banner" label="Upload banner" onDone={images} />
            <ImageUpload kind="logo" label="Upload logo" onDone={images} />
          </div>
          <p className="mt-2 text-sm">PNG, JPG, or WebP, up to 2 MB.</p>

          <p className="mt-5 font-bold">What you build</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={p.categories.includes(c)}
                onClick={() => toggle(c)}
                className={`rounded-full border-2 border-ink px-3 py-1 text-sm font-bold ${p.categories.includes(c) ? "bg-coral" : "bg-white"}`}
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

          <div className="mt-8 flex items-center gap-4">
            <button
              onClick={save}
              className="rounded-full border-2 border-ink bg-coral px-8 py-3 font-display font-bold shadow-[3px_3px_0_#1f2d2d]"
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
          <ProfileView p={p} />
        </div>
      </div>
    </main>
  );
}
