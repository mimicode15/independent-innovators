import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserProfile, useClerk } from "@clerk/react";
import { api } from "../lib/api";
import SiteNav from "../components/SiteNav";

export default function Account() {
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState(false);
  const [exportMsg, setExportMsg] = useState("");
  const [exportError, setExportError] = useState("");
  const { signOut } = useClerk();
  const navigate = useNavigate();

  async function downloadData() {
    setExportError("");
    setExportMsg("");
    setExporting(true);
    try {
      const data = await api("/auth/export");
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const stamp = new Date().toISOString().slice(0, 10);
      const a = document.createElement("a");
      a.href = url;
      a.download = `independent-innovators-data-${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setExportMsg("Your data file has been downloaded.");
    } catch (e) {
      setExportError(e.message || "Could not export your data right now.");
    } finally {
      setExporting(false);
    }
  }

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
      <main className="mx-auto max-w-4xl px-4 pb-16 pt-6 sm:px-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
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

        <div className="overflow-x-auto rounded-2xl">
          <UserProfile
            routing="hash"
            appearance={{
              elements: {
                rootBox: "w-full",
                cardBox: "w-full max-w-none shadow-none",
              },
            }}
          />
        </div>

        <section className="mt-6 rounded-2xl border-2 border-ink bg-white p-6 shadow-[5px_5px_0_#117a7a]">
          <h2 className="font-display text-xl font-bold text-teal">
            Download my data (JSON)
          </h2>
          <p className="mt-2 text-sm leading-relaxed">
            Download a copy of your profile, projects, blog posts, trackers,
            ideas, comments, and club activity as a JSON file at any time.
          </p>
          {exportMsg && (
            <p role="status" className="mt-3 text-sm font-bold text-teal">
              {exportMsg}
            </p>
          )}
          {exportError && (
            <p role="alert" className="mt-3 text-sm font-bold text-red-700">
              {exportError}
            </p>
          )}
          <button
            type="button"
            disabled={exporting}
            onClick={downloadData}
            className="ii-btn mt-4 inline-flex min-h-[44px] items-center rounded-full border-2 border-ink bg-sun px-6 py-2 font-display text-sm font-bold shadow-[3px_3px_0_#1f2d2d] disabled:opacity-50"
          >
            {exporting ? "Preparing download..." : "Download my data (JSON)"}
          </button>
        </section>

        <section className="mt-6 rounded-2xl border-2 border-ink bg-white p-6 shadow-[5px_5px_0_#ff6b5b]">
          <h2 className="font-display text-xl font-bold text-coral">
            Delete my account
          </h2>
          <p className="mt-2 text-sm leading-relaxed">
            This permanently deletes your profile, projects, blog posts, trackers,
            and ideas, and removes your sign-in. This cannot be undone.
          </p>
          <label className="mt-4 block text-sm font-bold">
            Type DELETE to confirm
            <input
              value={confirm}
              onChange={(e) => {
                setConfirm(e.target.value);
                if (error) setError("");
              }}
              className="mt-1 block w-full max-w-xs rounded-xl border-2 border-ink bg-cream px-3 py-2"
              placeholder="DELETE"
            />
          </label>
          {error && (
            <p role="alert" className="mt-2 font-bold text-red-700">
              {error}
            </p>
          )}
          <button
            type="button"
            disabled={confirm !== "DELETE" || busy}
            onClick={remove}
            className="ii-btn mt-4 inline-flex min-h-[44px] items-center rounded-full border-2 border-ink bg-coral px-6 py-2 font-display text-sm font-bold shadow-[3px_3px_0_#1f2d2d] disabled:opacity-40"
          >
            {busy ? "Deleting..." : "Delete my account permanently"}
          </button>
        </section>
      </main>
    </div>
  );
}
