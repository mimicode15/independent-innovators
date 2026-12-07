import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../lib/api";
import { CATEGORIES, LOOKING_FOR, inputClass } from "../lib/options";
import SiteNav from "../components/SiteNav";

const EMPTY = {
  name: "",
  short_description: "",
  category: "",
  logo_url: "",
  website_url: "",
  instagram_url: "",
  signup_url: "",
  looking_for: [],
};

function fixUrl(v) {
  v = v.trim();
  if (!v) return null;
  return /^https?:\/\//i.test(v) ? v : `https://${v}`;
}

function fixInsta(v) {
  v = v.trim();
  if (!v) return null;
  if (/^https?:\/\//i.test(v)) return v;
  return `https://instagram.com/${v.replace(/^@/, "").replace(/^(www\.)?instagram\.com\//i, "")}`;
}

export default function ProjectForm() {
  const { slug } = useParams();
  const editing = Boolean(slug);
  const navigate = useNavigate();
  const [f, setF] = useState(EMPTY);
  const [otherLinks, setOtherLinks] = useState([]);
  const [ready, setReady] = useState(!editing);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    api("/auth/me")
      .then(() => (editing ? api(`/projects/${slug}`) : null))
      .then((p) => {
        if (!p) return;
        if (!p.is_owner) return navigate(`/projects/${slug}`);
        setF({
          name: p.name,
          short_description: p.short_description,
          category: p.category,
          logo_url: p.logo_url,
          website_url: p.website_url || "",
          instagram_url: p.instagram_url || "",
          signup_url: p.signup_url || "",
          looking_for: p.looking_for,
        });
        setOtherLinks(p.other_links);
        setReady(true);
      })
      .catch(() => navigate("/login"));
  }, [editing, slug, navigate]);

  const toggle = (x) =>
    setF({
      ...f,
      looking_for: f.looking_for.includes(x)
        ? f.looking_for.filter((y) => y !== x)
        : [...f.looking_for, x].slice(0, 6),
    });

  async function pickLogo(e) {
    const file = e.target.files[0];
    if (!file) return;
    setError("");
    if (file.size > 2 * 1024 * 1024) return setError("Logo must be under 2 MB");
    try {
      const body = new FormData();
      body.append("file", file);
      const { url } = await api("/uploads", { method: "POST", body });
      setF({ ...f, logo_url: url });
    } catch (err) {
      setError(err.message);
    }
    e.target.value = "";
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (!f.logo_url) return setError("Please upload a logo");
    if (!f.category) return setError("Please pick a category");
    if (!f.website_url.trim() && !f.instagram_url.trim())
      return setError("Add a website or an Instagram link");
    setBusy(true);
    try {
      const body = {
        name: f.name.trim(),
        short_description: f.short_description.trim(),
        category: f.category,
        logo_url: f.logo_url,
        website_url: fixUrl(f.website_url),
        instagram_url: fixInsta(f.instagram_url),
        signup_url: fixUrl(f.signup_url),
        other_links: otherLinks,
        looking_for: f.looking_for,
      };
      const res = await api(editing ? `/projects/${slug}` : "/projects", {
        method: editing ? "PUT" : "POST",
        body,
      });
      navigate(`/projects/${res.slug}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  if (!ready) return null;
  return (
    <div>
      <SiteNav />
      <main className="mx-auto max-w-2xl px-6 pb-16">
        <Link
          to={editing ? `/projects/${slug}` : "/projects"}
          className="font-display font-bold text-teal"
        >
          &larr; Back
        </Link>
        <form
          onSubmit={submit}
          className="mt-4 space-y-5 rounded-2xl border-2 border-ink bg-cream p-8 shadow-[6px_6px_0_#117a7a]"
        >
          <h1 className="font-display text-2xl font-bold text-teal">
            {editing ? "Edit project" : "Add your project"}
          </h1>

          <div>
            <label className="font-bold" htmlFor="name">
              Project name
            </label>
            <input
              id="name"
              className={`${inputClass} mt-1`}
              maxLength={80}
              value={f.name}
              onChange={set("name")}
              required
            />
          </div>

          <div>
            <label className="font-bold" htmlFor="desc">
              Short description ({f.short_description.length}/280)
            </label>
            <textarea
              id="desc"
              rows={3}
              className={`${inputClass} mt-1`}
              maxLength={280}
              minLength={10}
              value={f.short_description}
              onChange={set("short_description")}
              required
              placeholder="A teen poetry zine, published monthly. Looking for an editor."
            />
          </div>

          <div>
            <label className="font-bold" htmlFor="cat">
              Category
            </label>
            <select
              id="cat"
              className={`${inputClass} mt-1`}
              value={f.category}
              onChange={set("category")}
              required
            >
              <option value="">Choose one</option>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <p className="font-bold">Logo</p>
            <div className="mt-2 flex items-center gap-4">
              {f.logo_url && (
                <img
                  src={f.logo_url}
                  alt="Your logo"
                  className="h-16 w-16 rounded-xl border-2 border-ink object-cover"
                />
              )}
              <label className="cursor-pointer rounded-full border-2 border-ink bg-white px-4 py-2 font-display text-sm font-bold shadow-[2px_2px_0_#1f2d2d]">
                {f.logo_url ? "Change logo" : "Upload logo"}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={pickLogo}
                  className="sr-only"
                />
              </label>
            </div>
            <p className="mt-1 text-sm">PNG, JPG, or WebP, up to 2 MB.</p>
          </div>

          <fieldset className="space-y-3">
            <legend className="font-bold">
              Links (add at least a website or Instagram)
            </legend>
            <input
              className={inputClass}
              placeholder="Website, e.g. myzine.com"
              value={f.website_url}
              onChange={set("website_url")}
              aria-label="Website"
            />
            <input
              className={inputClass}
              placeholder="Instagram, e.g. @myzine"
              value={f.instagram_url}
              onChange={set("instagram_url")}
              aria-label="Instagram"
            />
            <input
              className={inputClass}
              placeholder="Sign-up form link (optional)"
              value={f.signup_url}
              onChange={set("signup_url")}
              aria-label="Sign-up form link"
            />
          </fieldset>

          <div>
            <p className="font-bold">What are you looking for?</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {LOOKING_FOR.map((x) => (
                <button
                  key={x}
                  type="button"
                  aria-pressed={f.looking_for.includes(x)}
                  onClick={() => toggle(x)}
                  className={`rounded-full border-2 border-ink px-4 py-1 text-sm font-bold ${f.looking_for.includes(x) ? "bg-coral" : "bg-white"}`}
                >
                  {x}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p role="alert" className="font-bold text-red-700">
              {error}
            </p>
          )}
          <button
            disabled={busy}
            className="rounded-full border-2 border-ink bg-coral px-8 py-3 font-display font-bold shadow-[3px_3px_0_#1f2d2d] disabled:opacity-60"
          >
            {busy ? "Saving..." : editing ? "Save changes" : "Publish project"}
          </button>
        </form>
      </main>
    </div>
  );
}
