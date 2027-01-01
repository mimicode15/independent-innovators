import { useEffect, useState } from "react";
import { api } from "../lib/api";
import SiteNav from "../components/SiteNav";

const REASONS = {
  harassment: "Harassment or bullying",
  sexual_romantic: "Sexual or romantic",
  unsafe_contact: "Personal info / unsafe contact",
  self_harm: "Self-harm",
  spam_scam: "Spam or scam",
  other: "Other",
};

export default function Admin() {
  const [tab, setTab] = useState("open");
  const [reports, setReports] = useState([]);
  const [log, setLog] = useState([]);
  const [images, setImages] = useState([]);
  const [imgFilter, setImgFilter] = useState("pending");
  const [storageCheck, setStorageCheck] = useState(null);
  const [checkingStorage, setCheckingStorage] = useState(false);
  const [error, setError] = useState("");

  async function load(which = tab, currentImgFilter = imgFilter) {
    setError("");
    try {
      if (which === "log") {
        setLog(await api("/admin/moderation-log"));
      } else if (which === "images") {
        setImages(await api(`/admin/images?status=${currentImgFilter}`));
      } else {
        setReports(await api(`/admin/reports?status=${which}`));
      }
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load(tab, imgFilter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, imgFilter]);

  async function resolve(id, action) {
    if (
      action === "suspend" &&
      !window.confirm("Remove this content and suspend the account?")
    )
      return;
    setError("");
    try {
      await api(`/admin/reports/${id}/resolve`, {
        method: "POST",
        body: { action },
      });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function approveImage(id) {
    setError("");
    try {
      await api(`/admin/images/${id}/approve`, { method: "POST" });
      await load("images", imgFilter);
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeImage(id) {
    if (
      !window.confirm(
        "Remove this image from storage and detach it from any profile or project?",
      )
    )
      return;
    setError("");
    try {
      await api(`/admin/images/${id}/remove`, { method: "POST" });
      await load("images", imgFilter);
    } catch (err) {
      setError(err.message);
    }
  }

  async function runStorageCheck() {
    setCheckingStorage(true);
    setStorageCheck(null);
    try {
      const res = await api("/admin/storage-check", { method: "POST" });
      setStorageCheck(res);
    } catch (err) {
      setStorageCheck({ ok: false, detail: err.message });
    } finally {
      setCheckingStorage(false);
    }
  }

  return (
    <div>
      <SiteNav />
      <main className="mx-auto max-w-4xl px-6 pb-16">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-3xl font-bold text-teal">
            Moderation queue
          </h1>
          <button
            type="button"
            onClick={runStorageCheck}
            disabled={checkingStorage}
            className="ii-btn min-h-[40px] rounded-full border-2 border-ink bg-mint px-4 py-1.5 font-display text-xs font-bold shadow-[3px_3px_0_#1f2d2d]"
          >
            {checkingStorage ? "Testing storage..." : "Test image storage"}
          </button>
        </div>

        {storageCheck && (
          <div
            role="status"
            className={`mt-4 rounded-xl border-2 border-ink p-4 text-sm ${
              storageCheck.ok ? "bg-mint/70" : "bg-coral/30"
            }`}
          >
            <p className="font-bold">
              {storageCheck.ok ? "Storage check PASSED" : "Storage check FAILED"}
              {storageCheck.backend ? ` (${storageCheck.backend})` : ""}
              {storageCheck.error_code ? ` — ${storageCheck.error_code}` : ""}
            </p>
            <p className="mt-1">{storageCheck.detail}</p>
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {[
            ["open", "Open reports"],
            ["images", "New images"],
            ["resolved", "Resolved"],
            ["log", "AI log"],
          ].map(([k, label]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`rounded-full border-2 border-ink px-4 py-1.5 font-display text-sm font-bold ${
                tab === k ? "bg-sun" : "bg-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {error && (
          <p className="mt-6 font-bold text-red-700" role="alert">
            {error}
          </p>
        )}

        {tab === "images" && !error && (
          <div className="mt-6">
            <div className="mb-4 flex gap-2">
              {[
                ["pending", "Pending review"],
                ["approved", "Approved"],
                ["all", "All active"],
              ].map(([k, label]) => (
                <button
                  key={k}
                  onClick={() => setImgFilter(k)}
                  className={`rounded-full border-2 border-ink px-3 py-1 text-xs font-bold ${
                    imgFilter === k ? "bg-teal text-white" : "bg-white"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {images.map((img) => (
                <article
                  key={img.id}
                  className="rounded-xl border-2 border-ink bg-white p-4 shadow-[4px_4px_0_#117a7a]"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={img.url}
                      alt={`Upload by @${img.owner}`}
                      className="h-20 w-20 shrink-0 rounded-lg border-2 border-ink bg-cream object-cover"
                    />
                    <div className="min-w-0 flex-1 text-sm">
                      <p className="font-bold">@{img.owner}</p>
                      <p className="text-xs opacity-70">
                        {new Date(img.created_at).toLocaleString()}
                      </p>
                      <p className="mt-1 text-xs">
                        Status: <strong>{img.status}</strong>
                        {img.moderation_note ? ` (${img.moderation_note})` : ""}
                      </p>
                      <p className="mt-1 text-xs opacity-80">
                        {img.used_in?.length
                          ? `Used in: ${img.used_in.map((u) => u.label).join(", ")}`
                          : "Not currently attached to a page"}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {img.status !== "approved" && (
                      <button
                        onClick={() => approveImage(img.id)}
                        className="rounded-full border-2 border-ink bg-mint px-3 py-1 text-xs font-bold"
                      >
                        Approve
                      </button>
                    )}
                    <button
                      onClick={() => removeImage(img.id)}
                      className="rounded-full border-2 border-ink bg-coral px-3 py-1 text-xs font-bold"
                    >
                      Remove &amp; delete
                    </button>
                  </div>
                </article>
              ))}
              {images.length === 0 && (
                <p className="opacity-70">No images in this view.</p>
              )}
            </div>
          </div>
        )}

        {tab !== "log" && tab !== "images" && !error && (
          <div className="mt-6 space-y-4">
            {reports.map((r) => (
              <article
                key={r.id}
                className="rounded-xl border-2 border-ink bg-white p-4 shadow-[4px_4px_0_#117a7a]"
              >
                <div className="flex flex-wrap justify-between gap-2 text-sm">
                  <span>
                    <strong>{REASONS[r.reason] || r.reason}</strong> ·{" "}
                    {r.content_type} by{" "}
                    <strong>{r.owner || "(deleted)"}</strong>
                  </span>
                  <span className="opacity-70">
                    reported by @{r.reporter} ·{" "}
                    {new Date(r.created_at).toLocaleString()}
                  </span>
                </div>
                {r.details && (
                  <p className="mt-2 text-sm italic">
                    Reporter note: &ldquo;{r.details}&rdquo;
                  </p>
                )}
                {r.preview && (
                  <p className="mt-2 rounded bg-cream p-2 text-sm">
                    {r.preview}
                  </p>
                )}
                {tab === "open" && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      onClick={() => resolve(r.id, "dismiss")}
                      className="rounded-full border-2 border-ink bg-white px-3 py-1 text-sm font-bold"
                    >
                      Dismiss
                    </button>
                    <button
                      onClick={() => resolve(r.id, "remove")}
                      className="rounded-full border-2 border-ink bg-sun px-3 py-1 text-sm font-bold"
                    >
                      Remove content
                    </button>
                    <button
                      onClick={() => resolve(r.id, "suspend")}
                      className="rounded-full border-2 border-ink bg-coral px-3 py-1 text-sm font-bold"
                    >
                      Remove &amp; suspend user
                    </button>
                  </div>
                )}
              </article>
            ))}
            {reports.length === 0 && (
              <p className="opacity-70">Nothing here.</p>
            )}
          </div>
        )}

        {tab === "log" && !error && (
          <div className="mt-6 space-y-2">
            {log.map((m) => (
              <div
                key={m.id}
                className="rounded-xl border-2 border-ink bg-white p-3 text-sm"
              >
                <strong>{m.verdict}</strong> ({m.category || m.source}) ·{" "}
                {m.content_type} · {m.username || "signup"} ·{" "}
                <span className="opacity-70">
                  {new Date(m.created_at).toLocaleString()}
                </span>
                <p className="mt-1 opacity-80">{m.excerpt}</p>
              </div>
            ))}
            {log.length === 0 && <p className="opacity-70">No entries yet.</p>}
          </div>
        )}
      </main>
    </div>
  );
}
