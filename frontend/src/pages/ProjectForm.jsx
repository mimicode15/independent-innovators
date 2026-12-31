import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../lib/api";
import { CATEGORIES, LOOKING_FOR, inputClass } from "../lib/options";
import SiteNav from "../components/SiteNav";
import PageSkeleton from "../components/PageSkeleton";
import FieldError from "../components/FieldError";
import { fieldBorder, isWebUrl } from "../lib/validation";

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

function validateProject(f) {
  const errs = {};
  const name = f.name.trim();
  const desc = f.short_description.trim();
  if (name.length < 2) {
    errs.name = "Project name must be at least 2 characters.";
  } else if (name.length > 80) {
    errs.name = "Project name must be 80 characters or fewer.";
  }
  if (desc.length < 10) {
    errs.short_description = "Short description must be at least 10 characters.";
  } else if (desc.length > 280) {
    errs.short_description = "Short description must be 280 characters or fewer.";
  }
  if (!f.category) {
    errs.category = "Please choose a category.";
  }
  if (!f.logo_url) {
    errs.logo_url = "Please upload a logo image.";
  }
  const web = fixUrl(f.website_url);
  const ig = fixInsta(f.instagram_url);
  const signup = fixUrl(f.signup_url);
  if (!web && !ig) {
    errs.links = "Add at least a website or an Instagram link.";
  } else {
    if (web && (!isWebUrl(web) || web.length > 300)) {
      errs.website_url = "Enter a valid website address (e.g. myzine.com).";
    }
    if (ig && (!/^https?:\/\/(www\.)?instagram\.com\/.+/i.test(ig) || ig.length > 300)) {
      errs.instagram_url = "Enter a valid Instagram handle or link.";
    }
  }
  if (signup && (!isWebUrl(signup) || signup.length > 300)) {
    errs.signup_url = "Enter a valid sign-up link (e.g. forms.gle/...).";
  }
  return errs;
}

export default function ProjectForm() {
  const { slug } = useParams();
  const editing = Boolean(slug);
  const navigate = useNavigate();
  const [f, setF] = useState(EMPTY);
  const [otherLinks, setOtherLinks] = useState([]);
  const [ready, setReady] = useState(!editing);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => {
    const val = e.target.value;
    setF((prev) => ({ ...prev, [k]: val }));
    setError("");
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[k];
      if (k === "website_url" || k === "instagram_url") delete next.links;
      return next;
    });
  };

  function onBlur(k) {
    const errs = validateProject(f);
    setFieldErrors((prev) => {
      const next = { ...prev, [k]: errs[k] || "" };
      if (k === "website_url" || k === "instagram_url") {
        next.links = errs.links || "";
      }
      return next;
    });
  }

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
    setFieldErrors((prev) => ({ ...prev, logo_url: "" }));
    if (file.size > 2 * 1024 * 1024) {
      setFieldErrors((prev) => ({
        ...prev,
        logo_url: "Logo must be under 2 MB.",
      }));
      return;
    }
    try {
      const body = new FormData();
      body.append("file", file);
      const { url } = await api("/uploads", { method: "POST", body });
      setF((prev) => ({ ...prev, logo_url: url }));
    } catch (err) {
      setFieldErrors((prev) => ({ ...prev, logo_url: err.message }));
    }
    e.target.value = "";
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    const errs = validateProject(f);
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      const order = [
        ["name", "proj-name"],
        ["short_description", "proj-desc"],
        ["category", "proj-cat"],
        ["logo_url", "proj-logo-btn"],
        ["website_url", "proj-web"],
        ["links", "proj-web"],
        ["instagram_url", "proj-ig"],
        ["signup_url", "proj-signup"],
      ];
      const first = order.find(([k]) => errs[k]);
      if (first) {
        const el = document.getElementById(first[1]);
        if (el) {
          el.focus();
          el.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
      return;
    }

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

  if (!ready) {
    return <PageSkeleton variant="form" label="Loading project form..." />;
  }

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
          noValidate
          onSubmit={submit}
          className="mt-4 space-y-5 rounded-2xl border-2 border-ink bg-cream p-6 shadow-[6px_6px_0_#117a7a] sm:p-8"
        >
          <h1 className="font-display text-2xl font-bold text-teal">
            {editing ? "Edit project" : "Add your project"}
          </h1>

          <div>
            <div className="flex items-baseline justify-between gap-2">
              <label className="font-bold" htmlFor="proj-name">
                Project name <span className="text-coral">*</span>
              </label>
              <span className="text-xs font-bold text-ink/70">
                {f.name.trim().length}/80 (min 2)
              </span>
            </div>
            <input
              id="proj-name"
              className={`${inputClass} mt-1 ${fieldBorder(fieldErrors.name)}`}
              maxLength={80}
              value={f.name}
              onChange={set("name")}
              onBlur={() => onBlur("name")}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? "proj-name-err" : undefined}
            />
            <FieldError id="proj-name-err" message={fieldErrors.name} />
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-2">
              <label className="font-bold" htmlFor="proj-desc">
                Short description <span className="text-coral">*</span>
              </label>
              <span className="text-xs font-bold text-ink/70">
                {f.short_description.trim().length}/280 (min 10)
              </span>
            </div>
            <textarea
              id="proj-desc"
              rows={3}
              className={`${inputClass} mt-1 ${fieldBorder(fieldErrors.short_description)}`}
              maxLength={280}
              value={f.short_description}
              onChange={set("short_description")}
              onBlur={() => onBlur("short_description")}
              aria-invalid={Boolean(fieldErrors.short_description)}
              aria-describedby={fieldErrors.short_description ? "proj-desc-err" : undefined}
              placeholder="A teen poetry zine, published monthly. Looking for an editor."
            />
            <FieldError id="proj-desc-err" message={fieldErrors.short_description} />
          </div>

          <div>
            <label className="font-bold" htmlFor="proj-cat">
              Category <span className="text-coral">*</span>
            </label>
            <select
              id="proj-cat"
              className={`${inputClass} mt-1 ${fieldBorder(fieldErrors.category)}`}
              value={f.category}
              onChange={set("category")}
              onBlur={() => onBlur("category")}
              aria-invalid={Boolean(fieldErrors.category)}
              aria-describedby={fieldErrors.category ? "proj-cat-err" : undefined}
            >
              <option value="">Choose one</option>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <FieldError id="proj-cat-err" message={fieldErrors.category} />
          </div>

          <div>
            <p className="font-bold">
              Logo <span className="text-coral">*</span>
            </p>
            <div className="mt-2 flex items-center gap-4">
              {f.logo_url && (
                <img
                  src={f.logo_url}
                  alt="Your logo"
                  className="h-16 w-16 rounded-xl border-2 border-ink object-cover"
                />
              )}
              <label
                id="proj-logo-btn"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    e.currentTarget.querySelector("input")?.click();
                  }
                }}
                className="cursor-pointer rounded-full border-2 border-ink bg-white px-4 py-2 font-display text-sm font-bold shadow-[2px_2px_0_#1f2d2d] focus:outline-2 focus:outline-offset-2 focus:outline-teal"
              >
                {f.logo_url ? "Change logo" : "Upload logo"}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={pickLogo}
                  className="sr-only"
                />
              </label>
            </div>
            <p className="mt-1 text-sm text-ink/80">
              PNG, JPG, or WebP, up to 2 MB.
            </p>
            <FieldError id="proj-logo-err" message={fieldErrors.logo_url} />
          </div>

          <fieldset className="space-y-3">
            <legend className="font-bold">
              Links <span className="text-coral">*</span>{" "}
              <span className="text-xs font-normal text-ink/80">
                (add at least a website or Instagram)
              </span>
            </legend>
            <div>
              <input
                className={`${inputClass} ${fieldBorder(fieldErrors.website_url || fieldErrors.links)}`}
                id="proj-web"
                placeholder="Website, e.g. myzine.com"
                value={f.website_url}
                onChange={set("website_url")}
                onBlur={() => onBlur("website_url")}
                aria-label="Website"
              />
              <FieldError id="proj-web-err" message={fieldErrors.website_url} />
            </div>
            <div>
              <input
                className={`${inputClass} ${fieldBorder(fieldErrors.instagram_url || fieldErrors.links)}`}
                id="proj-ig"
                placeholder="Instagram, e.g. @myzine"
                value={f.instagram_url}
                onChange={set("instagram_url")}
                onBlur={() => onBlur("instagram_url")}
                aria-label="Instagram"
              />
              <FieldError id="proj-ig-err" message={fieldErrors.instagram_url} />
            </div>
            <FieldError id="proj-links-err" message={fieldErrors.links} />
            <div>
              <input
                className={`${inputClass} ${fieldBorder(fieldErrors.signup_url)}`}
                id="proj-signup"
                placeholder="Sign-up form link (optional)"
                value={f.signup_url}
                onChange={set("signup_url")}
                onBlur={() => onBlur("signup_url")}
                aria-label="Sign-up form link"
              />
              <FieldError id="proj-signup-err" message={fieldErrors.signup_url} />
            </div>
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
            <p
              role="alert"
              className="rounded-xl border-2 border-red-700 bg-red-50 px-4 py-2.5 text-sm font-bold text-red-800"
            >
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            onMouseDown={(e) => e.preventDefault()}
            className="ii-btn rounded-full border-2 border-ink bg-coral px-8 py-3 font-display font-bold shadow-[3px_3px_0_#1f2d2d] disabled:opacity-60"
          >
            {busy ? "Saving..." : editing ? "Save changes" : "Publish project"}
          </button>
        </form>
      </main>
    </div>
  );
}
