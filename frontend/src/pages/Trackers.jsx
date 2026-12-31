import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { inputClass } from "../lib/options";
import SiteNav from "../components/SiteNav";
import PageSkeleton from "../components/PageSkeleton";
import ProgressBar from "../components/ProgressBar";
import FieldError from "../components/FieldError";
import { fieldBorder } from "../lib/validation";

function TrackerCard({ t, onChange, onDrop }) {
  const [text, setText] = useState("");
  const [itemError, setItemError] = useState("");
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);

  async function run(path, method, body) {
    setError("");
    try {
      return await api(path, { method, body });
    } catch (e) {
      setError(e.message);
      return null;
    }
  }

  async function addItem(e) {
    e.preventDefault();
    const cleaned = text.trim();
    if (cleaned.length < 2) {
      setItemError("Goal text must be at least 2 characters.");
      return;
    }
    if (cleaned.length > 200) {
      setItemError("Goal text must be 200 characters or fewer.");
      return;
    }
    setItemError("");
    setAdding(true);
    const r = await run(`/trackers/${t.id}/items`, "POST", { text: cleaned });
    setAdding(false);
    if (r) {
      onChange(r);
      setText("");
    }
  }
  async function toggle(item) {
    const r = await run(`/tracker-items/${item.id}`, "PUT", {
      done: !item.done,
    });
    if (r) onChange(r);
  }
  async function removeItem(item) {
    const r = await run(`/tracker-items/${item.id}`, "DELETE");
    if (r) onChange(r);
  }
  async function share() {
    const r = await run(`/trackers/${t.id}`, "PUT", {
      show_on_profile: !t.show_on_profile,
    });
    if (r) onChange(r);
  }
  async function removeTracker() {
    if (!window.confirm("Delete this tracker and all its items?")) return;
    if (await run(`/trackers/${t.id}`, "DELETE")) onDrop(t.id);
  }

  return (
    <article className="rounded-2xl border-2 border-ink bg-white p-5 shadow-[5px_5px_0_#117a7a]">
      <h2 className="font-display text-xl font-bold">{t.title}</h2>
      <div className="mt-3">
        <ProgressBar done={t.done} total={t.total} />
      </div>

      <ul className="mt-4 space-y-2">
        {t.items.length === 0 && (
          <li className="text-sm">No goals yet. Add your first one below.</li>
        )}
        {t.items.map((item) => (
          <li
            key={item.id}
            className="flex items-center justify-between gap-2 rounded-xl border border-ink/20 bg-cream/60 px-3 py-2"
          >
            <label className="flex flex-1 cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={item.done}
                onChange={() => toggle(item)}
              />
              <span className={item.done ? "font-bold text-teal" : ""}>
                {item.text}
              </span>
            </label>
            <button
              type="button"
              onClick={() => removeItem(item)}
              className="text-xs font-bold text-red-700 underline"
              aria-label={`Remove ${item.text}`}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>

      <form noValidate onSubmit={addItem} className="mt-4">
        <div className="flex gap-2">
          <input
            className={`${inputClass} ${fieldBorder(itemError)}`}
            maxLength={200}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (itemError) setItemError("");
              if (error) setError("");
            }}
            placeholder="Add a goal (2–200 chars)"
            aria-label="New goal"
            aria-invalid={Boolean(itemError)}
          />
          <button
            type="submit"
            disabled={adding}
            onMouseDown={(e) => e.preventDefault()}
            className="ii-btn rounded-full border-2 border-ink bg-mint px-5 font-display text-sm font-bold shadow-[2px_2px_0_#1f2d2d] disabled:opacity-60"
          >
            {adding ? "Adding..." : "Add"}
          </button>
        </div>
        <FieldError message={itemError} />
      </form>

      {error && (
        <p role="alert" className="mt-2 text-sm font-bold text-red-700">
          {error}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-ink/15 pt-3 text-sm">
        <label className="flex cursor-pointer items-center gap-2 font-bold">
          <input
            type="checkbox"
            checked={t.show_on_profile}
            onChange={share}
          />
          Show on my public page
        </label>
        <button
          type="button"
          onClick={removeTracker}
          className="font-bold text-red-700 underline"
        >
          Delete tracker
        </button>
      </div>
    </article>
  );
}

export default function Trackers() {
  const navigate = useNavigate();
  const [list, setList] = useState(null);
  const [title, setTitle] = useState("");
  const [titleError, setTitleError] = useState("");
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    api("/trackers")
      .then(setList)
      .catch(() => navigate("/login"));
  }, [navigate]);

  async function create(e) {
    e.preventDefault();
    setError("");
    const cleaned = title.trim();
    if (cleaned.length < 3) {
      setTitleError("Tracker title must be at least 3 characters.");
      return;
    }
    if (cleaned.length > 80) {
      setTitleError("Tracker title must be 80 characters or fewer.");
      return;
    }
    setTitleError("");
    setCreating(true);
    try {
      const t = await api("/trackers", {
        method: "POST",
        body: { title: cleaned },
      });
      setList([t, ...list]);
      setTitle("");
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  }

  if (!list) {
    return <PageSkeleton variant="list" label="Loading your trackers..." />;
  }

  return (
    <div>
      <SiteNav />
      <main className="mx-auto max-w-3xl px-6 pb-16">
        <h1 className="font-display text-3xl font-bold text-teal">
          My trackers
        </h1>
        <p className="mt-1">
          Private by default. Turn on sharing for any tracker you want to show
          on your page.
        </p>

        <form noValidate onSubmit={create} className="mt-5">
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="flex-1">
              <input
                className={`${inputClass} ${fieldBorder(titleError)}`}
                maxLength={80}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (titleError) setTitleError("");
                  if (error) setError("");
                }}
                onBlur={() => {
                  if (title.trim() && title.trim().length < 3) {
                    setTitleError("Tracker title must be at least 3 characters.");
                  }
                }}
                placeholder="New tracker, e.g. Launch my zine (3–80 chars)"
                aria-label="Tracker title"
                aria-invalid={Boolean(titleError)}
              />
            </div>
            <button
              type="submit"
              disabled={creating}
              onMouseDown={(e) => e.preventDefault()}
              className="ii-btn min-h-[44px] rounded-full border-2 border-ink bg-coral px-6 font-display font-bold shadow-[3px_3px_0_#1f2d2d] disabled:opacity-60"
            >
              {creating ? "Creating..." : "Create"}
            </button>
          </div>
          <div className="mt-1 flex items-center justify-between gap-2">
            <FieldError message={titleError} />
            <span className="ml-auto text-xs font-bold text-ink/70">
              {title.trim().length}/80
            </span>
          </div>
        </form>

        {error && (
          <p
            role="alert"
            className="mt-3 rounded-xl border-2 border-red-700 bg-red-50 px-4 py-2 text-sm font-bold text-red-800"
          >
            {error}
          </p>
        )}

        {list.length === 0 && (
          <p className="mt-6 rounded-2xl border-2 border-dashed border-ink bg-white/70 p-8 text-center">
            No trackers yet. Create one to start tracking a goal.
          </p>
        )}
        <div className="mt-6 space-y-6">
          {list.map((t) => (
            <TrackerCard
              key={t.id}
              t={t}
              onChange={(n) =>
                setList(list.map((x) => (x.id === n.id ? n : x)))
              }
              onDrop={(id) => setList(list.filter((x) => x.id !== id))}
            />
          ))}
        </div>
        <Link
          to="/dashboard"
          className="mt-8 inline-block font-display font-bold text-teal"
        >
          &larr; Dashboard
        </Link>
      </main>
    </div>
  );
}
