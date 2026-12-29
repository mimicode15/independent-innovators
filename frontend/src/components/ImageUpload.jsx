import { useState } from "react";
import { api } from "../lib/api";

const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);

export default function ImageUpload({ kind, label, onDone }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function pick(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    if (file.size === 0) {
      e.target.value = "";
      return setError("That file appears to be empty.");
    }
    if (file.size > 2 * 1024 * 1024) {
      e.target.value = "";
      return setError("Image must be under 2 MB.");
    }
    if (file.type && !ALLOWED_TYPES.has(file.type)) {
      e.target.value = "";
      return setError("Please upload a PNG, JPG, or WebP image.");
    }
    setBusy(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const updated = await api(`/profile/me/image?kind=${encodeURIComponent(kind)}`, {
        method: "POST",
        body,
      });
      onDone(updated);
    } catch (err) {
      console.error("Image upload failed:", err);
      setError(err?.message || "Image upload failed. Please try again.");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  }

  return (
    <div>
      <label className="ii-btn inline-flex min-h-[44px] cursor-pointer items-center rounded-full border-2 border-ink bg-white px-5 py-2 font-display text-sm font-bold shadow-[4px_4px_0_#1f2d2d]">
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
        <p role="alert" className="mt-2 text-sm font-bold text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
