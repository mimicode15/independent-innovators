import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth, useClerk } from "@clerk/react";
import { api } from "../lib/api";
import { inputClass } from "../lib/options";

const card =
  "mt-6 rounded-2xl border-2 border-ink bg-white p-6 shadow-[6px_6px_0_#117a7a]";

export default function Account() {
  const { userId } = useAuth();
  const clerk = useClerk();
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [exportError, setExportError] = useState("");
  const [exporting, setExporting] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!userId) return <Navigate to="/login" replace />;

  async function downloadData() {
    setExportError("");
    setExporting(true);
    try {
      const data = await api("/auth/export");
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `independent-innovators-${data.account?.username || "data"}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setExportError(err.message);
    } finally {
      setExporting(false);
    }
  }

  async function remove() {
    setError("");
    setBusy(true);
    try {
      await api("/auth/me", { method: "DELETE" });
      await clerk.signOut({ redirectUrl: "/" });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-xl px-6 py-14">
      <Link to="/dashboard" className="font-display font-bold text-teal">
        &larr; Dashboard
      </Link>
      <h1 className="mt-4 font-display text-3xl font-bold text-teal">
        My account
      </h1>
      <section className={card}>
        <h2 className="font-display text-lg font-bold">Email and password</h2>
        <button
          onClick={() => clerk.openUserProfile()}
          className="mt-3 rounded-full border-2 border-ink bg-mint px-6 py-2 font-display font-bold"
        >
          Manage sign-in
        </button>
      </section>
      <section className={card}>
        <h2 className="font-display text-lg font-bold">Download my data</h2>
        <p className="mt-2 text-sm">
          Export a JSON copy of your profile, projects, ideas, comments, clubs,
          blog posts, and trackers.
        </p>
        {exportError && (
          <p role="alert" className="mt-2 font-bold text-red-700">
            {exportError}
          </p>
        )}
        <button
          onClick={downloadData}
          disabled={exporting}
          className="mt-3 rounded-full border-2 border-ink bg-sun px-6 py-2 font-display font-bold shadow-[3px_3px_0_#1f2d2d] disabled:opacity-50"
        >
          {exporting ? "Preparing..." : "Download JSON"}
        </button>
      </section>
      <section className={card}>
        <h2 className="font-display text-lg font-bold">Delete my account</h2>
        <p className="mt-2 text-sm">
          This removes your page, projects, ideas, posts, blog and trackers for
          good. Clubs you run pass to another member in your age group, or are
          deleted if there is none. Type DELETE to confirm.
        </p>
        <input
          aria-label="Type DELETE to confirm"
          className={`${inputClass} mt-3`}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
        {error && (
          <p role="alert" className="mt-2 font-bold text-red-700">
            {error}
          </p>
        )}
        <button
          onClick={remove}
          disabled={confirm !== "DELETE" || busy}
          className="mt-3 rounded-full border-2 border-ink bg-coral px-6 py-2 font-display font-bold shadow-[3px_3px_0_#1f2d2d] disabled:opacity-50"
        >
          Delete account
        </button>
      </section>
    </main>
  );
}
