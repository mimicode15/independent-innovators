import { useState } from "react";
import { api } from "../lib/api";
import { inputClass } from "../lib/options";

const REASONS = [
  ["harassment", "Harassment or bullying"],
  ["sexual_romantic", "Romantic or sexual content"],
  ["unsafe_contact", "Asking for private contact or personal info"],
  ["self_harm", "Concern about self-harm"],
  ["spam_scam", "Spam or scam"],
  ["other", "Something else"],
];

export default function ReportButton({ contentType, target }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("harassment");
  const [details, setDetails] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function send(e) {
    e.preventDefault();
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      await api("/reports", {
        method: "POST",
        body: {
          content_type: contentType,
          target,
          reason,
          details: details.trim() || null,
        },
      });
      setDone(true);
    } catch (err) {
      setError(
        err.message === "Not signed in"
          ? "Please log in to send a report."
          : err.message,
      );
    } finally {
      setBusy(false);
    }
  }

  if (done)
    return (
      <p role="status" className="text-sm font-bold text-teal">
        Thank you. Our team will review it.
      </p>
    );
  if (!open)
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-sm font-bold underline"
      >
        Report
      </button>
    );

  return (
    <form
      noValidate
      onSubmit={send}
      className="max-w-md space-y-3 rounded-2xl border-2 border-ink bg-white p-4"
    >
      <p className="font-display font-bold">Report this {contentType}</p>
      <select
        className={inputClass}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        aria-label="Reason"
      >
        {REASONS.map(([k, label]) => (
          <option key={k} value={k}>
            {label}
          </option>
        ))}
      </select>
      <div>
        <textarea
          className={inputClass}
          rows={3}
          maxLength={300}
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="Anything else we should know? (optional)"
          aria-label="Details"
        />
        <p className="mt-0.5 text-right text-xs font-bold text-ink/70">
          {details.length}/300
        </p>
      </div>
      <p className="text-sm">
        If someone is in immediate danger, contact your local emergency services
        first.
      </p>
      {error && (
        <p role="alert" className="text-sm font-bold text-red-700">
          {error}
        </p>
      )}
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={busy}
          className="rounded-full border-2 border-ink bg-coral px-5 py-1 font-display font-bold disabled:opacity-60"
        >
          {busy ? "Sending..." : "Send report"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="font-bold underline"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
