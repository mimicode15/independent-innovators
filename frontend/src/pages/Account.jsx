import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserProfile, useClerk } from "@clerk/react";
import { api } from "../lib/api";
import SiteNav from "../components/SiteNav";

export default function Account() {
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { signOut } = useClerk();
  const navigate = useNavigate();

  async function remove() {
    setError("");
    setBusy(true);
    try {
      await api("/auth/me", { method: "DELETE" });
      await signOut();
      navigate("/");
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <div>
      <SiteNav />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-2xl font-bold text-teal sm:text-3xl">
            My account
          </h1>
          <Link
            to="/dashboard"
            className="inline-flex min-h-[44px] items-center font-display text-sm font-bold text-teal underline"
          >
            &larr; Back to dashboard
          </Link>
        </div>

        <div className="overflow-x-auto">
          <UserProfile routing="hash" />
        </div>

        <section className="mt-10 rounded-2xl border-2 border-ink bg-white p-6 shadow-[4px_4px_0_#ff6b5b]">
          <h2 className="font-display text-xl font-bold text-coral">
            Delete my account
          </h2>
          <p className="mt-2 text-sm">
            This permanently deletes your profile, projects, blog posts, trackers,
            and ideas, and removes your sign-in. This cannot be undone.
          </p>
          <label className="mt-4 block text-sm font-bold">
            Type DELETE to confirm
            <input
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="mt-1 block w-full max-w-xs rounded-xl border-2 border-ink bg-cream px-3 py-2"
              placeholder="DELETE"
            />
          </label>
          {error && <p className="mt-2 font-bold text-coral">{error}</p>}
          <button
            type="button"
            disabled={confirm !== "DELETE" || busy}
            onClick={remove}
            className="ii-btn mt-4 rounded-full border-2 border-ink bg-coral px-6 py-2 font-display font-bold shadow-[3px_3px_0_#1f2d2d] disabled:opacity-40"
          >
            {busy ? "Deleting..." : "Delete my account permanently"}
          </button>
        </section>
      </main>
    </div>
  );
}
