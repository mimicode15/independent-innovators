import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { inputClass } from "../lib/options";
import SiteNav from "../components/SiteNav";

export default function ClubForm() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [f, setF] = useState({
    name: "",
    description: "",
    visibility: "public",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    api("/auth/me")
      .then(() => setReady(true))
      .catch(() => navigate("/login"));
  }, [navigate]);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const r = await api("/clubs", { method: "POST", body: f });
      navigate(`/clubs/${r.slug}`);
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
        <Link to="/clubs" className="font-display font-bold text-teal">
          &larr; Clubs
        </Link>
        <form
          onSubmit={submit}
          className="mt-4 space-y-5 rounded-2xl border-2 border-ink bg-cream p-8 shadow-[6px_6px_0_#117a7a]"
        >
          <h1 className="font-display text-2xl font-bold text-teal">
            Start a club
          </h1>
          <div>
            <label className="font-bold" htmlFor="name">
              Club name
            </label>
            <input
              id="name"
              className={`${inputClass} mt-1`}
              maxLength={60}
              minLength={3}
              value={f.name}
              onChange={set("name")}
              required
            />
          </div>
          <div>
            <label className="font-bold" htmlFor="desc">
              What is it about? ({f.description.length}/300)
            </label>
            <textarea
              id="desc"
              rows={3}
              className={`${inputClass} mt-1`}
              maxLength={300}
              minLength={10}
              value={f.description}
              onChange={set("description")}
              required
            />
          </div>
          <fieldset>
            <legend className="font-bold">Who can join?</legend>
            <label className="mt-2 flex gap-2">
              <input
                type="radio"
                name="vis"
                checked={f.visibility === "public"}
                onChange={() => setF({ ...f, visibility: "public" })}
              />{" "}
              Public: anyone can find and join it
            </label>
            <label className="mt-2 flex gap-2">
              <input
                type="radio"
                name="vis"
                checked={f.visibility === "invite"}
                onChange={() => setF({ ...f, visibility: "invite" })}
              />{" "}
              Invite-only: hidden, joined with a link, same age group as you
            </label>
          </fieldset>
          <p className="text-sm">
            Posting opens when your club has 3 members. There are no private
            messages, so everything is visible to the whole club.
          </p>
          {error && (
            <p role="alert" className="font-bold text-red-700">
              {error}
            </p>
          )}
          <button
            disabled={busy}
            className="rounded-full border-2 border-ink bg-coral px-8 py-3 font-display font-bold shadow-[3px_3px_0_#1f2d2d] disabled:opacity-60"
          >
            {busy ? "Creating..." : "Create club"}
          </button>
        </form>
      </main>
    </div>
  );
}
