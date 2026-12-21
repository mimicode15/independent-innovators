import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { inputClass } from "../lib/options";
import SiteNav from "../components/SiteNav";
import ProgressBar from "../components/ProgressBar";

function TrackerCard({ t, onChange, onDrop }) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");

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
    const r = await run(`/trackers/${t.id}/items`, "POST", { text });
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
        {t.items.map((i) => (
          <li key={i.id} className="flex items-center justify-between gap-3">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={i.done}
                onChange={() => toggle(i)}
              />
              <span className={i.done ? "line-through opacity-60" : ""}>
                {i.text}
              </span>
            </label>
            <button
              onClick={() => removeItem(i)}
              className="text-sm font-bold underline"
              aria-label={`Remove ${i.text}`}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>

      <form onSubmit={addItem} className="mt-4 flex gap-2">
        <input
          className={inputClass}
          maxLength={200}
          minLength={2}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a goal or milestone"
          aria-label="New goal"
          required
        />
        <button className="rounded-full border-2 border-ink bg-coral px-5 font-bold">
          Add
        </button>
      </form>
      {error && (
        <p role="alert" className="mt-2 text-sm font-bold text-red-700">
          {error}
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t-2 border-ink/20 pt-4">
        <label className="flex items-center gap-2 font-bold">
          <input type="checkbox" checked={t.show_on_profile} onChange={share} />
          Show progress on my public page
        </label>
        <button onClick={removeTracker} className="text-sm font-bold underline">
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
  const [error, setError] = useState("");

  useEffect(() => {
    api("/trackers")
      .then(setList)
      .catch(() => navigate("/login"));
  }, [navigate]);

  async function create(e) {
    e.preventDefault();
    setError("");
    try {
      const t = await api("/trackers", { method: "POST", body: { title } });
      setList([t, ...list]);
      setTitle("");
    } catch (err) {
      setError(err.message);
    }
  }

  if (!list) return null;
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

        <form onSubmit={create} className="mt-5 flex gap-2">
          <input
            className={inputClass}
            maxLength={80}
            minLength={3}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="New tracker, e.g. Launch my zine"
            aria-label="Tracker title"
            required
          />
          <button className="rounded-full border-2 border-ink bg-coral px-6 font-display font-bold shadow-[3px_3px_0_#1f2d2d]">
            Create
          </button>
        </form>
        {error && (
          <p role="alert" className="mt-2 font-bold text-red-700">
            {error}
          </p>
        )}

        {list.length === 0 && (
          <p className="mt-6 rounded-2xl border-2 border-dashed border-ink p-8 text-center">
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
