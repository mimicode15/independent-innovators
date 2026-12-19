import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import SiteNav from "../components/SiteNav";

const tab = (on) =>
  `rounded-full border-2 border-ink px-5 py-1 font-display font-bold ${on ? "bg-coral" : "bg-white"}`;
const btn =
  "rounded-full border-2 border-ink bg-white px-4 py-1 text-sm font-bold";

const linkFor = (r) =>
  ({
    profile: `/u/${r.target}`,
    project: `/projects/${r.target}`,
    idea: `/ideas/${r.target}`,
  })[r.content_type];

export default function Admin() {
  const navigate = useNavigate();
  const [view, setView] = useState("reports");
  const [reports, setReports] = useState(null);
  const [log, setLog] = useState([]);
  const [error, setError] = useState("");

  const loadReports = useCallback(
    () => api("/admin/reports?status=open").then(setReports),
    [],
  );

  useEffect(() => {
    loadReports().catch(() => navigate("/dashboard"));
  }, [loadReports, navigate]);

  useEffect(() => {
    if (view === "log")
      api("/admin/moderation-log")
        .then(setLog)
        .catch((e) => setError(e.message));
  }, [view]);

  async function act(id, action) {
    if (
      action === "suspend" &&
      !window.confirm(
        "Suspend this account? They will be signed out and hidden.",
      )
    )
      return;
    setError("");
    try {
      await api(`/admin/reports/${id}/resolve`, {
        method: "POST",
        body: { action },
      });
      await loadReports();
    } catch (e) {
      setError(e.message);
    }
  }

  if (!reports) return null;
  return (
    <div>
      <SiteNav />
      <main className="mx-auto max-w-4xl px-6 pb-16">
        <h1 className="font-display text-3xl font-bold text-teal">
          Safety desk
        </h1>
        <div className="mt-4 flex gap-3">
          <button
            className={tab(view === "reports")}
            onClick={() => setView("reports")}
          >
            Reports ({reports.length})
          </button>
          <button
            className={tab(view === "log")}
            onClick={() => setView("log")}
          >
            Blocked text log
          </button>
        </div>
        {error && (
          <p role="alert" className="mt-4 font-bold text-red-700">
            {error}
          </p>
        )}

        {view === "reports" && (
          <div className="mt-6 space-y-4">
            {reports.length === 0 && <p>No open reports.</p>}
            {reports.map((r) => (
              <article
                key={r.id}
                className="rounded-2xl border-2 border-ink bg-white p-5 shadow-[4px_4px_0_#117a7a]"
              >
                <p className="font-bold">
                  {r.reason.replace("_", " ")} · {r.content_type}{" "}
                  {linkFor(r) ? (
                    <Link className="underline" to={linkFor(r)}>
                      {r.target}
                    </Link>
                  ) : (
                    <span>#{r.target}</span>
                  )}
                </p>
                <p className="text-sm">
                  Owner: @{r.owner || "unknown"} · Reported by @{r.reporter} ·{" "}
                  {new Date(r.created_at).toLocaleString()}
                </p>
                {r.details && (
                  <p className="mt-2 text-sm italic">Note: {r.details}</p>
                )}
                <p className="mt-2 rounded-lg bg-cream p-3 text-sm">
                  {r.preview || "Content no longer available"}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button className={btn} onClick={() => act(r.id, "dismiss")}>
                    Dismiss
                  </button>
                  <button className={btn} onClick={() => act(r.id, "remove")}>
                    Remove content
                  </button>
                  <button
                    className={`${btn} bg-coral`}
                    onClick={() => act(r.id, "suspend")}
                  >
                    Remove and suspend
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {view === "log" && (
          <ul className="mt-6 space-y-2">
            {log.length === 0 && <li>Nothing blocked yet.</li>}
            {log.map((m) => (
              <li
                key={m.id}
                className="rounded-xl border-2 border-ink bg-white p-3 text-sm"
              >
                <strong>{m.verdict}</strong> · {m.category || "n/a"} ·{" "}
                {m.source} · @{m.username || "new signup"} · {m.content_type} ·{" "}
                {new Date(m.created_at).toLocaleString()}
                <p className="mt-1 text-ink/70">{m.excerpt}</p>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
