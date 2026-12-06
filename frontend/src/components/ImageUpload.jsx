import { useState } from "react";
import { api } from "../lib/api";

export default function ImageUpload({ kind, label, onDone }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function pick(e) {
    const file = e.target.files[0];
    if (!file) return;
    setError("");
    if (file.size > 2 * 1024 * 1024)
      return setError("Image must be under 2 MB");
    setBusy(true);
    try {
      const body = new FormData();
      body.append("file", file);
      onDone(
        await api(`/profile/me/image?kind=${kind}`, { method: "POST", body }),
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  }

  return (
    <div>
      <label className="inline-block cursor-pointer rounded-full border-2 border-ink bg-white px-4 py-2 font-display text-sm font-bold shadow-[2px_2px_0_#1f2d2d]">
        {busy ? "Uploading..." : label}
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={pick}
          className="sr-only"
          disabled={busy}
        />
      </label>
      {error && (
        <p role="alert" className="mt-1 text-sm font-bold text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
